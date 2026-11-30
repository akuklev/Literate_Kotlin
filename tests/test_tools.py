import unittest

from pygments.lexers import get_lexer_by_name, get_lexer_for_filename
from pygments.token import Comment, Error, Keyword, Name, Operator, String

from literate_kotlin.lexers import ExtendedKotlinLexer, LiterateKotlinLexer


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


if __name__ == "__main__":
    unittest.main()
