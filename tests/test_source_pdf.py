import re
import shutil
import subprocess
import unittest
from datetime import datetime
from importlib.util import find_spec
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch

from pygments.lexers import get_lexer_for_filename
from pygments.token import Comment, Generic, Keyword, Name, Number, String

from literate_kotlin.revision import Revision
from literate_kotlin.source_pdf import listing_tex, write_source_pdf


class SourceListing(unittest.TestCase):
    def test_untitled_opening_keeps_its_literal_source(self):
        source = "@module `when`.my-parser\n\n@author Ada <a@example.org>\n\n@val answer = 42\n"
        tokens = list(get_lexer_for_filename("ParseXML.lkt").get_tokens_unprocessed(source))
        self.assertEqual("".join(word for _, _, word in tokens), source)
        kinds = {word: token for _, token, word in tokens}
        self.assertIn(kinds["`when`.my-parser"], Name.Namespace)
        self.assertIn(kinds["@author"], Keyword.Declaration)
        self.assertIn(kinds["<a@example.org>"], String)

    def test_opening_highlights_directives_title_and_authors_without_changing_the_source(self):
        source = ("@module math.logic `Terms: 𝒰 and λ`\n\n@origin https://example.org/a_b\n\n"
                  "@author\n- A. Writer:\n    affiliation: A, B\n- B. Writer <b@example.org>\n\n"
                  "@texstyle layouts/preamble.tex\n\n@val model = 1")
        for ending in ("\n", "\r\n"):
            original = source.replace("\n", ending)
            tokens = list(get_lexer_for_filename("example.lkt").get_tokens_unprocessed(original))
            offset = 0
            for pos, _, word in tokens:
                self.assertEqual(pos, offset)
                self.assertEqual(word, original[pos:pos+len(word)])
                offset += len(word)
            self.assertEqual(offset, len(original))
            kinds = {v: k for _, k, v in tokens}
            for word in ("@module", "@origin", "@author", "@texstyle", "@val"):
                self.assertIn(kinds[word], Keyword.Declaration)
            for word in ("`Terms: 𝒰 and λ`", "https://example.org/a_b", "<b@example.org>", "layouts/preamble.tex"):
                self.assertIn(kinds[word], String)
            self.assertIn(kinds["math.logic"], Name.Namespace)
            self.assertIn(kinds["affiliation"], Name.Tag)

    def test_document_lexer_preserves_offsets_and_switches_languages(self):
        source = ("module example\ntitle: Source\nlualatex: nowhere.tex\n\n"
                  "# Section\n\nText $x+1$ and \\autocite{ref}.\n\n"
                  "@example module Checks\n  example sample() = error~ A message\n\n"
                  "%compiled[Wasm]\n  %source[wat]{never-open.wat:3-9}\n\n"
                  "~~~~wat\n(memory.copy)\n~~~~~\n\n"
                  "```unknown\n@def example()\n```\n\n@kotlin\n  // ordinary Kotlin")
        lexer = get_lexer_for_filename("example.lkt")
        tokens = list(lexer.get_tokens_unprocessed(source))
        end = 0
        for offset, _, value in tokens:
            self.assertEqual(offset, end)
            self.assertEqual(value, source[offset:offset+len(value)])
            end += len(value)
        self.assertEqual(end, len(source))
        kinds = {v: k for _, k, v in tokens}
        for word, kind in {"title": Name.Tag, "# Section": Generic.Heading, "1": Number,
                           "\\autocite": Keyword, "@example": Keyword, "example": Keyword, "~ A message": String.Other,
                           "%compiled": Keyword, "%source": Keyword, "never-open.wat": String, "9": Number,
                           "memory.copy": Name.Builtin, "// ordinary Kotlin": Comment}.items():
            self.assertIn(kinds[word], kind)
        self.assertIn((source.index("%compiled[Wasm]") + len("%compiled["), Name.Label, "Wasm"), tokens)
        self.assertIn("@def example()\n", kinds)

    def test_number_selection_and_unbreakable_groups(self):
        source = "\n\nword\nword\n \t\nword\nword\nword\nword\nword\nlast"
        for ending in ("", "\n"):
            tex = listing_tex(source + ending, "x.lkt")
            self.assertEqual(re.findall(r"^\\ShowLine\{(\d+)\}", tex, re.M),
                             ["1", "2", "3", "4", "6", "10", "11"])
            self.assertEqual(re.findall(r"\\begin\{Verbatim\}\[firstnumber=(\d+)\]", tex), ["1", "2", "3", "6"])
        self.assertIn(r"\ShowLine{1}", listing_tex("", "empty.lkt"))
        # Line 2 looks ahead to a nonblank fifth. Line 7 has no following fifth.
        tex = listing_tex("a\nb\n\nc\nd\ne\nf\n \t\n", "tail.lkt")
        self.assertEqual(re.findall(r"^\\ShowLine\{(\d+)\}", tex, re.M), ["1", "4", "5", "8"])

    def test_headings_block_openers_and_closers_keep_their_contents(self):
        source = ("Preamble\nTwo lines.\n\n# Chapter\n\n## Details\n\n\nFirst sentence.\n\n"
                  "Second sentence.\nThird sentence.\n\nPenultimate sentence.\n\nLast sentence.\n\n"
                  "Next section\n------------\n\n@def example()\n\n  first()\n\n  next()\n\n"
                  "@val answer = 42\n\n%compiled[Wasm]\n\n  An immediate constant.\n\n"
                  "~~~~sh\n\n# shell comment\n\necho ok\n\n~~~~\n\n"
                  ":::Note\n\nOne paragraph.\n\nAnother paragraph.\n\n:::\n\nFinal text.\nTwo final lines.")
        lines = source.splitlines()
        tex = listing_tex(source, "x.lkt")
        ends = list(map(int, re.findall(r"^\\EndBlock\{\d+\}\{(\d+)\}", tex, re.M)))

        def block(row):
            return next(end for end in ends if end >= lines.index(row) + 1)

        for group in (("# Chapter", "## Details", "First sentence.", "Second sentence."),
                      ("Penultimate sentence.", "Last sentence."),
                      ("Next section", "------------", "@def example()", "  first()"),
                      ("@val answer = 42", "%compiled[Wasm]", "  An immediate constant."),
                      ("~~~~sh", "# shell comment"), ("echo ok", "~~~~"),
                      (":::Note", "One paragraph."), ("Another paragraph.", ":::")):
            self.assertEqual(len({block(row) for row in group}), 1, group)
        self.assertNotEqual(block("# shell comment"), block("echo ok"))
        self.assertNotEqual(block("  first()"), block("  next()"))

    @unittest.skipUnless(shutil.which("lualatex") and shutil.which("latexmk") and find_spec("pymupdf"),
                         "requires LuaLaTeX, latexmk and PyMuPDF")
    def test_pdf_moves_chained_headings_with_the_first_two_body_lines(self):
        import pymupdf

        lines = [f"lead {n}" for n in range(1, 61)]
        lines += ["", "# Chapter", "", "## Section", " \t", "First paragraph.", "",
                  "Second paragraph.", "Another line.", "", "Last paragraph."]
        with TemporaryDirectory() as name:
            root = Path(name)
            source = root / "example.lkt"
            source.write_text("\n".join(lines))
            with pymupdf.open(write_source_pdf(source, root)) as pdf:
                self.assertEqual(len(pdf), 2)
                self.assertIn("example.lkt:1-61", pdf[0].get_text())
                for row in ("# Chapter", "## Section", "First paragraph.", "Second paragraph."):
                    self.assertIn(row, pdf[1].get_text())

    @unittest.skipUnless(shutil.which("lualatex") and shutil.which("latexmk") and find_spec("pymupdf"),
                         "requires LuaLaTeX, latexmk and PyMuPDF")
    def test_measurement_pass_keeps_oversized_blocks_off_a4_pages(self):
        import pymupdf
        from literate_kotlin.render import compile_pdf

        source = "before\nstart\n\n" + "tall\n" * 100 + "\nend\nafter\n"
        with TemporaryDirectory() as name:
            root = Path(name)
            tex = root / "listing.tex"
            tex.write_text(listing_tex(source, "example.lkt").replace("@extra@sp", "0sp", 1), encoding="utf-8")
            compile_pdf(tex, root)
            self.assertRegex(tex.with_suffix(".log").read_text(), r"LKT extra sp: [1-9]\d*")
            with pymupdf.open(tex.with_suffix(".pdf")) as pdf:
                self.assertEqual(len(pdf), 1)
                text = pdf[0].get_text()
                self.assertIn("before", text)
                self.assertIn("after", text)
                self.assertNotIn("tall", text)

    @unittest.skipUnless(shutil.which("lualatex") and shutil.which("latexmk") and find_spec("pymupdf"),
                         "requires LuaLaTeX, latexmk and PyMuPDF")
    def test_pdf_labels_wrapping_and_breaks(self):
        import pymupdf

        # The middle run is taller than A4. Each marker must survive on one page.
        lines = [f"mark{i:03}" if i not in (28, 30, 31, 32, 132, 161) else "" for i in range(1, 162)]
        lines[4] += " longtext" * 50
        with TemporaryDirectory() as name:
            root = Path(name)
            source = root / "example.lkt"
            source.write_text("\n".join(lines) + "\n")
            date = datetime.fromtimestamp(source.stat().st_mtime).date().isoformat()
            with pymupdf.open(write_source_pdf(source, root)) as pdf:
                numbered, markers, page_edges = [], [], set()
                last = 0
                self.assertGreater(len(pdf), 1)
                self.assertGreater(pdf[0].rect.height, 842)
                for page in pdf:
                    text = page.get_text()
                    self.assertIn(date, text)
                    self.assertIn(f"Page {page.number + 1}/{len(pdf)}", text.splitlines())
                    first, end = map(int, re.search(r"^Listing of example\.lkt:(\d+)-(\d+)$", text, re.M).groups())
                    self.assertEqual(first, last + 1)
                    last = end
                    spans = [s for b in page.get_text("dict")["blocks"] if "lines" in b
                             for line in b["lines"] for s in line["spans"]]
                    labels = [int(s["text"]) for s in spans if s["color"] == 0xa6a6a6 and s["size"] < 7
                              and s["text"].strip().isdigit()]
                    numbered.extend(labels)
                    found = [int(x) for x in re.findall(r"mark(\d+)", text)]
                    self.assertEqual(found, [i for i in range(first, end + 1) if lines[i - 1]])
                    self.assertIn(found[0], labels)
                    self.assertIn(found[-1], labels)
                    page_edges.update((found[0], found[-1]))
                    if markers:
                        self.assertFalse(lines[found[0]-2].strip())
                    markers += found
                    for span in spans:
                        self.assertTrue(page.rect.contains(pymupdf.Rect(span["bbox"])), span["text"])
                self.assertEqual(markers, [i for i, line in enumerate(lines, 1) if line])
                self.assertEqual(last, len(lines))
                # Line 27 precedes blank 28 and blank fifth 30, across nonblank 29.
                # The last physical line, 161, is blank.
                expected = (set(range(5, 161, 5)) - {30}) | {1, 27, 29, 31, 32, 33, 133, 161}
                self.assertEqual(numbered, sorted(expected | page_edges))

    @unittest.skipUnless(shutil.which("lualatex") and shutil.which("latexmk") and find_spec("pymupdf"),
                         "requires LuaLaTeX, latexmk and PyMuPDF")
    def test_page_labels_skip_leading_and_trailing_blank_lines(self):
        import pymupdf

        lines = [" "] * 135 + ["firstContent", "lastContent", " \t", ""]
        with TemporaryDirectory() as name:
            root = Path(name)
            source = root / "example.lkt"
            source.write_text("\n".join(lines) + "\n")
            with pymupdf.open(write_source_pdf(source, root)) as pdf:
                self.assertGreater(len(pdf), 1)
                self.assertTrue(all("firstContent" not in page.get_text() for page in list(pdf)[:-1]))
                page = pdf[-1]
                self.assertIn("lastContent", page.get_text())
                labels = [int(s["text"]) for block in page.get_text("dict")["blocks"]
                          for row in block.get("lines", []) for s in row["spans"] if s["color"] == 0xa6a6a6]
                self.assertEqual([n for n in labels if n >= 136], [136, 137, 139])

    @unittest.skipUnless(shutil.which("git") and shutil.which("lualatex") and shutil.which("latexmk")
                         and find_spec("pymupdf"), "requires Git, LuaLaTeX, latexmk and PyMuPDF")
    def test_listing_path_and_range_in_header_and_origin_in_footer(self):
        import pymupdf

        origin = "https://example.org/a_b?q=two%20words&n=2#source"
        revision = Revision("2026-12-01", "d9cd7ef0123456789", "https://example.org/commit/d9cd7ef0123456789")
        with TemporaryDirectory() as name:
            root = Path(name)
            subprocess.run(["git", "init", "-q", root], check=True)
            source = root / "notes" / "long_example.lkt"
            source.parent.mkdir()
            source.write_text(f"@module notes.example\n\n@origin {origin}\n\n@val answer = 42\n")
            with patch("literate_kotlin.source_pdf.manuscript_revision", return_value=revision):
                result = write_source_pdf(source, root)
            with pymupdf.open(result) as pdf:
                page = pdf[0]
                text = page.get_text().splitlines()
                header = "Listing of notes/long_example.lkt:1-5"
                self.assertIn(header, text)
                self.assertIn("2026-12-01 d9cd7ef", text)
                self.assertIn(origin, text)
                self.assertIn("Page 1/1", text)
                links = {link["uri"]: link["from"] for link in page.get_links()}
                self.assertEqual(set(links), {origin, revision.url})
                title = page.search_for(header)[0]
                self.assertLess(title.y1, page.rect.height * 0.1)
                self.assertAlmostEqual(links[origin].x0, title.x0, delta=2)
                self.assertGreater(links[origin].y0, page.rect.height * 0.9)
                for field in ("Listing of", "notes/long_example.lkt:1-5", "2026-12-01 d9cd7ef",
                              origin, "Page 1/1"):
                    box = links[origin] if field == origin else page.search_for(field)[0]
                    blocks = page.get_text("dict", clip=box)["blocks"]
                    fonts = {s["font"] for b in blocks for line in b["lines"]
                             for s in line["spans"] if s["text"].strip()}
                    expected = "DejaVuSansMono-Bold" if field == "Listing of" else "DejaVuSansMono"
                    self.assertEqual(fonts, {expected}, field)

    @unittest.skipUnless(shutil.which("lualatex") and shutil.which("latexmk") and find_spec("pymupdf"),
                         "requires LuaLaTeX, latexmk and PyMuPDF")
    def test_ninety_columns_beside_four_digit_numbers(self):
        import pymupdf

        prefix = '@val sample = "'
        probes = {1000: "W", 1005: "𝒰"}
        lines = ["filler" if i % 20 else "" for i in range(1, 1006)]
        for number, glyph in probes.items():
            lines[number - 1] = prefix + glyph * (89 - len(prefix)) + '"'
        with TemporaryDirectory() as name:
            root = Path(name)
            source = root / "width.lkt"
            source.write_text("\n".join(lines))
            with pymupdf.open(write_source_pdf(source, root)) as pdf:
                seen = []
                for page in pdf:
                    spans = [s for b in page.get_text("dict")["blocks"] if "lines" in b
                             for line in b["lines"] for s in line["spans"]]
                    for label in spans:
                        if label["color"] != 0xa6a6a6 or label["text"] not in {"1000", "1005"}:
                            continue
                        number = int(label["text"])
                        row = [s for s in spans if s["bbox"][0] > label["bbox"][2]
                               and abs(s["origin"][1] - label["origin"][1]) < 0.1]
                        self.assertEqual("".join(s["text"] for s in row), lines[number - 1])
                        margin = 14 * 72 / 25.4
                        self.assertGreaterEqual(label["bbox"][0], margin - 0.1)
                        self.assertAlmostEqual(row[0]["bbox"][0] - label["bbox"][2], 7, delta=0.15)
                        self.assertLessEqual(row[-1]["bbox"][2], page.rect.width - margin + 0.1)
                        seen.append(number)
                self.assertEqual(seen, list(probes))
