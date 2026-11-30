# Distributed Kotlin

This comparison covers the first Markdown edition, before the inline highlighting and prose revisions. [Current papers](../../README.md)

On page 1 the title stays at y = 60.367 pt. The subtitle moves from 82.285 to 78.300 pt. The byline and opening paragraph also move up 3.985 pt. Page 4 has identical pixels at 144 dpi.

[Published PDF](../../published/kotlin_distributed.pdf) · [Rebuilt PDF](baseline/pdf/kotlin_distributed.pdf) · [Exact glyph measurements and masks](distributed.json.gz) · [Reading guide](README.md#how-to-read-the-measurements)

| Page | Visual comparison | Changed pixels | Page area | Listing glyph areas | Inline code areas | Monospaced links | Elsewhere |
| --- | --- | --- | --- | --- | --- | --- | --- |
| [1](#page-1) | [sheet 23](page-comparison.pdf#page=23) | 161,383 | 8.046% | 39,201 | 7,703 | 1,526 | 112,953 |
| [2](#page-2) | [sheet 24](page-comparison.pdf#page=24) | 27,613 | 1.377% | 18,140 | 6,248 | 903 | 2,322 |
| [3](#page-3) | [sheet 25](page-comparison.pdf#page=25) | 15,829 | 0.789% | 14,699 | 1,130 | 0 | 0 |
| [4](#page-4) | [sheet 26](page-comparison.pdf#page=26) | 0 | 0.000% | 0 | 0 | 0 | 0 |

## PDF file, fonts and navigation

The files contain 97,647 and 100,133 bytes respectively. The cross-reference tables contain 137 and 134 slots. File hashes, trailer contents, embedded font hashes, vector paths, image digests, bookmark destinations and link rectangles are in the measurement file.

| Metadata | Published | Rebuilt |
| --- | --- | --- |
| format | <code>PDF 1.5</code> | <code>PDF 1.7</code> |
| producer | <code>LuaTeX-1.18.0</code> | <code>LuaTeX-1.24.0</code> |

| Typeface with a version or availability change | Published | Rebuilt |
| --- | --- | --- |
| JetBrainsMono-Bold | Version 2.242 | Version 2.304 |
| JetBrainsMono-Italic | Version 2.242 | Version 2.304 |
| JetBrainsMono-Regular | Version 2.242 | Version 2.304 |

| Bookmark | Published page | Rebuilt page | Published PDF destination x/y | Rebuilt PDF destination x/y |
| --- | --- | --- | --- | --- |
| <code>Staged coroutines</code> | 1 | 1 | 93.600 / 601.831 | 93.600 / 605.816 |

The hyperlink destinations agree. The measurement file records the clickable rectangles and internal destination coordinates in both editions.

## Page 1

[Published page](../../published/kotlin_distributed.pdf#page=1) · [Rebuilt page](baseline/pdf/kotlin_distributed.pdf#page=1) · [Side-by-side and difference mask](page-comparison.pdf#page=23)

### Vector artwork and footnote rules

| Object | Published left/top/right/bottom, pt | Rebuilt left/top/right/bottom, pt |
| --- | --- | --- |
| ORCID iD graphic · path 1 | 292.837 / 101.397 / 298.278 / 106.838 | 292.837 / 97.412 / 298.278 / 102.853 |
| ORCID iD graphic · path 2 | 294.293 / 102.389 / 297.247 / 105.356 | 294.293 / 98.404 / 297.247 / 101.371 |

### Changed hyperlink rectangles and destinations

Rectangles give left, top, right and bottom in page points. Named destinations use the coordinates stored in the PDF.

| Destination | Published rectangle | Rebuilt rectangle | Published PDF destination x/y | Rebuilt PDF destination x/y |
| --- | --- | --- | --- | --- |
| <code>https://orcid.org/0009-0004-1019-4205</code> | 291.841 / 100.401 / 299.274 / 109.380 | 291.841 / 96.416 / 299.274 / 105.395 | — | — |
| <code>a@kuklev.com</code> | 317.047 / 100.401 / 387.902 / 113.894 | 317.047 / 96.416 / 387.902 / 109.909 | — | — |

### Code indentation and spacing

25 of the 25 nonblank listing lines start at exactly the same x coordinate. Every displayed listing line also has the same characters and internal column spacing.

### Highlighting and typeface changes

| Line · glyph | Text | Use | Published | Rebuilt |
| --- | --- | --- | --- | --- |
| L20 · 4→4 | <code>prepare</code> | code block | JetBrainsMono-Regular <code>#697821</code> | JetBrainsMono-Regular <code>#000000</code> |
| L21 · 1→1 | <code>Moving@</code> | code block | JetBrainsMono-Regular <code>#AB21FF</code> | JetBrainsMono-Regular <code>#757500</code> |
| L38 · 1→1 | <code>open</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#008000</code> |
| L38 · 5→5 | <code>?</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |

### Inline code and monospaced links with changed pixels or styling

Each occurrence is a contiguous aligned passage. The pixel test covers its old and new page coordinates, so movement or a nearby glyph can affect the result.

| Line · glyph | Inline passage | Use | Face/color on aligned characters | Changed pixels in area |
| --- | --- | --- | --- | --- |
| L3 · 20→20 | <code>a@kuklev.com</code> | monospaced link | same | yes |
| L14 · 51→51 | <code>name@ { code }</code> | inline code | same | yes |
| L15 · 47→47 | <code>j</code> | inline code | same | yes |
| L16 · 6→6 | <code>EstablishingConnection@</code> | inline code | same | yes |
| L16 · 36→36 | <code>(j.status is EstablishingConnection)</code> | inline code | same | yes |
| L33 · 30→30 | <code>j.status</code> | inline code | same | yes |

### Vertical space between consecutive baselines

| Physical rows | Published pt | Rebuilt pt | Δ pt |
| --- | --- | --- | --- |
| L1 → L2 | 21.918 | 17.933 | -3.985 |
| L45 → L46 | 81.967 | 85.952 | 3.985 |

### Positions of aligned lines

The x and y columns give the first character’s horizontal origin and the line baseline. The Δx range covers all aligned characters in that row pair. A rewrapped row can occupy two entries.

| Published → rebuilt line | Published x/y, pt | Rebuilt x/y, pt | Δx min…max, pt | Δy min…max, pt | Δ effective size min…max, pt |
| --- | --- | --- | --- | --- | --- |
| L2 | 125.254 / 82.285 | 125.254 / 78.300 | 0.000 … 0.000 | -3.985 … -3.985 | 0.000 … 0.000 |
| L3 | 200.495 / 111.176 | 200.495 / 107.191 | 0.000 … 0.000 | -3.985 … -3.985 | 0.000 … 0.000 |
| L4 | 197.893 / 133.324 | 197.893 / 129.339 | 0.000 … 0.000 | -3.986 … -3.985 | 0.000 … 0.000 |
| L5 | 256.900 / 144.283 | 256.900 / 140.298 | 0.000 … 0.000 | -3.985 … -3.985 | 0.000 … 0.000 |
| L6 | 93.600 / 169.189 | 93.600 / 165.204 | 0.000 … 0.000 | -3.985 … -3.985 | 0.000 … 0.000 |
| L7 | 93.600 / 181.145 | 93.600 / 177.160 | 0.000 … 0.000 | -3.985 … -3.985 | 0.000 … 0.000 |
| L8 | 93.600 / 193.100 | 93.600 / 189.115 | 0.000 … 0.000 | -3.985 … -3.985 | 0.000 … 0.000 |
| L9 | 93.600 / 205.055 | 93.600 / 201.070 | 0.000 … 0.000 | -3.985 … -3.985 | 0.000 … 0.000 |
| L10 | 93.600 / 217.010 | 93.600 / 213.025 | 0.000 … 0.000 | -3.985 … -3.985 | 0.000 … 0.000 |
| L11 | 93.600 / 228.965 | 93.600 / 224.980 | 0.000 … 0.000 | -3.985 … -3.985 | 0.000 … 0.000 |
| L12 | 93.199 / 261.927 | 93.199 / 257.942 | 0.000 … 0.000 | -3.985 … -3.985 | 0.000 … 0.000 |
| L13 | 93.600 / 283.758 | 93.600 / 279.773 | 0.000 … 0.000 | -3.985 … -3.985 | 0.000 … 0.000 |
| L14 | 93.600 / 295.713 | 93.600 / 291.728 | 0.000 … 0.000 | -3.985 … -3.985 | 0.000 … 0.000 |
| L15 | 93.600 / 307.668 | 93.600 / 303.683 | 0.000 … 0.000 | -3.985 … -3.985 | 0.000 … 0.000 |
| L16 | 93.600 / 319.623 | 93.600 / 315.638 | 0.000 … 0.000 | -3.985 … -3.985 | 0.000 … 0.000 |
| L17 | 93.600 / 331.578 | 93.600 / 327.593 | 0.000 … 0.000 | -3.985 … -3.985 | 0.000 … 0.000 |
| L18 | 93.600 / 343.534 | 93.600 / 339.549 | 0.000 … 0.000 | -3.985 … -3.985 | 0.000 … 0.000 |
| L19 | 93.600 / 361.466 | 93.600 / 357.481 | 0.000 … 0.000 | -3.985 … -3.985 | 0.000 … 0.000 |
| L20 | 103.164 / 373.422 | 103.164 / 369.437 | -0.001 … 0.000 | -3.985 … -3.985 | 0.000 … 0.000 |
| L21 | 103.164 / 385.377 | 103.164 / 381.392 | 0.000 … 0.000 | -3.985 … -3.985 | 0.000 … 0.000 |
| L22 | 112.729 / 397.332 | 112.729 / 393.347 | 0.000 … 0.000 | -3.985 … -3.985 | 0.000 … 0.000 |
| L23 | 112.729 / 409.287 | 112.729 / 405.302 | 0.000 … 0.000 | -3.985 … -3.985 | 0.000 … 0.000 |
| L24 | 103.164 / 421.242 | 103.164 / 417.257 | 0.000 … 0.000 | -3.985 … -3.985 | 0.000 … 0.000 |
| L25 | 93.600 / 433.197 | 93.600 / 429.212 | 0.000 … 0.000 | -3.985 … -3.985 | 0.000 … 0.000 |
| L26 | 93.600 / 445.153 | 93.600 / 441.168 | 0.000 … 0.000 | -3.985 … -3.985 | 0.000 … 0.000 |
| L27 | 103.164 / 457.108 | 103.164 / 453.123 | 0.000 … 0.000 | -3.985 … -3.985 | 0.000 … 0.000 |
| L28 | 112.729 / 469.063 | 112.729 / 465.078 | -0.000 … 0.000 | -3.985 … -3.985 | 0.000 … 0.000 |
| L29 | 112.729 / 481.018 | 112.729 / 477.033 | 0.000 … 0.000 | -3.985 … -3.985 | 0.000 … 0.000 |
| L30 | 103.164 / 492.973 | 103.164 / 488.988 | 0.000 … 0.000 | -3.985 … -3.985 | 0.000 … 0.000 |
| L31 | 93.600 / 504.928 | 93.600 / 500.943 | 0.000 … 0.000 | -3.985 … -3.985 | 0.000 … 0.000 |
| L32 | 93.600 / 522.861 | 93.600 / 518.876 | 0.000 … 0.000 | -3.985 … -3.985 | 0.000 … 0.000 |
| L33 | 93.600 / 534.816 | 93.600 / 530.831 | 0.000 … 0.000 | -3.985 … -3.985 | 0.000 … 0.000 |
| L34 | 93.600 / 552.749 | 93.600 / 548.764 | 0.000 … 0.000 | -3.985 … -3.985 | 0.000 … 0.000 |
| L35 | 103.164 / 570.682 | 103.164 / 566.697 | 0.000 … 0.000 | -3.985 … -3.985 | 0.000 … 0.000 |
| L36 | 103.164 / 588.615 | 103.164 / 584.630 | 0.000 … 0.000 | -3.985 … -3.985 | 0.000 … 0.000 |
| L37 | 112.729 / 600.570 | 112.729 / 596.585 | 0.000 … 0.000 | -3.985 … -3.985 | 0.000 … 0.000 |
| L38 | 112.729 / 612.525 | 112.729 / 608.540 | -0.000 … 0.000 | -3.985 … -3.985 | 0.000 … 0.000 |
| L39 | 103.164 / 624.480 | 103.164 / 620.495 | 0.000 … 0.000 | -3.985 … -3.985 | 0.000 … 0.000 |
| L40 | 103.164 / 636.435 | 103.164 / 632.450 | 0.000 … 0.000 | -3.985 … -3.985 | 0.000 … 0.000 |
| L41 | 112.729 / 648.390 | 112.729 / 644.405 | 0.000 … 0.000 | -3.985 … -3.985 | 0.000 … 0.000 |
| L42 | 112.729 / 660.346 | 112.729 / 656.361 | 0.000 … 0.000 | -3.985 … -3.985 | 0.000 … 0.000 |
| L43 | 103.164 / 672.301 | 103.164 / 668.316 | 0.000 … 0.000 | -3.985 … -3.985 | 0.000 … 0.000 |
| L44 | 103.164 / 684.256 | 103.164 / 680.271 | 0.000 … 0.000 | -3.985 … -3.985 | 0.000 … 0.000 |
| L45 | 93.600 / 696.211 | 93.600 / 692.226 | 0.000 … 0.000 | -3.985 … -3.985 | 0.000 … 0.000 |

## Page 2

[Published page](../../published/kotlin_distributed.pdf#page=2) · [Rebuilt page](baseline/pdf/kotlin_distributed.pdf#page=2) · [Side-by-side and difference mask](page-comparison.pdf#page=24)

### Changed hyperlink rectangles and destinations

Rectangles give left, top, right and bottom in page points. Named destinations use the coordinates stored in the PDF.

| Destination | Published rectangle | Rebuilt rectangle | Published PDF destination x/y | Rebuilt PDF destination x/y |
| --- | --- | --- | --- | --- |
| <code>Hfootnote.1</code> | 282.611 / 235.755 / 289.070 / 248.036 | 282.292 / 235.755 / 288.751 / 248.036 | 107.946 / 115.328 | 107.946 / 115.328 |

### Code indentation and spacing

29 of the 29 nonblank listing lines start at exactly the same x coordinate. Every displayed listing line also has the same characters and internal column spacing.

### Highlighting and typeface changes

| Line · glyph | Text | Use | Published | Rebuilt |
| --- | --- | --- | --- | --- |
| L4 · 1→1 | <code>anyOf</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#008000</code> |
| L16 · 7→7 | <code>@f</code> | code block | JetBrainsMono-Regular <code>#AB21FF</code> | JetBrainsMono-Regular <code>#757500</code> |
| L17 · 7→7 | <code>@g</code> | code block | JetBrainsMono-Regular <code>#AB21FF</code> | JetBrainsMono-Regular <code>#757500</code> |
| L41 · 7→7 | <code>@r</code> | code block | JetBrainsMono-Regular <code>#AB21FF</code> | JetBrainsMono-Regular <code>#757500</code> |
| L41 · 9→9 | <code>anyOf</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#008000</code> |

### Inline code and monospaced links with changed pixels or styling

Each occurrence is a contiguous aligned passage. The pixel test covers its old and new page coordinates, so movement or a nearby glyph can affect the result.

| Line · glyph | Inline passage | Use | Face/color on aligned characters | Changed pixels in area |
| --- | --- | --- | --- | --- |
| L2 · 57→57 | <code>anyOf(foo(), bar())</code> | inline code | same | yes |
| L3 · 33→33 | <code>foo()</code> | inline code | same | yes |
| L3 · 40→40 | <code>bar()</code> | inline code | same | yes |
| L8 · 20→20 | <code>baz(n : Int)</code> | inline code | same | yes |
| L8 · 76→76 | <code>foo()</code> | inline code | same | yes |
| L9 · 28→28 | <code>bar()</code> | inline code | same | yes |
| L10 · 1→1 | <code>baz(anyOf(foo(), bar()))</code> | inline code | same | yes |
| L10 · 25→25 | <code>baz(8)</code> | inline code | same | yes |
| L11 · 41→41 | <code>baz()</code> | inline code | same | yes |
| L11 · 68→68 | <code>baz(anyOf(foo(),</code> | inline code | same | yes |
| L12 · 1→1 | <code>bar()))</code> | inline code | same | yes |
| L12 · 9→9 | <code>anyOf(baz(foo()), baz(bar()))</code> | inline code | same | yes |
| L12 · 38→38 | <code>anyOf(baz(5), baz(8))</code> | inline code | same | yes |
| L38 · 50→50 | <code>throw@foo</code> | inline code | same | yes |
| L39 · 16→16 | <code>return@foo</code> | inline code | same | yes |
| L39 · 29→29 | <code>throws@foo</code> | inline code | same | yes |
| L39 · 40→40 | <code>foo(…)</code> | inline code | same | yes |
| L45 · 5→5 | <code>https://akuklev.github.io/kotlin_declarative.pdf</code> | monospaced link | same | yes |

### Positions of aligned lines

The x and y columns give the first character’s horizontal origin and the line baseline. The Δx range covers all aligned characters in that row pair. A rewrapped row can occupy two entries.

| Published → rebuilt line | Published x/y, pt | Rebuilt x/y, pt | Δx min…max, pt | Δy min…max, pt | Δ effective size min…max, pt |
| --- | --- | --- | --- | --- | --- |
| L11 | 93.600 / 244.997 | 93.600 / 244.997 | -0.320 … 0.273 | 0.000 … 0.000 | 0.000 … 0.000 |

### Horizontal advances differing by at least 0.05 pt

Each entry measures the distance between two successive aligned nonspace character origins on the same line. The measurement includes the first character’s width and any intervening blank space.

| Line · glyphs old / new | Context | Includes blank space | Published pt | Rebuilt pt | Δ pt |
| --- | --- | --- | --- | --- | --- |
| L11 · 4–5 / 4–5 | <code>best perform</code> | yes | 6.375 | 6.434 | 0.059 |
| L11 · 20–21 / 20–21 | <code>ce, pure functio</code> | yes | 6.922 | 6.981 | 0.059 |
| L11 · 32–33 / 32–33 | <code>ions and queries</code> | yes | 8.016 | 8.074 | 0.059 |
| L11 · 39–40 / 39–40 | <code>queries1 baz() s</code> | no | 4.445 | 3.852 | -0.593 |
| L11 · 40–41 / 40–41 | <code>ueries1 baz() sh</code> | yes | 7.051 | 7.110 | 0.059 |
| L11 · 45–46 / 45–46 | <code>s1 baz() should e</code> | yes | 7.367 | 7.425 | 0.058 |
| L11 · 51–52 / 51–52 | <code>) should expand o</code> | yes | 8.006 | 8.065 | 0.059 |
| L11 · 57–58 / 57–58 | <code>d expand over joi</code> | yes | 8.016 | 8.074 | 0.059 |
| L11 · 61–62 / 61–62 | <code>and over joins: b</code> | yes | 6.395 | 6.454 | 0.059 |

## Page 3

[Published page](../../published/kotlin_distributed.pdf#page=3) · [Rebuilt page](baseline/pdf/kotlin_distributed.pdf#page=3) · [Side-by-side and difference mask](page-comparison.pdf#page=25)

### Code indentation and spacing

27 of the 27 nonblank listing lines start at exactly the same x coordinate. Every displayed listing line also has the same characters and internal column spacing.

### Highlighting and typeface changes

| Line · glyph | Text | Use | Published | Rebuilt |
| --- | --- | --- | --- | --- |
| L2 · 16→16 | <code>with</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#008000</code> |
| L9 · 15→15 | <code>@Completed</code> | code block | JetBrainsMono-Regular <code>#AB21FF</code> | JetBrainsMono-Regular <code>#757500</code> |
| L11 · 7→7 | <code>@await</code> | code block | JetBrainsMono-Regular <code>#AB21FF</code> | JetBrainsMono-Regular <code>#757500</code> |
| L18 · 33→33 | <code>@Arena</code> | code block | JetBrainsMono-Regular <code>#AB21FF</code> | JetBrainsMono-Regular <code>#757500</code> |
| L18 · 39→39 | <code>.</code> | code block | JetBrainsMono-Regular <code>#AB21FF</code> | JetBrainsMono-Regular <code>#000000</code> |
| L18 · 40→40 | <code>Actor</code> | code block | JetBrainsMono-Regular <code>#AB21FF</code> | JetBrainsMono-Regular <code>#697821</code> |

### Inline code and monospaced links with changed pixels or styling

Each occurrence is a contiguous aligned passage. The pixel test covers its old and new page coordinates, so movement or a nearby glyph can affect the result.

| Line · glyph | Inline passage | Use | Face/color on aligned characters | Changed pixels in area |
| --- | --- | --- | --- | --- |
| L25 · 26→26 | <code>throw@Foo</code> | inline code | same | yes |
| L29 · 16→16 | <code>protected object Actor.Async</code> | inline code | same | yes |

## Page 4

[Published page](../../published/kotlin_distributed.pdf#page=4) · [Rebuilt page](baseline/pdf/kotlin_distributed.pdf#page=4) · [Side-by-side and difference mask](page-comparison.pdf#page=26)

All 144 dpi RGB pixels match. The measurement file includes the underlying text positions.

### Code indentation and spacing

This page has no fenced listing.

### Highlighting and typeface changes

All aligned text on this page retains its font-face name and RGB color.
