# Academic Kotlin

This comparison covers the first Markdown edition, before the inline highlighting and prose revisions. [Current papers](../../README.md)

Page 1 adds one space after `::unaryMinu` in the operator table. Page 3 drops a structure body, adds backticks around a theorem name, changes its apostrophe, and changes the fonts and encoded characters of several mathematical symbols. The document also changes two footnote-marker positions.

[Published PDF](../../published/kotlin_academic.pdf) · [Rebuilt PDF](baseline/pdf/kotlin_academic.pdf) · [Exact glyph measurements and masks](academic.json.gz) · [Reading guide](README.md#how-to-read-the-measurements)

| Page | Visual comparison | Changed pixels | Page area | Listing glyph areas | Inline code areas | Monospaced links | Elsewhere |
| --- | --- | --- | --- | --- | --- | --- | --- |
| [1](#page-1) | [sheet 20](page-comparison.pdf#page=20) | 34,617 | 1.726% | 20,537 | 1,206 | 2,784 | 10,090 |
| [2](#page-2) | [sheet 21](page-comparison.pdf#page=21) | 24,705 | 1.232% | 16,207 | 4,475 | 0 | 4,023 |
| [3](#page-3) | [sheet 22](page-comparison.pdf#page=22) | 49,074 | 2.447% | 31,665 | 1,184 | 3,121 | 13,104 |

## PDF file, fonts and navigation

The files contain 102,996 and 131,632 bytes respectively. The cross-reference tables contain 192 and 186 slots. File hashes, trailer contents, embedded font hashes, vector paths, image digests, bookmark destinations and link rectangles are in the measurement file.

| Metadata | Published | Rebuilt |
| --- | --- | --- |
| format | <code>PDF 1.5</code> | <code>PDF 1.7</code> |
| producer | <code>LuaTeX-1.18.0</code> | <code>LuaTeX-1.24.0</code> |

| Typeface with a version or availability change | Published | Rebuilt |
| --- | --- | --- |
| CMSY10 | absent | embedded subset |
| DejaVuSansMono | absent | Version 2.33 |
| JetBrainsMono-Bold | Version 2.242 | Version 2.304 |
| JetBrainsMono-Italic | absent | Version 2.304 |
| JetBrainsMono-Regular | Version 2.242 | Version 2.304 |
| Logix | embedded subset | absent |
| Symbola | Version 9.17 | absent |

- A bookmark on page 2 changes from <code>Implicit␠definitions␠</code> to <code>Implicit␠definitions</code>.

| Bookmark | Published page | Rebuilt page | Published PDF destination x/y | Rebuilt PDF destination x/y |
| --- | --- | --- | --- | --- |
| <code>Concise signatures</code> | 1 | 1 | 93.600 / 627.728 | 93.600 / 627.689 |
| <code>Aliases</code> | 1 | 1 | 93.600 / 453.579 | 93.600 / 453.534 |

The hyperlink destinations agree. The measurement file records the clickable rectangles and internal destination coordinates in both editions.

## Page 1

[Published page](../../published/kotlin_academic.pdf#page=1) · [Rebuilt page](baseline/pdf/kotlin_academic.pdf#page=1) · [Side-by-side and difference mask](page-comparison.pdf#page=20)

### Vector artwork and footnote rules

| Object | Published left/top/right/bottom, pt | Rebuilt left/top/right/bottom, pt |
| --- | --- | --- |
| ORCID iD graphic · path 1 | 292.857 / 93.687 / 298.298 / 99.128 | 292.837 / 93.653 / 298.278 / 99.094 |
| ORCID iD graphic · path 2 | 294.313 / 94.679 / 297.267 / 97.646 | 294.293 / 94.645 / 297.247 / 97.612 |
| Footnote rule · path 3 | 93.600 / 738.656 / 256.828 / 738.656 | 93.600 / 738.712 / 256.828 / 738.712 |

### Changed hyperlink rectangles and destinations

Rectangles give left, top, right and bottom in page points. Named destinations use the coordinates stored in the PDF.

| Destination | Published rectangle | Rebuilt rectangle | Published PDF destination x/y | Rebuilt PDF destination x/y |
| --- | --- | --- | --- | --- |
| <code>https://orcid.org/0009-0004-1019-4205</code> | 291.861 / 92.691 / 299.294 / 101.670 | 291.841 / 92.656 / 299.274 / 101.636 | — | — |
| <code>a@kuklev.com</code> | 317.047 / 92.691 / 387.902 / 106.150 | 317.047 / 92.656 / 387.902 / 106.150 | — | — |
| <code>http://akuklev.github.io/kotlin/kotlin_literate.pdf</code> | 166.243 / 159.368 / 231.704 / 170.317 | 166.243 / 159.403 / 231.704 / 170.351 | — | — |
| <code>Hfootnote.1</code> | 317.045 / 368.189 / 323.404 / 380.451 | 316.689 / 368.200 / 323.148 / 380.491 | 107.946 / 103.065 | 107.946 / 103.065 |
| <code>http://agda.readthedocs.io/en/v2.7.0/language/generalization-of-declared-variables.html</code> | 106.950 / 740.449 / 442.732 / 752.125 | 106.950 / 740.506 / 443.270 / 752.125 | — | — |

### Code indentation and spacing

11 of the 11 nonblank listing lines start at exactly the same x coordinate. 1 listing lines differ in characters or internal column spacing.

**L38** · [source L78](baseline/sources/academic.tex#L78)

```diff
- ::(-) for ::minus        ::(- ) for ::unaryMinu        ::( --) for ::dec
+ ::(-) for ::minus        ::(- ) for ::unaryMinu         ::( --) for ::dec
```

8 → 9 spaces near <code>yMinu</code>.

### Highlighting and typeface changes

| Line · glyph | Text | Use | Published | Rebuilt |
| --- | --- | --- | --- | --- |
| L13 · 4→4 | <code>plus</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#0000FF</code> |
| L25 · 5→5 | <code>`element count`</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#1A177D</code> |
| L25 · 23→23 | <code># field</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Italic <code>#3D7A7A</code> |
| L25 · 29→29 | <code>/</code> | code block | JetBrainsMono-Regular <code>#666666</code> | JetBrainsMono-Italic <code>#3D7A7A</code> |
| L25 · 30→30 | <code>variable descriptions</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Italic <code>#3D7A7A</code> |
| L26 · 12→12 | <code>`element type`</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#1A177D</code> |
| L26 · 26→26 | <code># parameter</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Italic <code>#3D7A7A</code> |
| L26 · 36→36 | <code>/</code> | code block | JetBrainsMono-Regular <code>#666666</code> | JetBrainsMono-Italic <code>#3D7A7A</code> |
| L26 · 37→37 | <code>argument descriptions</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Italic <code>#3D7A7A</code> |
| L27 · 17→17 | <code>`</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#1A177D</code> |
| L27 · 18→18 | <code>𝔹</code> | code block | Symbola <code>#000000</code> | JetBrainsMono-Regular <code>#1A177D</code> |
| L27 · 19→19 | <code>`</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#1A177D</code> |
| L27 · 20→20 | <code># unicode identifiers</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Italic <code>#3D7A7A</code> |
| L28 · 4→4 | <code>not</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#0000FF</code> |
| L28 · 10→10 | <code>𝔹</code> | code block | Symbola <code>#000000</code> | JetBrainsMono-Regular <code>#000000</code> |
| L28 · 12→12 | <code>`¬b`</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#1A177D</code> |
| L28 · 16→16 | <code># prefix operators</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Italic <code>#3D7A7A</code> |
| L29 · 4→4 | <code>factorial</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#0000FF</code> |
| L29 · 18→18 | <code>`n!`</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#1A177D</code> |
| L29 · 22→22 | <code># postfix operators</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Italic <code>#3D7A7A</code> |
| L30 · 25→25 | <code>`X × Y`</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#1A177D</code> |
| L30 · 30→30 | <code># infix operators</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Italic <code>#3D7A7A</code> |
| L31 · 4→4 | <code>floor</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#0000FF</code> |
| L31 · 18→18 | <code>`⌊x⌋`</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#1A177D</code> |
| L31 · 23→23 | <code># closed operators with parameters</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Italic <code>#3D7A7A</code> |
| L32 · 4→4 | <code>List</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#0000FF</code> |
| L32 · 22→22 | <code>`this[idx]`</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#1A177D</code> |
| L32 · 33→33 | <code># postfix operators with parameters</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Italic <code>#3D7A7A</code> |

### Inline code and monospaced links with changed pixels or styling

Each occurrence is a contiguous aligned passage. The pixel test covers its old and new page coordinates, so movement or a nearby glyph can affect the result.

| Line · glyph | Inline passage | Use | Face/color on aligned characters | Changed pixels in area |
| --- | --- | --- | --- | --- |
| L2 · 20→20 | <code>a@kuklev.com</code> | monospaced link | same | yes |
| L16 · 42→42 | <code>m</code> | inline code | same | yes |
| L16 · 67→67 | <code>m2</code> | inline code | same | yes |
| L17 · 28→28 | <code>n</code> | inline code | same | yes |
| L17 · 42→42 | <code>count</code> | inline code | same | yes |
| L17 · 52→52 | <code>nUsers</code> | inline code | same | yes |
| L17 · 61→61 | <code>pointCount</code> | inline code | same | yes |
| L18 · 1→1 | <code>Int</code> | inline code | same | yes |
| L23 · 50→50 | <code>ASCII</code> | inline code | same | yes |
| L33 · 64→64 | <code>arr[i]</code> | inline code | same | yes |
| L34 · 22→22 | <code>( [_])</code> | inline code | same | yes |
| L40 · 2→2 | <code>http://agda.readthedocs.io/en/v2.7.0/language/generalization-of-declared-variables.html</code> | monospaced link | same | yes |

### Positions of aligned lines

The x and y columns give the first character’s horizontal origin and the line baseline. The Δx range covers all aligned characters in that row pair. A rewrapped row can occupy two entries.

| Published → rebuilt line | Published x/y, pt | Rebuilt x/y, pt | Δx min…max, pt | Δy min…max, pt | Δ effective size min…max, pt |
| --- | --- | --- | --- | --- | --- |
| L4 | 256.969 / 136.504 | 256.900 / 136.538 | -0.069 … 0.070 | -0.547 … 0.034 | 0.000 … 0.000 |
| L18 | 93.600 / 377.403 | 93.600 / 377.442 | -0.356 … 0.233 | 0.011 … 0.039 | 0.000 … 0.005 |
| L27 | 93.600 / 533.619 | 93.600 / 533.664 | 0.000 … 1.660 | 0.045 … 0.045 | -1.992 … 0.000 |
| L28 | 93.600 / 551.552 | 93.600 / 551.596 | -0.000 … 1.660 | 0.044 … 0.044 | -1.992 … 0.000 |
| L38 | 98.382 / 712.947 | 98.382 / 712.991 | 0.000 … 4.782 | 0.044 … 0.044 | 0.000 … 0.000 |
| L40 | 103.975 / 748.290 | 103.796 / 748.290 | -0.179 … 0.536 | 0.000 … 0.056 | 0.000 … 0.000 |

### Horizontal advances differing by at least 0.05 pt

Each entry measures the distance between two successive aligned nonspace character origins on the same line. The measurement includes the first character’s width and any intervening blank space.

| Line · glyphs old / new | Context | Includes blank space | Published pt | Rebuilt pt | Δ pt |
| --- | --- | --- | --- | --- | --- |
| L4 · 1–2 / 1–2 | <code>2JetBrai</code> | no | 4.011 | 4.150 | 0.139 |
| L18 · 44–45 / 44–45 | <code>entions1 facili</code> | no | 4.482 | 3.894 | -0.589 |
| L18 · 45–46 / 45–46 | <code>ntions1 facilit</code> | yes | 7.675 | 7.784 | 0.109 |
| L27 · 17–18 / 17–18 | <code>oolean `𝔹`                   # unic</code> | no | 3.122 | 4.782 | 1.660 |
| L27 · 18–19 / 18–19 | <code>olean `𝔹`                   # unico</code> | no | 6.387 | 4.782 | -1.605 |
| L28 · 9–10 / 9–10 | <code>f not(b : 𝔹) `¬b`                      #</code> | yes | 7.904 | 9.564 | 1.660 |
| L28 · 10–11 / 10–11 | <code>not(b : 𝔹) `¬b`                      # p</code> | no | 6.387 | 4.782 | -1.605 |
| L38 · 34–35 / 34–35 | <code>aryMinu        ::( --) f</code> | yes | 43.039 | 47.821 | 4.782 |
| L40 · 1–2 / 1–2 | <code>1http://</code> | no | 3.971 | 4.150 | 0.179 |
| L40 · 62–63 / 62–63 | <code>zation-of-decl</code> | no | 4.144 | 4.323 | 0.179 |
| L40 · 65–66 / 65–66 | <code>ion-of-declare</code> | no | 4.144 | 4.323 | 0.179 |
| L40 · 74–75 / 74–75 | <code>clared-variabl</code> | no | 4.144 | 4.323 | 0.179 |

## Page 2

[Published page](../../published/kotlin_academic.pdf#page=2) · [Rebuilt page](baseline/pdf/kotlin_academic.pdf#page=2) · [Side-by-side and difference mask](page-comparison.pdf#page=21)

### Changed hyperlink rectangles and destinations

Rectangles give left, top, right and bottom in page points. Named destinations use the coordinates stored in the PDF.

| Destination | Published rectangle | Rebuilt rectangle | Published PDF destination x/y | Rebuilt PDF destination x/y |
| --- | --- | --- | --- | --- |
| <code>Hfootnote.2</code> | 396.757 / 643.253 / 403.116 / 655.515 | 394.072 / 643.225 / 400.530 / 655.515 | 107.946 / 109.294 | 107.946 / 109.350 |

### Wording, punctuation and mathematical notation

| Line | Footnote marker | Published text and marker | Rebuilt text and marker |
| --- | --- | --- | --- |
| L39 | 2 | <code>… existence of a unique solution,²</code> | <code>… existence of a unique solution²,</code> |

### Code indentation and spacing

12 of the 12 nonblank listing lines start at exactly the same x coordinate. Every displayed listing line also has the same characters and internal column spacing.

### Highlighting and typeface changes

| Line · glyph | Text | Use | Published | Rebuilt |
| --- | --- | --- | --- | --- |
| L17 · 19→19 | <code># A triangle, (</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Italic <code>#3D7A7A</code> |
| L17 · 31→31 | <code>--</code> | code block | JetBrainsMono-Regular <code>#666666</code> | JetBrainsMono-Italic <code>#3D7A7A</code> |
| L17 · 33→33 | <code>)</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Italic <code>#3D7A7A</code> |
| L17 · 34→34 | <code>-</code> | code block | JetBrainsMono-Regular <code>#666666</code> | JetBrainsMono-Italic <code>#3D7A7A</code> |
| L17 · 35→35 | <code>lines are straight</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Italic <code>#3D7A7A</code> |
| L18 · 19→19 | <code># A circle through abc, (</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Italic <code>#3D7A7A</code> |
| L18 · 39→39 | <code>~~</code> | code block | JetBrainsMono-Regular <code>#666666</code> | JetBrainsMono-Italic <code>#3D7A7A</code> |
| L18 · 41→41 | <code>)</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Italic <code>#3D7A7A</code> |
| L18 · 42→42 | <code>-</code> | code block | JetBrainsMono-Regular <code>#666666</code> | JetBrainsMono-Italic <code>#3D7A7A</code> |
| L18 · 43→43 | <code>lines are curved</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Italic <code>#3D7A7A</code> |
| L19 · 25→25 | <code># (</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Italic <code>#3D7A7A</code> |
| L19 · 27→27 | <code>~-</code> | code block | JetBrainsMono-Regular <code>#666666</code> | JetBrainsMono-Italic <code>#3D7A7A</code> |
| L19 · 29→29 | <code>) connect smoothly only on the left side</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Italic <code>#3D7A7A</code> |
| L20 · 11→11 | <code>[</code> | code block | JetBrainsMono-Regular <code>#666666</code> | JetBrainsMono-Regular <code>#000000</code> |
| L20 · 25→25 | <code>]</code> | code block | JetBrainsMono-Regular <code>#666666</code> | JetBrainsMono-Regular <code>#000000</code> |
| L21 · 6→6 | <code>[</code> | code block | JetBrainsMono-Regular <code>#666666</code> | JetBrainsMono-Regular <code>#000000</code> |
| L21 · 13→13 | <code>]</code> | code block | JetBrainsMono-Regular <code>#666666</code> | JetBrainsMono-Regular <code>#000000</code> |
| L21 · 19→19 | <code>[</code> | code block | JetBrainsMono-Regular <code>#666666</code> | JetBrainsMono-Regular <code>#000000</code> |
| L21 · 26→26 | <code>]</code> | code block | JetBrainsMono-Regular <code>#666666</code> | JetBrainsMono-Regular <code>#000000</code> |
| L22 · 9→9 | <code>[</code> | code block | JetBrainsMono-Regular <code>#666666</code> | JetBrainsMono-Regular <code>#000000</code> |
| L22 · 12→12 | <code>]</code> | code block | JetBrainsMono-Regular <code>#666666</code> | JetBrainsMono-Regular <code>#000000</code> |
| L22 · 16→16 | <code>[</code> | code block | JetBrainsMono-Regular <code>#666666</code> | JetBrainsMono-Regular <code>#000000</code> |
| L22 · 21→21 | <code>]</code> | code block | JetBrainsMono-Regular <code>#666666</code> | JetBrainsMono-Regular <code>#000000</code> |
| L23 · 1→1 | <code>draw</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#697821</code> |
| L23 · 12→12 | <code>[</code> | code block | JetBrainsMono-Regular <code>#666666</code> | JetBrainsMono-Regular <code>#000000</code> |
| L23 · 45→45 | <code>]</code> | code block | JetBrainsMono-Regular <code>#666666</code> | JetBrainsMono-Regular <code>#000000</code> |
| L24 · 10→10 | <code>[</code> | code block | JetBrainsMono-Regular <code>#666666</code> | JetBrainsMono-Regular <code>#000000</code> |
| L24 · 43→43 | <code>]</code> | code block | JetBrainsMono-Regular <code>#666666</code> | JetBrainsMono-Regular <code>#000000</code> |
| L32 · 19→19 | <code>·</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |
| L33 · 18→18 | <code>·</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |
| L34 · 1→1 | <code>maximizing</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#008000</code> |

### Inline code and monospaced links with changed pixels or styling

Each occurrence is a contiguous aligned passage. The pixel test covers its old and new page coordinates, so movement or a nearby glyph can affect the result.

| Line · glyph | Inline passage | Use | Face/color on aligned characters | Changed pixels in area |
| --- | --- | --- | --- | --- |
| L2 · 69→69 | <code>-n!</code> | inline code | same | yes |
| L3 · 39→39 | <code>(-n)!</code> | inline code | same | yes |
| L3 · 46→46 | <code>-(n!)</code> | inline code | same | yes |
| L3 · 63→63 | <code>a ∘ b ∘ c</code> | inline code | same | yes |
| L4 · 58→58 | <code>(a ∘ b) ∘ c</code> | inline code | same | yes |
| L4 · 67→67 | <code>a ∘ (b ∘ c)</code> | inline code | same | yes |
| L5 · 47→47 | <code>plus(vararg x : Float) `+` : Float</code> | inline code | same | yes |
| L6 · 18→18 | <code>a + ··· + c</code> | inline code | same | yes |
| L6 · 41→41 | <code>plus(a,..., c)</code> | inline code | same | yes |
| L7 · 67→67 | <code>OperatorCategory</code> | inline code | same | yes |
| L11 · 71→71 | <code>@EqRel</code> | inline code | same | yes |
| L12 · 39→39 | <code>a &lt; b ≤ c</code> | inline code | same | yes |
| L12 · 60→60 | <code>(a &lt; b and b ≤ c)</code> | inline code | same | yes |
| L14 · 13→13 | <code>a - b - c</code> | inline code | same | yes |
| L14 · 32→32 | <code>(a - b) - c</code> | inline code | same | yes |
| L15 · 5→5 | <code>(+)</code> | inline code | same | yes |
| L15 · 37→37 | <code>a + b - c + d</code> | inline code | same | yes |
| L15 · 56→56 | <code>((a + b) - c) + d</code> | inline code | same | yes |
| L35 · 2→2 | <code>let</code> | inline code | same | yes |
| L37 · 12→12 | <code>?t</code> | inline code | same | yes |
| L37 · 59→59 | <code>let</code> | inline code | same | yes |
| L40 · 2→2 | <code>let</code> | inline code | same | yes |
| L40 · 25→25 | <code>try let</code> | inline code | same | yes |
| L45 · 6→6 | <code>a = c, b = d = 0</code> | inline code | same | yes |
| L45 · 48→48 | <code>x = c</code> | inline code | same | yes |
| L45 · 75→75 | <code>t</code> | inline code | same | yes |

### Vertical space between consecutive baselines

| Physical rows | Published pt | Rebuilt pt | Δ pt |
| --- | --- | --- | --- |
| L44 → L45 | 17.863 | 17.806 | -0.057 |
| L45 → L46 | 36.117 | 36.174 | 0.057 |

### Positions of aligned lines

The x and y columns give the first character’s horizontal origin and the line baseline. The Δx range covers all aligned characters in that row pair. A rewrapped row can occupy two entries.

| Published → rebuilt line | Published x/y, pt | Rebuilt x/y, pt | Δx min…max, pt | Δy min…max, pt | Δ effective size min…max, pt |
| --- | --- | --- | --- | --- | --- |
| L39 | 93.600 / 652.467 | 93.600 / 652.467 | -0.514 … 3.950 | 0.000 … 0.000 | -0.010 … -0.010 |
| L45 | 103.975 / 742.061 | 103.796 / 742.004 | -0.179 … 0.000 | -0.057 … 0.000 | 0.000 … 0.000 |

### Horizontal advances differing by at least 0.05 pt

Each entry measures the distance between two successive aligned nonspace character origins on the same line. The measurement includes the first character’s width and any intervening blank space.

| Line · glyphs old / new | Context | Includes blank space | Published pt | Rebuilt pt | Δ pt |
| --- | --- | --- | --- | --- | --- |
| L45 · 1–2 / 1–2 | <code>2Take a = c</code> | no | 3.669 | 3.848 | 0.179 |

## Page 3

[Published page](../../published/kotlin_academic.pdf#page=3) · [Rebuilt page](baseline/pdf/kotlin_academic.pdf#page=3) · [Side-by-side and difference mask](page-comparison.pdf#page=22)

### Vector artwork and footnote rules

| Object | Published left/top/right/bottom, pt | Rebuilt left/top/right/bottom, pt |
| --- | --- | --- |
| Footnote rule · path 1 | 93.600 / 719.226 / 256.828 / 719.226 | 93.600 / 719.395 / 256.828 / 719.395 |

### Changed hyperlink rectangles and destinations

Rectangles give left, top, right and bottom in page points. Named destinations use the coordinates stored in the PDF.

| Destination | Published rectangle | Rebuilt rectangle | Published PDF destination x/y | Rebuilt PDF destination x/y |
| --- | --- | --- | --- | --- |
| <code>Hfootnote.3</code> | 376.862 / 116.181 / 383.222 / 128.443 | 374.213 / 116.152 / 380.672 / 128.443 | 107.946 / 122.495 | 107.946 / 122.382 |
| <code>Hfootnote.4</code> | 348.867 / 128.066 / 355.226 / 140.398 | 348.538 / 128.037 / 354.996 / 140.398 | 107.946 / 112.751 | 107.946 / 112.695 |
| <code>Hfootnote.5</code> | 470.955 / 499.740 / 477.314 / 512.002 | 470.357 / 499.712 / 476.816 / 512.002 | 107.946 / 103.067 | 107.946 / 103.067 |
| <code>http://akuklev.github.io/kotlin_typeclasses.pdf</code> | 106.950 / 721.019 / 288.749 / 732.696 | 106.950 / 721.189 / 288.749 / 732.809 | — | — |
| <code>http://arend-lang.github.io/assets/lang-paper.pdf</code> | 106.950 / 730.703 / 297.038 / 742.439 | 106.950 / 730.816 / 297.397 / 742.496 | — | — |
| <code>http://april-lang.org</code> | 106.950 / 740.447 / 189.600 / 752.123 | 106.950 / 740.503 / 189.780 / 752.123 | — | — |

### Wording, punctuation and mathematical notation

| Line | Footnote marker | Published text and marker | Rebuilt text and marker |
| --- | --- | --- | --- |
| L2 | 3 | <code>… typeclasses we introduce elsewhere.³</code> | <code>… typeclasses we introduce elsewhere³.</code> |

- L14 drops the printed structure body `{ … }` after `AbMonoid<M>(::plus)`.
- L20 changes the extracted dot operator `⋅` (U+22C5, Latin Modern Math) to the middle dot `·` (U+00B7, CMSY10).
- L25 sets the two subscripts in `△A₁B'A₂` as Unicode subscript digits in JetBrains Mono. The original sets ordinary digits 1 and 2 below the baseline in Latin Modern Math. The original digit baseline is 487.136 pt at 6.974 pt effective size. The rebuilt baseline is 485.044 pt at 7.970 pt.
- L28 prints two additional grave accents as backtick delimiters and changes the curly apostrophe in “Pythagoras’ Theorem” to a straight apostrophe. Both versions place the following comment at the same horizontal position.
- L32, L33 and L39 contain five circle symbols. The original draws circles with Logix. Its PDF character map decodes those glyphs as U+0A37. The rebuilt PDF maps the visible circles to U+25EF. The stroke, font and, in the L32 comment, color change.

| Removed or replaced glyphs | Inserted or replacement glyphs |
| --- | --- |
| L14 · glyph 49 · <code>{ … }</code> (U+007B U+2026 U+007D) · JetBrainsMono-Regular <code>#000000</code> | — |
| L20 · glyph 71 · <code>⋅</code> (U+22C5) · LatinModernMath-Regular <code>#000000</code> | L20 · glyph 71 · <code>·</code> (U+00B7) · CMSY10 <code>#000000</code> |
| L25 · glyph 65 · <code>1</code> (U+0031) · LatinModernMath-Regular <code>#000000</code> | L25 · glyph 65 · <code>₁</code> (U+2081) · JetBrainsMono-Regular <code>#000000</code> |
| L25 · glyph 69 · <code>2</code> (U+0032) · LatinModernMath-Regular <code>#000000</code> | L25 · glyph 69 · <code>₂</code> (U+2082) · JetBrainsMono-Regular <code>#000000</code> |
| — | L28 · glyph 10 · <code>`</code> (U+0060) · JetBrainsMono-Regular <code>#1A177D</code> |
| L28 · glyph 20 · <code>’</code> (U+2019) · JetBrainsMono-Regular <code>#0000FF</code> | L28 · glyph 21 · <code>&#x27;</code> (U+0027) · JetBrainsMono-Regular <code>#1A177D</code> |
| — | L28 · glyph 29 · <code>`</code> (U+0060) · JetBrainsMono-Regular <code>#1A177D</code> |
| L32 · glyph 31 · <code>◯</code> (U+0A37) · Logix <code>#000000</code> | L32 · glyph 31 · <code>◯</code> (U+25EF) · JetBrainsMono-Italic <code>#3D7A7A</code> |
| L33 · glyph 8 · <code>◯</code> (U+0A37) · Logix <code>#000000</code> | L33 · glyph 8 · <code>◯</code> (U+25EF) · JetBrainsMono-Regular <code>#666666</code> |
| L33 · glyph 12 · <code>◯</code> (U+0A37) · Logix <code>#000000</code> | L33 · glyph 12 · <code>◯</code> (U+25EF) · JetBrainsMono-Regular <code>#666666</code> |
| L39 · glyph 10 · <code>◯</code> (U+0A37) · Logix <code>#000000</code> | L39 · glyph 10 · <code>◯</code> (U+25EF) · JetBrainsMono-Regular <code>#666666</code> |
| L39 · glyph 14 · <code>◯</code> (U+0A37) · Logix <code>#000000</code> | L39 · glyph 14 · <code>◯</code> (U+25EF) · JetBrainsMono-Regular <code>#666666</code> |

### Code indentation and spacing

21 of the 21 nonblank listing lines start at exactly the same x coordinate. 5 listing lines differ in characters or internal column spacing.

**L14** · [source L162](baseline/sources/academic.tex#L162)

```diff
-structure Module<R : Rig, this M> : AbMonoid<M>(::plus) { … }
+structure Module<R : Rig, this M> : AbMonoid<M>(::plus)
```

**L28** · [source L189](baseline/sources/academic.tex#L189)

```diff
-establish Pythagoras’ Theorem                           #   △AB…C nondeg. polygon
+establish `Pythagoras' Theorem`                         #   △AB…C nondeg. polygon
```

**L32** · [source L193](baseline/sources/academic.tex#L193)

```diff
-  take R on [OB⟩ with |OR| = |AO| + |OB|                #   ◯OR circle, [AB] segment
+  take R on [OB⟩ with |OR| = |AO| + |OB|                #   ◯OR  circle,  [AB] segment
```

1 → 2 spaces near <code>      #   ◯OR</code>. 1 → 2 spaces near <code>  ◯OR circle,</code>.

**L33** · [source L194](baseline/sources/academic.tex#L194)

```diff
-  take Q on ◯OP ∩ ◯OR with Q ≠ O
+  take Q on ◯OP ∩ ◯OR with Q ≠ O
```

**L39** · [source L202](baseline/sources/academic.tex#L202)

```diff
-  take P, Q on ◯AB ∩ ◯BA                                 take midpoint A' of [BC]
+  take P, Q on ◯AB ∩ ◯BA                                 take midpoint A' of [BC]
```

### Highlighting and typeface changes

| Line · glyph | Text | Use | Published | Rebuilt |
| --- | --- | --- | --- | --- |
| L8 · 10→10 | <code>Rig</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#0000FF</code> |
| L14 · 10→10 | <code>Module</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#0000FF</code> |
| L15 · 10→10 | <code>Algebra</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#0000FF</code> |
| L16 · 20→20 | <code>≡</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |
| L17 · 10→10 | <code>≡</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |
| L18 · 4→4 | <code>≡</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |
| L22 · 4→4 | <code>avg</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#0000FF</code> |
| L22 · 9→9 | <code>,</code> | code block | LatinModernMath-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#000000</code> |
| L28 · 10→11 | <code>Pythagoras</code> | code block | JetBrainsMono-Regular <code>#0000FF</code> | JetBrainsMono-Regular <code>#1A177D</code> |
| L28 · 21→22 | <code>Theorem</code> | code block | JetBrainsMono-Regular <code>#0000FF</code> | JetBrainsMono-Regular <code>#1A177D</code> |
| L28 · 28→30 | <code>#   △AB…C nondeg. polygon</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Italic <code>#3D7A7A</code> |
| L29 · 6→6 | <code>△</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |
| L29 · 14→14 | <code>∡</code> | code block | LatinModernMath-Regular <code>#000000</code> | LatinModernMath-Regular <code>#666666</code> |
| L29 · 24→24 | <code>#</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Italic <code>#3D7A7A</code> |
| L29 · 25→25 | <code>∡</code> | code block | LatinModernMath-Regular <code>#000000</code> | LatinModernMath-Regular <code>#3D7A7A</code> |
| L29 · 26→26 | <code>AOB angle,</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Italic <code>#3D7A7A</code> |
| L29 · 35→35 | <code>∠</code> | code block | LatinModernMath-Regular <code>#000000</code> | DejaVuSansMono <code>#3D7A7A</code> |
| L29 · 36→36 | <code>AOB wedge</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Italic <code>#3D7A7A</code> |
| L30 · 6→6 | <code>&#124;</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |
| L30 · 9→9 | <code>&#124;</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |
| L30 · 12→12 | <code>&#124;</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |
| L30 · 15→15 | <code>&#124;</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |
| L30 · 18→18 | <code>&#124;</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |
| L30 · 21→21 | <code>&#124;</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |
| L30 · 23→23 | <code>#   &#124;AB&#124; length, &#124;AB…C&#124; area</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Italic <code>#3D7A7A</code> |
| L31 · 8→8 | <code>[</code> | code block | JetBrainsMono-Regular <code>#666666</code> | JetBrainsMono-Regular <code>#000000</code> |
| L31 · 16→16 | <code>&#124;</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |
| L31 · 19→19 | <code>&#124;</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |
| L31 · 21→21 | <code>&#124;</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |
| L31 · 24→24 | <code>&#124;</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |
| L31 · 26→26 | <code>&#124;</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |
| L31 · 29→29 | <code>&#124;</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |
| L31 · 30→30 | <code>#</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Italic <code>#3D7A7A</code> |
| L31 · 31→31 | <code>[</code> | code block | JetBrainsMono-Regular <code>#666666</code> | JetBrainsMono-Italic <code>#3D7A7A</code> |
| L31 · 32→32 | <code>AB⟩ ray,    AB line</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Italic <code>#3D7A7A</code> |
| L32 · 8→8 | <code>[</code> | code block | JetBrainsMono-Regular <code>#666666</code> | JetBrainsMono-Regular <code>#000000</code> |
| L32 · 16→16 | <code>&#124;</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |
| L32 · 19→19 | <code>&#124;</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |
| L32 · 21→21 | <code>&#124;</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |
| L32 · 24→24 | <code>&#124;</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |
| L32 · 26→26 | <code>&#124;</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |
| L32 · 29→29 | <code>&#124;</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |
| L32 · 30→30 | <code>#</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Italic <code>#3D7A7A</code> |
| L32 · 32→32 | <code>OR circle,</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Italic <code>#3D7A7A</code> |
| L32 · 41→41 | <code>[</code> | code block | JetBrainsMono-Regular <code>#666666</code> | JetBrainsMono-Italic <code>#3D7A7A</code> |
| L32 · 42→42 | <code>AB</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Italic <code>#3D7A7A</code> |
| L32 · 44→44 | <code>]</code> | code block | JetBrainsMono-Regular <code>#666666</code> | JetBrainsMono-Italic <code>#3D7A7A</code> |
| L32 · 45→45 | <code>segment</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Italic <code>#3D7A7A</code> |
| L33 · 11→11 | <code>∩</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |
| L33 · 20→20 | <code>≠</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |
| L34 · 12→12 | <code>square</code> | code block | JetBrainsMono-Regular <code>#0000FF</code> | JetBrainsMono-Regular <code>#000000</code> |
| L34 · 20→20 | <code>#   X</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Italic <code>#3D7A7A</code> |
| L34 · 22→22 | <code>on</code> | code block | JetBrainsMono-Bold <code>#008000</code> | JetBrainsMono-Italic <code>#3D7A7A</code> |
| L34 · 24→24 | <code>/</code> | code block | JetBrainsMono-Regular <code>#666666</code> | JetBrainsMono-Italic <code>#3D7A7A</code> |
| L34 · 25→25 | <code>in</code> | code block | JetBrainsMono-Bold <code>#008000</code> | JetBrainsMono-Italic <code>#3D7A7A</code> |
| L34 · 27→27 | <code>/</code> | code block | JetBrainsMono-Regular <code>#666666</code> | JetBrainsMono-Italic <code>#3D7A7A</code> |
| L34 · 28→28 | <code>inside</code> | code block | JetBrainsMono-Bold <code>#008000</code> | JetBrainsMono-Italic <code>#3D7A7A</code> |
| L34 · 34→34 | <code>shape</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Italic <code>#3D7A7A</code> |
| L35 · 1→1 | <code>&#124;</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |
| L35 · 4→4 | <code>&#124;</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |
| L35 · 6→6 | <code>&#124;</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |
| L35 · 9→9 | <code>&#124;</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |
| L35 · 11→11 | <code>&#124;</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |
| L35 · 14→14 | <code>&#124;</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |
| L35 · 16→16 | <code>&#124;</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |
| L35 · 19→19 | <code>&#124;</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |
| L35 · 20→20 | <code>#   X</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Italic <code>#3D7A7A</code> |
| L35 · 22→22 | <code>on</code> | code block | JetBrainsMono-Bold <code>#008000</code> | JetBrainsMono-Italic <code>#3D7A7A</code> |
| L35 · 24→24 | <code>/</code> | code block | JetBrainsMono-Regular <code>#666666</code> | JetBrainsMono-Italic <code>#3D7A7A</code> |
| L35 · 25→25 | <code>inside</code> | code block | JetBrainsMono-Bold <code>#008000</code> | JetBrainsMono-Italic <code>#3D7A7A</code> |
| L35 · 31→31 | <code>ray</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Italic <code>#3D7A7A</code> |
| L35 · 34→34 | <code>/</code> | code block | JetBrainsMono-Regular <code>#666666</code> | JetBrainsMono-Italic <code>#3D7A7A</code> |
| L35 · 35→35 | <code>segment</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Italic <code>#3D7A7A</code> |
| L36 · 1→1 | <code>&#124;</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |
| L36 · 4→4 | <code>&#124;</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |
| L36 · 6→6 | <code>&#124;</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |
| L36 · 9→9 | <code>&#124;</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |
| L38 · 10→10 | <code>midpoint</code> | code block | JetBrainsMono-Regular <code>#0000FF</code> | JetBrainsMono-Regular <code>#000000</code> |
| L38 · 21→21 | <code>[</code> | code block | JetBrainsMono-Regular <code>#666666</code> | JetBrainsMono-Regular <code>#000000</code> |
| L38 · 24→24 | <code>]</code> | code block | JetBrainsMono-Regular <code>#666666</code> | JetBrainsMono-Regular <code>#000000</code> |
| L38 · 34→34 | <code>centroid</code> | code block | JetBrainsMono-Regular <code>#0000FF</code> | JetBrainsMono-Regular <code>#000000</code> |
| L39 · 13→13 | <code>∩</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |
| L39 · 21→21 | <code>midpoint</code> | code block | JetBrainsMono-Regular <code>#0000FF</code> | JetBrainsMono-Regular <code>#000000</code> |
| L39 · 30→30 | <code>&#x27;</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |
| L39 · 33→33 | <code>[</code> | code block | JetBrainsMono-Regular <code>#666666</code> | JetBrainsMono-Regular <code>#000000</code> |
| L39 · 36→36 | <code>]</code> | code block | JetBrainsMono-Regular <code>#666666</code> | JetBrainsMono-Regular <code>#000000</code> |
| L40 · 8→8 | <code>[</code> | code block | JetBrainsMono-Regular <code>#666666</code> | JetBrainsMono-Regular <code>#000000</code> |
| L40 · 11→11 | <code>]</code> | code block | JetBrainsMono-Regular <code>#666666</code> | JetBrainsMono-Regular <code>#000000</code> |
| L40 · 12→12 | <code>∩</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |
| L40 · 13→13 | <code>[</code> | code block | JetBrainsMono-Regular <code>#666666</code> | JetBrainsMono-Regular <code>#000000</code> |
| L40 · 16→16 | <code>]</code> | code block | JetBrainsMono-Regular <code>#666666</code> | JetBrainsMono-Regular <code>#000000</code> |
| L40 · 21→21 | <code>midpoint</code> | code block | JetBrainsMono-Regular <code>#0000FF</code> | JetBrainsMono-Regular <code>#000000</code> |
| L40 · 30→30 | <code>&#x27;</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |
| L40 · 33→33 | <code>[</code> | code block | JetBrainsMono-Regular <code>#666666</code> | JetBrainsMono-Regular <code>#000000</code> |
| L40 · 36→36 | <code>]</code> | code block | JetBrainsMono-Regular <code>#666666</code> | JetBrainsMono-Regular <code>#000000</code> |
| L41 · 8→8 | <code>[</code> | code block | JetBrainsMono-Regular <code>#666666</code> | JetBrainsMono-Regular <code>#000000</code> |
| L41 · 11→11 | <code>&#x27;</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |
| L41 · 12→12 | <code>]</code> | code block | JetBrainsMono-Regular <code>#666666</code> | JetBrainsMono-Regular <code>#000000</code> |
| L41 · 13→13 | <code>∩</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |
| L41 · 14→14 | <code>[</code> | code block | JetBrainsMono-Regular <code>#666666</code> | JetBrainsMono-Regular <code>#000000</code> |
| L41 · 17→17 | <code>&#x27;</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |
| L41 · 18→18 | <code>]</code> | code block | JetBrainsMono-Regular <code>#666666</code> | JetBrainsMono-Regular <code>#000000</code> |

### Inline code and monospaced links with changed pixels or styling

Each occurrence is a contiguous aligned passage. The pixel test covers its old and new page coordinates, so movement or a nearby glyph can affect the result.

| Line · glyph | Inline passage | Use | Face/color on aligned characters | Changed pixels in area |
| --- | --- | --- | --- | --- |
| L11 · 40→40 | <code>ℕ</code> | inline code | same | yes |
| L11 · 61→61 | <code>ℤ</code> | inline code | same | yes |
| L12 · 19→19 | <code>ℤ</code> | inline code | same | yes |
| L21 · 51→51 | <code>U+1D44E</code> | inline code | same | yes |
| L21 · 60→60 | <code>U+1D467</code> | inline code | same | yes |
| L24 · 78→78 | <code>`ABC`</code> | inline code | same | yes |
| L25 · 51→51 | <code>AB</code> | inline code | same | yes |
| L25 · 63→63 | <code>△A</code> | inline code | same | yes |
| L25 · 66→66 | <code>B&#x27;A</code> | inline code | same | yes |
| L27 · 72→72 | <code>APRiL</code> | inline code | same | yes |
| L42 · 2→2 | <code>http://akuklev.github.io/kotlin_typeclasses.pdf</code> | monospaced link | same | yes |
| L43 · 2→2 | <code>http://arend-lang.github.io/assets/lang-paper.pdf</code> | monospaced link | same | yes |
| L44 · 2→2 | <code>http://april-lang.org</code> | monospaced link | same | yes |
| L44 · 24→24 | <code>APRiL</code> | inline code | same | yes |

### Vertical space between consecutive baselines

| Physical rows | Published pt | Rebuilt pt | Δ pt |
| --- | --- | --- | --- |
| L41 → L42 | 40.579 | 40.692 | 0.113 |
| L42 → L43 | 9.743 | 9.687 | -0.056 |
| L43 → L44 | 9.684 | 9.627 | -0.057 |

### Positions of aligned lines

The x and y columns give the first character’s horizontal origin and the line baseline. The Δx range covers all aligned characters in that row pair. A rewrapped row can occupy two entries.

| Published → rebuilt line | Published x/y, pt | Rebuilt x/y, pt | Δx min…max, pt | Δy min…max, pt | Δ effective size min…max, pt |
| --- | --- | --- | --- | --- | --- |
| L2 | 93.222 / 125.394 | 93.222 / 125.394 | -0.493 … 3.966 | 0.000 … 0.000 | -0.010 … -0.010 |
| L3 | 93.600 / 137.349 | 93.600 / 137.349 | -0.329 … 0.264 | -0.029 … 0.000 | 0.000 … 0.000 |
| L22 | 93.600 / 437.223 | 93.600 / 437.223 | -1.140 … 2.337 | 0.000 … 0.000 | -1.992 … 0.000 |
| L25 | 93.600 / 485.044 | 93.600 / 485.044 | -0.703 … 0.064 | 0.000 … 0.000 | 0.000 … 0.000 |
| L27 | 93.600 / 508.954 | 93.600 / 508.954 | -0.597 … 0.000 | -0.028 … 0.000 | 0.000 … 0.000 |
| L28 | 93.600 / 526.887 | 93.600 / 526.887 | -0.001 … 4.782 | 0.000 … 0.000 | 0.000 … 0.000 |
| L29 | 93.600 / 538.842 | 93.600 / 538.842 | -0.000 … 1.550 | 0.000 … 0.000 | 0.000 … 0.996 |
| L32 | 103.164 / 574.707 | 103.164 / 574.707 | -2.481 … 5.639 | 0.000 … 0.000 | 0.000 … 0.000 |
| L33 | 103.164 / 586.662 | 103.164 / 586.662 | -4.961 … 0.000 | 0.000 … 0.000 | 0.000 … 0.000 |
| L39 | 103.164 / 664.371 | 103.164 / 664.371 | -4.962 … 0.000 | 0.000 … 0.000 | 0.000 … 0.000 |
| L42 | 103.975 / 728.860 | 103.796 / 728.973 | -0.179 … 0.000 | 0.113 … 0.169 | 0.000 … 0.000 |
| L43 | 103.975 / 738.603 | 103.796 / 738.660 | -0.179 … 0.357 | 0.057 … 0.113 | 0.000 … 0.000 |
| L44 | 103.975 / 748.287 | 103.796 / 748.287 | -0.179 … 0.180 | 0.000 … 0.056 | 0.000 … 0.000 |

### Horizontal advances differing by at least 0.05 pt

Each entry measures the distance between two successive aligned nonspace character origins on the same line. The measurement includes the first character’s width and any intervening blank space.

| Line · glyphs old / new | Context | Includes blank space | Published pt | Rebuilt pt | Δ pt |
| --- | --- | --- | --- | --- | --- |
| L3 · 48–49 / 48–49 | <code>he Arend4 langua</code> | no | 6.250 | 5.657 | -0.593 |
| L3 · 49–50 / 49–50 | <code>e Arend4 languag</code> | yes | 8.426 | 8.564 | 0.138 |
| L3 · 58–59 / 58–59 | <code>nguage. Type cla</code> | yes | 9.471 | 9.583 | 0.112 |
| L22 · 8–9 / 8–9 | <code>ef avg(𝑥, 𝑦) = 𝑥𝑦/</code> | no | 5.699 | 4.559 | -1.140 |
| L22 · 9–10 / 9–10 | <code>f avg(𝑥, 𝑦) = 𝑥𝑦/2</code> | yes | 6.087 | 9.564 | 3.477 |
| L22 · 10–11 / 10–11 | <code>avg(𝑥, 𝑦) = 𝑥𝑦/2</code> | no | 4.885 | 3.905 | -0.980 |
| L22 · 13–14 / 13–14 | <code>(𝑥, 𝑦) = 𝑥𝑦/2</code> | no | 5.699 | 4.559 | -1.140 |
| L22 · 14–15 / 14–15 | <code>𝑥, 𝑦) = 𝑥𝑦/2</code> | no | 4.881 | 3.905 | -0.976 |
| L25 · 2–3 / 2–3 | <code>It allows u</code> | yes | 8.231 | 8.170 | -0.061 |
| L25 · 8–9 / 8–9 | <code>t allows using th</code> | yes | 8.272 | 8.211 | -0.061 |
| L25 · 13–14 / 13–14 | <code>ws using the cust</code> | yes | 9.369 | 9.298 | -0.071 |
| L25 · 16–17 / 16–17 | <code>sing the customa</code> | yes | 8.790 | 8.729 | -0.061 |
| L25 · 25–26 / 25–26 | <code>stomary geometr</code> | yes | 9.654 | 9.583 | -0.071 |
| L25 · 34–35 / 34–35 | <code>ometric notatio</code> | yes | 8.790 | 8.729 | -0.061 |
| L25 · 42–43 / 42–43 | <code>otation for line</code> | yes | 9.938 | 9.867 | -0.071 |
| L25 · 45–46 / 45–46 | <code>tion for lines AB</code> | yes | 8.262 | 8.211 | -0.051 |
| L25 · 50–51 / 50–51 | <code>or lines AB, tria</code> | yes | 8.290 | 8.223 | -0.067 |
| L25 · 53–54 / 53–54 | <code>ines AB, triangl</code> | yes | 7.103 | 7.042 | -0.061 |
| L25 · 62–63 / 62–63 | <code>iangles △A1B&#x27;A2</code> | yes | 8.291 | 8.224 | -0.067 |
| L25 · 72–73 / 72–73 | <code>B&#x27;A2 and other</code> | yes | 9.928 | 9.867 | -0.061 |
| L27 · 76–77 / 76–77 | <code>of APRiL5:</code> | no | 5.380 | 4.783 | -0.597 |
| L27 · 77–78 / 77–78 | <code>f APRiL5:</code> | no | 4.367 | 4.466 | 0.099 |
| L29 · 14–15 / 14–15 | <code>OB with ∡AOB = ¼ tu</code> | no | 5.425 | 6.200 | 0.775 |
| L29 · 25–26 / 25–26 | <code>¼ turn                           # ∡AOB angl</code> | no | 5.426 | 6.201 | 0.775 |
| L29 · 35–36 / 35–36 | <code>angle, ∠AOB wedg</code> | no | 5.425 | 4.798 | -0.627 |
| L32 · 33–34 / 33–34 | <code>OB&#124;                # ◯OR circle,</code> | yes | 11.225 | 14.363 | 3.138 |
| L32 · 40–41 / 40–41 | <code>circle, [AB] seg</code> | yes | 9.365 | 14.346 | 4.982 |
| L42 · 1–2 / 1–2 | <code>3http://</code> | no | 3.971 | 4.150 | 0.179 |
| L43 · 1–2 / 1–2 | <code>4http://</code> | no | 3.971 | 4.150 | 0.179 |
| L43 · 14–15 / 14–15 | <code>/arend-lang.gi</code> | no | 4.144 | 4.323 | 0.179 |
| L43 · 41–42 / 41–42 | <code>s/lang-paper.p</code> | no | 4.144 | 4.323 | 0.179 |
| L44 · 1–2 / 1–2 | <code>5http://</code> | no | 3.971 | 4.150 | 0.179 |
| L44 · 14–15 / 14–15 | <code>/april-lang.or</code> | no | 4.144 | 4.323 | 0.179 |
