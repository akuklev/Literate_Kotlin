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
            "println~ call \\{f(1)}\nval q = 'en-US\n"
            'val s = "query ${foo("nested")}"\n{- outer {- inner -} -}',
            {"reserve": Keyword, "def": Keyword, "//": Operator, "# note": Comment,
             "within": Keyword, "prove": Keyword, "≡": Operator, "\\{": String.Interpol,
             "'en-US": String.Symbol, "{- outer {- inner -} -}": Comment})
        self.check_tokens(ExtendedKotlinLexer(), "val def = 42 // division?\n/* a /* b */ c */",
                          {"def": Name, "// division?": Comment, "/* a /* b */ c */": Comment})

    def test_registered_lexers(self):
        self.assertIsInstance(get_lexer_by_name("xkt"), ExtendedKotlinLexer)
        self.assertIsInstance(get_lexer_by_name("academic-kotlin"), LiterateKotlinLexer)
        self.assertEqual(get_lexer_for_filename("plain.kt").name, "Kotlin")
        for ext in ("lkt", "nkt"):
            doc = get_lexer_for_filename("paper." + ext)
            self.check_tokens(doc, "# Example\n\n@def f() = true\n", {"@def": Keyword})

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
        self.assertEqual(lower("@def eq(x y : Int32) = x = y"), "fun eq(x: Int, y: Int) = x == y")
        self.assertEqual(lower("@val x = xs ▸filter { it ≥ 0 } ▸first?"), "val x = xs.filter { it >= 0 }.firstOrNull()")
        self.assertEqual(lower("@val y = x ▸ f ▸? g"), "val y = x.let { f(it) }?.let { g(it) }")
        self.assertIn(".floorDiv(2)", lower("@val n = -3 // 2"))
        self.assertIn(".toDouble()", lower("@val n = 3 / 2"))
        self.assertEqual(lower("@val v = f(x: 3)"), "val v = f(x = 3)")
        self.assertEqual(lower("@val one = 1 {- {- nested -} + 2 -}").strip(), "val one = 1")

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
                         "fun apply(f : (Int) -> Int, x : Int) = f(x)")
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
