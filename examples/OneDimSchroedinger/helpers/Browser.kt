@file:OptIn(ExperimentalJsExport::class)
package examples.schroedinger

@JsExport
class SharedPotential {
    internal val experiment = Experiment()
    private val p get() = experiment.model.read().profile
    val kind get() = p.kind
    val radial get() = p.kind in potentialKinds
    val mass get() = p.mass
    val maximumMass get() = p.maximumMass()
    val width get() = p.width
    val radius get() = p.halfWidth()
    val diffuseness get() = p.diffuseness
    val wellKinds get() = finiteWells.toTypedArray()
    val bottom get() = p.bottom
    val height get() = if (p.kind in finiteWells) -p.bottom else p.height
    val maximumValue get() = p.maximumValue
    val spring get() = p.spring
    val offset get() = p.offset
    val quartic get() = p.quartic
    val oscillatorKinds get() = oscillators.toTypedArray()
    val charge get() = p.charge
    val depth get() = if (p.kind in finiteWells) -p.bottom else p.depth
    val equilibrium get() = p.equilibrium
    val repulsion get() = p.repulsion
    val attraction get() = p.attraction
    val inverseRange get() = p.inverseRange
    val screening get() = p.screening
    val left get() = p.knots.first().y
    val right get() = p.knots.last().y
    val interpolation get() = p.interpolation
    val xmin get() = p.bounds().xmin
    val xmax get() = p.bounds().xmax
    val ymin get() = p.bounds().ymin
    val ymax get() = p.bounds().ymax
    val levels get() = experiment.model.read().levels.map { it.energy }.toDoubleArray()
    val numbers get() = experiment.model.read().levels.map { it.number }.toIntArray()
    val knots get() = p.knots.flatMap { listOf(it.x * width, it.y) }.toDoubleArray()
    fun select(kind: String) = experiment.choose(kind)
    fun setNumber(field: String, value: Double) = experiment.change(p.withNumber(field, value))
    fun interpolate(mode: String) {
        experiment.change(p.withInterpolation(mode))
    }
    fun insert(x: Double, y: Double) = experiment.change(p.insertKnot(x, y))
    fun remove(index: Int) = experiment.change(p.removeKnot(index))
    fun valueAt(x: Double) = p.value(x)
    fun subscribe(listener: () -> Unit) = experiment.model.subscribe(listener)
}

@JsExport class Samples(val x: DoubleArray, val re: DoubleArray, val im: DoubleArray,
                        val incidentRe: DoubleArray, val incidentIm: DoubleArray,
                        val reflectedRe: DoubleArray, val reflectedIm: DoubleArray,
                        val energy: Double, val reflection: Double, val transmission: Double)

@JsExport
class PlotPort(val potential: SharedPotential) {
    private val observer = Observer(potential.experiment)
    private val v get() = observer.settings.read()
    val xmin get() = observer.window().xmin
    val xmax get() = observer.window().xmax
    val ymin get() = observer.window().ymin
    val ymax get() = observer.window().ymax
    val energy get() = observer.currentEnergy()
    val level get() = v.level
    val matchedLevel get() = observer.selected().number
    val lastBoundLevel get() = potential.experiment.model.read().mixerLevels.lastOrNull()?.number ?: 0
    val solutionNotes get() = observer.solutionNotes().toTypedArray()
    val fixedEnergyKind get() = observer.fixedEnergyKind()
    val presentation get() = v.mode
    val view get() = if (v.playing && v.realPart()) v.mode.replace("real", "time") else v.mode
    val animated get() = v.playing
    val femtosecondsPerUnit get() = femtosecondsPerTimeUnit
    val boundOnly get() = v.boundOnly
    val words get() = plotWords(v.language)
    val separate get() = v.separate
    val fromRight get() = v.fromRight
    val canSeparate get() = observer.selected().wave?.incident != null
    val selectedCurveLabel: String? get() {
        if (boundOnly) return null
        val state = observer.selected()
        val wave = state.wave ?: return null
        return when {
            state.number > 0 -> "${words.level} ${state.number}"
            wave.incident != null -> words.scattering
            else -> words.escaping(toRight = !directionRight)
        }
    }
    private val profile get() = potential.experiment.model.read().profile
    val directionKind: String get() {
        if (v.level > 0 || observer.selected().number > 0) return "bound"
        return if (profile.incidentLead(energy, v.fromRight) == 0) "boundary" else "incidence"
    }
    val directionRight get() = if (directionKind == "incidence") profile.incidentLead(energy, v.fromRight) < 0 else profile.trialFromRight(energy, v.fromRight)
    val canReverse get() = when (directionKind) {
        "incidence" -> profile.incidentLead(energy, false) != profile.incidentLead(energy, true)
        "boundary" -> !(profile.coulombLadder() && energy == 0.0)
        else -> false
    }
    val boundaryLabel get() = profile.trialBoundary(energy, directionRight)
    fun resize(width: Double, height: Double) {
        if (width.isFinite() && height.isFinite() && width > 0 && height > 0)
            observer.size.write(PlotSize(width, height))
    }
    fun selectPotential(kind: String) {
        if (kind != potential.kind) observer.selectPotential(kind)
    }
    fun setView(mode: String) {
        val parts = mode.trim().split(Regex("\\s+")).toSet()
        if (!setOf("real", "density", "time", "none").containsAll(parts)) return
        val display = buildList {
            if ("time" in parts || "real" in parts) add("real")
            if ("density" in parts) add("density")
        }.joinToString(" ").ifEmpty { "none" }
        observer.settings.write(v.copy(mode = display, playing = "time" in parts))
    }
    fun setPresentation(mode: String) {
        if (mode in setOf("real", "density", "real density", "none")) observer.settings.write(v.copy(mode = mode))
    }
    fun setPlaying(value: Boolean) = observer.settings.write(v.copy(playing = value))
    fun setBoundOnly(value: Boolean) = observer.settings.write(v.copy(boundOnly = value))
    fun setLanguage(value: String) = observer.settings.write(v.copy(language = plotWords(value).language))
    fun setLevel(n: Int) = observer.settings.write(v.copy(level = n.coerceAtLeast(0)))
    fun setEnergy(e: Double) { if (e.isFinite()) observer.pickEnergy(e, false) }
    fun setSeparate(value: Boolean) = observer.settings.write(v.copy(separate = value))
    fun setFromRight(value: Boolean) = observer.settings.write(v.copy(fromRight = value))
    fun move(id: String, x: Double, y: Double) { if (x.isFinite() && y.isFinite()) observer.moveHandle(id, x, y) }
    fun pick(y: Double) { if (!v.boundOnly && y.isFinite()) observer.pickEnergy(y, true) }
    fun navigate(u: Double, v: Double, du: Double, dv: Double, scale: Double) {
        if (u.isFinite() && v.isFinite() && du.isFinite() && dv.isFinite() && scale.isFinite() && scale > 0)
            observer.navigate(u, v, du, dv, scale)
    }
    val hasViewport get() = observer.camera.read()?.kind == potential.kind
    fun resetWindow() = observer.camera.write(null)
    fun timeAt(seconds: Double) = animationTime(seconds)
    fun frame(seconds: Double) = schroedingerWidget(observer, seconds)
    fun tikzAt(seconds: Double) = frame(seconds).toTikz()
    fun watch(listener: () -> Unit) = watchReads({ frame(0.0) }, listener)
    fun samples(): Samples {
        val state = observer.selected()
        val wave = state.wave
        val xs = potential.experiment.model.read().grid.x
        val window = observer.window()
        val band = wave?.inWindow(xs, window.xmin, window.xmax)
        fun part(values: Array<Z>?, real: Boolean): DoubleArray =
            values?.map { if (real) it.re else it.im }?.toDoubleArray() ?: doubleArrayOf()
        return Samples((band?.x ?: xs).toDoubleArray(),
            part(band?.total, true), part(band?.total, false),
            part(band?.incident, true), part(band?.incident, false),
            part(band?.reflected, true), part(band?.reflected, false), state.energy,
            wave?.reflection ?: Double.NaN, wave?.transmission ?: Double.NaN)
    }
}
