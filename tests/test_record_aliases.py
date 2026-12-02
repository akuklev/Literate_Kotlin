import unittest
from pathlib import Path
from tempfile import TemporaryDirectory

from literate_kotlin.cli import convert
from literate_kotlin.document import SourceError
from literate_kotlin.tangle import Context, lower


class RecordAliases(unittest.TestCase):
    def test_grouped_record_fields(self):
        source = "@data Square(val x y : Double, val side : Double) `x y side`"
        self.assertIn("data Square(val x y : Double", lower(source))
        stock = lower(source, conventions=Context(jvm_records=True))
        self.assertIn("data class Square(val x : Double, val y : Double, val side : Double)", stock)
        self.assertIn('"${x} ${y} ${side}"', stock)
        grouped = "@data Edges<T>(left right : Map<String, List<T>> = emptyMap())"
        stock = lower(grouped, conventions=Context(jvm_records=True))
        for field in ("left", "right"):
            self.assertIn("val " + field + " : Map<String, List<T>> = emptyMap()", stock)

    def test_singleton_and_parameterized_aliases(self):
        binder = "@data Binder { Lambda `lam`, Pi `Π` }"
        term = """@data Term
  Sort(rank : Nat) `(𝓤 rank)`
  Bind(kind : Binder, body : Term) `(kind body)`
  ..."""
        later = "@data Extra(x : Term) : Term"
        for stock in (False, True):
            context = Context(jvm_records=stock)
            kinds = lower(binder, conventions=context)
            tree = lower(term, conventions=context)
            extra = lower(later, conventions=context)
            if stock:
                self.assertIn('Lambda { override fun toString() = "lam" }', kinds)
                self.assertIn('Pi { override fun toString() = "Π" }', kinds)
                self.assertIn('data class Sort(val rank : Nat) : Term', tree)
                self.assertIn('override fun toString() = "(𝓤 ${rank})"', tree)
                self.assertIn('override fun toString() = "(${kind} ${body})"', tree)
                self.assertIn('data class Extra(val x : Term) : Term', extra)
            else:
                self.assertIn("Lambda `lam`", kinds)
                self.assertIn("Sort(rank : Nat) `(𝓤 rank)`", tree)
                self.assertIn("Extra(x : Term) : Term", extra)

    def test_override_and_literal_parts_of_an_alias(self):
        term = """@data T
  Leaf(x : String) `($: x next)`
    def sample() = "override fun toString()"
  Head(x : String) `(x)`
    def override toString() = x
  Pair(x : String) `{x}` { def field() = x }"""
        code = lower(term, conventions=Context(jvm_records=True))
        self.assertIn(r'override fun toString() = "(\$: ${x} next)"', code)
        self.assertIn('override fun toString() = x', code)
        self.assertNotIn('"(${x})"', code)
        self.assertIn('override fun toString() = "{${x}}"', code)

    def test_implicit_alternative_in_a_closed_generic_family(self):
        context = Context(jvm_records=True)
        tree = lower("@data Tree<out T>\n  Leaf<T>(item : T) `item`", conventions=context)
        self.assertIn('sealed interface Tree<out T>', tree)
        self.assertIn('data class Leaf<T>(val item : T) : Tree<T>', tree)
        with self.assertRaisesRegex(SourceError, "trailing"):
            lower("@data Other(item : String) : Tree<String>", conventions=context)

    def test_qualified_overrides_in_the_paper_and_jvm_record(self):
        source = """@data Tree
  Leaf(text : String) `(text)`
  Pair(left : Tree, right : Tree)
  def operator get(i : Int32) : Tree = this

The test prints a tree.

@def override Tree.Pair.toString() =~ [\\{left}, \\{right}]

@override def Tree.Leaf.toString() : String
  return text

@def override operator Tree.Pair.get(i : Int32) = if (i = 0) left else right
"""
        with TemporaryDirectory() as temp:
            root = Path(temp)
            paper = root / "example.lkt"
            paper.write_text(source)
            convert(paper, root / "paper", extract_only=True)
            convert(paper, root / "stock", extract_only=True, jvm_records=True)
            published = (root / "paper/example.kt").read_text()
            stock = (root / "stock/example.kt").read_text()
            self.assertIn("override fun Tree.Pair.toString()", published)
            self.assertEqual((root / "paper/example.md").read_text(), (root / "stock/example.md").read_text())
            self.assertIn('data class Pair(val left : Tree, val right : Tree) : Tree {\n'
                          '    override fun toString() = "[${left}, ${right}]"', stock)
            self.assertIn("data class Leaf(val text : String) : Tree {\n"
                          "    override fun toString() : String {\n      return text", stock)
            self.assertEqual(stock.count("override fun toString()"), 2)
            self.assertIn("override operator fun get(i : Int)", stock)

    def test_unknown_qualified_override_reports_the_declaration(self):
        with TemporaryDirectory() as temp:
            paper = Path(temp) / "missing.lkt"
            paper.write_text("Intro.\n\n@override def Tree.Leef.toString() = name\n")
            with self.assertRaisesRegex(SourceError, "unknown value record Tree.Leef") as failure:
                convert(paper, paper.parent, extract_only=True, jvm_records=True)
            self.assertEqual(failure.exception.line, 3)

    def test_scoped_record_printers(self):
        source = r'''@data Tree
  Leaf(text : String) `text`
  Pair(left : Tree, right : Tree)

@class Show
  def override Tree.Pair.toString() =~ [\{left}, \{right}]
  class Nested
    def show(tree : Tree) = "$tree"
  def show(tree : Tree) = "$tree ${tree.toString()} \$tree"

@class Debug
  def show(tree : Tree) = "$tree"
'''
        with TemporaryDirectory() as temp:
            root = Path(temp)
            paper = root / "example.lkt"
            paper.write_text(source)
            convert(paper, root / "paper", extract_only=True)
            convert(paper, root / "stock", extract_only=True, jvm_records=True)
            published = (root / "paper/example.kt").read_text()
            self.assertIn("class Show {\n  override fun Tree.Pair.toString()", published)
            records, classes = (root / "stock/example.kt").read_text().split("class Show {")
            show, debug = classes.split("class Debug {")
            self.assertNotIn("recordText", records + debug)
            self.assertNotIn("override fun toString", records.split("data class Pair")[1])
            self.assertIn('private fun Tree.Pair.recordText() = "[${(left).recordText()}, ${(right).recordText()}]"', show)
            self.assertIn("is Tree.Pair -> this.recordText()", show)
            self.assertIn("else -> this.toString()", show)
            self.assertIn('class Nested {\n    fun show(tree : Tree) = "$tree"\n  }', show)
            self.assertIn(r'"${tree.recordText()} ${(tree.recordText()).recordText()} \$tree"', show)
            self.assertIn('"$tree"', debug)

    def test_existing_inline_record_member_keeps_its_own_body(self):
        source = """@data Box(x : String) { def original() = x }

@override def Box.toString() = original()
"""
        with TemporaryDirectory() as temp:
            paper = Path(temp) / "box.lkt"
            paper.write_text(source)
            convert(paper, paper.parent, extract_only=True, jvm_records=True)
            code = paper.with_suffix(".kt").read_text()
            self.assertIn("override fun toString() = original()\n  fun original() = x }", code)

    def test_forward_record_fields_in_file_order(self):
        source = """@def make() = Batch(listOf("item"), 0)
@def full(b : Batch<String>, n : Nat) = (n = b.items.size)
@def score(x : Int32) = x
@def before() = score(0)

@data Batch<T>(items : List<T>,
               limit : Nat)
  def score(x : Nat) = x
"""
        with TemporaryDirectory() as temp:
            root = Path(temp)
            paper = root / "batch.lkt"
            paper.write_text(source)
            for jvm in (False, True):
                out = root / ("jvm" if jvm else "published")
                convert(paper, out, extract_only=True, jvm_records=jvm)
                code = (out / "batch.kt").read_text()
                self.assertIn('Batch(listOf("item"), Nat.ZERO)', code)
                self.assertIn("n == " + ("Nat(b.items.size)" if jvm else "b.items.size"), code)
                self.assertIn("fun before() = score(0)", code)
                self.assertLess(code.index("fun make"), code.index("Batch<T>"))
