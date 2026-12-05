"""Compile the manuscript's TikZ pens into SVG presentation attributes."""
import json
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory
from xml.etree import ElementTree as ET

out = Path(__file__).resolve().parent / "build"
with TemporaryDirectory(dir=out) as directory:
    work = Path(directory)
    (work / "pens.tex").write_text(sys.stdin.read(), encoding="utf-8")
    for args in (["latex", "-interaction=nonstopmode", "-halt-on-error", "pens.tex"],
                 ["dvisvgm", "--no-fonts", "-o", "pens.svg", "pens.dvi"]):
        result = subprocess.run(args, cwd=work, stdout=subprocess.PIPE,
                                stderr=subprocess.STDOUT, text=True)
        if result.returncode:
            raise SystemExit(result.stdout)
    tree = ET.parse(work / "pens.svg")

pens = {}
attributes = {"fill", "stroke", "stroke-width", "stroke-linecap", "stroke-linejoin",
              "stroke-dasharray", "stroke-opacity"}

def visit(node, inherited, name=None):
    style = {**inherited, **{k: v for k, v in node.attrib.items() if k in attributes}}
    name = node.get("data-pen", name)
    if name and node.tag.endswith("}path"):
        pens[name] = style
    for child in node:
        visit(child, style, name)

visit(tree.getroot(), {})
if not pens or any("stroke" not in pen for pen in pens.values()):
    raise SystemExit("Missing TikZ pen in dvisvgm output")
(out / "pens.json").write_text(json.dumps(pens), encoding="utf-8")
