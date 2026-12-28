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
modules = ["Potential", "Interactions", "Steps", "Numerov", "Propagation", "InteractionSpectrum", "InteractionWaves", "SpecialFunctions", "Waves", "Coulomb", "Continuation", "Experiment", "Pictures", "Packets", "CoherentSpectrum", "CoulombCoherent", "Continuum", "MixerSpectrum", "SpectrumDrawing", "SpectrumCurves", "StationaryMix", "StationaryComponents", "PhaseSpace", "PlanckCells", "WignerWindow", "AnimationLimits"]
modules.insert(modules.index("Numerov"), "WoodsSaxon")
modules.insert(modules.index("Propagation"), "Oscillators")
modules += ["RadialOrbitals", "OrbitalClouds", "CentralScattering", "ImpactParameter", "OrbitalPackets"]
sources = [main, *(root / "modules" / (name + ".lkt") for name in modules)]
out = here / "build" / "paper"
out.mkdir(parents=True, exist_ok=True)

chapters = [main.read_text(encoding="utf-8")]
for path in sources[1:]:
    header, body = path.read_text(encoding="utf-8").split("\n", 1)
    title = header.split("`")[1]
    # Links between sibling modules become relative to the combined manuscript.
    for sibling in sources[1:]:
        target = sibling.relative_to(root).as_posix()
        body = body.replace(f"]({sibling.name})", f"]({target})")
    chapters.append("\n%clearpage\n\n# " + title + "\n" + body)

# The title's two cells have local wrapping settings. Enable wrapping
# for the illustrated body after the module declaration and metadata.
entries = parts("\n".join(chapters))
entries[2:2] = parts(
    r"%VerbatimPygments{\PYG}{\PYG}" "\n"
    r"%fvset{fontsize=\small,breaklines,breakanywhere,breakindent=1em,breaksymbolleft={}}" "\n\n"
)
weave(entries, out / "OneDimSchroedinger.tex", root, manuscript=main)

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
