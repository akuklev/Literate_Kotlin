"""Use the native MathML fraction rule for the crossbar of an adjacent sign."""
import sys
from xml.etree import ElementTree as ET


MATHML = "http://www.w3.org/1998/Math/MathML"
ET.register_namespace("", MATHML)
NS = "{" + MATHML + "}"

# The bundled STIX Two Math signs have a .72 em advance and a .596 em bar.
# Limit the ink box to the bar's ascent so it cannot stretch neighboring fences.
CROSSBAR = (
    f'<mpadded xmlns="{MATHML}" aria-hidden="true" width=".72em" height=".293em" depth="0" '
    'style="margin-inline-end:-.72em"><mtext style="display:inline-block;width:.72em;text-align:center">'
    '<math style="font-size:inherit;math-style:normal"><mfrac><mspace width=".596em"/><mspace/></mfrac>'
    '</math></mtext></mpadded>'
)


def align_signs(markup):
    root = ET.fromstring(markup)
    parents = {child: parent for parent in root.iter() for child in parent}

    def axis(node):
        while node in parents:
            parent = parents[node]
            tag = parent.tag.removeprefix(NS)
            if tag in {"math", "mtd", "msqrt"}:
                return parent
            if tag in {"mfrac", "mroot"}:
                return node
            if tag in {"msub", "msup", "msubsup", "munder", "mover", "munderover"} and node is not parent[0]:
                return node
            node = parent
        return node

    axes = {axis(f) for f in root.iter(NS + "mfrac")}
    changed = False
    for token, parent in parents.items():
        if token.tag not in {NS + "mi", NS + "mo"} or token.text not in {"−", "+"} or axis(token) not in axes:
            continue
        # Pandoc uses mi for unary signs and mo for binary signs. Place the
        # operator's glue outside the overlap so the two strokes share a center.
        form = token.get("form", "infix" if token.tag == NS + "mo" else "prefix")
        glue = "0.222222em" if form == "infix" else "0"
        left, right = token.get("lspace", glue), token.get("rspace", glue)
        row = ET.Element(NS + "mrow")
        parent.insert(list(parent).index(token), row)
        parent.remove(token)
        row.tail, token.tail = token.tail, None
        if left != "0":
            ET.SubElement(row, NS + "mspace", {"width": left})
        row.append(ET.fromstring(CROSSBAR))
        token.tag = NS + "mo"
        token.attrib.update(form=form, lspace="0", rspace="0")
        # STIX Two Math uses the same .068 em stroke for the plus stem and
        # the fraction rule. Keep the original stem and replace its crossbar.
        token.set("style", "clip-path:inset(0 45.3%)" if token.text == "+" else "opacity:0")
        row.append(token)
        if right != "0":
            ET.SubElement(row, NS + "mspace", {"width": right})
        changed = True
    return ET.tostring(root, encoding="unicode") if changed else markup


if __name__ == "__main__":
    sys.stdout.write(align_signs(sys.stdin.read()))
