# Literate Kotlin

This comparison covers the first Markdown edition, before the inline highlighting and prose revisions. [Current papers](../../README.md)

The inline examples on page 1 change both occurrences of `set`, one `def` and one `fun` from bold green to regular black. Seven inline `▸` glyphs on page 2 change from DejaVu Sans Mono to JetBrains Mono while retaining black. Footnote 1 moves across the period following “Kotlin Tour”.

[Published PDF](../../published/kotlin_literate.pdf) · [Rebuilt PDF](baseline/pdf/kotlin_literate.pdf) · [Exact glyph measurements and masks](literate.json.gz) · [Reading guide](README.md#how-to-read-the-measurements)

| Page | Visual comparison | Changed pixels | Page area | Listing glyph areas | Inline code areas | Monospaced links | Elsewhere |
| --- | --- | --- | --- | --- | --- | --- | --- |
| [1](#page-1) | [sheet 16](page-comparison.pdf#page=16) | 8,006 | 0.399% | 4,518 | 3,001 | 487 | 0 |
| [2](#page-2) | [sheet 17](page-comparison.pdf#page=17) | 38,176 | 1.903% | 16,776 | 9,777 | 0 | 11,623 |
| [3](#page-3) | [sheet 18](page-comparison.pdf#page=18) | 12,807 | 0.639% | 2,350 | 10,457 | 0 | 0 |
| [4](#page-4) | [sheet 19](page-comparison.pdf#page=19) | 16,399 | 0.818% | 13,113 | 2,281 | 936 | 69 |

## PDF file, fonts and navigation

The files contain 95,601 and 87,260 bytes respectively. The cross-reference tables contain 154 and 144 slots. File hashes, trailer contents, embedded font hashes, vector paths, image digests, bookmark destinations and link rectangles are in the measurement file.

| Metadata | Published | Rebuilt |
| --- | --- | --- |
| format | <code>PDF 1.5</code> | <code>PDF 1.7</code> |
| producer | <code>LuaTeX-1.18.0</code> | <code>LuaTeX-1.24.0</code> |

| Typeface with a version or availability change | Published | Rebuilt |
| --- | --- | --- |
| DejaVuSansMono | Version 2.34 | absent |
| JetBrainsMono-Bold | Version 2.242 | Version 2.304 |
| JetBrainsMono-Regular | Version 2.242 | Version 2.304 |

The hyperlink destinations agree. The measurement file records the clickable rectangles and internal destination coordinates in both editions.

## Page 1

[Published page](../../published/kotlin_literate.pdf#page=1) · [Rebuilt page](baseline/pdf/kotlin_literate.pdf#page=1) · [Side-by-side and difference mask](page-comparison.pdf#page=16)

### Code indentation and spacing

9 of the 9 nonblank listing lines start at exactly the same x coordinate. Every displayed listing line also has the same characters and internal column spacing.

### Highlighting and typeface changes

| Line · glyph | Text | Use | Published | Rebuilt |
| --- | --- | --- | --- | --- |
| L18 · 31→31 | <code>set</code> | inline code | JetBrainsMono-Bold <code>#008000</code> | JetBrainsMono-Regular <code>#000000</code> |
| L18 · 43→43 | <code>set</code> | inline code | JetBrainsMono-Bold <code>#008000</code> | JetBrainsMono-Regular <code>#000000</code> |
| L19 · 1→1 | <code>def</code> | inline code | JetBrainsMono-Bold <code>#008000</code> | JetBrainsMono-Regular <code>#000000</code> |
| L19 · 7→7 | <code>fun</code> | inline code | JetBrainsMono-Bold <code>#008000</code> | JetBrainsMono-Regular <code>#000000</code> |
| L35 · 4→4 | <code>example</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#0000FF</code> |
| L42 · 4→4 | <code>main</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#0000FF</code> |
| L45 · 1→1 | <code>■</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |

### Inline code and monospaced links with changed pixels or styling

Each occurrence is a contiguous aligned passage. The pixel test covers its old and new page coordinates, so movement or a nearby glyph can affect the result.

| Line · glyph | Inline passage | Use | Face/color on aligned characters | Changed pixels in area |
| --- | --- | --- | --- | --- |
| L2 · 20→20 | <code>a@kuklev.com</code> | monospaced link | same | yes |
| L17 · 38→38 | <code>2a·b</code> | inline code | same | yes |
| L17 · 60→60 | <code>{ x ↦ f(x) }</code> | inline code | same | yes |
| L18 · 31→31 | <code>set x = 2x + 1</code> | inline code | changed | yes |
| L18 · 43→43 | <code>set obj.counter += i</code> | inline code | changed | yes |
| L19 · 1→1 | <code>def</code> | inline code | changed | yes |
| L19 · 7→7 | <code>fun</code> | inline code | changed | yes |
| L19 · 24→24 | <code>Int16/32/64</code> | inline code | same | yes |
| L19 · 38→38 | <code>Short/Int/Long</code> | inline code | same | yes |
| L20 · 1→1 | <code>Int</code> | inline code | same | yes |
| L21 · 40→40 | <code>x·y</code> | inline code | same | yes |
| L21 · 44→44 | <code>p/q</code> | inline code | same | yes |
| L21 · 65→65 | <code>a..b</code> | inline code | same | yes |
| L21 · 73→73 | <code>a..&lt;b</code> | inline code | same | yes |
| L22 · 66→66 | <code>n : Int</code> | inline code | same | yes |
| L23 · 8→8 | <code>name: value</code> | inline code | same | yes |
| L27 · 68→68 | <code>/* */</code> | inline code | same | yes |
| L28 · 4→4 | <code>&quot;&quot;&quot;</code> | inline code | same | yes |
| L29 · 44→44 | <code>{- -}</code> | inline code | same | yes |
| L46 · 55→55 | <code>■ main</code> | inline code | same | yes |

## Page 2

[Published page](../../published/kotlin_literate.pdf#page=2) · [Rebuilt page](baseline/pdf/kotlin_literate.pdf#page=2) · [Side-by-side and difference mask](page-comparison.pdf#page=17)

### Code indentation and spacing

17 of the 17 nonblank listing lines start at exactly the same x coordinate. Every displayed listing line also has the same characters and internal column spacing.

### Highlighting and typeface changes

| Line · glyph | Text | Use | Published | Rebuilt |
| --- | --- | --- | --- | --- |
| L9 · 4→4 | <code>greet</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#0000FF</code> |
| L10 · 8→8 | <code>~</code> | code block | JetBrainsMono-Regular <code>#666666</code> | JetBrainsMono-Regular <code>#008000</code> |
| L10 · 9→9 | <code>Hello,</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#008000</code> |
| L10 · 15→15 | <code>\{</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#A35978</code> |
| L10 · 21→21 | <code>}</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#A35978</code> |
| L10 · 22→22 | <code>!</code> | code block | JetBrainsMono-Regular <code>#666666</code> | JetBrainsMono-Regular <code>#008000</code> |
| L13 · 7→7 | <code>~</code> | code block | JetBrainsMono-Regular <code>#666666</code> | JetBrainsMono-Regular <code>#008000</code> |
| L14 · 1→1 | <code>Olaf Taanensen</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#008000</code> |
| L15 · 1→1 | <code>Tordenskiolds</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#008000</code> |
| L15 · 14→14 | <code>24</code> | code block | JetBrainsMono-Regular <code>#666666</code> | JetBrainsMono-Regular <code>#008000</code> |
| L16 · 6→6 | <code>~</code> | code block | JetBrainsMono-Regular <code>#666666</code> | JetBrainsMono-Regular <code>#008000</code> |
| L16 · 7→7 | <code>Oslo</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#008000</code> |
| L27 · 68→68 | <code>▸</code> | inline code | DejaVuSansMono <code>#000000</code> | JetBrainsMono-Regular <code>#000000</code> |
| L27 · 72→72 | <code>▸</code> | inline code | DejaVuSansMono <code>#000000</code> | JetBrainsMono-Regular <code>#000000</code> |
| L28 · 52→52 | <code>▸</code> | inline code | DejaVuSansMono <code>#000000</code> | JetBrainsMono-Regular <code>#000000</code> |
| L28 · 69→69 | <code>▸</code> | inline code | DejaVuSansMono <code>#000000</code> | JetBrainsMono-Regular <code>#000000</code> |
| L32 · 25→25 | <code>▸</code> | inline code | DejaVuSansMono <code>#000000</code> | JetBrainsMono-Regular <code>#000000</code> |
| L34 · 6→6 | <code>▸</code> | code block | DejaVuSansMono <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |
| L37 · 1→1 | <code>▸</code> | code block | DejaVuSansMono <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |
| L38 · 1→1 | <code>▸</code> | code block | DejaVuSansMono <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |
| L38 · 11→11 | <code>▸</code> | code block | DejaVuSansMono <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |
| L38 · 19→19 | <code>fun</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#008000</code> |
| L40 · 1→1 | <code>▸</code> | code block | DejaVuSansMono <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |
| L40 · 7→7 | <code>?</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |
| L41 · 5→5 | <code>▸</code> | inline code | DejaVuSansMono <code>#000000</code> | JetBrainsMono-Regular <code>#000000</code> |
| L41 · 44→44 | <code>▸</code> | inline code | DejaVuSansMono <code>#000000</code> | JetBrainsMono-Regular <code>#000000</code> |
| L45 · 1→1 | <code>▸</code> | code block | DejaVuSansMono <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |
| L45 · 35→35 | <code>&#x27;login</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#1A177D</code> |
| L46 · 1→1 | <code>▸</code> | code block | DejaVuSansMono <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |
| L46 · 2→2 | <code>where</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#008000</code> |
| L46 · 13→13 | <code>≠</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |

### Inline code and monospaced links with changed pixels or styling

Each occurrence is a contiguous aligned passage. The pixel test covers its old and new page coordinates, so movement or a nearby glyph can affect the result.

| Line · glyph | Inline passage | Use | Face/color on aligned characters | Changed pixels in area |
| --- | --- | --- | --- | --- |
| L2 · 65→65 | <code>a.map { println(it) }</code> | inline code | same | yes |
| L3 · 10→10 | <code>a.map({ println(it) })</code> | inline code | same | yes |
| L3 · 65→65 | <code>String</code> | inline code | same | yes |
| L4 · 2→2 | <code>AdditionalContext.()-&gt; String&lt;INTERPOLATION_STYLE&gt;</code> | inline code | same | yes |
| L7 · 31→31 | <code>\{…}</code> | inline code | same | yes |
| L7 · 71→71 | <code>String&lt;SQL&gt;</code> | inline code | same | yes |
| L8 · 68→68 | <code>$</code> | inline code | same | yes |
| L17 · 61→61 | <code>&#x27;x&#x27;</code> | inline code | same | yes |
| L18 · 46→46 | <code>(&#x27;usd, &#x27;eur)</code> | inline code | same | yes |
| L18 · 58→58 | <code>lang: &#x27;en-US</code> | inline code | same | yes |
| L20 · 29→29 | <code>X -&gt; Y</code> | inline code | same | yes |
| L20 · 52→52 | <code>(Xs)-&gt; Y</code> | inline code | same | yes |
| L21 · 42→42 | <code>sin x</code> | inline code | same | yes |
| L21 · 49→49 | <code>sin(x)</code> | inline code | same | yes |
| L21 · 58→58 | <code>f a b</code> | inline code | same | yes |
| L21 · 64→64 | <code>( f(a) )(b)</code> | inline code | same | yes |
| L23 · 57→57 | <code>log_(10) x</code> | inline code | same | yes |
| L27 · 67→67 | <code>x ▸foo ▸bar</code> | inline code | changed | yes |
| L28 · 1→1 | <code>bar(foo(x))</code> | inline code | same | yes |
| L28 · 41→41 | <code>(x.let f)</code> | inline code | same | yes |
| L28 · 51→51 | <code>x ▸f</code> | inline code | changed | yes |
| L28 · 57→57 | <code>(x?.let f)</code> | inline code | same | yes |
| L28 · 68→68 | <code>x ▸? f</code> | inline code | changed | yes |
| L30 · 22→22 | <code>obj.foo(…)</code> | inline code | same | yes |
| L30 · 64→64 | <code>foo</code> | inline code | same | yes |
| L31 · 14→14 | <code>foo</code> | inline code | same | yes |
| L32 · 25→25 | <code>▸</code> | inline code | changed | yes |
| L41 · 5→5 | <code>▸?</code> | inline code | changed | yes |
| L41 · 10→10 | <code>?.</code> | inline code | same | yes |
| L41 · 30→30 | <code>.firstOrNull</code> | inline code | same | yes |
| L41 · 44→44 | <code>▸first?</code> | inline code | changed | yes |
| L41 · 52→52 | <code>a.getOrNull(i)</code> | inline code | same | yes |
| L41 · 68→68 | <code>a[i]?</code> | inline code | same | yes |
| L43 · 22→22 | <code>SQL</code> | inline code | same | yes |

### Positions of aligned lines

The x and y columns give the first character’s horizontal origin and the line baseline. The Δx range covers all aligned characters in that row pair. A rewrapped row can occupy two entries.

| Published → rebuilt line | Published x/y, pt | Rebuilt x/y, pt | Δx min…max, pt | Δy min…max, pt | Δ effective size min…max, pt |
| --- | --- | --- | --- | --- | --- |
| L27 | 93.600 / 489.526 | 93.600 / 489.526 | -0.217 … 2.219 | 0.000 … 0.000 | -1.992 … 0.040 |
| L28 | 93.600 / 501.481 | 93.600 / 501.481 | -2.432 … 0.000 | 0.000 … 0.000 | -1.992 … 0.000 |
| L32 | 93.242 / 555.279 | 93.242 / 555.279 | -0.678 … 0.461 | 0.000 … 0.000 | -1.992 … 0.000 |
| L34 | 93.600 / 585.167 | 93.600 / 585.167 | -1.216 … 0.000 | 0.000 … 0.000 | -1.992 … 0.000 |
| L37 | 93.600 / 621.033 | 93.600 / 621.033 | -1.216 … 0.000 | 0.000 … 0.000 | -1.992 … 0.000 |
| L38 | 93.600 / 632.988 | 93.600 / 632.988 | -2.432 … 0.000 | 0.000 … 0.000 | -1.992 … 0.000 |
| L40 | 93.600 / 656.898 | 93.600 / 656.898 | -1.216 … 0.000 | 0.000 … 0.000 | -1.992 … 0.000 |
| L41 | 93.092 / 674.831 | 93.092 / 674.831 | -2.432 … 0.000 | 0.000 … 0.000 | -1.992 … 0.000 |
| L45 | 93.600 / 734.607 | 93.600 / 734.607 | -1.216 … 0.000 | 0.000 … 0.000 | -1.992 … 0.000 |
| L46 | 93.600 / 746.562 | 93.600 / 746.562 | -1.216 … 0.000 | 0.000 … 0.000 | -1.992 … 0.000 |

### Horizontal advances differing by at least 0.05 pt

Each entry measures the distance between two successive aligned nonspace character origins on the same line. The measurement includes the first character’s width and any intervening blank space.

| Line · glyphs old / new | Context | Includes blank space | Published pt | Rebuilt pt | Δ pt |
| --- | --- | --- | --- | --- | --- |
| L27 · 35–36 / 35–36 | <code>n, allowing an in</code> | no | 7.200 | 7.258 | 0.058 |
| L27 · 52–53 / 52–53 | <code>tive pipeline no</code> | no | 5.824 | 5.881 | 0.057 |
| L27 · 68–69 / 68–69 | <code>tion: x ▸foo ▸bar</code> | yes | 10.780 | 9.564 | -1.216 |
| L27 · 72–73 / 72–73 | <code>: x ▸foo ▸bar mean</code> | yes | 10.781 | 9.564 | -1.217 |
| L27 · 76–77 / 76–77 | <code>oo ▸bar means</code> | no | 8.307 | 8.374 | 0.066 |
| L28 · 52–53 / 52–53 | <code>t f) as x ▸f and (x?</code> | yes | 10.780 | 9.564 | -1.216 |
| L28 · 69–70 / 69–70 | <code>t f) as x ▸? f.</code> | no | 5.998 | 4.782 | -1.216 |
| L32 · 2–3 / 2–3 | <code>we propose</code> | yes | 7.313 | 7.391 | 0.078 |
| L32 · 9–10 / 9–10 | <code>propose to displ</code> | yes | 7.313 | 7.391 | 0.078 |
| L32 · 11–12 / 11–12 | <code>opose to display</code> | yes | 7.869 | 7.938 | 0.068 |
| L32 · 18–19 / 18–19 | <code>display dots as ▸</code> | yes | 8.123 | 8.211 | 0.088 |
| L32 · 22–23 / 22–23 | <code>lay dots as ▸when</code> | yes | 6.825 | 6.903 | 0.078 |
| L32 · 24–25 / 24–25 | <code>y dots as ▸when in</code> | yes | 6.838 | 6.908 | 0.070 |
| L32 · 25–26 / 25–26 | <code>dots as ▸when inv</code> | no | 8.980 | 7.841 | -1.139 |
| L32 · 29–30 / 29–30 | <code>as ▸when invokin</code> | yes | 8.406 | 8.484 | 0.078 |
| L32 · 37–38 / 37–38 | <code>nvoking methods</code> | yes | 7.860 | 7.928 | 0.068 |
| L32 · 45–46 / 45–46 | <code>ethods, in this c</code> | yes | 5.760 | 5.819 | 0.059 |
| L32 · 47–48 / 47–48 | <code>hods, in this cas</code> | yes | 8.406 | 8.494 | 0.088 |
| L32 · 51–52 / 51–52 | <code>, in this case wit</code> | yes | 6.834 | 6.903 | 0.068 |
| L32 · 55–56 / 55–56 | <code>his case with no t</code> | yes | 7.313 | 7.391 | 0.078 |
| L32 · 59–60 / 59–60 | <code>ase with no trail</code> | yes | 8.416 | 8.484 | 0.068 |
| L32 · 61–62 / 61–62 | <code>e with no trailin</code> | yes | 7.860 | 7.947 | 0.088 |
| L32 · 69–70 / 69–70 | <code>railing whitesp</code> | yes | 7.869 | 7.938 | 0.068 |
| L34 · 6–7 / 6–7 | <code>files ▸filter</code> | no | 5.998 | 4.782 | -1.216 |
| L37 · 1–2 / 1–2 | <code>▸map { it.</code> | no | 5.998 | 4.782 | -1.216 |
| L38 · 1–2 / 1–2 | <code>▸withInd</code> | no | 5.998 | 4.782 | -1.216 |
| L38 · 11–12 / 11–12 | <code>hIndex ▸fold(0)</code> | no | 5.998 | 4.782 | -1.216 |
| L40 · 1–2 / 1–2 | <code>▸first?</code> | no | 5.998 | 4.782 | -1.216 |
| L41 · 5–6 / 5–6 | <code>With ▸? for ?.,</code> | no | 5.998 | 4.782 | -1.216 |
| L41 · 44–45 / 44–45 | <code>Null as ▸first?,</code> | no | 5.998 | 4.782 | -1.216 |
| L45 · 1–2 / 1–2 | <code>▸select {</code> | no | 5.998 | 4.782 | -1.216 |
| L46 · 1–2 / 1–2 | <code>▸where { l</code> | no | 5.998 | 4.782 | -1.216 |

## Page 3

[Published page](../../published/kotlin_literate.pdf#page=3) · [Rebuilt page](baseline/pdf/kotlin_literate.pdf#page=3) · [Side-by-side and difference mask](page-comparison.pdf#page=18)

### Code indentation and spacing

3 of the 3 nonblank listing lines start at exactly the same x coordinate. Every displayed listing line also has the same characters and internal column spacing.

### Highlighting and typeface changes

All aligned text on this page retains its font-face name and RGB color.

### Inline code and monospaced links with changed pixels or styling

Each occurrence is a contiguous aligned passage. The pixel test covers its old and new page coordinates, so movement or a nearby glyph can affect the result.

| Line · glyph | Inline passage | Use | Face/color on aligned characters | Changed pixels in area |
| --- | --- | --- | --- | --- |
| L12 · 50→50 | <code>/* … */</code> | inline code | same | yes |
| L17 · 57→57 | <code>class …</code> | inline code | same | yes |
| L17 · 64→64 | <code>object …</code> | inline code | same | yes |
| L18 · 2→2 | <code>package …</code> | inline code | same | yes |
| L18 · 11→11 | <code>import …</code> | inline code | same | yes |
| L19 · 19→19 | <code>@</code> | inline code | same | yes |
| L19 · 53→53 | <code>@</code> | inline code | same | yes |
| L20 · 1→1 | <code>@import</code> | inline code | same | yes |
| L20 · 36→36 | <code>@data class</code> | inline code | same | yes |
| L20 · 49→49 | <code>@sealed class</code> | inline code | same | yes |
| L22 · 42→42 | <code>@</code> | inline code | same | yes |
| L26 · 10→10 | <code>\usepackage[smartHybrid]{markdown}</code> | inline code | same | yes |
| L32 · 29→29 | <code>\usepackage{markdown}</code> | inline code | same | yes |
| L33 · 64→64 | <code>smartHybrid</code> | inline code | same | yes |
| L34 · 1→1 | <code>hybrid</code> | inline code | same | yes |
| L34 · 9→9 | <code>fencedEnvs</code> | inline code | same | yes |
| L34 · 27→27 | <code>fencedDivs</code> | inline code | same | yes |
| L34 · 42→42 | <code>offsideCode</code> | inline code | same | yes |
| L34 · 61→61 | <code>fencedCode</code> | inline code | same | yes |
| L35 · 1→1 | <code>offsideCode</code> | inline code | same | yes |
| L35 · 48→48 | <code>@keyword</code> | inline code | same | yes |
| L35 · 61→61 | <code>@class List&lt;T&gt;</code> | inline code | same | yes |
| L37 · 28→28 | <code>\usepackage[offsideCode,…]{markdown}</code> | inline code | same | yes |
| L38 · 1→1 | <code>fencedEnvs</code> | inline code | same | yes |
| L38 · 31→31 | <code>fencedDivs</code> | inline code | same | yes |
| L42 · 12→12 | <code>theorem</code> | inline code | same | yes |
| L42 · 22→22 | <code>table</code> | inline code | same | yes |
| L43 · 6→6 | <code>Figure</code> | inline code | same | yes |
| L43 · 49→49 | <code>figure</code> | inline code | same | yes |
| L44 · 1→1 | <code>smartHybrid</code> | inline code | same | yes |
| L44 · 32→32 | <code>hybrid</code> | inline code | same | yes |
| L44 · 53→53 | <code>hybrid</code> | inline code | same | yes |
| L45 · 37→37 | <code>%newpage</code> | inline code | same | yes |
| L46 · 62→62 | <code>%EnvName</code> | inline code | same | yes |

## Page 4

[Published page](../../published/kotlin_literate.pdf#page=4) · [Rebuilt page](baseline/pdf/kotlin_literate.pdf#page=4) · [Side-by-side and difference mask](page-comparison.pdf#page=19)

### Changed hyperlink rectangles and destinations

Rectangles give left, top, right and bottom in page points. Named destinations use the coordinates stored in the PDF.

| Destination | Published rectangle | Rebuilt rectangle | Published PDF destination x/y | Rebuilt PDF destination x/y |
| --- | --- | --- | --- | --- |
| <code>Hfootnote.1</code> | 322.233 / 285.604 / 328.692 / 297.775 | 320.061 / 285.604 / 326.520 / 297.775 | 107.946 / 103.067 | 107.946 / 103.067 |

### Wording, punctuation and mathematical notation

| Line | Footnote marker | Published text and marker | Rebuilt text and marker |
| --- | --- | --- | --- |
| L16 | 1 | <code>… snippets, similar to the Kotlin Tour.¹</code> | <code>… snippets, similar to the Kotlin Tour¹.</code> |

### Code indentation and spacing

14 of the 14 nonblank listing lines start at exactly the same x coordinate. Every displayed listing line also has the same characters and internal column spacing.

### Highlighting and typeface changes

| Line · glyph | Text | Use | Published | Rebuilt |
| --- | --- | --- | --- | --- |
| L24 · 1→1 | <code>@run</code> | code block | JetBrainsMono-Regular <code>#AB21FF</code> | JetBrainsMono-Bold <code>#008000</code> |
| L25 · 1→1 | <code>@run</code> | code block | JetBrainsMono-Regular <code>#AB21FF</code> | JetBrainsMono-Bold <code>#008000</code> |
| L26 · 1→1 | <code>@expect</code> | code block | JetBrainsMono-Regular <code>#AB21FF</code> | JetBrainsMono-Bold <code>#008000</code> |
| L27 · 1→1 | <code>@run</code> | code block | JetBrainsMono-Regular <code>#AB21FF</code> | JetBrainsMono-Bold <code>#008000</code> |
| L27 · 5→5 | <code>`Named sample`</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#1A177D</code> |
| L30 · 1→1 | <code>@run</code> | code block | JetBrainsMono-Regular <code>#AB21FF</code> | JetBrainsMono-Bold <code>#008000</code> |

### Inline code and monospaced links with changed pixels or styling

Each occurrence is a contiguous aligned passage. The pixel test covers its old and new page coordinates, so movement or a nearby glyph can affect the result.

| Line · glyph | Inline passage | Use | Face/color on aligned characters | Changed pixels in area |
| --- | --- | --- | --- | --- |
| L9 · 42→42 | <code>&lt;figure parameters=&quot;hb&quot;&gt;&lt;caption&gt;Sample</code> | inline code | same | yes |
| L10 · 1→1 | <code>caption&lt;/caption&gt;&lt;tikzpicture data=&quot;...&quot;/&gt;&lt;/figure&gt;</code> | inline code | same | yes |
| L43 · 2→2 | <code>https://kotlinlang.org/docs/kotlin-tour-hello-world.html</code> | monospaced link | same | yes |

### Positions of aligned lines

The x and y columns give the first character’s horizontal origin and the line baseline. The Δx range covers all aligned characters in that row pair. A rewrapped row can occupy two entries.

| Published → rebuilt line | Published x/y, pt | Rebuilt x/y, pt | Δx min…max, pt | Δy min…max, pt | Δ effective size min…max, pt |
| --- | --- | --- | --- | --- | --- |
| L16 | 93.600 / 294.846 | 93.600 / 294.846 | 0.000 … 4.467 | 0.000 … 0.000 | 0.000 … 0.000 |
