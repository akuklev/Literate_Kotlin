# Anna Alekseeva’s original simulation

The deployment is `/Volumes/Untitled/akuklev/old_sites/akuklev-home/sites/anna-alekseeva.com/simulations/OneDimSchroedinger.html`. The HTML shell loads `OneDimSchroedinger.swf`. Anna’s portfolio identifies the implementation as AS3, MXML and Flash Builder 4.

The source is member **`Needs Review/OneDinSchroedinger_src.rar`** of **`/Volumes/Untitled/akuklev/Needs Review.tar`**. The archive spells its name `OneDin`. Its MXML entry point is `src/OneDimSchroedinger.mxml`, dated 11 October 2010. The archive also contains the six model and display classes, freehand solver, description and control components, localized strings, formula assets and development tests.

| File | SHA-256 |
| --- | --- |
| `OneDinSchroedinger_src.rar` (119,144 bytes) | `ab8c6202550bc7bf7331f4611d46dc7cbbbc23c9dc3873ccedefd011be7531a5` |
| `SimLib_src.rar` (61,493 bytes) | `039f0dc71422433b37062a5bd850f8053b4ab431140b7c4fd48c01259ec338de` |
| Deployed `OneDimSchroedinger.swf` | `5e10e6ff1ff544c2fa23a2c86126a97c351e216f7a64a020740599574ea8f204` |

To inspect the original on macOS, recover just the small source member to an SSD temporary directory.

~~~sh
work=$(mktemp -d)
tar -xOf "/Volumes/Untitled/akuklev/Needs Review.tar" \
  "Needs Review/OneDinSchroedinger_src.rar" > "$work/source.rar"
mkdir "$work/original"
tar -xf "$work/source.rar" -C "$work/original"
~~~

The same tar archive contains `Needs Review/SimLib_src.rar`. Its `src/graph/GraphCanvas.as` locates the axes and their common origin label. `AxisScale.as` selects the major, middle and minor ticks, `HorAxis.as` and `VerAxis.as` place them, and `GraphUtils.as` draws the arrowheads. The paths in the widget and its TikZ export follow these classes and the dimensions in `src/defaults.css`. [Axis implementation](helpers/Axes.kt)

The second archive also supplies `src/logic/MathUtils.as`, including Anna’s two-point Numerov recurrence and special functions. The deployed SWF contains the compiled library. Inspection of its AVM2 method table and method bodies found executable, non-native bytecode for `AiryAi` (184 bytes), `AiryBi` (194), `AirySqrAplusSqrB` (30), `AiryDerSqrAplusSqrB` (14), `hypergeom0F1` (92), `hypergeom1F1` (98) and `gamma` (95). The movie’s constant pools contained no Alchemy, FlasCC, CrossBridge or C-module loader names. The port computes the Airy modulus and derivative directly in Kotlin/JS.

## Run the Flex movie on macOS

The [screenshot gallery](reference/flex/index.html) pairs the original monitor and projector schemes for eight settings. Each plot opens at native resolution. The full-stage captures include the sliders, legend and Anna’s explanations.

From this example directory, run the following command with the archive volume mounted. An optional argument selects another copy of the deployed SWF.

~~~sh
bash reference/flex/open-original-macos.sh
~~~

The [launcher](reference/flex/open-original-macos.sh) copies the SWF to a temporary directory on the Mac and downloads the archived Adobe projector and the six signed runtime libraries named by the movie. It verifies all eight file hashes, copies the signed player from its read-only disk image and opens the movie locally. The player is an Intel application and uses Rosetta on Apple silicon. [Adobe’s standalone Flash Player 32.0.0.465](https://fpdownload.macromedia.com/pub/flashplayer/updaters/32/flashplayer_32_sa.dmg)

## Numerical correspondence

| Original ActionScript | Literate Kotlin |
| --- | --- |
| `BoxPotentialMathModel`, `OscillatorMathModel`, `CoulombMathModel` | Analytic bound energies, sine, Hermite and Laguerre states, and a regular half-line Coulomb solution |
| `FinitePotentialWellMathModel`, `HalfInfinitePotentialMathModel` | Exact transfer through each constant interval and matching to evanescent, propagating or hard-wall boundary conditions |
| `PotentialDrawer` | Editable knots, flat leads, step corners, linear interpolation and cubic Hermite segments |
| `EigenValuesCalculator`, `WaveFunctionData`, `MathUtils.NumerovsMethodTwoPoints` | Two-point Numerov integration, node counting, bisection, Airy turning-point components and scattering normalization |
| `MainWindow`, `ControlsBox`, `ShowMode` | Independent observers of a shared Hamiltonian, with HTML controls and declarative plot layers |

`WaveFunctionData.getWFArray` samples two adjacent values of an analytic lead solution and calls `MathUtils.NumerovsMethodTwoPoints` with a nominal spacing of 0.01 Å. The 244-byte method body in the deployed SWF contains the two-point recurrence reproduced in [Numerov.lkt](modules/Numerov.lkt). The Flash version uses a single uniform mesh with an even number of points. This port uses a uniform mesh on each editable segment and matches the wave and its derivative at its ends. A dragged knot or a vertical potential jump then falls exactly on an interface. The exterior leads and the dedicated rectangular wells have closed-form solutions.

`CoulombMathModel.updateNonEigenWF` evaluates its regular and logarithmic Frobenius series at two adjacent positive radii near two Bohr radii. The port uses those two starting values and follows both solutions with Numerov to the far-field phase match. For oscillator trial energies the port also uses Numerov, starting in the decaying tail selected in the View box. The original oscillator uses confluent hypergeometric functions. Both implementations have analytic bound energies for the oscillator and Coulomb potential.

## Text and display

The original introduction and the six potential descriptions are reproduced from the Flex resource bundles in `src/locale/en_US`, `de_DE` and `ru_RU`. The finite well uses `description.properties`. The other five descriptions have filenames specific to the potential. The HTML uses shorter headings for the collapsible descriptions. It preserves the wording and links in the paragraphs, sets the equations in MathML, and uses the order of the original MXML description boxes. [English](locales/en.html) · [Deutsch](locales/de.html) · [Русский](locales/ru.html) · [MathML equations](locales/equations.html)

The Crisp dark and Crisp light palettes follow the original monitor and projector colors in `Sim.css`, respectively. The coarse energy control spans the potential’s energy range. The fine control covers one twentieth of that range, as specified by `DoubleSlider.fineRange` in `ControlsBox.mxml`. The numeric fields permit direct entry as well. Display gains are independent of wavefunction normalization. [Literate manuscript](OneDimSchroedinger.pdf)
