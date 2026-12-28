@file:OptIn(ExperimentalJsExport::class)
package examples.schroedinger

import kotlin.math.*

/** A single immutable Hamiltonian. Editing the shared potential replaces the port. */
@JsExport
class OrbitalPort(potential: SharedPotential, val dimensions: Int) {
    private val profile = potential.experiment.model.read().profile
    private val spectrum = OrbitalSpectrum(profile, dimensions)
    private var lastBeam: BeamChannels? = null
    val kind = profile.kind
    val enabled = potential.radial
    val threshold = profile.radialThreshold()
    val kinetic = profile.alpha()
    val length = profile.radialScale()
    val femtosecondsPerUnit = femtosecondsPerTimeUnit
    val infinite = spectrum.infinite
    val coulomb = profile.coulombLadder()

    init { require(dimensions == 2 || dimensions == 3) }

    fun angularCounts(): IntArray {
        if (!enabled) return intArrayOf()
        val limit = if (infinite) 12 else 48
        val counts = mutableListOf<Int>()
        for (ell in 0..<limit) {
            val n = spectrum.count(ell)
            if (n == 0) break
            counts.add(n)
        }
        return counts.toIntArray()
    }

    fun levels(ell: Int): DoubleArray {
        require(enabled && ell in 0..<48)
        return DoubleArray(spectrum.count(ell)) { spectrum.energy(ell, it) }
    }

    fun orbital(ell: Int, nodes: Int, twiceJ: Int, twiceM: Int, coherent: Boolean, mean: Double): OrbitalField {
        require(enabled && ell in 0..<48 && nodes in 0..<spectrum.count(ell))
        require(mean.isFinite())
        val spin = if (dimensions == 3) {
            require(twiceJ > 0 && abs(twiceJ - 2*ell) == 1)
            require(twiceM in -twiceJ..twiceJ && twiceM % 2 != 0)
            SpinHarmonic(ell, twiceJ, twiceM)
        } else null
        val series = if (coherent) spectrum.coherent(ell, mean) else spectrum.orbital(ell, nodes)
        return OrbitalField(dimensions, if (coherent) "coherent" else "bound", series.radius, series.energy,
            series.size, 1, profile, series = series, spin = spin)
    }

    fun oscillator(major: Double, minor: Double): OrbitalField {
        require(kind == "oscillator" && major.isFinite() && minor.isFinite())
        val state = OscillatorCloud(profile, dimensions, major, minor)
        return OrbitalField(dimensions, "oscillator", state.radius, state.energy, 1, 1, profile, oscillator = state)
    }

    fun scatter(family: String, energy: Double, spread: Double, impact: Double = 0.0, extension: Double = 1.0): OrbitalField {
        require(extension in 1.0..4.0)
        require(enabled && family in listOf("plane", "incoming", "travelling", "packet"))
        require(energy.isFinite() && energy in (threshold + 0.1)..(threshold + 40.0) && spread in 1.5..6.0)
        val channels = lastBeam?.takeIf {
            it.beam.family == family && it.beam.kinetic == energy - threshold && it.beam.spread == spread &&
                it.beam.reachFactor == extension
        } ?: BeamChannels(BeamSpectrum(profile, dimensions, family, energy - threshold, spread, extension))
        val beam = channels.beam
        require(impact.isFinite() && abs(impact) <= beam.reach * (1 + 1e-12))
        lastBeam = channels
        val cloud = ScatteringCloud(channels, impact)
        return OrbitalField(dimensions, family, beam.radius, beam.mean, cloud.width, cloud.height, profile, scattering = cloud)
    }
}

/** Real and imaginary amplitudes are interleaved for direct upload to a WebGL texture. */
@JsExport
class OrbitalField internal constructor(
    val dimensions: Int, val family: String, val radius: Double, val energy: Double,
    val width: Int, val height: Int, profile: Profile, private val series: OrbitalSeries? = null,
    private val spin: SpinHarmonic? = null, private val scattering: ScatteringCloud? = null,
    private val oscillator: OscillatorCloud? = null
) {
    val ell = series?.mode?.ell ?: 0
    val focus = series?.focus ?: scattering?.beam?.focus ?: radius
    val potentialRadius = if (scattering == null) 0.0 else profile.cloudRadius(radius)
    val potentialCloud by lazy {
        if (scattering == null) floatArrayOf() else profile.potentialCloud(dimensions, potentialRadius)
    }
    val quadratic = series?.quadratic ?: false
    val upper = spin?.upper ?: ell
    val lower = spin?.lower ?: 0
    val upProbability = spin?.up?.let { it * it } ?: 1.0
    val polar = spin?.polarTable() ?: floatArrayOf()
    val staticField = family == "bound" || scattering?.beam?.single == true
    val prepared get() = scattering?.channels?.waves?.size ?: 0
    val bands = scattering?.beam?.bands ?: 0
    val modes = scattering?.modes ?: 1
    val impact = scattering?.impact ?: 0.0
    val spread = scattering?.beam?.width ?: 0.0
    val launchDistance = scattering?.beam?.distance ?: 0.0
    private val diagram = series?.let { RadialDiagram(it, profile) }
    val diagramRadius get() = diagram?.extent ?: 0.0
    val low get() = diagram?.window?.ymin ?: 0.0
    val high get() = diagram?.window?.ymax ?: 0.0
    fun radialPicture(samples: FloatArray) = diagram?.picture(samples)

    fun prepareBand() = scattering?.channels?.prepare() ?: Unit
    fun samples(time: Double): FloatArray {
        require(prepared == bands && time.isFinite())
        return when {
            series != null -> series.amplitudes(time)
            scattering != null -> scattering.assemble(time)
            else -> floatArrayOf()
        }
    }

    fun surfaceDensity(samples: FloatArray, spin: Int, basis: Int, probability: Double = 0.9): Double {
        require(scattering == null && spin in 0..2 && basis in 0..3)
        return series?.surfaceDensity(samples, polar, spin, basis, probability)
            ?: requireNotNull(oscillator).surfaceDensity(probability)
    }

    fun packetLevels(separate: Boolean, probability: Double = 0.9) =
        requireNotNull(scattering).packetLevels(separate, probability)

    fun motion(time: Double) = oscillator?.motion(time) ?: doubleArrayOf()
}
