@file:OptIn(ExperimentalJsExport::class)

package examples.hilbertcurve

import examples.hilbertcurve.Text as TextNode
import kotlin.reflect.KProperty

class StateCell<T> internal constructor(private val reader: () -> T, private val updater: ((T) -> T) -> Unit) {
    operator fun getValue(thisRef: Any?, property: KProperty<*>): T = reader()
    operator fun setValue(thisRef: Any?, property: KProperty<*>, value: T) = updater { value }
}

fun <T> localState(reader: () -> T, updater: ((T) -> T) -> Unit) = StateCell(reader, updater)

class AttributeRange<T> internal constructor(
    internal val bounds: IntRange,
    private val decode: (Int) -> T,
    private val number: (T) -> Double
) {
    internal fun fromDom(value: Int): T = decode(value.coerceIn(bounds))
    internal fun toDom(value: T): Int =
        number(value).coerceIn(bounds.first.toDouble(), bounds.last.toDouble()).toInt()
}

class Attribute<T> internal constructor(private val dom: IntAttribute, val range: AttributeRange<T>) {
    fun read(): T = range.fromDom(dom.read())
    fun update(change: (T) -> T) = dom.update { range.toDom(change(range.fromDom(it))) }
}

@JsExport
class IntAttribute internal constructor(
    val name: String,
    val initial: Int,
    val minimum: Int,
    val maximum: Int,
    private val onRead: (IntAttribute) -> Unit
) {
    internal val range = minimum..maximum
    private var current = initial
    private val listeners = mutableSetOf<() -> Unit>()

    fun read(): Int {
        onRead(this)
        return current
    }

    fun update(change: (Int) -> Int) {
        val value = change(current).coerceIn(range)
        if (value == current) return
        current = value
        listeners.toList().forEach { it() }
    }

    fun subscribe(listener: () -> Unit): () -> Unit {
        listeners.add(listener)
        return { listeners.remove(listener) }
    }
}

@JsExport
abstract class LayoutItem(val kind: String)

@JsExport
class Slider internal constructor(val minimum: Int, val maximum: Int, val value: Int, val onValueChange: (Int) -> Unit) :
    LayoutItem("slider")

@JsExport
class Canvas internal constructor(val size: String, val frame: SvgFrame) : LayoutItem("canvas")

object TikzCanvasScope {
    fun draw(picture: TikzPicture) = SvgFrame(picture)
}

@JsExport
class Text internal constructor(val text: String) : LayoutItem("text")

@JsExport
class Group internal constructor(kind: String, val children: Array<LayoutItem>) : LayoutItem(kind)

class UIContext internal constructor() {
    private val children = mutableListOf<LayoutItem>()

    internal fun build(kind: String, contents: UIContext.() -> Unit): Group {
        contents()
        return Group(kind, children.toTypedArray())
    }

    fun Row(contents: UIContext.() -> Unit) {
        children += UIContext().build("row", contents)
    }

    fun <T> VerticalSlider(range: AttributeRange<T>, value: T, onValueChange: (T) -> Unit) {
        children += Slider(range.bounds.first, range.bounds.last, range.toDom(value)) {
            onValueChange(range.fromDom(it))
        }
    }

    fun TikzCanvas(size: String, contents: TikzCanvasScope.() -> SvgFrame) {
        children += Canvas(size, TikzCanvasScope.contents())
    }

    fun Text(text: String) {
        children += TextNode(text)
    }
}

class ComponentScope internal constructor() {
    internal val attributes = mutableListOf<IntAttribute>()
    internal lateinit var body: UIContext.() -> Unit
    internal var onRead: ((IntAttribute) -> Unit)? = null

    internal inline fun <reified T : Any> attribute(name: String, initial: Int, range: IntRange): Attribute<T> {
        require(initial in range && attributes.none { it.name == name })
        val values = when (T::class) {
            Nat::class -> {
                require(range.first >= 0) { "A Nat attribute requires a nonnegative range" }
                AttributeRange<T>(range, { Nat(it) as T }, { (it as Nat).toDouble() })
            }
            Int::class -> AttributeRange<T>(range, { it as T }, { (it as Int).toDouble() })
            else -> throw IllegalArgumentException("Unsupported integer attribute type: ${T::class.simpleName}")
        }
        val field = IntAttribute(name, initial, range.first, range.last) { onRead?.invoke(it) }
        attributes += field
        return Attribute(field, values)
    }

    fun Column(contents: UIContext.() -> Unit) {
        body = contents
    }
}

@JsExport
class WebComponent internal constructor(private val scope: ComponentScope) {
    val attributes = scope.attributes.toTypedArray()

    fun attribute(name: String) = attributes.first { it.name == name }

    fun render(onRead: (IntAttribute) -> Unit): Group {
        val previous = scope.onRead
        scope.onRead = onRead
        try {
            return UIContext().build("column", scope.body)
        } finally {
            scope.onRead = previous
        }
    }
}

fun WebComponent(contents: ComponentScope.() -> Unit) = WebComponent(ComponentScope().apply(contents))
fun css(property: String, fallback: String) = "var($property, $fallback)"
