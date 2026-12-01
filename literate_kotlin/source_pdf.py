"""Print the literal manuscript, with sparse line numbers and breaks at blank lines."""
import os
import re
from pathlib import Path
from tempfile import TemporaryDirectory

from pygments import format as format_tokens
from pygments.formatters.latex import LatexFormatter, escape_tex
from pygments.token import Escape, Text

from .lexers import KotlinDocumentLexer
from .render import LiterateKotlinStyle, compile_pdf

FORMAT = LatexFormatter(commandprefix="PYG", style=LiterateKotlinStyle, nowrap=True)
PREAMBLE = r"""\documentclass{article}
\usepackage[paperwidth=210mm,paperheight={\dimexpr297mm+@extra@sp\relax},
  left=14mm,right=14mm,top=18mm,bottom=15mm,headheight=12pt,headsep=6pt]{geometry}
\usepackage{fontspec,xcolor,fvextra,fancyhdr,adjustbox}
\directlua{luaotfload.add_fallback("lktmath", {"Latin Modern Math:mode=base;", "DejaVu Sans:mode=base;"})}
\setmonofont{DejaVu Sans Mono}[RawFeature={-tlig,fallback=lktmath}]
\pagestyle{fancy}\fancyhf{}
\fancyhead[L]{\ttfamily\small\color[gray]{.38}@filename@}
\fancyhead[R]{\ttfamily\footnotesize\color[gray]{.50}\thepage}
\renewcommand{\headrulewidth}{0pt}
\newcommand{\ShowLine}[1]{\expandafter\def\csname SourceLine#1\endcsname{}}
\newcommand{\SourceNumberFont}{\ttfamily\fontsize{6.5}{7}\selectfont}
\newlength{\SourceGutter}
\settowidth{\SourceGutter}{{\SourceNumberFont 0000}\hspace{7pt}}
\newcommand{\SourceRow}[1]{\maxsizebox{\linewidth}{!}{#1}}
\renewcommand{\theFancyVerbLine}{\ifcsname SourceLine\arabic{FancyVerbLine}\endcsname
  {\SourceNumberFont\color[gray]{.65}\arabic{FancyVerbLine}}\fi}
\fvset{commandchars=\\\{\},xleftmargin=\SourceGutter,numbers=left,numbersep=7pt,numberblanklines=true,
  fontsize=\fontsize{9}{11.4}\selectfont,breaklines=true,breakanywhere=true,
  breaksymbolleft={},breaksymbolright={},breakindent=1em,
  listparameters={\setlength{\topsep}{0pt}\setlength{\partopsep}{0pt}}}
\newbox\SourceBlock
\newcommand{\BeginBlock}{\setbox\SourceBlock=\vbox\bgroup}
\newcommand{\EndBlock}{\egroup
  \ifdim\dimexpr\ht\SourceBlock+\dp\SourceBlock+\topskip\relax>\textheight
    \typeout{LKT extra sp: \number\dimexpr\ht\SourceBlock+\dp\SourceBlock+\topskip-\textheight\relax}\fi
  \nointerlineskip\box\SourceBlock\penalty0}
"""


def listing_tex(source, filename):
    tokens = KotlinDocumentLexer().get_tokens_unprocessed(source)
    colored = format_tokens(((Text if k in Escape else k, v) for _, k, v in tokens), FORMAT)
    lines = source.removesuffix("\n").split("\n")
    styled = colored.removesuffix("\n").split("\n")
    selected, body = [], []
    first = 1
    for i, (line, marked) in enumerate(zip(lines, styled, strict=True), 1):
        blank = not line.strip()
        if i == first or (i % 5 == 0 and not blank):
            selected.append(r"\ShowLine{" + str(i) + "}")
        if i == first:
            body.extend((r"\BeginBlock", rf"\begin{{Verbatim}}[firstnumber={i}]"))
        # Fallback math glyphs can be wider than a monospaced cell.
        if not blank and len(line.expandtabs()) <= 90:
            marked = r"\SourceRow{" + marked + "}"
        body.append(marked)
        if blank or i == len(lines):
            body.extend((r"\end{Verbatim}", r"\EndBlock"))
            first = i + 1
    return "\n".join((PREAMBLE.replace("@filename@", escape_tex(filename, "PYG")),
                      FORMAT.get_style_defs(), *selected, r"\begin{document}",
                      r"\VerbatimPygments{\PYG}{\PYG}", *body, r"\end{document}", ""))


def write_source_pdf(path, directory):
    if path.suffix not in {".lkt", ".nkt"}:
        raise ValueError("expected a .lkt or .nkt source")
    source = path.read_text(encoding="utf-8-sig")
    document = listing_tex(source, path.name)
    directory.mkdir(parents=True, exist_ok=True)
    destination = directory / (path.stem + "-source.pdf")
    with TemporaryDirectory(dir=directory) as tmp:
        work = Path(tmp).resolve()
        tex = work / "listing.tex"
        def build(extra):
            tex.write_text(document.replace("@extra@sp", f"{extra}sp", 1), encoding="utf-8")
            compile_pdf(tex, work)
            return tex.with_suffix(".log").read_text(errors="replace")
        log = build(0)
        # A long run without a blank line needs taller paper at the same type size.
        if excess := re.findall(r"^LKT extra sp: (\d+)", log, re.M):
            log = build(max(map(int, excess)) + 65536)
        if problem := re.search(r"^(?:LKT extra sp:|Overfull \\[hv]box).*", log, re.M):
            raise ValueError(f"{path.name}: {problem[0]}")
        os.replace(tex.with_suffix(".pdf"), destination)
    return destination
