# Kotlin manuscripts

The eight papers linked from the Kotlin overview have editable UTF-8 sources and compiled PDFs in this directory. Each article starts with the Markdown document class and author metadata. The body uses Markdown headings, lists, links and footnotes. Kotlin examples are plain fenced source, highlighted by the two lexers in this repository. [Published overview](https://akuklev.github.io/kotlin/) · [Lexer and extractor guide](../TOOLS.md)

| Paper | Source | PDF |
| --- | --- | --- |
| Data, constant expressions, pure functions | [purity.tex](purity.tex) | [PDF](pdf/kotlin_purity.pdf) |
| Objects, lifecycles, and structured concurrency | [objects.tex](objects.tex) | [PDF](pdf/kotlin_objects.pdf) |
| Startup and dependency injection | [startup.tex](startup.tex) | [PDF](pdf/kotlin_startup.pdf) |
| On type providers for Kotlin | [meta.tex](meta.tex) | [PDF](pdf/kotlin_meta.pdf) |
| First-class query functions for Kotlin | [verse.tex](verse.tex) | [PDF](pdf/kotlin_verse.pdf) |
| Type classes for Kotlin | [typeclasses.tex](typeclasses.tex) | [PDF](pdf/kotlin_typeclasses.pdf) |
| Literate Kotlin | [literate.tex](literate.tex) | [PDF](pdf/kotlin_literate.pdf) |
| Academic Kotlin | [academic.tex](academic.tex) | [PDF](pdf/kotlin_academic.pdf) |

Abstracts use `:::Abstract` … `:::`. Empty rows within Literate Kotlin code
blocks use the paragraph spacing of the surrounding prose.

## Liquid Kotlin

The new specification-driven development paper has its own subproject and uses
the same build pipeline. Build it with
`python tools/build_papers.py liquid`.
[LaTeX–Markdown source](../liquid-kotlin/LiquidKotlin.LaTeX.md) ·
[PDF](pdf/kotlin_liquid.pdf) ·
[Subproject](../liquid-kotlin/README.md)

## Additional Overleaf projects

| Project | Source | PDF |
| --- | --- | --- |
| Type families draft | [families.tex](families.tex) | [PDF](pdf/kotlin_families.pdf) |
| Indexed types draft | [indexed.tex](indexed.tex) | [PDF](pdf/kotlin_indexed.pdf) |
| Distributed Kotlin | [distributed.tex](distributed.tex) | [PDF](pdf/kotlin_distributed.pdf) |
| Declarative Kotlin | [declarative.tex](declarative.tex) | [PDF](pdf/kotlin_declarative.pdf) |
| Type-level lifecycle safety | [lifecycle-safety.tex](lifecycle-safety.tex) | [PDF](pdf/kotlin_lifecycle-safety.pdf) |
| Resources, lifecycles, and structured concurrency, slides | [lifecycles.tex](lifecycles.tex) | [PDF](pdf/kotlin_lifecycles.pdf) |
| Syntax for the Working Mathematician | [common-syntax.tex](common-syntax.tex) | [PDF](pdf/kotlin_common-syntax.pdf) |

The 16 Overleaf downloads contain 15 distinct projects. The two objects archives have identical file contents. The online objects paper belongs to the confinement project, while the objects archive contains *Type-level lifecycle safety*. The overview lists type families as TBD and its PDF link returns 404. The families and indexed drafts retain the titles in their exports. The slides use the original Beamer theme and overlays. Examples in the Common Syntax sketch illustrate its own language and use plain-text fences. [Archive filenames and SHA-256 checksums](catalog.json)

## Earlier editions on the publication site

The publication directory also holds five PDFs outside the current overview. The published distributed paper matches its Overleaf source. The earlier declarative edition uses the same manuscript body with an earlier title recorded in the catalog. The remaining three have related sections in the supplied archives. Their first Markdown editions transcribed the published pages, including code, headings and footnotes. [Original PDF files](published/) · [Initial comparison for the five earlier editions](verification/historical.json)

| Earlier edition | Editable source | Rebuilt PDF |
| --- | --- | --- |
| Structured resource management | [confinement.tex](confinement.tex) | [PDF](pdf/kotlin_confinement.pdf) |
| Dependency Injection | [deps.tex](deps.tex) | [PDF](pdf/kotlin_deps.pdf) |
| Resources, lifecycles, and structured concurrency | [objects-nominal.tex](objects-nominal.tex) | [PDF](pdf/kotlin_objects-nominal.pdf) |
| Declarative Kotlin, Embedded solvers and Verse calculus | [declarative.tex](declarative.tex) · [edition title](catalog.json) | [PDF](pdf/kotlin_declarative-2025.pdf) |
| Distributed Kotlin | [distributed.tex](distributed.tex) | [PDF](pdf/kotlin_distributed.pdf) |

## Inline code

Write inline Kotlin between backticks. A paper uses the same dialect for its inline spans and Kotlin listings, including spans in footnotes, table cells and slides. Longer backtick delimiters allow an example to contain a backtick. The Common Syntax sketch defaults to its own plain notation. To mark a Kotlin example there, append `{.extended-kotlin}` or `{.literate-kotlin}` immediately after the closing delimiter. Use `{.text}` for literals in another language, such as a TeX command. Native Beamer frames also support Kotlin in `\texttt{…}`.

## Build from the repository root

Install Python 3.10 or later, a full TeX Live distribution with LuaLaTeX and latexmk, and the JetBrains Mono and DejaVu fonts. On Linux the font packages are `fonts-jetbrains-mono` and `fonts-dejavu-core`. On macOS the builder can use the fonts bundled with IntelliJ IDEA in `~/Applications`. To select specific TTFs, set `JETBRAINS_MONO_DIR` to the directory containing `JetBrainsMono-Regular.ttf` and its bold, italic and bold-italic companions.

```sh
python3 -m venv .venv
. .venv/bin/activate
python -m pip install .
python tools/build_papers.py
python tools/build_papers.py academic literate -j 2 -o build/selected
```

The default output is `build/papers/kotlin_*.pdf`. Each invocation prints the directory containing the LuaLaTeX inputs, Pygments output and each paper’s `build.log`. The build checks every fence, records the inline examples executed by TeX, verifies that the final pass renders the same examples, and checks for missing glyphs. The TeX runtime comes from PTS-rk at revision `2990dd5527a4f6fad99f72a3fceb97a96f1209bd` and includes MLTT-S’s smart-hybrid Markdown support. [Runtime history and license](tex/markdown/PROVENANCE.md) · [GitHub Actions build](../.github/workflows/papers.yml)

The delivered PDFs use LuaHBTeX 1.24.0 (TeX Live 2026), latexmk 4.88 and Pygments 2.21.0. The manuscripts use a fixed UTC creation time per edition and omit the optional path-dependent PDF trailer identifier. The additional Overleaf drafts use their export timestamp. Font and TeX package versions can affect the output on other machines. The workflow repeats the build and compares the results in its TeX Live container. To compare a build against the delivered edition, run the following from the repository root. [SHA-256 manifest](verification/SHA256SUMS)

```sh
(cd build/papers && shasum -a 256 -c ../../papers/verification/SHA256SUMS)
```

## Verify the publications

```sh
python -m pip install 'pymupdf>=1.24' pillow
python tools/compare_pdfs.py --built-dir papers/pdf --output build/published.json
python tools/compare_pdfs.py --built-dir papers/pdf --require pixels --diff-dir build/pixel-diffs
```

The first command-line comparison requires exact PDF bytes. The second requires identical page rasters at 144 dpi and writes a mask for every differing page. `--require report` writes measurements without an equality gate. Use `--collection indexed` for the eight linked papers or `--collection historical` for the other five. All 13 originals are available offline in `published/`. The option pair `--fetch --reference-dir build/references` retrieves independent copies from the pinned revision. Each reference is SHA-256 verified. The independent word-character check reads each page in geometric order, applies Unicode NFKC and compares the resulting sequence of letters, digits and underscores. It ignores spacing and punctuation and preserves case. [Original publication snapshot](https://github.com/akuklev/akuklev.github.io/tree/422c526c922a782791bcc68f5716493a6a5215de/kotlin)

The current editions include 28 spelling and punctuation corrections. Wording changes are listed for author approval. Their Kotlin listings and inline examples use the repository’s Pygments lexers. The original PDFs use LuaTeX 1.18.0 and combine manual highlighting with an older Kotlin lexer. The Academic source follows the published revision where it differs from the later Overleaf export, including the printed spelling `::unaryMinu`. [Pending wording suggestions](WORDING_SUGGESTIONS.md) · [Applied corrections](verification/MINOR_CORRECTIONS.md) · [Proofreading record](verification/prose-review.md) · [Current page measurements](verification/current.json)

The current comparison includes all 13 pairs, with the complete wording, line, glyph, font, spacing and pixel measurements. The side-by-side sheets show the published page, revised page and difference mask. [Per-paper differences](verification/current-differences/README.md) · [Page sheets](verification/current-differences/page-comparison.pdf)

The first Markdown edition, including its source and PDF inputs, has a separate frozen comparison. It documents the original conversion before proofreading and inline highlighting. Reproduce it with `python tools/audit_pdfs.py --edition first`. [First-edition differences](verification/differences/README.md)
