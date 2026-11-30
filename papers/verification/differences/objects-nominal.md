# Resources, lifecycles, and structured concurrency

This comparison covers the first Markdown edition, before the inline highlighting and prose revisions. [Current papers](../../README.md)

Fourteen listing lines lose one space. Thirteen losses follow `//`, and one narrows the gap following `*/`. Page 3 changes the inline word `zero` to roman type. Page 5 changes `using var` and `C#` from bold to regular. On page 7 “type-safe” moves up one line.

[Published PDF](../../published/kotlin_objects-nominal.pdf) · [Rebuilt PDF](baseline/pdf/kotlin_objects-nominal.pdf) · [Exact glyph measurements and masks](objects-nominal.json.gz) · [Reading guide](README.md#how-to-read-the-measurements)

| Page | Visual comparison | Changed pixels | Page area | Listing glyph areas | Inline code areas | Monospaced links | Elsewhere |
| --- | --- | --- | --- | --- | --- | --- | --- |
| [1](#page-1) | [sheet 34](page-comparison.pdf#page=34) | 104,271 | 5.199% | 74,589 | 3,267 | 487 | 25,928 |
| [2](#page-2) | [sheet 35](page-comparison.pdf#page=35) | 26,743 | 1.333% | 19,275 | 7,468 | 0 | 0 |
| [3](#page-3) | [sheet 36](page-comparison.pdf#page=36) | 31,721 | 1.582% | 14,674 | 5,386 | 2,293 | 9,368 |
| [4](#page-4) | [sheet 37](page-comparison.pdf#page=37) | 16,050 | 0.800% | 12,586 | 3,464 | 0 | 0 |
| [5](#page-5) | [sheet 38](page-comparison.pdf#page=38) | 26,748 | 1.334% | 23,262 | 2,509 | 0 | 977 |
| [6](#page-6) | [sheet 39](page-comparison.pdf#page=39) | 16,959 | 0.846% | 12,125 | 59 | 3,402 | 1,373 |
| [7](#page-7) | [sheet 40](page-comparison.pdf#page=40) | 47,422 | 2.364% | 14,037 | 10,014 | 4,658 | 18,713 |
| [8](#page-8) | [sheet 41](page-comparison.pdf#page=41) | 26,786 | 1.336% | 16,026 | 7,347 | 0 | 3,413 |

## PDF file, fonts and navigation

The files contain 152,379 and 137,657 bytes respectively. The cross-reference tables contain 208 and 205 slots. File hashes, trailer contents, embedded font hashes, vector paths, image digests, bookmark destinations and link rectangles are in the measurement file.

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

[Published page](../../published/kotlin_objects-nominal.pdf#page=1) · [Rebuilt page](baseline/pdf/kotlin_objects-nominal.pdf#page=1) · [Side-by-side and difference mask](page-comparison.pdf#page=34)

### Code indentation and spacing

29 of the 29 nonblank listing lines start at exactly the same x coordinate. 7 listing lines differ in characters or internal column spacing.

**L30** · [source L51](baseline/sources/objects-nominal.tex#L51)

```diff
-}                   //  `buf` is borrowed by the modal `buf.iterate()`
+}                   // `buf` is borrowed by the modal `buf.iterate()`
```

2 → 1 spaces near <code>           //</code>.

**L34** · [source L59](baseline/sources/objects-nominal.tex#L59)

```diff
-    break continue@AwaitsBody                                    //  │
+    break continue@AwaitsBody                                    // │
```

2 → 1 spaces near <code>          //</code>.

**L35** · [source L60](baseline/sources/objects-nominal.tex#L60)

```diff
-    fun head(head : once Head.()-> Unit) = initTag(Head(), head) //  │  head { ... }
+    fun head(head : once Head.()-> Unit) = initTag(Head(), head) // │  head { ... }
```

2 → 1 spaces near <code>(), head) //</code>.

**L36** · [source L61](baseline/sources/objects-nominal.tex#L61)

```diff
-  }                                                              //  ↓
+  }                                                              // ↓
```

2 → 1 spaces near <code>          //</code>.

**L38** · [source L63](baseline/sources/objects-nominal.tex#L63)

```diff
-    break                                                        //  │
+    break                                                        // │
```

2 → 1 spaces near <code>          //</code>.

**L39** · [source L64](baseline/sources/objects-nominal.tex#L64)

```diff
-    fun body(body : once Body.()-> Unit) = initTag(Body(), body) //  │  body { ... }
+    fun body(body : once Body.()-> Unit) = initTag(Body(), body) // │  body { ... }
```

2 → 1 spaces near <code>(), body) //</code>.

**L40** · [source L65](baseline/sources/objects-nominal.tex#L65)

```diff
-  }                                                              //  ↓
+  }                                                              // ↓
```

2 → 1 spaces near <code>          //</code>.

### Highlighting and typeface changes

| Line · glyph | Text | Use | Published | Rebuilt |
| --- | --- | --- | --- | --- |
| L17 · 1→1 | <code>file</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#008000</code> |
| L18 · 1→1 | <code>file</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#008000</code> |
| L19 · 13→13 | <code>file</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#008000</code> |
| L28 · 13→13 | <code>xFE</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |
| L34 · 14→14 | <code>@AwaitsBody</code> | code block | JetBrainsMono-Regular <code>#AB21FF</code> | JetBrainsMono-Regular <code>#757500</code> |

### Inline code and monospaced links with changed pixels or styling

Each occurrence is a contiguous aligned passage. The pixel test covers its old and new page coordinates, so movement or a nearby glyph can affect the result.

| Line · glyph | Inline passage | Use | Face/color on aligned characters | Changed pixels in area |
| --- | --- | --- | --- | --- |
| L2 · 20→20 | <code>a@kuklev.com</code> | monospaced link | same | yes |
| L13 · 2→2 | <code>modal</code> | inline code | same | yes |
| L13 · 54→54 | <code>synchronized</code> | inline code | same | yes |
| L14 · 26→26 | <code>File.Open</code> | inline code | same | yes |

### Vertical space between consecutive baselines

| Physical rows | Published pt | Rebuilt pt | Δ pt |
| --- | --- | --- | --- |
| L12 → L13 | 11.955 | 17.932 | 5.977 |
| L13 → L14 | 11.955 | 17.933 | 5.978 |
| L46 → L47 | 53.753 | 41.797 | -11.956 |

### Positions of aligned lines

The x and y columns give the first character’s horizontal origin and the line baseline. The Δx range covers all aligned characters in that row pair. A rewrapped row can occupy two entries.

| Published → rebuilt line | Published x/y, pt | Rebuilt x/y, pt | Δx min…max, pt | Δy min…max, pt | Δ effective size min…max, pt |
| --- | --- | --- | --- | --- | --- |
| L13 | 105.775 / 279.773 | 105.775 / 285.750 | 0.000 … 0.000 | 5.977 … 5.977 | 0.000 … 0.000 |
| L14 | 105.775 / 291.728 | 105.775 / 303.683 | 0.000 … 0.000 | 11.955 … 11.955 | 0.000 … 0.000 |
| L15 | 93.600 / 309.661 | 93.600 / 321.616 | 0.000 … 0.000 | 11.955 … 11.955 | 0.000 … 0.000 |
| L16 | 93.600 / 327.593 | 93.600 / 339.549 | 0.000 … 0.000 | 11.956 … 11.956 | 0.000 … 0.000 |
| L17 | 93.600 / 339.549 | 93.600 / 351.504 | 0.000 … 0.001 | 11.955 … 11.955 | 0.000 … 0.000 |
| L18 | 103.164 / 351.504 | 103.164 / 363.459 | -0.000 … 0.001 | 11.955 … 11.955 | 0.000 … 0.000 |
| L19 | 103.164 / 363.459 | 103.164 / 375.414 | 0.000 … 0.000 | 11.955 … 11.955 | 0.000 … 0.000 |
| L20 | 93.600 / 375.414 | 93.600 / 387.369 | 0.000 … 0.000 | 11.955 … 11.955 | 0.000 … 0.000 |
| L21 | 93.600 / 393.347 | 93.600 / 405.302 | 0.000 … 0.000 | 11.955 … 11.955 | 0.000 … 0.000 |
| L22 | 93.600 / 411.280 | 93.600 / 423.235 | 0.000 … 0.000 | 11.955 … 11.955 | 0.000 … 0.000 |
| L23 | 103.164 / 423.235 | 103.164 / 435.190 | 0.000 … 0.000 | 11.955 … 11.955 | 0.000 … 0.000 |
| L24 | 103.164 / 435.190 | 103.164 / 447.145 | 0.000 … 0.000 | 11.955 … 11.955 | 0.000 … 0.000 |
| L25 | 103.164 / 447.145 | 103.164 / 459.100 | -0.001 … 0.000 | 11.955 … 11.955 | 0.000 … 0.000 |
| L26 | 93.600 / 459.100 | 93.600 / 471.055 | 0.000 … 0.000 | 11.955 … 11.955 | 0.000 … 0.000 |
| L27 | 93.600 / 477.033 | 93.600 / 488.988 | 0.000 … 0.000 | 11.955 … 11.955 | 0.000 … 0.000 |
| L28 | 103.164 / 488.988 | 103.164 / 500.943 | 0.000 … 0.001 | 11.955 … 11.955 | 0.000 … 0.000 |
| L29 | 103.164 / 500.943 | 103.164 / 512.899 | 0.000 … 0.000 | 11.956 … 11.956 | 0.000 … 0.000 |
| L30 | 93.600 / 512.899 | 93.600 / 524.854 | -4.782 … 0.000 | 11.955 … 11.955 | 0.000 … 0.000 |
| L31 | 93.600 / 530.831 | 93.600 / 542.786 | 0.000 … 0.000 | 11.955 … 11.955 | 0.000 … 0.000 |
| L32 | 93.600 / 548.764 | 93.600 / 560.719 | 0.000 … 0.000 | 11.955 … 11.955 | 0.000 … 0.000 |
| L33 | 103.164 / 560.719 | 103.164 / 572.674 | 0.000 … 0.000 | 11.955 … 11.955 | 0.000 … 0.000 |
| L34 | 112.729 / 572.674 | 112.729 / 584.630 | -4.782 … 0.000 | 11.956 … 11.956 | 0.000 … 0.000 |
| L35 | 112.729 / 585.785 | 112.729 / 597.740 | -4.782 … 0.000 | 11.955 … 11.955 | 0.000 … 0.000 |
| L36 | 103.164 / 597.740 | 103.164 / 609.696 | -4.782 … 0.000 | 11.956 … 11.956 | 0.000 … 0.000 |
| L37 | 103.164 / 609.696 | 103.164 / 621.651 | 0.000 … 0.000 | 11.955 … 11.955 | 0.000 … 0.000 |
| L38 | 112.729 / 621.651 | 112.729 / 633.606 | -4.782 … 0.000 | 11.955 … 11.955 | 0.000 … 0.000 |
| L39 | 112.729 / 634.762 | 112.729 / 646.717 | -4.782 … 0.000 | 11.955 … 11.955 | 0.000 … 0.000 |
| L40 | 103.164 / 646.717 | 103.164 / 658.672 | -4.782 … 0.000 | 11.955 … 11.955 | 0.000 … 0.000 |
| L41 | 93.600 / 658.672 | 93.600 / 670.627 | 0.000 … 0.000 | 11.955 … 11.955 | 0.000 … 0.000 |
| L42 | 93.600 / 676.605 | 93.600 / 688.560 | 0.000 … 0.000 | 11.955 … 11.955 | 0.000 … 0.000 |
| L43 | 103.164 / 688.560 | 103.164 / 700.515 | 0.000 … 0.000 | 11.955 … 11.955 | 0.000 … 0.000 |
| L44 | 103.164 / 700.515 | 103.164 / 712.470 | 0.000 … 0.000 | 11.955 … 11.955 | 0.000 … 0.000 |
| L45 | 103.164 / 712.470 | 103.164 / 724.425 | 0.000 … 0.000 | 11.955 … 11.955 | 0.000 … 0.000 |
| L46 | 93.600 / 724.425 | 93.600 / 736.381 | 0.000 … 0.000 | 11.956 … 11.956 | 0.000 … 0.000 |

### Horizontal advances differing by at least 0.05 pt

Each entry measures the distance between two successive aligned nonspace character origins on the same line. The measurement includes the first character’s width and any intervening blank space.

| Line · glyphs old / new | Context | Includes blank space | Published pt | Rebuilt pt | Δ pt |
| --- | --- | --- | --- | --- | --- |
| L30 · 3–4 / 3–4 | <code>}                   //  `buf` is</code> | yes | 14.346 | 9.564 | -4.782 |
| L34 · 26–27 / 26–27 | <code>sBody                                    //  │</code> | yes | 14.346 | 9.564 | -4.782 |
| L35 · 54–55 / 54–55 | <code>head) //  │  head { .</code> | yes | 14.346 | 9.564 | -4.782 |
| L36 · 3–4 / 3–4 | <code>}                                                              //  ↓</code> | yes | 14.346 | 9.564 | -4.782 |
| L38 · 7–8 / 7–8 | <code>break                                                        //  │</code> | yes | 14.346 | 9.564 | -4.782 |
| L39 · 54–55 / 54–55 | <code>body) //  │  body { .</code> | yes | 14.346 | 9.564 | -4.782 |
| L40 · 3–4 / 3–4 | <code>}                                                              //  ↓</code> | yes | 14.346 | 9.564 | -4.782 |

## Page 2

[Published page](../../published/kotlin_objects-nominal.pdf#page=2) · [Rebuilt page](baseline/pdf/kotlin_objects-nominal.pdf#page=2) · [Side-by-side and difference mask](page-comparison.pdf#page=35)

### Code indentation and spacing

20 of the 20 nonblank listing lines start at exactly the same x coordinate. Every displayed listing line also has the same characters and internal column spacing.

### Highlighting and typeface changes

| Line · glyph | Text | Use | Published | Rebuilt |
| --- | --- | --- | --- | --- |
| L3 · 27→27 | <code>?</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |
| L4 · 1→1 | <code>file</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#008000</code> |
| L12 · 14→14 | <code>use</code> | code block | JetBrainsMono-Regular <code>#0000FF</code> | JetBrainsMono-Regular <code>#697821</code> |
| L15 · 7→7 | <code>Array</code> | code block | JetBrainsMono-Regular <code>#0000FF</code> | JetBrainsMono-Regular <code>#000000</code> |
| L16 · 7→7 | <code>Maybe</code> | code block | JetBrainsMono-Regular <code>#0000FF</code> | JetBrainsMono-Regular <code>#000000</code> |
| L17 · 7→7 | <code>Boxed</code> | code block | JetBrainsMono-Regular <code>#0000FF</code> | JetBrainsMono-Regular <code>#000000</code> |
| L18 · 7→7 | <code>NonEmptyArray</code> | code block | JetBrainsMono-Regular <code>#0000FF</code> | JetBrainsMono-Regular <code>#000000</code> |
| L24 · 1→1 | <code>file</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#008000</code> |
| L26 · 10→10 | <code>.</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |

### Inline code and monospaced links with changed pixels or styling

Each occurrence is a contiguous aligned passage. The pixel test covers its old and new page coordinates, so movement or a nearby glyph can affect the result.

| Line · glyph | Inline passage | Use | Face/color on aligned characters | Changed pixels in area |
| --- | --- | --- | --- | --- |
| L9 · 37→37 | <code>CallsInPlace</code> | inline code | same | yes |
| L11 · 30→30 | <code>inner</code> | inline code | same | yes |
| L13 · 1→1 | <code>CallsInPlace</code> | inline code | same | yes |
| L19 · 28→28 | <code>return</code> | inline code | same | yes |
| L19 · 35→35 | <code>break</code> | inline code | same | yes |
| L19 · 41→41 | <code>continue</code> | inline code | same | yes |
| L20 · 25→25 | <code>someVar = action</code> | inline code | same | yes |
| L22 · 17→17 | <code>it.println()</code> | inline code | same | yes |
| L22 · 32→32 | <code>action()</code> | inline code | same | yes |
| L23 · 14→14 | <code>rogueWriter = it</code> | inline code | same | yes |
| L33 · 16→16 | <code>PrintWriter</code> | inline code | same | yes |
| L33 · 54→54 | <code>&quot;${i.th} asynchronous bottle</code> | inline code | same | yes |
| L34 · 1→1 | <code>of beer&quot;</code> | inline code | same | yes |
| L34 · 32→32 | <code>&quot;No more bottles of beer!&quot;</code> | inline code | same | yes |
| L35 · 18→18 | <code>it.println(…)</code> | inline code | same | yes |
| L36 · 1→1 | <code>launch</code> | inline code | same | yes |
| L36 · 39→39 | <code>it.println(…)</code> | inline code | same | yes |
| L37 · 20→20 | <code>coroutineScope</code> | inline code | same | yes |
| L39 · 56→56 | <code>val x = obj.Foo(…)</code> | inline code | same | yes |
| L40 · 46→46 | <code>x : obj.Foo</code> | inline code | same | yes |
| L40 · 65→65 | <code>x : HostType.Foo</code> | inline code | same | yes |
| L42 · 8→8 | <code>obj.Foo</code> | inline code | same | yes |
| L42 · 51→51 | <code>obj</code> | inline code | same | yes |
| L43 · 6→6 | <code>obj</code> | inline code | same | yes |
| L43 · 59→59 | <code>x : obj.Foo</code> | inline code | same | yes |
| L44 · 52→52 | <code>Any</code> | inline code | same | yes |
| L44 · 64→64 | <code>obj.Foo</code> | inline code | same | yes |
| L48 · 30→30 | <code>List&lt;obj.Foo&gt;</code> | inline code | same | yes |

## Page 3

[Published page](../../published/kotlin_objects-nominal.pdf#page=3) · [Rebuilt page](baseline/pdf/kotlin_objects-nominal.pdf#page=3) · [Side-by-side and difference mask](page-comparison.pdf#page=36)

### Vector artwork and footnote rules

| Object | Published left/top/right/bottom, pt | Rebuilt left/top/right/bottom, pt |
| --- | --- | --- |
| Footnote rule · path 1 | 93.600 / 719.454 / 256.828 / 719.454 | 93.600 / 719.455 / 256.828 / 719.455 |

### Changed hyperlink rectangles and destinations

Rectangles give left, top, right and bottom in page points. Named destinations use the coordinates stored in the PDF.

| Destination | Published rectangle | Rebuilt rectangle | Published PDF destination x/y | Rebuilt PDF destination x/y |
| --- | --- | --- | --- | --- |
| <code>Hfootnote.1</code> | 203.775 / 415.589 / 210.233 / 427.869 | 204.169 / 415.589 / 210.627 / 427.869 | 107.946 / 122.323 | 107.946 / 122.323 |
| <code>Hfootnote.2</code> | 389.253 / 611.327 / 395.712 / 624.056 | 389.106 / 611.327 / 395.565 / 624.056 | 107.946 / 112.695 | 107.946 / 112.695 |
| <code>Hfootnote.3</code> | 486.417 / 671.103 / 492.876 / 683.394 | 487.015 / 671.103 / 493.474 / 683.394 | 107.946 / 103.068 | 107.946 / 103.068 |

### Code indentation and spacing

14 of the 14 nonblank listing lines start at exactly the same x coordinate. Every displayed listing line also has the same characters and internal column spacing.

### Highlighting and typeface changes

| Line · glyph | Text | Use | Published | Rebuilt |
| --- | --- | --- | --- | --- |
| L3 · 7→7 | <code>coroutineScope</code> | code block | JetBrainsMono-Regular <code>#0000FF</code> | JetBrainsMono-Regular <code>#000000</code> |
| L4 · 7→7 | <code>async</code> | code block | JetBrainsMono-Regular <code>#0000FF</code> | JetBrainsMono-Regular <code>#000000</code> |
| L20 · 8→8 | <code>*</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |
| L20 · 24→24 | <code>join</code> | code block | JetBrainsMono-Regular <code>#0000FF</code> | JetBrainsMono-Bold <code>#008000</code> |
| L25 · 17→17 | <code>*</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |
| L25 · 33→33 | <code>bar</code> | code block | JetBrainsMono-Regular <code>#0000FF</code> | JetBrainsMono-Regular <code>#000000</code> |
| L28 · 39→39 | <code>*</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |
| L28 · 55→55 | <code>foo</code> | code block | JetBrainsMono-Regular <code>#0000FF</code> | JetBrainsMono-Regular <code>#000000</code> |
| L41 · 18→18 | <code>zero</code> | inline code → prose | JetBrainsMono-Regular <code>#000000</code> | LMRoman8-Regular <code>#000000</code> |

### Inline code and monospaced links with changed pixels or styling

Each occurrence is a contiguous aligned passage. The pixel test covers its old and new page coordinates, so movement or a nearby glyph can affect the result.

| Line · glyph | Inline passage | Use | Face/color on aligned characters | Changed pixels in area |
| --- | --- | --- | --- | --- |
| L1 · 33→33 | <code>CoroutineScope</code> | inline code | same | yes |
| L12 · 15→15 | <code>coroutineScope</code> | inline code | same | yes |
| L12 · 74→74 | <code>this</code> | inline code | same | yes |
| L13 · 4→4 | <code>launch</code> | inline code | same | yes |
| L13 · 49→49 | <code>this@coroutineScope.Coroutine&lt;Unit&gt;</code> | inline code | same | yes |
| L14 · 68→68 | <code>coroutineScope</code> | inline code | same | yes |
| L15 · 16→16 | <code>it : PrintWriter</code> | inline code | same | yes |
| L22 · 6→6 | <code>cs</code> | inline code | same | yes |
| L23 · 44→44 | <code>join</code> | inline code | same | yes |
| L23 · 60→60 | <code>cs.launch</code> | inline code | same | yes |
| L24 · 29→29 | <code>reified</code> | inline code | same | yes |
| L26 · 6→6 | <code>cs</code> | inline code | same | yes |
| L26 · 57→57 | <code>bar</code> | inline code | same | yes |
| L26 · 69→69 | <code>cs.launch</code> | inline code | same | yes |
| L27 · 4→4 | <code>HostType.InnerType</code> | inline code | same | yes |
| L36 · 70→70 | <code>List&lt;T&gt;</code> | inline code | same | yes |
| L41 · 18→18 | <code>zero</code> | inline code → prose | changed | yes |
| L41 · 55→55 | <code>once?</code> | inline code | same | yes |
| L41 · 61→61 | <code>once</code> | inline code | same | yes |
| L41 · 66→66 | <code>once+</code> | inline code | same | yes |
| L42 · 16→16 | <code>https://dl.acm.org/doi/pdf/10.1145/3371134</code> | monospaced link | same | yes |
| L43 · 2→2 | <code>https://www.cs.cornell.edu/~blg59/resources/doc/effing-bound-polymorphism.pdf</code> | monospaced link | same | yes |

### Positions of aligned lines

The x and y columns give the first character’s horizontal origin and the line baseline. The Δx range covers all aligned characters in that row pair. A rewrapped row can occupy two entries.

| Published → rebuilt line | Published x/y, pt | Rebuilt x/y, pt | Δx min…max, pt | Δy min…max, pt | Δ effective size min…max, pt |
| --- | --- | --- | --- | --- | --- |
| L23 | 93.600 / 424.831 | 93.600 / 424.831 | -0.195 … 0.394 | 0.000 … 0.000 | -0.010 … 0.000 |
| L35 | 93.600 / 620.569 | 93.600 / 620.569 | -0.146 … 0.457 | 0.000 … 0.000 | 0.000 … 0.000 |
| L40 | 93.600 / 680.345 | 93.600 / 680.345 | 0.000 … 0.598 | 0.000 … 0.000 | 0.000 … 0.000 |
| L41 | 103.796 / 729.032 | 103.796 / 729.032 | -0.660 … 0.134 | 0.000 … 0.000 | 0.000 … 1.542 |

### Horizontal advances differing by at least 0.05 pt

Each entry measures the distance between two successive aligned nonspace character origins on the same line. The measurement includes the first character’s width and any intervening blank space.

| Line · glyphs old / new | Context | Includes blank space | Published pt | Rebuilt pt | Δ pt |
| --- | --- | --- | --- | --- | --- |
| L23 · 22–23 / 22–23 | <code>ations,1 but not</code> | no | 2.213 | 2.802 | 0.589 |
| L35 · 12–13 / 12–13 | <code>e Scala, we only p</code> | yes | 6.341 | 6.412 | 0.071 |
| L35 · 14–15 / 14–15 | <code>cala, we only pro</code> | yes | 7.977 | 8.028 | 0.051 |
| L35 · 18–19 / 18–19 | <code>, we only propose</code> | yes | 8.841 | 8.892 | 0.051 |
| L35 · 25–26 / 25–26 | <code>propose to intro</code> | yes | 7.987 | 8.038 | 0.051 |
| L35 · 27–28 / 27–28 | <code>opose to introdu</code> | yes | 8.556 | 8.607 | 0.051 |
| L35 · 36–37 / 36–37 | <code>troduce nominal</code> | yes | 7.987 | 8.038 | 0.051 |
| L35 · 43–44 / 43–44 | <code>nominal type mem</code> | yes | 6.300 | 6.351 | 0.051 |
| L35 · 47–48 / 47–48 | <code>nal type members</code> | yes | 7.987 | 8.038 | 0.051 |
| L35 · 54–55 / 54–55 | <code>members2 (class</code> | no | 4.606 | 4.013 | -0.593 |
| L35 · 66–67 / 66–67 | <code>sses and interfa</code> | yes | 9.125 | 9.176 | 0.051 |
| L40 · 79–80 / 79–80 | <code>ration.3</code> | no | 2.172 | 2.770 | 0.598 |
| L41 · 18–19 / 18–19 | <code>seen as zero runt</code> | no | 3.826 | 3.713 | -0.113 |
| L41 · 19–20 / 19–20 | <code>een as zero runti</code> | no | 3.826 | 3.713 | -0.113 |
| L41 · 20–21 / 20–21 | <code>en as zero runtim</code> | no | 3.826 | 3.257 | -0.569 |
| L41 · 21–22 / 21–22 | <code>n as zero runtime</code> | yes | 6.647 | 7.001 | 0.354 |

## Page 4

[Published page](../../published/kotlin_objects-nominal.pdf#page=4) · [Rebuilt page](baseline/pdf/kotlin_objects-nominal.pdf#page=4) · [Side-by-side and difference mask](page-comparison.pdf#page=37)

### Code indentation and spacing

15 of the 15 nonblank listing lines start at exactly the same x coordinate. Every displayed listing line also has the same characters and internal column spacing.

### Highlighting and typeface changes

| Line · glyph | Text | Use | Published | Rebuilt |
| --- | --- | --- | --- | --- |
| L42 · 13→13 | <code>xFE</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |

### Inline code and monospaced links with changed pixels or styling

Each occurrence is a contiguous aligned passage. The pixel test covers its old and new page coordinates, so movement or a nearby glyph can affect the result.

| Line · glyph | Inline passage | Use | Face/color on aligned characters | Changed pixels in area |
| --- | --- | --- | --- | --- |
| L6 · 9→9 | <code>break</code> | inline code | same | yes |
| L6 · 62→62 | <code>modal</code> | inline code | same | yes |
| L8 · 59→59 | <code>modal</code> | inline code | same | yes |
| L14 · 35→35 | <code>modal!</code> | inline code | same | yes |
| L14 · 68→68 | <code>modal?</code> | inline code | same | yes |
| L21 · 11→11 | <code>m : M</code> | inline code | same | yes |
| L21 · 20→20 | <code>M</code> | inline code | same | yes |
| L21 · 24→24 | <code>modal</code> | inline code | same | yes |
| L21 · 31→31 | <code>modal?</code> | inline code | same | yes |
| L31 · 49→49 | <code>Any</code> | inline code | same | yes |
| L34 · 30→30 | <code>(r as M).foo()</code> | inline code | same | yes |
| L34 · 45→45 | <code>(r as? M)?.foo()</code> | inline code | same | yes |
| L35 · 3→3 | <code>M</code> | inline code | same | yes |
| L38 · 56→56 | <code>Any</code> | inline code | same | yes |
| L39 · 1→1 | <code>fun foo(o : object M) { … }</code> | inline code | same | yes |
| L39 · 59→59 | <code>modal</code> | inline code | same | yes |
| L45 · 23→23 | <code>finally { … }</code> | inline code | same | yes |

## Page 5

[Published page](../../published/kotlin_objects-nominal.pdf#page=5) · [Rebuilt page](baseline/pdf/kotlin_objects-nominal.pdf#page=5) · [Side-by-side and difference mask](page-comparison.pdf#page=38)

### Code indentation and spacing

29 of the 29 nonblank listing lines start at exactly the same x coordinate. 1 listing lines differ in characters or internal column spacing.

**L29** · [source L330](baseline/sources/objects-nominal.tex#L330)

```diff
-  ... /* to the end of the scope */       ⟩      ...
+  ... /* to the end of the scope */      ⟩      ...
```

7 → 6 spaces near <code>cope */</code>.

### Highlighting and typeface changes

| Line · glyph | Text | Use | Published | Rebuilt |
| --- | --- | --- | --- | --- |
| L26 · 20→20 | <code>using var</code> | inline code | JetBrainsMono-Bold <code>#000000</code> | JetBrainsMono-Regular <code>#000000</code> |
| L26 · 38→38 | <code>C#</code> | inline code | JetBrainsMono-Bold <code>#000000</code> | JetBrainsMono-Regular <code>#000000</code> |
| L27 · 6→6 | <code>file</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#008000</code> |
| L27 · 16→16 | <code>file</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#008000</code> |
| L33 · 20→20 | <code>local</code> | code block | JetBrainsMono-Regular <code>#0000FF</code> | JetBrainsMono-Regular <code>#000000</code> |
| L35 · 13→13 | <code>lifetime</code> | code block | JetBrainsMono-Regular <code>#0000FF</code> | JetBrainsMono-Regular <code>#000000</code> |

### Inline code and monospaced links with changed pixels or styling

Each occurrence is a contiguous aligned passage. The pixel test covers its old and new page coordinates, so movement or a nearby glyph can affect the result.

| Line · glyph | Inline passage | Use | Face/color on aligned characters | Changed pixels in area |
| --- | --- | --- | --- | --- |
| L1 · 51→51 | <code>inner</code> | inline code | same | yes |
| L1 · 58→58 | <code>object</code> | inline code | same | yes |
| L4 · 12→12 | <code>modal!</code> | inline code | same | yes |
| L6 · 20→20 | <code>modal!</code> | inline code | same | yes |
| L6 · 29→29 | <code>modal?</code> | inline code | same | yes |
| L13 · 31→31 | <code>modal!</code> | inline code | same | yes |
| L16 · 18→18 | <code>modal</code> | inline code | same | yes |
| L21 · 41→41 | <code>modal</code> | inline code | same | yes |
| L26 · 20→20 | <code>using var</code> | inline code | changed | yes |
| L26 · 38→38 | <code>C#</code> | inline code | changed | yes |
| L31 · 37→37 | <code>coroutineScope</code> | inline code | same | yes |

### Positions of aligned lines

The x and y columns give the first character’s horizontal origin and the line baseline. The Δx range covers all aligned characters in that row pair. A rewrapped row can occupy two entries.

| Published → rebuilt line | Published x/y, pt | Rebuilt x/y, pt | Δx min…max, pt | Δy min…max, pt | Δ effective size min…max, pt |
| --- | --- | --- | --- | --- | --- |
| L26 | 93.600 / 459.931 | 93.600 / 459.931 | -1.494 … 0.000 | 0.000 … 0.000 | 0.000 … 0.000 |
| L29 | 103.164 / 501.774 | 103.164 / 501.774 | -4.782 … 0.000 | 0.000 … 0.000 | 0.000 … 0.000 |

### Horizontal advances differing by at least 0.05 pt

Each entry measures the distance between two successive aligned nonspace character origins on the same line. The measurement includes the first character’s width and any intervening blank space.

| Line · glyphs old / new | Context | Includes blank space | Published pt | Rebuilt pt | Δ pt |
| --- | --- | --- | --- | --- | --- |
| L26 · 19–20 / 19–20 | <code>sparing using va</code> | yes | 9.544 | 9.046 | -0.498 |
| L26 · 27–28 / 27–28 | <code>sing var syntax f</code> | yes | 8.597 | 8.099 | -0.498 |
| L26 · 37–38 / 37–38 | <code>tax from C#</code> | yes | 13.360 | 12.862 | -0.498 |
| L29 · 25–26 / 25–26 | <code>scope */       ⟩      ...</code> | yes | 38.512 | 33.730 | -4.782 |

## Page 6

[Published page](../../published/kotlin_objects-nominal.pdf#page=6) · [Rebuilt page](baseline/pdf/kotlin_objects-nominal.pdf#page=6) · [Side-by-side and difference mask](page-comparison.pdf#page=39)

### Vector artwork and footnote rules

| Object | Published left/top/right/bottom, pt | Rebuilt left/top/right/bottom, pt |
| --- | --- | --- |
| Footnote rule · path 1 | 93.600 / 737.762 / 256.828 / 737.762 | 93.600 / 738.652 / 256.828 / 738.652 |

### Changed hyperlink rectangles and destinations

Rectangles give left, top, right and bottom in page points. Named destinations use the coordinates stored in the PDF.

| Destination | Published rectangle | Rebuilt rectangle | Published PDF destination x/y | Rebuilt PDF destination x/y |
| --- | --- | --- | --- | --- |
| <code>Hfootnote.4</code> | 486.615 / 256.109 / 493.074 / 268.460 | 486.614 / 256.109 / 493.073 / 268.460 | 107.946 / 103.955 | 107.946 / 103.065 |
| <code>https://en.wikipedia.org/wiki/Join-calculus</code> | 121.998 / 739.556 / 288.992 / 751.235 | 121.998 / 740.446 / 288.992 / 752.125 | — | — |

### Code indentation and spacing

33 of the 33 nonblank listing lines start at exactly the same x coordinate. Every displayed listing line also has the same characters and internal column spacing.

### Highlighting and typeface changes

| Line · glyph | Text | Use | Published | Rebuilt |
| --- | --- | --- | --- | --- |
| L9 · 1→1 | <code>join</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#008000</code> |
| L15 · 7→7 | <code>@f</code> | code block | JetBrainsMono-Regular <code>#AB21FF</code> | JetBrainsMono-Regular <code>#757500</code> |
| L16 · 7→7 | <code>@g</code> | code block | JetBrainsMono-Regular <code>#AB21FF</code> | JetBrainsMono-Regular <code>#757500</code> |
| L27 · 14→14 | <code>join</code> | code block | JetBrainsMono-Regular <code>#0000FF</code> | JetBrainsMono-Bold <code>#008000</code> |
| L31 · 7→7 | <code>@r</code> | code block | JetBrainsMono-Regular <code>#AB21FF</code> | JetBrainsMono-Regular <code>#757500</code> |

### Inline code and monospaced links with changed pixels or styling

Each occurrence is a contiguous aligned passage. The pixel test covers its old and new page coordinates, so movement or a nearby glyph can affect the result.

| Line · glyph | Inline passage | Use | Face/color on aligned characters | Changed pixels in area |
| --- | --- | --- | --- | --- |
| L12 · 12→12 | <code>join</code> | inline code | same | yes |
| L43 · 57→57 | <code>https://docs.scala-lang.</code> | monospaced link | same | yes |
| L44 · 1→1 | <code>org/tour/self-types.html</code> | monospaced link | same | yes |
| L47 · 5→5 | <code>https://en.wikipedia.org/wiki/Join-calculus</code> | monospaced link | same | yes |

### Vertical space between consecutive baselines

| Physical rows | Published pt | Rebuilt pt | Δ pt |
| --- | --- | --- | --- |
| L46 → L47 | 17.249 | 18.139 | 0.890 |
| L47 → L48 | 30.778 | 29.888 | -0.890 |

### Positions of aligned lines

The x and y columns give the first character’s horizontal origin and the line baseline. The Δx range covers all aligned characters in that row pair. A rewrapped row can occupy two entries.

| Published → rebuilt line | Published x/y, pt | Rebuilt x/y, pt | Δx min…max, pt | Δy min…max, pt | Δ effective size min…max, pt |
| --- | --- | --- | --- | --- | --- |
| L12 | 93.242 / 265.421 | 93.242 / 265.421 | -0.599 … 0.017 | 0.000 … 0.000 | 0.000 … 0.000 |
| L47 | 103.796 / 747.400 | 103.796 / 748.290 | 0.000 … 0.000 | 0.890 … 0.890 | 0.000 … 0.000 |

### Horizontal advances differing by at least 0.05 pt

Each entry measures the distance between two successive aligned nonspace character origins on the same line. The measurement includes the first character’s width and any intervening blank space.

| Line · glyphs old / new | Context | Includes blank space | Published pt | Rebuilt pt | Δ pt |
| --- | --- | --- | --- | --- | --- |
| L12 · 68–69 / 68–69 | <code>in block,4 a</code> | no | 5.286 | 4.670 | -0.616 |
| L12 · 69–70 / 69–70 | <code>n block,4 a</code> | no | 2.228 | 2.825 | 0.597 |

## Page 7

[Published page](../../published/kotlin_objects-nominal.pdf#page=7) · [Rebuilt page](baseline/pdf/kotlin_objects-nominal.pdf#page=7) · [Side-by-side and difference mask](page-comparison.pdf#page=40)

### Vector artwork and footnote rules

| Object | Published left/top/right/bottom, pt | Rebuilt left/top/right/bottom, pt |
| --- | --- | --- |
| Footnote rule · path 1 | 93.600 / 720.330 / 256.828 / 720.330 | 93.600 / 729.084 / 256.828 / 729.084 |

### Changed hyperlink rectangles and destinations

Rectangles give left, top, right and bottom in page points. Named destinations use the coordinates stored in the PDF.

| Destination | Published rectangle | Rebuilt rectangle | Published PDF destination x/y | Rebuilt PDF destination x/y |
| --- | --- | --- | --- | --- |
| <code>Hfootnote.5</code> | 212.536 / 142.142 / 218.995 / 154.432 | 213.079 / 142.142 / 219.537 / 154.432 | 107.946 / 121.447 | 107.946 / 112.693 |
| <code>Hfootnote.6</code> | 375.623 / 638.281 / 382.081 / 650.452 | 347.777 / 638.281 / 354.235 / 650.562 | 107.946 / 111.820 | 107.946 / 103.066 |
| <code>https://kotlinlang.org/docs/type-safe-builders.html</code> | 304.574 / 731.751 / 502.672 / 743.371 | 304.574 / 740.505 / 502.672 / 752.124 | — | — |

### Code indentation and spacing

26 of the 26 nonblank listing lines start at exactly the same x coordinate. Every displayed listing line also has the same characters and internal column spacing.

### Highlighting and typeface changes

| Line · glyph | Text | Use | Published | Rebuilt |
| --- | --- | --- | --- | --- |
| L17 · 6→6 | <code>@AppendOnly</code> | code block | JetBrainsMono-Regular <code>#AB21FF</code> | JetBrainsMono-Regular <code>#757500</code> |
| L18 · 6→6 | <code>@AppendOnly</code> | code block | JetBrainsMono-Regular <code>#AB21FF</code> | JetBrainsMono-Regular <code>#757500</code> |
| L26 · 10→10 | <code>.</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |
| L34 · 9→9 | <code>@Unlocked</code> | code block | JetBrainsMono-Regular <code>#AB21FF</code> | JetBrainsMono-Regular <code>#757500</code> |

### Inline code and monospaced links with changed pixels or styling

Each occurrence is a contiguous aligned passage. The pixel test covers its old and new page coordinates, so movement or a nearby glyph can affect the result.

| Line · glyph | Inline passage | Use | Face/color on aligned characters | Changed pixels in area |
| --- | --- | --- | --- | --- |
| L1 · 63→63 | <code>Parent.</code> | inline code | same | yes |
| L4 · 1→1 | <code>with</code> | inline code | same | yes |
| L4 · 14→14 | <code>Parent(…) with Mode</code> | inline code | same | yes |
| L5 · 1→1 | <code>continue@Mode</code> | inline code | same | yes |
| L5 · 15→15 | <code>break@Mode</code> | inline code | same | yes |
| L5 · 30→30 | <code>modal@Mode</code> | inline code | same | yes |
| L7 · 4→4 | <code>Buffer</code> | inline code | same | yes |
| L7 · 68→68 | <code>iterate()</code> | inline code | same | yes |
| L8 · 67→67 | <code>AppendOnly</code> | inline code | same | yes |
| L9 · 1→1 | <code>iterate()</code> | inline code | same | yes |
| L9 · 55→55 | <code>iterate()</code> | inline code | same | yes |
| L9 · 66→66 | <code>modal@AppendOnly</code> | inline code | same | yes |
| L11 · 1→1 | <code>iterate()</code> | inline code | same | yes |
| L11 · 42→42 | <code>AppendOnly</code> | inline code | same | yes |
| L11 · 72→72 | <code>iterate()</code> | inline code | same | yes |
| L12 · 46→46 | <code>AppendOnly</code> | inline code | same | yes |
| L13 · 15→15 | <code>open</code> | inline code | same | yes |
| L13 · 39→39 | <code>AppendOnly</code> | inline code | same | yes |
| L23 · 12→12 | <code>buffer.iterate {…}</code> | inline code | same | yes |
| L23 · 35→35 | <code>buffer.iterate {…}</code> | inline code | same | yes |
| L31 · 12→12 | <code>continue@Mode</code> | inline code | same | yes |
| L32 · 6→6 | <code>Mode</code> | inline code | same | yes |
| L39 · 47→47 | <code>break@Mode</code> | inline code | same | yes |
| L39 · 69→69 | <code>break</code> | inline code | same | yes |
| L41 · 5→5 | <code>break</code> | inline code | same | yes |
| L41 · 13→13 | <code>modal</code> | inline code | same | yes |
| L41 · 35→35 | <code>continue@Mode</code> | inline code | same | yes |
| L48 · 24→24 | <code>break</code> | inline code | same | yes |
| L48 · 32→32 | <code>continue</code> | inline code | same | yes |
| L49 · 49→49 | <code>https://kotlinlang.org/docs/type-safe-builders.html</code> | monospaced link | same | yes |

### Line wrapping

| Physical line | Published | Rebuilt |
| --- | --- | --- |
| L42 | <code>automata. For an example let us consider an HTML builder.6 It provides an embedded</code> | <code>automata. For an example let us consider an HTML builder.6 It provides an embedded type-safe</code> |
| L43 | <code>type-safe DSL for constructing HTML:</code> | <code>DSL for constructing HTML:</code> |

### Vertical space between consecutive baselines

| Physical rows | Published pt | Rebuilt pt | Δ pt |
| --- | --- | --- | --- |
| L47 → L48 | 16.631 | 25.385 | 8.754 |
| L49 → L50 | 38.643 | 29.889 | -8.754 |

### Positions of aligned lines

The x and y columns give the first character’s horizontal origin and the line baseline. The Δx range covers all aligned characters in that row pair. A rewrapped row can occupy two entries.

| Published → rebuilt line | Published x/y, pt | Rebuilt x/y, pt | Δx min…max, pt | Δy min…max, pt | Δ effective size min…max, pt |
| --- | --- | --- | --- | --- | --- |
| L5 | 93.600 / 151.384 | 93.600 / 151.384 | -0.055 … 0.543 | 0.000 … 0.000 | 0.000 … 0.000 |
| L42 | 93.600 / 647.523 | 93.600 / 647.523 | -40.395 … 0.000 | 0.000 … 0.000 | -0.199 … 0.000 |
| L43 → L42 | 93.600 / 659.478 | 93.600 / 647.523 | 369.362 … 370.050 | -11.955 … -11.955 | -0.100 … -0.100 |
| L43 | 93.600 / 659.478 | 93.600 / 659.478 | -42.112 … -42.112 | 0.000 … 0.000 | 0.000 … 0.000 |
| L48 | 103.796 / 729.908 | 103.796 / 738.662 | 0.000 … 0.000 | 8.754 … 8.754 | 0.000 … 0.000 |
| L49 | 103.796 / 739.535 | 103.796 / 748.289 | 0.000 … 0.000 | 8.754 … 8.754 | 0.000 … 0.000 |

### Horizontal advances differing by at least 0.05 pt

Each entry measures the distance between two successive aligned nonspace character origins on the same line. The measurement includes the first character’s width and any intervening blank space.

| Line · glyphs old / new | Context | Includes blank space | Published pt | Rebuilt pt | Δ pt |
| --- | --- | --- | --- | --- | --- |
| L5 · 14–15 / 14–15 | <code>e@Mode, break@M</code> | yes | 7.717 | 7.662 | -0.055 |
| L5 · 25–26 / 25–26 | <code>k@Mode,5 and mod</code> | no | 2.227 | 2.825 | 0.598 |
| L5 · 26–27 / 26–27 | <code>@Mode,5 and moda</code> | yes | 9.359 | 9.303 | -0.056 |
| L5 · 40–41 / 40–41 | <code>l@Mode. It will b</code> | yes | 11.026 | 10.894 | -0.132 |
| L5 · 46–47 / 46–47 | <code>. It will be cruci</code> | yes | 7.408 | 7.357 | -0.051 |
| L5 · 57–58 / 57–58 | <code>ucial to allow ov</code> | yes | 9.664 | 9.613 | -0.051 |
| L5 · 72–73 / 72–73 | <code>rriding modal</code> | yes | 9.654 | 9.603 | -0.051 |
| L42 · 1–2 / 1–2 | <code>automata</code> | no | 5.081 | 4.882 | -0.199 |
| L42 · 2–3 / 2–3 | <code>automata.</code> | no | 5.650 | 5.428 | -0.222 |
| L42 · 3–4 / 3–4 | <code>automata. F</code> | no | 3.953 | 3.798 | -0.155 |
| L42 · 4–5 / 4–5 | <code>automata. Fo</code> | no | 5.081 | 4.882 | -0.199 |
| L42 · 5–6 / 5–6 | <code>automata. For</code> | no | 8.465 | 8.133 | -0.332 |
| L42 · 6–7 / 6–7 | <code>automata. For a</code> | no | 5.081 | 4.882 | -0.199 |
| L42 · 7–8 / 7–8 | <code>automata. For an</code> | no | 3.953 | 3.798 | -0.155 |
| L42 · 8–9 / 8–9 | <code>utomata. For an e</code> | no | 5.081 | 4.882 | -0.199 |
| L42 · 9–10 / 9–10 | <code>tomata. For an ex</code> | yes | 10.477 | 6.893 | -3.584 |
| L42 · 10–11 / 10–11 | <code>omata. For an exa</code> | no | 5.802 | 5.546 | -0.257 |
| L42 · 11–12 / 11–12 | <code>mata. For an exam</code> | no | 5.081 | 4.882 | -0.199 |
| L42 · 12–13 / 12–13 | <code>ata. For an examp</code> | yes | 8.363 | 6.415 | -1.949 |
| L42 · 13–14 / 13–14 | <code>ta. For an exampl</code> | no | 5.081 | 4.882 | -0.199 |
| L42 · 14–15 / 14–15 | <code>a. For an example</code> | yes | 10.050 | 8.035 | -2.015 |
| L42 · 15–16 / 15–16 | <code>. For an example l</code> | no | 4.512 | 4.335 | -0.177 |
| L42 · 16–17 / 16–17 | <code>For an example le</code> | no | 5.365 | 5.155 | -0.210 |
| L42 · 17–18 / 17–18 | <code>or an example let</code> | no | 5.081 | 4.882 | -0.199 |
| L42 · 18–19 / 18–19 | <code>r an example let u</code> | no | 8.465 | 8.133 | -0.332 |
| L42 · 19–20 / 19–20 | <code>an example let us</code> | no | 5.650 | 5.428 | -0.222 |
| L42 · 20–21 / 20–21 | <code>n example let us c</code> | no | 2.825 | 2.714 | -0.111 |
| L42 · 21–22 / 21–22 | <code>example let us co</code> | yes | 8.902 | 6.932 | -1.970 |
| L42 · 22–23 / 22–23 | <code>xample let us con</code> | no | 2.825 | 2.714 | -0.111 |
| L42 · 23–24 / 23–24 | <code>ample let us cons</code> | no | 4.512 | 4.335 | -0.177 |
| L42 · 24–25 / 24–25 | <code>mple let us consi</code> | yes | 8.353 | 6.405 | -1.948 |
| L42 · 25–26 / 25–26 | <code>ple let us consid</code> | no | 5.650 | 5.428 | -0.222 |
| L42 · 26–27 / 26–27 | <code>le let us conside</code> | yes | 8.394 | 6.444 | -1.950 |
| L42 · 27–28 / 27–28 | <code>e let us consider</code> | no | 4.512 | 4.335 | -0.177 |
| L42 · 28–29 / 28–29 | <code>let us consider a</code> | no | 5.081 | 4.882 | -0.199 |
| L42 · 29–30 / 29–30 | <code>et us consider an</code> | no | 5.650 | 5.428 | -0.222 |
| L42 · 30–31 / 30–31 | <code>t us consider an H</code> | no | 4.004 | 3.847 | -0.157 |
| L42 · 31–32 / 31–32 | <code>us consider an HT</code> | no | 2.825 | 2.714 | -0.111 |
| L42 · 32–33 / 32–33 | <code>s consider an HTM</code> | no | 5.650 | 5.428 | -0.222 |
| L42 · 33–34 / 33–34 | <code>consider an HTML</code> | no | 4.512 | 4.335 | -0.177 |
| L42 · 34–35 / 34–35 | <code>onsider an HTML b</code> | yes | 8.384 | 6.424 | -1.959 |
| L42 · 35–36 / 35–36 | <code>nsider an HTML bu</code> | no | 5.081 | 4.882 | -0.199 |
| L42 · 36–37 / 36–37 | <code>sider an HTML bui</code> | yes | 10.040 | 8.035 | -2.005 |
| L42 · 37–38 / 37–38 | <code>ider an HTML buil</code> | no | 7.621 | 7.323 | -0.299 |
| L42 · 38–39 / 38–39 | <code>der an HTML build</code> | no | 7.337 | 7.049 | -0.288 |
| L42 · 39–40 / 39–40 | <code>er an HTML builde</code> | no | 9.318 | 8.953 | -0.365 |
| L42 · 40–41 / 40–41 | <code>r an HTML builder</code> | yes | 10.751 | 8.699 | -2.052 |
| L42 · 41–42 / 41–42 | <code>an HTML builder.</code> | no | 5.650 | 5.428 | -0.222 |
| L42 · 42–43 / 42–43 | <code>n HTML builder.6</code> | no | 5.650 | 5.428 | -0.222 |
| L42 · 43–44 / 43–44 | <code>HTML builder.6 I</code> | no | 2.825 | 2.714 | -0.111 |
| L42 · 44–45 / 44–45 | <code>TML builder.6 It</code> | no | 2.825 | 2.714 | -0.111 |
| L42 · 45–46 / 45–46 | <code>ML builder.6 It p</code> | no | 5.650 | 5.428 | -0.222 |
| L42 · 46–47 / 46–47 | <code>L builder.6 It pr</code> | no | 4.512 | 4.335 | -0.177 |
| L42 · 47–48 / 47–48 | <code>builder.6 It pro</code> | no | 3.983 | 3.827 | -0.156 |
| L42 · 48–49 / 48–49 | <code>uilder.6 It prov</code> | no | 3.425 | 2.721 | -0.703 |
| L42 · 49–50 / 49–50 | <code>ilder.6 It provi</code> | yes | 12.121 | 8.651 | -3.470 |
| L42 · 50–51 / 50–51 | <code>lder.6 It provid</code> | no | 3.668 | 3.525 | -0.144 |
| L42 · 51–52 / 51–52 | <code>der.6 It provide</code> | yes | 8.343 | 6.395 | -1.948 |
| L42 · 52–53 / 52–53 | <code>er.6 It provides</code> | no | 5.650 | 5.428 | -0.222 |
| L42 · 53–54 / 53–54 | <code>r.6 It provides a</code> | no | 3.983 | 3.827 | -0.156 |
| L42 · 54–55 / 54–55 | <code>.6 It provides an</code> | no | 4.817 | 4.608 | -0.208 |
| L42 · 55–56 / 55–56 | <code>6 It provides an e</code> | no | 5.365 | 5.155 | -0.210 |
| L42 · 56–57 / 56–57 | <code>It provides an em</code> | no | 2.825 | 2.714 | -0.111 |
| L42 · 57–58 / 57–58 | <code>t provides an emb</code> | no | 5.650 | 5.428 | -0.222 |
| L42 · 58–59 / 58–59 | <code>provides an embe</code> | no | 4.512 | 4.335 | -0.177 |
| L42 · 59–60 / 59–60 | <code>rovides an embed</code> | yes | 8.384 | 6.444 | -1.940 |
| L42 · 60–61 / 60–61 | <code>ovides an embedd</code> | no | 5.081 | 4.882 | -0.199 |
| L42 · 61–62 / 61–62 | <code>vides an embedde</code> | yes | 10.050 | 8.025 | -2.025 |
| L42 · 62–63 / 62–63 | <code>ides an embedded</code> | no | 4.512 | 4.335 | -0.177 |
| L42 · 63–64 / 63–64 | <code>des an embedded</code> | no | 8.190 | 7.869 | -0.321 |
| L42 · 64–65 / 64–65 | <code>es an embedded</code> | no | 5.924 | 5.702 | -0.223 |
| L42 · 65–66 / 65–66 | <code>s an embedded</code> | no | 4.512 | 4.335 | -0.177 |
| L42 · 66–67 / 66–67 | <code>an embedded</code> | no | 5.650 | 5.428 | -0.222 |
| L42 · 67–68 / 67–68 | <code>n embedded</code> | no | 5.650 | 5.428 | -0.222 |
| L42 · 68–69 / 68–69 | <code>embedded</code> | no | 4.512 | 4.335 | -0.177 |
| L43 → L42 · 1–2 / 70–71 | <code>type-saf</code> | no | 3.597 | 3.525 | -0.072 |
| L43 → L42 · 2–3 / 71–72 | <code>type-safe</code> | no | 5.260 | 5.155 | -0.105 |
| L43 → L42 · 3–4 / 72–73 | <code>type-safe D</code> | no | 5.818 | 5.702 | -0.116 |
| L43 → L42 · 4–5 / 73–74 | <code>type-safe DS</code> | no | 4.423 | 4.335 | -0.088 |
| L43 → L42 · 5–6 / 74–75 | <code>type-safe DSL</code> | no | 3.318 | 3.251 | -0.066 |
| L43 → L42 · 6–7 / 75–76 | <code>type-safe DSL f</code> | no | 3.925 | 3.847 | -0.079 |
| L43 → L42 · 7–8 / 76–77 | <code>type-safe DSL fo</code> | no | 4.981 | 4.882 | -0.100 |
| L43 → L42 · 8–9 / 77–78 | <code>ype-safe DSL for</code> | no | 3.049 | 2.988 | -0.061 |

## Page 8

[Published page](../../published/kotlin_objects-nominal.pdf#page=8) · [Rebuilt page](baseline/pdf/kotlin_objects-nominal.pdf#page=8) · [Side-by-side and difference mask](page-comparison.pdf#page=41)

### Changed hyperlink rectangles and destinations

Rectangles give left, top, right and bottom in page points. Named destinations use the coordinates stored in the PDF.

| Destination | Published rectangle | Rebuilt rectangle | Published PDF destination x/y | Rebuilt PDF destination x/y |
| --- | --- | --- | --- | --- |
| <code>Hfootnote.7</code> | 223.652 / 693.779 / 230.111 / 706.154 | 223.055 / 693.779 / 229.514 / 706.154 | 107.946 / 112.531 | 107.946 / 112.531 |

### Code indentation and spacing

22 of the 22 nonblank listing lines start at exactly the same x coordinate. 6 listing lines differ in characters or internal column spacing.

**L4** · [source L512](baseline/sources/objects-nominal.tex#L512)

```diff
-    break continue@AwaitsBody                                    //  │
+    break continue@AwaitsBody                                    // │
```

2 → 1 spaces near <code>          //</code>.

**L5** · [source L513](baseline/sources/objects-nominal.tex#L513)

```diff
-    fun head(head : once Head.()-> Unit) = initTag(Head(), head) //  │  head { ... }
+    fun head(head : once Head.()-> Unit) = initTag(Head(), head) // │  head { ... }
```

2 → 1 spaces near <code>(), head) //</code>.

**L6** · [source L514](baseline/sources/objects-nominal.tex#L514)

```diff
-  }                                                              //  ↓
+  }                                                              // ↓
```

2 → 1 spaces near <code>          //</code>.

**L8** · [source L516](baseline/sources/objects-nominal.tex#L516)

```diff
-    break                                                        //  │
+    break                                                        // │
```

2 → 1 spaces near <code>          //</code>.

**L9** · [source L517](baseline/sources/objects-nominal.tex#L517)

```diff
-    fun body(body : once Body.()-> Unit) = initTag(Body(), body) //  │  body { ... }
+    fun body(body : once Body.()-> Unit) = initTag(Body(), body) // │  body { ... }
```

2 → 1 spaces near <code>(), body) //</code>.

**L10** · [source L518](baseline/sources/objects-nominal.tex#L518)

```diff
-  }                                                              //  ↓
+  }                                                              // ↓
```

2 → 1 spaces near <code>          //</code>.

### Highlighting and typeface changes

| Line · glyph | Text | Use | Published | Rebuilt |
| --- | --- | --- | --- | --- |
| L4 · 14→14 | <code>@AwaitsBody</code> | code block | JetBrainsMono-Regular <code>#AB21FF</code> | JetBrainsMono-Regular <code>#757500</code> |
| L32 · 18→18 | <code>@Completed</code> | code block | JetBrainsMono-Regular <code>#AB21FF</code> | JetBrainsMono-Regular <code>#757500</code> |
| L35 · 7→7 | <code>@await</code> | code block | JetBrainsMono-Regular <code>#AB21FF</code> | JetBrainsMono-Regular <code>#757500</code> |

### Inline code and monospaced links with changed pixels or styling

Each occurrence is a contiguous aligned passage. The pixel test covers its old and new page coordinates, so movement or a nearby glyph can affect the result.

| Line · glyph | Inline passage | Use | Face/color on aligned characters | Changed pixels in area |
| --- | --- | --- | --- | --- |
| L12 · 26→26 | <code>Html</code> | inline code | same | yes |
| L12 · 41→41 | <code>Tag(&quot;html&quot;)</code> | inline code | same | yes |
| L13 · 1→1 | <code>AwaitsHead</code> | inline code | same | yes |
| L13 · 14→14 | <code>AwaitsBody</code> | inline code | same | yes |
| L13 · 35→35 | <code>head()</code> | inline code | same | yes |
| L13 · 44→44 | <code>body()</code> | inline code | same | yes |
| L14 · 22→22 | <code>head()</code> | inline code | same | yes |
| L14 · 54→54 | <code>AwaitsBody</code> | inline code | same | yes |
| L14 · 70→70 | <code>body()</code> | inline code | same | yes |
| L15 · 17→17 | <code>Html</code> | inline code | same | yes |
| L15 · 60→60 | <code>Tag</code> | inline code | same | yes |
| L16 · 30→30 | <code>with</code> | inline code | same | yes |
| L17 · 40→40 | <code>class Parent with Mode</code> | inline code | same | yes |
| L18 · 44→44 | <code>Mode</code> | inline code | same | yes |
| L19 · 1→1 | <code>Mode</code> | inline code | same | yes |
| L19 · 50→50 | <code>continue@Mode</code> | inline code | same | yes |
| L19 · 73→73 | <code>modal@Mode</code> | inline code | same | yes |
| L20 · 20→20 | <code>class Parent with Mode</code> | inline code | same | yes |
| L20 · 52→52 | <code>init Mode(args) {methods}</code> | inline code | same | yes |
| L21 · 43→43 | <code>modal continue@NextMode</code> | inline code | same | yes |
| L22 · 1→1 | <code>NextMode</code> | inline code | same | yes |
| L22 · 16→16 | <code>finally { … }</code> | inline code | same | yes |
| L22 · 47→47 | <code>modal@Mode</code> | inline code | same | yes |
| L23 · 9→9 | <code>Mode</code> | inline code | same | yes |
| L23 · 19→19 | <code>modal!</code> | inline code | same | yes |
| L23 · 27→27 | <code>modal?</code> | inline code | same | yes |

### Positions of aligned lines

The x and y columns give the first character’s horizontal origin and the line baseline. The Δx range covers all aligned characters in that row pair. A rewrapped row can occupy two entries.

| Published → rebuilt line | Published x/y, pt | Rebuilt x/y, pt | Δx min…max, pt | Δy min…max, pt | Δ effective size min…max, pt |
| --- | --- | --- | --- | --- | --- |
| L4 | 112.729 / 145.406 | 112.729 / 145.406 | -4.782 … 0.000 | 0.000 … 0.000 | 0.000 … 0.000 |
| L5 | 112.729 / 158.517 | 112.729 / 158.517 | -4.782 … 0.000 | 0.000 … 0.000 | 0.000 … 0.000 |
| L6 | 103.164 / 170.472 | 103.164 / 170.472 | -4.782 … 0.000 | 0.000 … 0.000 | 0.000 … 0.000 |
| L8 | 112.729 / 194.383 | 112.729 / 194.383 | -4.782 … 0.000 | 0.000 … 0.000 | 0.000 … 0.000 |
| L9 | 112.729 / 207.493 | 112.729 / 207.493 | -4.782 … 0.000 | 0.000 … 0.000 | 0.000 … 0.000 |
| L10 | 103.164 / 219.449 | 103.164 / 219.449 | -4.782 … 0.000 | 0.000 … 0.000 | 0.000 … 0.000 |
| L43 | 93.600 / 703.105 | 93.600 / 703.105 | -0.598 … 0.000 | 0.000 … 0.000 | 0.000 … 0.000 |

### Horizontal advances differing by at least 0.05 pt

Each entry measures the distance between two successive aligned nonspace character origins on the same line. The measurement includes the first character’s width and any intervening blank space.

| Line · glyphs old / new | Context | Includes blank space | Published pt | Rebuilt pt | Δ pt |
| --- | --- | --- | --- | --- | --- |
| L4 · 26–27 / 26–27 | <code>sBody                                    //  │</code> | yes | 14.346 | 9.564 | -4.782 |
| L5 · 54–55 / 54–55 | <code>head) //  │  head { .</code> | yes | 14.346 | 9.564 | -4.782 |
| L6 · 3–4 / 3–4 | <code>}                                                              //  ↓</code> | yes | 14.346 | 9.564 | -4.782 |
| L8 · 7–8 / 7–8 | <code>break                                                        //  │</code> | yes | 14.346 | 9.564 | -4.782 |
| L9 · 54–55 / 54–55 | <code>body) //  │  body { .</code> | yes | 14.346 | 9.564 | -4.782 |
| L10 · 3–4 / 3–4 | <code>}                                                              //  ↓</code> | yes | 14.346 | 9.564 | -4.782 |
| L43 · 26–27 / 26–27 | <code>nd heaps7 suppor</code> | no | 4.523 | 3.925 | -0.598 |
