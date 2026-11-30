#!/usr/bin/env python3
"""Compare fresh PDF editions with the checksum-pinned publications."""

import argparse
import hashlib
import json
from pathlib import Path
import re
import sys
import unicodedata
import urllib.request

import pymupdf
from PIL import Image, ImageChops

ROOT = Path(__file__).resolve().parents[1]
SITE = "https://raw.githubusercontent.com/akuklev/akuklev.github.io/422c526c922a782791bcc68f5716493a6a5215de/kotlin/"


def digest(data):
    return hashlib.sha256(data).hexdigest()


def normalized_word_characters(page):
    text = unicodedata.normalize("NFKC", page.get_text(sort=True))
    return "".join(re.findall(r"\w+", text))


def compare(original, edition, dpi, diff_dir=None):
    reference = original.read_bytes()
    built = edition.read_bytes()
    with pymupdf.open(stream=reference, filetype="pdf") as a, pymupdf.open(stream=built, filetype="pdf") as b:
        pages = []
        for index in range(min(len(a), len(b))):
            ref = a[index].get_pixmap(dpi=dpi, alpha=False)
            new = b[index].get_pixmap(dpi=dpi, alpha=False)
            same_size = (ref.width, ref.height) == (new.width, new.height)
            equal = same_size and ref.samples == new.samples
            changed_pixels = None
            if same_size:
                size = (ref.width, ref.height)
                images = [Image.frombytes("RGB", size, pix.samples) for pix in (ref, new)]
                difference = ImageChops.difference(*images)
                red, green, blue = difference.split()
                mask = ImageChops.lighter(ImageChops.lighter(red, green), blue)
                changed_pixels = ref.width * ref.height - mask.histogram()[0]
                if diff_dir and changed_pixels:
                    diff_dir.mkdir(parents=True, exist_ok=True)
                    mask.point(lambda x: 0 if x else 255).save(
                        diff_dir / f"{edition.stem}-p{index+1}.png")
            pages.append({"page": index+1, "changed_pixels": changed_pixels,
                          "total_pixels": ref.width * ref.height, "same_dimensions": same_size, "same_pixels": equal,
                          "same_extracted_text": a[index].get_text() == b[index].get_text(),
                          "same_normalized_word_characters":
                              normalized_word_characters(a[index]) == normalized_word_characters(b[index])})
        return {"reference_sha256": digest(reference), "built_sha256": digest(built),
                "identical_bytes": reference == built, "reference_pages": len(a), "built_pages": len(b),
                "identical_rendering": len(a) == len(b) and all(p["same_pixels"] for p in pages),
                "dpi": dpi, "pages": pages}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--reference-dir", type=Path, default=ROOT / "papers/published")
    parser.add_argument("--built-dir", type=Path, default=ROOT / "build/papers")
    parser.add_argument("--output", type=Path)
    parser.add_argument("--diff-dir", type=Path, help="write a mask of different pixels per page")
    parser.add_argument("--collection", choices=("all", "indexed", "historical"), default="all",
                        help="compare all available references, the linked papers, or older site editions")
    parser.add_argument("--dpi", type=int, default=144)
    parser.add_argument("--fetch", action="store_true", help="download missing pinned reference PDFs")
    parser.add_argument("--require", choices=("bytes", "pixels", "report"), default="bytes")
    args = parser.parse_args()
    reports = {}
    for name, spec in json.loads((ROOT / "papers/catalog.json").read_text()).items():
        if "reference" not in spec:
            continue
        if args.collection != "all" and spec.get("collection", "indexed") != args.collection:
            continue
        original = args.reference_dir / spec["reference"]
        if not original.exists() and args.fetch:
            original.parent.mkdir(parents=True, exist_ok=True)
            with urllib.request.urlopen(SITE + original.name, timeout=60) as response:
                data = response.read()
            if digest(data) != spec["sha256"]:
                parser.exit(2, f"checksum mismatch for downloaded {original.name}\n")
            original.write_bytes(data)
        if not original.is_file() or digest(original.read_bytes()) != spec["sha256"]:
            parser.exit(2, f"missing or incorrect reference {original}; use --fetch to download\n")
        result = compare(original, args.built_dir / ("kotlin_" + name + ".pdf"), args.dpi, args.diff_dir)
        reports[name] = result
        print(f"{name:15} pages {result['reference_pages']}/{result['built_pages']}  "
              f"identical bytes {result['identical_bytes']}  identical pixels {result['identical_rendering']}")
    if args.output:
        args.output.parent.mkdir(parents=True, exist_ok=True)
        args.output.write_text(json.dumps(reports, indent=2) + "\n")
    key = {"bytes": "identical_bytes", "pixels": "identical_rendering"}.get(args.require)
    return int(key is not None and not all(row[key] for row in reports.values()))


if __name__ == "__main__":
    sys.exit(main())
