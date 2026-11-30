# Dependency Injection

This comparison covers the first Markdown edition, before the inline highlighting and prose revisions. [Current papers](../../README.md)

Five comment lines lose one space after `//`. The GitHub address on the final line gains a clickable link and changes from black Latin Modern Roman to blue JetBrains Mono.

[Published PDF](../../published/kotlin_deps.pdf) · [Rebuilt PDF](baseline/pdf/kotlin_deps.pdf) · [Exact glyph measurements and masks](deps.json.gz) · [Reading guide](README.md#how-to-read-the-measurements)

| Page | Visual comparison | Changed pixels | Page area | Listing glyph areas | Inline code areas | Monospaced links | Elsewhere |
| --- | --- | --- | --- | --- | --- | --- | --- |
| [1](#page-1) | [sheet 27](page-comparison.pdf#page=27) | 29,741 | 1.483% | 26,898 | 0 | 2,837 | 6 |

## PDF file, fonts and navigation

The files contain 70,435 and 73,556 bytes respectively. The cross-reference tables contain 86 and 84 slots. File hashes, trailer contents, embedded font hashes, vector paths, image digests, bookmark destinations and link rectangles are in the measurement file.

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
| 1 | added | <code>https://github.com/dallaylaen</code> | 1 |

## Page 1

[Published page](../../published/kotlin_deps.pdf#page=1) · [Rebuilt page](baseline/pdf/kotlin_deps.pdf#page=1) · [Side-by-side and difference mask](page-comparison.pdf#page=27)

### Changed hyperlink rectangles and destinations

Rectangles give left, top, right and bottom in page points. Named destinations use the coordinates stored in the PDF.

| Destination | Published rectangle | Rebuilt rectangle | Published PDF destination x/y | Rebuilt PDF destination x/y |
| --- | --- | --- | --- | --- |
| <code>https://github.com/dallaylaen</code> | — | 235.488 / 718.629 / 376.161 / 730.584 | — | — |

### Code indentation and spacing

30 of the 30 nonblank listing lines start at exactly the same x coordinate. 5 listing lines differ in characters or internal column spacing.

**L19** · [source L33](baseline/sources/deps.tex#L33)

```diff
-//   init Name(Dependencies) {initialiser}
+//  init Name(Dependencies) {initialiser}
```

3 → 2 spaces near <code>//</code>.

**L24** · [source L50](baseline/sources/deps.tex#L50)

```diff
-//   class Foo init(Dependencies) {
+//  class Foo init(Dependencies) {
```

3 → 2 spaces near <code>//</code>.

**L25** · [source L51](baseline/sources/deps.tex#L51)

```diff
-//     ..everywhere inside dependencies are available as
+//    ..everywhere inside dependencies are available as
```

5 → 4 spaces near <code>//</code>.

**L26** · [source L52](baseline/sources/deps.tex#L52)

```diff
-//       if they were introduced as objects inside Foo
+//      if they were introduced as objects inside Foo
```

7 → 6 spaces near <code>//</code>.

**L27** · [source L53](baseline/sources/deps.tex#L53)

```diff
-//   }
+//  }
```

3 → 2 spaces near <code>//</code>.

### Highlighting and typeface changes

| Line · glyph | Text | Use | Published | Rebuilt |
| --- | --- | --- | --- | --- |
| L38 · 23→23 | <code>[</code> | code block | JetBrainsMono-Regular <code>#666666</code> | JetBrainsMono-Regular <code>#000000</code> |
| L38 · 25→25 | <code>]</code> | code block | JetBrainsMono-Regular <code>#666666</code> | JetBrainsMono-Regular <code>#000000</code> |
| L47 · 29→29 | <code>https://github.com/dallaylaen</code> | prose → monospaced link | LMRoman10-Regular <code>#000000</code> | JetBrainsMono-Regular <code>#0000FF</code> |

### Inline code and monospaced links with changed pixels or styling

Each occurrence is a contiguous aligned passage. The pixel test covers its old and new page coordinates, so movement or a nearby glyph can affect the result.

| Line · glyph | Inline passage | Use | Face/color on aligned characters | Changed pixels in area |
| --- | --- | --- | --- | --- |
| L2 · 20→20 | <code>a@kuklev.com</code> | monospaced link | same | yes |
| L47 · 29→29 | <code>https://github.com/dallaylaen</code> | prose → monospaced link | changed | yes |

### Positions of aligned lines

The x and y columns give the first character’s horizontal origin and the line baseline. The Δx range covers all aligned characters in that row pair. A rewrapped row can occupy two entries.

| Published → rebuilt line | Published x/y, pt | Rebuilt x/y, pt | Δx min…max, pt | Δy min…max, pt | Δ effective size min…max, pt |
| --- | --- | --- | --- | --- | --- |
| L19 | 93.600 / 344.532 | 93.600 / 344.532 | -4.782 … 0.000 | 0.000 … 0.000 | 0.000 … 0.000 |
| L24 | 93.600 / 428.218 | 93.600 / 428.218 | -4.782 … 0.000 | 0.000 … 0.000 | 0.000 … 0.000 |
| L25 | 93.600 / 440.173 | 93.600 / 440.173 | -4.782 … 0.000 | 0.000 … 0.000 | 0.000 … 0.000 |
| L26 | 93.600 / 452.128 | 93.600 / 452.128 | -4.782 … 0.000 | 0.000 … 0.000 | 0.000 … 0.000 |
| L27 | 93.600 / 464.084 | 93.600 / 464.084 | -4.782 … 0.000 | 0.000 … 0.000 | 0.000 … 0.000 |
| L47 | 93.102 / 727.097 | 93.102 / 727.097 | -0.479 … 7.073 | 0.000 … 0.000 | -1.992 … 0.000 |

### Horizontal advances differing by at least 0.05 pt

Each entry measures the distance between two successive aligned nonspace character origins on the same line. The measurement includes the first character’s width and any intervening blank space.

| Line · glyphs old / new | Context | Includes blank space | Published pt | Rebuilt pt | Δ pt |
| --- | --- | --- | --- | --- | --- |
| L19 · 2–3 / 2–3 | <code>//   init Nam</code> | yes | 19.128 | 14.346 | -4.782 |
| L24 · 2–3 / 2–3 | <code>//   class Fo</code> | yes | 19.128 | 14.346 | -4.782 |
| L25 · 2–3 / 2–3 | <code>//     ..every</code> | yes | 28.693 | 23.910 | -4.782 |
| L26 · 2–3 / 2–3 | <code>//       if they w</code> | yes | 38.257 | 33.475 | -4.782 |
| L27 · 2–3 / 2–3 | <code>//   }</code> | yes | 19.128 | 14.346 | -4.782 |
| L47 · 29–30 / 29–30 | <code>Silo by https://</code> | no | 5.260 | 4.782 | -0.478 |
| L47 · 30–31 / 30–31 | <code>ilo by https://g</code> | no | 3.875 | 4.782 | 0.907 |
| L47 · 31–32 / 31–32 | <code>lo by https://gi</code> | no | 3.875 | 4.782 | 0.907 |
| L47 · 32–33 / 32–33 | <code>o by https://git</code> | no | 5.539 | 4.782 | -0.757 |
| L47 · 33–34 / 33–34 | <code>by https://gith</code> | no | 3.925 | 4.782 | 0.857 |
| L47 · 34–35 / 34–35 | <code>y https://githu</code> | no | 2.770 | 4.782 | 2.012 |
| L47 · 35–36 / 35–36 | <code>https://github</code> | no | 4.981 | 4.782 | -0.199 |
| L47 · 36–37 / 36–37 | <code>ttps://github.</code> | no | 4.981 | 4.782 | -0.199 |
| L47 · 37–38 / 37–38 | <code>tps://github.c</code> | no | 4.981 | 4.782 | -0.199 |
| L47 · 38–39 / 38–39 | <code>ps://github.co</code> | no | 2.770 | 4.782 | 2.012 |
| L47 · 39–40 / 39–40 | <code>s://github.com</code> | no | 3.875 | 4.782 | 0.907 |
| L47 · 40–41 / 40–41 | <code>://github.com/</code> | no | 5.260 | 4.782 | -0.478 |
| L47 · 41–42 / 41–42 | <code>//github.com/d</code> | no | 5.539 | 4.782 | -0.757 |
| L47 · 42–43 / 42–43 | <code>/github.com/da</code> | no | 5.539 | 4.782 | -0.757 |
| L47 · 43–44 / 43–44 | <code>github.com/dal</code> | no | 2.770 | 4.782 | 2.012 |
| L47 · 44–45 / 44–45 | <code>ithub.com/dall</code> | no | 4.423 | 4.782 | 0.359 |
| L47 · 45–46 / 45–46 | <code>thub.com/dalla</code> | no | 4.981 | 4.782 | -0.199 |
| L47 · 46–47 / 46–47 | <code>hub.com/dallay</code> | no | 8.299 | 4.782 | -3.517 |
| L47 · 47–48 / 47–48 | <code>ub.com/dallayl</code> | no | 4.981 | 4.782 | -0.199 |
| L47 · 48–49 / 48–49 | <code>b.com/dallayla</code> | no | 5.539 | 4.782 | -0.757 |
| L47 · 49–50 / 49–50 | <code>.com/dallaylae</code> | no | 4.981 | 4.782 | -0.199 |
| L47 · 50–51 / 50–51 | <code>com/dallaylaen</code> | no | 2.770 | 4.782 | 2.012 |
| L47 · 51–52 / 51–52 | <code>om/dallaylaen</code> | no | 2.770 | 4.782 | 2.012 |
| L47 · 52–53 / 52–53 | <code>m/dallaylaen</code> | no | 4.702 | 4.782 | 0.080 |
| L47 · 53–54 / 53–54 | <code>/dallaylaen</code> | no | 5.260 | 4.782 | -0.478 |
| L47 · 54–55 / 54–55 | <code>dallaylaen</code> | no | 2.770 | 4.782 | 2.012 |
| L47 · 55–56 / 55–56 | <code>allaylaen</code> | no | 4.981 | 4.782 | -0.199 |
| L47 · 56–57 / 56–57 | <code>llaylaen</code> | no | 4.423 | 4.782 | 0.359 |
