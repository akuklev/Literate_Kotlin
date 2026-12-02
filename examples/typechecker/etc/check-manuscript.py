"""Verify the typechecker's published Kotlin, production-line count and WAT coverage."""
import argparse
from pathlib import Path

from literate_kotlin.cli import convert
from literate_kotlin.document import parts
from literate_kotlin.overlays import Sources
from literate_kotlin.paper import weave
from literate_kotlin.render import markdown

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("manuscript", type=Path)
parser.add_argument("output", type=Path)
parser.add_argument("--paper", action="store_true", help="keep the LaTeX build log for the paper checks")
args = parser.parse_args()
manuscript, out = args.manuscript.resolve(), args.output.resolve()
text = manuscript.read_text(encoding="utf-8")
for number, line in enumerate(text.splitlines(), 1):
    if len(line.expandtabs()) > 90:
        raise SystemExit(f"{manuscript.name}:{number}: source line exceeds 90 columns")

convert(manuscript, out, extract_only=True)
kotlin = (out / "typechecker.kt").read_bytes()
if kotlin != (manuscript.parent / "etc/typechecker.kt").read_bytes():
    raise SystemExit("Published typechecker.kt differs from the shared extractor's output")
code, tests, _ = kotlin.decode().partition("\ninternal class TypecheckerTest")
imports = {"import kotlin.test.*", "import okio.ByteString.Companion.encodeUtf8"}
count = sum(bool(line.strip()) and line not in imports for line in code.splitlines())
abstract = text.split(":::Abstract\n", 1)[1].split("\n:::", 1)[0]
if not tests or f"in {count} non-empty lines of Kotlin" not in " ".join(abstract.split()):
    raise SystemExit(f"Check the abstract's production-line count ({count})")

entries = parts(text)
sources = Sources(manuscript.parent)
markdown(entries, sources=sources)
wat = sources.complete("wat")
if wat != (manuscript.parent / "typechecker.wat").read_bytes():
    raise SystemExit("The WAT listings differ from typechecker.wat")
(out / "typechecker.wat").write_bytes(wat)
if args.paper:
    weave(entries, out / "typechecker.tex", manuscript.parent, manuscript=manuscript)
print(f"Verified the published Kotlin ({count} production lines) and complete WAT listings.")
