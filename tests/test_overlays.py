import unittest
from pathlib import Path
from tempfile import TemporaryDirectory

from literate_kotlin.cli import convert
from literate_kotlin.document import parts
from literate_kotlin.overlays import Sources
from literate_kotlin.render import markdown


class CollapsedOverlays(unittest.TestCase):
    def test_imports_display_in_manuscript_order_and_tangle_in_file_order(self):
        with TemporaryDirectory() as work:
            root = Path(work)
            module = b"(module\r\n\r\n  (func))"
            (root / "module.wat").write_bytes(module)
            source = root / "example.lkt"
            source.write_text("""@def first() = 1

%collapsedOverlay
  The last line first.

  %source[wat]{module.wat:3-3}

@def second() = 2

%collapsedOverlay
  %source[wat]{module.wat:1-3}

A literal example:

~~~~text
%collapsedOverlay
  %source[wat]{no-such-file:0-77}
~~~~
""")
            convert(source, root / "out", extract_only=True)
            self.assertEqual((root / "out/example.kt").read_text(), "fun first() = 1\n\nfun second() = 2\n")
            md = (root / "out/example.md").read_text()
            self.assertEqual(md.count("<details>"), 2)
            self.assertLess(md.index("lines 3–3"), md.index("lines 1–3"))
            used = Sources(root)
            tex = markdown(parts(source.read_text()), typeset=True, sources=used)
            self.assertIn("%begin{collapsedOverlay}{wat}", tex)
            self.assertIn("%begin{overlaySource}{second}", tex)
            self.assertEqual(tex.count("%begin{overlayListing}{wat}"), 2)
            self.assertLess(tex.index("%end{collapsedOverlay}"), tex.index("%begin{overlayListing}"))
            self.assertEqual(used.complete("wat"), module)

    def test_invalid_ranges_and_gaps_are_reported(self):
        with TemporaryDirectory() as work:
            root = Path(work)
            (root / "a.wat").write_text("one\n\nthree\n")
            sources = Sources(root)
            for span in ["0-1", "3-2", "1-4"]:
                with self.assertRaisesRegex(ValueError, "outside"):
                    sources.expand(f"%source[wat]{{a.wat:{span}}}\n")
            with self.assertRaisesRegex(ValueError, "inside the manuscript directory"):
                sources.expand("%source[wat]{../elsewhere.wat:1-1}\n")
            sources.expand("%source[wat]{a.wat:1-1}\n%source[wat]{a.wat:3-3}\n")
            with self.assertRaisesRegex(ValueError, "line 2 is missing"):
                sources.complete("wat")

    def test_inline_fence_and_explicit_language(self):
        sample = "%collapsedOverlay[wat]\n  ~~~~text\n  %source[wat]{absent:5-8}\n  ~~~~\n"
        md = markdown(parts(sample))
        self.assertIn("<summary>Wasm 🔍</summary>", md)
        self.assertIn("%source[wat]{absent:5-8}", md)
        self.assertNotIn("overlaySource", markdown(parts(sample), typeset=True))
        self.assertNotIn("overlayListing", markdown(parts(sample), typeset=True))
