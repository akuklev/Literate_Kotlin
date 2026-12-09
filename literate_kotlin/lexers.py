"""The scanner also supplies the tangler with literal and comment boundaries."""

import re
import unicodedata
from collections.abc import Iterator
from dataclasses import dataclass

from pygments.lexer import Lexer, RegexLexer, bygroups, inherit, using
from pygments.lexers import get_lexer_by_name
from pygments.lexers.data import YamlLexer
from pygments.lexers.markup import MarkdownLexer, TexLexer
from pygments.lexers.special import TextLexer
from pygments.lexers.webassembly import WatLexer
from pygments.token import Comment, Error, Keyword, Name, Number, Operator, Punctuation, String, Text, Whitespace
from pygments.util import ClassNotFound

DECL = set("class interface object fun val var typealias".split())
MOD = set("""abstract actual annotation companion const context crossinline data enum expect
    external final infix inline inner internal lateinit noinline open operator out override
    private protected public reified sealed suspend tailrec value vararg""".split())
KEY = set("""as break by catch constructor continue do dynamic else finally for get if import in
    init is package return set super this throw try typeof when where while""".split())
TYPES = set("""Any Boolean Byte Char Double Float Int Long Nothing Short String UInt UByte
    ULong UShort Unit""".split())
PROPOSAL = set("pure bound once modal using extension with join query contracts borrow mixin inplace finish oneshot".split())
ACADEMIC = set("""def reserve prefix suffix let structure within establish given prove take
    construct on inside of maximizing minimizing contract indexed refined implement""".split())
WORD = r"[^\W\d]\w*"
NUMBER = (r"(?:0[xX][\da-fA-F][\da-fA-F_]*|0[bB][01][01_]*|"
          r"\d[\d_]*(?:\.(?!\.)\d[\d_]*)?(?:[eE][+-]?\d[\d_]*)?)(?:[uU][lL]?|[lLfF])?")
BASIC = re.compile(r"(?P<space>\s+)|(?P<number>" + NUMBER + r")|(?P<word>" + WORD +
                   r")|(?P<op>!==|===|\.\.\.|\.\.<|\.\.|::|->|!!|\?[:.]|[=!<>+\-*/%]=|&&|\|\||"
                   r"\+\+|--|//|▸\?|~~|~-|[-+*/%&|^!<>=?~·≤≥≠¬∧∨↦→≔▸‹›])|"
                   r"(?P<punct>[\[\]{}(),:;.@…⟩⟨])|(?P<other>.)")
CHAR = re.compile(r"'(?:\\(?:u[\da-fA-F]{4}|.)|[^'\\\n])'")
SYMBOL = re.compile(r"'[^\W\d]\w*(?:-[^\W\d]\w*)*")
AT_NAME = re.compile(r"@(" + WORD + r")")
MARKER_WORDS = DECL | MOD | KEY | PROPOSAL | ACADEMIC | {"run", "expect", "kotlin"}


@dataclass(frozen=True)
class Token:
    pos: int
    kind: object
    value: str


def nested_end(s, i, opening, closing):
    depth = 1
    pos = i + len(opening)
    delimiters = re.compile(re.escape(opening) + "|" + re.escape(closing))
    for m in delimiters.finditer(s, pos):
        depth += 1 if m[0] == opening else -1
        if not depth:
            return m.end()
    return len(s)


def quoted_end(s, i, quote):
    raw = len(quote) == 3
    p = i + len(quote)
    while p < len(s):
        if s.startswith(quote, p):
            return p + len(quote)
        if s.startswith("${", p):
            p = interpolation_end(s, p + 2)
        elif not raw and s[p] == "\\":
            p += 2
        elif not raw and s[p] == "\n":
            break
        else:
            p += 1
    return min(p, len(s))


def interpolation_end(s, p):
    """p follows the opening brace. Skip nested strings, comments and lambdas."""
    depth = 1
    while p < len(s):
        if s[p] == '"':
            p = quoted_end(s, p, '"""' if s.startswith('"""', p) else '"')
        elif m := CHAR.match(s, p):
            p = m.end()
        elif s.startswith("/*", p):
            p = nested_end(s, p, "/*", "*/")
        else:
            depth += (s[p] == "{") - (s[p] == "}")
            p += 1
            if not depth:
                break
    return p


def tidy_end(s, i):
    start = s.rfind("\n", 0, i) + 1
    indent = len(s[start:i]) - len(s[start:i].lstrip(" "))
    end = s.find("\n", i)
    if end < 0:
        return len(s)
    last = end
    p = end + 1
    while p < len(s):
        eol = s.find("\n", p)
        eol = len(s) if eol < 0 else eol
        line = s[p:eol]
        if line.strip():
            if len(line) - len(line.lstrip(" ")) <= indent:
                break
            last = eol
        p = eol + 1
    return last


ANNOTATION_TARGETS = set("file field property get set receiver param setparam delegate all".split())
MEMBER_ACCESS = {".", "?.", "::", "▸", "▸?"}
IDENT = re.compile(WORD + r"|`[^`\n]+`")
MODULE_PART = re.compile(rf"(?:{WORD}(?:-+\w+)*|`[^`\r\n]+`)")
MODULE_NAME = rf"{MODULE_PART.pattern}(?:\.{MODULE_PART.pattern})*"
PACKAGE_PATH = re.compile(MODULE_NAME)
IMPORT_PREFIX = re.compile(MODULE_NAME + r"(?=\.)")
FILE_MODULE = re.compile(rf"@?module[ \t]+{MODULE_NAME}[ \t]*")
PAPER_MODULE = re.compile(rf"(@?module)([ \t]+)(?P<name>{MODULE_NAME})(?:([ \t]+)(?P<title>`[^`\r\n]*`))?")
DEF_MODIFIERS = {"operator", "infix", "override"}
HEADER_TOKENS = re.compile(r"/\*[\s\S]*?\*/|//[^\n]*|`[^`\n]+`|" + WORD + r"|->|[^\s]")
HEADER_SPACE = re.compile(r"(?:\s+|/\*[\s\S]*?\*/)*")
EXAMPLE_HEAD = re.compile(rf"(@?example)([ \t]+)(?:(module)([ \t]+)(?={IDENT.pattern})|(?={IDENT.pattern}{HEADER_SPACE.pattern}\())")
DECLARATION_FOLLOWS = re.compile(r"(?:[?!]\s*)?(?:" + "|".join(sorted(DECL | MOD | PROPOSAL)) + r")\b")
VALUE_CLASS = re.compile(r"(?:(?:" + "|".join(sorted(MOD - {"value"})) + r")\s+)*class\b")


def declaration_name(source, start, definition=False):
    """Find the name and distinguish a computed property from a parameter list."""
    depth = 0
    for token in HEADER_TOKENS.finditer(source, start):
        word = token[0]
        if word.startswith(("/*", "//")):
            continue
        if word == "<":
            depth += 1
        elif word == ">" and depth:
            depth -= 1
        elif not depth:
            if word in {"interface", "{", "=", "(", ")", "}", ";"}:
                break
            if IDENT.fullmatch(word):
                end = HEADER_SPACE.match(source, token.end()).end()
                if definition and word in DEF_MODIFIERS and IDENT.match(source, end):
                    continue
                if definition and source.startswith(("=", "≔", ":"), end):
                    return token.start(), Name.Variable
                if end == len(source) or source.startswith(("(", "=", "{", ":", "`"), end):
                    return token.start(), Name.Function
                if not source.startswith((".", "?.", "<"), end) and not (definition and word in DEF_MODIFIERS):
                    break
    return -1, Name.Function


def word_kind(word, prev, tail, literate, *, accessor, in_accessor):
    if prev == "::" and word == "class":
        return Keyword.Declaration
    if prev in MEMBER_ACCESS:
        return Name.Attribute
    if prev in {"val", "var"}:
        return Name.Variable
    if literate and word == "module" and prev in {"", "internal"} and IDENT.match(tail.lstrip(" \t")):
        return Keyword.Declaration
    if (prev in {"class", "interface", "object", "structure", "typealias", "data"} or
            (literate and prev == "enum")) and word not in DECL | MOD:
        return Name.Class
    if word in DECL or (literate and word == "def"):
        return Keyword.Declaration
    if word in {"true", "false", "null"}:
        return Keyword.Constant
    if word in TYPES or (literate and word in {"Bool", "Nat", "Int16", "Int32", "Int64"}):
        return Keyword.Type
    next_text = tail.lstrip()
    if word == "field":
        return Name.Builtin if in_accessor else Name
    if word in ANNOTATION_TARGETS:
        if word in {"get", "set"} and (accessor or (literate and word == "set" and
                (not next_text or re.match(WORD, next_text)))):
            return Keyword
        if word == "all" and next_text.startswith("{"):
            return Name.Builtin
        return Name
    if word == "value":
        return Keyword.Declaration if VALUE_CLASS.match(next_text) else Name
    if word == "join":
        return Keyword.Declaration if re.match(r"fun\b", next_text) else Name
    if word == "where":
        return Keyword if re.match(WORD + r"\s*:", next_text) else Name
    if word == "open":
        return Keyword.Declaration if DECLARATION_FOLLOWS.match(next_text) else Name
    if word == "out" and (prev not in {"<", ","} or not re.match(WORD + r"|\*", next_text)):
        return Name
    if word in {"data", "finish", "oneshot", "query"} and next_text.startswith("("):
        if not re.match(r"\([^()\n]*\)\s*(?:->|→)", next_text):
            return Name
    if word in {"let", "with"} and next_text.startswith(("(", "{")):
        return Name
    if word in MOD | PROPOSAL and prev in {"return", "=", "+", "-", "?:", "==", "!="} and (
            not next_text or next_text[0] in ".,;)}]"):
        return Name
    if word in MOD | PROPOSAL and next_text and (
            next_text.startswith((".", "?.", ")", ",", ";", "}", "]", "=")) or
            (next_text.startswith(":") and prev in {"(", ",", "{"})):
        return Name
    if word in MOD or word in PROPOSAL:
        return Keyword if word in {"with", "contracts"} else Keyword.Declaration
    if word in KEY or (literate and word in ACADEMIC):
        return Keyword
    if word in {"it", "anyOf"}:
        return Name.Builtin
    return Name


def scan(s: str, literate: bool, namespaces: set[str] | None = None) -> Iterator[Token]:
    i = 0
    prev = ""
    declared_name, declared_kind = -1, Name.Function
    namespace = None
    accessor_end = -1
    while i < len(s):
        c = s[i]
        pair = s[i:i + 2]
        if (literate and c in "@e" and (m := EXAMPLE_HEAD.match(s, i))
                and not s[s.rfind("\n", 0, i)+1:i].strip()):
            yield Token(i, Keyword.Declaration, m[1])
            yield Token(m.start(2), Whitespace, m[2])
            if m[3]:
                yield Token(m.start(3), Keyword.Declaration, m[3])
                yield Token(m.start(4), Whitespace, m[4])
            i = m.end()
            declared_name, declared_kind = i, Name.Class if m[3] else Name.Function
            prev = "module" if m[3] else "example"
            continue
        path = ""
        if namespace and i == namespace.start():
            path = namespace[0]
        elif namespaces and prev not in MEMBER_ACCESS:
            # A declared package can qualify a name in an expression such as math-lib.add.
            path = max((name for name in namespaces if s.startswith(name + ".", i)), key=len, default="")
        if path:
            for part in MODULE_PART.finditer(path):
                if part.start():
                    yield Token(i + part.start() - 1, Punctuation, ".")
                prefix = path[:part.end()]
                # An imported Kotlin object can have a literal backticked name.
                literal = prev == "import" and part[0].startswith("`") and prefix not in (namespaces or ())
                yield Token(i + part.start(), Name.Variable if literal else Name.Namespace, part[0])
                if namespaces is not None and not literal and "-" in part[0]:
                    namespaces.add(prefix)
            prev, i = path, i + len(path)
            continue
        if pair == "/*" or (literate and pair == "{-"):
            end = nested_end(s, i, pair, "*/" if pair == "/*" else "-}")
            kind = Comment.Multiline if pair == "/*" else Comment.Special
        elif ((not literate and pair == "//") or (i == 0 and pair == "#!") or
              (literate and c == "#" and (not s[s.rfind("\n", 0, i)+1:i].strip() or
                                            s[max(0, i-2):i] == "  ")) or
              (literate and c in "—`" and (i == 0 or s[i-1].isspace()) and s[i+1:i+2].isspace())):
            end = s.find("\n", i)
            end = len(s) if end < 0 else end
            kind = Comment.Single
        elif c == '"':
            end = quoted_end(s, i, '"""' if s.startswith('"""', i) else '"')
            kind = String.Double
        elif c == "'" and (m := CHAR.match(s, i)):
            end, kind = m.end(), String.Char
        elif literate and c == "'" and (m := SYMBOL.match(s, i)):
            end, kind = m.end(), String.Symbol
        elif c == "`" and (m := re.compile(r"`[^`\n]+`").match(s, i)):
            end = m.end()
            kind = declared_kind if i == declared_name else Name.Variable
        elif literate and c == "~" and i and not s[i-1].isspace() and (s[i+1:i+2] or " ").isspace():
            end, kind = tidy_end(s, i), String.Other
        elif literate and c == '\\':
            # A backslash continues a line or opens interpolation in a tidy literal.
            end = i + (2 if pair == '\\' + "{" else 1)
            kind = String.Interpol if end == i + 2 else Punctuation
        elif c == "@" and (m := AT_NAME.match(s, i)):
            end = m.end()
            if m[1] in ANNOTATION_TARGETS and s[end:].lstrip().startswith(":"):
                kind = Name.Decorator
            elif (literate and (i == 0 or s[i-1] == "\n") and s[end:end+1] not in {":", "."}
                  and (m[1] in MARKER_WORDS or (m[1] == "module" and FILE_MODULE.match(s, i)))):
                kind = Keyword.Declaration
            elif prev in {"return", "break", "continue", "using", "modal", "this", "super"}:
                kind = Name.Label
            else:
                kind = Name.Decorator
        else:
            m = BASIC.match(s, i)
            end = m.end()
            if m.lastgroup == "word":
                word = m[0]
                tail = s[end:]
                accessor = None
                if word in {"get", "set"} and i != declared_name and prev not in MEMBER_ACCESS:
                    accessor = re.match(r"\s*\([^()\n]*\)\s*(?::|=|\{)", tail)
                    if accessor:
                        marker = end + accessor.end() - 1
                        if s[marker] == "{":
                            accessor_end = interpolation_end(s, marker + 1)
                        else:
                            accessor_end = s.find("\n", marker)
                            if accessor_end < 0:
                                accessor_end = len(s)
                if i == declared_name:
                    kind = declared_kind
                else:
                    kind = word_kind(word, prev, tail, literate, accessor=accessor, in_accessor=i < accessor_end)
                if kind in Name and s[end:end+1] == "@" and not AT_NAME.match(s, end):
                    end += 1
                    kind = Name.Label
                if kind == Keyword.Type and s[end:end+1] == "?" and s[end+1:end+2] not in {".", ":"}:
                    end += 1
                if kind in Keyword and ((word == "modal" and s[end:end+1] in {"!", "?"}) or
                                        (word == "finish" and s[end:end+1] == "?") or
                                        (word == "once" and s[end:end+1] in {"+", "?"})):
                    end += 1
            elif m.lastgroup == "other":
                category = unicodedata.category(c)
                kind = Operator if category.startswith("S") or (literate and c in "■⌊⌋⟩⟨′’'") else Error
                if literate and category == "No":
                    kind = Number
            else:
                kind = {"number": Number, "space": Whitespace, "op": Operator,
                        "punct": Punctuation}[m.lastgroup]
                if m[0] == "...":
                    kind = Punctuation
                if not literate and m[0] in "↦≔▸‹›":
                    kind = Error
        value = s[i:end]
        yield Token(i, kind, value)
        if kind in Keyword and value.lstrip("@") in {"fun", "def"}:
            declared_name, declared_kind = declaration_name(s, end, value.lstrip("@") == "def")
        elif literate and kind in Keyword and (keyword := value.removeprefix("@")) in {"module", "package", "import"}:
            start = HEADER_SPACE.match(s, end).end()
            if keyword == "module" and prev == "internal":
                declared_name, declared_kind = start, Name.Class
            else:
                # The last name of an explicit import is the imported Kotlin symbol.
                pattern = IMPORT_PREFIX if keyword == "import" else PACKAGE_PATH
                namespace = pattern.match(s, start)
        if kind not in Whitespace and kind not in Comment:
            prev = value.removeprefix("@") if kind in Keyword else value
        i = end


class ExtendedKotlinLexer(Lexer):
    name = "Extended Kotlin"
    aliases = ["extended-kotlin", "kotlin-extended", "xkt"]
    filenames = ["*.xkt"]
    url = "https://akuklev.github.io/kotlin/"
    literate = False

    def get_tokens_unprocessed(self, text):
        for t in scan(text, self.literate):
            if t.kind in {String.Double, String.Other}:
                yield from self.string_tokens(t)
            else:
                yield t.pos, t.kind, t.value

    def string_tokens(self, token):
        s = token.value
        expr = r"\\\{" if token.kind == String.Other else r"\$\{|\$[^\W\d]\w*"
        escape = r"|\\." if not s.startswith('"""') else ""
        delimiter = re.compile(expr + escape)
        p = 0
        while m := delimiter.search(s, p):
            if m.start() > p:
                yield token.pos + p, token.kind, s[p:m.start()]
            p = m.end()
            if m[0] in {"${", "\\{"}:
                yield token.pos + m.start(), String.Interpol, m[0]
                end = interpolation_end(s, p)
                close = end > p and s[end-1] == "}"
                for i, k, v in self.get_tokens_unprocessed(s[p:end-int(close)]):
                    yield token.pos + p + i, k, v
                if close:
                    yield token.pos + end - 1, String.Interpol, "}"
                p = end
            elif m[0].startswith("$"):
                yield token.pos + m.start(), String.Interpol, "$"
                yield token.pos + m.start() + 1, Name, m[0][1:]
            else:
                yield token.pos + m.start(), String.Escape, m[0]
        if p < len(s):
            yield token.pos + p, token.kind, s[p:]


class LiterateKotlinLexer(ExtendedKotlinLexer):
    name = "Literate and Academic Kotlin"
    aliases = ["literate-kotlin", "academic-kotlin", "kotlin-literate"]
    filenames = []
    literate = True


class ManuscriptMarkdownLexer(MarkdownLexer):
    tokens = {
        "root": [(r"^([ \t]*)(:::[\w-]*)", bygroups(Whitespace, Name.Tag)), inherit],
        "inline": [
            (r"(%source)(\[)([\w+-]+)(\]\{)([^{}\n]+?)(:)(\d+)(-)(\d+)(\})",
             bygroups(Keyword.Pseudo, Punctuation, Name.Label, Punctuation, String, Punctuation,
                      Number.Integer, Operator, Number.Integer, Punctuation)),
            (r"(%compiled)(\[)([\w+-]+)(\])", bygroups(Keyword.Pseudo, Punctuation, Name.Label, Punctuation)),
            (r"(?<![\\\w])%[A-Za-z]+\*?", Keyword.Pseudo),
            (r"\\[A-Za-z@]+\*?", Keyword),
            (r"\$\$(?:\\.|(?!\$\$)[\s\S])*?\$\$|\$(?:\\.|[^$\\\n])+\$", using(TexLexer)),
            # Stop ordinary words before adjacent math and TeX commands.
            (r"[^\s`*_[\]$%\\~#@!]+(?=[$%\\])", Text),
            inherit,
        ],
    }


class PaperOpeningLexer(RegexLexer):
    tokens = {"root": [
        (PAPER_MODULE.pattern,
         bygroups(Keyword.Declaration, Whitespace, Name.Namespace, Whitespace, String.Backtick)),
        (r"^(@(?:origin|texstyle))([ \t]+)([^\r\n]+)", bygroups(Keyword.Declaration, Whitespace, String)),
        (r"^@author\b", Keyword.Declaration),
        (r"([ \t]*)(- )?([^<>\r\n]+?)([ \t]+)(<[^<>\s]+>)",
         bygroups(Whitespace, Punctuation, Name, Whitespace, String)),
        (r"[^\r\n]+", using(YamlLexer)), (r"\r?\n", Whitespace),
    ]}


class KotlinDocumentLexer(Lexer):
    name = "Literate Kotlin document"
    aliases = ["lkt", "nkt", "literate-kotlin-document"]
    filenames = ["*.lkt", "*.nkt"]

    def regions(self, text):
        from .document import blocks, code_fences

        kotlin, prose = LiterateKotlinLexer(), ManuscriptMarkdownLexer()
        for block in blocks(text):
            if block.kind == "opening":
                yield PaperOpeningLexer(), block.text
            elif block.kind == "header":
                yield YamlLexer(), block.text
            elif block.kind == "kotlin":
                header, newline, body = block.text.partition("\n")
                yield kotlin, header + newline
                yield ExtendedKotlinLexer(), body
            elif block.kind == "prose":
                for language, body, original in code_fences(block.text):
                    if language is None:
                        yield prose, body
                    else:
                        opening = original.splitlines(keepends=True)[0]
                        yield None, opening
                        yield lexer_for(language), body
                        yield None, original[len(opening) + len(body):]
            else:
                yield kotlin, block.text

    def get_tokens_unprocessed(self, text):
        offset = 0
        for lexer, part in self.regions(text):
            if lexer is None:
                if part:
                    yield offset, String.Delimiter, part
            else:
                for pos, kind, value in lexer.get_tokens_unprocessed(part):
                    yield offset + pos, kind, value
            offset += len(part)


class ModuleLexer(WatLexer):
    tokens = {"root": [(r"memory\.(copy|fill)\b", Name.Builtin), inherit]}


LEXERS = {name: cls for cls in (ExtendedKotlinLexer, LiterateKotlinLexer, KotlinDocumentLexer)
          for name in cls.aliases}
LEXERS["wat"] = ModuleLexer


def lexer_for(language):
    if language in LEXERS:
        return LEXERS[language]()
    try:
        return get_lexer_by_name(language)
    except ClassNotFound:
        return TextLexer()
