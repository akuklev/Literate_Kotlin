package examples.hilbertcurve

// Opaque native JavaScript BigInts. A curve's recursion depth never wraps.
private external interface Magnitude
@JsName("BigInt") private external fun bigInt(value: Int): Magnitude
@JsName("Number") private external fun jsNumber(value: Magnitude): Double

class Nat private constructor(private val value: Magnitude) {
    constructor(value: Int) : this(bigInt(value)) {
        require(value >= 0)
    }

    companion object {
        val ZERO = Nat(0)
    }

    internal fun toDouble(): Double = jsNumber(value)

    infix fun max(other: Nat): Nat = if (value.asDynamic() < other.value.asDynamic()) other else this

    operator fun minus(step: Int): Nat {
        val difference = value.asDynamic() - bigInt(step).asDynamic()
        require(difference >= 0)
        return Nat(difference.unsafeCast<Magnitude>())
    }

    override fun equals(other: Any?) = other is Nat && value === other.value
    override fun hashCode() = toString().hashCode()
    override fun toString(): String = value.asDynamic().toString()
}

infix fun Int.max(other: Nat): Nat = Nat(this) max other
