# Bichromatic lattice

Open [BichromaticLattice.html](BichromaticLattice.html) directly in a browser. The page runs offline and includes English, German and Russian controls.

[Illustrated equations and source](BichromaticLattice.pdf) · [Source listing](BichromaticLattice.listing.pdf) · [Literate Kotlin](BichromaticLattice.lkt)

## Explore the spectrum

Choose √2 or the golden ratio. The left diagram shows the Hofstadter butterfly, with the selected frequency marked modulo one. On the right, successive rational approximations show how bands split and which gaps persist. Hover over a band or gap to read its energy limits. Drag to pan both diagrams vertically. Hold a mouse button while pinching or turning the wheel to zoom. The arrow keys, +, − and Home also work.

Change the hopping energy *J* and modulation *Δ*, or return to the self-dual point with **Δ = 2J**. Varying the phase moves the site energies without changing the bulk spectrum at an irrational ratio. Choose a rational ratio to see phase-dependent bands.

The model is the Aubry–André–Harper Hamiltonian on an infinite chain. The site plot evaluates the selected ratio directly. For irrational ratios the spectral columns are numerical approximations, each the union of Bloch bands over all phases of an infinite periodic chain. The final ratios are 1393/985 for √2 and 1597/987 for the golden ratio. For a rational ratio the selected phase fixes the periodic unit cell. There are no finite-chain boundary conditions or scattering modes.

## Build and test

The solver lives in [BichromaticLattice.lkt](BichromaticLattice.lkt). The Kotlin/JS adapter, Svelte custom element `<bichromatic-lattice>`, chart drawing and build scripts are in [helpers](helpers/). The example builds independently of the other simulations.

Use a Python virtual environment with the repository’s tools, Node.js 20 or later, a JDK and Kotlin/JS with the matching standard library. Set `KOTLIN_HOME` or put `kotlinc-js` on `PATH`. The PDFs also need Pandoc, LuaLaTeX, latexmk and DejaVu Sans Mono. Run the following from the repository root.

~~~sh
python -m pip install .
cd examples/BichromaticLattice/helpers
npm ci
npm run build
npx playwright-core install chromium
npm test
~~~

Set `CHROME_BIN` to use an installed Chromium or Chrome executable. To refresh the figure from the running widget, use `npm test -- --snapshot` followed by `npm run build:paper`. Use `npm run build:widget` for the browser bundle alone.
