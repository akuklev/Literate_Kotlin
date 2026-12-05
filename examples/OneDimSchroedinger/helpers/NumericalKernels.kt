@file:JsModule("../../numerical-kernels.mjs")

package examples.schroedinger

external fun transform(real: DoubleArray, imaginary: DoubleArray): Boolean

external fun coulombOverlaps(radius: Double, dx: Double, x: DoubleArray,
                             real: DoubleArray, imaginary: DoubleArray,
                             outReal: DoubleArray, outImaginary: DoubleArray): Boolean
