import io
import shutil
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch

from literate_kotlin.cli import convert, notebook
from literate_kotlin.document import parts, SourceError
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
    def test_titled_module_only_emits_the_package_and_preserves_body_lines(self):
        source = ("@module demo.paper `Counts: #1 & #2`\n\n@origin https://example.org/a_b#tag\n"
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
            self.assertTrue(md.startswith('---\nmodule: "demo.paper"\ntitle: "Counts: #1 & #2"\n'))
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
