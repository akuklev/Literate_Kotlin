# The one-dimensional Schrödinger equation

Open **[OneDimSchroedinger.html](OneDimSchroedinger.html)** directly in a browser. The HTML document uses native form controls and inline MathML. Its Svelte custom elements run the compiled Kotlin/JS model offline. [Manuscript](OneDimSchroedinger.pdf) · [Numbered listing of every source module](OneDimSchroedinger.listing.pdf) · [Main literate source](OneDimSchroedinger.lkt)

The original six potentials and their explanations come from Anna Alekseeva’s October 2010 Adobe Flex simulation. The example adds molecular and screened potentials, a finite barrier and three variations on the harmonic oscillator. Choose a potential from the tabs above the plot. **About this potential** opens by default. Select its heading below the parameters to fold or reopen the description. The description stays open or closed when you change tabs or languages. The page selects the first supported language in the browser’s preference list, with English as the fallback. The language selector offers English, German and Russian and remembers an explicit choice. Select **Browser language** to follow the browser again. [Original files and recovery instructions](ORIGINAL.md) · [Screenshots from the original Flex player](reference/flex/index.html)

The theme dropdown offers **Crisp dark theme**, **Crisp light theme**, **Pastel dark theme** and **Pastel light theme**. The page remembers the selected palette. Every Schrödinger plot draws grid lines at its major position and energy ticks, including in embedded widgets and exported TikZ frames.

The selector groups each slider with its parameter name and numeric entry. Freehand adds an interpolation menu, and the Lennard-Jones(-Mie) tab has separate numeric entries for both exponents. The shared clock starts when the page opens. Use Play/Pause beneath **Stationary wavefunctions** to pause or resume both plots. Enter a positive or negative time in femtoseconds and press Enter or leave the field to seek. Zero is the preparation time. Stop returns both plots to zero and holds them there. The **Real part** and **Density** checkboxes control the solid real amplitude and dashed probability density. Check both to overlay them. Clearing the only selected checkbox switches to the other trace.

**Also show a custom energy solution** starts open. Closing it in the **Stationary wavefunctions** box leaves only bound stationary states on the main plot and selects **Coherent state** in the superposition widget. Reopening selects **Solution from above** and restores the level, energy and direction. The plot caption puts the curve key on the left, followed by the selected energy and, for a bound solution, its number *n*. The key distinguishes incoming scattering waves from trials that escape to the right or left. On narrow plots, press the swatches to read their names. Enter an energy, set it with the full-width slider, or click a bound-state energy line on the plot. The half-width fine slider starts with its thumb directly below the coarse thumb. It stays in place during fine adjustment. Moving it a given distance changes the energy by one tenth as much as the same movement on the coarse slider, including at the ends of the range. The incidence arrow points in the direction of travel. When only one lead is open it shows the physical incoming direction. In a confined trial the arrow points inward from the boundary where the displayed condition is imposed. Switch it to compare decay at either infinity or a zero at either wall. In the continuum, the checkbox to the right of the incidence arrow and the checkbox in **Wavefunction in 3D** control the same separation. Both plots use blue for the incident wave and rose for the reflected or complementary wave. When the selected energy is strictly above the entire potential, this checkbox reads **Separate complementary wave**. In the freehand editor, drag a knot, click the curve to insert one, or use Delete or the context menu on an interior knot.

Pinch over a plot to zoom around the pointer. To rotate a 3D view, swipe sideways with two fingers or twist them in Safari. These gestures work without a click. Ordinary vertical scrolling still moves the page. Hold a mouse button to zoom with a wheel or pan by scrolling. You can also drag empty plot space to pan, drag in 3D to rotate, or Option-drag vertically to zoom. The **...** button at the right of the solution caption opens the navigation help and the **Scroll gesture** selector. Choose **Pan** or **Zoom** to override automatic wheel detection, including for a smooth-scrolling mouse. After panning or zooming, **Reset view** appears immediately to the left of **...**. With the plot focused, the arrow keys pan, + and − zoom, and Home resets the view. A click still picks an energy. Each plot has its own viewport. Panning or zooming out continues the waves into each newly visible interval and caches those samples. The box ends at its walls. The half-line Coulomb and hard-wall well end at the origin. The position and energy axes cross at zero and follow the nearest visible edge when panned beyond zero. Tick spacing adapts to the plot width and height. A single zero labels the visible origin when it clears the neighboring numbers, traces and editing handles. Panning the origin out of view removes that label.

## Finite wells and barriers

**Finite well** is rectangular when **Diffuseness** is off. Switch it on for the smooth **Woods–Saxon potential**. Both use the same width ℓ, centre level V₀ and energy zero at infinity. The smooth profile is normalized to V(0) = V₀. Its steepest points are at ±ℓ/2. Switching shapes retains the chosen width, centre level, energy and diffuseness setting.

Drag the middle handle or use **Bottom level** to go from a well through free motion to a barrier. The range is −20 to +20 eV. Drag either side to adjust the width. The extra handle on the right adjusts the diffuseness. To see tunnelling, set the centre level to +6 eV and the incoming energy to 4 eV. Separate the reflected wave and compare the two shapes.

## Oscillators and double wells

Under **Oscillator**, choose **Harmonic oscillator**, **ϕ⁴-anharmonic oscillator**, **Harmonic double well** or **Higgs double well**. The first two share the spring constant. In the anharmonic well the left handle sets the quadratic term and the right handle sets the quartic term. Setting β to zero recovers the harmonic oscillator.

The double wells share the barrier height U and half-separation d. Drag the peak or either minimum, then switch between joined parabolas and the smooth Higgs potential. The minima stay at ±d. Compare the splitting of the first even and odd levels, or mix them with equal amplitudes to observe tunnelling. In **Associated spherical system** the same radial profile has its minimum on a circle or sphere.

## Molecular and screened potentials

| Preset | Controls | What to look for |
| --- | --- | --- |
| Yukawa | Charge product, inverse screening length | At zero screening the Coulomb ladder returns. Increasing screening removes levels, beginning with the weakest bound state. |
| Morse | Depth, equilibrium position, inverse range | Bound levels get closer together towards dissociation. Translating the minimum leaves their energies fixed. |
| Lennard-Jones(-Mie) | Depth, equilibrium separation, repulsive and attractive exponents | Start at 12–6. Changing either exponent keeps the minimum at the selected depth and separation. |

Energy is zero at infinite separation. Lennard–Jones and Yukawa use the regular radial half-line. Morse uses the one-dimensional bond coordinate with a repulsive wall on the left. In each preset a positive-energy wave arrives from the right and reflects. In the Morse and Lennard-Jones(-Mie) wells, drag the minimum or use the fields and sliders. The four-pane viewer follows these edits.

Embedded widgets can select `mie` (alias `lennard-jones`), `morse` or `yukawa` with `selectPotential`. The shared model exposes `depth` in eV, `equilibrium` in Å, the two exponents `repulsion` and `attraction`, and `inverseRange` and `screening` in inverse ångströms. Use `setNumber` to edit them. The Mie controls cover attractive powers 3–12 and repulsive powers up to 24, with the repulsive exponent at least 0.1 larger. [Mie potential](https://pages.nist.gov/teqp-docs/en/main/models/model_potentials.html) · [Morse potential](https://docs.lammps.org/pair_morse.html) · [Yukawa potential](https://docs.lammps.org/pair_yukawa.html)

## All representations at glance

The **Evolving wavefunctions** panel starts beside the main plot, directly below the time controls. **Details** opens the full-width editor. For a fixed-energy solution, the introduction appears beside the four state choices. **Show less** restores the compact panel. The **—** button in either wavefunctions heading folds that widget. **Show** restores it. Hiding the stationary plot places its title beside the clock and expands the evolving controls. A pinned level stays selected. An unpinned fixed-energy selection switches to the coherent state. Choosing **Stationary solution** brings back the main plot. Folding the second widget restores the first.

The viewer beneath it follows the primary plot’s potential, energy, pinned level, incident direction and clock. It opens with four views of one state in a 2×2 grid. The upper panes show **Density and phase** and **Wavefunction in 3D**. The lower panes show the **Wigner density heatmap** and **Wigner density surface**. The widget caption reads **All representations at glance** in the overview. **Maximize** gives a pane the whole plot area and puts its name in that caption. **Back to 2×2**, the first button in the selected view’s caption, restores the overview. **Fill window** uses the browser viewport and **Fullscreen** also hides the browser controls. Both hide the spectrum and state editor until you return to the page. You can switch between the overview and a single plot in either mode.

In **Density and phase**, read the dashed potential against the arrowed *V(x), eV* axis. The right axis shows unitless relative probability density from 0 to 1 and sits just beyond the horizontal arrowhead. The two axes share a zero baseline. One denotes the state’s fixed density reference over the animation. Panning continues the wave into the newly visible interval, and zooming in samples it more finely. A trial wave that grows above the reference fills the scale up to 1. **Reset view** restores the starting window.

In **Wavefunction in 3D**, the real axis points up in the initial view and the imaginary axis runs into depth. Both run from −1.0 to 1.0, with a tick at each end. The position axis has an arrowhead and extends as you pan or zoom out. The wave and its potential cloud continue into newly visible positions. The key in the upper-left corner of the plot shows *V(x) > 0* above *V(x) < 0*. In **Wigner density surface**, zooming in enlarges the surface and its plotting box together. The position and wavenumber ranges stay fixed until the projected box covers the full width and height of the pane. Further zooming shows a smaller range around the pointer. Panning across the position–wavenumber plane samples the newly exposed part of the surface. For a scattering state or a wavepacket, the checkbox next to the potential colors separates the two traces. Blue follows the incoming direction, including the transmitted wave. The rose trace is labeled **Complementary wave** for a single energy above the entire potential and **Reflected** otherwise. Both views keep their physical scales through playback.

- **Solution from above** uses the current bound, trial or scattering wave. Selecting it opens the energy controls in the main plot’s **Stationary wavefunctions** box. Choosing a coherent state, wavepacket or custom superposition closes those controls and keeps that state selected. For visible Wigner negativity, choose the oscillator’s second level. In light themes the heatmap goes from white to yellow, orange and red for positive density, and from white through green and blue to violet for negative density. Dark themes put zero at black and brighten toward pale yellow and mint. The signed color scale sits between the horizontal axis label and **Reset view**, with the values above the stripe. For a potential with bound states, the **Planck orbits** *n·h* key appears at the far left of that row. The position and momentum marginals start at the top and right edges of the heatmap, with ticks pointing into the field. The circular key in their upper-right corner gives the phase of the position wavefunction and its Fourier transform. Panning samples newly visible positions and wavenumbers. Scattering states keep their original amplitude normalization while the finite Fourier observation interval follows the camera. Point at the map to read position, wavenumber and signed density. Trial and scattering solutions are normalized on the finite solver interval. Check **Bounded state** and enter a level number to pin both plots to its energy. Clearing the checkbox restores the free energy selection. Open **About this solution** beneath the main plot’s color key to read about the current solution, its boundary conditions and, for transmission through a classically forbidden region, quantum tunnelling.
- **Coherent state** uses an exact displaced oscillator Gaussian or a Gazeau–Klauder expansion for a nonharmonic potential. Try the second box level, or the default freehand potential at 8 eV for a continuum example. Bound ladders use their actual energy gaps. Open channels use a lognormal moment measure and energy-normalized scattering waves. Between the top of a finite ladder and one electronvolt above threshold, the model mixes the top bound state with a continuum component to attain the requested mean. The Coulomb basis has a numerical resolution limit near the accumulation point, and an extended state can carry probability beyond the radial window. The manuscript gives both constructions. [Gazeau and Klauder](https://doi.org/10.1088/0305-4470/32/1/013)
- **Wavepacket** launches a Gaussian in an open lead. Each view samples its propagation through the potential. On the initial freehand potential at 8 eV the packet arrives from the right. Density hue encodes complex phase at fixed OKLab lightness. Read phase counterclockwise around the circular key, starting at zero on the right.
- **Custom superposition** accepts each resolved bound level once. Potentials with an open lead also accept any number of wavepackets and drawn spectra. Choose a level, draw a spectrum or add a packet using the controls on the left. The cards form one column in energy order. Each packet has its own position, signed momentum and reciprocal spreads. The dial shows the initial phase in degrees and colors the **Amplitude** slider. Dragging within 3° of a multiple of 30° selects that angle. The slider sets the coefficient magnitude from 0 to 1. For two distinct bound levels, amplitudes of 1 and 0.5 give probabilities in the ratio 4 to 1. Use the arrow keys on the dial for one degree or Shift-arrows for fifteen. Each viewer remembers its recipe for each potential. Bound levels follow edits to the potential and leave the recipe when they cease to exist.

The gray **Planck orbits** on the **Wigner density heatmap** enclose classical phase-space areas of *h*, *2h*, *3h*, and so on. The vertical axis measures *k* = *p*/ℏ, so each added cell occupies 2π in the plotted coordinates. These are outer cell boundaries. For example, the oscillator ground-state energy lies halfway through the first cell. A finite well shows complete cells below escape, up to its number of bound states. Higher contours fade progressively in both themes. Point at a line to read the bound-state number and its eigenenergy. [Planck-cell construction](modules/PlanckCells.lkt)

The graph captioned **Energy spectrum of φ** sits to the right of the coherent-state, wavepacket and custom controls. Its vertical scale initially follows the Schrödinger plot. Bound lines extend left from the energy axis by their probability. Continuum bands extend right from the same axis, with widths in probability per eV, stacked by direction of incidence. A two-sided tick marks the end of the probability axis at 1 whenever it comes into view. If any bound level has probability 60% or greater, the axis always includes 1. Drag vertically or use the up and down arrow keys to pan the spectrum. The caption sits below the common horizontal zero, between the left and right axis labels. For a nonnegative spectrum the energy axis stops at zero, with the energy tick and label omitted at that endpoint. If the potential supports negative energies, you can pan back to its bound levels. Pinch, press + or −, or hold a button and turn the wheel to zoom. Home restores the shared energy range and automatic probability scales. Color gives each coefficient’s initial phase throughout playback. Zooming the energy axis separates crowded lines. Set the mean energy beside a coherent state. For a Gaussian packet, adjust the initial position, signed momentum and either spread. Changing one spread updates the other according to Δx Δp = ℏ/2 for the incident Gaussian envelope. If the main selection lies below the open channels, the packet preset starts 2 eV above the entrance threshold. Choosing a new level or editing the potential initializes the preset again. The spectrum and all four views use the same launch.

The **...** button at the right end of the superposition caption opens navigation help and the scroll-gesture selector. Play/Pause, Stop, a signed time slider and a femtosecond entry field are available in the same panel, including in fullscreen. In either three-dimensional view, drag to rotate, Shift-drag to pan and pinch to zoom around the pointer. The arrow keys rotate and Shift-arrows pan. **Reset view** appears when the camera moves. Press it or **Home** to restore the position, zoom and rotation. The projected axes use the main plot’s tick scale. The observer computes the wave, marginal and Wigner scales for the entire animation, so ticks and the signed color key stay fixed through playback, seeking and replay. The phase-space heatmap and surface use plain axes. In the complex-wave pane, the translucent cloud around the position axis is amber for positive potential and teal for negative potential. Its diameter at each position is proportional to the magnitude of the potential. The cloud fades to transparency at its edge and disappears where the potential is zero. At an infinite boundary, a plane perpendicular to the position axis is 50% opaque. It is amber at the walls of the box and one-wall well and at the Lennard–Jones core, and teal at the Coulomb and Yukawa origins. The time controls below **Stationary wavefunctions** and the observers’ playback controls operate the same clock. Pause holds the current frame and seeking moves all linked views. A wavepacket continues through and beyond the collision. Pan to follow an outgoing packet. Either time field can seek to before the launch, and the slider extends as the clock advances. For a stationary state the Wigner density and both marginal curves stay fixed while the phase colors rotate. The right marginal samples the complex Fourier amplitude at 1,025 wavenumbers independently of the heatmap grid. A coherent state travels around its oscillator orbit and both marginals follow it. The viewer runs offline using WebGL. Each camera keeps its own pan, zoom and rotation while changing presentations.

Drag the right or bottom border of the stationary plot to resize it. The bottom borders of the energy spectrum editor and the wavefunction views adjust their heights independently. Each border snaps to its automatic position as you drag past it. Double-clicking also restores the automatic size. With a border focused, the arrow keys resize it and Enter restores its automatic size.

## Drawing a continuum spectrum

Choose **Finite well → Evolving wavefunctions → Custom superposition**. Add a bound level if desired, then choose **Draw spectrum**. The editor appears in place of the ordinary spectrum. Alternatively, expand **Wavepacket → Details** and use **Edit spectrum** to start with a Gaussian packet’s actual coefficients.

1. Choose the incoming direction if both leads are open. Draw across the density plot, moving up or down in energy. The dashed curve shows the opposite channel. **Clear channel** removes the active one. Pinch to zoom around a peak.
2. Drag a round handle to move a peak, trough or bend. The diamonds set the two slopes independently. **Auto slopes** restores the smooth tangent. Click to add a point, or edit the numerical fields below the plot.
3. Draw on the phase strip and watch the position-space density at *t* = 0. Phase changes leave the spectral probabilities fixed. The curve follows the short arc across ±π.
4. **Undo** reverses one edit. **Cancel** discards the draft. **Done** adds the drawing or a copy of the preset to the custom mix. Editing a card updates it in place, preserving its amplitude and phase.

The [curve fitter](modules/SpectrumCurves.lkt) smooths each stroke and keeps the density nonnegative. The [spectral synthesis](modules/SpectrumDrawing.lkt) preserves bound projections, normalizes the drawn continuum across both directions and sums complex amplitudes before computing probabilities. The preview includes the rest of the mix.

![Editing density and phase in the finite well](helpers/spectrum-strokes.png)

## Stationary components

Choose **Infinite box → Evolving wavefunctions → Custom superposition**, add three bound levels and click **Show components**. The four plots give way to a snapshot at the current time. Press Play to run the shared physical clock. The slider and the − and + buttons control the number of terms independently. Stop returns to zero time. The curved arrow recalls the time when you opened the study.

- **Compose** shows each coefficient on a dial beside the real part of its contribution. Move the position cursor to see the complex amplitudes add tip to tail. A negative mode value reverses the direction of its coefficient arrow. Small arrows across the profile show what the last term adds. The density below is the squared length of the resultant. The dashed curve includes all terms. Click a dial to turn one phase through 180° without changing the mix.
- **Decompose** measures a coefficient by projecting the wave onto a mode. Press + for one sweep, choose the label of a mode, or drag the position cursor. The complex path accumulates the overlap as the cursor moves. An automatic sweep spends most of its time where the path changes, even when the wave occupies a small part of the interval. The density shows what remains after subtracting the measured contribution. Each continuum band combines energies from one incident direction. The finite interval and the truncation of a ladder can leave a residual.
- Pinching a profile zooms all the position plots together, keeping the integration limits fixed. The complex plane has its own pan and zoom. **Reset view** restores both cameras. **Back to views** restores the four plots. If you left the clock untouched, it resumes its previous playback state.

![Two contributions to a three-level superposition](helpers/components.png)

![Recovering a coefficient from a partial overlap integral](helpers/projection.png)

The [stationary expansion](modules/StationaryComponents.lkt) adapts the [rotating arrows and coefficient extraction in Grant Sanderson’s Fourier series lesson](https://www.youtube.com/watch?v=r6sGWTCMz2k&t=698s) to the eigenfunctions of the selected potential.

## Embed and share a potential

Copy `helpers/dist/schroedinger-widget.js` beside an ordinary HTML page. The classic script registers the selector and plot elements and works when the page is opened as a local file.

~~~html
<script defer src="schroedinger-widget.js"></script>

<potential-selector potential-id="sample" for="wave"></potential-selector>
<schroedinger-widget id="wave" potential-id="sample" view="time" energy="8">
</schroedinger-widget>
<schroedinger-widget potential-id="sample" view="density" level="1">
</schroedinger-widget>
~~~

Elements with the same `potential-id` in the same document share the editable shape, mass and bound spectrum. Omitting the attribute gives the element its own model. The optional `for` on a selector names the plot whose trial energy it recalls when you return to a tab. Each Schrödinger plot owns its `view`, `energy`, one-based `level`, `bound-only`, `separate` and `from-right` flags, and animation clock. Use `view="real density"` for an overlay or `view="time density"` to animate the real part alongside the stationary density. Single views accept `real`, `density` and `time`. Set `lang="de"` or `lang="ru"` to localize an embedded plot. Assigning an energy releases a pinned level. Set `level` to zero to return to the trial energy. A pinned bound state that moves beyond the overview expands its own energy axis.

The WebGL element `<superposition-widget>` accepts `potential-id`, `energy`, `level`, `from-right`, `lang` and `contrast="high"`. Set `state` to `selected`, `custom`, `coherent`, `packet` or `auto`. The automatic choice uses a travelling packet in an open channel and a coherent state for a closed channel. The default `view="all"` shows the 2×2 overview. Set `view` to `heatmap`, `surface`, `phaseDensity` or `scatter3d` to open a particular plot. Existing `<phasespace-widget>` embeds use the same component and default to the selected solution and heatmap. The offline page binds the viewer’s `level`, `energy` and incidence direction to the main plot. Assigning `viewer.selection = plot.selection` keeps the energy editor in the main plot. The viewer’s `statechange` event and `state` property link its radio buttons to the main plot’s energy disclosure. The page also assigns the plot’s `energyScale` to the viewer initially and on each `energyscalechange` event. The optional `controls` attribute names an element on the page where the viewer mounts its state editor. With no target, the editor appears directly above the views inside the widget. A standalone viewer owns its fixed-energy controls and uses the potential’s energy range.

Assign the main element’s `playback` to the viewer to share transport controls. A standalone viewer has its own clock. Set `widget.presentation` to `real`, `density` or `real density` to change the layers at the current clock time. The shared clock exposes `play()`, `pause()` and `seek(τ)`. Its `frames` store reports `{running, time}` in inverse electronvolts. The displayed time and the first argument of `sceneAt(femtoseconds, view)` are in femtoseconds. Omitting `view` samples the active presentation. For `all`, the result contains four independent snapshots keyed by view name. Wigner samples are row-major in wavenumber, with position varying fastest. Heatmap snapshots include `positionRe`, `positionIm`, `momentumRe` and `momentumIm` at the requested time, as well as the fixed density and color limits. They also expose the visible Planck contours with their one-based cell number, boundary energy and eigenenergy in eV, opacity and paths of alternating position and wavenumber coordinates. Set the boolean `separate` attribute on the viewer to split the complex-wave trace. When available and selected, `sceneAt(time, 'scatter3d').components` contains `incidentRe`, `incidentIm`, `reflectedRe` and `reflectedIm` on the same position grid as the total. In the complex-wave snapshot, `potentialCurve.boundaries` lists the position in ångströms and the sign of each infinite boundary as `{x, sign}`.

The host can also supply a model explicitly.

~~~js
await customElements.whenDefined('schroedinger-widget');
const [evolution, fixed] = document.querySelectorAll('schroedinger-widget');
fixed.potential = evolution.potential;
evolution.potential.select('well');
evolution.potential.setNumber('width', 3.2);
evolution.energy = 17;
fixed.level = 1;
const unsubscribe = fixed.potential.subscribe(() => console.log(fixed.potential.levels));
// Call unsubscribe() when the host observer is removed.
~~~

`potentialchange` and `viewchange` bubble from the custom element. The model exposes `valueAt(x)`, `levels`, `numbers` and freehand `knots` in Å and eV. `widget.samples()` returns the complex wave and optional incident/reflected samples on the current viewport’s common mesh, including the points bracketing its edges. Bound waves use unit probability and scattering states use unit incident amplitude in the constant leads. A trial confined solution has a plotting amplitude convention described in the manuscript. `widget.toTikz()` exports the displayed frame as a PGF/TikZ picture. Set `--schroedinger-axis`, `--schroedinger-potential`, `--schroedinger-wave`, `--schroedinger-eigen`, `--schroedinger-incident`, `--schroedinger-reflected` or `--schroedinger-paper` on a host to change its colors.

## Literate sources

| File | Subject |
| --- | --- |
| [OneDimSchroedinger.lkt](OneDimSchroedinger.lkt) | Exposition, Compose/Noria-style layout and canvas binding |
| [Potential.lkt](modules/Potential.lkt) and [Steps.lkt](modules/Steps.lkt) | Units, potential families, cubic interpolation and coupled step corners |
| [Interactions.lkt](modules/Interactions.lkt), [InteractionSpectrum.lkt](modules/InteractionSpectrum.lkt) and [InteractionWaves.lkt](modules/InteractionWaves.lkt) | Mie, Morse and Yukawa profiles, stretched-coordinate Numerov spectra, and matched bound and scattering waves |
| [Numerov.lkt](modules/Numerov.lkt) | Alekseeva’s two-point recurrence and wavefunction derivatives |
| [WoodsSaxon.lkt](modules/WoodsSaxon.lkt) | Symmetric finite well with diffuse edges, exterior matching and the classical action |
| [Oscillators.lkt](modules/Oscillators.lkt) | Anharmonic and double-well profiles, parity, inward Numerov integration and tunnel splittings |
| [Propagation.lkt](modules/Propagation.lkt) | Matching at freehand knots, exact rectangular solutions and Sturm node counts |
| [Waves.lkt](modules/Waves.lkt) | Bound-state normalization, scattering and time-independent samples |
| [SpecialFunctions.lkt](modules/SpecialFunctions.lkt) and [Coulomb.lkt](modules/Coulomb.lkt) | Airy, Hermite, Laguerre and regular/irregular Coulomb solutions |
| [Continuation.lkt](modules/Continuation.lkt) | Cached exterior samples, flat leads and Numerov continuation |
| [Experiment.lkt](modules/Experiment.lkt) and [Pictures.lkt](modules/Pictures.lkt) | Shared and local state, caching, editing and declarative TikZ scenes |
| [CoherentSpectrum.lkt](modules/CoherentSpectrum.lkt), [CoulombCoherent.lkt](modules/CoulombCoherent.lkt) and [Continuum.lkt](modules/Continuum.lkt) | Discrete and continuous Gazeau–Klauder expansions and their time evolution |
| [Packets.lkt](modules/Packets.lkt), [PhaseSpace.lkt](modules/PhaseSpace.lkt), [WignerWindow.lkt](modules/WignerWindow.lkt) and [AnimationLimits.lkt](modules/AnimationLimits.lkt) | Coherent and travelling states, their signed Wigner transform and the WebGL scene declarations |
| [StationaryMix.lkt](modules/StationaryMix.lkt) and [MixerSpectrum.lkt](modules/MixerSpectrum.lkt) | Complex coefficients, common spatial sampling, discrete preset amplitudes and the continuous energy density of a packet |
| [SpectrumDrawing.lkt](modules/SpectrumDrawing.lkt) and [SpectrumCurves.lkt](modules/SpectrumCurves.lkt) | Scattering coefficients, normalization, stroke fitting and editable tangents |
| [StationaryComponents.lkt](modules/StationaryComponents.lkt) | Complex projections, phase reversal and energy bands |

## Build and verify

Install the repository’s Python package in a virtual environment. The build uses a JDK, Kotlin/JS with its matching `kotlin-stdlib-js.klib` (tested with Kotlin 2.4), Node.js 20+, Pandoc, LuaLaTeX, latexmk, PGF/TikZ and dvisvgm. The listing uses DejaVu Sans Mono. Set `KOTLIN_HOME` or put `kotlinc-js` on `PATH`. On macOS the script can also use IntelliJ IDEA’s compiler and JDK.

~~~sh
# From the repository root, with the Python environment activated.
python -m pip install .
cd examples/OneDimSchroedinger/helpers
npm ci
npm run build
npx playwright-core install chromium
npm test
~~~

`npm run build:widget` compiles the literate sources together, compiles the TikZ pens to SVG using PGF and dvisvgm, and bundles the reusable widget. It also builds the page controls and embeds the local HTML explanations and MathML so the example opens directly from disk. `npm run build:paper` typesets the exposition and every module into one paper and joins their individually numbered source listings. To use an installed Chromium, set `CHROME_BIN`. To refresh the figure from the actual offline widget, run `npm test -- --snapshot` before building the paper.

Write inline mathematics as `\(…\)` in the three localized HTML files. The shared equations and the two plot-control formulas use the same notation. The build passes each distinct formula to Pandoc’s LaTeX-to-MathML writer and keeps its TeX annotation in the output. Edit `page.css` to change the typography and run `npm run build:widget` to refresh the offline page. [Shared equations](locales/equations.html)

The stylesheet embeds STIX Two Math so fractions, signs and stretchable delimiters use the same font on every platform, including when opening the HTML from disk. When a plus or minus shares an axis with a fraction, its crossbar uses the same native MathML rule as the fraction. The operator itself supplies the selectable text. The bundled WOFF2 is a full-font repackaging of TeX Live’s `STIXTwoMath-Regular.otf` (version 2.12 b168). It preserves all 6,760 glyphs and the OpenType MATH table. [STIX Fonts](https://github.com/stipub/stixfonts) · [Font license](helpers/fonts/OFL.txt)

The new interaction tests compare the Mie levels with an independent Cartesian finite-difference Hamiltonian, the Morse levels with their exact energies, and the disappearance of the final Yukawa state with the published critical screening. They also check incident flux, continuation beyond the original window and all four viewer panes. [Yukawa critical screening](https://doi.org/10.1093/ptep/ptx107)

The numerical tests reproduce samples from the deployed Flash Numerov routine. They halve the freehand mesh three times and check fourth-order convergence of its ground energy against independent Taylor solutions on each cubic piece. They compare transmission through a triangular barrier with its exact Airy solution, check both Coulomb continuum solutions against high-precision values, and compare the off-eigenvalue oscillator with a parabolic cylinder function. They also check analytic levels and normalization, reflection and transmission from both directions, and reconstruction of the complex wave. The continuation tests check overlapping and disjoint windows, scattering phases on both leads, decaying and growing oscillator tails, and both independent Coulomb solutions beyond the original mesh. The observer tests check Wigner parity and both marginals, the coherent-state orbit and mean energy, and energy and norm conservation through wavepacket reflection. The offline browser tests exercise shared potential edits, independent viewports, trackpad and mouse gestures, all four WebGL presentations, both surface palettes, playback and a narrow viewport. An exported TikZ frame is compiled as a final check.

The additional spectrum tests compare the oscillator with its harmonic limit and the odd states with the three-dimensional radial solver at ℓ = 0. They check the sharp-edge limit and scattering flux of the Woods–Saxon well. Pass `--snapshot` to the browser checks to regenerate the illustrated plots.

## Spectrum and animation performance

The spectrum integrates the complex overlaps on the original energy and position meshes. A packet needs the total scattering wave in each open channel. Computing the Airy incident/reflected decomposition is a separate operation used by the split-wave display. The radial solver uses Anna’s two-point Numerov recurrence. The molecular and screened potentials reuse exterior samples across adjacent positions. For rectangular wells, the phase at each wall gives the bound-level count directly.

The Coulomb bound projections and the Fourier transforms shared by the Wigner views use a small double-precision SIMD WebAssembly module embedded in the offline widget. The Coulomb kernel evaluates the same associated Laguerre polynomials at neighboring positions in parallel. The Fourier kernel reuses bit-reversal indices and butterfly factors across the rows of a frame. The literate Kotlin implementations run when the browser cannot execute the module. [Numerical kernels](helpers/wasm/quantum.c) · [Laguerre bound used for rescaling](https://dlmf.nist.gov/18.14.E8)

The table gives median times to prepare a fresh packet and read its spectrum in offline Chrome 158 on an Apple M1 Pro. Each potential used its default parameters, with five independent preparations after one warm-up. These timings exclude DOM updates and drawing. The scalar column runs the revised code with WebAssembly disabled.

| Potential | Previous | Revised, scalar | Revised, Wasm enabled |
| --- | ---: | ---: | ---: |
| Freehand, 8 eV | 352 ms | 49 ms | 52 ms |
| Finite well, 18 eV | 65 ms | 42 ms | 41 ms |
| One infinite wall, 18 eV | 33 ms | 21 ms | 21 ms |
| Coulomb, 2 eV | 689 ms | 667 ms | 55 ms |
| Yukawa, 2 eV | 417 ms | 52 ms | 52 ms |
| Morse, 2 eV | 325 ms | 48 ms | 49 ms |
| Lennard-Jones(-Mie), 2 eV | 356 ms | 61 ms | 62 ms |

Across these packets an animated Wigner frame took 17–18 ms with the scalar FFT and 7–8 ms with the Wasm FFT. A density-and-phase frame at the same time increments took 0.1–0.2 ms. The latter includes the ordinary Crank–Nicolson advance. Large manual time jumps have a different cost. The harmonic coherent state already has a closed-form spectrum and Wigner function.

After building the widget, run `npm run bench -- --browser` in `helpers` to repeat the measurement. Add `--kotlin` to measure the scalar path or pass an earlier `solver.mjs` to compare builds. Set `CHROME_BIN` to an installed Chromium executable or omit `--browser` to measure with Node. The normal build embeds the supplied module. To regenerate it, run `npm run build:wasm` with a wasm32-capable Clang and `wasm-ld` on your path, then run `npm run build:widget`. You can select the compiler and linker with `WASM_CC` and `WASM_LD`. [LLVM WebAssembly linker](https://lld.llvm.org/WebAssembly.html)

## Associated spherical system

Select Coulomb and press **Show** beside **Associated spherical system**. When the compact **Evolving wavefunctions** controls are open, they sit below this button and share a border with their plots. The first view shows the spin-up component of the $3d$ orbital with $j=5/2$ and $m_j=1/2$. Drag the cloud to rotate it. Shift-drag to pan, pinch to zoom and press **Home** to restore the camera. **Cutaway** removes the near half of the cloud. The panel starts folded, and opening it folds **Evolving wavefunctions**. The two panels share the stationary plot’s potential and clock.

For **Freehand**, the associated spherical system automatically uses the left endpoint as its centre. The profile at $x=r$ determines the potential out to the last knot, and the right lead sets its value at infinity. Smooth, linear and stepped curves all work. Editing the curve updates the radial solutions. The one-dimensional plots keep their original interpretation and state.

Under **Cloud coloring**, choose **50% probability surface** to see the densest regions holding half the probability of the selected state or spin component. Switch to **90% probability surface** to see more of the outer lobes. Changing opacity leaves the boundary in place. In 2D the corresponding options draw probability contours.

| Spin-up component of the Coulomb 3d orbital | 50% probability surface | 90% probability surface |
|:---:|:---:|:---:|
| ![Cloud](helpers/orbitals.png) | ![Inner surface](helpers/orbital-half.png) | ![Outer surface](helpers/orbital-surface.png) |

For a moving packet the percentage refers to the probability in the computed disk or ball at the current time. In split view each wave has its own boundary. A weak complementary wave appears faint. A monochromatic incoming wave has infinite norm, so these choices are unavailable.

The scattering solver continues the amplitudes past the corners of the initial viewport, including the two separate wave panes. After a pan or zoom-out it can extend the numerical grid to four times the original framing radius. The existing field stays visible during the calculation. The axes use the scale, ticks, arrowheads and typeset labels of **Wavefunction in 3D**, with spatial coordinates in ångströms.

The soft shading and gold and graphite colors take inspiration from [LambdaWaves](https://lambdawaves.magic-commons.com/), a browser application for studying molecular orbitals. Use **Density only** to hide the phase, **Phase** for the circular color scale, or **Gold and graphite** to distinguish the signs of the real part. The 3D renderer integrates the density along each ray through the volume. A stationary state’s global phase rotates the stored phase colors without repeating the volume integral.

- **Bound orbital** offers the available radial levels for the selected angular momentum. In 3D, choose $j=ℓ±1/2$ and its projection $m_j$. **Both** adds the two spin probabilities, and the arrows isolate their contributions. The central potential is spin independent. In 2D the angular modes rotate in either direction or combine into sine and cosine standing waves. A separate planar equation determines the levels. Compare the Coulomb ground energy in the two dimensions.
- **Radial coherent state** combines levels with the same angular momentum. The slider sets the mean radial quantum number. For the isotropic oscillator, **Coherent state** also gives an exact displaced Gaussian following an ellipse.
- **Incoming wave**, **Traveling coherent state** and **Wavepacket** are available when the exterior potential is finite. Select the kinetic energy at infinity and the beam width. The beam travels along $+x$. The signed **Impact parameter** $b$ shifts its axis in $y$ by up to four beam widths either way. Try $b=0$ and $b=±5$ Å in the default Coulomb field. The dashed line marks the free path. **Plane wave** restores ideal uniform illumination, for which a transverse shift has no effect.

**Potential cloud** overlays $V(r)$ in all three scattering modes, in 2D and 3D. Choose **Density only** to see the wave in indigo against amber positive and teal negative potentials. Try changing the sign of the finite well’s bottom level. The display recomputes the signed [projection](modules/OrbitalClouds.lkt) when the profile changes and reuses it throughout the animation.

Separating the waves shows the freely propagating incident wave $ψ_{\rm free}$ beside the difference $ψ-ψ_{\rm free}$. For monochromatic incidence on a short-range potential this is the **scattered wave**, including both forward and backward scattering. For wavepackets, traveling coherent states and the Coulomb field (including Yukawa with zero screening), the second pane is labeled **Complementary wave**. The Coulomb [phase shift](https://dlmf.nist.gov/33.2#E9) alone can make it bright while a packet is still approaching the centre. Its brightness does not measure reflection probability. **Launch again** restarts the shared clock.

![Incident beam 5 Å above the centre and the complementary wave in the planar Coulomb potential](helpers/impact.png)

The control labels link to explanations of [orbital angular momentum $ℓ$](https://en.wikipedia.org/wiki/Azimuthal_quantum_number), [coupling orbital momentum and spin to obtain $j$](https://phys.libretexts.org/Bookshelves/Quantum_Mechanics/Quantum_Mechanics_(Fowler)/04%3A_Angular_Momentum_Spin_and_the_Hydrogen_Atom/4.07%3A_Adding_Angular_Momenta#Adding_a_Spin_to_an_Orbital_Angular_Momentum), [its projection $m_j$](https://en.wikipedia.org/wiki/Total_angular_momentum_quantum_number), [spin components](https://en.wikipedia.org/wiki/Spin_quantum_number#Electron_spin) and [radial levels](https://chemistry.csueastbay.edu/~pfleming/chem/352/chap06/wavefunctions.htm). See also the [radial equation](https://en.wikipedia.org/wiki/Particle_in_a_spherically_symmetric_potential) and [visualizations of spherical harmonics](https://en.wikipedia.org/wiki/Spherical_harmonics#Visualization_of_the_spherical_harmonics).

Both centred finite wells give a disk or ball of radius ℓ/2. The one-wall well and the box extend from zero to ℓ. Regularity replaces the left boundary condition. The box has a hard outer wall. Morse uses the bond potential at positive radius. The small TikZ diagram shows the effective potential, the mean energy and the radial probability per unit radius. The Coulomb, box and oscillator selectors cover the first twelve angular and radial orders. Finite ladders include levels whose decay length and binding energy are resolved by the mesh.

Use `<orbitals-widget potential-id="lab" dimensions="3" collapsed></orbitals-widget>` beside any selector with the same `potential-id`. Freehand drawings are available immediately. Set `orbitals.dimensions` to `2` or `3` and `orbitals.expanded` to open or fold it. The `collapsechange` event lets the host coordinate neighboring views. Set `orbitals.playback = plot.playback` to link the clocks. An independent element runs its own clock. WebGL 2 is required for the cloud.

[Radial spectra](modules/RadialOrbitals.lkt) · [Spin and coherent states](modules/OrbitalClouds.lkt) · [Partial-wave scattering](modules/CentralScattering.lkt) · [Off-centre collisions](modules/ImpactParameter.lkt) · [Traveling packets](modules/OrbitalPackets.lkt)

## Additional observers

1. **Superposition widget.** The state editor combines distinct bound levels and independently adjustable wavepackets. Its spectrum shows the discrete probabilities and continuum density of the preparation.
2. **Phase-space views.** The superposition widget includes the heatmap and rotatable Wigner surface for the selected solution, presets and custom mixes. Both views include interference between all components.
3. **[Stationary components](#stationary-components).** Follow a partial sum in physical time or recover bound levels and incident energy bands by projection.
4. **[Associated spherical system](#associated-spherical-system).** The planar and spatial views relate the probability cloud to its one-dimensional radial equation and effective potential.
5. **[Drawing a continuum spectrum](#drawing-a-continuum-spectrum).** Edit density and phase separately, adjust peaks and slopes, and preview the resulting wave.
