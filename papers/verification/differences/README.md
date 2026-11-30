# Differences between the published and rebuilt Kotlin PDFs

This is the audit of the first Markdown edition. Its sources and PDFs are archived here so that page, line and glyph references remain reproducible. [Archived inputs](baseline/) · [Current papers and PDFs](../../README.md)

The 13 pairs contain 43 pages and 214 fenced examples. Page counts and dimensions agree throughout. At 144 dpi, 42 pages differ. Distributed Kotlin page 4 matches every RGB pixel. Across all pages, 1,255,952 of 86,242,692 pixels differ (1.456%). [View all 43 pages side by side with their difference masks](page-comparison.pdf)

## Wording and code

The running prose has the same words throughout. A word-boundary and case-sensitive comparison isolated one difference in the word-character stream, the two digits in an inline mathematical identifier. The following printed changes account for the differences beyond wrapping, spacing and styling.

- **Academic Kotlin, page 3.** The published declaration reads `structure Module<R : Rig, this M> : AbMonoid<M>(::plus) { … }`. The rebuilt declaration ends at `(::plus)`. The published proof name “Pythagoras’ Theorem” gains two printed backticks and an ASCII apostrophe. The middle multiplication dot changes its mapped character from U+22C5 to U+00B7. The digits in `△A₁B'A₂` change from lowered mathematical digits to Unicode subscript characters. Five Logix circle signs change typeface and their PDF character mapping becomes U+25EF. The original circles are visible even though copying their glyphs produces U+0A37. [Exact lines and symbols](academic.md#page-3)
- **Structured resource management, page 4.** The published inline expression reads `(w as? Writer.Open)^?.close()`. The rebuilt expression reads `(w as? Writer.Open)?.close()`. The caret is visible in the original. [Page 4 comparison](confinement.md#page-4)
- **Footnotes.** 17 superscript callouts move from after punctuation to before it, ten across a period and seven across a comma. All the marker numbers and punctuation characters survive. In the purity paper the original sequence `functions..²` becomes `functions.².`. The page, line, marker number and surrounding text for each move appear below.

| Paper | Page · line | Marker | Published | Rebuilt |
| --- | --- | --- | --- | --- |
| [Data, constant expressions, pure functions](purity.md#page-1) | 1 · L20 | 2 | <code>… self-contained functions..²</code> | <code>… self-contained functions.².</code> |
| [Objects, lifecycles, and structured concurrency](objects.md#page-2) | 2 · L12 | 1 | <code>Elsewhere,¹</code> | <code>Elsewhere¹,</code> |
| [Objects, lifecycles, and structured concurrency](objects.md#page-2) | 2 · L42 | 2 | <code>… to ensure they do not escape.²</code> | <code>… to ensure they do not escape².</code> |
| [Objects, lifecycles, and structured concurrency](objects.md#page-6) | 6 · L21 | 3 | <code>continue@Mode, break@Mode,³</code> | <code>continue@Mode, break@Mode³,</code> |
| [Objects, lifecycles, and structured concurrency](objects.md#page-8) | 8 · L37 | 5 | <code>… framework akin to the P Language.⁵</code> | <code>… framework akin to the P Language⁵.</code> |
| [Objects, lifecycles, and structured concurrency](objects.md#page-8) | 8 · L39 | 6 | <code>… verifiable contract programming,⁶</code> | <code>… verifiable contract programming⁶,</code> |
| [On type providers for Kotlin](meta.md#page-2) | 2 · L13 | 1 | <code>… and group-by/having clauses.¹</code> | <code>… and group-by/having clauses¹.</code> |
| [First-class query functions for Kotlin](verse.md#page-1) | 1 · L5 | 1 | <code>… recently developed Verse calculus,¹</code> | <code>… recently developed Verse calculus¹,</code> |
| [First-class query functions for Kotlin](verse.md#page-1) | 1 · L24 | 3 | <code>… queries must be side-effect-free.³</code> | <code>… queries must be side-effect-free³.</code> |
| [First-class query functions for Kotlin](verse.md#page-1) | 1 · L37 | 4 | <code>… alternative to brute-forcing.⁴</code> | <code>… alternative to brute-forcing⁴.</code> |
| [Literate Kotlin](literate.md#page-4) | 4 · L16 | 1 | <code>… snippets, similar to the Kotlin Tour.¹</code> | <code>… snippets, similar to the Kotlin Tour¹.</code> |
| [Academic Kotlin](academic.md#page-2) | 2 · L39 | 2 | <code>… existence of a unique solution,²</code> | <code>… existence of a unique solution²,</code> |
| [Academic Kotlin](academic.md#page-3) | 3 · L2 | 3 | <code>… typeclasses we introduce elsewhere.³</code> | <code>… typeclasses we introduce elsewhere³.</code> |
| [Declarative Kotlin, Embedded solvers and Verse calculus](declarative-2025.md#page-1) | 1 · L24 | 1 | <code>… existence of a unique solution,¹</code> | <code>… existence of a unique solution¹,</code> |
| [Declarative Kotlin, Embedded solvers and Verse calculus](declarative-2025.md#page-1) | 1 · L43 | 3 | <code>… queries must be side-effect-free.³</code> | <code>… queries must be side-effect-free³.</code> |
| [Declarative Kotlin, Embedded solvers and Verse calculus](declarative-2025.md#page-2) | 2 · L9 | 5 | <code>Verse calculus,⁵</code> | <code>Verse calculus⁵,</code> |
| [Declarative Kotlin, Embedded solvers and Verse calculus](declarative-2025.md#page-2) | 2 · L31 | 7 | <code>… establishing the equivalence.⁷</code> | <code>… establishing the equivalence⁷.</code> |

## Indentation, highlighting and spacing

- **Indentation.** All 821 nonblank listing lines begin at exactly the same measured x coordinate in both editions. This includes 811 lines of Kotlin and 10 lines of plain-text display examples. The distance between successive nonblank baselines inside each listing also agrees to within 0.05 pt. Each rebuilt listing was checked against its manuscript. On Academic page 3 the thin space followed by a space after `◯OR` occupies two display columns. Leading indentation, alignment inside a line, and vertical placement have separate measurements.
- **Internal spaces.** In the five Dependency Injection lines, six Structured resource management lines and fourteen Resources, lifecycles, and structured concurrency lines that differ, each rebuild loses exactly one interior space. Of those 25 losses, 24 follow `//` and one is in the column gap after `*/`. Academic page 1 has eight spaces following `::unaryMinu` in the original and nine in the rebuild. Both editions print `::unaryMinu`. All 31 listing lines with changed characters or column spacing are printed in full in their paper reports. [Dependency Injection](deps.md) · [Structured resource management](confinement.md) · [Resources, lifecycles, and structured concurrency](objects-nominal.md) · [Academic Kotlin](academic.md)
- **Font and token color.** Every original embeds JetBrains Mono 2.242 and every rebuild embeds 2.304. Across aligned characters there are 387 contiguous listing passages with a font-face or RGB change. For example, Academic `plus` after `def` changes from black `#000000` to blue `#0000FF`. Its recognized comments use italic teal `#3D7A7A`. The expression identifier `file` in the objects examples changes from regular black to bold green `#008000`. Startup has no face-name or color changes at all. All of its 23,838 changed pixels fall in the glyph regions of listings, inline code or the author link. [Academic Kotlin](academic.md) · [Objects](objects.md) · [Startup](startup.md)
- **Inline code.** In Literate Kotlin, two inline `set` occurrences, `def` and `fun` lose their bold green highlighting. Seven black inline pipeline triangles change from DejaVu Sans Mono to JetBrains Mono. In the older declarative paper, one `def` and one pipeline triangle undergo those same changes. In the nominal objects paper, `zero` changes from monospaced to roman, and `using var` and `C#` lose boldface. Two additional passages that were plain roman URLs become blue monospaced hyperlinks. Each paper report also lists the inline regions whose pixels change while the face-name and color agree. [Literate](literate.md) · [Older declarative edition](declarative-2025.md) · [Nominal objects](objects-nominal.md)
- **Wrapping.** Three pages redistribute words across line breaks. They are Objects page 3, Type providers page 2 and Nominal objects page 7. The reports print the affected physical lines side by side. [Objects](objects.md#page-3) · [Type providers](meta.md#page-2) · [Nominal objects](objects-nominal.md#page-7)
- **Vertical spacing.** Distributed page 1 retains the title position and moves the subtitle, byline and opening paragraph up 3.985 pt. The title-to-subtitle distance shrinks from 21.918 to 17.933 pt. This page has the largest pixel difference, 8.046%. Nominal objects page 1 increases the two successive bullet baseline gaps from 11.955 pt to 17.932 and 17.933 pt. Its first example moves down about 11.955 pt. The footnote on Structured resource management page 4 moves down 10.945 pt, and its horizontal rule moves down 10.944 pt. [Distributed](distributed.md#page-1) · [Nominal objects](objects-nominal.md#page-1) · [Structured resource management](confinement.md#page-4)

## Complete differences by paper

Eleven vector paths move on eight pages. Seven paths are footnote rules. The other four make up the ORCID iD graphics on two title pages. All embedded image records agree. Twenty-one pages have changes to hyperlink rectangles or destinations. The tables give both rectangles and the recorded destination coordinates.

Each report includes the page and physical line of the difference, exact source-line links for changed listings, old and new foreground colors, positions in PDF points, changes to link targets and the source and output font inventories.

| Edition | Pages | Listing lines | Changed starts | Changed listing text or internal columns | Listing style runs | Other style runs | Moved markers | Changed pixels |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| [Data, constant expressions, pure functions](purity.md) | 1 | 7 | 0 | 0 | 2 | 0 | 1 | 0.406% |
| [Objects, lifecycles, and structured concurrency](objects.md) | 8 | 207 | 0 | 0 | 48 | 0 | 5 | 1.251% |
| [Startup and dependency injection](startup.md) | 1 | 23 | 0 | 0 | 0 | 0 | 0 | 1.189% |
| [On type providers for Kotlin](meta.md) | 2 | 23 | 0 | 0 | 7 | 0 | 1 | 1.376% |
| [First-class query functions for Kotlin](verse.md) | 1 | 12 | 0 | 0 | 18 | 0 | 3 | 1.710% |
| [Type classes for Kotlin](typeclasses.md) | 2 | 36 | 0 | 0 | 11 | 0 | 0 | 0.819% |
| [Literate Kotlin](literate.md) | 4 | 43 | 0 | 0 | 33 | 11 | 1 | 0.940% |
| [Academic Kotlin](academic.md) | 3 | 44 | 0 | 6 | 161 | 0 | 2 | 1.802% |
| [Distributed Kotlin](distributed.md) | 4 | 81 | 0 | 0 | 15 | 0 | 0 | 2.553% |
| [Dependency Injection](deps.md) | 1 | 30 | 0 | 5 | 2 | 1 | 0 | 1.483% |
| [Structured resource management](confinement.md) | 6 | 117 | 0 | 6 | 41 | 1 | 0 | 1.196% |
| [Resources, lifecycles, and structured concurrency](objects-nominal.md) | 8 | 188 | 0 | 14 | 39 | 3 | 0 | 1.849% |
| [Declarative Kotlin, Embedded solvers and Verse calculus](declarative-2025.md) | 2 | 10 | 0 | 0 | 10 | 2 | 4 | 1.047% |

## How to read the measurements

The comparison uses the 13 original files in the publication directory and verifies both editions against their recorded SHA-256 values. The six additional outputs with no corresponding original PDF are the Families and Indexed drafts, the later Declarative Kotlin edition, Type-level lifecycle safety, the slides and the Common Syntax sketch. Their Overleaf ZIPs contain source files only. The four root-level PDFs in the checkout are earlier 2024 revisions. [Catalog](../../catalog.json) · [Archived originals](../../published/)

A physical line label such as L14 starts again on each page. Superscript callouts belong to the body line carrying them. The styled-passage tables give one-based nonspace glyph positions within that line. The code comparisons use the measured monospaced column grid. Blank space inferred from glyph positions describes what the page displays. A PDF generally cannot establish whether the author typed tabs or spaces.

Text, drawing bounds and link rectangles use PDF points (1/72 inch) from the top left. Positive y amounts move down. The separate named-destination columns retain the PDF’s native coordinates. The human-readable spacing tables use a 0.05 pt cutoff and round to 0.001 pt. The compressed measurements retain the individual coordinates at the precision MuPDF returns, including smaller changes. They also retain actual and interpreted glyph origins, text-extraction spaces, effective font sizes, color values and the exact binary pixel mask for every page. In the 144 dpi masks, any RGB-channel change counts, including antialiasing differences. Pixel regions use the union of both editions’ glyph boxes padded by 0.5 pt. Overlaps are assigned to listings first, then inline code, then monospaced links. Counts describe the location of the change.

The original embedded JetBrains Mono uses an empty glyph mapped to a caret for some multicolumn operators. The rebuild has a corresponding empty glyph. The analysis checks the actual TrueType outline offsets before omitting any such caret from the character stream. A caret with ink survives the check. The compared PDFs also change container version from 1.5 to 1.7 and producer from LuaTeX 1.18.0 to 1.24.0. Each paper report records other file-level differences.

The page comparison PDF preserves the original and rebuilt pages as vector content. Its third column shows all differing pixels in magenta over a pale original. The inspection used PyMuPDF 2.2 with MuPDF 1.28.6 and Pillow 13.0.0. To regenerate this snapshot from the repository root, run the following with those packages installed. [Measurement field definitions](format.md)

```sh
python tools/audit_pdfs.py -o build/pdf-audit
```
