@file:JsModule("../../numerical-kernels.mjs")

package examples.schroedinger

external fun transform(real: DoubleArray, imaginary: DoubleArray): Boolean

external fun projectBeam(width: Int, count: Int, radial: Array<DoubleArray>,
                         factors: Array<DoubleArray>, rows: Array<DoubleArray>,
                         phases: DoubleArray, field: FloatArray): Boolean

external fun coulombOverlaps(radius: Double, dx: Double, x: DoubleArray,
                             real: DoubleArray, imaginary: DoubleArray,
                             outReal: DoubleArray, outImaginary: DoubleArray): Boolean
