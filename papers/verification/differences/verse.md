# First-class query functions for Kotlin

This comparison covers the first Markdown edition, before the inline highlighting and prose revisions. [Current papers](../../README.md)

In the query examples `anyOf` changes from black to green. The paper also changes three footnote-marker positions.

[Published PDF](../../published/kotlin_verse.pdf) · [Rebuilt PDF](baseline/pdf/kotlin_verse.pdf) · [Exact glyph measurements and masks](verse.json.gz) · [Reading guide](README.md#how-to-read-the-measurements)

| Page | Visual comparison | Changed pixels | Page area | Listing glyph areas | Inline code areas | Monospaced links | Elsewhere |
| --- | --- | --- | --- | --- | --- | --- | --- |
| [1](#page-1) | [sheet 13](page-comparison.pdf#page=13) | 34,288 | 1.710% | 10,913 | 3,760 | 1,896 | 17,719 |

## PDF file, fonts and navigation

The files contain 86,568 and 89,365 bytes respectively. The cross-reference tables contain 126 and 123 slots. File hashes, trailer contents, embedded font hashes, vector paths, image digests, bookmark destinations and link rectangles are in the measurement file.

| Metadata | Published | Rebuilt |
| --- | --- | --- |
| format | <code>PDF 1.5</code> | <code>PDF 1.7</code> |
| producer | <code>LuaTeX-1.18.0</code> | <code>LuaTeX-1.24.0</code> |

| Typeface with a version or availability change | Published | Rebuilt |
| --- | --- | --- |
| JetBrainsMono-Bold | Version 2.242 | Version 2.304 |
| JetBrainsMono-Italic | Version 2.242 | Version 2.304 |
| JetBrainsMono-Regular | Version 2.242 | Version 2.304 |

The hyperlink destinations agree. The measurement file records the clickable rectangles and internal destination coordinates in both editions.

## Page 1

[Published page](../../published/kotlin_verse.pdf#page=1) · [Rebuilt page](baseline/pdf/kotlin_verse.pdf#page=1) · [Side-by-side and difference mask](page-comparison.pdf#page=13)

### Changed hyperlink rectangles and destinations

Rectangles give left, top, right and bottom in page points. Named destinations use the coordinates stored in the PDF.

| Destination | Published rectangle | Rebuilt rectangle | Published PDF destination x/y | Rebuilt PDF destination x/y |
| --- | --- | --- | --- | --- |
| <code>Hfootnote.1</code> | 487.884 / 131.330 / 494.343 / 143.620 | 485.100 / 131.330 / 491.559 / 143.620 | 107.946 / 141.471 | 107.946 / 141.471 |
| <code>Hfootnote.2</code> | 354.962 / 383.382 / 361.421 / 395.663 | 354.639 / 383.382 / 361.098 / 395.663 | 107.946 / 131.844 | 107.946 / 131.844 |
| <code>Hfootnote.3</code> | 496.213 / 419.248 / 502.672 / 431.539 | 495.241 / 419.248 / 501.700 / 431.539 | 107.946 / 112.752 | 107.946 / 112.752 |
| <code>Hfootnote.4</code> | 496.408 / 604.483 / 502.867 / 616.844 | 495.336 / 604.483 / 501.795 / 616.844 | 107.946 / 103.065 | 107.946 / 103.065 |
| <code>https://simon.peytonjones.org/assets/pdfs/verse-icfp23.pdf</code> | 106.950 / 702.099 / 331.329 / 713.719 | 106.950 / 702.100 / 331.329 / 713.719 | — | — |

### Wording, punctuation and mathematical notation

| Line | Footnote marker | Published text and marker | Rebuilt text and marker |
| --- | --- | --- | --- |
| L5 | 1 | <code>… recently developed Verse calculus,¹</code> | <code>… recently developed Verse calculus¹,</code> |
| L24 | 3 | <code>… queries must be side-effect-free.³</code> | <code>… queries must be side-effect-free³.</code> |
| L37 | 4 | <code>… alternative to brute-forcing.⁴</code> | <code>… alternative to brute-forcing⁴.</code> |

### Code indentation and spacing

12 of the 12 nonblank listing lines start at exactly the same x coordinate. Every displayed listing line also has the same characters and internal column spacing.

### Highlighting and typeface changes

| Line · glyph | Text | Use | Published | Rebuilt |
| --- | --- | --- | --- | --- |
| L15 · 9→9 | <code>Person</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#0000FF</code> |
| L15 · 23→23 | <code>anyOf</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#008000</code> |
| L16 · 9→9 | <code>Person</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#0000FF</code> |
| L16 · 25→25 | <code>anyOf</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#008000</code> |
| L26 · 5→5 | <code>n</code> | code block | JetBrainsMono-Regular <code>#1A177D</code> | JetBrainsMono-Regular <code>#000000</code> |
| L26 · 7→7 | <code>Int</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#B00040</code> |
| L26 · 11→11 | <code>m</code> | code block | JetBrainsMono-Regular <code>#1A177D</code> | JetBrainsMono-Regular <code>#000000</code> |
| L26 · 13→13 | <code>Int</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#B00040</code> |
| L30 · 5→5 | <code>n</code> | code block | JetBrainsMono-Regular <code>#1A177D</code> | JetBrainsMono-Regular <code>#000000</code> |
| L30 · 7→7 | <code>Int</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#B00040</code> |
| L30 · 11→11 | <code>m</code> | code block | JetBrainsMono-Regular <code>#1A177D</code> | JetBrainsMono-Regular <code>#000000</code> |
| L30 · 13→13 | <code>Int</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#B00040</code> |
| L30 · 18→18 | <code>anyOf</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#008000</code> |
| L32 · 5→5 | <code>n</code> | code block | JetBrainsMono-Regular <code>#1A177D</code> | JetBrainsMono-Regular <code>#000000</code> |
| L32 · 7→7 | <code>Int</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#B00040</code> |
| L32 · 11→11 | <code>m</code> | code block | JetBrainsMono-Regular <code>#1A177D</code> | JetBrainsMono-Regular <code>#000000</code> |
| L32 · 13→13 | <code>Int</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#B00040</code> |
| L33 · 7→7 | <code>≤</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |

### Inline code and monospaced links with changed pixels or styling

Each occurrence is a contiguous aligned passage. The pixel test covers its old and new page coordinates, so movement or a nearby glyph can affect the result.

| Line · glyph | Inline passage | Use | Face/color on aligned characters | Changed pixels in area |
| --- | --- | --- | --- | --- |
| L2 · 20→20 | <code>a@kuklev.com</code> | monospaced link | same | yes |
| L8 · 1→1 | <code>SQL</code> | inline code | same | yes |
| L18 · 16→16 | <code>.parent</code> | inline code | same | yes |
| L18 · 28→28 | <code>.ancestor</code> | inline code | same | yes |
| L18 · 39→39 | <code>.filter</code> | inline code | same | yes |
| L18 · 71→71 | <code>x</code> | inline code | same | yes |
| L20 · 8→8 | <code>s: query (Xs)-&gt; Y</code> | inline code | same | yes |
| L21 · 18→18 | <code>all{ s } : (Xs)-&gt; Sequence&lt;Y&gt;</code> | inline code | same | yes |
| L23 · 1→1 | <code>x</code> | inline code | same | yes |
| L23 · 5→5 | <code>y</code> | inline code | same | yes |
| L23 · 8→8 | <code>{ val x = anyOf(0, 1); val y = 1 - x }</code> | inline code | same | yes |
| L23 · 43→43 | <code>anyOf(0, 1)</code> | inline code | same | yes |
| L35 · 65→65 | <code>f</code> | inline code | same | yes |
| L44 · 2→2 | <code>https://simon.peytonjones.org/assets/pdfs/verse-icfp23.pdf</code> | monospaced link | same | yes |
| L45 · 10→10 | <code>query T</code> | inline code | same | yes |
| L45 · 59→59 | <code>const T</code> | inline code | same | yes |
| L46 · 6→6 | <code>suspend T</code> | inline code | same | yes |
| L46 · 69→69 | <code>pure T</code> | inline code | same | yes |

### Positions of aligned lines

The x and y columns give the first character’s horizontal origin and the line baseline. The Δx range covers all aligned characters in that row pair. A rewrapped row can occupy two entries.

| Published → rebuilt line | Published x/y, pt | Rebuilt x/y, pt | Δx min…max, pt | Δy min…max, pt | Δ effective size min…max, pt |
| --- | --- | --- | --- | --- | --- |
| L5 | 93.092 / 140.572 | 93.092 / 140.572 | -0.595 … 3.871 | 0.000 … 0.000 | -0.010 … -0.010 |
| L21 | 93.600 / 392.625 | 93.600 / 392.625 | -0.323 … 0.271 | 0.000 … 0.000 | 0.000 … 0.000 |
| L24 | 93.600 / 428.490 | 93.600 / 428.490 | 0.000 … 5.614 | 0.000 … 0.000 | 0.015 … 0.015 |
| L37 | 93.600 / 613.795 | 93.600 / 613.795 | 0.000 … 5.608 | 0.000 … 0.000 | 0.015 … 0.015 |

### Horizontal advances differing by at least 0.05 pt

Each entry measures the distance between two successive aligned nonspace character origins on the same line. The measurement includes the first character’s width and any intervening blank space.

| Line · glyphs old / new | Context | Includes blank space | Published pt | Rebuilt pt | Δ pt |
| --- | --- | --- | --- | --- | --- |
| L21 · 8–9 / 8–9 | <code>nfinite sequenc</code> | yes | 8.119 | 8.180 | 0.061 |
| L21 · 17–18 / 17–18 | <code>quences all{ s } :</code> | yes | 7.616 | 7.684 | 0.068 |
| L21 · 42–43 / 42–43 | <code>nce&lt;Y&gt;, just lik</code> | yes | 6.504 | 6.585 | 0.081 |
| L21 · 46–47 / 46–47 | <code>Y&gt;, just like2 co</code> | yes | 7.560 | 7.621 | 0.061 |
| L21 · 50–51 / 50–51 | <code>ust like2 corout</code> | no | 5.105 | 4.511 | -0.594 |
| L21 · 51–52 / 51–52 | <code>st like2 corouti</code> | yes | 8.075 | 8.140 | 0.065 |
| L21 · 61–62 / 61–62 | <code>outines can be in</code> | yes | 7.611 | 7.672 | 0.061 |
| L21 · 64–65 / 64–65 | <code>ines can be invok</code> | yes | 9.258 | 9.329 | 0.071 |
| L21 · 66–67 / 66–67 | <code>es can be invoked</code> | yes | 8.119 | 8.180 | 0.061 |
| L21 · 73–74 / 73–74 | <code>invoked only</code> | yes | 9.247 | 9.308 | 0.061 |
