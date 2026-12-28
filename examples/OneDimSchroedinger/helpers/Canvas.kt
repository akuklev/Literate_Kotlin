@file:OptIn(ExperimentalJsExport::class)

package examples.schroedinger

import kotlin.math.*

fun pretty(value: Double) = (round(value * 1000) / 1000).toString()
private fun coord(value: Double) = (round(value * 10) / 10).toString()

interface Observed { fun subscribe(listener: () -> Unit): () -> Unit }
private var reading: MutableSet<Observed>? = null

fun watchReads(read: () -> Unit, invalidated: () -> Unit): () -> Unit {
    val cells = mutableSetOf<Observed>()
    val outer = reading
    try { reading = cells; read() } finally { reading = outer }
    val subscriptions = cells.map { it.subscribe(invalidated) }
    return { subscriptions.forEach { it() } }
}

class Cell<T>(private var value: T) : Observed {
    private val listeners = mutableSetOf<() -> Unit>()
    fun read(): T { reading?.add(this); return value }
    fun write(next: T) {
        if (value == next) return
        value = next
        listeners.toList().forEach { it() }
    }
    override fun subscribe(listener: () -> Unit): () -> Unit {
        listeners.add(listener)
        return { listeners.remove(listener) }
    }
}

@JsExport class Line(val role: String, internal val coordinates: DoubleArray) {
    internal fun path(separator: String, point: (Double, Double) -> String) = buildString {
        for (i in coordinates.indices step 2) {
            if (i > 0) append(separator)
            append(point(coordinates[i], coordinates[i + 1]))
        }
    }
    val points = path(" ") { x, y -> coord(x) + "," + coord(y) }

    internal fun crosses(box: TextBox): Boolean {
        for (i in 2..<coordinates.size step 2)
            if (box.containsStroke(coordinates[i - 2], coordinates[i - 1], coordinates[i], coordinates[i + 1]))
                return true
        return false
    }
}
@JsExport class Mark(val id: String, val x: Double, val y: Double)
@JsExport class Picture(val area: PlotArea, val axes: PlotAxes?, val lines: Array<Line>, val marks: Array<Mark>,
                        val fadeArea: PlotArea = area)

class Tikz(private val b: Bounds, private val area: PlotArea) {
    private val fadeArea = area.fadeArea(b)
    val drawingBounds = area.boundsOf(fadeArea, b)
    private val lines = mutableListOf<Line>()
    private val marks = mutableListOf<Mark>()
    private var axes: PlotAxes? = null

    private fun sx(x: Double) = area.x(x, b)
    private fun sy(y: Double) = area.y(y, b).coerceIn(area.top - 4 * area.height, area.bottom + 4 * area.height)

    inner class Pen(private val role: String) {
        fun draw(vararg points: Knot) = draw(points.asList())
        fun draw(points: List<Knot>) {
            if (points.size < 2) return
            val coordinates = DoubleArray(points.size * 2)
            points.forEachIndexed { i, knot ->
                coordinates[2 * i] = sx(knot.x)
                coordinates[2 * i + 1] = sy(knot.y)
            }
            lines += Line(role, coordinates)
        }
    }

    fun stroke(role: String, block: Pen.() -> Unit) = Pen(role).block()
    fun handle(id: String, x: Double, y: Double) {
        if (x in b.xmin..b.xmax && y in b.ymin..b.ymax) marks += Mark(id, sx(x), sy(y))
    }
    fun axes(words: PlotWords) { axes = plotAxes(b, area, words) }
    fun finish() = Picture(area, axes, lines.toTypedArray(), marks.toTypedArray(), fadeArea)
}

fun tikz(bounds: Bounds, area: PlotArea, draw: Tikz.() -> Unit) = Tikz(bounds, area).apply(draw).finish()

@JsExport class KeyEntry(val role: String, val label: String, val dashed: Boolean)

@JsExport class Layout(val layers: Array<Picture>, val caption: String, val key: Array<KeyEntry> = emptyArray()) {
    val area get() = layers.first().area
    val fadeArea get() = layers.first().fadeArea
    // Small layered diagrams can supply their own axes beside the canvas.
    val axes = layers.first().axes?.visibleOver(layers)
    val gridLines = axes?.gridLines ?: emptyArray()
}
class ColumnScope {
    val layers = mutableListOf<Picture>()
    val key = mutableListOf<KeyEntry>()
    var caption = ""
    fun Column(contents: ColumnScope.() -> Unit) = contents()
    fun Row(contents: ColumnScope.() -> Unit) = contents()
    fun TikzCanvas(contents: ColumnScope.() -> Unit) = contents()
    fun draw(picture: Picture) { layers += picture }
    fun Swatch(role: String, label: String, dashed: Boolean = false) { key += KeyEntry(role, label, dashed) }
    fun Text(text: String) { caption = text }
}
fun WebComponent(contents: ColumnScope.() -> Unit): Layout {
    val column = ColumnScope().apply(contents)
    return Layout(column.layers.toTypedArray(), column.caption, column.key.toTypedArray())
}

private fun penDefinitions(scale: Double): String = buildString {
    for (pen in plotPens) {
        appendLine("\\definecolor{ink" + pen.role + "}{HTML}{" + pen.ink + "}")
        val dash = if (pen.dash == 0.0) "" else ",dash pattern=on " +
            pretty(pen.dash * scale) + "bp off " + pretty(pen.gap * scale) + "bp"
        appendLine("\\tikzset{" + pen.role + "/.style={draw=ink" + pen.role +
            ",line join=round,line width=" + pretty(pen.width * scale) + "bp" + dash + "}}")
    }
}

@JsExport fun wavePenInk(role: String): String = "#" + wavePens.first { it.role == role }.ink

// PGF emits the stroke attributes for the browser's live paths at build time.
@JsExport fun penTemplate(): String = buildString {
    appendLine("\\documentclass{article}\\def\\pgfsysdriver{pgfsys-dvisvgm.def}")
    appendLine("\\usepackage{tikz}\\pagestyle{empty}\\begin{document}\\begin{tikzpicture}")
    append(penDefinitions(1.0))
    for (pen in plotPens) {
        appendLine("\\special{dvisvgm:raw <g data-pen='" + pen.role + "'>}")
        appendLine("\\draw[" + pen.role + "] (0,0) -- (1,0);")
        appendLine("\\special{dvisvgm:raw </g>}")
    }
    appendLine("\\end{tikzpicture}\\end{document}")
}

private fun point(x: Double, y: Double) = "(" + coord(x) + "," + coord(y) + ")"

private fun segment(line: AxisLine) = "(${line.x1},${line.y1}) -- (${line.x2},${line.y2})"

private fun StringBuilder.drawAxes(axes: PlotAxes) {
    for ((axis, horizontal) in listOf(axes.x to true, axes.y to false)) {
        appendLine("\\draw[axis] " + segment(axis.stem) + ";")
        appendLine("\\draw[axis] " + axis.ticks.joinToString(" ") { segment(it) } + ";")
        // Keep subpixel precision at the corners to preserve the tip angle.
        fun head(x: Double, y: Double): String {
            val px = axis.shaft.x2 + if (horizontal) x else y
            val py = axis.shaft.y2 + if (horizontal) y else -x
            return "($px,$py)"
        }
        val tip = head(0.0, 0.0)
        appendLine("\\filldraw[axis,fill=inkaxis,line width=" + axes.headStrokeWidth + "\\pgflinewidth] " + tip + " -- " + head(-axes.headLength, axes.headHalfWidth) +
            " .. controls " + head(axes.headControlX, axes.headControlY) + " and " +
            head(axes.headControlX, -axes.headControlY) + " .. " + head(-axes.headLength, -axes.headHalfWidth) +
            " -- cycle;")
    }
    for (label in axes.labels) {
        val anchor = when (label.anchor) { "start" -> "base west"; "end" -> "base east"; else -> "base" }
        val text = when (label.formula) {
            "position" -> "x,\\ \\mbox{\\AA}"
            "potentialEnergy" -> "V(x),\\ \\mathrm{eV}"
            else -> label.text.replace(",", "{,}")
        }
        appendLine("\\node[anchor=" + anchor + ",inner sep=0pt,text=inkaxis,font=\\sffamily\\fontsize{6.5bp}{8bp}\\selectfont] at " +
            point(label.x, label.y) + " {\\(" + text + "\\)};")
    }
}

// A PDF soft mask uses the same product of horizontal and vertical alpha ramps as the SVG.
private fun Layout.tikzFade(bp: Double): String {
    val outer = fadeArea
    // The shading's local coordinates run from the bottom left, in PostScript points.
    fun ramp(length: Double, before: Double, after: Double): String {
        var ramp = "pop 1"
        if (after > 0) ramp = "dup " + pretty((length - after)*bp) + " gt { " +
            pretty(length*bp) + " exch sub " + pretty(after*bp) + " div } { " + ramp + " } ifelse"
        if (before > 0) ramp = "dup " + pretty(before*bp) + " lt { " + pretty(before*bp) +
            " div } { " + ramp + " } ifelse"
        return ramp
    }
    val horizontal = ramp(outer.width, area.left - outer.left, outer.right - area.right)
    val vertical = ramp(outer.height, outer.bottom - area.bottom, area.top - outer.top)
    // PGF caches mask resources by name across pictures in the same document.
    val name = listOf(outer.width, outer.height, area.left - outer.left, outer.bottom - area.bottom,
        outer.right - area.right, area.top - outer.top).joinToString("-") { pretty(it) }
    return "\\def\\plotEdgeMask{plot edges " + name + "}%\n" +
        "\\pgfdeclarefunctionalshading{\\plotEdgeMask}{\\pgfpointorigin}" +
        "{\\pgfpoint{" + pretty(outer.width*bp) + "bp}{" + pretty(outer.height*bp) + "bp}}{}" +
        "{ " + vertical + " exch " + horizontal + " mul dup dup }%\n" +
        "\\pgfdeclarefading{\\plotEdgeMask}{\\pgfuseshading{\\plotEdgeMask}}"
}

fun Layout.toTikz(): String = buildString {
    val bp = 0.019 * 72 / 2.54
    appendLine("\\begingroup\\selectcolormodel{rgb}")
    appendLine(tikzFade(bp))
    appendLine("\\begin{tikzpicture}[x=0.019cm,y=-0.019cm,line join=round]")
    append(penDefinitions(bp))
    appendLine("\\begin{scope}\\clip " + point(fadeArea.left, fadeArea.top) + " rectangle " +
        point(fadeArea.right, fadeArea.bottom) + ";")
    appendLine("\\pgfsetfading{\\plotEdgeMask}{\\pgftransformshift{\\pgfpointxy{" +
        pretty((fadeArea.left + fadeArea.right)/2) + "}{" + pretty((fadeArea.top + fadeArea.bottom)/2) + "}}}")
    appendLine("\\begin{scope}[transparency group]")
    if (gridLines.isNotEmpty())
        appendLine("\\draw[grid] " + gridLines.joinToString(" ", transform = ::segment) + ";")
    for (layer in layers) for (line in layer.lines) {
        val path = line.path(" -- ", ::point)
        appendLine("\\draw[" + line.role + "] " + path + ";")
    }
    appendLine("\\end{scope}\\end{scope}")
    axes?.let { drawAxes(it) }
    for (layer in layers) for (mark in layer.marks) {
        val pen = if (mark.id == "energy") "selected" else "potential"
        appendLine("\\draw[" + pen + ",fill=white] " + point(mark.x, mark.y) + " circle[radius=2.69bp];")
    }
    appendLine("\\end{tikzpicture}")
    appendLine("\\endgroup")
}
