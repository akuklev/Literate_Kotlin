"""Adjust STIX Two Math signs and decimal powers in the generated MathML."""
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
    for script in root.iter():
        if script.tag not in {NS + "msup", NS + "msubsup"}:
            continue
        exponent = script[-1]
        sign = next((token for token in exponent.iter() if token.tag in {NS + "mi", NS + "mo", NS + "mn"}), None)
        if sign is not None and sign.text == "−" and axis(sign) not in axes:
            # Keep the mathematical minus and the superscript baseline. In STIX
            # the full sign advances .72em; its compact form occupies .45em.
            parent = parents[sign]
            padding = ET.Element(NS + "mpadded", {"width": ".45em"})
            parent.insert(list(parent).index(sign), padding)
            parent.remove(sign)
            padding.tail, sign.tail = sign.tail, None
            sign.set("style", "display:inline-block;transform:scaleX(.625);transform-origin:left center")
            padding.append(sign)
            changed = True
        if script[0].tag == NS + "mn" and script[0].text == "10":
            siblings = list(parents[script])
            index = siblings.index(script)
            if index >= 2 and siblings[index-1].tag == NS + "mspace" and siblings[index-2].text == "×":
                siblings[index-2].set("style", "font-size:.8em")
                changed = True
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
