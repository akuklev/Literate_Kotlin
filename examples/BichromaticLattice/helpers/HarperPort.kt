@file:OptIn(ExperimentalJsExport::class)
package examples.bichromatic

import kotlin.math.*

@JsExport
val periodRatios = arrayOf("sqrt2","golden","3/2","7/5","17/12","5/3","8/5","13/8","21/13","34/21")

@JsExport
class HarperBands(hopping: Double, modulation: Double, key: String) {
    private val h = Harper(hopping,modulation)
    private val a = when (key) { "sqrt2" -> 2; "golden" -> 1; else -> 0 }
    val irrational = a > 0
    private val steps = if (irrational) convergents(a) else {
        require(key in periodRatios)
        listOf(Frequency(key.substringBefore('/').toInt(),key.substringAfter('/').toInt()))
    }
    val frequency = when (a) {
        2 -> sqrt(2.0)
        1 -> (1+sqrt(5.0))/2
        else -> steps.single().run { p.toDouble()/q }
    }
    val ratios get() = steps.map { "${it.p}/${it.q}" }.toTypedArray()
    fun site(n: Int, degrees: Double) = h.site(n*frequency,degrees*PI/180)
    fun spectrum(i: Int) = steps[i].run { h.bulk(p,q) }
    fun periodic(degrees: Double) = steps.single().run { h.periodic(p,q,degrees*PI/180) }
    fun butterfly(p: Int, q: Int): DoubleArray {
        require(q in 1..1024 && p in 0..q)
        var x = p
        var y = q
        while (y != 0) { val t = x%y; x = y; y = t }
        return h.bulk(p/x,q/x)
    }
}
