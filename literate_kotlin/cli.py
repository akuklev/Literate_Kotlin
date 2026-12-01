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
from .immutable import RUNTIME, expand_defaults, runtime_source
from .integers import BIG, INTEGER, big_literal
from .naturals import file_record_types
from .document import SourceError, directive_body, parts, run_cell
from .render import markdown
from .paper import weave
from .records import collect_overrides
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


def notebook(entries, *, jvm_records=False, project=None):
    cells = []
    conventions = Context(jvm_records=jvm_records)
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
        if project and cell["cell_type"] == "code":
            cell["source"] = project(cell["source"])
        digest = hashlib.sha256(cell["source"].encode()).hexdigest()[:12]
        cell["id"] = f"{idx}-{digest}"
        cell["source"] = cell["source"].splitlines(keepends=True)
    return {"nbformat": 4, "nbformat_minor": 5, "cells": cells,
            "metadata": {"kernelspec": {"name": "kotlin", "display_name": "Kotlin",
                                        "language": "kotlin"},
                         "language_info": {"name": "kotlin", "file_extension": ".kt"}}}


def convert(path, output, extract_only=False, *, jvm_records=False):
    if path.suffix not in {".lkt", ".nkt"}:
        raise ValueError("expected a .lkt or .nkt file")
    entries = parts(path.read_text(encoding="utf-8-sig"), paper=path.suffix == ".lkt")
    output.mkdir(parents=True, exist_ok=True)
    needs_runtime = False

    def project(source):
        nonlocal needs_runtime
        if jvm_records:
            source, used = expand_defaults(source)
            needs_runtime |= used
        return source

    with TemporaryDirectory(dir=output, prefix=".litkt-") as temp:
        work = Path(temp).resolve()
        base = path.stem
        if path.suffix == ".nkt":
            targets = [work / (base + ".ipynb")]
            targets[0].write_text(json.dumps(notebook(entries, jvm_records=jvm_records, project=project), ensure_ascii=False, indent=1) + "\n",
                                  encoding="utf-8")
        else:
            conventions = Context(jvm_records=jvm_records, naturals=file_record_types(entries))
            program = entries
            if jvm_records:
                program, conventions.record_overrides = collect_overrides(entries)
            code = []
            for block, implementation in program:
                if block.kind == "code":
                    fragment = implementation if implementation is not None else lower(
                        block.text, block.line, conventions)
                    if fragment:
                        code.append(fragment)
            if conventions.record_overrides:
                owner, methods = next(iter(conventions.record_overrides.items()))
                raise SourceError(methods[0][0], f"unknown value record {owner} for qualified override")
            kt, md, tex, pdf = (work / (base + suffix) for suffix in (".kt", ".md", ".tex", ".pdf"))
            kt.write_text(project("\n\n".join(code) + ("\n" if code else "")), encoding="utf-8")
            paper = markdown(entries, source_dir=path.parent, manuscript=path)
            md.write_text(paper, encoding="utf-8")
            targets = [kt, md]
            if not extract_only:
                fmt = weave(entries, tex, path.parent, manuscript=path)
                targets += [tex, pdf]
                if fmt:
                    targets.append(fmt)
        if needs_runtime:
            runtime = work / "runtime" / RUNTIME
            runtime.parent.mkdir()
            runtime.write_text(runtime_source(), encoding="utf-8")
            targets.append(runtime)
        destinations = [output / file.relative_to(work) for file in targets]
        for file, dest in zip(targets, destinations):
            dest.parent.mkdir(parents=True, exist_ok=True)
            os.replace(file, dest)
        return destinations


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path, nargs="+")
    parser.add_argument("-o", "--output-dir", type=Path, help="default: beside each source")
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--extract-only", action="store_true",
                      help="write .kt and .md without invoking Pandoc and LuaLaTeX")
    mode.add_argument("--source-pdf", action="store_true",
                      help="print the highlighted manuscript with sparse source line numbers")
    parser.add_argument("--jvm-records", action="store_true", help="project value types and collection defaults to stock Kotlin")
    args = parser.parse_args(argv)
    if args.source_pdf and args.jvm_records:
        parser.error("--jvm-records selects a Kotlin projection and cannot accompany --source-pdf")
    destinations = set()
    for path in args.source:
        out = args.output_dir or path.parent
        key = (out.resolve(), path.name)
        if key in destinations:
            parser.error(f"duplicate output for {path.name} in {out}")
        destinations.add(key)
    for path in args.source:
        try:
            output = args.output_dir or path.parent
            if args.source_pdf:
                from .source_pdf import write_source_pdf
                print(write_source_pdf(path, output))
                continue
            for file in convert(path, output, args.extract_only, jvm_records=args.jvm_records):
                print(file)
        except SourceError as e:
            parser.exit(1, f"{path}:{e.line}: {e}\n")
        except (OSError, ValueError) as e:
            parser.exit(1, f"{path}: {e}\n")
    return 0


if __name__ == "__main__":
    sys.exit(main())
