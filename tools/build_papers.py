#!/usr/bin/env python3
"""Build the selected Markdown manuscripts from the checked-out sources."""
import argparse
from concurrent.futures import ThreadPoolExecutor
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import tempfile

from paper_inlines import beamer_spans, definitions
from literate_kotlin.render import FORMAT, code_fences, highlighted, tex_environment

ROOT = Path(__file__).resolve().parents[1]
PAPERS = ROOT / "papers"
CATALOG = json.loads((PAPERS / "catalog.json").read_text())


def stage_fonts(work):
    if directory := os.getenv("JETBRAINS_MONO_DIR"):
        fonts = Path(directory)
    else:
        fonts = Path.home() / "Applications/IntelliJ IDEA.app/Contents/jbr/Contents/Home/lib/fonts"
    if fonts.is_dir():
        for style in ("Regular", "Bold", "Italic", "BoldItalic"):
            shutil.copyfile(fonts / f"JetBrainsMono-{style}.ttf", work / f"JetBrainsMono-{style}.ttf")


def build(name, run_dir, env):
    spec = CATALOG[name]
    env = dict(env)
    env.setdefault("SOURCE_DATE_EPOCH", str(spec["source_date_epoch"]))
    env.setdefault("FORCE_SOURCE_DATE", "1")
    env["TZ"] = "UTC"
    work = run_dir / name
    shutil.copytree(PAPERS / "tex", work)
    stage_fonts(work)
    source = PAPERS / spec.get("source", name + ".tex")
    manuscript = source.read_text(encoding="utf-8")
    if "edition_title" in spec:
        manuscript, changed = re.subn(r"^title: .*", "title: " + spec["edition_title"],
                                      manuscript, count=1, flags=re.M)
        if changed != 1:
            raise ValueError(f"{name}: could not locate the manuscript title in {source}")
    edition = spec.get("format", "article")
    for path in ("paper-fonts.tex", "listings.tex", "preamble.tex", "syntax-preamble.tex",
                 "paper-inline.lua", "inline-code.tex"):
        shutil.copy(PAPERS / path, work)
    if edition == "article":
        layout = ["\\newcommand{\\" + macro + "}{" + spec[key] + "}" for key, macro in
                  (("title_skip", "PaperTitleSkip"), ("author_skip", "PaperAuthorSkip"),
                   ("date_skip", "PaperDateSkip"))]
        if name in {"objects", "distributed"}:
            style = r"\Large " if name == "distributed" else ""
            layout.append(r"\newcommand{\PaperSubtitle}[1]{" + style + "#1}")
        (work / "layout.tex").write_text("\n".join(layout) + "\n")
    if edition == "beamer":
        for path in (PAPERS / "slides").glob("*.sty"):
            shutil.copy(path, work)
    (work / "colors.tex").write_text(FORMAT.get_style_defs())
    staged, listings = [], []
    dialects = set()
    for language, body, original in code_fences(manuscript):
        if language is None:
            staged.append(beamer_spans(original) if edition == "beamer" else original)
            continue
        dialects.add(language)
        n = len(listings) + 1
        listing = f"listing-{n}.tex"
        listings.append(n)
        (work / listing).write_text(r"\typeout{Paper listing " + str(n) + ": " + language +
                                    "}\n" + highlighted(body, language), encoding="utf-8")
        # Beamer replays a frame for each overlay. Each replay must read the
        # same listing, irrespective of how many earlier overlays were drawn.
        staged.append("%input{" + listing + "}\n" if edition == "beamer" else original)
    job = name + ".tex"
    (work / job).write_text("".join(staged), encoding="utf-8")
    def typeset(command, log_name):
        path = work / log_name
        with path.open("w") as log:
            result = subprocess.run(command, cwd=work, stdout=log, stderr=subprocess.STDOUT, env=env)
        if result.returncode:
            tail = path.read_text(errors="replace").splitlines()[-30:]
            raise ValueError(f"{name}: {command[0]} exited {result.returncode} in {work}\n" + "\n".join(tail))

    options = ["-halt-on-error", "-interaction=nonstopmode", job]
    typeset(["lualatex", "-draftmode", *options], "collect.log")
    usage = work / "inline-used.txt"
    collected = set(usage.read_text().splitlines())
    language = ("text" if edition == "sketch" else
                "literate-kotlin" if "literate-kotlin" in dialects else "extended-kotlin")
    (work / "inline-defs.tex").write_text("\n".join(definitions(collected, language)) + "\n")
    typeset(["latexmk", "-g", "-lualatex", *options], "build.log")
    rendered_inline = usage.read_text().splitlines()
    if set(rendered_inline) != collected:
        raise ValueError(f"{name}: the rendered inline examples differ from the collection pass")
    log = (work / (name + ".log")).read_text(errors="replace")
    if missing := re.search(r"^Missing character:.*", log, re.M):
        raise ValueError(f"{name}: {missing[0]} in {work}")
    used = re.findall(r"^Paper listing (\d+):", log, re.M)
    rendered = sorted(set(map(int, used))) if edition == "beamer" else list(map(int, used))
    if rendered != listings:
        raise ValueError(f"{name}: expected {len(listings)} highlighted fences, rendered {used}")
    shutil.copyfile(work / (name + ".pdf"), run_dir / ("kotlin_" + name + ".pdf"))
    print(f"{name}: {len(listings)} listings, {len(collected)} distinct inline examples", flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("papers", nargs="*", metavar="PAPER")
    parser.add_argument("-o", "--output", type=Path, default=ROOT / "build/papers")
    parser.add_argument("-j", "--jobs", type=int, default=2)
    args = parser.parse_args()
    names = list(dict.fromkeys(args.papers or CATALOG))
    if unknown := set(names) - CATALOG.keys():
        parser.error("unknown manuscripts: " + ", ".join(sorted(unknown)))
    args.output.mkdir(parents=True, exist_ok=True)
    run_dir = Path(tempfile.mkdtemp(prefix="paper-build-", dir=args.output)).resolve()
    print(f"Build directory: {run_dir}", flush=True)
    try:
        env = tex_environment(args.output / ".tex-cache")
        with ThreadPoolExecutor(max_workers=args.jobs) as pool:
            list(pool.map(lambda name: build(name, run_dir, env), names))
    except (OSError, ValueError) as e:
        parser.exit(1, str(e) + "\n")
    for name in names:
        pdf = "kotlin_" + name + ".pdf"
        os.replace(run_dir / pdf, args.output / pdf)


if __name__ == "__main__":
    main()
