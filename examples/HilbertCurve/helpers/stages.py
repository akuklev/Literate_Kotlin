"""Compile TikZ's :stage timelines and bind them to their SVG paths."""

import json
from pathlib import Path
import shutil
import subprocess
import sys
from tempfile import TemporaryDirectory
from xml.etree import ElementTree as ET

HERE = Path(__file__).resolve().parent
SVG = "{http://www.w3.org/2000/svg}"
XLINK = "{http://www.w3.org/1999/xlink}href"
ET.register_namespace("", SVG[1:-1])


def compile_stages(orders):
    with TemporaryDirectory(dir=HERE / "build") as directory:
        work = Path(directory)
        shutil.copyfile(HERE / "stages.tex", work / "stages.tex")
        (work / "orders.tex").write_text("".join(
            rf"\orderstage{{{order}}}{{{order + 1}}}" + "\n" for order in orders))
        subprocess.run(["latex", "-interaction=nonstopmode", "-halt-on-error", "stages.tex"],
                       cwd=work, check=True, stdout=subprocess.PIPE, stderr=subprocess.STDOUT)
        subprocess.run(["dvisvgm", "--bbox=papersize", "-o", "stages.svg", "stages.dvi"],
                       cwd=work, check=True, stdout=subprocess.PIPE, stderr=subprocess.STDOUT)
        root = ET.parse(work / "stages.svg").getroot()

    # Each PGF animation targets a group by ID. Nest it in that group in the
    # component's SVG, where SMIL's implicit target is the parent. This also
    # avoids sharing fragment identifiers across instances on the same page.
    animations = {a.get(XLINK, a.get("href")): a for a in root.iter(SVG + "animate")}
    stages = []
    for group in root.iter(SVG + "g"):
        marker = group.find(SVG + "g[@data-order]")
        if marker is None:
            continue
        order = marker.attrib.pop("data-order")
        path, = marker.iter(SVG + "path")
        del path.attrib["d"]  # Filled by the manuscript's picture in unit-square coordinates.
        path.set("data-order", order)
        animation = animations["#" + group.attrib.pop("id")]
        if animation.get("attributeName") != "visibility":
            raise ValueError("Expected a TikZ visibility animation")
        animation.attrib.pop(XLINK, None)
        animation.attrib.pop("href", None)
        group.insert(0, animation)
        stages.append({"order": int(order), "graphic": ET.tostring(group, encoding="unicode")})
    if [stage["order"] for stage in stages] != orders:
        raise ValueError("The SVG stages do not match the Kotlin order range")
    return stages


if __name__ == "__main__":
    try:
        stages = compile_stages(list(map(int, sys.argv[1:])))
    except subprocess.CalledProcessError as error:
        sys.exit(error.stdout.decode(errors="replace")[-4000:])
    (HERE / "build/stages.json").write_text(json.dumps(stages, indent=2) + "\n")
