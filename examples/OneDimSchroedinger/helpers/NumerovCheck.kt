package examples.schroedinger

import kotlin.math.abs

private fun checkTransmission(grid: Grid, energy: Double, exact: Double) {
    for (fromRight in listOf(false, true)) {
        val wave = grid.scatter(energy, fromRight)
        check(abs(wave.transmission - exact) < 1e-7) {
            "Transmission at $energy eV: ${wave.transmission}, expected $exact"
        }
        check(abs(wave.transmission + wave.reflection - 1) < 1e-10)
    }
}

fun main() {
    // Samples from the 244-byte MathUtils.NumerovsMethodTwoPoints body in
    // the deployed SWF, with two different starting pairs on the same grid.
    val real = doubleArrayOf(1.0, 0.95, 0.9542105263157895, 1.0739529085872577,
        1.322392539629592, 1.6423399377330585, 1.8451947022597548,
        1.588876847974377, 0.5920019519087738)
    val imaginary = doubleArrayOf(-0.25, 0.125, 0.513157894736842, 0.9654778393351798,
        1.5316913460283383, 2.176402077002493, 2.6603129066710203,
        2.475510195166749, 1.1274818030398621)
    val q = DoubleArray(real.size) { i ->
        val x = i * 0.25
        8 * x * x - 10 * x + 1
    }
    numerov(0.25, q, Z(real[0], imaginary[0]), Z(real[1], imaginary[1])) { i, sample ->
        check(abs(sample.y.re - real[i]) < 2e-14 && abs(sample.y.im - imaginary[i]) < 2e-14)
    }

    val freehand = preset("freehand")
    // Independent Taylor solutions on each of the three cubic pieces,
    // matched to decaying leads at 70 decimal digits (135 terms per piece).
    val reference = 4.576514387822625
    val errors = listOf(0.04, 0.02, 0.01, 0.005).map { h ->
        val energy = Grid(freehand, h).levels().first().energy
        val error = abs(energy - reference)
        println("Freehand ground state at h ≤ $h Å: $energy eV, absolute error $error eV")
        error
    }
    check(errors.zipWithNext().all { (coarse, fine) -> coarse / fine in 12.0..20.0 })
    check(errors[2] < 4e-8)

    // Two linear slopes with a corner at 1.073283 Å. On each slope the
    // exact fundamental matrix has columns (Ai, dAi/dx) and (Bi, dBi/dx).
    // Match their product to plane waves in the 2 eV and 8 eV leads.
    val ramp = freehand.copy(width = 2.731, interpolation = "linear",
        knots = listOf(Knot(0.0, 2.0), Knot(0.393, 16.0), Knot(1.0, 8.0)))
    val grid = Grid(ramp)
    checkTransmission(grid, 10.0, 0.010140016001218774)
    checkTransmission(grid, 18.0, 0.9255499575579582)

    // At a jump the two stencils see different one-sided heights. The
    // independent targets use the exact solutions on the two plateaus.
    val steps = Grid(ramp.copy(interpolation = "steps", knots = listOf(
        Knot(0.0, 2.0), Knot(0.0, 16.0), Knot(0.393, 16.0),
        Knot(0.393, 4.0), Knot(1.0, 4.0), Knot(1.0, 8.0))))
    checkTransmission(steps, 10.0, 0.05219223027614292)
    checkTransmission(steps, 18.0, 0.4161920821218926)

    // Restart from an interior point with just one interval before the knot.
    // Both the complex amplitude and its derivative must return to the seed.
    val start = grid.spans.first { it.freehand }.last - 1
    val seed = Jet(Z(0.4, -0.3), Z(-1.0, 0.2))
    val end = grid.march(start, grid.right, seed, 18.0) { _, _ -> }
    val back = grid.march(grid.right, start, end, 18.0) { _, _ -> }
    check((back.y - seed.y).norm2() < 1e-20 && (back.dy - seed.dy).norm2() < 1e-20)
    println("Verified Flash samples, fourth-order convergence, ramp and step transmission, and reversible matching.")
}
