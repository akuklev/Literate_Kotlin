@file:OptIn(ExperimentalJsExport::class)

package examples.hilbertcurve

@JsExport fun createWidget(): WebComponent = hilbertWidget()

private fun Line.svgData(): String = buildString {
    var command = 'M'
    forEachPoint { point ->
        append(command).append(point.x).append(' ').append(point.y)
        command = 'L'
    }
    if (closed) append('Z')
}

private fun LinearGradient.css(): String {
    val colors = stops.joinToString { stop ->
        "rgb(0 0 0 / ${stop.opacity}) ${100 * stop.offset}%"
    }
    return "linear-gradient(${angle}deg in $space, $colors)"
}

@JsExport
class SvgFrame internal constructor(picture: TikzPicture) {
    val clip = picture.boundary.svgData()
    val ink = picture.stroke.ink
    val width = picture.stroke.width
    val cap = picture.stroke.cap
    val maskImage = picture.mask?.layers?.joinToString { it.css() } ?: "none"
    val maskComposite = picture.mask?.composite ?: "add"
    val path by lazy { picture.stroke.path().svgData() }
}

@JsExport fun curveFrame(order: Int, ink: String = "currentColor"): SvgFrame = SvgFrame(hilbertCurve(Nat(order), ink))
