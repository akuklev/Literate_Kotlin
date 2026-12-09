import json
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory
import unittest

from pygments.lexers import get_lexer_by_name, get_lexer_for_filename
from pygments.token import Comment, Error, Keyword, Name, Operator, String

from literate_kotlin.cli import convert, notebook
from literate_kotlin.document import SourceError, blocks, parts
from literate_kotlin.lexers import ExtendedKotlinLexer, LiterateKotlinLexer
from literate_kotlin.tangle import Context, lower


class Lexing(unittest.TestCase):
    def check_tokens(self, lexer, code, expected):
        tokens = list(lexer.get_tokens_unprocessed(code))
        self.assertEqual("".join(value for _, _, value in tokens), code)
        for offset, kind, value in tokens:
            self.assertEqual(code[offset:offset+len(value)], value)
            self.assertNotEqual(kind, Error, value)
        for word, category in expected.items():
            self.assertTrue(any(v == word and k in category for _, k, v in tokens), word)

    def test_six_proposals(self):
        code = (
            "value data class Point(val x: Int)\n"
            "data List<T> { Empty : List<Any?>() }\n"
            "fun sort(c: pure(Logger::trace) Comparator<Int>)\n"
            "modal! extension Open { using@Open fun run(f: once? (&File)->Unit) }\n"
            "join fun x() & fun y() { return@x }\n"
            "@Main class App(@Flag(\"-v\") val v: Boolean) init(Config, Database)\n"
            "class Formatter<TEMPLATE : const String> by { makeType() }\n"
            "query fun Person.parent = anyOf(mother, father)\n"
            "class Functorial<this F : out * -> *> { contracts { law() } }\n")
        self.check_tokens(ExtendedKotlinLexer(), code, {"pure": Keyword, "modal!": Keyword,
            "extension": Keyword, "once?": Keyword, "@Open": Name.Label, "join": Keyword,
            "@Main": Name.Decorator, "@Flag": Name.Decorator, "init": Keyword, "const": Keyword,
            "query": Keyword, "anyOf": Name.Builtin, "this": Keyword, "contracts": Keyword})

    def test_academic_and_literal_contexts(self):
        self.check_tokens(LiterateKotlinLexer(),
            "reserve prefix n : Int32\ndef f(n) = 2n·n // 3  # note\n"
            "let x ?t : Float\nestablish A ≡ B within M\nprove △ABC by x ≤ y\n"
            "contract Sorting\nindexed data Vector\nrefined data SortedList\n"
            "def generated() = implement~ Stable merge sort.\n"
            "println~ call \\{f(1)}\nval q = 'en-US\n"
            'val s = "query ${foo("nested")}"\n{- outer {- inner -} -}',
            {"reserve": Keyword, "def": Keyword, "//": Operator, "# note": Comment,
             "within": Keyword, "prove": Keyword, "≡": Operator, "\\{": String.Interpol,
             "contract": Keyword, "indexed": Keyword, "refined": Keyword,
             "implement": Keyword, "~ Stable merge sort.": String.Other,
             "'en-US": String.Symbol, "{- outer {- inner -} -}": Comment})
        self.check_tokens(ExtendedKotlinLexer(), "val def = 42 // division?\n/* a /* b */ c */",
                          {"def": Name, "// division?": Comment, "/* a /* b */ c */": Comment})

    def test_def_headers_highlight_properties_modifiers_and_names(self):
        source = ("@def override operator Counter.get(i : Int32) = i\n"
                  "def infix String.matches(x : String) = x\n"
                  "def String.size ≔ length\ndef operator() = 0")
        self.check_tokens(LiterateKotlinLexer(), source, {
            "override": Keyword.Declaration, "operator": Keyword.Declaration,
            "infix": Keyword.Declaration, "get": Name.Function,
            "matches": Name.Function, "size": Name.Variable})
        self.check_tokens(LiterateKotlinLexer(), "def operator() = 0", {"operator": Name.Function})

    def test_example_module_and_example_are_contextual(self):
        lexer = LiterateKotlinLexer()
        self.check_tokens(lexer, "module demo.paper", {"module": Keyword.Declaration, "demo": Name.Namespace})
        for marker in ("", "@"):
            self.check_tokens(lexer, marker + "example module Checks\n  example `an escaped name`() = Unit", {
                marker + "example": Keyword.Declaration, "module": Keyword.Declaration,
                "Checks": Name.Class, "example": Keyword.Declaration, "`an escaped name`": Name.Function})
        self.check_tokens(lexer, "val example = rule.example", {"example": Name.Variable})
        self.check_tokens(lexer, "@example(1)", {"@example": Name.Decorator})
        self.check_tokens(lexer, "val module = box.example()", {"module": Name.Variable, "example": Name.Attribute})
        self.check_tokens(lexer, "def example() = Unit", {"example": Name.Function})

    def test_registered_lexers(self):
        self.assertIsInstance(get_lexer_by_name("xkt"), ExtendedKotlinLexer)
        self.assertIsInstance(get_lexer_by_name("academic-kotlin"), LiterateKotlinLexer)
        self.assertEqual(get_lexer_for_filename("plain.kt").name, "Kotlin")
        for ext in ("lkt", "nkt"):
            doc = get_lexer_for_filename("paper." + ext)
            self.check_tokens(doc, "# Example\n\n@def f() = true\n", {"@def": Keyword})

    def test_trailing_tilde_string_style(self):
        from literate_kotlin.render import FORMAT
        code = 'error~ Bad input\nrequire(ok)~ Expected\n  a value for \\{item}\nval s = "quoted"\n'
        self.check_tokens(LiterateKotlinLexer(), code, {
            "~ Bad input": String.Other, "~ Expected\n  a value for ": String.Other,
            "\\{": String.Interpol, "item": Name, "}": String.Interpol, '"quoted"': String.Double})
        style = FORMAT.style.style_for_token
        self.assertEqual(style(String.Other)["color"], style(String.Double)["color"])
        self.assertNotEqual(style(String.Other)["color"], style(Keyword)["color"])
        self.assertTrue(style(String.Other)["italic"])

    def test_contextual_identifiers_and_annotation_targets(self):
        for cls in (ExtendedKotlinLexer, LiterateKotlinLexer):
            lexer = cls()
            for name in ("file", "field", "delegate", "param", "property", "receiver",
                         "setparam", "get", "set", "value", "data", "out", "open", "join"):
                with self.subTest(lexer=cls.name, identifier=name):
                    self.check_tokens(lexer, "consume(" + name + ")", {name: Name})
                    self.check_tokens(lexer, "obj." + name, {name: Name.Attribute})
            self.check_tokens(lexer, '@file:JvmName("Demo") @get:Marker',
                              {"@file": Name.Decorator, "@get": Name.Decorator})
            self.check_tokens(lexer, 'value class Box<out T>(val x: T)',
                              {"value": Keyword.Declaration, "out": Keyword.Declaration})
            self.check_tokens(lexer, 'value data class Box(val x: Int)', {"value": Keyword.Declaration})
            self.check_tokens(lexer, 'Box::class', {"class": Keyword.Declaration})
            self.check_tokens(lexer, 'open', {"open": Name})
            self.check_tokens(lexer, 'open class C', {"open": Keyword.Declaration})
            self.check_tokens(lexer, 'finish? fun interface F', {"finish?": Keyword.Declaration})
            for name in ("data", "finish", "oneshot", "query"):
                self.check_tokens(lexer, name + "(item)", {name: Name})
            self.check_tokens(lexer, 'finish ()-> Unit', {"finish": Keyword.Declaration})
            self.check_tokens(lexer, "fun <T> List<T>.join(value: T) = value",
                              {"join": Name.Function, "value": Name})
            self.check_tokens(lexer, "join fun f() & fun g() { }", {"join": Keyword.Declaration})
            self.check_tokens(lexer, "var p: T\n  get() = field\n  set(value) { field = value }",
                              {"get": Keyword, "set": Keyword, "field": Name.Builtin, "value": Name})
            self.check_tokens(lexer, "fun <T> f() where T : Comparable<T>", {"where": Keyword})
        self.check_tokens(LiterateKotlinLexer(), "users ▸where { age > 18 }",
                          {"where": Name.Attribute})
        self.check_tokens(LiterateKotlinLexer(), "set obj.counter += i", {"set": Keyword})
        self.check_tokens(LiterateKotlinLexer(), r"\{…}", {r"\{": String.Interpol})

    def test_all_published_listings(self):
        from literate_kotlin.render import LEXERS, code_fences
        for manuscript in (Path(__file__).resolve().parents[1] / "papers").glob("*.tex"):
            for language, body, _ in code_fences(manuscript.read_text()):
                if language in LEXERS:
                    with self.subTest(paper=manuscript.stem, snippet=body[:30]):
                        self.check_tokens(LEXERS[language](), body, {})


class PaperInlines(unittest.TestCase):
    def test_native_beamer_and_markdown_use_the_same_tokens(self):
        from tools.paper_inlines import beamer_spans, definitions
        text = r'\texttt{file.open()} and \texttt{"\$\{i\}"}'
        codes = ['file.open()', '"${i}"']
        staged = beamer_spans(text)
        for code in codes:
            key = code.encode().hex()
            self.assertIn(r'\PaperInline{default}{' + key + '}', staged)
        records = ['default:' + code.encode().hex() for code in codes]
        colored = '\n'.join(definitions(records, 'extended-kotlin'))
        self.assertIn(r'\PYG{n}{file}', colored)
        self.assertIn(r'\PYG{n+na}{open}', colored)
        self.assertIn(r'\PYG{l+s+si}', colored)

    def test_explicit_inline_dialect_in_a_plain_text_paper(self):
        from tools.paper_inlines import definitions
        key = 'foo'.encode().hex()
        regular = next(definitions(['default:' + key], 'text'))
        self.assertIn(r'\endcsname{foo}', regular)
        kotlin = next(definitions(['literate-kotlin:' + 'set x = 1'.encode().hex()], 'text'))
        self.assertIn(r'\PYG{k}{set}', kotlin)


class Extraction(unittest.TestCase):
    def test_field_enum_and_qualified_negation(self):
        source = ("@enum Corner(val v h: Bool)\n"
                  "  TL(false, false), TR(false, true), BL(true, false), BR(true, true)  # four corners\n\n"
                  "@def override Corner.not() = Corner(!this.v, !this.h)\n")
        with TemporaryDirectory() as working:
            root = Path(working)
            paper = root / "corners.lkt"
            paper.write_text(source)
            for jvm in (False, True):
                convert(paper, root, extract_only=True, jvm_records=jvm)
                code = paper.with_suffix(".kt").read_text()
                self.assertIn("enum class Corner(val v: Boolean, val h: Boolean)", code)
                self.assertIn("BR(true, true);", code)
                self.assertIn("Corner.entries.single { entry -> entry.v == v && entry.h == h }", code)
                self.assertIn("operator fun Corner.not() = Corner(!this.v, !this.h)", code)

    def test_natural_literal_equality(self):
        for jvm in (False, True):
            context = Context(jvm_records=jvm)
            code = lower("@def compare(n : Nat, i : Int32) = (n = 0) ∨ (2 = n) ∨ (i = 0)",
                         conventions=context)
            self.assertIn("(n == Nat.ZERO) || (Nat(2) == n) || (i == 0)", code)

    def test_academic_straight_paths(self):
        self.assertEqual(lower("val rim = draw (0,0) -- (1,0) -- (1,1) -- (0,1) --cycle"),
                         "val rim = draw(point(0,0), point(1,0), point(1,1), point(0,1), closed = true)")
        self.assertEqual(lower("draw start -- (-1.5, centre.y) -- end"),
                         "draw(start, point(-1.5, centre.y), end)")
        self.assertEqual(lower("return draw a -- b -- c"), "return draw(a, b, c)")
        self.assertEqual(lower("val rim = draw a -- b -- c --cycle"),
                         "val rim = draw(a, b, c, closed = true)")
        self.assertEqual(lower('draw(a--, --b, "draw a -- b")'), 'draw(a--, --b, "draw a -- b")')

    def test_draw_picture_call_with_nested_and_named_arguments(self):
        src = 'draw curves.make(level(2),\n                 ink: css(")", "draw other()"))  # done'
        self.assertEqual(lower(src), 'draw(curves.make(level(2),\n                 ink = css(")", "draw other()")))  // done')
        self.assertEqual(lower('return draw plot(1)'), 'return draw(plot(1))')
        self.assertEqual(lower('val frame = canvas draw plot(1)'), 'val frame = canvas draw plot(1)')

    def test_singleton_data_sums(self):
        for src, header in (
            ("@data Binder { Lambda, Pi }", "enum class Binder { Lambda, Pi }"),
            ("@data Part\n  A, B, C", "enum class Part {"),
            ('@data Suit(symbol : String)\n  H("♥"), S("♠");\n  def label() = symbol',
             "enum class Suit(val symbol : String) {"),
        ):
            with self.subTest(src=src):
                self.assertTrue(lower(src).startswith("data "))
                self.assertIn(header, lower(src, conventions=Context(jvm_records=True)))
        self.assertIn("fun label() = symbol", lower(src, conventions=Context(jvm_records=True)))

    def test_collection_import_is_opt_in(self):
        from literate_kotlin.immutable import expand_defaults
        directive = "import collections.immutable.Default.*"
        quoted = '// ' + directive + '\nval s = """\n' + directive + '\n"""'
        self.assertEqual(expand_defaults(quoted), (quoted, False))
        with TemporaryDirectory() as tmp:
            root = Path(tmp)
            source = root / "Example.lkt"
            source.write_text("@" + directive + "\n\n@val xs = listOf(1) ▸map { it + 1 }\n")
            plain = convert(source, root / "plain", True)
            self.assertIn(directive, plain[0].read_text())
            self.assertEqual(len(plain), 2)
            stock = convert(source, root / "jvm", True, jvm_records=True)
            code = stock[0].read_text()
            self.assertNotIn(directive, code)
            for name in ("ImmutableList as List", "kotlinx.collections.immutable.plus",
                         "literate.kotlin.immutable.plus", "persistentMapOf as mapOf", "toPersistentSet as toSet",
                         "mapPersistent as map", "xs = listOf(1).map"):
                self.assertIn(name, code)
            runtime = root / "jvm/runtime/LiterateImmutable.kt"
            self.assertEqual(stock[-1], runtime)
            self.assertIn("Iterable<T>.mapPersistent", runtime.read_text())
            source.write_text("@val label = \"" + directive + "\"")
            self.assertEqual(len(convert(source, root / "other", True, jvm_records=True)), 2)

    def test_collection_import_in_notebooks(self):
        with TemporaryDirectory() as tmp:
            root = Path(tmp)
            nkt = root / "Lists.nkt"
            nkt.write_text("Text about import collections.immutable.Default.*\n\n"
                           "@import collections.immutable.Default.*\n\n@run listOf(1, 2)\n")
            out = convert(nkt, root / "jvm", True, jvm_records=True)
            cells = json.loads(out[0].read_text())["cells"]
            self.assertIn("collections.immutable.Default.*", "".join(cells[0]["source"]))
            self.assertIn("ImmutableList as List", "".join(cells[1]["source"]))
            self.assertEqual(out[-1].name, "LiterateImmutable.kt")

    def test_computed_def_and_function_modifiers(self):
        expected = {"@def now=clock()": "val now get() =clock()",
                    "@def matched ≔ (x = y)": "val matched get() = (x == y)",
                    "@def now() = clock()": "fun now() = clock()",
                    "@val snapshot = clock()": "val snapshot = clock()",
                    "@def override count : Nat = 0": "override val count : Nat get() = Nat.ZERO",
                    "@def String.test : (String)-> Boolean = { it = this }":
                        "val String.test : (String)-> Boolean get() = { it == this }",
                    "@def override operator Box.get(i : Int32) = i": "override operator fun Box.get(i : Int) = i",
                    "@def infix Box.matches(x : Box) = x": "infix fun Box.matches(x : Box) = x",
                    '@def label =~ def override get()': 'val label get() = "def override get()"'}
        for source, code in expected.items():
            with self.subTest(source=source):
                self.assertEqual(lower(source), code)

    def test_example_modules_and_quantified_obligations(self):
        source = ("@example module Checks\n  example first() = Unit\n"
                  "  example `a second case`() = Unit\n  def example() = Unit\n"
                  "  example minimum(some_int : ()-> Int32)\n"
                  "    val x = some_int()\n    val y = some_int()\n"
                  "    if (x ≤ y)\n      check(minOf(x, y) = x)")
        expected = ("internal class Checks {\n  @kotlin.test.Test fun first() = Unit\n"
                    "  @kotlin.test.Test fun `a second case`() = Unit\n  fun example() = Unit\n"
                    "  fun minimum(some_int : ()-> Int) {\n"
                    "    val x = some_int()\n    val y = some_int()\n"
                    "    if (x <= y) {\n      check(minOf(x, y) == x)\n    }\n  }\n}")
        for targeting_jvm in (False, True):
            self.assertEqual(lower(source, conventions=Context(jvm_records=targeting_jvm)), expected)
        self.assertEqual(lower(source.removeprefix("@")), expected)
        self.assertEqual(lower('@val example = obj.example("example module")'),
                         'val example = obj.example("example module")')
        self.assertEqual(lower("@example first() = Unit"), "@kotlin.test.Test fun first() = Unit")
        self.assertEqual(lower("@example module(some_x : Int32) = check(some_x = some_x)"),
                         "fun module(some_x : Int) = check(some_x == some_x)")
        annotation = "@kotlin.test.Test"
        self.assertEqual(parts(annotation)[0][0].kind, "code")
        self.assertEqual(lower(annotation), annotation)

    def test_value_records_and_deferred_alternatives(self):
        from literate_kotlin.tangle import Context
        family = "@data Term\n  Atom(rank : Nat, rest : List<Term> = emptyList()) : Term\n  ..."
        later = "@data Next(term : Term, depth : Nat = 0) : Term\n  def visit() = Atom(0)"
        for targeting_jvm in (False, True):
            ctx = Context(jvm_records=targeting_jvm)
            decl = lower(family, conventions=ctx)
            extension = lower(later, conventions=ctx)
            self.assertIn("Atom(Nat.ZERO)", extension)
            self.assertIn("depth : Nat = Nat.ZERO", extension)
            if targeting_jvm:
                self.assertIn("sealed interface Term {", decl)
                self.assertIn("data class Atom(val rank : Nat, val rest : List<Term> = emptyList()) : Term", decl)
                self.assertNotIn("...", decl)
                self.assertIn("data class Next(val term : Term,", extension)
            else:
                self.assertIn("data Term {", decl)
                self.assertIn("  ...\n}", decl)
                self.assertIn("data Next(term : Term,", extension)

    def test_trailing_lambda_on_persistent_builder(self):
        code = lower("@val xs = listOf<Item>() ▸mutate fun(rows)\n  rows.add(item)")
        self.assertIn(".mutate { rows ->", code)

    def test_closed_sums_and_position_of_ellipsis(self):
        from literate_kotlin.tangle import Context
        ctx = Context()
        lower("@data Root\n  Leaf(value : Nat) : Root", conventions=ctx)
        with self.assertRaisesRegex(SourceError, "trailing"):
            lower("@data Late(x : Nat) : Root", conventions=ctx)
        with self.assertRaisesRegex(SourceError, "last member"):
            lower("@data Root\n  ...\n  Leaf(x : Nat) : Root")
        src = "@data AdtList<out T>\n  Cons<T>(head : T, tail : AdtList<T>) : AdtList<T>\n  Nil : AdtList<Nothing>()"
        projected = lower(src, conventions=Context(jvm_records=True))
        self.assertIn("data object Nil : AdtList<Nothing>", projected)
        self.assertNotIn("Nothing>()", projected)

    def test_layout_and_literals(self):
        code = '@def main()\n  if (2 ≤ 3)  # why\n    println~ yes ∧ no\n  else\n    println("a ≠ b")'
        result = lower(code)
        self.assertIn("if (2 <= 3) {  // why", result)
        self.assertIn('println("yes ∧ no")', result)
        self.assertIn('println("a ≠ b")', result)
        self.assertEqual(result.count("{"), result.count("}"))

    def test_continuations_end_marks_and_tidy_strings(self):
        src = '@def f(x : Int32,\n       y : Int32)\n  if (x = y)\n    println~\n      $3: \\{x}\n      done\n  ■ if\n  return x +\n   y'
        result = lower(src)
        self.assertIn('y : Int) {', result)
        self.assertIn('if (x == y)', result)
        self.assertIn(r'println("\$3: ${x}\ndone")', result)
        self.assertIn('return x +\n   y', result)
        self.assertNotIn('■', result)

    def test_sugar(self):
        self.assertEqual(lower("@def eq(x y : Int32) = (x = y)"), "fun eq(x: Int, y: Int) = (x == y)")
        self.assertEqual(lower("@val x = xs ▸filter { it ≥ 0 } ▸first?"), "val x = xs.filter { it >= 0 }.firstOrNull()")
        self.assertEqual(lower("@val y = x ▸ f ▸? g"), "val y = x.let { f(it) }?.let { g(it) }")
        self.assertIn(".floorDiv(2)", lower("@val n = -3 // 2"))
        self.assertIn(".toDouble()", lower("@val n = 3 / 2"))
        self.assertEqual(lower("@val v = f(x: 3)"), "val v = f(x = 3)")
        self.assertEqual(lower("@val one = 1 {- {- nested -} + 2 -}").strip(), "val one = 1")

    def test_equality_on_the_right_of_a_binding(self):
        for head in ("@val isEqual =", "@var flag : Boolean =", "@set flag =", "@def same() =", "@def same ≔"):
            with self.subTest(head=head):
                self.assertIn("= (a == b)", lower(head + " (a = b)"))
                for rhs in ("a = b", "(a) = b", "f(a) = g(b)"):
                    with self.assertRaisesRegex(SourceError, "parenthesize an equality"):
                        lower(head + " " + rhs)
        self.assertIn("ok : Boolean = (a == b)", lower("@def f(ok : Boolean = (a = b)) = ok"))
        with self.assertRaisesRegex(SourceError, "parenthesize an equality"):
            lower("@def f(ok : Boolean = a = b) = ok")
        for code, line in [("@val flag =\n  a = b", 21),
                           ("@def run()\n  val flag = a = b", 21),
                           ("@def run() {\n  val flag = call<A, B>() = other\n}", 21),
                           ("@val flag = f(x)\n ▸next = other", 21)]:
            with self.assertRaisesRegex(SourceError, "parenthesize an equality") as error:
                lower(code, first_line=20)
            self.assertEqual(error.exception.line, line)
        self.assertIn("if (a == b) f(a == c) else false", lower("@val x = if (a = b) f(a = c) else false"))
        self.assertIn('val label = "a = b"', lower('@val label =~ a = b'))
        self.assertIn("val x = a\n  b == c", lower("@def f() {\n  val x = a\n  b = c\n}"))

    def test_function_type_arrow_spacing(self):
        for arrow in ("->", "→"):
            s = f"@def group(body : Rows.(){arrow} Unit) = body()"
            self.assertIn("Rows.()-> Unit", lower(s))
            self.assertIn("(A, B)-> C", lower(f"@typealias PairFn = (A, B) {arrow} C"))
            self.assertIn("Rows.()-> Unit", lower(s.replace("Rows.()", "Rows.() ")))
        self.assertEqual(lower("@typealias Chain = ((A) -> B) -> (C) -> D"), "typealias Chain = ((A)-> B)-> (C)-> D")
        self.assertIn("listOf<(A)-> B>()", lower("@val f = listOf<(A) -> B>()"))
        self.assertIn("(cb: (A)-> B)-> C", lower("@def apply(f : (cb: (A) -> B) -> C) = run(f)"))
        for arrow in ("->", "↦"):
            self.assertIn("ready(x) -> true", lower(f"@def pick() = when\n  ready(x) {arrow} true"))
            self.assertIn("is (A) -> call(k = 1)", lower(f"@def pick(x : K) = when (x)\n  is (A) {arrow} call(k: 1)"))
        self.assertIn("(x, y) -> x", lower("@val first = { (x, y) -> x }"))
        self.assertIn('"() -> X"', lower('@val sample = "() -> X"'))
        self.assertIn("f(k = 1)", lower("@val ok = x < f(k: 1) && y > (z)"))

    def test_offside_when_arms_and_fold(self):
        source = ("@def size(xs : List<String>) = when (xs.size)\n"
                  "  0 ↦ 0\n  else ↦\n"
                  "    val head = xs[0]? ?: error~ Missing head\n"
                  "    xs ▸fold(head.length) fun(n, x)\n      n +\n       x.length")
        self.assertEqual(lower(source),
                         'fun size(xs : List<String>) = when (xs.size) {\n  0 -> 0\n  else -> {\n'
                         '    val head = xs.getOrNull(0) ?: error("Missing head")\n'
                         '    xs.fold(head.length) { n, x ->\n      n +\n       x.length\n    }\n  }\n}')
        explicit = '@val x = when {\n  ok ↦ xs.map { x ↦\n    x\n  }\n}'
        self.assertEqual(lower(explicit), 'val x = when {\n  ok -> xs.map { x ->\n    x\n  }\n}')

    def test_trailing_message_arguments(self):
        self.assertEqual(lower('@val x = requireNotNull(xs[i]?)~ Missing value'),
                         'val x = requireNotNull(xs.getOrNull(i)) { "Missing value" }')
        self.assertEqual(lower(r'@def f() = require(ok(x))~ Unexpected \{name}'),
                         'fun f() = require(ok(x)) { "Unexpected ${name}" }')
        self.assertEqual(lower('@val x = write(f(x), g())~ message'),
                         'val x = write(f(x), g(), "message")')
        self.assertEqual(lower('@val x = write()~ message'), 'val x = write("message")')

    def test_trailing_strings_as_lambda_results(self):
        self.assertEqual(lower(r'@val slot = xs ▸fold("fzero") fun(i, _)~ (fsucc \{i})'),
                         'val slot = xs.fold("fzero") { i, _ -> "(fsucc ${i})" }')
        self.assertEqual(lower(r'@val rows = xs ▸map fun(x)~ \{x ▸name}'),
                         'val rows = xs.map { x -> "${x.name()}" }')
        self.assertEqual(lower('@val f = fun()~ done'), 'val f = { "done" }')
        self.assertEqual(lower('@val f = fun (x)~ result'), 'val f = { x -> "result" }')
        self.assertEqual(lower('@val f = fun((a, b))~\n' + r'  \{a}: \{b}'),
                         'val f = { (a, b) -> "${a}: ${b}" }')

    def test_trailing_strings_in_assignments_and_when_arms(self):
        self.assertEqual(lower(r'@val module =~ \{family.reference}Catalogue'),
                         'val module = "${family.reference}Catalogue"')
        self.assertEqual(lower('@def tag(x : Boolean) = when (x)\n  true ↦~ yes\n  else ↦~ no'),
                         'fun tag(x : Boolean) = when (x) {\n  true -> "yes"\n  else -> "no"\n}')

    def test_tex_declaration_markers_and_kotlin_annotations(self):
        from literate_kotlin.render import markdown
        source = ('@file:JvmName("Example")\n\n@Deprecated("old")\n@def f() = 0\n'
                  '\n@class Tests\n  @Test\n  def check() = Unit\n'
                  '\n```literate-kotlin\n@def verbatim() = 1\n```\n')
        edition = markdown(parts(source), typeset=True)
        for wanted in ('@file:JvmName', '@Deprecated', 'def f()', 'class Tests', '  @Test', '@def verbatim'):
            self.assertIn(wanted, edition)
        for directive in ('@def f()', '@class Tests'):
            self.assertNotIn(directive, edition)
            self.assertIn(directive, markdown(parts(source)))

    def test_dashes_in_package_names_and_imports(self):
        context = Context()
        for declaration in ("@module", "module", "@package", "package"):
            self.assertEqual(lower(declaration + " pts-rk.point-free", conventions=context),
                             "package ptsrk.pointfree")
        for source, expected in (
                ("@import wh-en.math.IntSet", "import `when`.math.IntSet"),
                ("@import api.`Old-Object`.method", "import api.`Old-Object`.method"),
                ("@import pts-rk.point-free.Term.*", "import ptsrk.pointfree.Term.*"),
                ("@import lib-core.io-2.`read-file` as `my-read`", "import libcore.io2.`read-file` as `my-read`"),
                ("@val x = lib-core.io-2.`read-file`(pts-rk.point-free.path)",
                 "val x = libcore.io2.`read-file`(ptsrk.pointfree.path)"),
                ("@val diff = a-b.x", "val diff = a-b.x"),
                ('@val label = "pts-rk.point-free"', 'val label = "pts-rk.point-free"')):
            self.assertEqual(lower(source, conventions=context), expected)

    def test_adjacent_imports(self):
        from literate_kotlin.render import markdown
        src = "@import a.One\n@import b.Two\n\nAbout these imports.\n"
        entries = parts(src)
        self.assertEqual(len(entries), 2)
        self.assertEqual(lower(entries[0][0].text), "import a.One\nimport b.Two")
        self.assertIn("@import a.One\n@import b.Two", markdown(entries))
        self.assertIn("import a.One\nimport b.Two", markdown(entries, typeset=True))
        replaced = parts(src.split("\n\n")[0] + "\n@kotlin\n  import c.Two\n")
        self.assertEqual([impl for _, impl in replaced], [None, "import c.Two"])
        separate = parts("@import a.One\n\n@import b.Two\n")
        self.assertEqual(sum(block.kind == "code" for block, _ in separate), 2)

    def test_hanging_parameters_follow_the_rendered_header(self):
        from literate_kotlin.render import markdown
        header = '@data Pair(left : String = "x,)",'
        src = header + '\n' + ' ' * header.index('left') + 'right : String)\n  def get() = right'
        editions = [src, markdown(parts(src), typeset=True), lower(src),
                    lower(src, conventions=Context(jvm_records=True))]
        for text in editions:
            rows = text.splitlines()
            left = next(row for row in rows if 'Pair(' in row)
            right = next(row for row in rows if 'right : String)' in row)
            self.assertEqual(left.index('left'), right.index('right'))
            self.assertTrue(any(row.startswith(('  def get()', '  fun get()')) for row in rows))
        self.assertIn('\n right : String)', lower(src.replace(' ' * header.index('left'), ' ')))

    def test_hanging_arguments_in_a_nullary_expression_body(self):
        from literate_kotlin.render import markdown
        header = '@def Square.centre() = Point(x + half,'
        src = header + '\n' + ' ' * header.index('x +') + 'y + half)'
        for text in (src, markdown(parts(src), typeset=True), lower(src)):
            rows = text.splitlines()
            x = next(row for row in rows if 'x + half' in row)
            y = next(row for row in rows if 'y + half' in row)
            self.assertEqual(x.index('x +'), y.index('y +'))

    def test_integer_packs_and_callable_singletons(self):
        src = ('@data Family(count : Nat)\n  A(2), B(3);\n'
               '  def operator invoke(shape : Nat, vararg ranks : Int) = takeRanks(listOf(*ranks))')
        for jvm in (False, True):
            ctx = Context(jvm_records=jvm)
            def kt(text):
                return lower(text, conventions=ctx)
            kt('@def takeRanks(xs : List<Nat>) = xs')
            fixture = kt(src)
            self.assertIn('A(Nat(2)), B(Nat(3))', fixture)
            self.assertIn('ranks.asIterable().map(::Nat)' if jvm else 'listOf(*ranks)', fixture)
            calls = kt('@def sample(n : Nat) = Family.B(0, n, -1, 18446744073709551617)')
            number = 'n.value' if jvm else 'n'
            self.assertIn(f'Family.B(Nat.ZERO, {number}, -java.math.BigInteger.ONE, '
                          'java.math.BigInteger("18446744073709551617"))', calls)
            self.assertIn('Other.B(0, 2)', kt('@val other = Other.B(0, 2)'))
            self.assertIn('Family.A(Nat(1))', kt('@val empty = Family.A(1)'))
            self.assertIn('listOf(*ranks)', kt('@def copy(ranks : Array<Nat>) = takeRanks(listOf(*ranks))'))
            shadow = kt('@def scoped(vararg ranks : Int)\n  if (ok)\n'
                        '    val ranks = other\n    takeRanks(listOf(*ranks))\n  takeRanks(listOf(*ranks))')
            self.assertEqual(shadow.count('listOf(*ranks)'), 1 if jvm else 2)

    def test_natural_ranges_and_nested_lists(self):
        for target in (False, True):
            ctx = Context(jvm_records=target)
            xs = lower('@val samples = listOf<List<Nat>>(listOf(0, 2), listOf(3))', conventions=ctx)
            self.assertIn('listOf(Nat.ZERO, Nat(2)), listOf(Nat(3))', xs)
            source = ('@def loops(end : Nat)\n  for (k : Nat in 0..end) use(k)\n'
                      '  for (k : Nat in 1..3) use(k)\n  for (k in 0..3) use(k)')
            code = lower(source, conventions=ctx)
            self.assertIn('Nat.ZERO..end', code)
            self.assertIn('Nat(1)..Nat(3)', code)
            self.assertIn('k in 0..3', code)

    def test_natural_literals(self):
        ctx = Context()
        def kt(source):
            return lower(source, conventions=ctx)
        self.assertIn("Nat.ZERO", kt("@class Call(val depth : Nat = 0, val numbers : List<Nat>, val index : Int32)"))
        self.assertIn("Call(Nat.ZERO, listOf(Nat.ZERO, Nat(1)), 0)",
                      kt("@val c = Call(0, listOf(0, 1), 0)"))
        self.assertIn("Call(ds[0], List(2) { Nat.ZERO }, 1)",
                      kt("@val c = Call(ds[0], List(2) { 0 }, 1)"))
        self.assertIn("if (ok) 0 else 1", kt("@val n = if (ok) 0 else 1"))
        self.assertIn("-> Nat.ZERO", kt("@def level(k : Int32) : Nat = when (k)\n  0 ↦ 0\n  else ↦ other"))
        self.assertIn("0 -> 0", kt("@def machine(k : Int32) = when (k)\n  0 ↦ 0\n  else ↦ 1"))
        kt("@def add(x y : Nat) = x + y")
        self.assertIn("add(Nat.ZERO, Nat(1))", kt("@val a = add(0, 1)"))
        large = "9" * 5000
        self.assertIn('BigInteger("' + large + '", 10)', kt("@val huge : Nat = " + large))

    def test_natural_collection_sizes(self):
        for jvm in (False, True):
            ctx = Context(jvm_records=jvm)
            lower("@data Row(items : List<String>)", conventions=ctx)
            lower("@def level(n : Nat) = n", conventions=ctx)
            src = ("@def example(xs : PersistentList<String>, r : Row, k : Nat)\n"
                   "  val d = xs.size\n  val bound : Nat = r.items.size\n"
                   "  check(k = r.items.size)\n  check(xs.size ≠ k)\n"
                   "  level(xs.size)\n  level(d)\n  xs.subList(0, d)")
            code = lower(src, conventions=ctx)
            for value in ("r.items.size", "xs.size", "d"):
                self.assertEqual(f"Nat({value})" in code, jvm)
            self.assertIn("xs.subList(0, d)", code)
            self.assertIn("val d = xs.size", code)
            self.assertIn("k == " + ("Nat(r.items.size)" if jvm else "r.items.size"), code)
            self.assertIn(("Nat(xs.size)" if jvm else "xs.size") + " != k", code)
            self.assertIn("level(" + ("Nat(d)" if jvm else "d") + ")", code)
            arm = lower("@def count(xs : Array<String>, ok : Boolean) : Nat = when (ok)\n"
                        "  true ↦ xs.size\n  else ↦ 0", conventions=ctx)
            self.assertIn("true -> " + ("Nat(xs.size)" if jvm else "xs.size"), arm)

    def test_native_sizes_and_user_properties(self):
        ctx = Context(jvm_records=True)
        lower("@data Result(size : Nat)", conventions=ctx)
        lower("@def level(n : Nat) = n", conventions=ctx)
        code = lower("@def sample(r : Result, xs : List<String>, n : Nat)\n"
                     "  level(r.size)\n  xs.subList(0, xs.size)\n"
                     "  check(n + xs.size = n)\n  check(n = n + xs.size)", conventions=ctx)
        self.assertNotIn("Nat(", code)
        shadow = lower("@def f(xs : List<String>, n : Nat)\n"
                       "  if (true)\n    val n = 2\n    check(n = xs.size)", conventions=ctx)
        self.assertIn("n == xs.size", shadow)
        shadow = lower("@def f(xs : List<String>, n : Nat)\n"
                       "  xs.indices.forEach { n ↦ check(n = xs.size) }", conventions=ctx)
        self.assertIn("n == xs.size", shadow)

    def test_receiver_call_before_type_test(self):
        ctx = Context()
        lower("@def Value.inspect(context : List<Value> = emptyList()) : Value? = this", conventions=ctx)
        self.assertEqual(lower("@def ok(x : Value) = require(x inspect is Sort)~ Type expected", conventions=ctx),
                         'fun ok(x : Value) = require(x.inspect() is Sort) { "Type expected" }')
        self.assertIn("return inspect is Sort",
                      lower("@def unchanged(inspect : Any)\n  return inspect is Sort", conventions=ctx))

    def test_reserved_parameters(self):
        conventions = Context()
        lower("@reserve m : Int32, prefix n : Int32, suffix count : Int64", conventions=conventions)
        s = lower("@def f(m2, nUsers, itemCount) = m2 + nUsers + itemCount", conventions=conventions)
        self.assertIn("m2: Int, nUsers: Int, itemCount: Long", s)

    def test_mathematical_integers_and_string_interpolation(self):
        domain = Context()
        lower("@reserve n : Int", conventions=domain)
        self.assertIn("n: java.math.BigInteger", lower("@def succ(n) = n + 1", conventions=domain))
        self.assertIn("BigInteger.ONE", lower("@def succ(n) = n + 1", conventions=domain))
        self.assertIn('succ(java.math.BigInteger("42"))', lower("@val y = succ(42)", conventions=domain))
        self.assertIn("RoundingMode.FLOOR", lower("@def half(n : Int) = n // 2"))
        self.assertEqual(lower('@val s = "x=${2·3}"'), 'val s = "x=${2*3}"')
        self.assertEqual(lower(r'@val s = "\${2·3}"'), r'val s = "\${2·3}"')

    def test_notebook(self):
        src = "An example\n\n```kotlin\n@run displayedOnly()\n```\n\n@def inc(n : Int32) = n + 1\n\n@run(collapsed: true, autoexec: false) `Once`:\n  inc(2)\n@expect 3\n"
        self.assertEqual("".join(b.text for b in blocks(src)), src)
        nb = notebook(parts(src))
        self.assertEqual([c["cell_type"] for c in nb["cells"]], ["markdown", "code", "code"])
        cell = nb["cells"][-1]
        self.assertTrue(cell["metadata"]["collapsed"])
        self.assertEqual(cell["metadata"]["name"], "Once")
        self.assertFalse(cell["metadata"]["literate_kotlin"]["autoexec"])
        self.assertEqual(cell["outputs"], [])
        self.assertIn("else -> 3", "".join(cell["source"]))
        self.assertIn("check(actual == expected)", "".join(cell["source"]))
        self.assertEqual(nb["metadata"]["kernelspec"]["name"], "kotlin")
        self.assertEqual(nb, notebook(parts(src)))

    def test_preserves_notebook_bindings_and_use_site_annotations(self):
        n = notebook(parts("@run\n  val x = 3\n  x + 1\n@expect 4\n@run x\n"))
        self.assertTrue("".join(n["cells"][0]["source"]).startswith("val x = 3\nrun {"))
        self.assertEqual(lower('@file:JvmName("Demo")'), '@file:JvmName("Demo")')

    def test_functional_notation_and_aliases(self):
        c = Context()
        self.assertEqual(lower("@def apply(f : Int32 -> Int32, x : Int32) = f x", conventions=c),
                         "fun apply(f : (Int)-> Int, x : Int) = f(x)")
        self.assertEqual(lower("@val n `element count` = 2"), "val n = 2")
        self.assertEqual(lower("@typealias Count `ℂ` = Int32", conventions=c), "typealias Count = Int")
        self.assertEqual(lower("@val count : ℂ = 3", conventions=c), "val count : Count = 3")
        self.assertEqual(lower("@val f = Int32::(- )"), "val f = Int::unaryMinus")
        self.assertEqual(lower("@def product(𝑥 𝑦 : Double) = 𝑥𝑦"), "fun product(x: Double, y: Double) = x*y")

    def test_no_silent_semantic_erasure(self):
        self.assertEqual(lower('@fun copy(data: String) = data'), 'fun copy(data: String) = data')
        self.assertEqual(lower('@val data = file.open()'), 'val data = file.open()')
        with self.assertRaisesRegex(SourceError, "query"):
            lower("@query fun Person.parent = anyOf(mother, father)")
        with TemporaryDirectory() as t:
            p = Path(t) / "sample.lkt"
            p.write_text("Text\n@query fun values()\n@kotlin\n  fun values() = sequenceOf(1, 2)\n")
            kt, md = convert(p, Path(t), extract_only=True)
            self.assertEqual(kt.read_text(), "fun values() = sequenceOf(1, 2)\n")
            self.assertIn("@query", md.read_text())
            self.assertNotIn("sequenceOf", md.read_text())
            p.write_text("\n\n@query fun values()\n")
            result = subprocess.run([sys.executable, "-m", "literate_kotlin.cli", str(p), "--extract-only"],
                                    capture_output=True, text=True)
            self.assertNotEqual(result.returncode, 0)
            self.assertIn("sample.lkt:3:", result.stderr)
            self.assertIn("sequenceOf", kt.read_text())

    def test_invalid_expectation(self):
        with self.assertRaisesRegex(SourceError, "@run"):
            notebook(parts("@expect 3\n"))
        with self.assertRaisesRegex(SourceError, "boolean"):
            notebook(parts("@run(collapsed: maybe) 42\n"))


if __name__ == "__main__":
    unittest.main()
