# An interactive Hilbert curve widget

Open [hilbertCurve.html](hilbertCurve.html) directly in a browser to try the widget. The file embeds the compiled component and works offline. The illustrated manuscript and the numbered listing are beside the source. [Paper](hilbertCurve.pdf) · [Source listing](hilbertCurve.listing.pdf) · [Literate Kotlin](hilbertCurve.lkt)

![The widget at order two](helpers/order-two.png)

This is a Literate Kotlin translation of Anna Alekseeva’s Adobe Flex widget from *Simple Yet Demonstrative Example of Flex Capabilities: Interactive Hilbert Curve*. Her PDF records 12 July 2010 as its creation date. Order 1 draws a U through the four quadrant centres. Each increase in order doubles the grid in each direction, so order 9 visits 262,144 centres. Orders 1–4 use a pen width of 1/48 of the square. At higher orders the pen is one third of a cell wide. The manuscript’s `laceMask` intersects two diagonal Oklab gradients to fade the laces to transparent tips at the lower corners. [Academic Kotlin path notation](../../papers/academic.tex) · [TikZ animations](https://tikz.dev/tikz-animations) · [Oklab color in CSS](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/color_value/oklab)

The `examples.hilbert-curve` module uses a Compose Multiplatform–style layout with Noria-style tracking of state reads. It declares the element’s `order` as `attribute<Nat>` with a default of 3 and a range of 1 through 9. The slider assigns to `order` on release, and `localState` writes the value back to the attribute. Both the caption and the canvas read the same value. In `hilbertCurve`, the `tikz` builder produces a `TikzPicture`. The canvas draws that picture with the host’s `--hilbert-ink` color. [Compose Multiplatform](https://kotlinlang.org/compose-multiplatform/) · [JetBrains’ introduction to Noria](https://blog.jetbrains.com/fleet/2023/02/fleet-below-deck-part-vi-ui-with-noria/)

## Embed the component

Copy `helpers/dist/hilbert-curve.js` beside an HTML document served by your site and import it once. Each `<hilbert-widget>` has its own slider and SVG timeline. [Reusable ES module](helpers/dist/hilbert-curve.js)

~~~html
<script type="module" src="./hilbert-curve.js"></script>

<hilbert-widget></hilbert-widget>
<hilbert-widget order="6" style="--hilbert-size: 240px; --hilbert-ink: navy"></hilbert-widget>
~~~

The `order` attribute or JavaScript property sets the slider. Dragging commits the new order on release. The focused slider also accepts arrow keys, Home and End. A user selection emits `orderchange` with `event.detail.order`. A page can store that value in shared application state and propagate it to other widgets by setting their `order` properties. Setting the property updates the views without emitting another selection event. A CSS property on a common ancestor can change the theme of every widget that inherits it.

| CSS custom property | Default | Controls |
| --- | --- | --- |
| `--hilbert-size` | `384px` | Square plot side |
| `--hilbert-ink` | `green` | Curve stroke and lace color |
| `--hilbert-paper` | `white` | Plot and slider panel |
| `--hilbert-border` | `darkblue` | Panel and caption borders |
| `--hilbert-background` | `silver` | Surrounding widget |
| `--hilbert-font` | `13px/1.4 system-ui, sans-serif` | Caption |

## Build

From the repository root, install Literate Kotlin in a Python environment. The build uses Node.js 20 or newer, the Kotlin/JS compiler and its matching `kotlin-stdlib-js.klib` (tested with Kotlin 2.4.0), a JDK, Pandoc, LuaLaTeX, latexmk, `latex` with PGF/TikZ, and `dvisvgm`. The numbered listing uses DejaVu Sans Mono. Set `KOTLIN_HOME` to the compiler distribution or put `kotlinc-js` on `PATH`. On macOS the script also finds the compiler and JDK bundled with IntelliJ IDEA.

~~~sh
python3 -m venv .venv
. .venv/bin/activate
python -m pip install .
cd examples/HilbertCurve/helpers
npm ci
npm run build
~~~

One build produces `hilbertCurve.pdf`, `hilbertCurve.listing.pdf` and `hilbertCurve.html` in `examples/HilbertCurve/`, and the embeddable module in `helpers/dist/`. The extracted Kotlin, Markdown and TeX are in `helpers/build/paper/`. The extractor’s `--jvm-records` option expands the grouped fields of `Square` into a stock Kotlin data class for the Kotlin/JS compiler.

Kotlin/JS compiles the manuscript’s layout and drawing together. The browser adapter reflects each declared integer attribute as a JavaScript property. Svelte subscribes to the cells read during layout and renders the declared boxes and controls. The canvas selects the TikZ visibility stage for the current order and caches the picture’s SVG path on its first visit. [Layout builders](helpers/Layout.kt) · [HTML attribute binding](helpers/register.js) · [TikZ stages](helpers/stages.tex) · [Canvas adapter](helpers/TikzCanvas.svelte)

## Verify

From `helpers/`, run the following. Alternatively, set `CHROME_BIN` to an installed Chrome or Chromium executable and run `npm test`.

~~~sh
npx playwright-core install chromium
npm test
~~~

The test independently checks every Hilbert cell through order 9. It opens the preview from an empty directory in Chromium with the network disabled, samples both laces with opaque and translucent inks, and checks attribute changes, slider events and keyboard controls. It also exercises two independent widgets and then connects them to a shared toolbar setting and theme. To refresh both manuscript figures, run `npm test -- --snapshot` followed by `npm run build`. Figure 1 captures the order-2 widget from the HTML example. Figure 2 captures its drawing surface at order 4 in the default green ink.
