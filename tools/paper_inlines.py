"""Highlight the exact code spans seen by the paper's Markdown or Beamer renderer."""

import re

from pygments import highlight
from pygments.formatters import LatexFormatter
from pygments.lexers.special import TextLexer

from literate_kotlin.render import LEXERS, LiterateKotlinStyle

FORMAT = LatexFormatter(commandprefix="PYG", style=LiterateKotlinStyle, nowrap=True)


def beamer_spans(prose):
    """Register native TeX monospace spans, which bypass the Markdown parser."""
    chunks = []
    last = 0
    for match in re.finditer(r"\\texttt\{", prose):
        if match.start() < last:
            continue
        pos, depth = match.end(), 1
        while pos < len(prose) and depth:
            if prose[pos] == "\\":
                pos += 2
                continue
            depth += (prose[pos] == "{") - (prose[pos] == "}")
            pos += 1
        if depth:
            raise ValueError("unclosed Beamer inline code")
        literal = re.sub(r"\\([{}$#_%&])", r"\1", prose[match.end():pos-1])
        key = literal.encode().hex()
        chunks.extend((prose[last:match.start()], r"\PaperInline{default}{" + key +
                       "}{" + prose[match.start():pos] + "}"))
        last = pos
    return "".join(chunks) + prose[last:]


def definitions(records, default):
    for record in sorted(records):
        dialect, encoded = record.split(":", 1)
        if dialect == "text":  # Explicit plain spans use Markdown’s native code renderer.
            continue
        language = default if dialect == "default" else dialect
        cls = TextLexer if language == "text" else LEXERS[language]
        code = bytes.fromhex(encoded).decode("utf-8")
        lexer = cls(stripnl=False, ensurenl=False)
        colored = highlight(code, lexer, FORMAT).rstrip("\n")
        # Parameter characters in definitions are already escaped by LatexFormatter.
        yield r"\expandafter\def\csname PaperInline@" + dialect + "@" + encoded + (
            r"\endcsname{" + colored + "}%")
