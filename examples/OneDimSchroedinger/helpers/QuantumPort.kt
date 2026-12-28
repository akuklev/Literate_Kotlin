@file:OptIn(ExperimentalJsExport::class)
package examples.schroedinger

import kotlin.math.*

@JsExport
fun waveAmplitudeScale(positionLimit: Double) = max(1.0, 1.08*sqrt(positionLimit))

@JsExport
class PotentialBoundary(val x: Double, val sign: Int)

@JsExport
class PlanckContour(val number: Int, val energy: Double, val eigenEnergy: Double,
                    val opacity: Double, val paths: Array<DoubleArray>)

@JsExport
class PotentialCurve(val x: DoubleArray, val energy: DoubleArray, val minimum: Double, val maximum: Double,
                     val hardWalls: DoubleArray = doubleArrayOf(), val diameterScale: Double = max(abs(minimum), abs(maximum)),
                     val boundaries: Array<PotentialBoundary> = hardWalls.map { PotentialBoundary(it, 1) }.toTypedArray())

@JsExport
class WaveComponents(val incidentRe: DoubleArray, val incidentIm: DoubleArray,
                     val reflectedRe: DoubleArray, val reflectedIm: DoubleArray)

@JsExport
class MomentumProfile internal constructor(amplitudes: ComplexSamples) {
    val re = amplitudes.re
    val im = amplitudes.im
    val density = amplitudes.density()
}

@JsExport
class QuantumScene(val kind: String, val x: DoubleArray, val y: DoubleArray, val z: DoubleArray,
                   val marginalX: DoubleArray = doubleArrayOf(), val marginalY: DoubleArray = doubleArrayOf(),
                   val colorLimit: Double = 0.0, val positionLimit: Double = 0.0, val momentumLimit: Double = 0.0,
                   val potentialCurve: PotentialCurve? = null, val signed: Boolean = false,
                   val positionRe: DoubleArray = doubleArrayOf(), val positionIm: DoubleArray = doubleArrayOf(),
                   val momentumRe: DoubleArray = doubleArrayOf(), val momentumIm: DoubleArray = doubleArrayOf(),
                   val components: WaveComponents? = null, val momentumProfile: MomentumProfile? = null)

fun surface(f: WignerField) = QuantumScene("surface", f.x, f.k, f.w, f.position, f.momentum,
    f.limits.color, f.limits.position, f.limits.momentum,
    signed = f.limits.signed || f.w.any { it < -1e-9 * f.limits.color })

fun heatmap(f: WignerField, phase: Double): QuantumScene {
    val x = f.positionWave.rotated(phase)
    val k = f.momentumWave.rotated(phase)
    return QuantumScene("heatmap", f.x, f.k, f.w, f.position, f.momentum,
        f.limits.color, f.limits.position, f.limits.momentum,
        positionRe = x.re, positionIm = x.im, momentumRe = k.re, momentumIm = k.im,
        momentumProfile = MomentumProfile(f.momentumProfile.rotated(phase)))
}

@JsExport
class MixerStrip(val id: Int, val level: Int, val energy: Double, val amplitude: Double,
                 val phase: Double, val available: Boolean, val boundLevel: Int,
                 val direction: Int, val incidentMomentum: Double?,
                 val parameters: Array<PresetControl> = emptyArray(), val drawn: Boolean = false)

@JsExport
class MixerSpectrum(val strips: Array<MixerStrip>, val energies: DoubleArray, val density: DoubleArray)

@JsExport
class SpectrumBand(val direction: Int, val density: DoubleArray, val phase: DoubleArray)

@JsExport
class PresetSpectrum(val levelEnergies: DoubleArray, val probabilities: DoubleArray,
                     val levelPhases: DoubleArray, val energies: DoubleArray, val bands: Array<SpectrumBand>)

@JsExport
class ComponentRow internal constructor(part: BasisTerm, wave: Signal, val peak: Double) {
    val level = part.level
    val direction = part.direction
    val low = part.low
    val high = part.high
    val amplitude = part.scale
    val phase = part.angle
    val re = part.shape.re
    val im = part.shape.im
    private val projection by lazy { part.projection(wave) }
    val integralRe get() = projection.re
    val integralIm get() = projection.im
}

internal class ComponentBasis(private val modes: List<StationaryMode>, initial: Signal,
                              private val sample: (Double) -> Signal) {
    val peaks = DoubleArray(modes.size)
    val limit: Double
    init {
        val total = DoubleArray(initial.x.size)
        modes.forEachIndexed { i, mode ->
            val shape = mode.envelope()
            peaks[i] = shape.max()
            for (j in total.indices) total[j] += mode.scale*shape[j]
        }
        limit = max(total.max(),initial.x.indices.maxOf { hypot(initial.re[it],initial.im[it]) })
    }
    fun frame(tau: Double, wave: Signal = sample(tau)) =
        ComponentStudy(this,wave,modes.map { it.atTime(tau) },tau)
}

@JsExport
class ComponentStudy internal constructor(private val basis: ComponentBasis, private val wave: Signal,
                                          private val parts: List<BasisTerm>, val tau: Double,
                                          private val turns: Set<Int> = emptySet()) {
    val time = tau*femtosecondsPerTimeUnit
    val limit = basis.limit
    val x = wave.x.copyOf()
    val re = wave.re.copyOf()
    val im = wave.im.copyOf()
    val rows = parts.mapIndexed { i, part -> ComponentRow(part,wave,basis.peaks[i]) }.toTypedArray()
    fun atTime(t: Double): ComponentStudy {
        require(t.isFinite())
        if (tau == t) return this
        val next = basis.frame(t)
        return if (turns.isEmpty()) next else next.reversed(turns.toIntArray())
    }
    fun reversed(indices: IntArray): ComponentStudy {
        val chosen = indices.filter { it in parts.indices }.toSet()
        if (chosen.isEmpty()) return this
        val changed = parts.mapIndexed { i,u -> if (i in chosen) u.copy(angle=u.angle+PI) else u }
        return ComponentStudy(basis,wave.reversePhases(parts,chosen),changed,tau,(turns-chosen)+(chosen-turns))
    }
}

@JsExport
class SpectrumSample(val x: DoubleArray, val re: DoubleArray, val im: DoubleArray,
                     val boundEnergies: DoubleArray, val probabilities: DoubleArray, val phases: DoubleArray)

@JsExport
class StrokeCurve internal constructor(private val curve: SpectrumSpline) {
    val energy = curve.e
    val value = curve.v
    val left = curve.left
    val right = curve.right
    fun samples(x: DoubleArray) = DoubleArray(x.size) { curve.at(x[it]) }
}

@JsExport
fun strokeFit(e: DoubleArray, values: DoubleArray, angular: Boolean, tolerance: Double) =
    StrokeCurve(fitSpectrumStroke(e,values,angular,tolerance))

@JsExport
fun strokeCurve(e: DoubleArray, values: DoubleArray, left: DoubleArray, right: DoubleArray, angular: Boolean) =
    StrokeCurve(SpectrumSpline(e,values,left,right,angular))

@JsExport
class SpectrumDraft internal constructor(internal val owner: QuantumPort, private val bank: ScatteringBasis,
                                         private val seed: EnergySpectrum,
                                          private val other: SpectrumSum, private val coefficient: Z,
                                          val id: Int, internal val version: Int) {
    internal val model get() = bank.h
    var paths = ""
    // Each strip owns its sampling grid and its handles. Only the synthesis
    // uses the wider common grid if another strip adds higher energies.
    private val grid = checkNotNull(seed.cells)
    val energies = grid.energies.copyOf()
    val widths = grid.widths.copyOf()
    val upper = grid.upper
    val bands = seed.channels.map { SpectrumBand(it.direction,it.density.copyOf(),it.phase.copyOf()) }.toTypedArray()
    val thresholds = bands.map { grid.thresholds.getValue(it.direction) }.toDoubleArray()
    val shifts = DoubleArray(bands.size) { i -> bank.cells.thresholds.getValue(bands[i].direction)-thresholds[i] }
    val continuum = seed.density.indices.sumOf { seed.density[it]*widths[it] }

    internal fun accepted(): EnergySpectrum? {
        val channels = bands.mapIndexed { j,band ->
            if (band.density.size != energies.size || band.phase.size != energies.size) return null
            for (i in energies.indices) {
                val value = band.density[i]
                if (!value.isFinite() || value < 0.0 || !band.phase[i].isFinite()) return null
                if (grid.energies[i] <= thresholds[j] && value > 0) return null
            }
            SpectralChannel(band.direction,band.density.copyOf(),band.phase.copyOf())
        }
        return seed.repaint(channels)
    }

    fun preview(): SpectrumSample? {
        val ink = accepted() ?: return null
        // A muted strip should still be editable in an otherwise silent mix.
        val gain = if (coefficient.norm2()==0.0 && other.norm2()==0.0) Z(1.0,0.0) else coefficient
        val sum = other.withDrawing(ink,gain) ?: return null
        val wave = bank.preview(sum)
        return SpectrumSample(wave.x,wave.re,wave.im,sum.lines.map { it.energy }.toDoubleArray(),
            sum.lines.map { it.amplitude*it.amplitude }.toDoubleArray(),sum.lines.map { it.phase }.toDoubleArray())
    }
}

@JsExport
class PresetControl(val name: String, val value: Double, val minimum: Double, val maximum: Double)

private class WaveWindow {
    val samples = PositionSamples()
    var source: DoubleArray? = null
    var frame: QuantumScene? = null
    var time = Double.NaN
    var packet: Wavepacket? = null
    var interval: SampleInterval? = null
}

private class WignerWindow {
    var field: WignerField? = null
    var frame: QuantumScene? = null
    var extended: WignerTransform? = null
    var interval: SampleInterval? = null
    var packet: Wavepacket? = null
    var packetInterval: SampleInterval? = null

    fun clearFrame() {
        field = null
        frame = null
        extended = null
        interval = null
    }
}

private fun DoubleArray.sameGrid(other: DoubleArray) =
    size == other.size && first() == other.first() && last() == other.last()

@JsExport
class QuantumPort(val potential: SharedPotential) {
    val femtosecondsPerUnit get() = femtosecondsPerTimeUnit
    private val observer = Observer(potential.experiment)
    private var lastModel: Hamiltonian? = null
    private var settings: Settings? = null
    private var stationary: Signal? = null
    private var oscillator: Coherent? = null
    private var spectral: SpectralState? = null
    private var packet: Wavepacket? = null
    private var density = WaveWindow()
    private var complexWave = WaveWindow()
    private var measured: MixerSpectrum? = null
    private var initialSpectrum: EnergySpectrum? = null
    private var plottedSpectrum: PresetSpectrum? = null
    private var coherentEnergy: Double? = null
    private var packetLaunch: PacketLaunch? = null
    private var presetDirty = false
    var presetControls = emptyArray<PresetControl>()
        private set
    private val strokePaths = mutableMapOf<Int,String>()
    private val recipes = mutableMapOf<String, MutableList<MixStrip>>()
    private var basis: StationaryBasis? = null
    private var nextId = 1
    private var configuredMixVersion = -1
    var mixVersion = 0
        private set
    private val model get() = potential.experiment.model.read()
    private var contourModel: Hamiltonian? = null
    private var contourWindow: Bounds? = null
    private var contours = emptyArray<PlanckContour>()
    val partialCellOnly get() = model.levels.isNotEmpty() && model.planckCells.isEmpty()
    val hasBoundStates get() = model.mixerLevels.isNotEmpty()

    fun planckContours(xmin: Double, xmax: Double, kmin: Double, kmax: Double): Array<PlanckContour> {
        val h = model
        val window = Bounds(xmin, xmax, kmin, kmax)
        if (contourModel !== h || contourWindow != window) {
            contours = h.planckCells.mapNotNull { h.planckContour(it, window) }.toTypedArray()
            contourWindow = window
            contourModel = h
        }
        return contours
    }
    val acceptsPackets get() = with(model.profile) {
        incidentPotential(1).isFinite() || incidentPotential(-1).isFinite()
    }
    val mixLevelNumbers get() = model.mixerLevels.map { it.number }.toIntArray()
    val mixLevelEnergies get() = model.mixerLevels.map { it.energy }.toDoubleArray()
    private val recipe get() = recipes.getOrPut(model.profile.kind) { mutableListOf() }
    private var sampleTime = Double.NaN
    private var signal: Signal? = null
    private var wigner: WignerField? = null
    private var gaussian: GaussianWigner? = null
    private var transform: WignerTransform? = null
    private var heat = WignerWindow()
    private var topography = WignerWindow()
    private var homeLimits: AnimationLimits? = null
    private var scaleInterval: SampleInterval? = null
    private var outsideLimits: AnimationLimits? = null
    private var potentialCurve: PotentialCurve? = null
    private val scenes = mutableMapOf<String, QuantumScene>()
    var state = ""
        private set
    var family = ""
        private set
    var status = ""
        private set
    var energy = 0.0
        private set
    var duration = 0.0
        private set
    var windowed = false
        private set
    var probability = 1.0
        private set
    val energyMin get() = observer.window().ymin
    val energyMax get() = observer.window().ymax
    val lowestEnergy get() = potential.experiment.model.read().lowestEnergy
    private var packetDirection = 0
    val canSeparate get() = stationary?.incident != null || packetDirection != 0
    var separate = false
        set(value) {
            if (field == value) return
            field = value
            scenes.remove("scatter3d")
            complexWave.frame = null
        }

    fun configure(request: String, e: Double, level: Int, fromRight: Boolean) {
        val h = potential.experiment.model.read()
        val v = Settings(energy = if (e.isFinite()) e else h.profile.initialEnergy(),
                         level = max(0,level), fromRight = fromRight)
        val sameInput = request == "custom" || v == settings
        if (lastModel !== h || v != settings) {
            coherentEnergy = null
            packetLaunch = null
        }
        if (!presetDirty && lastModel === h && sameInput && request == previousRequest &&
            (request != "custom" || configuredMixVersion == mixVersion)) {
            settings = v
            return
        }
        if (request == "custom") {
            val available = h.mixerLevels.mapTo(mutableSetOf()) { it.number }
            if (recipe.removeAll { if (it.level > 0) it.level !in available else !acceptsPackets }) {
                strokePaths.keys.retainAll(recipes.values.flatten().map { it.id }.toSet())
                mixVersion++
            }
        }
        configuredMixVersion = mixVersion
        presetDirty = false
        presetControls = emptyArray()
        measured = null
        initialSpectrum = null
        plottedSpectrum = null
        previousRequest = request
        potentialCurve = null
        lastModel = h
        settings = v
        observer.settings.write(v)
        val pinned = observer.pinnedLevel()
        energy = pinned?.energy ?: v.energy
        val direction = h.profile.packetLead(fromRight, energy)
        state = if (request == "auto") (if (direction == 0) "coherent" else "packet") else request
        if (state == "coherent") {
            val lo = h.lowestEnergy
            val hi = maxOf(observer.window().ymax,energy,coherentEnergy ?: energy)
            if (lo.isFinite() && hi > lo) {
                energy = coherentEnergy?.coerceIn(lo,hi) ?: energy
                presetControls = arrayOf(PresetControl("energy",energy,lo,hi))
            }
        }
        family = state
        sampleTime = Double.NaN
        homeLimits = null
        outsideLimits = null
        scaleInterval = null
        stationary = null
        oscillator = null
        spectral = null
        packet = null
        packetDirection = 0
        density = WaveWindow()
        complexWave = WaveWindow()
        heat = WignerWindow()
        topography = WignerWindow()
        signal = null
        clearWigner()
        scenes.clear()
        windowed = false
        probability = 1.0
        duration = 0.0
        status = ""
        if (state != "custom" && v.level > 0 && pinned == null) { status = "missing"; return }
        when (state) {
            "custom" -> {
                val engine = basis?.takeIf { it.h === h } ?: StationaryBasis(h).also { basis = it }
                // Cache launches for the current recipe, including muted strips shown in the editor.
                engine.packets.keys.retainAll(recipe.filter { it.launch != null }.map { it.copy(id=0, amplitude=1.0, phase=0.0) }.toSet())
                engine.samples.keys.retainAll(recipe.map { it.level }.toSet())
                val mix = engine.mix(recipe)
                status = mix.status
                spectral = mix.state
                packet = mix.packet
                val active = recipe.filter { it.amplitude > 0.0 }
                if (active.all { it.launch != null })
                    packetDirection = active.map { strip ->
                        sign(strip.launch!!.momentum).toInt().takeIf { it != 0 } ?: strip.direction
                    }.distinct().singleOrNull() ?: 0
                mix.packet?.sourceModel = h
                duration = mix.state?.interval ?: min(mix.packet?.duration ?: 0.0,15.0)
                energy = mix.mean
            }
            "selected" -> {
                val selection = observer.selected()
                windowed = selection.number == 0
                stationary = h.uniformState(selection)
                if (stationary == null) status = "resolution"
                if (!windowed && h.profile.shortRange()) stationary?.let { wave ->
                    probability = wave.re.indices.sumOf { wave.re[it]*wave.re[it] + wave.im[it]*wave.im[it] } *
                        (wave.x[1]-wave.x[0])
                }
                duration = if (abs(energy) > 1e-10) 2*PI/abs(energy) else 0.0
            }
            "coherent" -> if (h.profile.kind == "oscillator") {
                val c = Coherent(h.profile, energy)
                if (energy + 1e-9 < c.spacing/2) { status = "belowGround"; return }
                oscillator = c
                duration = 2*c.period
            } else {
                val choice = h.coherentSpectrum(energy, fromRight)
                status = choice.status
                spectral = choice.state
                choice.state?.let { family = it.family; duration = it.interval }
            }
            "packet" -> {
                val seed = defaultPacket(energy,fromRight) ?: run { status = "openLead"; return }
                if (seed.duration <= 0 || !seed.duration.isFinite()) { status = "resolution"; return }
                val w = Wavepacket(h.profile,seed.energy,seed.direction,launch=packetLaunch).apply { prepare() }
                presetControls = packetControls(seed,PacketLaunch(w.centre,w.carrier,w.sigma))
                if (w.duration <= 0 || !w.duration.isFinite()) { status = "resolution"; return }
                energy = w.meanEnergy
                packet = w
                packetDirection = sign(w.carrier).toInt().takeIf { it != 0 } ?: w.direction
                w.sourceModel = h
                duration = min(w.duration, 15.0)
            }
        }
    }

    private var previousRequest = ""

    fun setPresetParameter(name: String, value: Double): Boolean {
        val control = presetControls.find { it.name == name } ?: return false
        if (!value.isFinite()) return false
        val v = if (name == "energy") max(value,control.minimum) else value.coerceIn(control.minimum,control.maximum)
        if (control.value == v) return false
        if (name == "energy") coherentEnergy = v
        else {
            val w = packet ?: return false
            val launch = packetLaunch ?: PacketLaunch(w.centre,w.carrier,w.sigma)
            packetLaunch = adjustedLaunch(launch,name,v)
        }
        presetDirty = true
        return true
    }

    private fun defaultPacket(at: Double, fromRight: Boolean): Wavepacket? {
        val p = model.profile
        val preferred = if (fromRight) -1 else 1
        val threshold = p.incidentPotential(preferred).takeIf { it.isFinite() } ?: p.incidentPotential(-preferred)
        if (!threshold.isFinite()) return null
        val e = if (p.packetLead(fromRight,at) == 0) threshold+2.0 else at
        return packetSeed(e,p.packetLead(fromRight,e))
    }

    private var seedModel: Hamiltonian? = null
    private val seeds = mutableMapOf<Pair<Double,Int>, Wavepacket>()
    private fun packetSeed(e: Double, direction: Int): Wavepacket {
        if (seedModel !== model) { seeds.clear(); seedModel = model }
        // Only recipe seeds and the current preset need to survive a change of energy.
        val lead = model.profile.incidentPotential(direction)
        val seedEnergy = if (e > lead) e else lead+2.0
        val key = e to direction
        if (key !in seeds) {
            seeds.keys.retainAll(recipe.filter { it.launch != null }.map { it.energy to it.direction }.toSet())
            seeds[key] = Wavepacket(model.profile,seedEnergy,direction).apply { prepare() }
        }
        return seeds.getValue(key)
    }

    private fun packetControls(seed: Wavepacket, launch: PacketLaunch): Array<PresetControl> {
        val left = if (seed.halfLine || seed.p.kind == "morse") seed.homeLeft else -10*seed.sigma
        val right = seed.edge + 10*seed.sigma
        val k = max(2*abs(seed.carrier),2/seed.sigma)
        val narrow = seed.sigma/2.5
        val wide = seed.sigma*2.5
        return arrayOf(PresetControl("position",launch.position,min(left,launch.position),max(right,launch.position)),
            PresetControl("momentum",launch.momentum,min(-k,launch.momentum),max(k,launch.momentum)),
            PresetControl("positionSpread",launch.sigma,min(narrow,launch.sigma),max(wide,launch.sigma)),
            PresetControl("momentumSpread",0.5/launch.sigma,0.5/max(wide,launch.sigma),0.5/min(narrow,launch.sigma)))
    }

    private fun adjustedLaunch(launch: PacketLaunch,name: String,value: Double) = when (name) {
        "position" -> launch.copy(position=value)
        "momentum" -> launch.copy(momentum=value)
        "positionSpread" -> launch.copy(sigma=value)
        else -> launch.copy(sigma=0.5/value)
    }

    fun addChannel(level: Int): Boolean {
        if (level <= 0 || recipe.any { it.level == level }) return false
        val bound = model.mixerLevels.find { it.number == level } ?: return false
        recipe.add(MixStrip(nextId++,level,bound.energy))
        mixVersion++
        return true
    }

    fun resolveComponents(tau: Double): ComponentStudy? {
        if (status.isNotEmpty() || windowed || !tau.isFinite() || lastModel !== model) return null
        val measure = initialMeasure()
        // Freeze the choice of Hamiltonian and mixture for this study.
        val fixedEnergy = energy
        val sample: (Double) -> Signal = oscillator?.let { it::signal } ?: spectral?.let { it::signal }
            ?: packet?.let { it::signal } ?: stationary?.let { s ->
                { t: Double -> s.weighted(energyPhase(fixedEnergy,t)) }
            } ?: return null
        val wave = sample(tau)
        val widths = measure.cells?.widths ?: spectral?.binWidths ?: doubleArrayOf()
        if (widths.size < measure.energies.size) return null
        val chosen = if (state=="custom") recipe.filter { it.level>0 && it.amplitude>0 }.map { it.level }.toSet() else emptySet()
        val modes = model.resolve(wave,measure,widths,chosen)
        return if (modes.isEmpty()) null else ComponentBasis(modes,wave,sample).frame(tau,wave)
    }

    // A draft is private to this observer and revision. Editing a preset adds a
    // copy to the custom recipe. Editing a strip retains its outer amplitude and phase.
    fun startSpectrum(id: Int, maximum: Double): SpectrumDraft? {
        if (id < -1 || !acceptsPackets || !maximum.isFinite() || lastModel !== model) return null
        val h = model
        val engine = basis?.takeIf { it.h === h } ?: StationaryBasis(h).also { basis = it }
        val strip = if (id > 0) recipe.find { it.id == id && it.level == 0 } ?: return null else null
        val input = when {
            id == -1 -> packet?.energyMeasure ?: return null
            id == 0 -> null
            strip != null -> engine.source(strip) ?: return null
            else -> return null
        }
        val floors = listOf(1,-1).map { h.profile.incidentPotential(it) }.filter { it.isFinite() }
        val rest = recipe.filter { it.id != id && it.amplitude > 0 && (it.level == 0 || it.level in mixLevelNumbers) }
        val extra = rest.mapNotNull { engine.source(it)?.upperIn(h.profile) }.maxOrNull() ?: Double.NEGATIVE_INFINITY
        val peak = input?.upperIn(h.profile) ?: maxOf(floors.max()+8.0,maximum)
        val upper = maxOf(peak, extra, floors.max()+0.5)
        val bank = engine.scattering(upper) ?: return null
        val selected = if (settings?.fromRight == true) -1 else 1
        val original = input ?: bank.cells.envelope(selected)
        // Preserve the drawing, including phases at zero density. Moving
        // the asymptote translates its energy axis at fixed kinetic energy.
        val reuse = strip?.drawing != null
        val profile = if (reuse) original else {
            val sum = SpectrumSum(bank.cells,bank.levels)
            sum.add(original,Z(1.0,0.0))
            sum.normalized() ?: return null
        }
        val other = engine.collect(rest,bank)
        return SpectrumDraft(this,bank,profile,other,strip?.coefficient() ?: Z(1.0,0.0),id,mixVersion).also {
            if (reuse) it.paths = strokePaths[id].orEmpty()
        }
    }

    fun applySpectrum(draft: SpectrumDraft): Boolean {
        if (draft.owner !== this || draft.model !== model || draft.version != mixVersion) return false
        val ink = draft.accepted() ?: return false
        val id = if (draft.id > 0) draft.id else nextId
        if (draft.id > 0) {
            val index = recipe.indexOfFirst { it.id == draft.id }
            if (index < 0) return false
            recipe[index] = recipe[index].copy(energy=ink.mean(),drawing=ink,launch=null,direction=0)
        } else recipe.add(MixStrip(nextId++,0,ink.mean(),drawing=ink))
        if (draft.paths.isNotEmpty()) strokePaths[id] = draft.paths else strokePaths.remove(id)
        mixVersion++
        return true
    }

    fun addPacket(): Boolean {
        val v = settings ?: Settings()
        val at = model.mixerLevels.find { it.number == v.level }?.energy ?: v.energy
        val seed = defaultPacket(at,v.fromRight) ?: return false
        if (!(seed.duration > 0) || !seed.duration.isFinite()) return false
        val launch = PacketLaunch(seed.centre,seed.carrier,seed.sigma)
        recipe.add(MixStrip(nextId++,0,seed.energy,direction=seed.direction,launch=launch))
        mixVersion++
        return true
    }

    fun setPacketParameter(id: Int,name: String,value: Double): Boolean {
        val index = recipe.indexOfFirst { it.id == id }
        val row = recipe.getOrNull(index) ?: return false
        val launch = row.launch ?: return false
        if (!value.isFinite()) return false
        val param = packetControls(packetSeed(row.energy,row.direction),launch).find { it.name == name } ?: return false
        val next = adjustedLaunch(launch,name,value.coerceIn(param.minimum,param.maximum))
        if (launch == next) return false
        recipe[index] = row.copy(launch=next)
        mixVersion++
        return true
    }

    fun setCoefficient(id: Int, amplitude: Double, phase: Double): Boolean {
        val i = recipe.indexOfFirst { it.id == id }
        if (i < 0 || !amplitude.isFinite() || !phase.isFinite()) return false
        val row = recipe[i].copy(amplitude = amplitude.coerceIn(0.0,1.0), phase = ((phase % 360)+360) % 360)
        if (row != recipe[i]) { recipe[i] = row; mixVersion++ }
        return true
    }

    fun removeChannel(id: Int): Boolean {
        if (!recipe.removeAll { it.id == id }) return false
        strokePaths.remove(id)
        mixVersion++
        return true
    }

    private fun mixerStrip(id: Int, level: Int, energy: Double, amplitude: Double, phase: Double = 0.0,
                           boundLevel: Int = level, available: Boolean = true): MixerStrip {
        val profile = model.profile
        val right = settings?.fromRight ?: false
        val incident = if (boundLevel == 0) profile.incidentLead(energy, right) else 0
        val direction = when {
            boundLevel > 0 -> 0
            incident != 0 -> incident
            profile.trialFromRight(energy, right) -> -1
            else -> 1
        }
        // Signed incident momentum in ħ/Å, measured relative to the potential in its own lead.
        val momentum = if (incident == 0) null
            else incident * sqrt((energy - profile.incidentPotential(incident)) / profile.alpha())
        return MixerStrip(id, level, energy, amplitude, phase, available, boundLevel, direction, momentum)
    }

    fun mixerSpectrum(): MixerSpectrum {
        measured?.let { return it }
        if (state == "custom") {
            val levels = model.mixerLevels.associateBy { it.number }
            val rows = recipe.map { row ->
                val packetLaunch = row.launch
                val drawing = row.drawing
                if (drawing != null) {
                    // Report the energy of this strip alone in the current
                    // potential, including shifted leads and bound levels.
                    val profile = model.profile
                    val sum = SpectrumSum(profile.energyCells(drawing.upperIn(profile)),levels)
                    sum.add(drawing,Z(1.0,0.0))
                    val mean = sum.normalized()?.mean() ?: row.energy
                    MixerStrip(row.id,0,mean,row.amplitude,row.phase,true,0,0,null,drawn=true)
                } else if (packetLaunch == null) mixerStrip(row.id,row.level,levels.getValue(row.level).energy,row.amplitude,row.phase)
                else {
                    val w = requireNotNull(basis).packet(row)
                    MixerStrip(row.id,0,w.meanEnergy,row.amplitude,row.phase,true,0,
                        if (w.carrier < 0) -1 else 1,w.carrier,packetControls(packetSeed(row.energy,row.direction),packetLaunch))
                }
            }.sortedWith(compareBy<MixerStrip> { it.energy }.thenBy { it.id }).toTypedArray()
            return MixerSpectrum(rows,doubleArrayOf(),doubleArrayOf()).also { measured = it }
        }
        val display = initialMeasure()
        val rows = if (packet == null) display.lines.map {
            mixerStrip(it.level,it.level,it.energy,it.amplitude,it.phase*180/PI)
        } else emptyList()
        return MixerSpectrum(rows.toTypedArray(),display.energies,display.density).also { measured = it }
    }

    private fun initialMeasure(): EnergySpectrum = initialSpectrum ?: when {
        status.isNotEmpty() -> EnergySpectrum()
        oscillator != null -> oscillator!!.spectrum()
        spectral != null -> spectral!!.spectrum
        packet != null -> packet!!.energyMeasure
        stationary != null -> EnergySpectrum(listOf(SpectralLine(observer.selected().number,energy,1.0)))
        else -> EnergySpectrum()
    }.also { initialSpectrum = it }

    fun presetSpectrum(): PresetSpectrum {
        plottedSpectrum?.let { return it }
        val display = initialMeasure()
        val ladder = display.ladder
        val count = if (ladder == null) display.lines.size else ladder.last-ladder.first+1
        val es = DoubleArray(count)
        val weights = DoubleArray(count)
        val phases = DoubleArray(count)
        for (i in 0..<count) {
            val line = if (ladder == null) display.lines[i] else ladder.line(i+ladder.first)
            es[i] = line.energy
            weights[i] = line.amplitude*line.amplitude
            phases[i] = line.phase
        }
        val bands = display.channels.map { SpectrumBand(it.direction,it.density,it.phase) }.toTypedArray()
        return PresetSpectrum(es,weights,phases,display.energies,bands).also { plottedSpectrum = it }
    }

    fun frameTime(tau: Double) = if (tau.isFinite()) tau else 0.0

    private fun sample(t: Double): Signal? {
        signal?.let { return it }
        val value = oscillator?.signal(t) ?: spectral?.signal(t) ?: packet?.signal(t) ?: stationary?.let { s ->
            val c = cos(energy*t)
            val v = sin(energy*t)
            Signal(s.x, DoubleArray(s.x.size) { c*s.re[it] + v*s.im[it] },
                        DoubleArray(s.x.size) { c*s.im[it] - v*s.re[it] })
        }
        signal = value
        if (spectral != null && value != null)
            probability = value.re.indices.sumOf { value.re[it]*value.re[it] + value.im[it]*value.im[it] } *
                (value.x[1]-value.x[0])
        return value
    }

    private fun clearWigner() {
        wigner = null
        gaussian = null
        transform = null
        heat.clearFrame()
        topography.clearFrame()
    }

    private fun limits(): AnimationLimits = homeLimits ?: (oscillator?.limits()
        ?: packet?.animationLimits(duration)
        ?: spectral?.let { componentLimits(it.scaleComponents(), true, it.spectrum.cells?.let { 1.0 }) }
        ?: componentLimits(listOf(requireNotNull(stationary)), false)).also { homeLimits = it }

    private fun limitsOn(next: SampleInterval, base: AnimationLimits): AnimationLimits {
        if (next == scaleInterval) return requireNotNull(outsideLimits)
        val extended = heat.packet?.animationLimits(duration)
            ?: spectral?.let { componentLimits(it.scaleComponents().map { part -> part.onInterval(next) }, true, it.spectrum.cells?.let { 1.0 }) }
            ?: componentLimits(listOf(requireNotNull(stationary).onInterval(next)), false)
        val result = base.copy(position = max(base.position, extended.position),
            momentum = if (windowed) max(base.momentum, extended.momentum) else base.momentum,
            color = max(base.color, extended.color))
        scaleInterval = next
        outsideLimits = result
        return result
    }

    private fun phase(t: Double) = if (stationary == null) 0.0 else -energy*t

    fun realTrace(tau: Double, positions: DoubleArray? = null): DoubleArray? =
        wigner?.let { stationary?.realTrace(positions ?: it.x,energy*tau) }

    fun heatmapWindow(camera: PhaseViewport, tau: Double): QuantumScene? {
        val home = scene("heatmap", tau) ?: return null
        if (camera.xmin >= home.x.first() && camera.xmax <= home.x.last() &&
            camera.ymin >= home.y.first() && camera.ymax <= home.y.last() &&
            2 * (camera.ymax-camera.ymin) >= home.y.last()-home.y.first()) return home
        return wignerWindow(home,heat,camera.xmin,camera.xmax,camera.ymin,camera.ymax)
    }

    fun surfaceWindow(xmin: Double, xmax: Double, kmin: Double, kmax: Double, tau: Double): QuantumScene? {
        val home = scene("surface",tau) ?: return null
        if (xmin == home.x.first() && xmax == home.x.last() && kmin == home.y.first() && kmax == home.y.last()) return home
        return wignerWindow(home,topography,xmin,xmax,kmin,kmax)
    }

    private fun wignerWindow(home: QuantumScene, view: WignerWindow, xmin: Double, xmax: Double,
                             kmin: Double, kmax: Double): QuantumScene {
        val isSurface = home.kind == "surface"
        val xs = visibleCoordinates(home.x,xmin,xmax,maxIntervals=if (isSurface) 512 else home.x.lastIndex)
        val ks = visibleCoordinates(home.y,kmin,kmax,maxIntervals=if (isSurface) 512 else home.y.lastIndex)
        view.field?.let { previous ->
            if (previous.x.sameGrid(xs) && previous.k.sameGrid(ks))
                return view.frame ?: wignerPicture(previous,isSurface,phase(sampleTime)).also { view.frame = it }
        }
        val field = gaussian?.field(xs, ks) ?: run {
            val base = requireNotNull(transform)
            val s = base.signal
            val launch = packet
            val inside = xs.first() >= s.x.first() && xs.last() <= s.x.last()
            val sampler = if (inside || (launch == null && s.exterior == null)) base
            else {
                val next = s.observationInterval(xs.first(), xs.last())
                if (next != view.interval) {
                    val wave = if (launch == null) s.onInterval(next) else {
                        if (next != view.packetInterval) {
                            view.packet = launch.observation(next)
                            view.packetInterval = next
                        }
                        requireNotNull(view.packet).signal(sampleTime)
                    }
                    view.extended = WignerTransform(wave, base.evolving)
                    view.interval = next
                }
                requireNotNull(view.extended)
            }
            val scale = if (isSurface || sampler === base) limits() else limitsOn(requireNotNull(view.interval), limits())
            sampler.field(xs, ks, scale, if (windowed) sampler else base)
        }
        view.field = field
        return wignerPicture(field,isSurface,phase(sampleTime)).also { view.frame = it }
    }

    fun potentialWindow(xmin: Double, xmax: Double) = model.profile.potentialCurve(xmin, xmax)

    private fun packetWave(view: WaveWindow, packet: Wavepacket, home: Signal, lo: Double, hi: Double): Signal {
        if (lo >= home.x.first() && hi <= home.x.last()) return home
        if ((packet.halfLine || packet.p.kind == "morse") && hi <= packet.homeLeft) return home
        val needed = home.observationInterval(lo,hi)
        val saved = view.interval
        if (saved == null || needed.first < saved.first || needed.last > saved.last) {
            view.packet = packet.observation(needed)
            view.interval = needed
        }
        return requireNotNull(view.packet).signal(sampleTime)
    }

    fun densityWindow(camera: PhaseViewport, tau: Double, withMargins: Boolean = false): QuantumScene? {
        val home = scene("phaseDensity",tau) ?: return null
        val first = home.x.first()
        val last = home.x.last()
        val potential = requireNotNull(home.potentialCurve)
        camera.domain(first,last,potential.minimum,potential.maximum,true)
        val outer = camera.drawingBounds(withMargins)
        return waveWindow(home,density,camera.xmin,camera.xmax,camera.xmin-outer.xmin,outer.xmax-camera.xmax)
    }

    fun complexWindow(xmin: Double, xmax: Double, tau: Double, margin: Double = 0.0): QuantumScene? {
        val home = scene("scatter3d",tau) ?: return null
        return waveWindow(home,complexWave,xmin,xmax,margin,margin)
    }

    private fun waveScene(kind: String, x: DoubleArray, total: ComplexSamples, wave: Signal,
                          limit: Double, curve: PotentialCurve): QuantumScene {
        val channels = if (kind == "scatter3d" && separate && canSeparate) {
            val stationaryIncident = stationary?.incident
            val incident = if (stationaryIncident != null)
                complexSamples(x.size) { stationaryIncident(x[it]) }.rotated(phase(sampleTime))
            else {
                val forward = wave.directionalPart(packetDirection)
                if (x === wave.x) ComplexSamples(forward.re,forward.im)
                else complexSamples(x.size) { forward.valueAt(x[it]) }
            }
            WaveComponents(incident.re,incident.im,DoubleArray(x.size) { total.re[it]-incident.re[it] },
                DoubleArray(x.size) { total.im[it]-incident.im[it] })
        } else null
        return QuantumScene(kind,x,total.re,total.im,positionLimit=limit,potentialCurve=curve,components=channels)
    }

    private fun waveWindow(home: QuantumScene, view: WaveWindow, xmin: Double, xmax: Double,
                           leftMargin: Double, rightMargin: Double): QuantumScene {
        if (xmin == home.x.first() && xmax == home.x.last() && leftMargin == 0.0 && rightMargin == 0.0) return home
        val lattice = visibleCoordinates(home.x,xmin,xmax,coarsen=false,leftMargin=leftMargin,rightMargin=rightMargin)
        // Keep the Dirichlet endpoints even when a zoomed lattice straddles them.
        val walls = requireNotNull(home.potentialCurve).boundaries.map { it.x }
            .filter { wall -> wall > lattice.first() && wall < lattice.last() && lattice.none { it == wall } }
        val xs = if (walls.isEmpty() || (leftMargin == 0.0 && rightMargin == 0.0)) lattice
                 else (lattice + walls.toDoubleArray()).apply { sort() }
        val previous = view.frame
        val sameGrid = previous != null && previous.x.sameGrid(xs)
        if (sameGrid && sampleTime == view.time) return requireNotNull(previous)
        val base = stationary ?: requireNotNull(signal)
        val wave = packet?.let { packetWave(view,it,base,xs.first(),xs.last()) } ?: base
        if (view.source !== wave.re || (stationary == null && view.time != sampleTime)) {
            view.samples.values.clear()
            view.source = wave.re
        }
        val samples = view.samples.read(xs,wave).rotated(phase(sampleTime))
        val curve = if (sameGrid) requireNotNull(previous).potentialCurve else {
            val visible = potentialWindow(xs.first(),xs.last())
            val scale = requireNotNull(home.potentialCurve)
            PotentialCurve(visible.x,visible.energy,scale.minimum,scale.maximum,
                visible.hardWalls,scale.diameterScale,visible.boundaries)
        }
        view.time = sampleTime
        return waveScene(home.kind,xs,samples,wave,home.positionLimit,requireNotNull(curve)).also { view.frame = it }
    }

    fun scene(presentation: String, tau: Double): QuantumScene? {
        if (status.isNotEmpty()) return null
        val t = frameTime(tau)
        if (t != sampleTime) {
            sampleTime = t
            signal = null
            scenes.remove("phaseDensity")
            scenes.remove("scatter3d")
            scenes.remove("heatmap")
            heat.frame = null
            if (stationary == null) { clearWigner(); scenes.clear() }
        }
        scenes[presentation]?.let { return it }
        val picture = when (presentation) {
            "surface", "heatmap" -> {
                val field = wigner ?: oscillator?.let { GaussianWigner(it,t).also { transform -> gaussian = transform }.home() }
                    ?: (stationary ?: sample(t))?.let { s ->
                    WignerTransform(s, stationary == null).also { transform = it }.home(limits())
                } ?: return null
                wigner = field
                wignerPicture(field, presentation == "surface", phase(t))
            }
            "phaseDensity", "scatter3d" -> sample(t)?.let { wave ->
                val curve = potentialCurve ?: potentialWindow(wave.x.first(), wave.x.last()).also { potentialCurve = it }
                waveScene(presentation,wave.x,ComplexSamples(wave.re,wave.im),wave,limits().position,curve)
            }
            else -> null
        }
        if (picture != null) scenes[presentation] = picture
        return picture
    }
}


// Each two-dimensional view has its own camera and its own home interval.
@JsExport
class PhaseViewport {
    private var home = Bounds(-1.0, 1.0, -1.0, 1.0)
    private var window = home
    private var plotArea: PlotArea? = null
    val xmin get() = window.xmin
    val xmax get() = window.xmax
    val ymin get() = window.ymin
    val ymax get() = window.ymax
    val moved get() = window != home

    fun resizePlot(area: PlotArea): Boolean {
        if (plotArea == area) return false
        plotArea = area
        return true
    }

    fun fadeArea(area: PlotArea) = area.fadeArea(window)
    internal fun drawingBounds(withMargins: Boolean): Bounds {
        val area = plotArea ?: return window
        return if (withMargins) area.boundsOf(fadeArea(area),window) else window
    }

    fun domain(x0: Double, x1: Double, k0: Double, k1: Double, keepWindow: Boolean = false) {
        val next = Bounds(x0, x1, k0, k1)
        if (next != home) {
            val followHome = !keepWindow || !moved || home.xmin != x0 || home.xmax != x1
            home = next
            if (followHome) resetWindow()
        }
    }
    fun resetWindow() { window = home }
    fun navigate(u: Double, v: Double, du: Double, dv: Double, scale: Double) {
        window = window.navigated(home, u, v, du, dv, scale)
    }
    fun axes(area: PlotArea, language: String) = plotAxes(window, area, plotWords(language))
}
