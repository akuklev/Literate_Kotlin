"""Lower the document's surface notation into stock Kotlin."""

from dataclasses import dataclass, field
import json
import re
import unicodedata
from textwrap import dedent

from pygments.token import Comment, Error, Keyword, Name, Number, String, Whitespace

from .document import SourceError, align_header
from .integers import BIG, IntegerTypes, numeric_literals
from .records import field_enum, record_headers, scoped_displays
from .naturals import NaturalTypes, natural_literals
from .lexers import DEF_MODIFIERS, MARKER_WORDS, PROPOSAL, WORD, declaration_name, interpolation_end, nested_end, scan

NATIVE = {"Int": BIG, "Int16": "Short", "Int32": "Int", "Int64": "Long", "Bool": "Boolean", "def": "fun",
          "·": "*", "⋅": "*", "≤": "<=", "≥": ">=", "≠": "!=", "¬": "!",
          "∧": "&&", "∨": "||", "↦": "->", "→": "->", "≔": "="}
SEMANTIC = {"structure", "establish", "given", "prove", "construct", "take"}
HOLD = re.compile("\x00(\\d+)\x00")
MATH_LETTER = r"[𝑎-𝑧ℎ]"
FACTORS = re.compile(r"(?:[A-Z]|" + MATH_LETTER + r")[0-9₀-₉]*")
ASSIGNMENT = {"=", "≔", "+=", "-=", "*=", "/=", "%="}
CONTINUATION = ASSIGNMENT | {"+", "-", "*", "/", "//", "%", ".", "?.", "▸", "▸?", "?:", "∧", "∨", "&&", "||",
                             "<", "≤", ">=", "<=", "≥", "≠", "!=", "==", "↦", "->", "→"}


@dataclass
class Context:
    defaults: dict = field(default_factory=dict)
    namespaces: set[str] = field(default_factory=set, init=False)
    functions: set = field(default_factory=set)
    aliases: dict = field(default_factory=dict)
    capitals: set = field(default_factory=set)
    integers: IntegerTypes = field(default_factory=IntegerTypes)
    naturals: NaturalTypes = field(default_factory=NaturalTypes)
    record_families: dict = field(default_factory=dict)
    record_overrides: dict = field(default_factory=dict)
    jvm_records: bool = False

    def reserved_type(self, arg):
        for (mode, word), typ in reversed(self.defaults.items()):
            if ((not mode and re.fullmatch(re.escape(word) + r"\d*", arg)) or
                (mode == "prefix" and re.match(re.escape(word) + r"(?:[A-Z_]|$)", arg)) or
                (mode == "suffix" and (arg == word or arg.endswith(word.title()) or arg.endswith("_" + word)))):
                return typ
        return None


def mathematical_name(name, capitals):
    factors = FACTORS.findall(name)
    if not factors or "".join(factors) != name:
        return name
    if len(factors) > 1 and any(x[0].isascii() and x[0] not in capitals for x in factors):
        return name
    return "*".join(unicodedata.normalize("NFKC", x) for x in factors)


def quoted(s):
    return json.dumps(s, ensure_ascii=False).replace("$", r"\$")


def tidy(value, line, conventions):
    first, _, remaining = value[1:].partition("\n")
    body = "\n".join(x for x in (first.removeprefix(" "), dedent(remaining)) if x)
    body = body.replace("\\\n", "")
    out = ['"']
    p = 0
    while (start := body.find(r"\{", p)) >= 0:
        out.append(quoted(body[p:start])[1:-1])
        end = interpolation_end(body, start + 2)
        if end <= start + 2 or body[end-1] != "}":
            raise SourceError(line, "unclosed interpolation in a tidy string")
        out.extend(("${", lower(body[start+2:end-1], line, conventions), "}"))
        p = end
    return "".join(out) + quoted(body[p:])[1:]


def template(value, line, conventions):
    pattern = r"\$\{" if value.startswith('"""') else r"\\.|\$\{"
    parts, start = [], 0
    for opening in re.finditer(pattern, value):
        if opening.start() < start or opening[0] != "${":
            continue
        end = interpolation_end(value, opening.end())
        if end <= opening.end() or value[end-1] != "}":
            raise SourceError(line, "unclosed string interpolation")
        parts.append(value[start:opening.end()])
        parts.append(lower(value[opening.end():end-1], line + value[:opening.end()].count("\n"), conventions))
        start = end - 1
    return "".join(parts) + value[start:]


def reserve_defaults(code, conventions, line):
    for spec in code.removeprefix("reserve ").split(","):
        m = re.fullmatch(r"\s*(?:(prefix|suffix)\s+)?(" + WORD + r")\s*:\s*(.+?)\s*", spec)
        if not m:
            raise SourceError(line, "expected reserve name : Type")
        conventions.defaults[(m[1], m[2])] = m[3]


def signature(code, conventions):
    """Use top-level commas so commas in generic types and defaults survive."""
    m = re.search(r"\bfun\s+(?:<[^>]+>\s*)?[^()=]*\(", code)
    if not m:
        return code
    start = p = m.end()
    level = 0
    params = []
    while p < len(code):
        c = code[p]
        if c in "(<[{" and not code.startswith("<=", p):
            level += 1
        elif c == ")" and level == 0 or c == "," and level == 0:
            arg = code[start:p].strip()
            grouped = re.fullmatch(r"((?:" + WORD + r" +)+" + WORD + r")\s*:\s*(.+)", arg)
            if grouped and not any(w in {"vararg", "val", "var", "noinline", "crossinline", "override"}
                                   for w in grouped[1].split()):
                params.extend(w + ": " + grouped[2] for w in grouped[1].split())
            else:
                if re.fullmatch(WORD, arg) and (typ := conventions.reserved_type(arg)):
                    arg += ": " + typ
                params.append(arg)
            if c == ")":
                return code[:m.end()] + ", ".join(params) + code[p:]
            start = p + 1
        elif c in ")]}>" and level > 0:
            level -= 1
        p += 1
    return code


def pipelines(s, opens_block):
    # A space after the triangle is application. A touching name is a method.
    s = re.sub(r"\s*▸(\?)?[ \t]+(::)?(" + WORD + r")",
               lambda m: ("?." if m[1] else ".") + "let { " + m[3] + "(it) }", s)
    pattern = re.compile(r"\s*▸(\?)?(" + WORD + r")(\?)?")
    def method(m):
        suffix = s[m.end():].lstrip()
        trailing_lambda = opens_block and (not suffix or re.match(r"fun\s*\(", suffix))
        call = "" if suffix.startswith(("(", "{")) or trailing_lambda else "()"
        return ("?." if m[1] else ".") + m[2] + ("OrNull" if m[3] else "") + call
    return pattern.sub(method, s)


# Work on tokens after strings and comments have been protected. Division needs
# operand boundaries because Kotlin selects integer division for two Int values.
MATH_TOK = re.compile(r"\x00\d+\x00|[^\W\d]\w*|\d[\w.]*|\?\.|//|[^\s]")


def divisions(code, big):
    tokens = [m[0] for m in MATH_TOK.finditer(code)]
    spans = [m.span() for m in MATH_TOK.finditer(code)]
    pairs = {}
    stack = []
    for i, t in enumerate(tokens):
        if t in {"(", "["}:
            stack.append(i)
        elif t in {")", "]"} and stack:
            pos = stack.pop()
            pairs[i] = pos
            pairs[pos] = i

    def atom(i):
        return tokens[i][0].isalnum() or tokens[i][0] in "_\x00"

    def right(i):
        while i < len(tokens) and tokens[i] in {"+", "-", "!"}:
            i += 1
        if i >= len(tokens):
            return i - 1
        i = pairs.get(i, i) if tokens[i] in {"(", "["} else i
        while i + 1 < len(tokens):
            if tokens[i+1] in {"(", "["} and i+1 in pairs:
                i = pairs[i+1]
            elif tokens[i+1] in {".", "?."} and i+2 < len(tokens):
                i += 2
            else:
                break
        return i

    def left(i):
        while i >= 0:
            if tokens[i] in {")", "]"} and i in pairs:
                i = pairs[i]
                if i and atom(i-1) and tokens[i-1] not in {"return", "else", "throw"}:
                    i -= 1
                    continue
            if i >= 2 and tokens[i-1] in {".", "?."}:
                i -= 2
                continue
            if i and tokens[i-1] in {"+", "-"} and (i == 1 or
                    tokens[i-2] in {"=", "(", "[", ",", "return", "+", "-", "*", "%", "/"}):
                i -= 1
            return i
        return 0

    # Work inside-out. Re-tokenize after replacing one expression so a chain's
    # next left operand includes the preceding product, quotient or remainder.
    for i, op in enumerate(tokens):
        if op not in {"/", "//"} or i == 0 or i+1 == len(tokens):
            continue
        r = right(i+1)
        rhs = code[spans[i+1][0]:spans[r][1]]
        if op == "/" and not big:
            code = code[:spans[i][0]] + "÷ (" + rhs + ").toDouble()" + code[spans[r][1]:]
        else:
            l = left(i-1)
            while l >= 2 and tokens[l-1] in {"*", "%", "÷"}:
                l = left(l-2)
            lhs = code[spans[l][0]:spans[i-1][1]]
            if op == "/":
                expr = "(" + lhs + ").toDouble() ÷ (" + rhs + ").toDouble()"
            elif big:
                expr = ("(" + lhs + ").toBigDecimal().divide((" + rhs +
                        ").toBigDecimal(), 0, java.math.RoundingMode.FLOOR).toBigIntegerExact()")
            else:
                expr = "(" + lhs + ").floorDiv(" + rhs + ")"
            code = code[:spans[l][0]] + expr + code[spans[r][1]:]
        return divisions(code, big)
    return code.replace("÷", "/")


def functional_notation(code, names):
    # The parameter declaration supplies the arity information that distinguishes
    # functional application from the ordinary Kotlin infix-call grammar.
    type_name = WORD + r"(?:<[^<>]*>)?\??"
    arg_type = rf"(?:\([^()]*\)|{type_name})"
    bindings = re.finditer(r"\b("+WORD+r")\s*:\s*("+arg_type+r")\s*->", code)
    names.update(m[1] for m in bindings)
    code = re.sub(r"(:\s*)("+type_name+r")[ \t]*->", r"\1(\2)->", code)
    if not names:
        return code
    pattern = r"\b(" + "|".join(re.escape(name) for name in sorted(names)) + r")((?:[ \t]+(?:" + WORD + r"|\d+|\x00\d+\x00))+)"
    def call(m):
        args = m[2].split()
        # These are infix/control-flow words, including Kotlin library infixes.
        if any(a in MARKER_WORDS or a in {"and", "or", "to", "until", "downTo", "step"} for a in args):
            return m[0]
        return m[1] + "".join("(" + a + ")" for a in args)
    return re.sub(pattern, call, code)


# A path vertex can be a named subpath or a Cartesian pair. Spaces around a
# join distinguish it from Kotlin's prefix and postfix decrement.
COORDINATE = rf"(?:[+-]?(?:\d+(?:\.\d+)?(?:[eE][+-]?\d+)?|{WORD}(?:\.{WORD})*))"
VERTEX = rf"(?:{WORD}|\(\s*{COORDINATE}\s*,\s*{COORDINATE}\s*\))"
STRAIGHT_PATH = re.compile(
    rf"(?P<head>(?:return\s+|.*?=\s*)?)draw[ \t]+(?P<points>{VERTEX}(?:[ \t]+--[ \t]+{VERTEX})*)"
    r"(?P<cycle>[ \t]+--cycle)?"
)
PICTURE_CALL = re.compile(
    rf"(?:^[ \t]*|\breturn[ \t]+|(?<=[={{;])[ \t]*)draw(?P<gap>[ \t]+){WORD}(?:\.{WORD})*[ \t]*\(",
    re.MULTILINE,
)


def picture_calls(code):
    """Enclose a picture-producing call in draw(...). Literals and comments are already masked."""
    edits = []
    for call in PICTURE_CALL.finditer(code):
        closing = nested_end(code, call.end() - 1, "(", ")")
        edits.append((*call.span("gap"), "("))
        edits.append((closing, closing, ")"))
    for start, end, replacement in sorted(edits, reverse=True):
        code = code[:start] + replacement + code[end:]
    return code


def translate_line(line, conventions, names, opens_block, big):
    if "--" in line and (path := STRAIGHT_PATH.fullmatch(line)):
        points = re.split(r"[ \t]+--[ \t]+", path["points"])
        if len(points) > 1 or path["cycle"]:
            args = ["point" + p if p.startswith("(") else p for p in points]
            if path["cycle"]:
                args.append("closed = true")
            line = path["head"] + "draw(" + ", ".join(args) + ")"
    operator_names = {"-": "minus", "- ": "unaryMinus", "+": "plus", "+ ": "unaryPlus",
                      " --": "dec", " ++": "inc", "*": "times", "/": "div", "%": "rem"}
    def reference(m):
        spelling = m[1]
        return "::" + operator_names[spelling] if spelling in operator_names else m[0]
    line = re.sub(r"::\(([ +*/%\-]+)\)", reference, line)
    if conventions.naturals.postfix:
        methods = "|".join(map(re.escape, sorted(conventions.naturals.postfix)))
        pattern = r"(" + WORD + r"|[)\]])[ \t]+(" + methods + r")(?=[ \t]+!?is\b)"
        line = re.sub(pattern, lambda m: m[0] if m[1] in MARKER_WORDS else m[1] + "." + m[2] + "()", line)
    line = pipelines(line, opens_block)
    if opens_block:
        line = re.sub(r"\s+fun\(([^()]*)\)\s*$",
                      lambda m: " { " + m[1] + " ->" if m[1] else " {", line)
    line = re.sub(r"(" + WORD + r")\[([^\[\]]+)\]\?", r"\1.getOrNull(\2)", line)
    # Kotlin infix calls are already left-associative.
    line = re.sub(r"‹(" + WORD + r")›", r"\1", line)
    line = functional_notation(signature(line, conventions), names)
    return divisions(line, big) if "/" in line else line


def expand_definitions(source):
    """Translate declaration headers before resolving records and operand types."""
    if "def" not in source and "example" not in source:
        return source
    tokens = [t for t in scan(source, True) if t.kind not in Whitespace and t.kind not in Comment]
    indices = {t.pos: i for i, t in enumerate(tokens)}
    edits = []
    for i, token in enumerate(tokens):
        if token.kind not in Keyword:
            continue
        end = token.pos + len(token.value)
        if token.value in {"example", "@example"} and tokens[i+1].kind == Name.Function:
            # A parameterized example keeps the inputs of its proof obligation.
            nullary = [t.value for t in tokens[i+2:i+4]] == ["(", ")"]
            edits.append((token.pos, end, "@kotlin.test.Test fun" if nullary else "fun"))
            continue
        if token.value not in {"def", "@def"}:
            continue
        name, kind = declaration_name(source, end, definition=True)
        if name < 0:
            continue
        j = i + 1
        while tokens[j].pos < name and tokens[j].value in DEF_MODIFIERS:
            j += 1
        if kind == Name.Variable:
            # A property can declare a function type or use a type annotation with arguments.
            depth = 0
            for k in range(indices[name] + 1, len(tokens)):
                t = tokens[k]
                if not depth and t.value in {"=", "≔"}:
                    space = "" if source[t.pos-1].isspace() else " "
                    edits.append((t.pos, t.pos + len(t.value), space + "get() ="))
                    break
                if not depth and t.value.lstrip("@") in {";", "}", "def", "fun", "val", "var", "class"}:
                    break
                depth += (t.value in {"(", "[", "<"}) - (t.value in {")", "]", ">"})
        elif j == i + 1:
            continue
        # Replace just the keywords, preserving intervening whitespace, comments and the @.
        words = [t.value for t in tokens[i+1:j]]
        words.append("val" if kind == Name.Variable else "fun")
        for t, word in zip(tokens[i:j], words):
            mark = "@" if t.value.startswith("@") and not word.startswith("@") else ""
            edits.append((t.pos, t.pos + len(t.value), mark + word))
    for start, end, text in sorted(edits, reverse=True):
        source = source[:start] + text + source[end:]
    return source


def type_argument_brackets(tokens):
    """Pair angles at the same delimiter depth. Mark those followed by a call or trailing lambda."""
    starts, scopes = {}, [[]]
    following = ""
    for token in reversed(tokens):
        if token.kind in Whitespace or token.kind in Comment:
            continue
        word = token.value
        if word in {")", "]", "}"}:
            scopes.append([])
        elif word in {"(", "[", "{"} and len(scopes) > 1:
            scopes.pop()
        elif word == ">":
            scopes[-1].append(following in {"(", "{"})
        elif word == "<" and scopes[-1]:
            starts[token.pos] = scopes[-1].pop()
        elif (word in {"=", "≔", ";", "↦", "&&", "||", "∧", "∨", "+", "-", "==", "!="}
              or (token.kind in Name and following == "(")):
            scopes[-1].clear()
        following = word
    return starts


def lower(source, first_line=1, conventions=None):
    if "\x00" in source:
        raise SourceError(first_line, "NUL in input")
    original = source
    source = field_enum(source, first_line)
    # A qualified overload of ! is an operator extension in stock Kotlin.
    source = re.sub(r"^@def[ \t]+override(?=[ \t]+" + WORD + r"(?:\." + WORD + r")*\.not\s*\(\s*\))",
                    "@def operator", source)
    source = expand_definitions(source)
    conventions = Context() if conventions is None else conventions
    if decl := re.match(r"@(?:def|fun)\s+(" + WORD + r")\s*\(", source):
        conventions.functions.add(decl[1])
    names = set(conventions.functions)
    literals = []
    def keep(value):
        literals.append(value)
        return f"\x00{len(literals)-1}\x00"

    constructors, source, singletons = record_headers(source, first_line, conventions.record_families,
                                                      conventions.jvm_records, conventions.record_overrides)
    tokens = list(scan(source, True, conventions.namespaces))
    type_arguments = type_argument_brackets(tokens) if "<" in source else {}
    big_literals, big_domain = numeric_literals(tokens, conventions.integers, conventions.reserved_type)
    big_literals.update(natural_literals(source, tokens, conventions.naturals, constructors, singletons,
                                         jvm_sizes=conventions.jvm_records))
    capitals = conventions.capitals | {t.value for t in tokens if re.fullmatch("[A-Z]", t.value)}
    if binding := re.match(r"@(?:val|var)\s+([A-Z])\b", source):
        conventions.capitals.add(binding[1])
    pieces = []
    line_no = first_line
    lines = [first_line]
    prev, prev_piece = "", 0
    binding = [None]  # Per delimiter: ordinary expression, binding or typealias head, or right-hand side.
    continues_rhs = False
    in_type = False
    groups = []
    closed_call = None
    can_define_params = False
    for i, t in enumerate(tokens):
        piece = len(pieces)
        v = t.value
        kind = t.kind
        next_line = line_no + v.count("\n")
        if v.startswith("@") and kind in Keyword:
            v = v[1:]
        if v == "example" and kind in Keyword:
            v = "internal"
        elif v == "module" and kind in Keyword:
            v = "class" if prev == "internal" else "package"
        if kind == String.Other:
            value = keep(tidy(v, line_no, conventions))
            if prev == ")" and closed_call:
                callee, callee_piece, opening, closing = closed_call
                if callee == "fun":
                    # The literal is the body of this anonymous function.
                    pieces[callee_piece] = "{"
                    pieces[opening] = " " if callee_piece + 1 == opening else ""
                    params = "".join(pieces[opening+1:closing]).strip()
                    pieces[closing] = " -> " if params else ""
                    pieces.extend((value, " }"))
                elif callee in {"require", "requireNotNull", "check", "checkNotNull"}:
                    # Kotlin's preconditions take a lazy message.
                    pieces.extend((" { ", value, " }"))
                else:
                    args = "".join(pieces[opening + 1:closing]).strip()
                    separator = " " if args.endswith(",") else ", " if args else ""
                    pieces[closing] = separator + value + ")"
            elif prev in {"=", "≔", "↦", "->"}:
                pieces.extend((" ", value))
            elif prev == ":" or not prev:
                pieces.append(value)
            else:
                pieces.extend(("(", value, ")"))
        elif kind == Comment.Special:
            if not v.endswith("-}"):
                raise SourceError(line_no, "unclosed deletion comment")
            pieces.append(" " if "\n" not in v else "\n" * v.count("\n"))
        elif kind == Comment.Single:
            pieces.append(keep("//" + v[1:]))
        elif kind == String.Symbol:
            pieces.append(keep(quoted(v[1:])))
        elif kind == Name.Namespace:
            name = v.replace("-", "")
            if name != v and next(scan(name, False)).kind in Keyword:
                name = f"`{name}`"
            pieces.append(keep(name))
        elif v.startswith("`") and (m := re.search(
                r"\b(?:val|var|class|interface|typealias)\s+(" + WORD + r")\s+$",
                source[source.rfind("\n", 0, t.pos)+1:t.pos])):
            alias = v[1:-1]
            if re.fullmatch(WORD, alias):
                conventions.aliases[alias] = m[1]
            if pieces and pieces[-1].isspace():
                pieces.pop()
        elif kind == String.Double and "${" in v:
            pieces.append(keep(template(v, line_no, conventions)))
        elif kind in String or kind in Comment or v.startswith("`"):
            pieces.append(keep(v))
        elif kind in Whitespace:
            pieces.append(v)
            if "\n" in v:
                if not groups or groups[-1][0] == "{":
                    continued = continues_rhs or source.startswith(("=", ".", "?.", "▸"), t.pos + len(v))
                    if binding[-1] != "rhs" or not continued:
                        binding[-1] = None
                    if prev not in {":", "→", "->", ","} and not continued:
                        in_type = False
                if not groups:
                    can_define_params = False
                prev = ""
        else:
            if kind in Keyword and (v.rstrip("!?+") in PROPOSAL or v in SEMANTIC or
                                     (v == "let" and prev not in {".", "?."})):
                # Library calls can share a spelling with a soft keyword.
                following = source[t.pos+len(t.value):].lstrip()
                if not (v in {"join", "with", "let"} and following.startswith(("(", "{"))):
                    raise SourceError(line_no, f"{v} requires an ordinary Kotlin implementation (@kotlin)")
            if kind in Keyword and v == "data" and not constructors and not re.match(r"\s+(class|object)\b", source[t.pos+len(t.value):]):
                raise SourceError(line_no, "a proposed record requires an @kotlin implementation")
            if kind == Error or (t.kind not in Name and v in {"≡", "∩", "△", "⌊", "⌋"}):
                raise SourceError(line_no, f"no stock Kotlin spelling for {v!r}; supply @kotlin")
            if t.pos in constructors or v in {"fun", "def", "class", "constructor", "interface"}:
                can_define_params = True
            if v == "typealias" and kind in Keyword:
                binding[-1] = "alias"
            elif kind in Keyword and v in {"val", "var", "fun", "def", "set"}:
                binding[-1] = "head"
            elif v in {"if", "when", "try"} and binding[-1] == "rhs":
                binding[-1] = None  # The branches have their own expressions.
            if v in {"(", "[", "{"} or (t.pos in type_arguments and (in_type or type_arguments[t.pos])):
                group = v
                if v == "(":
                    if can_define_params:
                        group = "params"
                    elif in_type:
                        group = "type"
                    elif prev not in {"if", "when", "while", "for", ""}:
                        group = "call"
                    can_define_params = False
                groups.append((group, prev, prev_piece, len(pieces), in_type))
                in_type = group in {"type", "<"}
                binding.append("head" if group == "params" else None)
            elif groups and (v in {")", "]", "}"} or (v == ">" and groups[-1][0] == "<")):
                group, callee, callee_piece, opening, in_type = groups.pop()
                takes_string = group == "call" or (group == "params" and callee == "fun")
                closed_call = (callee, callee_piece, opening, len(pieces)) if v == ")" and takes_string else None
                binding.pop()
            elif v == "," and groups:
                binding[-1] = "head" if groups[-1][0] == "params" else None
            elif v == ";":
                binding[-1] = None
                in_type = False
            emitted = conventions.aliases.get(v, NATIVE.get(v, v))
            if t.pos in big_literals:
                emitted = keep(big_literals[t.pos])
            if emitted == v and kind in Name:
                emitted = mathematical_name(v, capitals)
            if kind == Keyword.Type and v.endswith("?"):
                emitted = NATIVE.get(v[:-1], v[:-1]) + "?"
            if v == "set" and re.match(r"\s+" + WORD, source[t.pos+len(t.value):]):
                emitted = keep("")
            elif v == "=" and binding[-1] == "rhs":
                raise SourceError(line_no, "parenthesize an equality on the right-hand side, as in val isEqual = (a = b)")
            elif v == "≔" or (binding[-1] in {"head", "alias"} and v in ASSIGNMENT):
                in_type = binding[-1] == "alias"
                binding[-1] = "rhs"
            elif v == "=":
                in_type = False
                emitted = "=="
            elif v == ":":
                in_type = not (groups and groups[-1][0] == "call" and i and tokens[i-1].kind in Name)
                if not in_type:
                    emitted = " ="
            elif kind in Name and i and tokens[i-1].kind in Number:
                emitted = "*" + emitted
            if (v == "→" or (v == "->" and in_type)) and prev == ")" and pieces[-1].strip(" \t") == "":
                pieces[-1] = ""
            if v in {"↦", "∧", "∨", "&&", "||", "?:", "+", "-", "/", "%", "==", "!=", "≠", "≤", "≥", "<=", ">="}:
                in_type = False
            pieces.append(emitted)
        # Opaque literals occupy one layout position even when they span several lines.
        added = pieces[-1].count("\n") if pieces else 0
        if added:
            lines.extend(range(next_line - added + 1, next_line + 1))
        if kind not in Whitespace and kind not in Comment:
            prev, prev_piece = v, piece
            continues_rhs = v in CONTINUATION
        line_no = next_line

    def restore(s):
        return HOLD.sub(lambda m: literals[int(m[1])], s)

    prepared = picture_calls("".join(pieces)).split("\n")
    # Split off end comments before adding braces, so a line comment cannot swallow one.
    records = []
    for index, row in enumerate(prepared):
        if not row.strip():
            continue
        no = lines[min(index, len(lines)-1)]
        leading = row[:len(row)-len(row.lstrip())]
        if "\t" in leading:
            raise SourceError(no, "use spaces for off-side indentation")
        code = row.strip()
        comment = ""
        m = re.search(r"(\x00\d+\x00)$", code)
        if m and restore(m[0]).startswith("//"):
            comment = restore(m[0])
            code = code[:m.start()].rstrip()
        if code.startswith("reserve "):
            reserve_defaults(code, conventions, no)
            continue
        if re.search(r"^init\s+" + WORD + r"\s*\(|<\s*this\s+|:\s*const\s+|^value\s+data\s+class|<\[", code):
            raise SourceError(no, "this declaration requires an ordinary Kotlin implementation (@kotlin)")
        records.append((len(leading), code, comment, no))

    output = []
    # Indentation, generated braces, and whether the body contains when entries.
    frames = [(0, False, False)]
    last_code = None
    last_pos = None
    for indent, code, comment, no in records:
        if not code:
            output.append(" " * indent + comment)
            continue
        while len(frames) > 1 and indent < frames[-1][0]:
            depth, implicit, _ = frames.pop()
            if implicit:
                output.append(" " * (depth - 2) + "}")
        if re.fullmatch(r"■(?:\s+.*)?", code):
            last_code = None
            continue
        if indent == frames[-1][0] + 2 and last_code is not None:
            implicit = not last_code.endswith(("{", "->", "(", "[", "=", ",", "+", "&&", "||"))
            when_arm = (frames[-1][2] and last_code.endswith("->")
                        and last_code.count("{") == last_code.count("}"))
            implicit = implicit or when_arm
            when_body = bool(re.search(r"\bwhen(?:\s*\(.*\))?\s*\{?$", last_code))
            frames.append((indent, implicit, when_body))
            if implicit:
                old_indent, old_code, old_comment = last_pos
                tail = translate_line(old_code, conventions, names, True, big_domain)
                opener = " {" if when_arm or not tail.endswith(("->", "{")) else ""
                output[last_index] = " " * old_indent + restore(tail) + opener + old_comment
        suffix = "  " + comment if comment else ""
        last_pos = (indent, code, suffix)
        last_index = len(output)
        last_code = code
        output.append(" " * indent + restore(translate_line(code, conventions, names, False, big_domain)).lstrip() + suffix)
    for depth, implicit, _ in reversed(frames[1:]):
        if implicit:
            output.append(" " * (depth - 2) + "}")
    code = align_header(original, "\n".join(output))
    return scoped_displays(code) if conventions.jvm_records else code
