import io
import json
import shutil
import subprocess
import unittest
from importlib.util import find_spec
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch

from literate_kotlin.cli import convert, notebook
from literate_kotlin.document import parts, SourceError
from literate_kotlin.paper import paper_metadata, preamble, title_page, weave
from literate_kotlin.render import filename_title, highlighted, markdown
from literate_kotlin.revision import Revision

HEADER = """title: 'A & B: 100% of $x$'
source: https://example.org/_project_?x=3&y=two%20words#demo
author:
- M. A.:
    orcid: 0009-0001-6922-2870
    email: _a_@example.org
    affiliation:
    - First place
    - Second place
- GPT6:
    affiliation:
    - OpenAI
lualatex: https://example.org/_layout_.tex
"""


class PaperHeaders(unittest.TestCase):
    def test_title_case_from_the_source_stem(self):
        examples = {"ProofTerms": "Proof Terms", "checkProofTerms": "Check Proof Terms",
                    "parseHTTP2Response": "Parse HTTP2 Response", "XML": "XML",
                    "u\u0308berGraphen": "Über Graphen", "proof_terms-v2.notes": "Proof Terms V2 Notes"}
        for stem, title in examples.items():
            with self.subTest(stem=stem):
                self.assertEqual(filename_title(Path("AnotherFolder") / (stem + ".lkt")), title)

    def test_untitled_openings_extract_offline(self):
        with TemporaryDirectory() as name:
            root = Path(name)
            source = root / "HTTPServerGuide.lkt"
            for opening in ("@module demo.paper\n@author Ada <a@example.org>\n", "@module demo.paper\n",
                            "@module demo.paper ``\n", "@package demo.paper\nlualatex: local.tex\n", ""):
                with self.subTest(opening=opening):
                    source.write_text(opening + "\n# Body\n\n@val answer = 42\n")
                    with patch("subprocess.run", side_effect=AssertionError("expected offline extraction")):
                        convert(source, root / "out", extract_only=True)
                    article = (root / "out/HTTPServerGuide.md").read_text()
                    self.assertEqual(article.count('title: "HTTP Server Guide"'), 1)
                    self.assertIn("# Body", article)
                    code = "package demo.paper\n\n" if opening else ""
                    self.assertEqual((root / "out/HTTPServerGuide.kt").read_text(), code + "val answer = 42\n")
                    if "@author" in opening:
                        self.assertIn('email: "a@example.org"', article)

    def test_markdown_front_matter_and_percent_titles(self):
        source = Path("ProofTerms.lkt")
        for opening in ("---\ntitle: \"An explicit title\"\n---\n", "% An explicit title\n% Ada\n",
                        "---\nauthor: Ada\n\"title\": >\n  An explicit\n  title\n...\n"):
            with self.subTest(opening=opening):
                text = opening + "\n# Body\n"
                self.assertEqual(markdown(parts(text), manuscript=source), text)
        for opening in ("---\nauthor: Ada\n---\n", "---\ntitle: # to be filled in\nauthor: Ada\n---\n",
                        "---\ntitle: ''\nauthor: Ada\n---\n", "---\ntitle: >-\nauthor: Ada\n---\n", "%\n% Ada\n"):
            with self.subTest(opening=opening):
                result = markdown(parts(opening + "\n# Body\n"), manuscript=source)
                self.assertEqual(result.count("Proof Terms"), 1)
                self.assertIn("Ada", result)

    @unittest.skipUnless(shutil.which("pandoc"), "requires Pandoc's Markdown reader")
    def test_flow_style_front_matter_preserves_its_metadata(self):
        for fields, expected in (("{author: Ada}", "Proof Terms"), ("{title: Authored, author: Ada}", "Authored")):
            with self.subTest(fields=fields):
                text = markdown(parts("---\n" + fields + "\n---\n\nBody"), manuscript=Path("ProofTerms.lkt"))
                parsed = subprocess.check_output(["pandoc", "-f", "markdown", "-t", "json"], input=text, text=True)
                meta = json.loads(parsed)["meta"]
                self.assertEqual("".join(word.get("c", " ") for word in meta["title"]["c"]), expected)
                self.assertEqual(meta["author"]["c"][0]["c"], "Ada")

    @unittest.skipUnless(all(shutil.which(x) for x in ("pandoc", "lualatex", "latexmk")) and find_spec("pymupdf"),
                         "requires Pandoc, LuaLaTeX, latexmk and PyMuPDF")
    def test_woven_title_and_pdf_metadata_follow_the_input_filename(self):
        import pymupdf

        with TemporaryDirectory() as name:
            root = Path(name)
            paper = root / "HTTPServerGuide.lkt"
            paper.write_text("@module demo.paper\n@author Ada <a@example.org>\n\n# Parsing\n\n- One\n- Two\n")
            tex = root / "different-output.tex"
            weave(parts(paper.read_text()), tex, root, manuscript=paper)
            self.assertIn(r"\title{HTTP Server Guide}", tex.read_text())
            with pymupdf.open(tex.with_suffix(".pdf")) as pdf:
                self.assertEqual(pdf.metadata["title"], "HTTP Server Guide")
                self.assertIn("HTTP Server Guide", pdf[0].get_text())
                self.assertIn("Ada", pdf[0].get_text())

    def test_titled_module_only_emits_the_package_and_preserves_body_lines(self):
        source = ("@module de-mo.pa-per `Counts: #1 & #2`\n\n@origin https://example.org/a_b#tag\n"
                  "\n@author A. Writer <a+one@example.org>\n\n@texstyle layouts/Paper style.tex\n"
                  "\n# Body\n\n```text\n@author This is an example\n```\n\n@val answer = 42\n")
        with TemporaryDirectory() as name:
            root = Path(name)
            paper = root / "example.lkt"
            paper.write_text(source)
            for jvm in (False, True):
                with patch("subprocess.run", side_effect=AssertionError("expected offline extraction")):
                    convert(paper, root, extract_only=True, jvm_records=jvm)
                self.assertEqual((root / "example.kt").read_text(), "package demo.paper\n\nval answer = 42\n")
            md = (root / "example.md").read_text()
            self.assertTrue(md.startswith('---\nmodule: "de-mo.pa-per"\ntitle: "Counts: #1 & #2"\n'))
            self.assertIn('source: "https://example.org/a_b#tag"', md)
            self.assertIn('author:\n- "A. Writer":\n    email: "a+one@example.org"', md)
            self.assertIn('lualatex: "layouts/Paper style.tex"\n---', md)
            self.assertIn('# Body\n\n```text\n@author This is an example\n```', md)
            self.assertEqual(parts(source)[-1][0].line, len(source.splitlines()))
            cells = notebook(parts(source, paper=False))["cells"]
            self.assertEqual(cells[0]["source"], ["package demo.paper"])
            self.assertEqual(cells[-1]["source"], ["val answer = 42"])
        example = parts("@module `when`.paper `Title`\n@author Ada <a@example.org>\n\n    a code example\n")
        self.assertEqual(example[0][0].text, "@module `when`.paper\n")
        self.assertEqual(example[-1][0].text, "\n    a code example\n")

    @unittest.skipUnless(shutil.which("pandoc"), "typesetting requires Pandoc")
    def test_author_directives_supply_the_same_ordered_records_as_yaml(self):
        forms = [
            ("@author Ada:\n  orcid: 0000-0001-0002-0003\n  email: a@example.org\n"
             "  affiliation:\n  - First place\n  - Second place",
             [{"Ada": {"orcid": "0000-0001-0002-0003", "email": "a@example.org",
                       "affiliation": ["First place", "Second place"]}}]),
            ("@author\n- A. Writer:\n    affiliation: A university, department A\n"
             "- Zoë:\n    affiliation:\n    - One\n    - Two\n- GPT6.2 Astra:\n    affiliation: OpenAI",
             [{"A. Writer": {"affiliation": "A university, department A"}},
              {"Zoë": {"affiliation": ["One", "Two"]}}, {"GPT6.2 Astra": {"affiliation": "OpenAI"}}]),
            ("@author A. Writer <one@example.org>", [{"A. Writer": {"email": "one@example.org"}}]),
            ("@author\n- A. Writer <one@example.org>\n- B. Writer <two@example.org>",
             [{"A. Writer": {"email": "one@example.org"}}, {"B. Writer": {"email": "two@example.org"}}]),
        ]
        with TemporaryDirectory() as name:
            for directive, expected in forms:
                with self.subTest(directive=directive):
                    source = f"@module p `Title`\n\n{directive}\n\n@texstyle some.fmt\n"
                    fields = paper_metadata(parts(source)[1][0].text, Path(name))
                    self.assertEqual(fields, {"author": expected, "title": "Title", "lualatex": "some.fmt"})

    def test_bad_opening_identifies_the_directive_or_author(self):
        for field, line in [("@author", 3), ("@author\n- Ada <missing-end", 4),
                            ("@texstyle", 3), ("@origin first\n\n@origin second", 5)]:
            with self.subTest(field=field), self.assertRaises(SourceError) as error:
                parts("@module p `Paper`\n\n" + field)
            self.assertEqual(error.exception.line, line)

    def test_file_module_in_papers_and_notebooks(self):
        body = "\n# Body\n\n@val answer = 42\n"
        for marker in ("", "@"):
            declaration = marker + "module demo.paper\n"
            with self.subTest(marker=marker), TemporaryDirectory() as name:
                root = Path(name)
                paper = root / "example.lkt"
                for metadata in ("", HEADER):
                    paper.write_text(declaration + metadata + body)
                    convert(paper, root, extract_only=True)
                    self.assertEqual((root / "example.kt").read_text(), "package demo.paper\n\nval answer = 42\n")
                    if metadata:
                        self.assertIn('module: "demo.paper"\n' + HEADER, (root / "example.md").read_text())
                cells = notebook(parts(declaration + body, paper=False))["cells"]
                self.assertEqual(cells[0]["source"], ["package demo.paper"])
        self.assertEqual(parts("```text\nmodule demo.paper\n```")[0][0].kind, "prose")

    def test_tangle_keeps_package_and_markdown_keeps_header_offline(self):
        with TemporaryDirectory() as name:
            root = Path(name)
            src = root / "example.lkt"
            text = "@package demo.paper\n" + HEADER + "\n# Body\n\n@val answer = 42\n"
            src.write_text(text, encoding="utf-8-sig")
            with patch("literate_kotlin.paper.urlopen", side_effect=AssertionError("unexpected network I/O")):
                convert(src, root / "out", extract_only=True)
            self.assertEqual((root / "out/example.kt").read_text(), "package demo.paper\n\nval answer = 42\n")
            md = (root / "out/example.md").read_text()
            self.assertIn(HEADER, md)
            self.assertNotIn("@package", md)
            self.assertIn("# Body", md)
            last = parts(text)[-1][0]
            self.assertEqual(last.line, text.splitlines().index("@val answer = 42") + 1)

    def test_existing_package_and_fenced_examples_are_ordinary_content(self):
        for text in ("@package test\n\n# Section\n", "```text\n@package x\ntitle: X\n```\n"):
            self.assertNotIn("header", [b.kind for b, _ in parts(text)])
        self.assertNotIn("header", [b.kind for b, _ in parts("@package x\ntitle: notes\n", paper=False)])

    @unittest.skipUnless(shutil.which("pandoc"), "typesetting requires Pandoc")
    def test_metadata_preserves_literal_paths_authors_and_package_highlighting(self):
        with TemporaryDirectory() as name:
            fields = paper_metadata(HEADER, Path(name))
        self.assertEqual(fields["lualatex"], "https://example.org/_layout_.tex")
        self.assertEqual(fields["author"][0]["M. A."]["email"], "_a_@example.org")
        before, opening = title_page(fields, "demo.paper", Revision("2024-12-31"))
        self.assertIn(r"\footnotetext[0]{\LiterateSource}", before)
        self.assertIn(r"\LiterateTitleRow{\usebox{\LiteratePackageBox}}{\usebox{\LiterateRevisionBox}}", before)
        self.assertIn(r"\LiterateRightDate{}", opening)
        no_source, _ = title_page({**fields, "source": ""}, "demo.paper", Revision("2024-12-31"))
        self.assertNotIn(r"\footnotetext[0]", no_source)
        self.assertIn(r"\date{2024-12-31\texttt{\space \hphantom{0000000}}}", before)
        self.assertIn(r"\title{A \& B: 100\% of \$x\$}", before)
        self.assertIn(fields["source"], before)
        self.assertIn(r"First place · Second place\textLF{}GPT6 · OpenAI", before)
        self.assertIn(highlighted("package demo.paper", "literate-kotlin"), opening)
        _, opening = title_page(fields, "demo.paper", Revision("2024-12-31"), keyword="module")
        self.assertIn(highlighted("module demo.paper", "literate-kotlin"), opening)

    def test_revision_shows_seven_digits_and_links_to_the_full_commit(self):
        commit = "89abcde0123456789abcde0123456789abcde012"
        url = "https://example.org/project/commit/" + commit
        fields = {"title": "Example"}
        linked, _ = title_page(fields, "demo", Revision("2024-12-31", commit, url))
        plain, _ = title_page(fields, "demo", Revision("2024-12-31", commit))
        self.assertIn(r"\texttt{\space \href{" + url + "}{89abcde}}", linked)
        self.assertIn(r"\texttt{\space 89abcde}", plain)

    def test_relative_preamble_and_remote_formats(self):
        with TemporaryDirectory() as name:
            root = Path(name)
            local = root / "Nested style.tex"
            local.write_text("% style\n", encoding="utf-8-sig")
            self.assertEqual(preamble(local.name, root, root), ("% style\n", None, root))
            with patch("literate_kotlin.paper.urlopen", return_value=io.BytesIO(b"format")) as get:
                text, fmt, directory = preamble("https://example.org/_test_.fmt?v=1", root, root)
            get.assert_called_once_with("https://example.org/_test_.fmt?v=1", timeout=30)
            self.assertEqual(fmt.read_bytes(), b"format")
            self.assertTrue(text.startswith("%&" + fmt.stem))
            self.assertIsNone(directory)
            with self.assertRaisesRegex(ValueError, "preamble or a .fmt"):
                preamble("unrelated.pdf", root, root)


if __name__ == "__main__":
    unittest.main()
