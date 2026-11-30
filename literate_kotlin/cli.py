"""Extract stock Kotlin or a Jupyter notebook and compile the document edition."""

import argparse
import hashlib
import json
import os
from pathlib import Path
import sys
from tempfile import TemporaryDirectory
from textwrap import indent

from pygments.token import Comment, Whitespace

from .lexers import scan
from .integers import BIG, INTEGER, big_literal
from .document import SourceError, directive_body, parts, run_cell
from .render import compile_pdf, latex, markdown
from .tangle import Context, lower


def checked_result(code, expected):
    """Wrap the final expression, keeping earlier notebook declarations in scope."""
    depth = 0
    at_start = True
    last = 0
    previous = ""
    for t in scan(code, False):
        if t.kind in Whitespace or t.kind in Comment:
            if "\n" in t.value and not depth:
                at_start = True
            continue
        if (at_start and not depth and t.value not in {".", "?.", "else", "catch", "finally", "}"} and
                previous not in {"+", "-", "*", "/", "=", "&&", "||", "?:", ",", "->"}):
            last = t.pos
        at_start = False
        depth += (t.value in {"(", "[", "{"}) - (t.value in {")", "]", "}"})
        if t.value == ";" and not depth:
            at_start = True
        previous = t.value
    prefix, tail = code[:last], code[last:]
    digits = expected.lstrip("+-")
    if INTEGER.fullmatch(digits):
        number = ("-" if expected.startswith("-") else "") + big_literal(digits)
        comparison = ("    val expected: Any? = when (actual as Any?) {\n"
                      f"        is {BIG} -> {number}\n        else -> {expected}\n    }}\n"
                      "    check(actual == expected)")
    else:
        comparison = "    check(actual == (" + expected + "))"
    return (prefix + "run {\n" + indent(tail, "    ") + "\n}.also { actual ->\n" +
            comparison + ' { "Unexpected result: $actual" }\n}')


def notebook(entries):
    cells = []
    conventions = Context()
    last_run = None
    for b, implementation in entries:
        if b.kind == "prose":
            if not b.text.strip():
                continue
            cells.append({"cell_type": "markdown", "metadata": {}, "source": b.text.strip("\n")})
            last_run = None
            continue
        if b.kind == "expect":
            if last_run is None:
                raise SourceError(b.line, "@expect must follow an @run cell")
            head, body = directive_body(b)
            expected = "\n".join(p for p in (head, body) if p)
            if not expected:
                raise SourceError(b.line, "empty @expect")
            expr = lower(expected, b.line if head else b.line+1, conventions)
            last_run["metadata"]["literate_kotlin"]["expect"] = expected
            last_run["source"] = checked_result(last_run["source"], expr)
            last_run = None
            continue
        if b.kind == "run":
            body, meta, line = run_cell(b)
        else:
            body, meta, line = b.text, {}, b.line
        code = implementation if implementation is not None else lower(body, line, conventions)
        if not code.strip():
            continue
        metadata = {"literate_kotlin": meta} if b.kind == "run" else {}
        if "collapsed" in meta:
            metadata["collapsed"] = meta["collapsed"]
        if "name" in meta:
            metadata["name"] = meta["name"]
        cell = {"cell_type": "code", "metadata": metadata, "source": code,
                "outputs": [], "execution_count": None}
        # Adjacent Kotlin annotations belong in the same compilation unit as their declaration.
        if b.kind == "code" and cells and cells[-1].get("_annotation"):
            cells[-1].pop("_annotation")
            cell["source"] = cells.pop()["source"] + "\n" + code
        if b.kind == "code" and all(s.lstrip().startswith("@") for s in code.splitlines()):
            cell["_annotation"] = True
        cells.append(cell)
        last_run = cell if b.kind == "run" else None
    for idx, cell in enumerate(cells):
        cell.pop("_annotation", None)
        digest = hashlib.sha256(cell["source"].encode()).hexdigest()[:12]
        cell["id"] = f"{idx}-{digest}"
        cell["source"] = cell["source"].splitlines(keepends=True)
    return {"nbformat": 4, "nbformat_minor": 5, "cells": cells,
            "metadata": {"kernelspec": {"name": "kotlin", "display_name": "Kotlin",
                                        "language": "kotlin"},
                         "language_info": {"name": "kotlin", "file_extension": ".kt"}}}


def convert(path, output, extract_only=False):
    if path.suffix not in {".lkt", ".nkt"}:
        raise ValueError("expected a .lkt or .nkt file")
    entries = parts(path.read_text(encoding="utf-8-sig"))
    output.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(dir=output, prefix=".litkt-") as temp:
        work = Path(temp).resolve()
        base = path.stem
        if path.suffix == ".nkt":
            targets = [work / (base + ".ipynb")]
            targets[0].write_text(json.dumps(notebook(entries), ensure_ascii=False, indent=1) + "\n",
                                  encoding="utf-8")
        else:
            conventions = Context()
            code = []
            for block, implementation in entries:
                if block.kind == "code":
                    fragment = implementation if implementation is not None else lower(
                        block.text, block.line, conventions)
                    if fragment:
                        code.append(fragment)
            kt, md, tex, pdf = (work / (base + suffix) for suffix in (".kt", ".md", ".tex", ".pdf"))
            kt.write_text("\n\n".join(code) + ("\n" if code else ""), encoding="utf-8")
            paper = markdown(entries)
            md.write_text(paper, encoding="utf-8")
            targets = [kt, md]
            if not extract_only:
                tex.write_text(latex(paper, work, path.parent), encoding="utf-8")
                compile_pdf(tex, path.parent)
                targets += [tex, pdf]
        for file in targets:
            os.replace(file, output / file.name)
        return [output / file.name for file in targets]


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path, nargs="+")
    parser.add_argument("-o", "--output-dir", type=Path, help="default: beside each source")
    parser.add_argument("--extract-only", action="store_true",
                        help="write .kt and .md without invoking Pandoc and LuaLaTeX")
    args = parser.parse_args(argv)
    destinations = set()
    for path in args.source:
        out = args.output_dir or path.parent
        key = (out.resolve(), path.name)
        if key in destinations:
            parser.error(f"duplicate output for {path.name} in {out}")
        destinations.add(key)
    for path in args.source:
        try:
            for file in convert(path, args.output_dir or path.parent, args.extract_only):
                print(file)
        except SourceError as e:
            parser.exit(1, f"{path}:{e.line}: {e}\n")
        except (OSError, ValueError) as e:
            parser.exit(1, f"{path}: {e}\n")
    return 0


if __name__ == "__main__":
    sys.exit(main())
