package examples.schroedinger

import kotlin.math.*

private fun near(actual: Double, expected: Double, relative: Double = 2e-10, absolute: Double = 1e-14) {
    check(actual.isFinite() && abs(actual - expected) <= absolute + relative * abs(expected)) {
        "$actual differs from $expected"
    }
}

private fun WaveBand.index(pos: Double): Int {
    val i = x.indices.minBy { abs(x[it] - pos) }
    near(x[i], pos)
    return i
}

private fun Wave.at(grid: Grid, pos: Double): Amplitude {
    val band = inWindow(grid.x, pos - .02, pos + .02)
    val i = band.index(pos)
    return Amplitude(band.total[i], band.incident?.get(i))
}

private fun cacheAndJoins() {
    var calls = 0
    fun counted(pos: Double): Amplitude {
        calls++
        return Amplitude(Z(pos, 0.0))
    }
    val xs = listOf(0.0, 1.0)
    val wave = Wave(arrayOf(Z(0.0, 0.0), Z(1.0, 0.0)), leftTail = analyticTail(0.0, -.01, ::counted),
        rightTail = analyticTail(1.0, .01, ::counted))
    val first = wave.inWindow(xs, -.24, 1.24)
    check(calls == 2 * tailBlockSize)
    check(first.x.indices.all { first.total[it].re == first.x[it] })
    check(first.x.zipWithNext().all { (a, b) -> a < b })
    check(wave.inWindow(xs, -.24, 1.24) === first)
    val overlap = wave.inWindow(xs, 1.15, 1.8)
    check(calls == 3 * tailBlockSize)
    check(first.total[first.index(1.2)] === overlap.total[overlap.index(1.2)])
    wave.inWindow(xs, 1_000_000.0, 1_000_000.1)
    check(calls <= 5 * tailBlockSize) // An analytic lead can skip an unvisited gap.
    val previous = calls
    wave.inWindow(xs, -.24, 1.24)
    check(calls == previous)

    val grid = Grid(preset("coulomb"))
    val direct = grid.trial(-5.0, false)
    val staged = grid.trial(-5.0, false)
    val tail = requireNotNull(staged.rightTail)
    check(tail.blocks.isEmpty())
    for (x in listOf(10.2, 10.9, 12.4, 17.0, 24.0)) staged.at(grid, x)
    val count = tail.nextBlock
    val known = tail.blocks.getValue(0)
    check(staged.at(grid, 24.0) == direct.at(grid, 24.0))
    staged.at(grid, 11.0)
    check(tail.nextBlock == count && tail.blocks.getValue(0) === known)
    val home = staged.inWindow(grid.x, 0.0, 10.0)
    check(home.total === staged.total && home.x === grid.x)

    val continuum = grid.trial(4.0, false)
    val matched = requireNotNull(continuum.rightTail)
    val savedFrontier = matched.nextBlock
    check(savedFrontier > 0 && matched.blocks.isEmpty())
    continuum.at(grid, 24.0)
    check(matched.nextBlock == savedFrontier && matched.blocks.size <= 2)
    val beyond = continuum.at(grid, 150.0)
    check(beyond.total.re.isFinite() && matched.nextBlock > savedFrontier)
    val advanced = matched.nextBlock
    continuum.at(grid, 18.0)
    check(matched.nextBlock == advanced)
}

private fun flatLeads() {
    val grid = Grid(preset("freehand"))
    val p = grid.profile
    fun rotate(z: Z, phase: Double) = z * cos(phase) + z.i() * sin(phase)
    for (fromRight in listOf(false, true)) {
        val wave = grid.scatter(18.0, fromRight)
        val sign = if (fromRight) -1 else 1
        for ((pos, i) in listOf(-7.0 to 0, 12.0 to grid.x.lastIndex)) {
            val k = sqrt((18.0 - p.value(pos)) / grid.a)
            val phase = sign * k * (pos - grid.x[i])
            val inc = rotate(wave.incident!![i], phase)
            val ref = rotate(wave.reflected!![i], -phase)
            val band = wave.inWindow(grid.x, pos - .01, pos + .01)
            val j = band.index(pos)
            near(band.incident!![j].re, inc.re); near(band.incident[j].im, inc.im)
            near(band.reflected!![j].re, ref.re); near(band.reflected[j].im, ref.im)
            near(band.total[j].re, inc.re + ref.re); near(band.total[j].im, inc.im + ref.im)
        }
    }
    val closed = grid.scatter(8.0, true)
    val decay = exp(-sqrt((p.leftLead() - 8) / grid.a) * 2)
    val far = closed.at(grid, -4.0)
    near(far.total.re, closed.total.first().re * decay)
    near(far.total.im, closed.total.first().im * decay)
    val threshold = grid.trial(p.rightLead(), false)
    val delta = threshold.at(grid, 12.0).total.re - threshold.at(grid, 11.0).total.re
    near(threshold.at(grid, 13.0).total.re - threshold.at(grid, 12.0).total.re, delta)
    val flat = grid.scatter(p.leftLead(), true)
    near(flat.at(grid, -8.0).total.re, flat.total.first().re)
    near(flat.at(grid, -8.0).incident!!.im, flat.incident!!.first().im)

    for (kind in listOf("well", "wall", "freehand")) {
        val g = Grid(preset(kind))
        val level = g.levels().first()
        val wave = g.bound(level)
        val factor = exp(-sqrt((g.profile.rightLead() - level.energy) / g.a) * 2)
        near(wave.at(g, g.x.last() + 2).total.re, wave.total.last().re * factor)
        if (kind == "wall") check(wave.inWindow(g.x, -4.0, -1.0).x.isEmpty())
    }
    val box = Grid(preset("box"))
    val boxed = box.bound(box.levels().first())
    check(boxed.inWindow(box.x, 7.0, 12.0).x.isEmpty())
    check(boxed.inWindow(box.x, -3.0, 1.0).x.first() == 0.0)
}

private fun varyingPotentials() {
    // Independent 55-digit mpmath values. D_nu(-sqrt(2) x/L) decays on the left.
    val g = Grid(preset("oscillator"))
    val oscillator = g.trial(5.1, false)
    val zero = oscillator.at(g, 0.0).total.re
    for ((x, ratio) in listOf(-8.0 to 5.672153611506464e-13, -6.0 to 1.6859403146150644e-7,
        6.0 to -548808.2301785266, 8.0 to -121052881476.8829))
        near(oscillator.at(g, x).total.re / zero, ratio, 1e-6, 0.0)
    check(oscillator.at(g, -100.0).total.re == 0.0)
    check(oscillator.at(g, 100.0).total.re == -Double.MAX_VALUE)
    val bound = g.bound(g.levels().first())
    val length = (2 * g.a / (springUnit * g.profile.spring)).pow(.25)
    for (x in listOf(-6.0, 6.0))
        near(bound.at(g, x).total.re, exp(-.5 * (x / length).pow(2)) / sqrt(length * sqrt(PI)), 1e-12)

    // Coulomb F0 and G0. A determinant cancels the phase convention for G0.
    for ((mass, charge, reference) in listOf(
        Triple(1.0, 1.0, listOf(4.8240887759469295, -2.423835196836322, -3.5980326554477156,
            -4.918781336396353, -.9953979678779405)),
        Triple(3.0, 4.0, listOf(-4.753001214061979, -5.482933679760902, .9230616083826639,
            -3.5010429209938057, 1.1000596919678924)))) {
        val grid = Grid(preset("coulomb").copy(mass = mass, charge = charge))
        val wave = grid.trial(4.0, false)
        val start = wave.at(grid, 1.0)
        val a = wave.at(grid, 16.0); val b = wave.at(grid, 24.0)
        near(a.total.re / start.total.re, reference[0], 5e-8)
        near(b.total.re / start.total.re, reference[1], 5e-8)
        fun det(z: Amplitude) = start.total.re * z.incident!!.im - start.incident!!.im * z.total.re
        near(det(a) / det(b), reference[2], 5e-8)
        val far = wave.at(grid, 150.0)
        near(far.total.re / start.total.re, reference[3], 5e-8)
        near(det(a) / det(far), reference[4], 5e-8)
        check(wave.inWindow(grid.x, -4.0, -1.0).x.isEmpty())
    }
    val radial = Grid(preset("coulomb"))
    for ((e, ratio) in listOf(0.0 to 21.341012440101743, -5.0 to -3686495017.9492974)) {
        val wave = radial.trial(e, false)
        near(wave.at(radial, 24.0).total.re / wave.at(radial, 1.0).total.re, ratio, 1e-8)
    }
    near(oscillatorState(400, 39 * length, length), 1.264305026021223e-82, 2e-12, 0.0)
    near(coulombState(400, 2 * 400.0 * 400 * radial.profile.bohr(), radial.profile.bohr()),
        -0.005257244297701965, 2e-12)
    val first = radial.bound(radial.levels().first())
    val radius = radial.profile.bohr()
    near(first.at(radial, 15.0).total.re, 30 * exp(-15 / radius) / radius.pow(1.5), 1e-12, 0.0)
}

fun main() {
    cacheAndJoins()
    flatLeads()
    varyingPotentials()
    println("Verified incremental exterior samples, hard walls, channel phases, decaying and growing solutions.")
}
