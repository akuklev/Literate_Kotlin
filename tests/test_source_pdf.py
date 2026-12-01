import re
import shutil
import unittest
from importlib.util import find_spec
from pathlib import Path
from tempfile import TemporaryDirectory

from pygments.lexers import get_lexer_for_filename
from pygments.token import Comment, Generic, Keyword, Name, Number, String

from literate_kotlin.source_pdf import listing_tex, write_source_pdf


class SourceListing(unittest.TestCase):
    def test_untitled_opening_keeps_its_literal_source(self):
        source = "@module `when`.parser\n\n@author Ada <a@example.org>\n\n@val answer = 42\n"
        tokens = list(get_lexer_for_filename("ParseXML.lkt").get_tokens_unprocessed(source))
        self.assertEqual("".join(word for _, _, word in tokens), source)
        kinds = {word: token for _, token, word in tokens}
        self.assertIn(kinds["`when`.parser"], Name.Namespace)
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
                  "%collapsedOverlay\n  %source[wat]{never-open.wat:3-9}\n\n"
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
                           "%source": Keyword, "never-open.wat": String, "9": Number,
                           "memory.copy": Name.Builtin, "// ordinary Kotlin": Comment}.items():
            self.assertIn(kinds[word], kind)
        self.assertIn("@def example()\n", kinds)

    def test_number_selection_and_unbreakable_groups(self):
        source = "\n\nword\nword\n \t\nword\nword\nword\nword\nword\nlast"
        for ending in ("", "\n"):
            tex = listing_tex(source + ending, "x.lkt")
            self.assertEqual(re.findall(r"^\\ShowLine\{(\d+)\}", tex, re.M), ["1", "2", "3", "6", "10"])
            self.assertEqual(re.findall(r"\\begin\{Verbatim\}\[firstnumber=(\d+)\]", tex), ["1", "2", "3", "6"])
        self.assertIn(r"\ShowLine{1}", listing_tex("", "empty.lkt"))

    @unittest.skipUnless(shutil.which("lualatex") and shutil.which("latexmk") and find_spec("pymupdf"),
                         "requires LuaLaTeX, latexmk and PyMuPDF")
    def test_pdf_labels_wrapping_and_breaks(self):
        import pymupdf

        # The middle run is taller than A4. Each marker must survive on one page.
        lines = [f"mark{i:03}" if i not in (31, 32, 132) else "" for i in range(1, 161)]
        lines[4] += " longtext" * 50
        with TemporaryDirectory() as name:
            root = Path(name)
            source = root / "example.lkt"
            source.write_text("\n".join(lines))
            with pymupdf.open(write_source_pdf(source, root)) as pdf:
                numbered, markers = [], []
                self.assertGreater(len(pdf), 1)
                self.assertGreater(pdf[0].rect.height, 842)
                for page in pdf:
                    spans = [s for b in page.get_text("dict")["blocks"] if "lines" in b
                             for line in b["lines"] for s in line["spans"]]
                    numbered += [int(s["text"]) for s in spans if s["color"] == 0xa6a6a6 and s["size"] < 7
                                 and s["text"].strip().isdigit()]
                    found = [int(x) for x in re.findall(r"mark(\d+)", page.get_text())]
                    if markers:
                        self.assertFalse(lines[found[0]-2].strip())
                    markers += found
                    for span in spans:
                        self.assertTrue(page.rect.contains(pymupdf.Rect(span["bbox"])), span["text"])
                self.assertEqual(markers, [i for i, line in enumerate(lines, 1) if line])
                expected = [i for i, line in enumerate(lines, 1)
                            if i == 1 or (i % 5 == 0 and line) or not lines[i-2]]
                self.assertEqual(numbered, expected)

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
