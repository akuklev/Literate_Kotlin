"""Generate the Markdown edition and a standalone, highlighted LaTeX edition."""

import os
import json
import re
import subprocess
import unicodedata
from pathlib import Path
from textwrap import dedent

from pygments import highlight
from pygments.styles.default import DefaultStyle
from pygments.token import Keyword, String
from pygments.formatters import LatexFormatter

from .document import align_header, code_fences, fenced
from .overlays import Overlay, Sources, overlays
from .lexers import LEXERS, LiterateKotlinLexer, lexer_for, scan

class LiterateKotlinStyle(DefaultStyle):
    styles = {**DefaultStyle.styles, String.Other: "italic " + DefaultStyle.styles[String]}


LITERATE_SPACING = r"""
\makeatletter
\providecommand{\LiterateCodeSpacing}{%
  \edef\LiterateCodeStrut{\vrule width0pt
    height\the\dimexpr\baselineskip*7/10\relax
    depth\the\dimexpr\baselineskip*3/10\relax}%
  \let\LiterateOriginalFormatLine\FancyVerbFormatLine
  \def\FancyVerbFormatLine##1{\LiterateCodeStrut\LiterateOriginalFormatLine{##1}}%
  \let\LiterateOriginalProcessLine\FV@ListProcessLine
  \def\FV@ListProcessLine##1{%
    \if\relax\detokenize{##1}\relax
      \hbox{\setbox0=\hbox{\LiterateOriginalProcessLine{##1}}%
        \ht0=\LiterateCodeParagraphSkip\relax\dp0=0pt\box0}%
    \else\LiterateOriginalProcessLine{##1}\fi
    \baselineskip=0pt\lineskip=0pt}%
}
\makeatother
"""


class ListingFormatter(LatexFormatter):
    def get_style_defs(self, arg=""):
        return super().get_style_defs(arg) + LITERATE_SPACING


FORMAT = ListingFormatter(commandprefix="PYG", style=LiterateKotlinStyle)
def highlighted(code, language):
    lexer = lexer_for(language)
    rendered = highlight(code, lexer, FORMAT)
    if isinstance(lexer, LiterateKotlinLexer):
        rendered = re.sub(r"(?m)^(?:[ \t]|\\PYG\{\+?w\}\{[ \t]*\})+$", "", rendered)
    if isinstance(lexer, LiterateKotlinLexer) and re.search(r"\n\n", rendered):
        # Preserve the source rows and the single Verbatim environment. Empty
        # rows use the surrounding paragraph skip; ordinary/wrapped rows keep
        # their code baseline. Numbered literal source PDFs have their own formatter.
        rendered = rendered.replace(r"\begin{Verbatim}[",
                                    r"\begin{Verbatim}[formatcom*=\LiterateCodeSpacing,", 1)
        rendered = (r"\begingroup\edef\LiterateCodeParagraphSkip{\the\dimexpr\parskip\relax}" +
                    "\n" + rendered + r"\endgroup" + "\n")
    return rendered


def filename_title(manuscript):
    """Split a manuscript stem at word boundaries, keeping acronyms such as HTTP together."""
    stem = unicodedata.normalize("NFC", Path(manuscript).stem)
    words = []
    for word in re.findall(r"[^\s_.-]+", stem):
        start = 0
        for i in range(1, len(word)):
            previous = word[i - 1]
            if word[i].isupper() and (previous.islower() or previous.isdigit() or
                                      (previous.isupper() and word[i + 1:i + 2].islower())):
                words.append(word[start:i])
                start = i
        words.append(word[start:])
    return " ".join(w[:1].title() + w[1:] for w in words) or stem


def title_metadata(yaml, manuscript):
    key = re.search(r"""(?m)^(?:title|"title"|'title')[ \t]*:(?=[ \t\n]|$)(.*)$""", yaml)
    if key:
        value = key[1].strip()
        block = re.fullmatch(r"[|>][+\-\d]*(?:[ \t]+#.*)?", value)
        if not value or value.startswith("#") or block:
            # A YAML scalar may start on the next indented line.
            rows = yaml[key.end():].splitlines()
            following = next((s for s in rows if s.strip() and (block or not s.lstrip().startswith("#"))), "")
            if following.startswith((" ", "\t")):
                return yaml
        elif not re.fullmatch(r"""(?:"[ \t]*"|'[ \t]*'|null|Null|NULL|~)(?:[ \t]+#.*)?""", value):
            return yaml
    title = "title: " + json.dumps(filename_title(manuscript), ensure_ascii=False)
    if key:
        return yaml[:key.start()] + title + yaml[key.end():]
    return title + "\n" + yaml


def titled_markdown(text, manuscript):
    # Respect Pandoc titles in manuscripts that start directly with Markdown.
    front = re.match(r"\A(?:[ \t]*\n)*---[ \t]*\n(.*?)(?:^---|^\.\.\.)[ \t]*(?:\n|$)", text, re.M | re.S)
    if front:
        first = next((s for s in front[1].splitlines() if s.strip() and not s.lstrip().startswith("#")), "")
        if not first or re.match(r"""(?:[\w.-]+|"[^"]+"|'[^']+')[ \t]*:""", first):
            return text[:front.start(1)] + title_metadata(front[1], manuscript) + text[front.end(1):]
        # A separate default block leaves a flow-style YAML map intact. Pandoc gives the later map priority.
    percent = re.match(r"\A%(?:[ \t]+([^\n]*))?(?=\n|$)", text)
    if percent:
        if (percent[1] or "").strip():
            return text
        return "% " + filename_title(manuscript) + text[percent.end():]
    return "---\n" + title_metadata("", manuscript) + "---\n\n" + text


def markdown(parts, *, typeset=False, source_dir=".", sources=None, manuscript=None):
    chunks = []
    structured = len(parts) > 1 and parts[1][0].kind == "header"
    if structured:
        keyword, name = parts[0][0].text.strip().removeprefix("@").split(maxsplit=1)
        metadata = parts[1][0].text
        if manuscript is not None:
            metadata = title_metadata(metadata, manuscript)
        chunks.append("---\n" + keyword + ": " + json.dumps(name, ensure_ascii=False) + "\n" +
                      metadata.rstrip() + "\n---\n\n")
        parts = parts[2:]
    sources = Sources(source_dir) if sources is None else sources
    previous = None
    for block, _ in parts:
        if block.kind == "prose":
            for piece in overlays(block.text):
                if not isinstance(piece, Overlay):
                    chunks.append(sources.expand(piece) if "%source" in piece else piece)
                    if piece.strip():
                        previous = None
                    continue
                target = sources.expand(piece.body)
                if typeset:
                    panel = (f"\n%begin{{collapsedOverlay}}{{{piece.language}}}\n\n" + target +
                             "\n%end{collapsedOverlay}\n\n")
                    if previous is None:
                        chunks.append(panel)
                    else:
                        index, code = previous
                        match = re.search(r"\b(package|module|import|example(?:\s+module)?|def|fun|data|class|val)\s+([\w.]+)", code)
                        title = ("Imports" if match and match[1] == "import" else
                                 match[2] if match else "Kotlin")
                        listing = chunks[index]
                        # Prepare the layer before a page break can separate its control from its code.
                        chunks[index] = (f"\n%begin{{overlaySource}}{{{title}}}\n" + listing +
                                         "\n%end{overlaySource}\n" + panel +
                                         f"%begin{{overlayListing}}{{{piece.language}}}\n" + listing +
                                         "\n%end{overlayListing}\n\n")
                else:
                    label = "Wasm" if piece.language.lower() == "wat" else piece.language.upper()
                    chunks.extend(("\n<details>\n<summary>" + label + " 🔍</summary>\n\n",
                                   target, "\n</details>\n\n"))
                previous = None
        else:
            code = block.text
            if typeset and block.kind == "code":
                code = "".join(t.value.removeprefix("@") if t.kind in Keyword else t.value
                               for t in scan(code, True))
                code = align_header(block.text, code)
            previous = (len(chunks), code) if block.kind == "code" else None
            chunks.append("\n" + fenced(code, "literate-kotlin") + "\n")
    text = "".join(chunks)
    return titled_markdown(text, manuscript) if manuscript is not None and not structured else text


def raw_tex(tex):
    longest = max((len(m[0]) for m in re.finditer("~+", tex)), default=0)
    fence = "~" * max(3, longest + 1)
    return "\n" + fence + "{=latex}\n" + tex.rstrip("\n") + "\n" + fence + "\n\n"


def hybrid(text, envs):
    lines = text.splitlines(keepends=True)
    out = []
    i = 0
    while i < len(lines):
        line = lines[i]
        i += 1
        if m := re.fullmatch(r":::([A-Za-z]\w*)(\[[^\]]*\])?(?:[ \t]+(.*?))?\s*", line):
            name = m[1]
            env = name.lower()
            envs.append(env)
            arg = m[2] or ""
            caption = m[3]
            begin = r"\begin{" + env + "}" + arg
            if caption and env in {"figure", "table"}:
                begin += (r"\caption{" if name[0].isupper() else r"\caption*{") + caption + "}"
            elif caption:
                begin += "[" + caption + "]"
            out.append(raw_tex(begin))
        elif line.strip() == ":::" and envs:
            out.append(raw_tex(r"\end{" + envs.pop() + "}"))
        elif m := re.fullmatch(r"%([A-Za-z]+\*?)([^\n]*)\n?", line):
            cmd, args = m.groups()
            start = i
            while i < len(lines) and lines[i].startswith((" ", "\t")):
                i += 1
            if i > start:
                out.append(raw_tex(r"\begin{" + cmd + "}" + args + "\n" +
                                   dedent("".join(lines[start:i])) + r"\end{" + cmd + "}"))
            else:
                out.append(raw_tex("\\" + cmd + args))
        else:
            # Keep code spans and escaped percent signs literal.
            out.append(re.sub(r"(`+)(.*?)\1|(?<![\\\w])%([A-Za-z]+)",
                              lambda m: m[0] if m[1] else "\\" + m[3], line))
    return "".join(out)


def run_command(args, cwd, **kwargs):
    try:
        result = subprocess.run(args, cwd=cwd, capture_output=True, text=True, **kwargs)
    except FileNotFoundError as e:
        raise ValueError(f"building the document requires {args[0]} on PATH") from e
    if result.returncode:
        detail = (result.stderr + "\n" + result.stdout).strip().splitlines()[-30:]
        raise ValueError(f"{args[0]} exited {result.returncode}\n" + "\n".join(detail))
    return result.stdout


def latex(md, work, source_dir, *, standalone=True, title_header=""):
    chunks = []
    envs = []
    for language, body, _ in code_fences(md):
        chunks.append(hybrid(body, envs) if language is None else raw_tex(highlighted(body, language)))
    if envs:
        raise ValueError("unclosed Markdown environment " + envs[-1])
    command = ["pandoc", "-f", "markdown+raw_tex+raw_attribute", "-t", "latex"]
    if not standalone:
        return run_command(command, source_dir, input="".join(chunks))
    header = work / "listing-header.tex"
    header.write_text(r"\usepackage{xcolor,fancyvrb,caption,tikz}" + "\n" + title_header + "\n" + FORMAT.get_style_defs() +
                      "\n" + r"""\directlua{luaotfload.add_fallback("litktmath", {"Latin Modern Math:mode=base;", "DejaVu Sans:mode=base;"})}
\IfFontExistsTF{DejaVu Sans Mono}{\setmonofont{DejaVu Sans Mono}[RawFeature={fallback=litktmath}]}{}""",
                      encoding="utf-8")
    return run_command(command + ["--standalone", "--include-in-header", str(header)], source_dir,
                       input="".join(chunks))


def tex_environment(cache):
    env = dict(os.environ)
    if "TEXMFCACHE" not in env:
        paths = run_command(["kpsewhich", "-var-value=TEXMFCACHE"], cache.parent).strip()
        cache.mkdir(exist_ok=True)
        env["TEXMFCACHE"] = str(cache.resolve()) + os.pathsep + paths
        env.setdefault("TEXMFVAR", str(cache.resolve()))
    return env


def compile_pdf(tex, source_dir, *, fmt=None, preamble_dir=None):
    env = tex_environment(tex.parent / "tex-cache")
    search = [str(source_dir.resolve())]
    if preamble_dir is not None:
        search.append(str(preamble_dir))
    env["TEXINPUTS"] = os.pathsep.join([*search, env.get("TEXINPUTS", "")])
    options = ["latexmk", "-lualatex"]
    if fmt:
        env["TEXFORMATS"] = str(tex.parent.resolve()) + os.pathsep + env.get("TEXFORMATS", "")
        options.append(f"-lualatex=lualatex --fmt={fmt.stem} %O %S")
    run_command(options + ["-halt-on-error", "-interaction=nonstopmode", tex.name],
                tex.parent, env=env)
    log = tex.with_suffix(".log").read_text(errors="replace")
    if missing := re.search(r"^Missing character:.*", log, re.M):
        raise ValueError(f"{tex.name}: {missing[0]}")
