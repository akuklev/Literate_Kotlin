"""Weave the main exposition and modules, then join their unmodified source listings."""
from pathlib import Path
import shutil

from literate_kotlin.document import parts
from literate_kotlin.paper import weave
from literate_kotlin.render import compile_pdf
from literate_kotlin.source_pdf import write_source_pdf

here = Path(__file__).resolve().parent
root = here.parent
main = root / "OneDimSchroedinger.lkt"
modules = ["Potential", "Interactions", "Steps", "Numerov", "Propagation", "InteractionSpectrum", "InteractionWaves", "SpecialFunctions", "Waves", "Coulomb", "Continuation", "Experiment", "Pictures", "Packets", "CoherentSpectrum", "CoulombCoherent", "Continuum", "MixerSpectrum", "StationaryMix", "PhaseSpace", "PlanckCells", "WignerWindow", "AnimationLimits"]
sources = [main, *(root / "modules" / (name + ".lkt") for name in modules)]
out = here / "build" / "paper"
out.mkdir(parents=True, exist_ok=True)

chapters = [main.read_text(encoding="utf-8")]
for path in sources[1:]:
    header, body = path.read_text(encoding="utf-8").split("\n", 1)
    title = header.split("`")[1]
    chapters.append("\n%clearpage\n\n# " + title + "\n" + body)
weave(parts("\n".join(chapters)), out / "OneDimSchroedinger.tex", root, manuscript=main)

listings = [write_source_pdf(path, out) for path in sources]
book = out / "listing.tex"
book.write_text("\n".join([
    r"\documentclass{article}", r"\usepackage{pdfpages}", r"\begin{document}",
    *(r"\includepdf[pages=-,fitpaper=true]{" + f.name + "}" for f in listings),
    r"\end{document}", "",
]), encoding="utf-8")
compile_pdf(book, out)
shutil.copyfile(out / "OneDimSchroedinger.pdf", main.with_suffix(".pdf"))
shutil.copyfile(book.with_suffix(".pdf"), main.with_suffix(".listing.pdf"))
