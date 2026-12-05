@file:OptIn(ExperimentalJsExport::class)

package examples.schroedinger

import kotlin.math.*

// Screen coordinates are CSS pixels. Gutters are independent of the camera so
// that zooming keeps the laboratory coordinate under the pointer stationary.
data class PlotSize(val width: Double, val height: Double) {
    fun area(words: PlotWords) = PlotArea(width, height, min(46.0, width * .18),
        min(36.0, height * .28), width - min(words.axisGutter, width * .4),
        height - min(27.0, height * .22))
}

@JsExport data class PlotArea(val canvasWidth: Double, val canvasHeight: Double,
                             val left: Double, val top: Double, val right: Double, val bottom: Double) {
    val width get() = right - left
    val height get() = bottom - top
    internal fun x(value: Double, b: Bounds) = left + width * ((value - b.xmin) / (b.xmax - b.xmin))
    internal fun y(value: Double, b: Bounds) = bottom - height * ((value - b.ymin) / (b.ymax - b.ymin))

    internal fun fadeArea(b: Bounds): PlotArea {
        val band = min(plotFadePixels(), min(width, height) * .1)
        // The zero axes follow the nearest edge when the origin leaves the view.
        return copy(left = if (b.xmin < 0) max(0.0, left - band) else left,
            right = if (b.xmax > 0) min(canvasWidth, right + band) else right,
            top = if (b.ymax > 0) max(0.0, top - band) else top,
            bottom = if (b.ymin < 0) min(canvasHeight, bottom + band) else bottom)
    }

    internal fun boundsOf(outer: PlotArea, b: Bounds): Bounds {
        val dx = (b.xmax - b.xmin) / width
        val dy = (b.ymax - b.ymin) / height
        return Bounds(b.xmin - (left - outer.left)*dx, b.xmax + (outer.right - right)*dx,
            b.ymin - (outer.bottom - bottom)*dy, b.ymax + (top - outer.top)*dy)
    }
}

@JsExport fun plotFadePixels() = 18.0

private val textContext: dynamic = js("typeof document === 'undefined' ? null : document.createElement('canvas').getContext('2d')")
internal const val axisFont = "12px Arial, sans-serif"
internal fun axisTextWidth(text: String): Double {
    if (textContext == null) return text.length * 7.0 // Headless Kotlin/JS export.
    textContext.font = axisFont
    return textContext.measureText(text).width as Double
}

private class TickScale(lo: Double, hi: Double, pixels: Double) {
    // AxisScale.as chooses the nearest third of a logarithmic decade.
    private val magnitude = log10(60 * (hi - lo) / pixels)
    private val exponent = floor(magnitude).toInt()
    private val band = floor(3 * (magnitude - exponent) + .5).toInt()
    private val digit = listOf(1, 2, 5, 1)[band]
    private val majorExponent = if (band == 3) exponent + 1 else exponent
    val major = digit * 10.0.pow(majorExponent)
    private val divisions = if (digit == 2) 4 else 10
    private val middleEvery = if (digit == 5) 2 else divisions / 2
    private val minor = major / divisions
    private val precision = max(0, -majorExponent)

    fun format(value: Double, words: PlotWords): String {
        val fixed = value.asDynamic().toFixed(precision.coerceAtMost(100)) as String
        return if (words.language == "en") fixed else fixed.replace('.', ',')
    }

    fun ticks(lo: Double, hi: Double, emit: (Double, Int) -> Unit) {
        fun first(value: Double): Double {
            val index = value / minor
            val nearest = round(index)
            return if (abs(index - nearest) < 1e-8) nearest else ceil(index)
        }
        val start = first(lo)
        val count = (first(hi) - start).toInt()
        for (i in 0 until count) {
            val index = start + i
            val length = when {
                index % divisions == 0.0 -> 8
                index % middleEvery == 0.0 -> 6
                else -> 4
            }
            emit(index * minor, length)
        }
    }
}

private const val axisHeadLength = 12.92
private val axisHeadSlope = tan(13.0 * PI / 180)
@JsExport fun axisTipInset() = axisHeadLength / 2
// Measured along the shaft from the last tick to the tip. Allow one pixel
// for the two strokes, leaving half a head length clear behind the wings.
@JsExport fun axisTickToTip() = 1.5 * axisHeadLength + 1.0

@JsExport class AxisLine(val x1: Double, val y1: Double, val x2: Double, val y2: Double) {
    internal fun insetEnd(distance: Double): AxisLine {
        val dx = x2 - x1
        val dy = y2 - y1
        val length = hypot(dx, dy)
        if (length <= distance) return AxisLine(x1, y1, x1, y1)
        return AxisLine(x1, y1, x2 - distance * dx / length, y2 - distance * dy / length)
    }
}

@JsExport class Axis(shaft: AxisLine, ticks: Array<AxisLine>, val visible: Boolean = true,
                     val headed: Boolean = true) {
    val shaft = if (headed) shaft.insetEnd(axisTipInset()) else shaft
    // Carry the stroke past the recess, ending inside the filled head before the narrow tip.
    val stem = if (headed) this.shaft.insetEnd(axisHeadLength / 4) else this.shaft
    val ticks = if (headed && visible) clearHead(ticks) else ticks

    // A one-sided tick touching a wing looks like part of the head. In crowded
    // plots, place that tick just outside the wing at the same scale value.
    private fun clearHead(ticks: Array<AxisLine>): Array<AxisLine> {
        val dx = shaft.x2 - shaft.x1
        val dy = shaft.y2 - shaft.y1
        val length = hypot(dx, dy)
        if (length == 0.0) return ticks
        val ux = dx / length
        val uy = dy / length
        var result = ticks
        for ((i, tick) in ticks.withIndex()) {
            val back = (shaft.x2 - tick.x1) * ux + (shaft.y2 - tick.y1) * uy
            if (back < 0 || back > axisHeadLength + 1) continue
            val side = sign(ux * (tick.y2 - tick.y1) - uy * (tick.x2 - tick.x1))
            val clearance = (min(back,axisHeadLength) * axisHeadSlope + 2.0) * side
            val ox = -uy * clearance
            val oy = ux * clearance
            if (result === ticks) result = ticks.copyOf()
            result[i] = AxisLine(tick.x1 + ox, tick.y1 + oy, tick.x2 + ox, tick.y2 + oy)
        }
        return result
    }
}
@JsExport class AxisLabel(val axis: String, val kind: String, val text: String,
                          val x: Double, val y: Double, val anchor: String, internal val zero: Boolean = false,
                          val formula: String? = null) {
    internal val box: TextBox by lazy {
        val width = axisTextWidth(text)
        val left = when (anchor) { "end" -> x - width; "middle" -> x - width / 2; else -> x }
        TextBox(left, y - 11, left + width, y + 3)
    }
}

internal data class TextBox(val left: Double, val top: Double, val right: Double, val bottom: Double) {
    fun overlaps(other: TextBox) = left < other.right + 2 && right + 2 > other.left &&
        top < other.bottom + 2 && bottom + 2 > other.top
    fun fits(area: PlotArea) = left >= 1 && right <= area.canvasWidth - 1 &&
        top >= 1 && bottom <= area.canvasHeight - 1
    fun within(area: PlotArea): TextBox? {
        val box = TextBox(max(left, area.left), max(top, area.top), min(right, area.right), min(bottom, area.bottom))
        return box.takeIf { it.left <= it.right && it.top <= it.bottom }
    }
    fun containsStroke(x1: Double, y1: Double, x2: Double, y2: Double): Boolean {
        if (max(x1, x2) < left || min(x1, x2) > right || max(y1, y2) < top || min(y1, y2) > bottom)
            return false
        if (x1 == x2) return true
        fun heightAt(x: Double) = y1 + (y2 - y1) * ((x - x1) / (x2 - x1)).coerceIn(0.0, 1.0)
        val a = heightAt(left)
        val b = heightAt(right)
        return min(a, b) <= bottom && max(a, b) >= top
    }
    fun touchesHandle(mark: Mark) = hypot(mark.x - mark.x.coerceIn(left, right),
        mark.y - mark.y.coerceIn(top, bottom)) <= 6.0
}

@JsExport class PlotAxes(val x: Axis, val y: Axis, val labels: Array<AxisLabel>, val z: Axis? = null,
                         internal val gridLines: Array<AxisLine> = emptyArray()) {
    internal fun visibleOver(layers: Array<Picture>): PlotAxes {
        val origin = labels.firstOrNull { it.zero } ?: return this
        val box = origin.box
        val clipped = box.within(layers.first().fadeArea)
        val obscured = layers.any { layer ->
            layer.marks.any(box::touchesHandle) || (clipped != null && layer.lines.any { it.crosses(clipped) })
        }
        return if (obscured) PlotAxes(x, y, labels.filter { it !== origin }.toTypedArray(), z, gridLines) else this
    }
    val font get() = axisFont
    // Both renderers use this cubic form of GraphUtils' quadratic swallowtail.
    // The local tip is (0,0) and the horizontal arrow points right.
    val headLength = axisHeadLength
    val headStrokeWidth = 0.85
    val headHalfWidth = headLength * axisHeadSlope
    // The midpoint of the cubic recess lies halfway between the base and the tip.
    val headControlX = -headLength / 3
    val headControlY = headHalfWidth / 3
}

fun plotAxes(b: Bounds, area: PlotArea, words: PlotWords): PlotAxes {
    val originX = 0.0.coerceIn(b.xmin, b.xmax)
    val originY = 0.0.coerceIn(b.ymin, b.ymax)
    val x = area.x(originX, b)
    val y = area.y(originY, b)
    val xs = TickScale(b.xmin, b.xmax, area.width)
    val ys = TickScale(b.ymin, b.ymax, area.height)
    val xTicks = mutableListOf<AxisLine>()
    val yTicks = mutableListOf<AxisLine>()
    val grid = mutableListOf<AxisLine>()
    val outer = area.fadeArea(b)
    val position = AxisLabel("x", "title", words.positionAxis, area.right, y - 7, "start", formula = "position")
    fun energyAt(y: Double) = AxisLabel("y", "title", words.energyAxis, x + 6, y, "start", formula = "potentialEnergy")
    var energy = energyAt(area.top - 6)
    if (position.box.overlaps(energy.box)) energy = energyAt(position.box.top - 5)
    val labels = mutableListOf(position, energy)

    xs.ticks(b.xmin, b.xmax) { value, length ->
        val px = area.x(value, b)
        xTicks += AxisLine(px, y, px, y + length)
        if (length == 8 && abs(value - originX) > xs.major / 1000) {
            grid += AxisLine(px, outer.top, px, outer.bottom)
            labels += AxisLabel("x", "tick", xs.format(value, words), px, y + 20, "middle")
        }
    }
    ys.ticks(b.ymin, b.ymax) { value, length ->
        val py = area.y(value, b)
        yTicks += AxisLine(x, py, x - length, py)
        if (length == 8 && abs(value - originY) > ys.major / 1000) {
            grid += AxisLine(outer.left, py, outer.right, py)
            labels += AxisLabel("y", "tick", ys.format(value, words), x - 11, py + 4, "end")
        }
    }

    val horizontal = AxisLine(area.left - 8, y, area.right + 30, y)
    val vertical = AxisLine(x, area.bottom + 8, x, area.top - 30)
    if (originX == 0.0 && originY == 0.0) {
        val bottomEdge = originY == b.ymin && originX != b.xmin
        val leftEdge = originX == b.xmin && originY != b.ymin
        val zero = AxisLabel("xy", "origin", xs.format(0.0, words),
            if (bottomEdge) x else x - 11, if (leftEdge) y + 12 else y + 20,
            if (bottomEdge) "middle" else "end", true)
        if (zero.box.fits(area) && labels.none { zero.box.overlaps(it.box) }) labels += zero
    }
    return PlotAxes(Axis(horizontal, xTicks.toTypedArray()), Axis(vertical, yTicks.toTypedArray()),
        labels.toTypedArray(), gridLines = grid.toTypedArray())
}

@JsExport fun heatmapAxes(xmin: Double, xmax: Double, ymin: Double, ymax: Double, area: PlotArea, language: String): PlotAxes {
    val b = Bounds(xmin, xmax, ymin, ymax)
    val words = plotWords(language)
    val labels = mutableListOf<AxisLabel>()
    val xTicks = mutableListOf<AxisLine>()
    val yTicks = mutableListOf<AxisLine>()
    val xs = TickScale(b.xmin, b.xmax, area.width)
    val ys = TickScale(b.ymin, b.ymax, area.height)
    xs.ticks(b.xmin, b.xmax) { value, length ->
        val x = area.x(value, b)
        xTicks += AxisLine(x, area.bottom, x, area.bottom + length)
        if (length == 8) labels += AxisLabel("x", "tick", xs.format(value, words), x, area.bottom + 20, "middle")
    }
    ys.ticks(b.ymin, b.ymax) { value, length ->
        val y = area.y(value, b)
        yTicks += AxisLine(area.left, y, area.left - length, y)
        if (length == 8) labels += AxisLabel("y", "tick", ys.format(value, words), area.left - 10, y + 4, "end")
    }
    return PlotAxes(Axis(AxisLine(area.left, area.bottom, area.right, area.bottom), xTicks.toTypedArray(), headed = false),
        Axis(AxisLine(area.left, area.bottom, area.left, area.top), yTicks.toTypedArray(), headed = false), labels.toTypedArray())
}

@JsExport class ScaleMark(val value: Double, val length: Int, val label: String?)

// Keep the end ticks even when the visible interval spans several units.
@JsExport fun densityTicks(lo: Double, hi: Double, pixels: Double, language: String): Array<ScaleMark> {
    val bottom = max(0.0, lo)
    val top = min(1.0, hi)
    if (bottom > top) return emptyArray()
    val scale = TickScale(lo, hi, pixels)
    val words = plotWords(language)
    val gap = 15 * (hi - lo) / pixels
    return buildList {
        if (bottom == 0.0) add(ScaleMark(0.0, 8, "0"))
        scale.ticks(bottom, top) { value, length ->
            if (value > 0.0 && value < 1.0 && value in bottom..top) {
                val crowded = (bottom == 0.0 && value < gap) || (top == 1.0 && 1.0 - value < gap)
                val label = if (length == 8 && !crowded) scale.format(value, words) else null
                add(ScaleMark(value, length, label))
            }
        }
        if (top == 1.0) add(ScaleMark(1.0, 8, "1"))
    }.toTypedArray()
}

// Use the length of a projected physical axis for the same major and minor divisions.
@JsExport fun projectedTicks(lo: Double, hi: Double, pixels: Double, language: String, oblique: Boolean = true): Array<ScaleMark> {
    var scale = TickScale(lo, hi, pixels)
    // An oblique axis can be foreshortened until zero is its only numbered tick.
    if (oblique && lo <= 0 && hi >= 0 && max(abs(lo), hi) < scale.major)
        scale = TickScale(lo, hi, pixels*2)
    val words = plotWords(language)
    return buildList {
        scale.ticks(lo, hi) { value, length ->
            add(ScaleMark(value, length, if (length == 8) scale.format(value, words) else null))
        }
    }.toTypedArray()
}
