package examples.schroedinger

import kotlin.math.abs

fun main() {
    // Ai²+Bi² and its derivative, evaluated with mpmath at 55 decimal digits.
    val reference = listOf(
        Triple(0.0, 0.5041796761894834, 0.36755259694786135),
        Triple(-1.0, 0.2976409167350636, 0.1123278328996919),
        Triple(-5.99, 0.12996485135112865, 0.01080260788449702),
        Triple(-6.01, 0.12974933354094237, 0.010749245999967728),
        Triple(-10.0, 0.1006427524595981, 0.005027452749801976),
        Triple(-20.0, 0.071174864806802, 0.0017791632837434199),
        Triple(-100.0, 0.03183098364480505, 0.00015915476901734316)
    )
    for ((x, modulus, derivative) in reference) {
        val (c, d) = airyModulus(x)
        check(abs(c - modulus) < 3e-9 && abs(d - derivative) < 3e-9) {
            "Airy modulus at $x: $c, $d (expected $modulus, $derivative)"
        }
    }
    println("Verified the Airy modulus and its derivative on both sides of the series switch.")
}
