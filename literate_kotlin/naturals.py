"""Lower literals and collection sizes where a declaration determines a natural type."""

from collections import defaultdict
from dataclasses import dataclass, field
import re

from pygments.token import Comment, Number, Whitespace

from .integers import BIG, INTEGER, big_literal
from .lexers import scan
from .records import RECORD


SIZED_COLLECTIONS = {
    prefix + name for prefix in ("", "Mutable", "Immutable", "Persistent")
    for name in ("Collection", "List", "Set", "Map")
} | {"Array", "ByteArray", "ShortArray", "IntArray", "LongArray", "FloatArray", "DoubleArray",
     "BooleanArray", "CharArray", "UByteArray", "UShortArray", "UIntArray", "ULongArray", "ArrayDeque"}


def size_and_nat_operands(words, visible, source, parameters, bindings, pairs):
    """Find collection sizes, their local aliases and Nat operands in this declaration."""
    size = "<collection size>"
    declarations = defaultdict(list)
    for i, name in enumerate(words):
        if i in bindings or i and words[i-1] in {"val", "var"}:
            declarations[name].append(i)
            if words[i+1:i+2] == [":"] and i+2 < len(words):
                bindings[i] = words[i+2]
        # An untyped lambda or loop parameter may shadow a typed binding.
        if name in {"fun", "for", "val", "var"} and words[i+1:i+2] == ["("] and i+1 in pairs:
            for j in range(i+2, pairs[i+1]):
                if words[j-1] in {"(", ","} and words[j].isidentifier() and j not in bindings:
                    declarations[words[j]].append(j)
        if name == "{":
            j = i + 1
            while j < len(words) and words[j].isidentifier() and words[j+1:j+2] == [","]:
                j += 2
            if words[j+1:j+2] in (["↦"], ["->"]):
                for k in range(i+1, j+1, 2):
                    declarations[words[k]].append(k)
    local_types = {words[i]: typ.partition("<")[0] for i, typ in bindings.items()}

    def member(owner, name):
        if owner not in parameters and name == "size" and owner in SIZED_COLLECTIONS:
            return size
        fields = {dict(sig).get(name, "") for sig in parameters.get(owner, ())}
        return fields.pop().partition("<")[0] if len(fields) == 1 else ""

    sizes, naturals = set(), set()
    for i, name in enumerate(words):
        if i and words[i-1] in {".", "?."}:
            continue
        if name not in local_types or len(declarations[name]) != 1:
            continue
        typ = local_types[name]
        end = i + 1
        while words[end:end+1] == ["."] and end + 1 < len(words):
            typ = member(typ, words[end+1])
            end += 2
        if typ == "Nat":
            naturals.add((i, end))
        elif typ == size:
            sizes.add((i, end))
            # An inferred JVM local keeps its Int type for ordinary indexing.
            # A subsequent call may consume the same binding as a Nat.
            if (i >= 3 and words[i-3] == "val" and words[i-1] == "="
                    and (end == len(words) or words[end] in {";", "}"} or
                         "\n" in source[visible[end-1].pos:visible[end].pos])):
                local_types[words[i-2]] = size
    return sizes, naturals, declarations


@dataclass
class NaturalTypes:
    parameters: dict = field(default_factory=dict)
    postfix: set = field(default_factory=set)
    singleton_calls: dict = field(default_factory=dict)


def file_record_types(entries):
    """Top-level record constructors and their fields are visible throughout an .lkt file."""
    types = NaturalTypes()
    for block, implementation in entries:
        if block.kind == "code" and implementation is None and (record := RECORD.match(block.text)):
            natural_literals(block.text, scan(block.text, True), types, {record.start(1)}, fields_only=True)
    return types


def natural_literals(source, tokens, types, constructors=(), singletons=None, *, jvm_sizes=False, fields_only=False):
    visible = [t for t in tokens if t.kind not in Whitespace and t.kind not in Comment]
    words = [t.value.removeprefix("@") for t in visible]
    pairs, opened = {}, []
    for i, w in enumerate(words):
        if w in ("(", "[", "{"):
            opened.append(i)
        elif w in (")", "]", "}") and opened:
            pairs[opened.pop()] = i

    def indent(pos):
        start = source.rfind("\n", 0, pos) + 1
        return re.compile(" *").match(source, start).end() - start

    def after_type_arguments(i):
        if words[i:i+1] != ["<"]:
            return i
        depth, i = 1, i + 1
        while i < len(words) and depth:
            depth += (words[i] == "<") - (words[i] == ">")
            i += 1
        return i

    def arguments(opening, declaration=False):
        """Split on outer commas, skipping nested expressions and generic parameter types."""
        end = pairs[opening]
        start = i = opening + 1
        angles = 0
        while i < end:
            w = words[i]
            if w == "," and angles == 0:
                yield start, i
                start = i + 1
            elif declaration and w in ("<", ">"):
                angles = max(0, angles + (1 if w == "<" else -1))
            i = pairs.get(i, i) + 1
        if start < end:
            yield start, end

    bindings = {}
    integer_packs = []
    for i, w in enumerate(words):
        if visible[i].pos in constructors:
            name = i
        elif not fields_only and w in ("def", "fun", "class"):
            name = i + 1
        else:
            continue
        while words[name+1:name+2] == ["."]:
            name += 2
        op = after_type_arguments(name + 1)
        if words[op:op+1] != ["("] or op not in pairs:
            continue
        params = []
        defaults = True
        variadic = None
        for a, b in arguments(op, declaration=True):
            group = words[a:b]
            defaults &= "=" in group
            if ":" in group:
                colon = group.index(":")
                end = group.index("=") if "=" in group else len(group)
                typ = "".join(group[colon+1:end])
                if "vararg" in group[:colon]:
                    variadic = len(params)
                    if typ == "Int":
                        # A pack belongs to the body of this declaration.
                        body = visible[pairs[op]].pos + 1
                        stop = re.compile(r"\n {0," + str(indent(visible[i].pos)) + r"}\S").search(source, body)
                        integer_packs.append((group[colon-1], body, stop.start() if stop else len(source)))
                modifiers = {"val", "var", "vararg", "crossinline", "noinline"}
                for j in range(a, a+colon):
                    if words[j] not in modifiers:
                        params.append((words[j], typ))
                        bindings[j] = typ
            else:
                params.append(("", ""))
        if name > i+1 and defaults:
            types.postfix.add(words[name])
        signatures = types.parameters.setdefault(words[name], set())
        signatures.add(tuple(params))
        if singletons and words[name] == "invoke" and i and words[i-1] == "operator":
            owner, members = singletons
            for member in members:
                types.singleton_calls.setdefault((owner, member), set()).add((tuple(params), variadic))

    if fields_only:
        return {}

    # Initializers of singleton alternatives take the fields of their declaring type.
    initializers = set()
    if singletons:
        owner, members = singletons
        cursor = words.index(owner) + 1
        if words[cursor:cursor+1] == ["("]:
            cursor = pairs[cursor] + 1
        for member in members:
            cursor = words.index(member, cursor) + 1
            if words[cursor:cursor+1] == ["("]:
                initializers.add(cursor)
                cursor = pairs[cursor] + 1

    result = {}
    sizes, naturals, declarations = (size_and_nat_operands(words, visible, source, types.parameters, bindings, pairs)
                                     if jvm_sizes or "Nat" in words else (set(), set(), {}))
    if not jvm_sizes:
        sizes.clear()

    def is_integer_pack(i):
        name, pos = words[i], visible[i].pos
        for param, start, stop in integer_packs:
            if name == param and start <= pos < stop:
                return not any(start <= visible[k].pos < pos and indent(visible[k].pos) <= indent(pos)
                               for k in declarations.get(name, ()))
        return False

    def widen(start, end):
        first, last = visible[start], visible[end-1]
        if first.pos == last.pos:
            result[first.pos] = f"Nat({first.value})"
        else:
            result[first.pos] = "Nat(" + first.value
            result[last.pos] = last.value + ")"

    # A comparison can supply the expected type from either side.
    left_edge = {"(", "[", "{", ",", ";", "=", "≔", "return", "else", "↦", "->", "∧", "∨", "&&", "||"}
    right_edge = {")", "]", "}", ",", ";", "else", "↦", "->", "∧", "∨", "&&", "||"}
    def starts_operand(i):
        return i == 0 or words[i-1] in left_edge
    def ends_operand(i):
        return i == len(words) or words[i] in right_edge or (
            words[i] in {"val", "var", "return", "def", "fun", "if", "when"} and
            "\n" in source[visible[i-1].pos:visible[i].pos])
    nat_ends = {end for start, end in naturals if starts_operand(start)}
    nat_starts = {start for start, end in naturals if ends_operand(end)}
    comparisons = {"=", "==", "!=", "≠", "<", ">", "<=", ">=", "≤", "≥"}
    for a, b in sizes:
        if ((a >= 2 and words[a-1] in comparisons and a-1 in nat_ends and ends_operand(b)) or
                (b < len(words) and words[b] in comparisons and b+1 in nat_starts and starts_operand(a))):
            widen(a, b)

    def literal(i):
        t = visible[i]
        if t.kind not in Number or not INTEGER.fullmatch(t.value):
            return
        text = t.value.replace("_", "").lower()
        radix = 16 if text.startswith("0x") else 2 if text.startswith("0b") else 10
        digits = (text if radix == 10 else text[2:]).lstrip("0")
        if not digits:
            result[t.pos] = "Nat.ZERO"
        elif len(digits) <= {2: 31, 10: 10, 16: 8}[radix] and int(digits, radix) <= 2147483647:
            result[t.pos] = f"Nat({t.value})"
        else:
            result[t.pos] = f'Nat({BIG}("{digits}", {radix}))'

    for i, word in enumerate(words):
        if word in comparisons:
            if i in nat_ends and i + 1 < len(words) and ends_operand(i + 2):
                literal(i + 1)
            if i + 1 in nat_starts and i > 0 and starts_operand(i - 1):
                literal(i - 1)

    def fit(a, b, expected):
        if expected == "Nat":
            if (a, b) in sizes:
                widen(a, b)
            elif a + 1 == b:
                literal(a)
        elif expected == "Int":
            i = a + (words[a] in {"+", "-"})
            if jvm_sizes and (a, b) in naturals:
                result[visible[b-1].pos] = words[b-1] + ".value"
            elif i + 1 == b and INTEGER.fullmatch(words[i]):
                result[visible[i].pos] = big_literal(words[i])
        elif (expected and expected.startswith(("List<", "PersistentList<")) and
              words[a:a+2] == ["listOf", "("] and pairs.get(a+1) == b-1):
            element = expected[expected.index("<")+1:-1]
            if jvm_sizes and element == "Nat" and b == a + 5 and words[a+2] == "*" and is_integer_pack(a+3):
                # Build the immutable list once, converting each mathematical integer.
                result[visible[a].pos] = words[a+3] + ".asIterable().map"
                result[visible[a+2].pos] = "::"
                result[visible[a+3].pos] = "Nat"
                return
            for start, end in arguments(a + 1):
                fit(start, end, element)
        elif expected in {"List<Nat>", "PersistentList<Nat>"} and words[a:a+2] == ["List", "("] and a+1 in pairs:
            block = pairs[a+1] + 1
            if words[block:block+1] == ["{"] and pairs.get(block) == b-1:
                fit(block + 1, b - 1, "Nat")

    def ends_expression(i):
        if i+1 == len(words) or words[i+1] in (",", ")", ";", "}", "]"):
            return True
        t = visible[i]
        return "\n" in source[t.pos+len(t.value):visible[i+1].pos]

    size_ends = dict(sizes)

    def natural_result(start):
        end = size_ends.get(start, start + 1)
        if ends_expression(end - 1):
            fit(start, end, "Nat")

    # Bindings, parameter defaults and direct result arms have explicit expected types.
    nat_when = None
    for i, w in enumerate(words):
        if w == "in" and words[max(0, i-2):i] == [":", "Nat"] and words[i+2:i+3] == [".."]:
            literal(i+1)
            if words[i+4:i+5] == [")"]:
                literal(i+3)
        if w == "listOf" and words[i+1:i+2] == ["<"]:
            j = after_type_arguments(i+1)
            if j in pairs and words[j] == "(":
                element = "".join(words[i+2:j-1])
                for a, b in arguments(j):
                    fit(a, b, element)
        if i and words[i-1] in {"=", "≔"} and (
                words[max(0, i-3):i-1] == [":", "Nat"] or
                words[max(0, i-6):i-1] == [":", "Nat", "get", "(", ")"]):
            if w == "when":
                nat_when = indent(visible[i].pos)
            else:
                natural_result(i)
        elif nat_when is not None and i and w == "↦" and i+1 < len(words):
            if indent(visible[i].pos) == nat_when + 2:
                natural_result(i+1)
        if nat_when is not None and i+1 < len(words):
            following = visible[i+1].pos
            if "\n" in source[visible[i].pos:following] and indent(following) <= nat_when:
                nat_when = None
        if w != "(" or i == 0 or i not in pairs:
            continue
        if i in initializers:
            signatures = [(s, None) for s in types.parameters.get(singletons[0], ())]
        elif i >= 3 and words[i-2] == "." and (words[i-3], words[i-1]) in types.singleton_calls:
            signatures = types.singleton_calls[words[i-3], words[i-1]]
        else:
            signatures = [(s, None) for s in types.parameters.get(words[i-1], ())]
        if not signatures:
            continue
        for slot, (a, b) in enumerate(arguments(i)):
            named = a+1 < b and words[a+1] in (":", "=")
            expected = set()
            for sig, repeat in signatures:
                if named:
                    expected.add(dict(sig).get(words[a]))
                elif repeat is not None and repeat == len(sig)-1 and slot >= repeat:
                    expected.add(sig[repeat][1])
                else:
                    expected.add(sig[slot][1] if slot < len(sig) else None)
            if len(expected) == 1:
                fit(a+2 if named else a, b, expected.pop())
    return result
