"""Print the literal manuscript, with sparse line numbers and breaks at blank lines."""
import os
import re
from itertools import groupby, pairwise
from pathlib import Path
from tempfile import TemporaryDirectory

from pygments import format as format_tokens
from pygments.formatters.latex import LatexFormatter
from pygments.token import Escape, Text

from .document import blocks, code_fences, opening_fields
from .lexers import KotlinDocumentLexer, PAPER_MODULE
from .overlays import COMPILED, LEGACY_OVERLAY
from .paper import escape, revision_stamp
from .render import LiterateKotlinStyle, compile_pdf
from .revision import Revision, git, manuscript_revision

FORMAT = LatexFormatter(commandprefix="PYG", style=LiterateKotlinStyle, nowrap=True)
PREAMBLE = r"""\documentclass{article}
\usepackage[paperwidth=210mm,paperheight={\dimexpr297mm+@extra@sp\relax},
  left=14mm,right=14mm,top=18mm,bottom=15mm,headheight=12pt,headsep=6pt,footskip=16pt]{geometry}
\usepackage{fontspec,xcolor,fvextra,fancyhdr,adjustbox}
\usepackage[hidelinks]{hyperref}
\usepackage{lastpage}
\directlua{luaotfload.add_fallback("lktmath", {"Latin Modern Math:mode=base;", "DejaVu Sans:mode=base;"})}
\setmonofont{DejaVu Sans Mono}[RawFeature={-tlig,fallback=lktmath}]
\pagestyle{fancy}\fancyhf{}
\newcommand{\ListingFont}{\normalfont\ttfamily\footnotesize\color[gray]{.38}}
\newlength{\RevisionWidth}
\settowidth{\RevisionWidth}{{\ListingFont 0000-00-00 0000000\quad}}
\newcommand{\ListingLeft}[1]{\ListingFont\maxsizebox{\dimexpr\headwidth-\RevisionWidth\relax}{!}{#1}}
\NewMarkClass{source-first}
\NewMarkClass{source-last}
\NewMarkClass{source-nonblank}
\fancyhead[L]{\ListingLeft{\textbf{Listing of} \ListingPath:\FirstMark{source-first}-\LastMark{source-last}}}
\fancyhead[R]{\ListingFont\ListingRevision}
\fancyfoot[L]{\ListingLeft{\ListingOrigin}}
\fancyfoot[R]{\ListingFont Page \thepage/\pageref*{LastPage}}
\renewcommand{\headrulewidth}{0pt}
\newcommand{\ShowLine}[1]{\expandafter\gdef\csname SourceLine#1\endcsname{}}
% Use the actual page breaks to select gutter numbers on the next LaTeX pass.
\makeatletter
\AddToHook{shipout/before}{%
  \IfMarksEqualF{source-nonblank}{top}{last}{%
    \immediate\write\@auxout{\string\ShowLine{\FirstMark{source-nonblank}}%
                             \string\ShowLine{\LastMark{source-nonblank}}}}}
\makeatother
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
\newcommand{\EndBlock}[4]{\egroup
  \ifdim\dimexpr\ht\SourceBlock+\dp\SourceBlock+\topskip\relax>\textheight
    \typeout{LKT extra sp: \number\dimexpr\ht\SourceBlock+\dp\SourceBlock+\topskip-\textheight\relax}%
    % An oversized box can make the output routine retry the same page forever.
    % Keep a placeholder on this pass. The taller pass will render the block.
    \setbox\SourceBlock=\hbox{}%
  \fi
  \nointerlineskip\box\SourceBlock
  \InsertMark{source-first}{#1}\InsertMark{source-last}{#2}%
  \ifnum#3>0\relax
    \InsertMark{source-nonblank}{#3}\InsertMark{source-nonblank}{#4}\fi
  \penalty0}
"""


def page_breaks(source, lines):
    """Return the one-based blank rows after which a page may end."""
    headings, keep_next, keep_previous = set(), set(), set()
    single_declarations = set()
    for block in blocks(source):
        if block.kind == "code" and len(block.text.splitlines()) == 1:
            single_declarations.add(block.line)
        if block.kind != "prose":
            continue
        first = block.line
        for language, body, original in code_fences(block.text):
            rows = original.splitlines()
            if language is not None:
                keep_next.add(first)
                if len(rows) == len(body.splitlines()) + 2:
                    keep_previous.add(first + len(rows) - 1)
            else:
                for n, row in enumerate(rows, first):
                    if re.match(r" {0,3}#{1,6}(?:[ \t]|$)", row):
                        headings.add(n)
                    elif (n > first and lines[n-2].strip()
                          and re.fullmatch(r" {0,3}(?:=+|-+)[ \t]*", row)):
                        headings.update((n-1, n))
                    elif div := re.fullmatch(r" {0,3}:{3,}(.*)", row):
                        (keep_next if div[1].strip() else keep_previous).add(n)
            first += len(rows)

    written = [n for n, line in enumerate(lines, 1) if line.strip()]
    keep_next.update(headings)
    for is_heading, section in groupby(written, key=headings.__contains__):
        if not is_heading:
            body = list(section)
            if len(body) >= 2:
                keep_next.add(body[0])
                keep_previous.add(body[-1])

    def indent(n):
        row = lines[n-1].expandtabs()
        return len(row) - len(row.lstrip())

    breaks = {n for n, line in enumerate(lines, 1) if not line.strip()}
    for left, right in pairwise(written):
        if right == left + 1:
            continue
        row = lines[right-1]
        overlay = left in single_declarations and (COMPILED.fullmatch(row) or LEGACY_OVERLAY.fullmatch(row))
        if (overlay or left in keep_next or right in keep_previous or indent(right) > indent(left)
                or re.fullmatch(r"[])}]+[,;]?", row.strip())):
            breaks.difference_update(range(left + 1, right))
    return breaks


def listing_tex(source, filename, revision=Revision("")):
    tokens = KotlinDocumentLexer().get_tokens_unprocessed(source)
    colored = format_tokens(((Text if k in Escape else k, v) for _, k, v in tokens), FORMAT)
    lines = source.removesuffix("\n").split("\n")
    origin_link = ""
    if PAPER_MODULE.fullmatch(lines[0].rstrip()):
        origin = next((value for _, _, key, value in opening_fields(lines) if key == "origin"), "")
        if origin:
            url = escape(origin)
            origin_link = r"\href{" + url + "}{" + url + "}"
    styled = colored.removesuffix("\n").split("\n")
    breaks = page_breaks(source, lines)
    selected, body = [], []
    first = 1
    for i, (line, marked) in enumerate(zip(lines, styled, strict=True), 1):
        blank = not line.strip()
        next_fifth = 5 * (i // 5 + 1)
        before_blank_fifth = (next_fifth <= len(lines) and not lines[i].strip()
                              and not lines[next_fifth - 1].strip())
        if (i == 1 or i == len(lines) or not lines[i-2].strip()
                or (not blank and (i % 5 == 0 or before_blank_fifth))):
            selected.append(r"\ShowLine{" + str(i) + "}")
        if i == first:
            body.extend((r"\BeginBlock", rf"\begin{{Verbatim}}[firstnumber={i}]"))
        # Fallback math glyphs can be wider than a monospaced cell.
        if not blank and len(line.expandtabs()) <= 90:
            marked = r"\SourceRow{" + marked + "}"
        body.append(marked)
        if i in breaks or i == len(lines):
            written = [n for n in range(first, i + 1) if lines[n-1].strip()]
            first_text, last_text = (written[0], written[-1]) if written else (0, 0)
            body.extend((r"\end{Verbatim}",
                         rf"\EndBlock{{{first}}}{{{i}}}{{{first_text}}}{{{last_text}}}"))
            first = i + 1
    return "\n".join((PREAMBLE,
                      r"\newcommand{\ListingPath}{" + escape(filename) + "}",
                      r"\newcommand{\ListingRevision}{" + revision_stamp(revision) + "}",
                      r"\newcommand{\ListingOrigin}{" + origin_link + "}",
                      FORMAT.get_style_defs(), *selected, r"\begin{document}",
                      r"\VerbatimPygments{\PYG}{\PYG}", *body, r"\end{document}", ""))


def write_source_pdf(path, directory):
    if path.suffix not in {".lkt", ".nkt"}:
        raise ValueError("expected a .lkt or .nkt source")
    source = path.read_text(encoding="utf-8-sig")
    manuscript = path.resolve()
    prefix = git(manuscript.parent, "rev-parse", "--show-prefix") or ""
    document = listing_tex(source, prefix + manuscript.name, manuscript_revision(manuscript))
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
        # An indivisible group taller than A4 needs taller paper at the same type size.
        if excess := re.findall(r"^LKT extra sp: (\d+)", log, re.M):
            log = build(max(map(int, excess)) + 65536)
        if problem := re.search(r"^(?:LKT extra sp:|Overfull \\[hv]box).*", log, re.M):
            raise ValueError(f"{path.name}: {problem[0]}")
        os.replace(tex.with_suffix(".pdf"), destination)
    return destination
