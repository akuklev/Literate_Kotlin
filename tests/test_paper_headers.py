import io
import shutil
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch

from literate_kotlin.cli import convert, notebook
from literate_kotlin.document import parts
from literate_kotlin.paper import paper_metadata, preamble, title_page
from literate_kotlin.render import highlighted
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
