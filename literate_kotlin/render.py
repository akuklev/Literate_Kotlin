"""Generate the Markdown edition and a standalone, highlighted LaTeX edition."""

import os
import re
import subprocess
from pathlib import Path
from textwrap import dedent

from pygments import highlight
from pygments.formatters import LatexFormatter
from pygments.lexers import get_lexer_by_name
from pygments.lexers.special import TextLexer
from pygments.util import ClassNotFound

from .document import FENCE, fenced
from .lexers import ExtendedKotlinLexer, KotlinDocumentLexer, LiterateKotlinLexer

FORMAT = LatexFormatter(commandprefix="PYG", style="default")
LEXERS = {name: cls for cls in (ExtendedKotlinLexer, LiterateKotlinLexer, KotlinDocumentLexer)
          for name in cls.aliases}


def highlighted(code, language):
    if language in LEXERS:
        lexer = LEXERS[language]()
    else:
        try:
            lexer = get_lexer_by_name(language)
        except ClassNotFound:
            lexer = TextLexer()
    return highlight(code, lexer, FORMAT)


def markdown(parts):
    chunks = []
    for block, _ in parts:
        if block.kind == "prose":
            chunks.append(block.text)
        else:
            chunks.append("\n" + fenced(block.text, "literate-kotlin") + "\n")
    return "".join(chunks)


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


def latex(md, work, source_dir):
    chunks = []
    envs = []
    for language, body, _ in code_fences(md):
        chunks.append(hybrid(body, envs) if language is None else raw_tex(highlighted(body, language)))
    if envs:
        raise ValueError("unclosed Markdown environment " + envs[-1])
    header = work / "listing-header.tex"
    header.write_text(r"\usepackage{xcolor,fancyvrb,caption,tikz}" + "\n" + FORMAT.get_style_defs() +
                      "\n" + r"""\directlua{luaotfload.add_fallback("litktmath", {"Latin Modern Math:mode=base;", "DejaVu Sans:mode=base;"})}
\IfFontExistsTF{DejaVu Sans Mono}{\setmonofont{DejaVu Sans Mono}[RawFeature={fallback=litktmath}]}{}""",
                      encoding="utf-8")
    return run_command(["pandoc", "-f", "markdown+raw_tex+raw_attribute", "-t", "latex",
                        "--standalone", "--include-in-header", str(header)], source_dir,
                       input="".join(chunks))


def tex_environment(cache):
    env = dict(os.environ)
    if "TEXMFCACHE" not in env:
        paths = run_command(["kpsewhich", "-var-value=TEXMFCACHE"], cache.parent).strip()
        cache.mkdir(exist_ok=True)
        env["TEXMFCACHE"] = str(cache.resolve()) + os.pathsep + paths
        env.setdefault("TEXMFVAR", str(cache.resolve()))
    return env


def compile_pdf(tex, source_dir):
    env = tex_environment(tex.parent / "tex-cache")
    env["TEXINPUTS"] = str(source_dir.resolve()) + os.pathsep + env.get("TEXINPUTS", "")
    run_command(["latexmk", "-lualatex", "-halt-on-error", "-interaction=nonstopmode", tex.name],
                tex.parent, env=env)
    log = tex.with_suffix(".log").read_text(errors="replace")
    if missing := re.search(r"^Missing character:.*", log, re.M):
        raise ValueError(f"{tex.name}: {missing[0]}")
