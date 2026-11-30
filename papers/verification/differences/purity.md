# Data, constant expressions, pure functions

This comparison covers the first Markdown edition, before the inline highlighting and prose revisions. [Current papers](../../README.md)

The two displayed receiver names `Array` change from blue to black. Footnote 2 moves across the second period following “functions”. Both periods appear in both editions.

[Published PDF](../../published/kotlin_purity.pdf) · [Rebuilt PDF](baseline/pdf/kotlin_purity.pdf) · [Exact glyph measurements and masks](purity.json.gz) · [Reading guide](README.md#how-to-read-the-measurements)

| Page | Visual comparison | Changed pixels | Page area | Listing glyph areas | Inline code areas | Monospaced links | Elsewhere |
| --- | --- | --- | --- | --- | --- | --- | --- |
| [1](#page-1) | [sheet 1](page-comparison.pdf#page=1) | 8,137 | 0.406% | 5,568 | 1,948 | 487 | 134 |

## PDF file, fonts and navigation

The files contain 64,648 and 66,084 bytes respectively. The cross-reference tables contain 106 and 103 slots. File hashes, trailer contents, embedded font hashes, vector paths, image digests, bookmark destinations and link rectangles are in the measurement file.

| Metadata | Published | Rebuilt |
| --- | --- | --- |
| format | <code>PDF 1.5</code> | <code>PDF 1.7</code> |
| producer | <code>LuaTeX-1.18.0</code> | <code>LuaTeX-1.24.0</code> |

| Typeface with a version or availability change | Published | Rebuilt |
| --- | --- | --- |
| JetBrainsMono-Bold | Version 2.242 | Version 2.304 |
| JetBrainsMono-Regular | Version 2.242 | Version 2.304 |

The hyperlink destinations agree. The measurement file records the clickable rectangles and internal destination coordinates in both editions.

## Page 1

[Published page](../../published/kotlin_purity.pdf#page=1) · [Rebuilt page](baseline/pdf/kotlin_purity.pdf#page=1) · [Side-by-side and difference mask](page-comparison.pdf#page=1)

### Changed hyperlink rectangles and destinations

Rectangles give left, top, right and bottom in page points. Named destinations use the coordinates stored in the PDF.

| Destination | Published rectangle | Rebuilt rectangle | Published PDF destination x/y | Rebuilt PDF destination x/y |
| --- | --- | --- | --- | --- |
| <code>Hfootnote.1</code> | 459.956 / 224.136 / 466.415 / 236.417 | 459.359 / 224.136 / 465.817 / 236.417 | 107.946 / 112.693 | 107.946 / 112.693 |
| <code>Hfootnote.2</code> | 290.661 / 319.778 / 297.120 / 332.068 | 288.489 / 319.778 / 294.948 / 332.068 | 107.946 / 103.066 | 107.946 / 103.066 |

### Wording, punctuation and mathematical notation

| Line | Footnote marker | Published text and marker | Rebuilt text and marker |
| --- | --- | --- | --- |
| L20 | 2 | <code>… self-contained functions..²</code> | <code>… self-contained functions.².</code> |

### Code indentation and spacing

7 of the 7 nonblank listing lines start at exactly the same x coordinate. Every displayed listing line also has the same characters and internal column spacing.

### Highlighting and typeface changes

| Line · glyph | Text | Use | Published | Rebuilt |
| --- | --- | --- | --- | --- |
| L41 · 7→7 | <code>Array</code> | code block | JetBrainsMono-Regular <code>#0000FF</code> | JetBrainsMono-Regular <code>#000000</code> |
| L43 · 7→7 | <code>Array</code> | code block | JetBrainsMono-Regular <code>#0000FF</code> | JetBrainsMono-Regular <code>#000000</code> |

### Inline code and monospaced links with changed pixels or styling

Each occurrence is a contiguous aligned passage. The pixel test covers its old and new page coordinates, so movement or a nearby glyph can affect the result.

| Line · glyph | Inline passage | Use | Face/color on aligned characters | Changed pixels in area |
| --- | --- | --- | --- | --- |
| L2 · 20→20 | <code>a@kuklev.com</code> | monospaced link | same | yes |
| L5 · 37→37 | <code>Int</code> | inline code | same | yes |
| L5 · 50→50 | <code>String</code> | inline code | same | yes |
| L15 · 63→63 | <code>sortWith(comparator)</code> | inline code | same | yes |
| L22 · 9→9 | <code>data</code> | inline code | same | yes |
| L22 · 27→27 | <code>class</code> | inline code | same | yes |
| L23 · 39→39 | <code>val</code> | inline code | same | yes |
| L37 · 24→24 | <code>f: pure (Xs)-&gt; Y</code> | inline code | same | yes |
| L40 · 32→32 | <code>pure</code> | inline code | same | yes |
| L44 · 72→72 | <code>var</code> | inline code | same | yes |

### Positions of aligned lines

The x and y columns give the first character’s horizontal origin and the line baseline. The Δx range covers all aligned characters in that row pair. A rewrapped row can occupy two entries.

| Published → rebuilt line | Published x/y, pt | Rebuilt x/y, pt | Δx min…max, pt | Δy min…max, pt | Δ effective size min…max, pt |
| --- | --- | --- | --- | --- | --- |
| L13 | 93.600 / 233.378 | 93.600 / 233.378 | -0.598 … 0.000 | 0.000 … 0.000 | 0.000 … 0.000 |
| L20 | 93.600 / 329.020 | 93.600 / 329.020 | 0.000 … 4.467 | 0.000 … 0.000 | 0.000 … 0.000 |

### Horizontal advances differing by at least 0.05 pt

Each entry measures the distance between two successive aligned nonspace character origins on the same line. The measurement includes the first character’s width and any intervening blank space.

| Line · glyphs old / new | Context | Includes blank space | Published pt | Rebuilt pt | Δ pt |
| --- | --- | --- | --- | --- | --- |
| L13 · 73–74 / 73–74 | <code>ed pure.1</code> | no | 3.368 | 2.770 | -0.598 |
