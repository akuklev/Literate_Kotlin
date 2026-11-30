# Structured resource management

This comparison covers the first Markdown edition, before the inline highlighting and prose revisions. [Current papers](../../README.md)

Page 4 removes a visible caret from `(w as? Writer.Open)^?.close()`. Six stage-diagram comments on the same page lose one space after `//`. On page 1 the DOI address gains a hyperlink and changes from black Latin Modern Roman to blue JetBrains Mono.

[Published PDF](../../published/kotlin_confinement.pdf) · [Rebuilt PDF](baseline/pdf/kotlin_confinement.pdf) · [Exact glyph measurements and masks](confinement.json.gz) · [Reading guide](README.md#how-to-read-the-measurements)

| Page | Visual comparison | Changed pixels | Page area | Listing glyph areas | Inline code areas | Monospaced links | Elsewhere |
| --- | --- | --- | --- | --- | --- | --- | --- |
| [1](#page-1) | [sheet 28](page-comparison.pdf#page=28) | 24,556 | 1.224% | 12,028 | 5,479 | 2,531 | 4,518 |
| [2](#page-2) | [sheet 29](page-comparison.pdf#page=29) | 23,542 | 1.174% | 19,831 | 3,711 | 0 | 0 |
| [3](#page-3) | [sheet 30](page-comparison.pdf#page=30) | 25,106 | 1.252% | 17,311 | 6,459 | 1,336 | 0 |
| [4](#page-4) | [sheet 31](page-comparison.pdf#page=31) | 34,204 | 1.705% | 15,343 | 5,141 | 3,710 | 10,010 |
| [5](#page-5) | [sheet 32](page-comparison.pdf#page=32) | 7,483 | 0.373% | 2,041 | 5,442 | 0 | 0 |
| [6](#page-6) | [sheet 33](page-comparison.pdf#page=33) | 28,982 | 1.445% | 22,474 | 86 | 0 | 6,422 |

## PDF file, fonts and navigation

The files contain 116,826 and 117,369 bytes respectively. The cross-reference tables contain 165 and 163 slots. File hashes, trailer contents, embedded font hashes, vector paths, image digests, bookmark destinations and link rectangles are in the measurement file.

| Metadata | Published | Rebuilt |
| --- | --- | --- |
| format | <code>PDF 1.5</code> | <code>PDF 1.7</code> |
| producer | <code>LuaTeX-1.18.0</code> | <code>LuaTeX-1.24.0</code> |

| Typeface with a version or availability change | Published | Rebuilt |
| --- | --- | --- |
| JetBrainsMono-Bold | Version 2.242 | Version 2.304 |
| JetBrainsMono-Italic | Version 2.242 | Version 2.304 |
| JetBrainsMono-Regular | Version 2.242 | Version 2.304 |

| Page | Hyperlink target change | Destination | Occurrences |
| --- | --- | --- | --- |
| 1 | added | <code>https://dl.acm.org/doi/10.1145/3371134</code> | 1 |

## Page 1

[Published page](../../published/kotlin_confinement.pdf#page=1) · [Rebuilt page](baseline/pdf/kotlin_confinement.pdf#page=1) · [Side-by-side and difference mask](page-comparison.pdf#page=28)

### Changed hyperlink rectangles and destinations

Rectangles give left, top, right and bottom in page points. Named destinations use the coordinates stored in the PDF.

| Destination | Published rectangle | Rebuilt rectangle | Published PDF destination x/y | Rebuilt PDF destination x/y |
| --- | --- | --- | --- | --- |
| <code>https://dl.acm.org/doi/10.1145/3371134</code> | — | 106.950 / 740.505 / 254.318 / 752.125 | — | — |

### Code indentation and spacing

16 of the 16 nonblank listing lines start at exactly the same x coordinate. Every displayed listing line also has the same characters and internal column spacing.

### Highlighting and typeface changes

| Line · glyph | Text | Use | Published | Rebuilt |
| --- | --- | --- | --- | --- |
| L12 · 1→1 | <code>file</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#008000</code> |
| L20 · 14→14 | <code>use</code> | code block | JetBrainsMono-Regular <code>#0000FF</code> | JetBrainsMono-Regular <code>#697821</code> |
| L22 · 1→1 | <code>file</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#008000</code> |
| L24 · 10→10 | <code>.</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |
| L48 · 2→2 | <code>https://dl.acm.org/doi/10.1145/3371134</code> | prose → monospaced link | LMRoman8-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#0000FF</code> |

### Inline code and monospaced links with changed pixels or styling

Each occurrence is a contiguous aligned passage. The pixel test covers its old and new page coordinates, so movement or a nearby glyph can affect the result.

| Line · glyph | Inline passage | Use | Face/color on aligned characters | Changed pixels in area |
| --- | --- | --- | --- | --- |
| L2 · 20→20 | <code>a@kuklev.com</code> | monospaced link | same | yes |
| L17 · 51→51 | <code>return@foo true</code> | inline code | same | yes |
| L19 · 31→31 | <code>borrow</code> | inline code | same | yes |
| L31 · 16→16 | <code>PrintWriter</code> | inline code | same | yes |
| L31 · 54→54 | <code>&quot;${i.th} asynchronous bottle</code> | inline code | same | yes |
| L32 · 1→1 | <code>of beer&quot;</code> | inline code | same | yes |
| L32 · 32→32 | <code>&quot;No more bottles of beer!&quot;</code> | inline code | same | yes |
| L33 · 31→31 | <code>launch</code> | inline code | same | yes |
| L34 · 25→25 | <code>it : PrintWriter</code> | inline code | same | yes |
| L36 · 65→65 | <code>val x = obj.Foo()</code> | inline code | same | yes |
| L38 · 9→9 | <code>x : HostObjectType.Foo</code> | inline code | same | yes |
| L39 · 30→30 | <code>x : obj.Foo</code> | inline code | same | yes |
| L40 · 22→22 | <code>obj.Foo</code> | inline code | same | yes |
| L40 · 51→51 | <code>obj</code> | inline code | same | yes |
| L41 · 35→35 | <code>(tmp as obj.Foo)</code> | inline code | same | yes |
| L41 · 66→66 | <code>obj</code> | inline code | same | yes |
| L42 · 44→44 | <code>obj</code> | inline code | same | yes |
| L43 · 29→29 | <code>obj.Foo</code> | inline code | same | yes |
| L43 · 52→52 | <code>obj</code> | inline code | same | yes |
| L44 · 23→23 | <code>Any</code> | inline code | same | yes |
| L44 · 37→37 | <code>obj.Foo</code> | inline code | same | yes |
| L46 · 49→49 | <code>obj</code> | inline code | same | yes |
| L48 · 2→2 | <code>https://dl.acm.org/doi/10.1145/3371134</code> | prose → monospaced link | changed | yes |

### Positions of aligned lines

The x and y columns give the first character’s horizontal origin and the line baseline. The Δx range covers all aligned characters in that row pair. A rewrapped row can occupy two entries.

| Published → rebuilt line | Published x/y, pt | Rebuilt x/y, pt | Δx min…max, pt | Δy min…max, pt | Δ effective size min…max, pt |
| --- | --- | --- | --- | --- | --- |
| L35 | 93.600 / 572.674 | 93.600 / 572.674 | -0.605 … 0.000 | 0.000 … 0.000 | 0.000 … 0.000 |
| L48 | 103.796 / 748.289 | 103.796 / 748.289 | -4.048 … 2.766 | 0.000 … 0.000 | -1.594 … 0.000 |

### Horizontal advances differing by at least 0.05 pt

Each entry measures the distance between two successive aligned nonspace character origins on the same line. The measurement includes the first character’s width and any intervening blank space.

| Line · glyphs old / new | Context | Includes blank space | Published pt | Rebuilt pt | Δ pt |
| --- | --- | --- | --- | --- | --- |
| L35 · 15–16 / 15–16 | <code>based on a recent</code> | yes | 8.299 | 8.240 | -0.059 |
| L35 · 32–33 / 32–33 | <code>roposed form of p</code> | yes | 8.299 | 8.240 | -0.059 |
| L35 · 52–53 / 52–53 | <code>pendent types wi</code> | yes | 6.659 | 6.600 | -0.059 |
| L35 · 61–62 / 61–62 | <code>pes with decidab</code> | yes | 8.299 | 8.240 | -0.059 |
| L35 · 80–81 / 80–81 | <code>typing.1</code> | no | 2.109 | 2.714 | 0.605 |
| L48 · 2–3 / 2–3 | <code>1https://</code> | no | 4.471 | 3.826 | -0.646 |
| L48 · 3–4 / 3–4 | <code>1https://d</code> | no | 3.292 | 3.826 | 0.534 |
| L48 · 4–5 / 4–5 | <code>1https://dl</code> | no | 3.292 | 3.826 | 0.534 |
| L48 · 5–6 / 5–6 | <code>1https://dl.</code> | no | 4.702 | 3.826 | -0.877 |
| L48 · 6–7 / 6–7 | <code>1https://dl.a</code> | no | 3.339 | 3.826 | 0.486 |
| L48 · 7–8 / 7–8 | <code>1https://dl.ac</code> | no | 2.351 | 3.826 | 1.474 |
| L48 · 8–9 / 8–9 | <code>https://dl.acm</code> | no | 4.232 | 3.826 | -0.406 |
| L48 · 9–10 / 9–10 | <code>ttps://dl.acm.</code> | no | 4.232 | 3.826 | -0.406 |
| L48 · 10–11 / 10–11 | <code>tps://dl.acm.o</code> | no | 4.702 | 3.826 | -0.877 |
| L48 · 11–12 / 11–12 | <code>ps://dl.acm.or</code> | no | 2.351 | 3.826 | 1.474 |
| L48 · 12–13 / 12–13 | <code>s://dl.acm.org</code> | no | 2.351 | 3.826 | 1.474 |
| L48 · 13–14 / 13–14 | <code>://dl.acm.org/</code> | no | 4.232 | 3.826 | -0.406 |
| L48 · 14–15 / 14–15 | <code>//dl.acm.org/d</code> | no | 3.762 | 3.826 | 0.064 |
| L48 · 15–16 / 15–16 | <code>/dl.acm.org/do</code> | no | 7.054 | 3.826 | -3.228 |
| L48 · 16–17 / 16–17 | <code>dl.acm.org/doi</code> | no | 2.351 | 3.826 | 1.474 |
| L48 · 17–18 / 17–18 | <code>l.acm.org/doi/</code> | no | 4.232 | 3.826 | -0.406 |
| L48 · 18–19 / 18–19 | <code>.acm.org/doi/1</code> | no | 3.300 | 3.826 | 0.526 |
| L48 · 19–20 / 19–20 | <code>acm.org/doi/10</code> | no | 4.232 | 3.826 | -0.406 |
| L48 · 20–21 / 20–21 | <code>cm.org/doi/10.</code> | no | 4.232 | 3.826 | -0.406 |
| L48 · 21–22 / 21–22 | <code>m.org/doi/10.1</code> | no | 4.702 | 3.826 | -0.877 |
| L48 · 22–23 / 22–23 | <code>.org/doi/10.11</code> | no | 4.232 | 3.826 | -0.406 |
| L48 · 23–24 / 23–24 | <code>org/doi/10.114</code> | no | 2.351 | 3.826 | 1.474 |
| L48 · 24–25 / 24–25 | <code>rg/doi/10.1145</code> | no | 4.232 | 3.826 | -0.406 |
| L48 · 25–26 / 25–26 | <code>g/doi/10.1145/</code> | no | 4.232 | 3.826 | -0.406 |
| L48 · 26–27 / 26–27 | <code>/doi/10.1145/3</code> | no | 4.232 | 3.826 | -0.406 |
| L48 · 27–28 / 27–28 | <code>doi/10.1145/33</code> | no | 2.351 | 3.826 | 1.474 |
| L48 · 28–29 / 28–29 | <code>oi/10.1145/337</code> | no | 4.232 | 3.826 | -0.406 |
| L48 · 29–30 / 29–30 | <code>i/10.1145/3371</code> | no | 4.232 | 3.826 | -0.406 |
| L48 · 30–31 / 30–31 | <code>/10.1145/33711</code> | no | 4.232 | 3.826 | -0.406 |
| L48 · 31–32 / 31–32 | <code>10.1145/337113</code> | no | 4.232 | 3.826 | -0.406 |
| L48 · 32–33 / 32–33 | <code>0.1145/3371134</code> | no | 4.232 | 3.826 | -0.406 |
| L48 · 33–34 / 33–34 | <code>.1145/3371134</code> | no | 4.232 | 3.826 | -0.406 |
| L48 · 34–35 / 34–35 | <code>1145/3371134</code> | no | 4.232 | 3.826 | -0.406 |
| L48 · 35–36 / 35–36 | <code>145/3371134</code> | no | 4.232 | 3.826 | -0.406 |
| L48 · 36–37 / 36–37 | <code>45/3371134</code> | no | 4.232 | 3.826 | -0.406 |
| L48 · 37–38 / 37–38 | <code>5/3371134</code> | no | 4.232 | 3.826 | -0.406 |
| L48 · 38–39 / 38–39 | <code>/3371134</code> | no | 4.232 | 3.826 | -0.406 |

## Page 2

[Published page](../../published/kotlin_confinement.pdf#page=2) · [Rebuilt page](baseline/pdf/kotlin_confinement.pdf#page=2) · [Side-by-side and difference mask](page-comparison.pdf#page=29)

### Code indentation and spacing

23 of the 23 nonblank listing lines start at exactly the same x coordinate. Every displayed listing line also has the same characters and internal column spacing.

### Highlighting and typeface changes

| Line · glyph | Text | Use | Published | Rebuilt |
| --- | --- | --- | --- | --- |
| L3 · 7→7 | <code>coroutineScope</code> | code block | JetBrainsMono-Regular <code>#0000FF</code> | JetBrainsMono-Regular <code>#000000</code> |
| L4 · 7→7 | <code>async</code> | code block | JetBrainsMono-Regular <code>#0000FF</code> | JetBrainsMono-Regular <code>#000000</code> |
| L18 · 7→7 | <code>foo</code> | code block | JetBrainsMono-Regular <code>#0000FF</code> | JetBrainsMono-Regular <code>#000000</code> |
| L22 · 7→7 | <code>foo</code> | code block | JetBrainsMono-Regular <code>#0000FF</code> | JetBrainsMono-Regular <code>#000000</code> |
| L23 · 10→10 | <code>*</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |
| L23 · 26→26 | <code>foo</code> | code block | JetBrainsMono-Regular <code>#0000FF</code> | JetBrainsMono-Regular <code>#000000</code> |
| L24 · 17→17 | <code>*</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |
| L24 · 33→33 | <code>foo</code> | code block | JetBrainsMono-Regular <code>#0000FF</code> | JetBrainsMono-Regular <code>#000000</code> |
| L36 · 13→13 | <code>iterate</code> | code block | JetBrainsMono-Regular <code>#0000FF</code> | JetBrainsMono-Regular <code>#000000</code> |
| L39 · 16→16 | <code>xFE</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |

### Inline code and monospaced links with changed pixels or styling

Each occurrence is a contiguous aligned passage. The pixel test covers its old and new page coordinates, so movement or a nearby glyph can affect the result.

| Line · glyph | Inline passage | Use | Face/color on aligned characters | Changed pixels in area |
| --- | --- | --- | --- | --- |
| L1 · 30→30 | <code>CoroutineScope</code> | inline code | same | yes |
| L12 · 15→15 | <code>coroutineScope</code> | inline code | same | yes |
| L12 · 55→55 | <code>cs</code> | inline code | same | yes |
| L13 · 4→4 | <code>launch</code> | inline code | same | yes |
| L13 · 48→48 | <code>cs.Coroutine&lt;Unit&gt;</code> | inline code | same | yes |
| L14 · 25→25 | <code>cs</code> | inline code | same | yes |
| L15 · 15→15 | <code>cs</code> | inline code | same | yes |
| L15 · 43→43 | <code>it : PrintWriter</code> | inline code | same | yes |
| L17 · 21→21 | <code>Deferred&lt;T&gt;</code> | inline code | same | yes |
| L19 · 29→29 | <code>cs.Deferred&lt;T&gt;</code> | inline code | same | yes |
| L19 · 65→65 | <code>cs</code> | inline code | same | yes |
| L25 · 16→16 | <code>cs</code> | inline code | same | yes |
| L26 · 1→1 | <code>cs</code> | inline code | same | yes |
| L27 · 53→53 | <code>cs</code> | inline code | same | yes |
| L28 · 74→74 | <code>x</code> | inline code | same | yes |
| L42 · 7→7 | <code>clear()</code> | inline code | same | yes |
| L42 · 17→17 | <code>iterate()</code> | inline code | same | yes |

## Page 3

[Published page](../../published/kotlin_confinement.pdf#page=3) · [Rebuilt page](baseline/pdf/kotlin_confinement.pdf#page=3) · [Side-by-side and difference mask](page-comparison.pdf#page=30)

### Code indentation and spacing

23 of the 23 nonblank listing lines start at exactly the same x coordinate. Every displayed listing line also has the same characters and internal column spacing.

### Highlighting and typeface changes

| Line · glyph | Text | Use | Published | Rebuilt |
| --- | --- | --- | --- | --- |
| L35 · 19→19 | <code>iterate</code> | code block | JetBrainsMono-Regular <code>#0000FF</code> | JetBrainsMono-Regular <code>#000000</code> |
| L39 · 7→7 | <code>iterate</code> | code block | JetBrainsMono-Regular <code>#0000FF</code> | JetBrainsMono-Regular <code>#000000</code> |
| L45 · 10→10 | <code>.</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |

### Inline code and monospaced links with changed pixels or styling

Each occurrence is a contiguous aligned passage. The pixel test covers its old and new page coordinates, so movement or a nearby glyph can affect the result.

| Line · glyph | Inline passage | Use | Face/color on aligned characters | Changed pixels in area |
| --- | --- | --- | --- | --- |
| L2 · 70→70 | <code>val r2 = r</code> | inline code | same | yes |
| L4 · 1→1 | <code>object</code> | inline code | same | yes |
| L18 · 4→4 | <code>Buffer</code> | inline code | same | yes |
| L18 · 61→61 | <code>iterate()</code> | inline code | same | yes |
| L19 · 48→48 | <code>buffer.iterate()</code> | inline code | same | yes |
| L19 · 72→72 | <code>buffer</code> | inline code | same | yes |
| L20 · 19→19 | <code>buffer.iterate()</code> | inline code | same | yes |
| L20 · 41→41 | <code>buffer.clear()</code> | inline code | same | yes |
| L22 · 1→1 | <code>https://docs.scala-lang.org/tour/self-types.html</code> | monospaced link | same | yes |
| L23 · 70→70 | <code>Foo</code> | inline code | same | yes |
| L24 · 7→7 | <code>Base</code> | inline code | same | yes |
| L24 · 31→31 | <code>Base</code> | inline code | same | yes |
| L24 · 66→66 | <code>Base</code> | inline code | same | yes |
| L25 · 39→39 | <code>mixin interface Base.Foo {…}</code> | inline code | same | yes |
| L26 · 17→17 | <code>Bar</code> | inline code | same | yes |
| L26 · 50→50 | <code>Bar</code> | inline code | same | yes |
| L27 · 29→29 | <code>Bar</code> | inline code | same | yes |
| L27 · 48→48 | <code>with</code> | inline code | same | yes |
| L27 · 61→61 | <code>Bar(…) with Foo</code> | inline code | same | yes |
| L28 · 56→56 | <code>borrow&lt;BorrowingMode&gt;</code> | inline code | same | yes |
| L30 · 14→14 | <code>BorrowingMode</code> | inline code | same | yes |
| L42 · 12→12 | <code>buffer.iterate {…}</code> | inline code | same | yes |
| L42 · 35→35 | <code>buffer.iterate {…}</code> | inline code | same | yes |

## Page 4

[Published page](../../published/kotlin_confinement.pdf#page=4) · [Rebuilt page](baseline/pdf/kotlin_confinement.pdf#page=4) · [Side-by-side and difference mask](page-comparison.pdf#page=31)

### Vector artwork and footnote rules

| Object | Published left/top/right/bottom, pt | Rebuilt left/top/right/bottom, pt |
| --- | --- | --- |
| Footnote rule · path 1 | 93.600 / 727.767 / 256.828 / 727.767 | 93.600 / 738.711 / 256.828 / 738.711 |

### Changed hyperlink rectangles and destinations

Rectangles give left, top, right and bottom in page points. Named destinations use the coordinates stored in the PDF.

| Destination | Published rectangle | Rebuilt rectangle | Published PDF destination x/y | Rebuilt PDF destination x/y |
| --- | --- | --- | --- | --- |
| <code>Hfootnote.2</code> | 212.355 / 474.858 / 218.814 / 487.149 | 211.867 / 474.858 / 218.325 / 487.149 | 107.946 / 114.010 | 107.946 / 103.066 |
| <code>https://kotlinlang.org/docs/type-safe-builders.html</code> | 304.574 / 729.560 / 502.672 / 741.180 | 304.574 / 740.504 / 502.672 / 752.124 | — | — |

### Wording, punctuation and mathematical notation

- L18 removes a visible caret from `(w as? Writer.Open)^?.close()`. The published page shows the caret between the closing parenthesis and the safe call. This glyph has an inked outline.

| Removed or replaced glyphs | Inserted or replacement glyphs |
| --- | --- |
| L18 · glyph 20 · <code>^</code> (U+005E) · JetBrainsMono-Regular <code>#000000</code> | — |

### Code indentation and spacing

20 of the 20 nonblank listing lines start at exactly the same x coordinate. 6 listing lines differ in characters or internal column spacing.

**L37** · [source L274](baseline/sources/confinement.tex#L274)

```diff
-    finish<AwaitsBody>                                         //  │
+    finish<AwaitsBody>                                         // │
```

2 → 1 spaces near <code>          //</code>.

**L38** · [source L275](baseline/sources/confinement.tex#L275)

```diff
-    fun head(block : Head.()-> Unit) = initTag(Head(), block)  //  │  head { ... }
+    fun head(block : Head.()-> Unit) = initTag(Head(), block)  // │  head { ... }
```

2 → 1 spaces near <code>, block)  //</code>.

**L39** · [source L276](baseline/sources/confinement.tex#L276)

```diff
-  }                                                            //  ↓
+  }                                                            // ↓
```

2 → 1 spaces near <code>          //</code>.

**L41** · [source L278](baseline/sources/confinement.tex#L278)

```diff
-    finish                                                     //  │
+    finish                                                     // │
```

2 → 1 spaces near <code>          //</code>.

**L42** · [source L279](baseline/sources/confinement.tex#L279)

```diff
-    fun body(block : Body.()-> Unit) = initTag(Body(), block)  //  │  body { ... }
+    fun body(block : Body.()-> Unit) = initTag(Body(), block)  // │  body { ... }
```

2 → 1 spaces near <code>, block)  //</code>.

**L43** · [source L280](baseline/sources/confinement.tex#L280)

```diff
-  }                                                            //  ↓
+  }                                                            // ↓
```

2 → 1 spaces near <code>          //</code>.

### Highlighting and typeface changes

| Line · glyph | Text | Use | Published | Rebuilt |
| --- | --- | --- | --- | --- |
| L5 · 1→1 | <code>finish</code> | code block | JetBrainsMono-Bold <code>#008000</code> | JetBrainsMono-Regular <code>#000000</code> |
| L6 · 1→1 | <code>finish</code> | code block | JetBrainsMono-Bold <code>#008000</code> | JetBrainsMono-Regular <code>#000000</code> |
| L8 · 1→1 | <code>finish</code> | code block | JetBrainsMono-Bold <code>#008000</code> | JetBrainsMono-Regular <code>#000000</code> |
| L8 · 7→7 | <code>?</code> | code block | JetBrainsMono-Bold <code>#008000</code> | JetBrainsMono-Regular <code>#666666</code> |
| L9 · 1→1 | <code>finish</code> | code block | JetBrainsMono-Bold <code>#008000</code> | JetBrainsMono-Regular <code>#000000</code> |
| L36 · 1→1 | <code>finish</code> | code block | JetBrainsMono-Bold <code>#008000</code> | JetBrainsMono-Regular <code>#000000</code> |
| L36 · 7→7 | <code>?</code> | code block | JetBrainsMono-Bold <code>#008000</code> | JetBrainsMono-Regular <code>#666666</code> |
| L37 · 1→1 | <code>finish</code> | code block | JetBrainsMono-Bold <code>#008000</code> | JetBrainsMono-Regular <code>#000000</code> |
| L40 · 1→1 | <code>finish</code> | code block | JetBrainsMono-Bold <code>#008000</code> | JetBrainsMono-Regular <code>#000000</code> |
| L40 · 7→7 | <code>?</code> | code block | JetBrainsMono-Bold <code>#008000</code> | JetBrainsMono-Regular <code>#666666</code> |
| L41 · 1→1 | <code>finish</code> | code block | JetBrainsMono-Bold <code>#008000</code> | JetBrainsMono-Regular <code>#000000</code> |

### Inline code and monospaced links with changed pixels or styling

Each occurrence is a contiguous aligned passage. The pixel test covers its old and new page coordinates, so movement or a nearby glyph can affect the result.

| Line · glyph | Inline passage | Use | Face/color on aligned characters | Changed pixels in area |
| --- | --- | --- | --- | --- |
| L11 · 2→2 | <code>OneshotFunction</code> | inline code | same | yes |
| L11 · 52→52 | <code>invoke()</code> | inline code | same | yes |
| L12 · 18→18 | <code>invoke()</code> | inline code | same | yes |
| L12 · 64→64 | <code>OnceFunction</code> | inline code | same | yes |
| L13 · 18→18 | <code>invoke()</code> | inline code | same | yes |
| L17 · 57→57 | <code>(w as Writer.Open).write()</code> | inline code | same | yes |
| L18 · 3→3 | <code>(w as? Writer.Open)</code> | inline code | same | yes |
| L18 · 21→20 | <code>?.close()</code> | inline code | same | yes |
| L23 · 60→60 | <code>finish</code> | inline code | same | yes |
| L25 · 50→50 | <code>borrow</code> | inline code | same | yes |
| L45 · 26→26 | <code>Html</code> | inline code | same | yes |
| L45 · 41→41 | <code>Tag(&quot;html&quot;)</code> | inline code | same | yes |
| L46 · 7→7 | <code>AwaitsHead</code> | inline code | same | yes |
| L46 · 20→20 | <code>AwaitsBody</code> | inline code | same | yes |
| L46 · 43→43 | <code>head()</code> | inline code | same | yes |
| L46 · 52→52 | <code>body()</code> | inline code | same | yes |
| L47 · 49→49 | <code>https://kotlinlang.org/docs/type-safe-builders.html</code> | monospaced link | same | yes |

### Vertical space between consecutive baselines

| Physical rows | Published pt | Rebuilt pt | Δ pt |
| --- | --- | --- | --- |
| L46 → L47 | 17.807 | 28.752 | 10.945 |
| L47 → L48 | 40.834 | 29.889 | -10.945 |

### Positions of aligned lines

The x and y columns give the first character’s horizontal origin and the line baseline. The Δx range covers all aligned characters in that row pair. A rewrapped row can occupy two entries.

| Published → rebuilt line | Published x/y, pt | Rebuilt x/y, pt | Δx min…max, pt | Δy min…max, pt | Δ effective size min…max, pt |
| --- | --- | --- | --- | --- | --- |
| L18 | 93.600 / 334.661 | 93.600 / 334.661 | -4.782 … 0.000 | 0.000 … 0.000 | 0.000 … 0.000 |
| L29 | 93.600 / 484.100 | 93.600 / 484.100 | -0.488 … 0.107 | 0.000 … 0.000 | 0.000 … 0.005 |
| L37 | 112.729 / 603.652 | 112.729 / 603.652 | -4.782 … 0.000 | 0.000 … 0.000 | 0.000 … 0.000 |
| L38 | 112.729 / 616.763 | 112.729 / 616.763 | -4.782 … 0.000 | 0.000 … 0.000 | 0.000 … 0.000 |
| L39 | 103.164 / 628.718 | 103.164 / 628.718 | -4.782 … 0.000 | 0.000 … 0.000 | 0.000 … 0.000 |
| L41 | 112.729 / 652.628 | 112.729 / 652.628 | -4.782 … 0.000 | 0.000 … 0.000 | 0.000 … 0.000 |
| L42 | 112.729 / 665.739 | 112.729 / 665.739 | -4.782 … 0.000 | 0.000 … 0.000 | 0.000 … 0.000 |
| L43 | 103.164 / 677.694 | 103.164 / 677.694 | -4.782 … 0.000 | 0.000 … 0.000 | 0.000 … 0.000 |
| L47 | 103.796 / 737.344 | 103.796 / 748.289 | 0.000 … 0.000 | 10.945 … 10.945 | 0.000 … 0.000 |

### Horizontal advances differing by at least 0.05 pt

Each entry measures the distance between two successive aligned nonspace character origins on the same line. The measurement includes the first character’s width and any intervening blank space.

| Line · glyphs old / new | Context | Includes blank space | Published pt | Rebuilt pt | Δ pt |
| --- | --- | --- | --- | --- | --- |
| L29 · 22–23 / 22–23 | <code>uilder.2 It prov</code> | no | 3.364 | 2.770 | -0.595 |
| L37 · 20–21 / 20–21 | <code>Body&gt;                                         //  │</code> | yes | 14.346 | 9.564 | -4.782 |
| L38 · 52–53 / 52–53 | <code>lock)  //  │  head { .</code> | yes | 14.346 | 9.564 | -4.782 |
| L39 · 3–4 / 3–4 | <code>}                                                            //  ↓</code> | yes | 14.346 | 9.564 | -4.782 |
| L41 · 8–9 / 8–9 | <code>inish                                                     //  │</code> | yes | 14.346 | 9.564 | -4.782 |
| L42 · 52–53 / 52–53 | <code>lock)  //  │  body { .</code> | yes | 14.346 | 9.564 | -4.782 |
| L43 · 3–4 / 3–4 | <code>}                                                            //  ↓</code> | yes | 14.346 | 9.564 | -4.782 |

## Page 5

[Published page](../../published/kotlin_confinement.pdf#page=5) · [Rebuilt page](baseline/pdf/kotlin_confinement.pdf#page=5) · [Side-by-side and difference mask](page-comparison.pdf#page=32)

### Code indentation and spacing

5 of the 5 nonblank listing lines start at exactly the same x coordinate. Every displayed listing line also has the same characters and internal column spacing.

### Highlighting and typeface changes

All aligned text on this page retains its font-face name and RGB color.

### Inline code and monospaced links with changed pixels or styling

Each occurrence is a contiguous aligned passage. The pixel test covers its old and new page coordinates, so movement or a nearby glyph can affect the result.

| Line · glyph | Inline passage | Use | Face/color on aligned characters | Changed pixels in area |
| --- | --- | --- | --- | --- |
| L1 · 43→43 | <code>finish</code> | inline code | same | yes |
| L2 · 3→3 | <code>head()</code> | inline code | same | yes |
| L2 · 45→45 | <code>finish&lt;AwaitsBody&gt;</code> | inline code | same | yes |
| L4 · 1→1 | <code>AwaitsBody</code> | inline code | same | yes |
| L4 · 31→31 | <code>body()</code> | inline code | same | yes |
| L5 · 1→1 | <code>Html</code> | inline code | same | yes |
| L5 · 65→65 | <code>Tag</code> | inline code | same | yes |
| L6 · 45→45 | <code>with</code> | inline code | same | yes |
| L9 · 12→12 | <code>html</code> | inline code | same | yes |
| L9 · 50→50 | <code>Html.AwaitsHead</code> | inline code | same | yes |
| L15 · 13→13 | <code>finish&lt;NextStage&gt;</code> | inline code | same | yes |
| L16 · 67→67 | <code>finish&lt;*&gt;</code> | inline code | same | yes |
| L18 · 9→9 | <code>finish&lt;NextStage&gt;</code> | inline code | same | yes |
| L18 · 75→75 | <code>NextStage</code> | inline code | same | yes |
| L19 · 12→12 | <code>finish&lt;*&gt;</code> | inline code | same | yes |
| L21 · 10→10 | <code>finish&lt;*&gt;</code> | inline code | same | yes |
| L21 · 61→61 | <code>unsafe</code> | inline code | same | yes |
| L24 · 17→17 | <code>finish</code> | inline code | same | yes |
| L26 · 13→13 | <code>finish</code> | inline code | same | yes |
| L26 · 46→46 | <code>finish&lt;NextState&gt;</code> | inline code | same | yes |
| L28 · 1→1 | <code>finish</code> | inline code | same | yes |
| L28 · 10→10 | <code>finish?</code> | inline code | same | yes |
| L28 · 60→60 | <code>finish { … }</code> | inline code | same | yes |
| L29 · 6→6 | <code>finish ()-&gt; Unit</code> | inline code | same | yes |
| L37 · 6→6 | <code>init&lt;SomeStage&gt; { … }</code> | inline code | same | yes |

## Page 6

[Published page](../../published/kotlin_confinement.pdf#page=6) · [Rebuilt page](baseline/pdf/kotlin_confinement.pdf#page=6) · [Side-by-side and difference mask](page-comparison.pdf#page=33)

### Code indentation and spacing

30 of the 30 nonblank listing lines start at exactly the same x coordinate. Every displayed listing line also has the same characters and internal column spacing.

### Highlighting and typeface changes

| Line · glyph | Text | Use | Published | Rebuilt |
| --- | --- | --- | --- | --- |
| L8 · 10→10 | <code>pure</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#008000</code> |
| L11 · 26→26 | <code>value</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#008000</code> |
| L14 · 7→7 | <code>varScope</code> | code block | JetBrainsMono-Regular <code>#0000FF</code> | JetBrainsMono-Regular <code>#000000</code> |
| L19 · 1→1 | <code>..</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |
| L19 · 24→24 | <code>with</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#008000</code> |
| L21 · 1→1 | <code>..</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |
| L26 · 43→43 | <code>with</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#008000</code> |
| L30 · 1→1 | <code>finish</code> | code block | JetBrainsMono-Bold <code>#008000</code> | JetBrainsMono-Regular <code>#000000</code> |
| L30 · 7→7 | <code>?</code> | code block | JetBrainsMono-Bold <code>#008000</code> | JetBrainsMono-Regular <code>#666666</code> |
| L31 · 1→1 | <code>finish</code> | code block | JetBrainsMono-Bold <code>#008000</code> | JetBrainsMono-Regular <code>#000000</code> |
| L31 · 20→20 | <code>use</code> | code block | JetBrainsMono-Regular <code>#0000FF</code> | JetBrainsMono-Regular <code>#000000</code> |
| L31 · 30→30 | <code>finish</code> | code block | JetBrainsMono-Bold <code>#008000</code> | JetBrainsMono-Regular <code>#000000</code> |
| L31 · 37→37 | <code>finish</code> | code block | JetBrainsMono-Bold <code>#008000</code> | JetBrainsMono-Regular <code>#000000</code> |

### Inline code and monospaced links with changed pixels or styling

Each occurrence is a contiguous aligned passage. The pixel test covers its old and new page coordinates, so movement or a nearby glyph can affect the result.

| Line · glyph | Inline passage | Use | Face/color on aligned characters | Changed pixels in area |
| --- | --- | --- | --- | --- |
| L23 · 51→51 | <code>Var</code> | inline code | same | yes |

### Positions of aligned lines

The x and y columns give the first character’s horizontal origin and the line baseline. The Δx range covers all aligned characters in that row pair. A rewrapped row can occupy two entries.

| Published → rebuilt line | Published x/y, pt | Rebuilt x/y, pt | Δx min…max, pt | Δy min…max, pt | Δ effective size min…max, pt |
| --- | --- | --- | --- | --- | --- |
| L47 | 93.600 / 738.645 | 93.600 / 738.645 | 0.000 … 4.670 | 0.000 … 0.000 | 0.060 … 0.060 |

### Horizontal advances differing by at least 0.05 pt

Each entry measures the distance between two successive aligned nonspace character origins on the same line. The measurement includes the first character’s width and any intervening blank space.

| Line · glyphs old / new | Context | Includes blank space | Published pt | Rebuilt pt | Δ pt |
| --- | --- | --- | --- | --- | --- |
| L47 · 1–2 / 1–2 | <code>concurre</code> | no | 4.370 | 4.423 | 0.053 |
| L47 · 2–3 / 2–3 | <code>concurren</code> | no | 4.922 | 4.981 | 0.060 |
| L47 · 3–4 / 3–4 | <code>concurrent</code> | no | 5.473 | 5.539 | 0.066 |
| L47 · 4–5 / 4–5 | <code>concurrent m</code> | no | 4.370 | 4.423 | 0.053 |
| L47 · 5–6 / 5–6 | <code>concurrent mu</code> | no | 5.473 | 5.539 | 0.066 |
| L47 · 8–9 / 8–9 | <code>oncurrent mutab</code> | no | 4.370 | 4.423 | 0.053 |
| L47 · 9–10 / 9–10 | <code>ncurrent mutabl</code> | no | 5.197 | 5.260 | 0.063 |
| L47 · 10–11 / 10–11 | <code>current mutable</code> | yes | 7.117 | 7.193 | 0.076 |
| L47 · 11–12 / 11–12 | <code>urrent mutable c</code> | no | 7.924 | 8.020 | 0.096 |
| L47 · 12–13 / 12–13 | <code>rrent mutable co</code> | no | 5.473 | 5.539 | 0.066 |
| L47 · 14–15 / 14–15 | <code>ent mutable coll</code> | no | 4.922 | 4.981 | 0.060 |
| L47 · 15–16 / 15–16 | <code>nt mutable colle</code> | no | 5.473 | 5.539 | 0.066 |
| L47 · 17–18 / 17–18 | <code>mutable collect</code> | yes | 7.668 | 7.741 | 0.073 |
| L47 · 18–19 / 18–19 | <code>utable collecti</code> | no | 4.370 | 4.423 | 0.053 |
| L47 · 19–20 / 19–20 | <code>table collectio</code> | no | 4.922 | 4.981 | 0.060 |
| L47 · 22–23 / 22–23 | <code>le collections a</code> | no | 4.370 | 4.423 | 0.053 |
| L47 · 23–24 / 23–24 | <code>e collections an</code> | no | 4.370 | 4.423 | 0.053 |
| L47 · 26–27 / 26–27 | <code>llections and he</code> | no | 4.922 | 4.981 | 0.060 |
| L47 · 27–28 / 27–28 | <code>lections and hea</code> | no | 5.473 | 5.539 | 0.066 |
| L47 · 28–29 / 28–29 | <code>ections and heap</code> | yes | 7.176 | 7.243 | 0.067 |
| L47 · 29–30 / 29–30 | <code>ctions and heaps</code> | no | 4.922 | 4.981 | 0.060 |
| L47 · 30–31 / 30–31 | <code>tions and heaps s</code> | no | 5.473 | 5.539 | 0.066 |
| L47 · 31–32 / 31–32 | <code>ions and heaps su</code> | yes | 8.780 | 8.857 | 0.077 |
| L47 · 32–33 / 32–33 | <code>ons and heaps sup</code> | no | 5.473 | 5.539 | 0.066 |
| L47 · 33–34 / 33–34 | <code>ns and heaps supp</code> | no | 4.370 | 4.423 | 0.053 |
| L47 · 34–35 / 34–35 | <code>s and heaps suppo</code> | no | 4.922 | 4.981 | 0.060 |
| L47 · 35–36 / 35–36 | <code>and heaps suppor</code> | no | 5.473 | 5.539 | 0.066 |
| L47 · 36–37 / 36–37 | <code>nd heaps support</code> | yes | 7.176 | 7.243 | 0.067 |
| L47 · 38–39 / 38–39 | <code>heaps supportin</code> | no | 5.473 | 5.539 | 0.066 |
| L47 · 39–40 / 39–40 | <code>eaps supporting</code> | no | 5.473 | 5.539 | 0.066 |
| L47 · 40–41 / 40–41 | <code>aps supporting f</code> | no | 5.758 | 5.818 | 0.060 |
| L47 · 41–42 / 41–42 | <code>ps supporting fi</code> | no | 4.922 | 4.981 | 0.060 |
| L47 · 45–46 / 45–46 | <code>pporting fine-g</code> | no | 5.473 | 5.539 | 0.066 |
| L47 · 46–47 / 46–47 | <code>porting fine-gr</code> | yes | 8.219 | 8.299 | 0.080 |
| L47 · 47–48 / 47–48 | <code>orting fine-gra</code> | no | 5.473 | 5.539 | 0.066 |
| L47 · 49–50 / 49–50 | <code>ting fine-grain</code> | no | 5.473 | 5.539 | 0.066 |
| L47 · 50–51 / 50–51 | <code>ing fine-graine</code> | no | 4.370 | 4.423 | 0.053 |
| L47 · 52–53 / 52–53 | <code>g fine-grained c</code> | no | 4.922 | 4.981 | 0.060 |
| L47 · 54–55 / 54–55 | <code>ine-grained con</code> | no | 4.922 | 4.981 | 0.060 |
| L47 · 56–57 / 56–57 | <code>e-grained concu</code> | no | 5.473 | 5.539 | 0.066 |
| L47 · 57–58 / 57–58 | <code>-grained concur</code> | no | 4.370 | 4.423 | 0.053 |
| L47 · 58–59 / 58–59 | <code>grained concurr</code> | yes | 8.780 | 8.857 | 0.077 |
| L47 · 59–60 / 59–60 | <code>rained concurre</code> | no | 4.370 | 4.423 | 0.053 |
| L47 · 60–61 / 60–61 | <code>ained concurren</code> | no | 4.922 | 4.981 | 0.060 |
| L47 · 61–62 / 61–62 | <code>ined concurrent</code> | no | 5.473 | 5.539 | 0.066 |
| L47 · 62–63 / 62–63 | <code>ned concurrent s</code> | no | 4.370 | 4.423 | 0.053 |
| L47 · 63–64 / 63–64 | <code>ed concurrent se</code> | no | 5.473 | 5.539 | 0.066 |
| L47 · 66–67 / 66–67 | <code>oncurrent separ</code> | no | 4.370 | 4.423 | 0.053 |
| L47 · 67–68 / 67–68 | <code>ncurrent separa</code> | no | 5.197 | 5.260 | 0.063 |
| L47 · 68–69 / 68–69 | <code>current separat</code> | yes | 7.117 | 7.193 | 0.076 |
| L47 · 70–71 / 70–71 | <code>rrent separatio</code> | no | 4.370 | 4.423 | 0.053 |
| L47 · 71–72 / 71–72 | <code>rent separation</code> | no | 5.473 | 5.539 | 0.066 |
| L47 · 72–73 / 72–73 | <code>ent separation l</code> | no | 4.922 | 4.981 | 0.060 |
| L47 · 74–75 / 74–75 | <code>t separation log</code> | no | 4.922 | 4.981 | 0.060 |
| L47 · 77–78 / 77–78 | <code>paration logic.</code> | no | 4.922 | 4.981 | 0.060 |
| L47 · 78–79 / 78–79 | <code>aration logic.</code> | yes | 8.780 | 8.857 | 0.077 |
| L47 · 80–81 / 80–81 | <code>ation logic.</code> | no | 4.922 | 4.981 | 0.060 |
| L47 · 81–82 / 81–82 | <code>tion logic.</code> | no | 4.922 | 4.981 | 0.060 |
| L47 · 83–84 / 83–84 | <code>on logic.</code> | no | 4.370 | 4.423 | 0.053 |
