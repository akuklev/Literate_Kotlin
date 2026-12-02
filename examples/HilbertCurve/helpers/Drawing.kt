package examples.hilbertcurve

fun point(x: Number, y: Number) = Point(x.toDouble(), y.toDouble())

interface Trace {
    fun forEachPoint(emit: (Point) -> Unit)
}

data class Point(val x: Double, val y: Double) : Trace {
    override fun forEachPoint(emit: (Point) -> Unit) = emit(this)
}

class Line(private val parts: Array<out Trace>, val closed: Boolean) : Trace {
    override fun forEachPoint(emit: (Point) -> Unit) {
        for (part in parts) part.forEachPoint(emit)
    }
}

fun draw(vararg parts: Trace, closed: Boolean = false) = Line(parts, closed)

data class AlphaStop(val offset: Double, val opacity: Double)
class LinearGradient(val angle: Double, val space: String, vararg val stops: AlphaStop)
class AlphaMask(val composite: String, vararg val layers: LinearGradient)
data class Stroke(val width: Double, val ink: String, val cap: String, val path: () -> Line)
data class TikzPicture(val boundary: Line, val stroke: Stroke, val mask: AlphaMask?)

object Tikz {
    fun clip(boundary: Line, mask: AlphaMask? = null, contents: () -> Stroke) =
        TikzPicture(boundary, contents(), mask)

    fun stroke(width: Double, ink: String, cap: String, path: () -> Line) = Stroke(width, ink, cap, path)
}

fun tikz(contents: Tikz.() -> TikzPicture): TikzPicture = Tikz.contents()
