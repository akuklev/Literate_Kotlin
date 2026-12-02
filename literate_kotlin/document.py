"""Partition an off-side document without interpreting examples inside prose fences."""

from dataclasses import dataclass
import json
import re
from textwrap import dedent, indent

from pygments.token import Comment, Whitespace

from .lexers import PAPER_MODULE, scan

FENCE = re.compile(r"^ {0,3}(`{3,}|~{3,})(.*)$")
DIRECTIVE = re.compile(r"^@([^\W\d]\w*)")
PAPER_FIELD = re.compile(r"@(origin|author|texstyle)(?:[ \t]+([^\r\n]*))?")
SPECIAL = {"run", "expect", "kotlin"}


def align_header(source, rendered):
    """Keep a hanging argument under the first one when a declaration prefix changes."""
    # A nullary definition can hang the arguments of its expression body.
    prefix = r"""[^()\n="']*"""
    header = rf"^(?:{prefix}\([ \t]*\)[ \t]*=[ \t]*)?{prefix}\( *(?=[^\s)])"
    before, after = re.match(header, source), re.match(header, rendered)
    if not before or not after or before.end() == after.end():
        return rendered
    original = " " * before.end()
    if "\n" + original not in source:
        return rendered
    # Inspect separator tokens, so commas or newlines inside a literal are untouched.
    opening = rendered.rfind("(", 0, after.end())
    depth, next_arg = 0, False
    edits = []
    for token in scan(rendered, True):
        if token.pos < opening or token.kind in Whitespace or token.kind in Comment:
            continue
        if next_arg:
            start = rendered.rfind("\n", 0, token.pos) + 1
            if rendered[start:token.pos] == original:
                edits.append(start)
        word = token.value
        next_arg = depth == 1 and word == ","
        depth += (word in {"(", "[", "{"}) - (word in {")", "]", "}"})
        if depth == 0:
            break
    for start in reversed(edits):
        rendered = rendered[:start] + " " * after.end() + rendered[start + before.end():]
    return rendered


class SourceError(ValueError):
    def __init__(self, line, message):
        self.line = line
        super().__init__(message)


@dataclass(frozen=True)
class Block:
    kind: str
    text: str
    line: int


def opening_fields(lines):
    """Yield each directive and its physical line range, excluding separating blanks."""
    i = 1
    while i < len(lines):
        if not lines[i].strip():
            i += 1
            continue
        match = PAPER_FIELD.fullmatch(lines[i].rstrip())
        if not match:
            break
        start, key, value = i, match[1], (match[2] or "").strip()
        i += 1
        end = i
        if key == "author" and (not value or value.endswith(":")):
            while i < len(lines):
                row = lines[i]
                if row.strip():
                    if not (row.startswith((" ", "\t")) or (not value and row.startswith("- "))):
                        break
                    end = i + 1
                i += 1
        yield start, end, key, value


def quoted(text):
    return json.dumps(text, ensure_ascii=False)  # A literal YAML scalar, including ':' and '#'.


def author_record(label, rows, line):
    fields = dedent("\n".join(rows)).strip("\n")
    if label.endswith(":"):
        name = label[:-1].rstrip()
    else:
        if fields.strip():
            raise SourceError(line, "put a colon after an author name with subfields")
        name = label
        if "<" in label or ">" in label:
            match = re.fullmatch(r"(.+?)\s+<([^<>\s@]+@[^<>\s@]+)>", label)
            if not match:
                raise SourceError(line, "expected an author name followed by <email>")
            name, email = match.groups()
            fields = "email: " + quoted(email)
    if not name:
        raise SourceError(line, "expected an author name")
    return "- " + quoted(name) + ":" + ("\n" + indent(fields, "    ") if fields else " {}")


def opening_header(text):
    """Project the literal opening into a Kotlin declaration and Markdown front matter."""
    lines = text.splitlines()
    module = PAPER_MODULE.fullmatch(lines[0].rstrip())
    title = (module["title"] or "")[1:-1]
    fields = {"title": quoted(title)} if title.strip() else {}
    for start, end, key, value in opening_fields(lines):
        if key == "author":
            authors = fields.setdefault("author", [])
            rows = lines[start + 1:end]
            if value:
                authors.append(author_record(value, rows, start + 1))
            else:
                rows = dedent("\n".join(rows)).splitlines()
                items = [i for i, row in enumerate(rows) if row.startswith("- ")]
                if not items or any(row.strip() for row in rows[:items[0]]):
                    raise SourceError(start + 1, "expected an author name or a list of authors")
                for i, stop in zip(items, items[1:] + [len(rows)]):
                    authors.append(author_record(rows[i][2:].strip(), rows[i + 1:stop], start + i + 2))
        else:
            field = {"origin": "source", "texstyle": "lualatex"}[key]
            if not value or field in fields:
                raise SourceError(start + 1, f"expected one value for @{key}")
            fields[field] = quoted(value)
    yaml = []
    for key, value in fields.items():
        if key == "author":
            yaml.append("author:\n" + "\n".join(value))
        else:
            yaml.append(f"{key}: {value}")
    return Block("code", module[1] + " " + module["name"] + "\n", 1), Block("header", "\n".join(yaml) + "\n", 2)


def blocks(source, *, paper=True):
    lines = source.splitlines(keepends=True)
    i = 0
    # A file module is code even without paper metadata or an @ marker.
    first = lines[0].rstrip() if lines else ""
    module = PAPER_MODULE.fullmatch(first)
    legacy = (module and module["title"] is None) or re.fullmatch(r"@package[ \t]+.+", first)
    header = (paper and len(lines) > 1 and legacy
              and re.match(r"(title|source|author|date|lualatex):(?:\s|$)", lines[1]))
    if header:
        yield Block("code", lines[0], 1)
        i = 1
        while i < len(lines) and (lines[i].startswith((" ", "\t", "- ")) or
                                  re.match(r"[\w-]+:(?:\s|$)", lines[i])):
            i += 1
        yield Block("header", "".join(lines[1:i]), 2)
    elif module:
        i = 1
        for _, end, _, _ in opening_fields(lines):
            i = end
        yield Block("opening", "".join(lines[:i]), 1)
    while i < len(lines):
        start = i
        head = DIRECTIVE.match(lines[i])
        if head:
            kind = head[1] if head[1] in SPECIAL and lines[i][head.end():head.end()+1] != "." else "code"
            i += 1
            while i < len(lines) and (not lines[i].strip() or lines[i][0] in " \t"):
                i += 1
            # Leave separating blank lines with the prose. They are significant in Markdown.
            while i > start + 1 and not lines[i-1].strip():
                i -= 1
        else:
            kind = "prose"
            fence = ""
            while i < len(lines):
                line = lines[i].rstrip("\r\n")
                if fence:
                    if re.fullmatch(r" {0,3}" + fence[0] + "{"+str(len(fence))+r",}[ \t]*", line):
                        fence = ""
                elif m := FENCE.match(line):
                    fence = m[1]
                elif DIRECTIVE.match(line):
                    break
                i += 1
        yield Block(kind, "".join(lines[start:i]), start + 1)


def code_fences(source):
    """Yield (language, body, original) for fences, and (None, prose, prose) elsewhere."""
    lines = source.splitlines(keepends=True)
    start = i = 0
    while i < len(lines):
        m = FENCE.match(lines[i].rstrip("\r\n"))
        if not m:
            i += 1
            continue
        if i > start:
            prose = "".join(lines[start:i])
            yield None, prose, prose
        fence, info = m.groups()
        start = i
        i += 1
        close = re.compile(r"^ {0,3}" + fence[0] + "{" + str(len(fence)) + r",}[ \t]*$")
        while i < len(lines) and not close.match(lines[i].rstrip("\r\n")):
            i += 1
        body = "".join(lines[start+1:i])
        if i < len(lines):
            i += 1
        language = (info.strip().split() or ["text"])[0].strip(".{}")
        yield language, body, "".join(lines[start:i])
        start = i
    if start < i:
        prose = "".join(lines[start:])
        yield None, prose, prose


def directive_body(b):
    head, _, tail = b.text.partition("\n")
    return head[len(b.kind)+1:].strip(), dedent(tail).rstrip()


def run_cell(b):
    head, body = directive_body(b)
    metadata = {}
    if head.startswith("(") and re.match(r"\(\s*(?:collapsed|autoexec)\s*:", head):
        opts, close, head = head[1:].partition(")")
        if not close:
            raise SourceError(b.line, "unterminated @run options")
        for opt in opts.split(","):
            m = re.fullmatch(r"\s*(collapsed|autoexec)\s*:\s*(true|false)\s*", opt)
            if not m or m[1] in metadata:
                raise SourceError(b.line, "expected a unique collapsed or autoexec boolean")
            metadata[m[1]] = m[2] == "true"
        head = head.strip()
    if m := re.match(r"^`([^`]+)`:\s*", head):
        metadata["name"] = m[1]
        head = head[m.end():]
    if head and body:
        # Preserve the indentation relative to an inline clause.
        body = b.text.partition("\n")[2].rstrip()
    source = "\n".join(s for s in (head, body) if s)
    if not source.strip():
        raise SourceError(b.line, "empty @run cell")
    return source, metadata, b.line if head else b.line + 1


def fenced(source, language):
    longest = max((len(m[0]) for m in re.finditer(r"`+", source)), default=0)
    delimiter = "`" * max(3, longest + 1)
    return f"{delimiter}{language}\n{source.rstrip(chr(10))}\n{delimiter}\n"


def parts(source, *, paper=True):
    """An optional @kotlin block supplies ordinary code for the preceding display."""
    result = []
    for block in blocks(source, paper=paper):
        if block.kind == "opening":
            declaration, header = opening_header(block.text)
            result.append((declaration, None))
            if paper:
                result.append((header, None))
            continue
        if block.kind != "kotlin":
            result.append((block, None))
            continue
        i = len(result) - 1
        while i >= 0 and not result[i][0].text.strip():
            i -= 1
        if i < 0 or result[i][0].kind not in {"code", "run"} or result[i][1] is not None:
            raise SourceError(block.line, "@kotlin needs a preceding declaration or @run")
        head, body = directive_body(block)
        if head or not body:
            raise SourceError(block.line, "@kotlin takes an indented ordinary Kotlin implementation")
        result[i] = result[i][0], body
    # Consecutive imports are one listing. Resolve per-declaration overrides first.
    grouped = []
    for block, implementation in result:
        if (implementation is None and block.text.startswith("@import ") and grouped
                and grouped[-1][1] is None and grouped[-1][0].text.startswith("@import ")):
            previous = grouped[-1][0]
            grouped[-1] = Block("code", previous.text + block.text, previous.line), None
        else:
            grouped.append((block, implementation))
    return grouped
