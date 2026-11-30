# On type providers for Kotlin

This comparison covers the first Markdown edition, before the inline highlighting and prose revisions. [Current papers](../../README.md)

Page 2 rewraps the paragraph that explains parameterizing the column type. The word “the” moves down one line, and the expression beginning `users.select(name,` moves up. Footnote 1 moves across the period after “clauses”.

[Published PDF](../../published/kotlin_meta.pdf) · [Rebuilt PDF](baseline/pdf/kotlin_meta.pdf) · [Exact glyph measurements and masks](meta.json.gz) · [Reading guide](README.md#how-to-read-the-measurements)

| Page | Visual comparison | Changed pixels | Page area | Listing glyph areas | Inline code areas | Monospaced links | Elsewhere |
| --- | --- | --- | --- | --- | --- | --- | --- |
| [1](#page-1) | [sheet 11](page-comparison.pdf#page=11) | 21,853 | 1.090% | 20,835 | 531 | 487 | 0 |
| [2](#page-2) | [sheet 12](page-comparison.pdf#page=12) | 33,327 | 1.662% | 10,379 | 7,050 | 0 | 15,898 |

## PDF file, fonts and navigation

The files contain 86,782 and 89,306 bytes respectively. The cross-reference tables contain 116 and 113 slots. File hashes, trailer contents, embedded font hashes, vector paths, image digests, bookmark destinations and link rectangles are in the measurement file.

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

[Published page](../../published/kotlin_meta.pdf#page=1) · [Rebuilt page](baseline/pdf/kotlin_meta.pdf#page=1) · [Side-by-side and difference mask](page-comparison.pdf#page=11)

### Code indentation and spacing

14 of the 14 nonblank listing lines start at exactly the same x coordinate. Every displayed listing line also has the same characters and internal column spacing.

### Highlighting and typeface changes

| Line · glyph | Text | Use | Published | Rebuilt |
| --- | --- | --- | --- | --- |
| L10 · 22→22 | <code>≠</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |
| L25 · 10→10 | <code>String</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#0000FF</code> |
| L25 · 17→17 | <code>format</code> | code block | JetBrainsMono-Regular <code>#0000FF</code> | JetBrainsMono-Regular <code>#697821</code> |
| L28 · 25→25 | <code>const</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#008000</code> |
| L38 · 28→28 | <code>const</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Bold <code>#008000</code> |
| L39 · 12→12 | <code>parseJson</code> | code block | JetBrainsMono-Regular <code>#0000FF</code> | JetBrainsMono-Regular <code>#000000</code> |

### Inline code and monospaced links with changed pixels or styling

Each occurrence is a contiguous aligned passage. The pixel test covers its old and new page coordinates, so movement or a nearby glyph can affect the result.

| Line · glyph | Inline passage | Use | Face/color on aligned characters | Changed pixels in area |
| --- | --- | --- | --- | --- |
| L2 · 20→20 | <code>a@kuklev.com</code> | monospaced link | same | yes |
| L8 · 45→45 | <code>SQL</code> | inline code | same | yes |
| L24 · 35→35 | <code>format</code> | inline code | same | yes |
| L33 · 4→4 | <code>format</code> | inline code | same | yes |

## Page 2

[Published page](../../published/kotlin_meta.pdf#page=2) · [Rebuilt page](baseline/pdf/kotlin_meta.pdf#page=2) · [Side-by-side and difference mask](page-comparison.pdf#page=12)

### Changed hyperlink rectangles and destinations

Rectangles give left, top, right and bottom in page points. Named destinations use the coordinates stored in the PDF.

| Destination | Published rectangle | Rebuilt rectangle | Published PDF destination x/y | Rebuilt PDF destination x/y |
| --- | --- | --- | --- | --- |
| <code>Hfootnote.1</code> | 465.851 / 261.693 / 472.310 / 274.422 | 463.151 / 261.693 / 469.609 / 274.422 | 107.946 / 103.094 | 107.946 / 103.093 |

### Wording, punctuation and mathematical notation

| Line | Footnote marker | Published text and marker | Rebuilt text and marker |
| --- | --- | --- | --- |
| L13 | 1 | <code>… and group-by/having clauses.¹</code> | <code>… and group-by/having clauses¹.</code> |

### Code indentation and spacing

9 of the 9 nonblank listing lines start at exactly the same x coordinate. Every displayed listing line also has the same characters and internal column spacing.

### Highlighting and typeface changes

| Line · glyph | Text | Use | Published | Rebuilt |
| --- | --- | --- | --- | --- |
| L18 · 22→22 | <code>≠</code> | code block | JetBrainsMono-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#666666</code> |

### Inline code and monospaced links with changed pixels or styling

Each occurrence is a contiguous aligned passage. The pixel test covers its old and new page coordinates, so movement or a nearby glyph can affect the result.

| Line · glyph | Inline passage | Use | Face/color on aligned characters | Changed pixels in area |
| --- | --- | --- | --- | --- |
| L11 → L10 · 1→64 | <code>users.select(name,</code> | inline code | same | yes |
| L11 · 19→1 | <code>NewCol(…))</code> | inline code | same | yes |
| L11 · 38→20 | <code>users.select(users.name, users.NewCol(…))</code> | inline code | same | yes |
| L15 · 39→39 | <code>where(block: ResultRow.()-&gt; Boolean)</code> | inline code | same | yes |

### Line wrapping

| Physical line | Published | Rebuilt |
| --- | --- | --- |
| L9 | <code>The syntax above is based on the Exposed library, with the addition that we parametrize the</code> | <code>The syntax above is based on the Exposed library, with the addition that we parametrize</code> |
| L10 | <code>column type by its host table to enable context-sensitive resolution:</code> | <code>the column type by its host table to enable context-sensitive resolution: users.select(name,</code> |
| L11 | <code>users.select(name, NewCol(…)) instead of users.select(users.name, users.NewCol(…)).</code> | <code>NewCol(…)) instead of users.select(users.name, users.NewCol(…)).</code> |

### Positions of aligned lines

The x and y columns give the first character’s horizontal origin and the line baseline. The Δx range covers all aligned characters in that row pair. A rewrapped row can occupy two entries.

| Published → rebuilt line | Published x/y, pt | Rebuilt x/y, pt | Δx min…max, pt | Δy min…max, pt | Δ effective size min…max, pt |
| --- | --- | --- | --- | --- | --- |
| L9 | 93.242 / 217.137 | 93.242 / 217.137 | 0.000 … 17.091 | 0.000 … 0.000 | 0.089 … 0.089 |
| L9 → L10 | 93.242 / 217.137 | 93.600 / 229.092 | -394.203 … -394.033 | 11.955 … 11.955 | 0.089 … 0.089 |
| L10 | 93.600 / 229.092 | 93.600 / 229.092 | 17.570 … 24.056 | 0.000 … 0.000 | 0.099 … 0.099 |
| L11 → L10 | 93.600 / 241.048 | 93.600 / 229.092 | 324.389 … 324.389 | -11.956 … -11.956 | 0.000 … 0.000 |
| L11 | 93.600 / 241.048 | 93.600 / 241.048 | -90.860 … -90.859 | 0.000 … 0.000 | 0.000 … 0.000 |
| L13 | 93.600 / 270.935 | 93.600 / 270.935 | -0.569 … 3.898 | 0.000 … 0.000 | -0.010 … -0.010 |

### Horizontal advances differing by at least 0.05 pt

Each entry measures the distance between two successive aligned nonspace character origins on the same line. The measurement includes the first character’s width and any intervening blank space.

| Line · glyphs old / new | Context | Includes blank space | Published pt | Rebuilt pt | Δ pt |
| --- | --- | --- | --- | --- | --- |
| L9 · 1–2 / 1–2 | <code>The synta</code> | no | 7.207 | 7.337 | 0.129 |
| L9 · 2–3 / 2–3 | <code>The syntax</code> | no | 5.550 | 5.650 | 0.100 |
| L9 · 3–4 / 3–4 | <code>The syntax a</code> | yes | 7.736 | 8.587 | 0.850 |
| L9 · 4–5 / 4–5 | <code>The syntax ab</code> | no | 3.933 | 4.004 | 0.071 |
| L9 · 5–6 / 5–6 | <code>The syntax abo</code> | no | 5.271 | 5.365 | 0.095 |
| L9 · 6–7 / 6–7 | <code>The syntax abov</code> | no | 5.281 | 5.376 | 0.095 |
| L9 · 7–8 / 7–8 | <code>The syntax above</code> | no | 3.883 | 3.953 | 0.070 |
| L9 · 8–9 / 8–9 | <code>he syntax above i</code> | no | 4.991 | 5.081 | 0.090 |
| L9 · 9–10 / 9–10 | <code>e syntax above is</code> | yes | 8.575 | 9.440 | 0.865 |
| L9 · 10–11 / 10–11 | <code>syntax above is b</code> | no | 4.991 | 5.081 | 0.090 |
| L9 · 11–12 / 11–12 | <code>yntax above is ba</code> | no | 5.830 | 5.935 | 0.105 |
| L9 · 12–13 / 12–13 | <code>ntax above is bas</code> | no | 4.722 | 4.807 | 0.085 |
| L9 · 13–14 / 13–14 | <code>tax above is base</code> | no | 4.981 | 5.081 | 0.100 |
| L9 · 14–15 / 14–15 | <code>ax above is based</code> | yes | 7.736 | 8.577 | 0.840 |
| L9 · 16–17 / 16–17 | <code>above is based on</code> | yes | 7.247 | 8.089 | 0.842 |
| L9 · 17–18 / 17–18 | <code>bove is based on t</code> | no | 5.550 | 5.650 | 0.100 |
| L9 · 18–19 / 18–19 | <code>ove is based on th</code> | no | 4.991 | 5.081 | 0.090 |
| L9 · 19–20 / 19–20 | <code>ve is based on the</code> | no | 3.933 | 4.004 | 0.071 |
| L9 · 20–21 / 20–21 | <code>e is based on the E</code> | no | 4.432 | 4.512 | 0.080 |
| L9 · 21–22 / 21–22 | <code>is based on the Ex</code> | yes | 8.855 | 9.725 | 0.870 |
| L9 · 22–23 / 22–23 | <code>s based on the Exp</code> | no | 4.991 | 5.081 | 0.090 |
| L9 · 23–24 / 23–24 | <code>based on the Expo</code> | yes | 8.865 | 9.735 | 0.871 |
| L9 · 24–25 / 24–25 | <code>ased on the Expos</code> | no | 3.883 | 3.953 | 0.070 |
| L9 · 25–26 / 25–26 | <code>sed on the Expose</code> | no | 5.550 | 5.650 | 0.100 |
| L9 · 26–27 / 26–27 | <code>ed on the Exposed</code> | yes | 7.736 | 8.587 | 0.850 |
| L9 · 27–28 / 27–28 | <code>d on the Exposed l</code> | no | 6.798 | 6.920 | 0.122 |
| L9 · 28–29 / 28–29 | <code>on the Exposed li</code> | no | 5.271 | 5.365 | 0.095 |
| L9 · 29–30 / 29–30 | <code>n the Exposed lib</code> | no | 5.840 | 5.935 | 0.095 |
| L9 · 30–31 / 30–31 | <code>the Exposed libr</code> | no | 4.991 | 5.081 | 0.090 |
| L9 · 31–32 / 31–32 | <code>he Exposed libra</code> | no | 3.933 | 4.004 | 0.071 |
| L9 · 32–33 / 32–33 | <code>e Exposed librar</code> | no | 4.432 | 4.512 | 0.080 |
| L9 · 33–34 / 33–34 | <code>Exposed library</code> | yes | 8.865 | 9.735 | 0.871 |
| L9 · 36–37 / 36–37 | <code>osed library, wi</code> | no | 5.550 | 5.650 | 0.100 |
| L9 · 37–38 / 37–38 | <code>sed library, wit</code> | no | 3.913 | 3.983 | 0.070 |
| L9 · 38–39 / 38–39 | <code>ed library, with</code> | no | 4.991 | 5.081 | 0.090 |
| L9 · 39–40 / 39–40 | <code>d library, with t</code> | no | 3.913 | 3.983 | 0.070 |
| L9 · 40–41 / 40–41 | <code>library, with th</code> | no | 4.432 | 4.532 | 0.100 |
| L9 · 41–42 / 41–42 | <code>ibrary, with the</code> | yes | 6.079 | 7.083 | 1.003 |
| L9 · 42–43 / 42–43 | <code>brary, with the a</code> | no | 7.207 | 7.337 | 0.129 |
| L9 · 44–45 / 44–45 | <code>ary, with the add</code> | no | 3.883 | 3.953 | 0.070 |
| L9 · 45–46 / 45–46 | <code>ry, with the addi</code> | yes | 8.865 | 9.725 | 0.860 |
| L9 · 46–47 / 46–47 | <code>y, with the addit</code> | no | 3.883 | 3.953 | 0.070 |
| L9 · 47–48 / 47–48 | <code>, with the additi</code> | no | 5.550 | 5.650 | 0.100 |
| L9 · 48–49 / 48–49 | <code>with the additio</code> | yes | 7.736 | 8.597 | 0.860 |
| L9 · 49–50 / 49–50 | <code>ith the addition</code> | no | 4.991 | 5.081 | 0.090 |
| L9 · 50–51 / 50–51 | <code>th the addition t</code> | no | 5.550 | 5.650 | 0.100 |
| L9 · 51–52 / 51–52 | <code>h the addition th</code> | no | 5.550 | 5.650 | 0.100 |
| L9 · 53–54 / 53–54 | <code>he addition that</code> | no | 3.883 | 3.953 | 0.070 |
| L9 · 55–56 / 55–56 | <code>addition that we</code> | no | 4.991 | 5.081 | 0.090 |
| L9 · 56–57 / 56–57 | <code>ddition that we p</code> | yes | 8.865 | 9.725 | 0.860 |
| L9 · 57–58 / 57–58 | <code>dition that we pa</code> | no | 3.883 | 3.953 | 0.070 |
| L9 · 58–59 / 58–59 | <code>ition that we par</code> | no | 5.550 | 5.650 | 0.100 |
| L9 · 59–60 / 59–60 | <code>tion that we para</code> | no | 4.991 | 5.081 | 0.090 |
| L9 · 60–61 / 60–61 | <code>ion that we param</code> | yes | 7.187 | 8.038 | 0.851 |
| L9 · 61–62 / 61–62 | <code>on that we parame</code> | no | 6.938 | 7.062 | 0.125 |
| L9 · 62–63 / 62–63 | <code>n that we paramet</code> | yes | 7.736 | 8.577 | 0.840 |
| L9 · 63–64 / 63–64 | <code>that we parametr</code> | no | 5.550 | 5.650 | 0.100 |
| L9 · 64–65 / 64–65 | <code>hat we parametri</code> | no | 4.991 | 5.081 | 0.090 |
| L9 · 65–66 / 65–66 | <code>at we parametriz</code> | no | 3.913 | 3.983 | 0.070 |
| L9 · 66–67 / 66–67 | <code>t we parametrize</code> | no | 4.991 | 5.081 | 0.090 |
| L9 · 67–68 / 67–68 | <code>we parametrize t</code> | no | 8.315 | 8.465 | 0.149 |
| L9 · 68–69 / 68–69 | <code>e parametrize th</code> | no | 4.432 | 4.512 | 0.080 |
| L9 · 69–70 / 69–70 | <code>parametrize the</code> | no | 3.883 | 3.953 | 0.070 |
| L9 · 70–71 / 70–71 | <code>arametrize the</code> | no | 3.913 | 3.983 | 0.070 |
| L9 · 72–73 / 72–73 | <code>ametrize the</code> | no | 4.432 | 4.512 | 0.080 |
| L9 → L10 · 74–75 / 1–2 | <code>etrize the</code> | no | 3.883 | 3.953 | 0.070 |
| L9 → L10 · 75–76 / 2–3 | <code>trize the</code> | no | 5.550 | 5.650 | 0.100 |
| L10 · 1–2 / 4–5 | <code>column ty</code> | no | 4.423 | 4.512 | 0.088 |
| L10 · 2–3 / 5–6 | <code>column typ</code> | no | 4.981 | 5.081 | 0.100 |
| L10 · 3–4 / 6–7 | <code>column type</code> | no | 2.770 | 2.825 | 0.055 |
| L10 · 4–5 / 7–8 | <code>column type b</code> | no | 5.539 | 5.650 | 0.111 |
| L10 · 5–6 / 8–9 | <code>column type by</code> | no | 8.299 | 8.465 | 0.166 |
| L10 · 6–7 / 9–10 | <code>column type by i</code> | yes | 8.857 | 9.105 | 0.248 |
| L10 · 7–8 / 10–11 | <code>column type by it</code> | no | 3.597 | 3.668 | 0.072 |
| L10 · 8–9 / 11–12 | <code>olumn type by its</code> | no | 5.260 | 5.365 | 0.105 |
| L10 · 9–10 / 12–13 | <code>lumn type by its h</code> | no | 5.818 | 5.935 | 0.116 |
| L10 · 10–11 / 13–14 | <code>umn type by its ho</code> | yes | 7.741 | 7.967 | 0.226 |
| L10 · 11–12 / 14–15 | <code>mn type by its hos</code> | no | 5.260 | 5.365 | 0.105 |
| L10 · 12–13 / 15–16 | <code>n type by its host</code> | yes | 8.578 | 8.810 | 0.233 |
| L10 · 13–14 / 16–17 | <code>type by its host t</code> | no | 2.770 | 2.825 | 0.055 |
| L10 · 14–15 / 17–18 | <code>ype by its host ta</code> | no | 3.875 | 3.953 | 0.077 |
| L10 · 15–16 / 18–19 | <code>pe by its host tab</code> | yes | 7.243 | 7.459 | 0.216 |
| L10 · 16–17 / 19–20 | <code>e by its host tabl</code> | no | 5.539 | 5.650 | 0.111 |
| L10 · 17–18 / 20–21 | <code>by its host table</code> | no | 4.981 | 5.081 | 0.100 |
| L10 · 18–19 / 21–22 | <code>y its host table t</code> | no | 3.925 | 4.004 | 0.079 |
| L10 · 19–20 / 22–23 | <code>its host table to</code> | yes | 7.193 | 7.408 | 0.215 |
| L10 · 20–21 / 23–24 | <code>ts host table to e</code> | no | 3.875 | 3.953 | 0.077 |
| L10 · 21–22 / 24–25 | <code>s host table to en</code> | no | 4.981 | 5.081 | 0.100 |
| L10 · 22–23 / 25–26 | <code>host table to ena</code> | no | 5.539 | 5.650 | 0.111 |
| L10 · 23–24 / 26–27 | <code>ost table to enab</code> | no | 2.770 | 2.825 | 0.055 |
| L10 · 24–25 / 27–28 | <code>st table to enabl</code> | yes | 7.741 | 7.967 | 0.226 |
| L10 · 25–26 / 28–29 | <code>t table to enable</code> | no | 3.875 | 3.953 | 0.077 |
| L10 · 26–27 / 29–30 | <code>table to enable c</code> | yes | 8.299 | 8.536 | 0.237 |
| L10 · 27–28 / 30–31 | <code>able to enable co</code> | no | 4.423 | 4.512 | 0.088 |
| L10 · 28–29 / 31–32 | <code>ble to enable con</code> | no | 5.539 | 5.650 | 0.111 |
| L10 · 29–30 / 32–33 | <code>le to enable cont</code> | no | 4.981 | 5.081 | 0.100 |
| L10 · 30–31 / 33–34 | <code>e to enable conte</code> | no | 5.539 | 5.650 | 0.111 |
| L10 · 31–32 / 34–35 | <code>to enable contex</code> | no | 2.770 | 2.825 | 0.055 |
| L10 · 32–33 / 35–36 | <code>o enable context</code> | yes | 7.741 | 7.967 | 0.226 |
| L10 · 33–34 / 36–37 | <code>enable context-</code> | no | 4.423 | 4.512 | 0.088 |
| L10 · 34–35 / 37–38 | <code>nable context-s</code> | no | 4.981 | 5.081 | 0.100 |
| L10 · 35–36 / 38–39 | <code>able context-se</code> | no | 5.260 | 5.376 | 0.115 |
| L10 · 36–37 / 39–40 | <code>ble context-sen</code> | no | 3.875 | 3.953 | 0.078 |
| L10 · 37–38 / 40–41 | <code>le context-sens</code> | no | 4.423 | 4.512 | 0.088 |
| L10 · 38–39 / 41–42 | <code>e context-sensi</code> | no | 5.260 | 5.365 | 0.105 |
| L10 · 39–40 / 42–43 | <code>context-sensit</code> | no | 3.875 | 3.953 | 0.078 |
| L10 · 40–41 / 43–44 | <code>ontext-sensiti</code> | no | 3.318 | 3.384 | 0.066 |
| L10 · 41–42 / 44–45 | <code>ntext-sensitiv</code> | no | 3.925 | 4.004 | 0.078 |
| L10 · 42–43 / 45–46 | <code>text-sensitive</code> | no | 4.423 | 4.512 | 0.088 |
| L10 · 43–44 / 46–47 | <code>ext-sensitive r</code> | no | 5.539 | 5.650 | 0.111 |
| L10 · 44–45 / 47–48 | <code>xt-sensitive re</code> | no | 3.925 | 4.004 | 0.078 |
| L10 · 45–46 / 48–49 | <code>t-sensitive res</code> | no | 2.770 | 2.825 | 0.055 |
| L10 · 46–47 / 49–50 | <code>-sensitive reso</code> | no | 3.875 | 3.953 | 0.078 |
| L10 · 47–48 / 50–51 | <code>sensitive resol</code> | no | 2.770 | 2.825 | 0.055 |
| L10 · 48–49 / 51–52 | <code>ensitive resolu</code> | no | 4.981 | 5.081 | 0.100 |
| L10 · 49–50 / 52–53 | <code>nsitive resolut</code> | yes | 7.741 | 7.957 | 0.216 |
| L10 · 50–51 / 53–54 | <code>sitive resoluti</code> | no | 3.905 | 3.983 | 0.078 |
| L10 · 51–52 / 54–55 | <code>itive resolutio</code> | no | 4.423 | 4.512 | 0.088 |
| L10 · 52–53 / 55–56 | <code>tive resolution</code> | no | 3.925 | 4.004 | 0.078 |
| L10 · 53–54 / 56–57 | <code>ive resolution:</code> | no | 4.981 | 5.081 | 0.100 |
| L10 · 54–55 / 57–58 | <code>ve resolution:</code> | no | 2.770 | 2.825 | 0.055 |
| L10 · 55–56 / 58–59 | <code>e resolution:</code> | no | 5.539 | 5.650 | 0.111 |
| L10 · 56–57 / 59–60 | <code>resolution:</code> | no | 3.875 | 3.953 | 0.078 |
| L10 · 57–58 / 60–61 | <code>esolution:</code> | no | 2.770 | 2.825 | 0.055 |
| L10 · 58–59 / 61–62 | <code>solution:</code> | no | 4.981 | 5.081 | 0.100 |
| L10 · 59–60 / 62–63 | <code>olution:</code> | no | 5.539 | 5.650 | 0.111 |
