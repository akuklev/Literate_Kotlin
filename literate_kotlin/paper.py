"""Weave a manuscript with its own LuaLaTeX preamble or format."""
import hashlib
import json
from pathlib import Path
from textwrap import indent
from urllib.parse import unquote, urlsplit
from urllib.request import urlopen

from .revision import Revision, manuscript_revision
from .render import FORMAT, compile_pdf, highlighted, latex, markdown, run_command, title_metadata


def paper_metadata(yaml, work):
    # Pandoc defaults read metadata as literal YAML. Markdown interpretation would
    # turn a URL or filename containing _name_ into a different address.
    defaults = work / "paper-metadata.yaml"
    defaults.write_text("metadata:\n" + indent(yaml, "  "), encoding="utf-8")
    template = work / "metadata.template"
    template.write_text("$meta-json$", encoding="utf-8")
    fields = json.loads(run_command(["pandoc", "-f", "markdown", "-t", "plain", "--wrap=none",
                                     "--defaults", str(defaults), "--template", str(template)], work, input=""))
    for key in ("title", "lualatex"):
        if key == "lualatex" and key not in fields:
            continue
        if not isinstance(fields.get(key), str) or not fields[key].strip():
            raise ValueError(f"the paper header needs a {key} field")
    for key in ("source", "date"):
        if key in fields and not isinstance(fields[key], str):
            raise ValueError(f"{key} must be a scalar in the paper header")
    return fields


def preamble(location, source_dir, work):
    url = urlsplit(location)
    remote = url.scheme in {"http", "https"}
    if url.scheme and not remote and "://" in location:
        raise ValueError("lualatex expects a filesystem path or an HTTP(S) URL")
    path = Path(unquote(url.path)) if remote else (source_dir / Path(location).expanduser()).resolve()
    suffix = path.suffix.lower()
    if suffix not in {".tex", ".fmt"}:
        raise ValueError("lualatex expects a .tex preamble or a .fmt format")
    if remote:
        with urlopen(location, timeout=30) as response:
            data = response.read()
    else:
        data = path.read_bytes()
    if suffix == ".tex":
        return data.decode("utf-8-sig"), None, None if remote else path.parent
    # The sibling format travels with the .tex. Its name is safe for latexmk's engine command.
    fmt = work / ("lkt-" + hashlib.sha256(data).hexdigest()[:20] + ".fmt")
    fmt.write_bytes(data)
    return f"%&{fmt.stem}\n" + r"\csname endofdump\endcsname", fmt, None


_SYMBOLS = str.maketrans({"\\": r"\textbackslash{}", "{": r"\{", "}": r"\}",
                          "~": r"\textasciitilde{}", "^": r"\textasciicircum{}",
                          **{c: "\\" + c for c in "%$&#_"}})


def escape(s):
    return s.translate(_SYMBOLS)


def author_lines(authors):
    printed, metadata = [], []
    for item in authors:
        if not isinstance(item, dict) or len(item) != 1:
            raise ValueError("each author must be a name with its contact fields")
        name, info = next(iter(item.items()))
        info = info or {}
        if not isinstance(info, dict):
            raise ValueError(f"expected author fields for {name}")
        orcid, email = info.get("orcid", ""), info.get("email", "")
        affiliations = info.get("affiliation", [])
        if isinstance(affiliations, str):
            affiliations = [affiliations]
        if not (isinstance(affiliations, list) and all(isinstance(s, str) for s in affiliations)
                and isinstance(orcid, str) and isinstance(email, str)):
            raise ValueError(f"invalid contact fields for {name}")
        byline = escape(name)
        if orcid:
            byline += r"\,\orcidlink{" + escape(orcid) + "}"
        note = list(map(escape, affiliations))
        if email:
            note.append(r"\href{mailto:" + escape(email) + "}{" + escape(email) + "}")
        if note:
            byline += r"\thanks{" + ". ".join(note) + "}"
        printed.append(byline)
        contacts = [name, "https://orcid.org/" + orcid if orcid else "", email, *affiliations]
        metadata.append(escape(" · ".join(filter(None, contacts))))
    return r" \and ".join(printed), r"\textLF{}".join(metadata)


def revision_stamp(revision):
    stamp = revision.date
    if stamp:
        short = revision.commit[:7] or r"\hphantom{0000000}"
        if revision.commit and revision.url:
            short = r"\href{" + escape(revision.url) + "}{" + short + "}"
        stamp += r"\texttt{\space " + short + "}"
    return stamp


def title_layout(revision):
    return r"""\providecommand{\LiterateTitleHeader}{}
\newsavebox{\LiterateRevisionBox}
\makeatletter
\providecommand{\LiterateTitleLine}[1]{%
  \sbox{\LiterateRevisionBox}{\normalfont\footnotesize\@date}%
  \noindent\parbox[t]{\dimexpr\linewidth-\wd\LiterateRevisionBox-1em\relax}{\raggedright\LARGE #1\par}%
  \hfill\usebox{\LiterateRevisionBox}\par\smallskip}
\providecommand{\LiterateMakeTitle}{%
  \begingroup\raggedright\setlength{\parskip}{0pt}%
  \let\thanks\footnote\renewcommand{\thefootnote}{\fnsymbol{footnote}}%
  \def\and{\unskip\hspace{1.2em}\ignorespaces}%
  \LiterateTitleHeader
  \LiterateTitleLine{\@title}
  {\large\@author\par}
  \endgroup\setcounter{footnote}{0}\medskip}
\makeatother
\let\maketitle\LiterateMakeTitle
\DeclareDocumentEnvironment{abstract}{}{\small\begin{quote}}{\end{quote}}
""" + r"\AtBeginDocument{\date{" + revision_stamp(revision) + "}}\n"


def title_page(fields, package, revision, *, keyword="package"):
    authors = fields.get("author", [])
    if not isinstance(authors, list):
        raise ValueError("author must be a list of name records")
    byline, metadata = author_lines(authors)
    title = escape(fields["title"])
    source = fields.get("source", "")
    # \urldef preserves percent escapes, query strings and fragments in the title footnote.
    url = source.replace("{", "%7B").replace("}", "%7D")
    package_code = highlighted(keyword + " " + package, "literate-kotlin")
    before = r"""\RequirePackage{xcolor,fvextra,hyperref,xurl}
\providecommand{\orcidlink}[1]{\href{https://orcid.org/#1}{\textsuperscript{iD}}}
\providecommand{\LiterateTitleRow}[2]{\noindent\makebox[\linewidth][l]{#1\hfill#2}\par\smallskip}
\providecommand{\LiterateTitleLine}[1]{{\LARGE #1\par}\smallskip}
\makeatletter
\newcommand{\LiterateRightDate}{\makebox[\linewidth][r]{\@date}}
\makeatother
\newsavebox{\LiteratePackageBox}
"""
    footnote = ""
    if url:
        before += r"\urldef\LiterateSource\url{" + url + "}\n"
        # The title uses footnote symbols. Index zero is unmarked and consumes no author number.
        footnote = r"\footnotetext[0]{\LiterateSource}"
    before += (r"\newcommand{\LiterateTitleHeader}{\LiterateTitleRow{\usebox{\LiteratePackageBox}}"
               r"{\usebox{\LiterateRevisionBox}}" + footnote + "}\n" + title_layout(revision) +
               r"\title{" + title + "}\n" + r"\author{" + byline + "}\n" +
               r"\AtBeginDocument{\hypersetup{pdftitle={" + title + "},pdfauthor={" + metadata + "}}}\n")
    # Both cells use the preamble's Verbatim environment, including its typeface, size and baseline.
    def code_box(name, width, body):
        return (r"\begin{lrbox}{\Literate" + name + r"Box}\begin{minipage}[t]{" + width + r"\linewidth}" +
                "\n" + r"\VerbatimPygments{\PYG}{\PYG}\fvset{breaklines,breakanywhere,breakautoindent=false,breaksymbolleft={}}" +
                "\n" + body + r"\end{minipage}\end{lrbox}" + "\n")

    date_code = r"""\begin{Verbatim}[commandchars=\\\{\}]
\LiterateRightDate{}
\end{Verbatim}
"""
    opening = (r"\begin{document}" + "\n" + code_box("Package", ".62", package_code) +
               code_box("Revision", ".36", date_code) + r"\maketitle")
    return before, opening


def weave(entries, tex, source_dir, *, manuscript=None):
    tex, source_dir = tex.resolve(), source_dir.resolve()
    source = manuscript or source_dir / (tex.stem + ".lkt")
    revision = manuscript_revision(source) if source.is_file() else Revision("")
    fmt = directory = None
    if len(entries) > 1 and entries[1][0].kind == "header":
        fields = paper_metadata(title_metadata(entries[1][0].text, source), tex.parent)
        keyword, package = entries[0][0].text.strip().removeprefix("@").split(maxsplit=1)
        before, opening = title_page(fields, package, revision, keyword=keyword)
        body = markdown(entries[2:], typeset=True, source_dir=source_dir)
        if "lualatex" in fields:
            layout, fmt, directory = preamble(fields["lualatex"], source_dir, tex.parent)
            body = latex(body, tex.parent, source_dir, standalone=False)
            text = "\n".join((layout, before, FORMAT.get_style_defs(), opening, body, r"\end{document}", ""))
        else:
            # Keep Pandoc's body-dependent packages and put the module's title after its preamble.
            layout, body = latex(body, tex.parent, source_dir).split(r"\begin{document}", 1)
            text = "\n".join((layout, before, opening, body))
    else:
        text = latex(markdown(entries, typeset=True, source_dir=source_dir, manuscript=source), tex.parent, source_dir,
                     title_header=title_layout(revision))
    tex.write_text(text, encoding="utf-8")
    compile_pdf(tex, source_dir, fmt=fmt, preamble_dir=directory)
    return fmt
