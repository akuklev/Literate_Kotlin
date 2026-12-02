"""Recognize value records and project their constructors and display aliases to Kotlin."""
import json
import re
from textwrap import indent

from pygments.token import Comment, String, Whitespace

from .document import SourceError
from .lexers import ExtendedKotlinLexer, MARKER_WORDS, WORD, scan


RECORD = re.compile(r"^@data[ \t]+(?!class\b|object\b)(" + WORD + r")")
LINES = re.compile(r"(?m)^  (" + WORD + r"|\.\.\.)(?=[(<:\s]|$)")
QUALIFIED_METHOD = re.compile(r"^@((?:(?:def|fun|operator|infix|override)[ \t]+)+)(" + WORD +
                              r"(?:\." + WORD + r")*)\.(" + WORD + r")[ \t]*\(")
FIELD_ENUM = re.compile(r"^@enum[ \t]+(?!class\b)(" + WORD + r")\(([^()\n]*)\)[ \t]*\n")


def field_enum(source, line):
    """Make enum entries selectable by their immutable constructor fields."""
    header = FIELD_ENUM.match(source)
    if not header:
        return source
    name, fields = header.groups()
    parameters, keys = [], []
    for group in fields.split(","):
        field = re.fullmatch(r"\s*val\s+(" + WORD + r"(?:\s+" + WORD + r")*)\s*:\s*(" +
                             WORD + r"(?:\." + WORD + r")*\??)\s*", group)
        if not field:
            raise SourceError(line, "expected enum fields of the form val x y: Type")
        for key in field[1].split():
            parameters.append(f"{key}: {field[2]}")
            keys.append(key)
    declaration = ", ".join("val " + p for p in parameters)
    entry = "entry"
    while entry in keys:
        entry += "_"
    lookup = " && ".join(f"{entry}.{key} == {key}" for key in keys)
    body = source[header.end():].rstrip()
    tokens = [t for t in scan(body, True) if t.kind not in Comment and t.kind not in Whitespace]
    if not tokens:
        raise SourceError(line, "expected enum entries after the field declaration")
    if not any(t.value == ";" for t in tokens):
        end = tokens[-1].pos + len(tokens[-1].value)
        body = body[:end] + ";" + body[end:]
    return (f"@enum class {name}({declaration})\n{body}\n  companion object\n"
            f"    operator fun invoke({', '.join(parameters)}) : {name} = "
            f"{name}.entries.single {{ {entry} -> {lookup} }}")


def collect_overrides(entries):
    """Keep the document order for the paper and collect qualified record methods for the JVM."""
    program, overrides = [], {}
    enums = {m[1] for block, implementation in entries if block.kind == "code" and implementation is None
             and (m := FIELD_ENUM.match(block.text))}
    for block, implementation in entries:
        match = QUALIFIED_METHOD.match(block.text) if block.kind == "code" and implementation is None else None
        prefix = match[1].split() if match else []
        if "override" in prefix and ("def" in prefix or "fun" in prefix) and match[2] not in enums:
            modifiers = [word for word in prefix if word not in {"def", "fun"}]
            method = " ".join([*modifiers, "fun", block.text[match.start(3):].rstrip()])
            overrides.setdefault(match[2], []).append((block.line, method))
        else:
            program.append((block, implementation))
    return program, overrides


def scoped_displays(code):
    """Lower class-local record printers without changing the records' own toString."""
    if "override fun" not in code or not re.match(r"^(?:internal +)?class +" + WORD + r" *\{", code):
        return code
    printer = "recordText"
    while printer in code:
        printer += "_"
    declaration = re.compile(r"override\s+fun\s+(" + WORD + r"(?:\." + WORD
                             + r")*)\.toString\s*\(\s*\)")
    owners, members, edits = [], [], []
    depth = 0
    for token in scan(code, False):
        word, pos = token.value, token.pos
        if depth == 1:
            if word == "}":
                closing = pos
                break
            if word in {"class", "interface", "object", "fun", "val", "var", "init", "constructor"}:
                prefix = code[code.rfind("\n", 0, pos) + 1:pos]
                if re.fullmatch(r"[ \t]*(?:" + WORD + r"[ \t]+)*", prefix):
                    static = word in {"class", "interface", "object"} and "inner" not in prefix.split()
                    members.append((pos, static))
            if word == "override" and (m := declaration.match(code, pos)):
                owners.append(m[1])
                edits.append((pos, pos + len(word), "private"))
        depth += (word in {"{", "(", "["}) - (word in {"}", ")", "]"})
    else:
        return code
    if not owners:
        return code
    # A nested class has no enclosing instance. Its own string conversions stay intact.
    members.append((closing, False))
    excluded = [(a, b) for (a, static), (b, _) in zip(members, members[1:]) if static]

    # The lexer distinguishes literal dollars, shorthand names and nested expressions.
    tokens = iter(ExtendedKotlinLexer().get_tokens_unprocessed(code[:closing]))
    before, previous = "", ""
    for pos, kind, word in tokens:
        if any(a <= pos < b for a, b in excluded):
            continue
        if kind == String.Interpol:
            if word == "$":
                end, _, name = next(tokens)
                edits.append((pos, end + len(name), "${" + name + "." + printer + "()}"))
            else:
                replacement = "${(" if word == "${" else ")." + printer + "()}"
                edits.append((pos, pos + len(word), replacement))
        elif (word == "toString" and previous in {".", "?."} and before != "super"
              and re.match(r"\s*\(\s*\)", code[pos + len(word):])):
            edits.append((pos, pos + len(word), printer))
        if kind not in Whitespace and kind not in Comment:
            before, previous = previous, word

    cases = "".join(f"    is {owner} -> this.{printer}()\n" for owner in owners)
    dispatch = (f"  private fun Any?.{printer}(): String = when (this) {{\n" + cases
                + "    else -> this.toString()\n  }\n")
    edits.append((closing, closing, dispatch))
    for start, end, replacement in sorted(edits, reverse=True):
        code = code[:start] + replacement + code[end:]
    return code


def display_method(alias, fields):
    """A field name in a backticked pattern prints that field by interpolation."""
    pieces = re.split("(" + WORD + ")", alias[1:-1])
    body = "".join("${" + s + "}" if s in fields else
                   json.dumps(s, ensure_ascii=False)[1:-1].replace("$", r"\$") for s in pieces)
    return 'override fun toString() = "' + body + '"'


def record_headers(source, first_line, families, stock=False, overrides=None):
    """Return record constructor positions for the tangler, or a stock declaration."""
    root = RECORD.match(source)
    if not root:
        return set(), source, None

    tokens = [t for t in scan(source, True) if t.kind not in Whitespace and t.kind not in Comment]
    index = {t.pos: i for i, t in enumerate(tokens)}
    words = [t.value for t in tokens]

    def skip(i, left, right):
        if words[i:i+1] != [left]:
            return i
        depth = 1
        for j in range(i + 1, len(words)):
            depth += (words[j] == left) - (words[j] == right)
            if not depth:
                return j + 1
        raise SourceError(first_line + source.count("\n", 0, tokens[i].pos), f"unclosed {left}")

    def header(pos):
        i = skip(index[pos] + 1, "<", ">")
        return i, skip(i, "(", ")")

    def finish(i):
        return tokens[i].pos + len(words[i])

    def has_alias(i):
        return (i < len(words) and words[i].startswith("`")
                and "\n" not in source[finish(i-1):tokens[i].pos])

    def alias_start(i):
        return len(source[:tokens[i].pos].rstrip(" \t"))

    def type_arguments(opening):
        """Recover the declared type names, skipping variance and nested bounds."""
        end = skip(opening, "<", ">")
        names = []
        i = opening + 1
        while i < end - 1:
            if words[i] in ("in", "out"):
                i += 1
            names.append(words[i])
            while i < end - 1 and words[i] != ",":
                i = skip(i, "<", ">") if words[i] == "<" else i + 1
            i += 1
        return "<" + ", ".join(names) + ">" if names else ""

    # A comma-separated list of names (with optional constructor arguments)
    # is a closed sum of singletons. Its separator before member methods is ';'.
    def singleton_sum(i):
        names, aliases = [], []
        if words[i:i+1] == ["{"]:
            i += 1
        while (i < len(words) and words[i] not in MARKER_WORDS
               and (words[i].isidentifier() or words[i].startswith("`"))):
            names.append(words[i])
            if words[i+1:i+2] == ["("] and (words[i+3:i+4] == [":"] or words[i+2:i+3] in (["val"], ["var"])):
                break  # A typed constructor declares a record alternative.
            i = skip(i + 1, "(", ")")
            if has_alias(i):
                aliases.append(i)
                i += 1
            if words[i:i+1] == [","]:
                i += 1
                if i < len(words) and words[i] not in (";", "}"):
                    continue
            if i == len(words) or words[i] in (";", "}"):
                return (root[1], names), aliases
            break
        return None, []

    headers = [root.start(1)]
    root_params, after_root = header(headers[0])
    fieldless = root_params == after_root or words[root_params:after_root] == ["(", ")"]
    parent_type = root[1] + type_arguments(index[headers[0]] + 1)
    after_root += has_alias(after_root)
    singletons, singleton_aliases = singleton_sum(after_root)
    ellipsis = None
    for match in LINES.finditer(source):
        pos = match.start(1)
        if pos not in index or match[1] in MARKER_WORDS:
            continue
        if match[1] == "...":
            tail = words[index[pos] + 1:]
            if any(w != "}" for w in tail):
                raise SourceError(first_line + source.count("\n", 0, pos), "... must be the last member")
            ellipsis = pos
        elif not singletons:
            _, end = header(pos)
            end += has_alias(end)
            ends_header = (end == len(words) or words[end] in ("{", "}")
                           or "\n" in source[finish(end-1):tokens[end].pos])
            if words[end:end+2] == [":", root[1]] or (fieldless and ends_header):
                headers.append(pos)
    if words[after_root:after_root+1] == [":"]:
        if after_root + 1 == len(words):
            raise SourceError(first_line, "missing record supertype")
        parent = words[after_root + 1]
        if parent in families and not families[parent]:
            raise SourceError(first_line, f"{parent} needs a trailing ... for a later alternative")
    families[root[1]] = ellipsis is not None

    if not stock:
        return set(headers), source, singletons

    if overrides:
        insertions = []
        for pos in headers:
            owner = root[1] if pos == headers[0] else root[1] + "." + words[index[pos]]
            methods = overrides.pop(owner, [])
            if not methods:
                continue
            _, tail = header(pos)
            tail += has_alias(tail)
            if words[tail:tail+1] == [":"]:
                tail = skip(skip(tail + 2, "<", ">"), "(", ")")
            padding = "" if pos == headers[0] else " " * (pos - source.rfind("\n", 0, pos) - 1)
            body = "\n" + indent("\n".join(method for _, method in methods), padding + "  ")
            braced = words[tail:tail+1] == ["{"]
            start = end = finish(tail if braced else tail - 1)
            if braced:
                # Put an existing inline member on its own off-side line.
                end += len(source[end:]) - len(source[end:].lstrip(" \t"))
                if source[end:end+1] != "\n":
                    body += "\n" + padding + ("" if words[tail+1] == "}" else "  ")
            insertions.append((start, end, body))
        if insertions:
            for start, end, body in sorted(insertions, reverse=True):
                source = source[:start] + body + source[end:]
            return record_headers(source, first_line, families, stock=True)

    # Edit the declarations only. The ordinary tangler handles all method bodies.
    edits = []

    def add_display_method(pos, tail, method):
        indent = 0 if pos == headers[0] else pos - source.rfind("\n", 0, pos) - 1
        braced = words[tail:tail+1] == ["{"]
        if braced:
            i, stop = tail + 1, skip(tail, "{", "}") - 1
            insertion, code = finish(tail), " " + method + "; "
        else:
            i, stop = tail, len(words)
            insertion, code = finish(tail-1), "\n" + " " * (indent + 2) + method
        while i < stop:
            p = tokens[i].pos
            prefix = source[source.rfind("\n", 0, p)+1:p]
            if not braced and not prefix.strip() and len(prefix) <= indent:
                break
            if (braced or prefix == " " * (indent + 2)) and words[i:i+5] in (
                    ["override", "fun", "toString", "(", ")"], ["override", "def", "toString", "(", ")"]):
                return
            i = skip(i, "{", "}") if words[i] == "{" else i + 1
        edits.append((insertion, insertion, code))

    if ellipsis is not None:
        edits.append((ellipsis, ellipsis + 3, ""))
    for pos in headers:
        start, end = header(pos)
        alias = end if has_alias(end) else None
        tail = end + (alias is not None)
        if alias is not None:
            edits.append((alias_start(alias), finish(alias), ""))
        is_sum = pos == headers[0] and (len(headers) > 1 or ellipsis is not None)
        has_fields = end > start + 2
        if is_sum and has_fields:
            raise SourceError(first_line, "the JVM record projection requires a fieldless sum")
        if singletons and pos == headers[0]:
            kind = "enum class"
        elif is_sum:
            kind = "sealed interface"
        else:
            kind = "data class" if has_fields else "data object"
        begin = 0 if pos == headers[0] else pos
        prefix = "@" if pos == headers[0] else ""
        edits.append((begin, pos, prefix + kind + " "))
        if end == start + 2:
            edits.append((tokens[start].pos, tokens[end-1].pos + 1, ""))
        if words[tail:tail+1] == [":"]:
            tail = skip(tail + 2, "<", ">")
            if words[tail:tail+2] == ["(", ")"]:
                edits.append((tokens[tail].pos, tokens[tail+1].pos + 1, ""))
                tail += 2
        elif pos != headers[0]:
            edits.append((finish(end-1), finish(end-1), " : " + parent_type))
        fields = set()
        i = start + 1
        while has_fields and i < end - 1:
            if words[i] == "var":
                raise SourceError(first_line, "a value record field must be immutable")
            if words[i] != "val":
                edits.append((tokens[i].pos, tokens[i].pos, "val "))
            first = i + (words[i] == "val")
            colon = first + 1
            while colon < end - 1 and (words[colon].isidentifier() or words[colon].startswith("`")):
                colon += 1
            fields.add(words[first])
            in_type = True
            delimiters = {"(": ")", "[": "]", "{": "}"}
            while i < end - 1 and words[i] != ",":
                if words[i] == "=":
                    in_type = False
                close = ">" if in_type and words[i] == "<" else delimiters.get(words[i])
                i = skip(i, words[i], close) if close else i + 1
            if colon > first + 1 and words[colon:colon+1] == [":"]:
                # Each name gets the shared type and default, including nested generic types.
                suffix = source[finish(colon-1):finish(i-1)]
                for member in range(first, colon - 1):
                    edits.append((finish(member), finish(member), suffix + ", val"))
                fields.update(words[first:colon])
            i += 1
        if alias is not None:
            add_display_method(pos, tail, display_method(words[alias], fields))
        if pos == headers[0]:
            for entry in singleton_aliases:
                method = display_method(words[entry], fields)
                edits.append((alias_start(entry), finish(entry), " { " + method + " }"))
    for start, end, replacement in sorted(edits, reverse=True):
        source = source[:start] + replacement + source[end:]
    return set(), source, singletons
