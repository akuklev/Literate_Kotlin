"""Recognize explicit mathematical-integer domains and their literal arguments."""

from dataclasses import dataclass, field
import re

from pygments.token import Comment, Keyword, Number, Whitespace

BIG = "java.math.BigInteger"
INTEGER = re.compile(r"(?:0[xX][0-9a-fA-F_]+|0[bB][01_]+|[0-9][0-9_]*)")
FIXED = {"Byte", "Short", "Int16", "Int32", "Int64", "Long", "UInt", "ULong"}


@dataclass
class IntegerTypes:
    parameters: dict = field(default_factory=dict)
    values: set = field(default_factory=set)


def big_literal(literal):
    digits = literal.replace("_", "")
    base = 16 if digits.lower().startswith("0x") else 2 if digits.lower().startswith("0b") else 10
    decimal = digits if base == 10 else str(int(digits[2:], base))
    return {"0": BIG + ".ZERO", "1": BIG + ".ONE"}.get(decimal, BIG + '("' + decimal + '")')


def numeric_literals(tokens, types, reserved_type):
    visible = [t for t in tokens if t.kind not in Whitespace and t.kind not in Comment]
    has_big = any(t.kind in Keyword.Type and t.value.rstrip("?") == "Int" for t in visible)
    has_fixed = any(t.kind in Keyword.Type and t.value.rstrip("?") in FIXED for t in visible)
    values = set(types.values)
    # A top-level signature supplies literal domains at calls in this and later blocks.
    words = [t.value.removeprefix("@") for t in visible]
    if "def" in words or "fun" in words:
        start = next(i for i, w in enumerate(words) if w in {"def", "fun"})
        if start + 2 < len(words) and words[start+2] == "(":
            name = words[start+1]
            depth, group, params = 0, [], []
            for word in words[start+3:]:
                if depth == 0 and word in {",", ")"}:
                    if ":" in group:
                        colon = group.index(":")
                        params.extend([group[colon+1:colon+2] == ["Int"]] * max(1, colon))
                        if group[colon+1:colon+2] == ["Int"]:
                            values.update(group[:colon])
                    elif group:
                        mathematical = len(group) == 1 and reserved_type(group[0]) == BIG
                        params.append(mathematical)
                        if mathematical:
                            values.add(group[0])
                    group = []
                    if word == ")":
                        break
                else:
                    depth += (word in {"(", "[", "<"}) - (word in {")", "]", ">"})
                    group.append(word)
            types.parameters[name] = params
    if words[:1] in (["val"], ["var"]) and words[2:4] == [":", "Int"]:
        types.values.add(words[1])
    whole = (has_big and not has_fixed) or any(t.value in values for t in visible)
    stack = []
    previous = ""
    result = {}
    for t in visible:
        v = t.value
        if v in {"(", "[", "{"}:
            expected = types.parameters.get(previous) if v == "(" else None
            if v == "[" or previous in {"pow", "shl", "shr", "shiftLeft", "shiftRight", "toString"}:
                expected = [False]
            stack.append([expected, 0])
        elif v in {")", "]", "}"} and stack:
            stack.pop()
        elif v == "," and stack:
            stack[-1][1] += 1
        elif t.kind in Number and INTEGER.fullmatch(v):
            use_big = whole
            for params, index in reversed(stack):
                if params is not None and index < len(params):
                    use_big = params[index]
                    break
            digits = v.replace("_", "").lstrip("0")
            large_decimal = digits.isdecimal() and (len(digits), digits) > (19, "9223372036854775807")
            if use_big or large_decimal:
                result[t.pos] = big_literal(v)
        previous = v.removeprefix("@")
    return result, whole
