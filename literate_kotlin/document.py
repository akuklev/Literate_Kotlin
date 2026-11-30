"""Partition an off-side document without interpreting examples inside prose fences."""

from dataclasses import dataclass
import re
from textwrap import dedent

FENCE = re.compile(r"^ {0,3}(`{3,}|~{3,})(.*)$")
DIRECTIVE = re.compile(r"^@([^\W\d]\w*)")
SPECIAL = {"run", "expect", "kotlin"}


class SourceError(ValueError):
    def __init__(self, line, message):
        self.line = line
        super().__init__(message)


@dataclass(frozen=True)
class Block:
    kind: str
    text: str
    line: int


def blocks(source):
    lines = source.splitlines(keepends=True)
    i = 0
    while i < len(lines):
        start = i
        head = DIRECTIVE.match(lines[i])
        if head:
            kind = head[1] if head[1] in SPECIAL else "code"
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


def parts(source):
    """An optional @kotlin block supplies ordinary code for the preceding display."""
    result = []
    for block in blocks(source):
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
    return result
