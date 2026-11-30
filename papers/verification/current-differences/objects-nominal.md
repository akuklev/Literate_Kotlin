# Resources, lifecycles, and structured concurrency

[Published PDF](../../published/kotlin_objects-nominal.pdf) · [Revised PDF](../../pdf/kotlin_objects-nominal.pdf) · [Per-glyph measurements and pixel masks](objects-nominal.json.gz)

The published and revised editions have 8 / 8 pages. The comparison covers 188 nonblank listing lines. Leading indentation changes on 0 lines and internal spacing or text changes on 14.

## Listings

The rows below include line moves of at least 0.05 pt and changes to displayed characters, column spacing or leading indentation. Baselines are measured from the top of the page. Internal spaces are retained in the measurement file.

| Source line | Published page · line | Revised page · line | Initial column | Baseline, pt | Published changed text | Revised changed text |
| --- | --- | --- | --- | --- | --- | --- |
| [30](../../objects-nominal.tex#L30) | 1 · 16 | 1 · 16 | -0.000 → -0.000 | 327.593 → 339.549 |  |  |
| [31](../../objects-nominal.tex#L31) | 1 · 17 | 1 · 17 | -0.000 → -0.000 | 339.549 → 351.504 |  |  |
| [32](../../objects-nominal.tex#L32) | 1 · 18 | 1 · 18 | 2.000 → 2.000 | 351.504 → 363.459 |  |  |
| [33](../../objects-nominal.tex#L33) | 1 · 19 | 1 · 19 | 2.000 → 2.000 | 363.459 → 375.414 |  |  |
| [34](../../objects-nominal.tex#L34) | 1 · 20 | 1 · 20 | -0.000 → -0.000 | 375.414 → 387.369 |  |  |
| [40](../../objects-nominal.tex#L40) | 1 · 22 | 1 · 22 | -0.000 → -0.000 | 411.280 → 423.235 |  |  |
| [41](../../objects-nominal.tex#L41) | 1 · 23 | 1 · 23 | 2.000 → 2.000 | 423.235 → 435.190 |  |  |
| [42](../../objects-nominal.tex#L42) | 1 · 24 | 1 · 24 | 2.000 → 2.000 | 435.190 → 447.145 |  |  |
| [43](../../objects-nominal.tex#L43) | 1 · 25 | 1 · 25 | 2.000 → 2.000 | 447.145 → 459.100 |  |  |
| [44](../../objects-nominal.tex#L44) | 1 · 26 | 1 · 26 | -0.000 → -0.000 | 459.100 → 471.055 |  |  |
| [48](../../objects-nominal.tex#L48) | 1 · 27 | 1 · 27 | -0.000 → -0.000 | 477.033 → 488.988 |  |  |
| [49](../../objects-nominal.tex#L49) | 1 · 28 | 1 · 28 | 2.000 → 2.000 | 488.988 → 500.943 |  |  |
| [50](../../objects-nominal.tex#L50) | 1 · 29 | 1 · 29 | 2.000 → 2.000 | 500.943 → 512.899 |  |  |
| [51](../../objects-nominal.tex#L51) | 1 · 30 | 1 · 30 | -0.000 → -0.000 | 512.899 → 524.854 | <code>}                   //  `buf` is borrowed by the modal `buf.iterate()`</code> | <code>}                   // `buf` is borrowed by the modal `buf.iterate()`</code> |
| [57](../../objects-nominal.tex#L57) | 1 · 32 | 1 · 32 | -0.000 → -0.000 | 548.764 → 560.719 |  |  |
| [58](../../objects-nominal.tex#L58) | 1 · 33 | 1 · 33 | 2.000 → 2.000 | 560.719 → 572.674 |  |  |
| [59](../../objects-nominal.tex#L59) | 1 · 34 | 1 · 34 | 4.000 → 4.000 | 572.674 → 584.630 | <code>break continue@AwaitsBody                                    //  │</code> | <code>break continue@AwaitsBody                                    // │</code> |
| [60](../../objects-nominal.tex#L60) | 1 · 35 | 1 · 35 | 4.000 → 4.000 | 585.785 → 597.740 | <code>fun head(head : once Head.()-&gt; Unit) = initTag(Head(), head) //  │  head { ... }</code> | <code>fun head(head : once Head.()-&gt; Unit) = initTag(Head(), head) // │  head { ... }</code> |
| [61](../../objects-nominal.tex#L61) | 1 · 36 | 1 · 36 | 2.000 → 2.000 | 597.740 → 609.696 | <code>}                                                              //  ↓</code> | <code>}                                                              // ↓</code> |
| [62](../../objects-nominal.tex#L62) | 1 · 37 | 1 · 37 | 2.000 → 2.000 | 609.696 → 621.651 |  |  |
| [63](../../objects-nominal.tex#L63) | 1 · 38 | 1 · 38 | 4.000 → 4.000 | 621.651 → 633.606 | <code>break                                                        //  │</code> | <code>break                                                        // │</code> |
| [64](../../objects-nominal.tex#L64) | 1 · 39 | 1 · 39 | 4.000 → 4.000 | 634.762 → 646.717 | <code>fun body(body : once Body.()-&gt; Unit) = initTag(Body(), body) //  │  body { ... }</code> | <code>fun body(body : once Body.()-&gt; Unit) = initTag(Body(), body) // │  body { ... }</code> |
| [65](../../objects-nominal.tex#L65) | 1 · 40 | 1 · 40 | 2.000 → 2.000 | 646.717 → 658.672 | <code>}                                                              //  ↓</code> | <code>}                                                              // ↓</code> |
| [66](../../objects-nominal.tex#L66) | 1 · 41 | 1 · 41 | -0.000 → -0.000 | 658.672 → 670.627 |  |  |
| [70](../../objects-nominal.tex#L70) | 1 · 42 | 1 · 42 | -0.000 → -0.000 | 676.605 → 688.560 |  |  |
| [71](../../objects-nominal.tex#L71) | 1 · 43 | 1 · 43 | 2.000 → 2.000 | 688.560 → 700.515 |  |  |
| [72](../../objects-nominal.tex#L72) | 1 · 44 | 1 · 44 | 2.000 → 2.000 | 700.515 → 712.470 |  |  |
| [73](../../objects-nominal.tex#L73) | 1 · 45 | 1 · 45 | 2.000 → 2.000 | 712.470 → 724.425 |  |  |
| [74](../../objects-nominal.tex#L74) | 1 · 46 | 1 · 46 | -0.000 → -0.000 | 724.425 → 736.381 |  |  |
| [330](../../objects-nominal.tex#L330) | 5 · 29 | 5 · 29 | 2.000 → 2.000 | 501.774 → 501.774 | <code>... /* to the end of the scope */       ⟩      ...</code> | <code>... /* to the end of the scope */      ⟩      ...</code> |
| [512](../../objects-nominal.tex#L512) | 8 · 4 | 8 · 4 | 4.000 → 4.000 | 145.406 → 145.406 | <code>break continue@AwaitsBody                                    //  │</code> | <code>break continue@AwaitsBody                                    // │</code> |
| [513](../../objects-nominal.tex#L513) | 8 · 5 | 8 · 5 | 4.000 → 4.000 | 158.517 → 158.517 | <code>fun head(head : once Head.()-&gt; Unit) = initTag(Head(), head) //  │  head { ... }</code> | <code>fun head(head : once Head.()-&gt; Unit) = initTag(Head(), head) // │  head { ... }</code> |
| [514](../../objects-nominal.tex#L514) | 8 · 6 | 8 · 6 | 2.000 → 2.000 | 170.472 → 170.472 | <code>}                                                              //  ↓</code> | <code>}                                                              // ↓</code> |
| [516](../../objects-nominal.tex#L516) | 8 · 8 | 8 · 8 | 4.000 → 4.000 | 194.383 → 194.383 | <code>break                                                        //  │</code> | <code>break                                                        // │</code> |
| [517](../../objects-nominal.tex#L517) | 8 · 9 | 8 · 9 | 4.000 → 4.000 | 207.493 → 207.493 | <code>fun body(body : once Body.()-&gt; Unit) = initTag(Body(), body) //  │  body { ... }</code> | <code>fun body(body : once Body.()-&gt; Unit) = initTag(Body(), body) // │  body { ... }</code> |
| [518](../../objects-nominal.tex#L518) | 8 · 10 | 8 · 10 | 2.000 → 2.000 | 219.449 → 219.449 | <code>}                                                              //  ↓</code> | <code>}                                                              // ↓</code> |

## Page 1

104,205 of 2,005,644 pixels differ. [Page sheet](page-comparison.pdf#page=34)

### Code highlighting

| Published / revised line · glyph | Text | Published use | Revised use | Published font and RGB | Revised font and RGB |
| --- | --- | --- | --- | --- | --- |
| 13 / 13 · 2 / 2 | <code>modal</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#008000</code> |
| 14 / 14 · 31 / 31 | <code>Open</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#697821</code> |
| 28 / 28 · 13 / 13 | <code>xFE</code> | code block | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |
| 34 / 34 · 14 / 14 | <code>@AwaitsBody</code> | code block | code block | JetBrainsMono-Regular <code>#AB21FF</code> | JetBrainsMono-Regular <code>#757500</code> |

The measurement file records 7 adjacent-glyph spacing changes of at least 0.05 pt and 0 aligned line-break changes on this page. Both editions’ exact glyph positions and row baselines are included.

<details><summary>Character edits, line breaks, and measured spacing</summary>

| Published / revised line | Glyph positions, published / revised | Adjacent glyphs | Contains a space | Published advance, pt | Revised advance, pt |
| --- | --- | --- | --- | --- | --- |
| 30 / 30 | 3–4 / 3–4 | <code>/ · `</code> | yes | 14.346 | 9.564 |
| 34 / 34 | 26–27 / 26–27 | <code>/ · │</code> | yes | 14.346 | 9.564 |
| 35 / 35 | 54–55 / 54–55 | <code>/ · │</code> | yes | 14.346 | 9.564 |
| 36 / 36 | 3–4 / 3–4 | <code>/ · ↓</code> | yes | 14.346 | 9.564 |
| 38 / 38 | 7–8 / 7–8 | <code>/ · │</code> | yes | 14.346 | 9.564 |
| 39 / 39 | 54–55 / 54–55 | <code>/ · │</code> | yes | 14.346 | 9.564 |
| 40 / 40 | 3–4 / 3–4 | <code>/ · ↓</code> | yes | 14.346 | 9.564 |

</details>

<details><summary>Positions of aligned rows</summary>

| Published / revised line | Aligned glyphs | First x, published / revised (pt) | Baseline y, published / revised (pt) | Minimum / maximum horizontal movement (pt) |
| --- | --- | --- | --- | --- |
| 13 / 13 | 76 | 105.775 / 105.775 | 279.773 / 285.750 | 0.000 / 0.000 |
| 14 / 14 | 76 | 105.775 / 105.775 | 291.728 / 303.683 | -0.000 / 0.000 |
| 15 / 15 | 39 | 93.600 / 93.600 | 309.661 / 321.616 | 0.000 / 0.000 |
| 16 / 16 | 29 | 93.600 / 93.600 | 327.593 / 339.549 | 0.000 / 0.000 |
| 17 / 17 | 10 | 93.600 / 93.600 | 339.549 / 351.504 | 0.000 / 0.000 |
| 18 / 18 | 20 | 103.164 / 103.164 | 351.504 / 363.459 | -0.000 / 0.000 |
| 19 / 19 | 65 | 103.164 / 103.164 | 363.459 / 375.414 | 0.000 / 0.000 |
| 20 / 20 | 1 | 93.600 / 93.600 | 375.414 / 387.369 | 0.000 / 0.000 |
| 21 / 21 | 61 | 93.600 / 93.600 | 393.347 / 405.302 | 0.000 / 0.000 |
| 22 / 22 | 17 | 93.600 / 93.600 | 411.280 / 423.235 | 0.000 / 0.000 |
| 23 / 23 | 23 | 103.164 / 103.164 | 423.235 / 435.190 | 0.000 / 0.000 |
| 24 / 24 | 18 | 103.164 / 103.164 | 435.190 / 447.145 | 0.000 / 0.000 |
| 25 / 25 | 52 | 103.164 / 103.164 | 447.145 / 459.100 | -0.001 / 0.000 |
| 26 / 26 | 1 | 93.600 / 93.600 | 459.100 / 471.055 | 0.000 / 0.000 |
| 27 / 27 | 22 | 93.600 / 93.600 | 477.033 / 488.988 | 0.000 / 0.000 |
| 28 / 28 | 26 | 103.164 / 103.164 | 488.988 / 500.943 | 0.000 / 0.001 |
| 29 / 29 | 56 | 103.164 / 103.164 | 500.943 / 512.899 | 0.000 / 0.000 |
| 30 / 30 | 43 | 93.600 / 93.600 | 512.899 / 524.854 | -4.782 / 0.000 |
| 31 / 31 | 23 | 93.600 / 93.600 | 530.831 / 542.786 | 0.000 / 0.000 |
| 32 / 32 | 36 | 93.600 / 93.600 | 548.764 / 560.719 | 0.000 / 0.000 |
| 33 / 33 | 43 | 103.164 / 103.164 | 560.719 / 572.674 | 0.000 / 0.000 |
| 34 / 34 | 27 | 112.729 / 112.729 | 572.674 / 584.630 | -4.782 / 0.000 |
| 35 / 35 | 64 | 112.729 / 112.729 | 585.785 / 597.740 | -4.782 / 0.000 |
| 36 / 36 | 4 | 103.164 / 103.164 | 597.740 / 609.696 | -4.782 / 0.000 |
| 37 / 37 | 43 | 103.164 / 103.164 | 609.696 / 621.651 | 0.000 / 0.000 |
| 38 / 38 | 8 | 112.729 / 112.729 | 621.651 / 633.606 | -4.782 / 0.000 |
| 39 / 39 | 64 | 112.729 / 112.729 | 634.762 / 646.717 | -4.782 / 0.000 |
| 40 / 40 | 4 | 103.164 / 103.164 | 646.717 / 658.672 | -4.782 / 0.000 |
| 41 / 41 | 7 | 93.600 / 93.600 | 658.672 / 670.627 | 0.000 / 0.000 |
| 42 / 42 | 57 | 93.600 / 93.600 | 676.605 / 688.560 | 0.000 / 0.000 |
| 43 / 43 | 24 | 103.164 / 103.164 | 688.560 / 700.515 | 0.000 / 0.000 |
| 44 / 44 | 21 | 103.164 / 103.164 | 700.515 / 712.470 | 0.000 / 0.000 |
| 45 / 45 | 19 | 103.164 / 103.164 | 712.470 / 724.425 | 0.000 / 0.000 |
| 46 / 46 | 2 | 93.600 / 93.600 | 724.425 / 736.381 | 0.000 / 0.000 |

</details>

## Page 2

30,827 of 2,005,644 pixels differ. [Page sheet](page-comparison.pdf#page=35)

### Code highlighting

| Published / revised line · glyph | Text | Published use | Revised use | Published font and RGB | Revised font and RGB |
| --- | --- | --- | --- | --- | --- |
| 3 / 3 · 27 / 27 | <code>?</code> | code block | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |
| 11 / 11 · 30 / 30 | <code>inner</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#008000</code> |
| 15 / 15 · 7 / 7 | <code>Array</code> | code block | code block | JetBrainsMono-Regular <code>#0000FF</code> | JetBrainsMono-Regular <code>#000000</code> |
| 15 / 15 · 16 / 16 | <code>forEach</code> | code block | code block | JetBrainsMono-Regular <code>#697821</code> | JetBrainsMono-Regular <code>#0000FF</code> |
| 16 / 16 · 7 / 7 | <code>Maybe</code> | code block | code block | JetBrainsMono-Regular <code>#0000FF</code> | JetBrainsMono-Regular <code>#000000</code> |
| 16 / 16 · 16 / 16 | <code>forEach</code> | code block | code block | JetBrainsMono-Regular <code>#697821</code> | JetBrainsMono-Regular <code>#0000FF</code> |
| 17 / 17 · 7 / 7 | <code>Boxed</code> | code block | code block | JetBrainsMono-Regular <code>#0000FF</code> | JetBrainsMono-Regular <code>#000000</code> |
| 17 / 17 · 16 / 16 | <code>forEach</code> | code block | code block | JetBrainsMono-Regular <code>#697821</code> | JetBrainsMono-Regular <code>#0000FF</code> |
| 18 / 18 · 7 / 7 | <code>NonEmptyArray</code> | code block | code block | JetBrainsMono-Regular <code>#0000FF</code> | JetBrainsMono-Regular <code>#000000</code> |
| 18 / 18 · 24 / 24 | <code>forEach</code> | code block | code block | JetBrainsMono-Regular <code>#697821</code> | JetBrainsMono-Regular <code>#0000FF</code> |
| 19 / 19 · 28 / 28 | <code>return</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#008000</code> |
| 19 / 19 · 35 / 35 | <code>break</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#008000</code> |
| 19 / 19 · 41 / 41 | <code>continue</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#008000</code> |
| 20 / 20 · 32 / 32 | <code>=</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |
| 22 / 22 · 17 / 17 | <code>it</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#008000</code> |
| 22 / 22 · 20 / 20 | <code>println</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#697821</code> |
| 23 / 23 · 25 / 25 | <code>=</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |
| 23 / 23 · 26 / 26 | <code>it</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#008000</code> |
| 26 / 26 · 10 / 10 | <code>.</code> | code block | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |
| 33 / 33 · 54 / 54 | <code>&quot;</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#BA2121</code> |
| 33 / 33 · 55 / 55 | <code>${</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#A35978</code> |
| 33 / 33 · 59 / 59 | <code>th</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#697821</code> |
| 33 / 33 · 61 / 61 | <code>}</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#A35978</code> |
| 33 / 33 · 62 / 62 | <code>asynchronous bottle</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#BA2121</code> |
| 34 / 34 · 1 / 1 | <code>of beer&quot;</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#BA2121</code> |
| 34 / 34 · 32 / 32 | <code>&quot;No more bottles of beer!&quot;</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#BA2121</code> |
| 35 / 35 · 18 / 18 | <code>it</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#008000</code> |
| 35 / 35 · 21 / 21 | <code>println</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#697821</code> |
| 36 / 36 · 39 / 39 | <code>it</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#008000</code> |
| 36 / 36 · 42 / 42 | <code>println</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#697821</code> |
| 39 / 39 · 56 / 56 | <code>val</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#008000</code> |
| 39 / 39 · 59 / 59 | <code>x</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#1A177D</code> |
| 39 / 39 · 60 / 60 | <code>=</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |
| 39 / 39 · 65 / 65 | <code>Foo</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#697821</code> |
| 40 / 40 · 52 / 52 | <code>Foo</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#697821</code> |
| 40 / 40 · 76 / 76 | <code>Foo</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#697821</code> |
| 42 / 42 · 12 / 12 | <code>Foo</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#697821</code> |
| 43 / 43 · 65 / 65 | <code>Foo</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#697821</code> |
| 44 / 44 · 52 / 52 | <code>Any</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#B00040</code> |
| 44 / 44 · 68 / 68 | <code>Foo</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#697821</code> |
| 48 / 48 · 34 / 34 | <code>&lt;</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |
| 48 / 48 · 39 / 39 | <code>Foo</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#697821</code> |
| 48 / 48 · 42 / 42 | <code>&gt;</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |

The measurement file records 0 adjacent-glyph spacing changes of at least 0.05 pt and 0 aligned line-break changes on this page. Both editions’ exact glyph positions and row baselines are included.

## Page 3

30,601 of 2,005,644 pixels differ. [Page sheet](page-comparison.pdf#page=36)

### Code highlighting

| Published / revised line · glyph | Text | Published use | Revised use | Published font and RGB | Revised font and RGB |
| --- | --- | --- | --- | --- | --- |
| 12 / 12 · 74 / 74 | <code>this</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#008000</code> |
| 13 / 13 · 49 / 49 | <code>this</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#008000</code> |
| 13 / 13 · 53 / 53 | <code>@coroutineScope</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#757500</code> |
| 13 / 13 · 69 / 69 | <code>Coroutine</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#697821</code> |
| 13 / 13 · 78 / 78 | <code>&lt;</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |
| 13 / 13 · 79 / 79 | <code>Unit</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#B00040</code> |
| 13 / 13 · 83 / 83 | <code>&gt;</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |
| 15 / 15 · 16 / 16 | <code>it</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#008000</code> |
| 20 / 20 · 8 / 8 | <code>*</code> | code block | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |
| 23 / 23 · 63 / 63 | <code>launch</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#697821</code> |
| 24 / 24 · 29 / 29 | <code>reified</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#008000</code> |
| 25 / 25 · 17 / 17 | <code>*</code> | code block | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |
| 26 / 26 · 72 / 72 | <code>launch</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#697821</code> |
| 27 / 27 · 13 / 13 | <code>InnerType</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#697821</code> |
| 28 / 28 · 39 / 39 | <code>*</code> | code block | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |
| 36 / 36 · 74 / 74 | <code>&lt;</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |
| 36 / 36 · 76 / 76 | <code>&gt;</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |
| 41 / 41 · 55 / 55 | <code>once?</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#008000</code> |
| 41 / 41 · 61 / 61 | <code>once</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#008000</code> |
| 41 / 41 · 66 / 66 | <code>once+</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#008000</code> |

The measurement file records 12 adjacent-glyph spacing changes of at least 0.05 pt and 0 aligned line-break changes on this page. Both editions’ exact glyph positions and row baselines are included.

<details><summary>Character edits, line breaks, and measured spacing</summary>

| Published / revised line | Glyph positions, published / revised | Adjacent glyphs | Contains a space | Published advance, pt | Revised advance, pt |
| --- | --- | --- | --- | --- | --- |
| 23 / 23 | 22–23 / 22–23 | <code>, · 1</code> | no | 2.213 | 2.802 |
| 35 / 35 | 12–13 / 12–13 | <code>, · w</code> | yes | 6.341 | 6.412 |
| 35 / 35 | 14–15 / 14–15 | <code>e · o</code> | yes | 7.977 | 8.028 |
| 35 / 35 | 18–19 / 18–19 | <code>y · p</code> | yes | 8.841 | 8.892 |
| 35 / 35 | 25–26 / 25–26 | <code>e · t</code> | yes | 7.987 | 8.038 |
| 35 / 35 | 27–28 / 27–28 | <code>o · i</code> | yes | 8.556 | 8.607 |
| 35 / 35 | 36–37 / 36–37 | <code>e · n</code> | yes | 7.987 | 8.038 |
| 35 / 35 | 43–44 / 43–44 | <code>l · t</code> | yes | 6.300 | 6.351 |
| 35 / 35 | 47–48 / 47–48 | <code>e · m</code> | yes | 7.987 | 8.038 |
| 35 / 35 | 54–55 / 54–55 | <code>s · 2</code> | no | 4.606 | 4.013 |
| 35 / 35 | 66–67 / 66–67 | <code>d · i</code> | yes | 9.125 | 9.176 |
| 40 / 40 | 79–80 / 79–80 | <code>. · 3</code> | no | 2.172 | 2.770 |

</details>

<details><summary>Positions of aligned rows</summary>

| Published / revised line | Aligned glyphs | First x, published / revised (pt) | Baseline y, published / revised (pt) | Minimum / maximum horizontal movement (pt) |
| --- | --- | --- | --- | --- |
| 23 / 23 | 77 | 93.600 / 93.600 | 424.831 / 424.831 | -0.195 / 0.394 |
| 35 / 35 | 78 | 93.600 / 93.600 | 620.569 / 620.569 | -0.146 / 0.457 |
| 40 / 40 | 80 | 93.600 / 93.600 | 680.345 / 680.345 | 0.000 / 0.598 |

</details>

## Page 4

19,746 of 2,005,644 pixels differ. [Page sheet](page-comparison.pdf#page=37)

### Text

These are runs of words from the two PDFs in reading order on this numbered page. A row can also reflect a line-end hyphen, a footnote or text moving onto another page. The raw measurements include punctuation and per-character edits. [Proofreading record](../prose-review.md)

| Published | Revised |
| --- | --- |
| <code>refernce</code> | <code>reference</code> |

### Code highlighting

| Published / revised line · glyph | Text | Published use | Revised use | Published font and RGB | Revised font and RGB |
| --- | --- | --- | --- | --- | --- |
| 6 / 6 · 9 / 9 | <code>break</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#008000</code> |
| 6 / 6 · 62 / 62 | <code>modal</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#008000</code> |
| 8 / 8 · 59 / 59 | <code>modal</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#008000</code> |
| 14 / 14 · 35 / 35 | <code>modal!</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#008000</code> |
| 14 / 14 · 68 / 68 | <code>modal?</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#008000</code> |
| 21 / 21 · 24 / 24 | <code>modal</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#008000</code> |
| 21 / 21 · 31 / 31 | <code>modal?</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#008000</code> |
| 31 / 31 · 49 / 49 | <code>Any</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#B00040</code> |
| 34 / 34 · 32 / 32 | <code>as</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#008000</code> |
| 34 / 34 · 37 / 37 | <code>foo</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#697821</code> |
| 34 / 34 · 47 / 47 | <code>as</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#008000</code> |
| 34 / 34 · 49 / 49 | <code>?</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |
| 34 / 34 · 52 / 52 | <code>?.</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |
| 34 / 34 · 54 / 54 | <code>foo</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#697821</code> |
| 38 / 38 · 56 / 56 | <code>Any</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#B00040</code> |
| 39 / 39 · 1 / 1 | <code>fun</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#008000</code> |
| 39 / 39 · 4 / 4 | <code>foo</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#0000FF</code> |
| 39 / 39 · 10 / 10 | <code>object</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#008000</code> |
| 39 / 39 · 16 / 16 | <code>M</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#0000FF</code> |
| 39 / 39 · 59 / 59 | <code>modal</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#008000</code> |
| 42 / 42 · 13 / 13 | <code>xFE</code> | code block | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |
| 45 / 45 · 23 / 23 | <code>finally</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#008000</code> |

The measurement file records 0 adjacent-glyph spacing changes of at least 0.05 pt and 0 aligned line-break changes on this page. Both editions’ exact glyph positions and row baselines are included.

<details><summary>Character edits, line breaks, and measured spacing</summary>

| Change | Published line | Published characters | Revised line | Revised characters |
| --- | --- | --- | --- | --- |
| insert | 35 | <code></code> | 35 | <code>e</code> |

</details>

<details><summary>Positions of aligned rows</summary>

| Published / revised line | Aligned glyphs | First x, published / revised (pt) | Baseline y, published / revised (pt) | Minimum / maximum horizontal movement (pt) |
| --- | --- | --- | --- | --- |
| 35 / 35 | 52 | 93.600 / 93.600 | 573.713 / 573.713 | 0.000 / 4.423 |

</details>

## Page 5

27,643 of 2,005,644 pixels differ. [Page sheet](page-comparison.pdf#page=38)

### Code highlighting

| Published / revised line · glyph | Text | Published use | Revised use | Published font and RGB | Revised font and RGB |
| --- | --- | --- | --- | --- | --- |
| 1 / 1 · 51 / 51 | <code>inner</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#008000</code> |
| 1 / 1 · 58 / 58 | <code>object</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#008000</code> |
| 4 / 4 · 12 / 12 | <code>modal!</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#008000</code> |
| 6 / 6 · 20 / 20 | <code>modal!</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#008000</code> |
| 6 / 6 · 29 / 29 | <code>modal?</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#008000</code> |
| 13 / 13 · 31 / 31 | <code>modal!</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#008000</code> |
| 16 / 16 · 18 / 18 | <code>modal</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#008000</code> |
| 21 / 21 · 41 / 41 | <code>modal</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#008000</code> |
| 26 / 26 · 20 / 20 | <code>using var</code> | inline code | inline code | JetBrainsMono-Bold <code>#000000</code> | JetBrainsMono-Regular <code>#000000</code> |
| 26 / 26 · 38 / 38 | <code>C#</code> | inline code | inline code | JetBrainsMono-Bold <code>#000000</code> | JetBrainsMono-Regular <code>#000000</code> |

The measurement file records 4 adjacent-glyph spacing changes of at least 0.05 pt and 0 aligned line-break changes on this page. Both editions’ exact glyph positions and row baselines are included.

<details><summary>Character edits, line breaks, and measured spacing</summary>

| Published / revised line | Glyph positions, published / revised | Adjacent glyphs | Contains a space | Published advance, pt | Revised advance, pt |
| --- | --- | --- | --- | --- | --- |
| 26 / 26 | 19–20 / 19–20 | <code>g · u</code> | yes | 9.544 | 9.046 |
| 26 / 26 | 27–28 / 27–28 | <code>r · s</code> | yes | 8.597 | 8.099 |
| 26 / 26 | 37–38 / 37–38 | <code>m · C</code> | yes | 13.360 | 12.862 |
| 29 / 29 | 25–26 / 25–26 | <code>/ · ⟩</code> | yes | 38.512 | 33.730 |

</details>

<details><summary>Positions of aligned rows</summary>

| Published / revised line | Aligned glyphs | First x, published / revised (pt) | Baseline y, published / revised (pt) | Minimum / maximum horizontal movement (pt) |
| --- | --- | --- | --- | --- |
| 26 / 26 | 39 | 93.600 / 93.600 | 459.931 / 459.931 | -1.494 / 0.000 |
| 29 / 29 | 29 | 103.164 / 103.164 | 501.774 / 501.774 | -4.782 / 0.000 |

</details>

## Page 6

16,640 of 2,005,644 pixels differ. [Page sheet](page-comparison.pdf#page=39)

### Code highlighting

| Published / revised line · glyph | Text | Published use | Revised use | Published font and RGB | Revised font and RGB |
| --- | --- | --- | --- | --- | --- |
| 15 / 15 · 7 / 7 | <code>@f</code> | code block | code block | JetBrainsMono-Regular <code>#AB21FF</code> | JetBrainsMono-Regular <code>#757500</code> |
| 16 / 16 · 7 / 7 | <code>@g</code> | code block | code block | JetBrainsMono-Regular <code>#AB21FF</code> | JetBrainsMono-Regular <code>#757500</code> |
| 31 / 31 · 7 / 7 | <code>@r</code> | code block | code block | JetBrainsMono-Regular <code>#AB21FF</code> | JetBrainsMono-Regular <code>#757500</code> |
| 34 / 34 · 16 / 16 | <code>f</code> | code block | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#697821</code> |
| 35 / 35 · 16 / 16 | <code>g</code> | code block | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#697821</code> |

The measurement file records 2 adjacent-glyph spacing changes of at least 0.05 pt and 0 aligned line-break changes on this page. Both editions’ exact glyph positions and row baselines are included.

<details><summary>Character edits, line breaks, and measured spacing</summary>

| Published / revised line | Glyph positions, published / revised | Adjacent glyphs | Contains a space | Published advance, pt | Revised advance, pt |
| --- | --- | --- | --- | --- | --- |
| 12 / 12 | 68–69 / 68–69 | <code>k · ,</code> | no | 5.286 | 4.670 |
| 12 / 12 | 69–70 / 69–70 | <code>, · 4</code> | no | 2.228 | 2.825 |

</details>

<details><summary>Positions of aligned rows</summary>

| Published / revised line | Aligned glyphs | First x, published / revised (pt) | Baseline y, published / revised (pt) | Minimum / maximum horizontal movement (pt) |
| --- | --- | --- | --- | --- |
| 12 / 12 | 71 | 93.242 / 93.242 | 265.421 / 265.421 | -0.599 / 0.017 |
| 47 / 47 | 47 | 103.796 / 103.796 | 747.400 / 748.290 | 0.000 / 0.000 |

</details>

## Page 7

50,822 of 2,005,644 pixels differ. [Page sheet](page-comparison.pdf#page=40)

### Code highlighting

| Published / revised line · glyph | Text | Published use | Revised use | Published font and RGB | Revised font and RGB |
| --- | --- | --- | --- | --- | --- |
| 4 / 4 · 1 / 1 | <code>with</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#008000</code> |
| 4 / 4 · 23 / 23 | <code>with</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#008000</code> |
| 5 / 5 · 1 / 1 | <code>continue</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#008000</code> |
| 5 / 5 · 9 / 9 | <code>@Mode</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#757500</code> |
| 5 / 5 · 15 / 15 | <code>break</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#008000</code> |
| 5 / 5 · 20 / 20 | <code>@Mode</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#757500</code> |
| 5 / 5 · 30 / 30 | <code>modal</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#008000</code> |
| 5 / 5 · 35 / 35 | <code>@Mode</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#757500</code> |
| 9 / 9 · 66 / 66 | <code>modal</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#008000</code> |
| 9 / 9 · 71 / 71 | <code>@AppendOnly</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#757500</code> |
| 17 / 17 · 6 / 6 | <code>@AppendOnly</code> | code block | code block | JetBrainsMono-Regular <code>#AB21FF</code> | JetBrainsMono-Regular <code>#757500</code> |
| 18 / 18 · 6 / 6 | <code>@AppendOnly</code> | code block | code block | JetBrainsMono-Regular <code>#AB21FF</code> | JetBrainsMono-Regular <code>#757500</code> |
| 23 / 23 · 19 / 19 | <code>iterate</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#697821</code> |
| 23 / 23 · 42 / 42 | <code>iterate</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#697821</code> |
| 26 / 26 · 10 / 10 | <code>.</code> | code block | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |
| 31 / 31 · 12 / 12 | <code>continue</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#008000</code> |
| 31 / 31 · 20 / 20 | <code>@Mode</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#757500</code> |
| 34 / 34 · 9 / 9 | <code>@Unlocked</code> | code block | code block | JetBrainsMono-Regular <code>#AB21FF</code> | JetBrainsMono-Regular <code>#757500</code> |
| 39 / 39 · 47 / 47 | <code>break</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#008000</code> |
| 39 / 39 · 52 / 52 | <code>@Mode</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#757500</code> |
| 39 / 39 · 69 / 69 | <code>break</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#008000</code> |
| 41 / 41 · 5 / 5 | <code>break</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#008000</code> |
| 41 / 41 · 13 / 13 | <code>modal</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#008000</code> |
| 41 / 41 · 35 / 35 | <code>continue</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#008000</code> |
| 41 / 41 · 43 / 43 | <code>@Mode</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#757500</code> |
| 48 / 48 · 24 / 24 | <code>break</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#008000</code> |
| 48 / 48 · 32 / 32 | <code>continue</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#008000</code> |

The measurement file records 83 adjacent-glyph spacing changes of at least 0.05 pt and 2 aligned line-break changes on this page. Both editions’ exact glyph positions and row baselines are included.

<details><summary>Character edits, line breaks, and measured spacing</summary>

| Published rows | Revised rows | Before boundary | After boundary |
| --- | --- | --- | --- |
| 42 → 43 | 42 → 42 | <code>ides an embedded</code> | <code>type-safe DSL for</code> |
| 43 → 43 | 42 → 43 | <code>type-safe</code> | <code>DSL for construct</code> |

| Published / revised line | Glyph positions, published / revised | Adjacent glyphs | Contains a space | Published advance, pt | Revised advance, pt |
| --- | --- | --- | --- | --- | --- |
| 5 / 5 | 14–15 / 14–15 | <code>, · b</code> | yes | 7.717 | 7.662 |
| 5 / 5 | 25–26 / 25–26 | <code>, · 5</code> | no | 2.227 | 2.825 |
| 5 / 5 | 26–27 / 26–27 | <code>5 · a</code> | yes | 9.359 | 9.303 |
| 5 / 5 | 40–41 / 40–41 | <code>. · I</code> | yes | 11.026 | 10.894 |
| 5 / 5 | 46–47 / 46–47 | <code>l · b</code> | yes | 7.408 | 7.357 |
| 5 / 5 | 57–58 / 57–58 | <code>o · a</code> | yes | 9.664 | 9.613 |
| 5 / 5 | 72–73 / 72–73 | <code>g · m</code> | yes | 9.654 | 9.603 |
| 42 / 42 | 1–2 / 1–2 | <code>a · u</code> | no | 5.081 | 4.882 |
| 42 / 42 | 2–3 / 2–3 | <code>u · t</code> | no | 5.650 | 5.428 |
| 42 / 42 | 3–4 / 3–4 | <code>t · o</code> | no | 3.953 | 3.798 |
| 42 / 42 | 4–5 / 4–5 | <code>o · m</code> | no | 5.081 | 4.882 |
| 42 / 42 | 5–6 / 5–6 | <code>m · a</code> | no | 8.465 | 8.133 |
| 42 / 42 | 6–7 / 6–7 | <code>a · t</code> | no | 5.081 | 4.882 |
| 42 / 42 | 7–8 / 7–8 | <code>t · a</code> | no | 3.953 | 3.798 |
| 42 / 42 | 8–9 / 8–9 | <code>a · .</code> | no | 5.081 | 4.882 |
| 42 / 42 | 9–10 / 9–10 | <code>. · F</code> | yes | 10.477 | 6.893 |
| 42 / 42 | 10–11 / 10–11 | <code>F · o</code> | no | 5.802 | 5.546 |
| 42 / 42 | 11–12 / 11–12 | <code>o · r</code> | no | 5.081 | 4.882 |
| 42 / 42 | 12–13 / 12–13 | <code>r · a</code> | yes | 8.363 | 6.415 |
| 42 / 42 | 13–14 / 13–14 | <code>a · n</code> | no | 5.081 | 4.882 |
| 42 / 42 | 14–15 / 14–15 | <code>n · e</code> | yes | 10.050 | 8.035 |
| 42 / 42 | 15–16 / 15–16 | <code>e · x</code> | no | 4.512 | 4.335 |
| 42 / 42 | 16–17 / 16–17 | <code>x · a</code> | no | 5.365 | 5.155 |
| 42 / 42 | 17–18 / 17–18 | <code>a · m</code> | no | 5.081 | 4.882 |
| 42 / 42 | 18–19 / 18–19 | <code>m · p</code> | no | 8.465 | 8.133 |
| 42 / 42 | 19–20 / 19–20 | <code>p · l</code> | no | 5.650 | 5.428 |
| 42 / 42 | 20–21 / 20–21 | <code>l · e</code> | no | 2.825 | 2.714 |
| 42 / 42 | 21–22 / 21–22 | <code>e · l</code> | yes | 8.902 | 6.932 |
| 42 / 42 | 22–23 / 22–23 | <code>l · e</code> | no | 2.825 | 2.714 |
| 42 / 42 | 23–24 / 23–24 | <code>e · t</code> | no | 4.512 | 4.335 |
| 42 / 42 | 24–25 / 24–25 | <code>t · u</code> | yes | 8.353 | 6.405 |
| 42 / 42 | 25–26 / 25–26 | <code>u · s</code> | no | 5.650 | 5.428 |
| 42 / 42 | 26–27 / 26–27 | <code>s · c</code> | yes | 8.394 | 6.444 |
| 42 / 42 | 27–28 / 27–28 | <code>c · o</code> | no | 4.512 | 4.335 |
| 42 / 42 | 28–29 / 28–29 | <code>o · n</code> | no | 5.081 | 4.882 |
| 42 / 42 | 29–30 / 29–30 | <code>n · s</code> | no | 5.650 | 5.428 |
| 42 / 42 | 30–31 / 30–31 | <code>s · i</code> | no | 4.004 | 3.847 |
| 42 / 42 | 31–32 / 31–32 | <code>i · d</code> | no | 2.825 | 2.714 |
| 42 / 42 | 32–33 / 32–33 | <code>d · e</code> | no | 5.650 | 5.428 |
| 42 / 42 | 33–34 / 33–34 | <code>e · r</code> | no | 4.512 | 4.335 |
| 42 / 42 | 34–35 / 34–35 | <code>r · a</code> | yes | 8.384 | 6.424 |
| 42 / 42 | 35–36 / 35–36 | <code>a · n</code> | no | 5.081 | 4.882 |
| 42 / 42 | 36–37 / 36–37 | <code>n · H</code> | yes | 10.040 | 8.035 |
| 42 / 42 | 37–38 / 37–38 | <code>H · T</code> | no | 7.621 | 7.323 |
| 42 / 42 | 38–39 / 38–39 | <code>T · M</code> | no | 7.337 | 7.049 |
| 42 / 42 | 39–40 / 39–40 | <code>M · L</code> | no | 9.318 | 8.953 |
| 42 / 42 | 40–41 / 40–41 | <code>L · b</code> | yes | 10.751 | 8.699 |
| 42 / 42 | 41–42 / 41–42 | <code>b · u</code> | no | 5.650 | 5.428 |
| 42 / 42 | 42–43 / 42–43 | <code>u · i</code> | no | 5.650 | 5.428 |
| 42 / 42 | 43–44 / 43–44 | <code>i · l</code> | no | 2.825 | 2.714 |
| 42 / 42 | 44–45 / 44–45 | <code>l · d</code> | no | 2.825 | 2.714 |
| 42 / 42 | 45–46 / 45–46 | <code>d · e</code> | no | 5.650 | 5.428 |
| 42 / 42 | 46–47 / 46–47 | <code>e · r</code> | no | 4.512 | 4.335 |
| 42 / 42 | 47–48 / 47–48 | <code>r · .</code> | no | 3.983 | 3.827 |
| 42 / 42 | 48–49 / 48–49 | <code>. · 6</code> | no | 3.425 | 2.721 |
| 42 / 42 | 49–50 / 49–50 | <code>6 · I</code> | yes | 12.121 | 8.651 |
| 42 / 42 | 50–51 / 50–51 | <code>I · t</code> | no | 3.668 | 3.525 |
| 42 / 42 | 51–52 / 51–52 | <code>t · p</code> | yes | 8.343 | 6.395 |
| 42 / 42 | 52–53 / 52–53 | <code>p · r</code> | no | 5.650 | 5.428 |
| 42 / 42 | 53–54 / 53–54 | <code>r · o</code> | no | 3.983 | 3.827 |
| 42 / 42 | 54–55 / 54–55 | <code>o · v</code> | no | 4.817 | 4.608 |
| 42 / 42 | 55–56 / 55–56 | <code>v · i</code> | no | 5.365 | 5.155 |
| 42 / 42 | 56–57 / 56–57 | <code>i · d</code> | no | 2.825 | 2.714 |
| 42 / 42 | 57–58 / 57–58 | <code>d · e</code> | no | 5.650 | 5.428 |
| 42 / 42 | 58–59 / 58–59 | <code>e · s</code> | no | 4.512 | 4.335 |
| 42 / 42 | 59–60 / 59–60 | <code>s · a</code> | yes | 8.384 | 6.444 |
| 42 / 42 | 60–61 / 60–61 | <code>a · n</code> | no | 5.081 | 4.882 |
| 42 / 42 | 61–62 / 61–62 | <code>n · e</code> | yes | 10.050 | 8.025 |
| 42 / 42 | 62–63 / 62–63 | <code>e · m</code> | no | 4.512 | 4.335 |
| 42 / 42 | 63–64 / 63–64 | <code>m · b</code> | no | 8.190 | 7.869 |
| 42 / 42 | 64–65 / 64–65 | <code>b · e</code> | no | 5.924 | 5.702 |
| 42 / 42 | 65–66 / 65–66 | <code>e · d</code> | no | 4.512 | 4.335 |
| 42 / 42 | 66–67 / 66–67 | <code>d · d</code> | no | 5.650 | 5.428 |
| 42 / 42 | 67–68 / 67–68 | <code>d · e</code> | no | 5.650 | 5.428 |
| 42 / 42 | 68–69 / 68–69 | <code>e · d</code> | no | 4.512 | 4.335 |
| 43 / 42 | 1–2 / 70–71 | <code>t · y</code> | no | 3.597 | 3.525 |
| 43 / 42 | 2–3 / 71–72 | <code>y · p</code> | no | 5.260 | 5.155 |
| 43 / 42 | 3–4 / 72–73 | <code>p · e</code> | no | 5.818 | 5.702 |
| 43 / 42 | 4–5 / 73–74 | <code>e · -</code> | no | 4.423 | 4.335 |
| 43 / 42 | 5–6 / 74–75 | <code>- · s</code> | no | 3.318 | 3.251 |
| 43 / 42 | 6–7 / 75–76 | <code>s · a</code> | no | 3.925 | 3.847 |
| 43 / 42 | 7–8 / 76–77 | <code>a · f</code> | no | 4.981 | 4.882 |
| 43 / 42 | 8–9 / 77–78 | <code>f · e</code> | no | 3.049 | 2.988 |

</details>

<details><summary>Positions of aligned rows</summary>

| Published / revised line | Aligned glyphs | First x, published / revised (pt) | Baseline y, published / revised (pt) | Minimum / maximum horizontal movement (pt) |
| --- | --- | --- | --- | --- |
| 5 / 5 | 77 | 93.600 / 93.600 | 151.384 / 151.384 | -0.055 / 0.543 |
| 42 / 42 | 69 | 93.600 / 93.600 | 647.523 / 647.523 | -40.395 / 0.000 |
| 43 / 42 | 9 | 93.600 / 93.600 | 659.478 / 647.523 | 369.362 / 370.050 |
| 43 / 43 | 23 | 93.600 / 93.600 | 659.478 / 659.478 | -42.112 / -42.112 |
| 48 / 48 | 87 | 103.796 / 103.796 | 729.908 / 738.662 | 0.000 / 0.000 |
| 49 / 49 | 99 | 103.796 / 103.796 | 739.535 / 748.289 | 0.000 / 0.000 |

</details>

## Page 8

31,029 of 2,005,644 pixels differ. [Page sheet](page-comparison.pdf#page=41)

### Code highlighting

| Published / revised line · glyph | Text | Published use | Revised use | Published font and RGB | Revised font and RGB |
| --- | --- | --- | --- | --- | --- |
| 4 / 4 · 14 / 14 | <code>@AwaitsBody</code> | code block | code block | JetBrainsMono-Regular <code>#AB21FF</code> | JetBrainsMono-Regular <code>#757500</code> |
| 12 / 12 · 45 / 45 | <code>&quot;html&quot;</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#BA2121</code> |
| 16 / 16 · 30 / 30 | <code>with</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#008000</code> |
| 17 / 17 · 40 / 40 | <code>class</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#008000</code> |
| 17 / 17 · 45 / 45 | <code>Parent</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#0000FF</code> |
| 17 / 17 · 51 / 51 | <code>with</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#008000</code> |
| 19 / 19 · 50 / 50 | <code>continue</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#008000</code> |
| 19 / 19 · 58 / 58 | <code>@Mode</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#757500</code> |
| 19 / 19 · 73 / 73 | <code>modal</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#008000</code> |
| 19 / 19 · 78 / 78 | <code>@Mode</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#757500</code> |
| 20 / 20 · 20 / 20 | <code>class</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#008000</code> |
| 20 / 20 · 25 / 25 | <code>Parent</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#0000FF</code> |
| 20 / 20 · 31 / 31 | <code>with</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#008000</code> |
| 20 / 20 · 52 / 52 | <code>init</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#008000</code> |
| 21 / 21 · 43 / 43 | <code>modal continue</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#008000</code> |
| 21 / 21 · 56 / 56 | <code>@NextMode</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#757500</code> |
| 22 / 22 · 16 / 16 | <code>finally</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#008000</code> |
| 22 / 22 · 47 / 47 | <code>modal</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#008000</code> |
| 22 / 22 · 52 / 52 | <code>@Mode</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#757500</code> |
| 23 / 23 · 19 / 19 | <code>modal!</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#008000</code> |
| 23 / 23 · 27 / 27 | <code>modal?</code> | inline code | inline code | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#008000</code> |
| 32 / 32 · 1 / 1 | <code>join</code> | code block | code block | JetBrainsMono-Bold <code>#008000</code> | JetBrainsMono-Regular <code>#000000</code> |
| 32 / 32 · 18 / 18 | <code>@Completed</code> | code block | code block | JetBrainsMono-Regular <code>#AB21FF</code> | JetBrainsMono-Regular <code>#757500</code> |
| 35 / 35 · 7 / 7 | <code>@await</code> | code block | code block | JetBrainsMono-Regular <code>#AB21FF</code> | JetBrainsMono-Regular <code>#757500</code> |

The measurement file records 7 adjacent-glyph spacing changes of at least 0.05 pt and 0 aligned line-break changes on this page. Both editions’ exact glyph positions and row baselines are included.

<details><summary>Character edits, line breaks, and measured spacing</summary>

| Published / revised line | Glyph positions, published / revised | Adjacent glyphs | Contains a space | Published advance, pt | Revised advance, pt |
| --- | --- | --- | --- | --- | --- |
| 4 / 4 | 26–27 / 26–27 | <code>/ · │</code> | yes | 14.346 | 9.564 |
| 5 / 5 | 54–55 / 54–55 | <code>/ · │</code> | yes | 14.346 | 9.564 |
| 6 / 6 | 3–4 / 3–4 | <code>/ · ↓</code> | yes | 14.346 | 9.564 |
| 8 / 8 | 7–8 / 7–8 | <code>/ · │</code> | yes | 14.346 | 9.564 |
| 9 / 9 | 54–55 / 54–55 | <code>/ · │</code> | yes | 14.346 | 9.564 |
| 10 / 10 | 3–4 / 3–4 | <code>/ · ↓</code> | yes | 14.346 | 9.564 |
| 43 / 43 | 26–27 / 26–27 | <code>s · 7</code> | no | 4.523 | 3.925 |

</details>

<details><summary>Positions of aligned rows</summary>

| Published / revised line | Aligned glyphs | First x, published / revised (pt) | Baseline y, published / revised (pt) | Minimum / maximum horizontal movement (pt) |
| --- | --- | --- | --- | --- |
| 4 / 4 | 27 | 112.729 / 112.729 | 145.406 / 145.406 | -4.782 / 0.000 |
| 5 / 5 | 64 | 112.729 / 112.729 | 158.517 / 158.517 | -4.782 / 0.000 |
| 6 / 6 | 4 | 103.164 / 103.164 | 170.472 / 170.472 | -4.782 / 0.000 |
| 8 / 8 | 8 | 112.729 / 112.729 | 194.383 / 194.383 | -4.782 / 0.000 |
| 9 / 9 | 64 | 112.729 / 112.729 | 207.493 / 207.493 | -4.782 / 0.000 |
| 10 / 10 | 4 | 103.164 / 103.164 | 219.449 / 219.449 | -4.782 / 0.000 |
| 43 / 43 | 75 | 93.600 / 93.600 | 703.105 / 703.105 | -0.598 / 0.000 |

</details>
