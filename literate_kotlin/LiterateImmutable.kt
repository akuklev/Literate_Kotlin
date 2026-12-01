package literate.kotlin.immutable

import kotlinx.collections.immutable.ImmutableList
import kotlinx.collections.immutable.PersistentList
import kotlinx.collections.immutable.PersistentMap
import kotlinx.collections.immutable.PersistentSet
import kotlinx.collections.immutable.persistentListOf
import kotlinx.collections.immutable.persistentMapOf
import kotlinx.collections.immutable.persistentSetOf
import kotlinx.collections.immutable.plus

fun <T> emptyList(): PersistentList<T> = persistentListOf()
fun <T> emptySet(): PersistentSet<T> = persistentSetOf()
fun <K, V> emptyMap(): PersistentMap<K, V> = persistentMapOf()

inline fun <T, R> Iterable<T>.mapPersistent(transform: (T) -> R): PersistentList<R> =
    mapTo(persistentListOf<R>().builder(), transform).build()

// A slice or other immutable view can share its prefix across successive appends.
private class AppendedList<E>(val prefix: ImmutableList<E>, val tail: PersistentList<E>) :
    AbstractList<E>(), ImmutableList<E> {
    override val size = (prefix.size + tail.size).also { check(it >= 0) { "List size overflow" } }
    override fun get(index: Int): E = if (index < prefix.size) prefix[index] else tail[index - prefix.size]
    override fun subList(fromIndex: Int, toIndex: Int) = super<ImmutableList>.subList(fromIndex, toIndex)
}

private inline fun <E> ImmutableList<E>.appendToTail(update: (PersistentList<E>) -> PersistentList<E>): ImmutableList<E> =
    when (this) {
        is PersistentList<E> -> update(this)
        is AppendedList<E> -> AppendedList(prefix, update(tail))
        else -> AppendedList(this, update(persistentListOf()))
    }

operator fun <E> ImmutableList<E>.plus(element: E): ImmutableList<E> = appendToTail { it.add(element) }
operator fun <E> ImmutableList<E>.plus(elements: Iterable<E>): ImmutableList<E> = appendToTail { it + elements }
operator fun <E> ImmutableList<E>.plus(elements: Array<out E>): ImmutableList<E> = this + elements.asIterable()
operator fun <E> ImmutableList<E>.plus(elements: Sequence<E>): ImmutableList<E> = this + elements.asIterable()
