"""Write the reviewer's index and individual PDF comparison reports."""

from collections import Counter
from difflib import SequenceMatcher
from itertools import zip_longest
import html
import re

TITLES={
    "purity":"Data, constant expressions, pure functions",
    "objects":"Objects, lifecycles, and structured concurrency",
    "startup":"Startup and dependency injection",
    "meta":"On type providers for Kotlin",
    "verse":"First-class query functions for Kotlin",
    "typeclasses":"Type classes for Kotlin",
    "literate":"Literate Kotlin",
    "academic":"Academic Kotlin",
    "distributed":"Distributed Kotlin",
    "deps":"Dependency Injection",
    "confinement":"Structured resource management",
    "objects-nominal":"Resources, lifecycles, and structured concurrency",
    "declarative-2025":"Declarative Kotlin, Embedded solvers and Verse calculus",
}

NOTES={
    "purity":"The two displayed receiver names `Array` change from blue to black. Footnote 2 moves across the second period following “functions”. Both periods appear in both editions.",
    "objects":"On page 3 three pieces of a paragraph move up one line, beginning with “The”, “one bound” and “coroutineScope is”. Five footnote markers change sides relative to punctuation. In the listings, the expression identifier `file` acquires bold green keyword styling.",
    "startup":"The characters, listing indentation, font-face names and colors agree throughout. The monospaced letterforms change with the embedded JetBrains Mono version.",
    "meta":"Page 2 rewraps the paragraph that explains parameterizing the column type. The word “the” moves down one line, and the expression beginning `users.select(name,` moves up. Footnote 1 moves across the period after “clauses”.",
    "verse":"In the query examples `anyOf` changes from black to green. The paper also changes three footnote-marker positions.",
    "typeclasses":"The displayed `Comparable` at the class declaration changes from bold blue to regular black. Other examples include `contracts` and type names. The listing text and its leading indentation agree.",
    "literate":"The inline examples on page 1 change both occurrences of `set`, one `def` and one `fun` from bold green to regular black. Seven inline `▸` glyphs on page 2 change from DejaVu Sans Mono to JetBrains Mono while retaining black. Footnote 1 moves across the period following “Kotlin Tour”.",
    "academic":"Page 1 adds one space after `::unaryMinu` in the operator table. Page 3 drops a structure body, adds backticks around a theorem name, changes its apostrophe, and changes the fonts and encoded characters of several mathematical symbols. The document also changes two footnote-marker positions.",
    "distributed":"On page 1 the title stays at y = 60.367 pt. The subtitle moves from 82.285 to 78.300 pt. The byline and opening paragraph also move up 3.985 pt. Page 4 has identical pixels at 144 dpi.",
    "deps":"Five comment lines lose one space after `//`. The GitHub address on the final line gains a clickable link and changes from black Latin Modern Roman to blue JetBrains Mono.",
    "confinement":"Page 4 removes a visible caret from `(w as? Writer.Open)^?.close()`. Six stage-diagram comments on the same page lose one space after `//`. On page 1 the DOI address gains a hyperlink and changes from black Latin Modern Roman to blue JetBrains Mono.",
    "objects-nominal":"Fourteen listing lines lose one space. Thirteen losses follow `//`, and one narrows the gap following `*/`. Page 3 changes the inline word `zero` to roman type. Page 5 changes `using var` and `C#` from bold to regular. On page 7 “type-safe” moves up one line.",
    "declarative-2025":"Four footnote markers move across punctuation. An inline `def` changes from bold green to regular black, and an inline pipeline symbol `▸` changes from DejaVu Sans Mono to JetBrains Mono.",
}


def code(s):
    # HTML code spans keep literal backticks and table separators unambiguous.
    value=html.escape(str(s)).replace("|","&#124;").replace("\n","↵")
    return "<code>"+value+"</code>"


def display(s):
    # The Logix circle has a misleading ToUnicode mapping in the original.
    return s.replace("\u0a37","◯")


def table(headers, rows):
    if not rows:
        return []
    return ["| "+" | ".join(headers)+" |","| "+" | ".join("---" for _ in headers)+" |",
            *["| "+" | ".join(str(cell) for cell in r)+" |" for r in rows],""]


def n(val):
    return f"{val:.3f}"


def face(font,rgb):
    return font+" "+code(rgb)


def note_markers(page):
    notes=[]
    for a,b in zip(page["original"],page["rebuilt"]):
        def anchors(row):
            gs=row["glyphs"]
            return [(i,g[0]) for i,g in enumerate(gs) if g[5].startswith("LMRoman7") and
                    g[0].isdecimal() and g[2]<row["baseline"]-.8]
        def sample(row,start,end,marker):
            symbols = str.maketrans("0123456789", "⁰¹²³⁴⁵⁶⁷⁸⁹")
            while start and not row["glyphs"][start][9]:
                start -= 1
            parts = ["… "] if start else []
            for pos in range(start,end):
                glyph = row["glyphs"][pos]
                parts.append(glyph[9] if pos > start else "")
                parts.append(glyph[0].translate(symbols) if pos == marker else glyph[0])
            return "".join(parts)
        for ia,num in anchors(a):
            for ib,num2 in anchors(b):
                if num!=num2 or ia<1 or ib<1 or ib+1>=len(b["glyphs"]):
                    continue
                punct=a["glyphs"][ia-1][0]
                if punct not in ".;,:!?" or punct!=b["glyphs"][ib+1][0]:
                    continue
                if b["glyphs"][ib-1][0]==punct and a["glyphs"][ia+1:ia+2] and a["glyphs"][ia+1][0]==punct:
                    continue
                notes.append((a["line"],num,punct,sample(a,max(0,ia-24),ia+1,ia),
                              sample(b,max(0,ib-23),ib+2,ib)))
    return notes


def inline_change(z):
    return z[5] not in {"code block","display example"}


def source_link(record,line):
    return "[source L"+str(line)+"](baseline/sources/"+record["source"]+"#L"+str(line)+")"


def location(a,b):
    return "L"+str(a) if a==b else f"L{a} → L{b}"


def coordinates(values):
    return " / ".join(n(x) for x in values) if values else "—"


def destination(link):
    name = link.get("uri") or link.get("file") or link.get("nameddest")
    return (link["kind"], name or f"page {link.get('page', -1)+1}")


def link_changes(old, new):
    def group(links):
        result = {}
        for link in links:
            result.setdefault(destination(link), []).append(link)
        return result

    a, b = group(old), group(new)
    rows = []
    for target in dict.fromkeys([*a, *b]):
        for left, right in zip_longest(a.get(target, []), b.get(target, []), fillvalue={}):
            if left != right:
                rows.append([code(target[1]), coordinates(left.get("from")), coordinates(right.get("from")),
                             coordinates(left.get("to")), coordinates(right.get("to"))])
    return rows


def character_edits(page):
    """Describe the inked or newly encoded characters outside footnote transpositions."""
    def flatten(edition):
        return [(row, col, g) for row in page[edition]
                for col, g in enumerate(row["glyphs"], 1)]

    def describe(items):
        if not items:
            return "—"
        label = []
        for index, (row, col, g) in enumerate(items):
            if index:
                label.append(g[9])
            label.append(g[0])
        row, col, _ = items[0]
        styles = dict.fromkeys(face(g[5], g[7]) for _, _, g in items)
        points = " ".join(f"U+{ord(g[0]):04X}" for _, _, g in items)
        return (f"L{row['line']} · glyph {col} · " + code(display("".join(label))) +
                " (" + points + ") · " + ", ".join(styles))

    original = flatten("original")
    rebuilt = flatten("rebuilt")
    changes = []
    for operation, i, j, k, end in page["opcodes"]:
        if operation == "equal":
            continue
        old, new = original[i:j], rebuilt[k:end]
        # The footnote table gives both sides of each anchor transposition together.
        if all(g[5].startswith("LMRoman7") and g[0].isdecimal() and g[2] < row["baseline"]-.8
               for row, _, g in old+new):
            continue
        changes.append([describe(old), describe(new)])
    return changes


def status_counts(record):
    c=Counter()
    c["pages"]=len(record["pages"])
    c["fences"]=len(record["fences"]["original"])
    for p in record["pages"]:
        c["listing_lines"]+=len(p["blocks"])
        c["pixel"]+=p["changed_pixels"]
        c["area"]+=p["pixels"]
        c["style"]+=len(p["styles"])
        c["inline_style"]+=sum(inline_change(row) for row in p["styles"])
        c["code_changes"]+=sum(row[7]!=row[8] for row in p["blocks"])
        c["indent"]+=sum(row[9]!=row[10] for row in p["blocks"])
        c["markers"]+=len(note_markers(p))
        c["rows"]+=len(p["original"])
    return c


def paper_report(record):
    name=record["paper"]
    title=TITLES[name]
    a,b=record["original"],record["rebuilt"]
    md=["# "+title,"","This comparison covers the first Markdown edition, before the inline highlighting and prose revisions. [Current papers](../../README.md)","",NOTES[name],"",
        f"[Published PDF](../../published/{record['reference']}) · [Rebuilt PDF](baseline/pdf/kotlin_{name}.pdf) · "
        f"[Exact glyph measurements and masks]({name}.json.gz) · [Reading guide](README.md#how-to-read-the-measurements)",""]
    rows=[]
    for p in record["pages"]:
        mask=p["pixel_regions"]
        rows.append([f"[{p['number']}](#page-{p['number']})",f"[sheet {p['plate']}](page-comparison.pdf#page={p['plate']})",
                     f"{p['changed_pixels']:,}",f"{100*p['changed_pixels']/p['pixels']:.3f}%",
                     f"{mask['listings']:,}",f"{mask['inline_code']:,}",f"{mask['monospaced_links']:,}",f"{mask['remainder']:,}"])
    md+=table(["Page","Visual comparison","Changed pixels","Page area","Listing glyph areas","Inline code areas","Monospaced links","Elsewhere"],rows)
    md+=["## PDF file, fonts and navigation","",
         f"The files contain {a['bytes']:,} and {b['bytes']:,} bytes respectively. The cross-reference tables contain "
         f"{a['objects']:,} and {b['objects']:,} slots. File hashes, trailer contents, embedded font hashes, vector paths, image digests, bookmark destinations and link rectangles are in the measurement file.",""]
    md+=table(["Metadata","Published","Rebuilt"],[[key,code(x),code(b["meta"][key])] for key,x in a["meta"].items() if x!=b["meta"][key]])
    fonts=[]
    for info in (a,b):
        fonts.append({x["font"]:x["version"].split(";")[0] or "embedded subset" for x in info["fonts"]})
    md+=table(["Typeface with a version or availability change","Published","Rebuilt"],
              [(f,fonts[0].get(f,"absent"),fonts[1].get(f,"absent")) for f in sorted(set(fonts[0])|set(fonts[1]))
               if fonts[0].get(f)!=fonts[1].get(f)])
    for ka,kb in zip(a["toc"],b["toc"]):
        if ka!=kb:
            md.append(f"- A bookmark on page {ka[2]} changes from {code(ka[1].replace(' ','␠'))} to {code(kb[1].replace(' ','␠'))}.")
    if a["toc"]!=b["toc"]:
        md.append("")
    bookmarks = []
    for old, new in zip(a["bookmark_destinations"], b["bookmark_destinations"]):
        if old[3] != new[3]:
            bookmarks.append([code(new[1]), old[2], new[2],
                              coordinates(old[3].get("to")), coordinates(new[3].get("to"))])
    md+=table(["Bookmark","Published page","Rebuilt page","Published PDF destination x/y","Rebuilt PDF destination x/y"],bookmarks)
    targets=[]
    for i,(old,new) in enumerate(zip(a["links"],b["links"]),1):
        da,db=(Counter(destination(t) for t in listing) for listing in (old,new))
        targets.extend([i,"removed",code(key[1]),v] for key,v in (da-db).items())
        targets.extend([i,"added",code(key[1]),v] for key,v in (db-da).items())
    if targets:
        md+=table(["Page","Hyperlink target change","Destination","Occurrences"],targets)
    else:
        md+=["The hyperlink destinations agree. The measurement file records the clickable rectangles and internal destination coordinates in both editions.",""]
    for p in record["pages"]:
        number=p["number"]
        md += [f"## Page {number}","",f"[Published page](../../published/{record['reference']}#page={number}) · "
               f"[Rebuilt page](baseline/pdf/kotlin_{name}.pdf#page={number}) · [Side-by-side and difference mask](page-comparison.pdf#page={p['plate']})",""]
        if not p["changed_pixels"]:
            md+=["All 144 dpi RGB pixels match. The measurement file includes the underlying text positions.",""]
        drawings = []
        for index, (old, new) in enumerate(zip(a["drawings"][number-1], b["drawings"][number-1]), 1):
            if old == new:
                continue
            name_of_path = "Footnote rule" if old["type"] == "s" else "ORCID iD graphic"
            drawings.append([f"{name_of_path} · path {index}",coordinates(old["rect"]),coordinates(new["rect"])])
        if drawings:
            md+=["### Vector artwork and footnote rules",""]
            md+=table(["Object","Published left/top/right/bottom, pt","Rebuilt left/top/right/bottom, pt"],drawings)
        links = link_changes(a["links"][number-1], b["links"][number-1])
        if links:
            md+=["### Changed hyperlink rectangles and destinations","",
                 "Rectangles give left, top, right and bottom in page points. Named destinations use the coordinates stored in the PDF.",""]
            md+=table(["Destination","Published rectangle","Rebuilt rectangle","Published PDF destination x/y","Rebuilt PDF destination x/y"],links)
        edits=p["text_edits"]
        markers=note_markers(p)
        if edits:
            md+=["### Wording, punctuation and mathematical notation",""]
        if markers:
            md+=table(["Line","Footnote marker","Published text and marker","Rebuilt text and marker"],
                      [(f"L{row}",v,code(x),code(y)) for row,v,_,x,y in markers])
        if name=="academic" and number==3:
            md+=["- L14 drops the printed structure body `{ … }` after `AbMonoid<M>(::plus)`.",
                 "- L20 changes the extracted dot operator `⋅` (U+22C5, Latin Modern Math) to the middle dot `·` (U+00B7, CMSY10).",
                 "- L25 sets the two subscripts in `△A₁B'A₂` as Unicode subscript digits in JetBrains Mono. The original sets ordinary digits 1 and 2 below the baseline in Latin Modern Math. The original digit baseline is 487.136 pt at 6.974 pt effective size. The rebuilt baseline is 485.044 pt at 7.970 pt.",
                 "- L28 prints two additional grave accents as backtick delimiters and changes the curly apostrophe in “Pythagoras’ Theorem” to a straight apostrophe. Both versions place the following comment at the same horizontal position.",
                 "- L32, L33 and L39 contain five circle symbols. The original draws circles with Logix. Its PDF character map decodes those glyphs as U+0A37. The rebuilt PDF maps the visible circles to U+25EF. The stroke, font and, in the L32 comment, color change.",""]
        if name=="confinement" and number==4:
            md+=["- L18 removes a visible caret from `(w as? Writer.Open)^?.close()`. The published page shows the caret between the closing parenthesis and the safe call. This glyph has an inked outline.",""]
        if edits:
            md+=table(["Removed or replaced glyphs","Inserted or replacement glyphs"],character_edits(p))
        # Do not conflate transposed superscript digits with inserted/deleted words.
        md += ["### Code indentation and spacing",""]
        if p["blocks"]:
            changed=[z for z in p["blocks"] if z[7]!=z[8] or z[9]!=z[10]]
            same=sum(z[9]==z[10] for z in p["blocks"])
            md+=[f"{same} of the {len(p['blocks'])} nonblank listing lines start at exactly the same x coordinate. "
                 + (f"{len(changed)} listing lines differ in characters or internal column spacing." if changed else
                    "Every displayed listing line also has the same characters and internal column spacing."),""]
            for z in changed:
                ol,nl,src,_,_,oi,ni,ot,nt,*_=z
                md+=[f"**{location(ol,nl)}** · {source_link(record,src)}","",
                     "```diff","-"+" "*max(0,round(oi))+display(ot),"+"+" "*max(0,round(ni))+display(nt),"```",""]
                op=SequenceMatcher(None,ot,nt,autojunk=False).get_opcodes()
                spacings=[]
                for tag,i,j,k,l in op:
                    if tag=="equal" or (ot[i:j]+nt[k:l]).strip():
                        continue
                    old_run=len(re.match(r" *",ot[i:])[0])+len(re.search(r" *$",ot[:i])[0])
                    new_run=len(re.match(r" *",nt[k:])[0])+len(re.search(r" *$",nt[:k])[0])
                    spacings.append(f"{old_run} → {new_run} spaces near {code(display(ot[max(0,i-13):i].rstrip()) or 'line start')}")
                if spacings:
                    md+=[". ".join(spacings)+".",""]
        else:
            md+=["This page has no fenced listing.",""]
        md+=["### Highlighting and typeface changes",""]
        if p["styles"]:
            md+=table(["Line · glyph","Text","Use","Published","Rebuilt"],
               [[f"{location(ol,nl)} · {oc}→{nc}",code(display(txt)),
                 ro if ro==rn else ro+" → "+rn,face(f,c),face(h,k)]
                for ol,nl,oc,nc,txt,ro,rn,f,c,h,k in p["styles"]])
        else:
            md+=["All aligned text on this page retains its font-face name and RGB color.",""]
        inline=[z for z in p["inline"] if z[7] or z[8]]
        if inline:
            md+=["### Inline code and monospaced links with changed pixels or styling","",
                 "Each occurrence is a contiguous aligned passage. The pixel test covers its old and new page coordinates, so movement or a nearby glyph can affect the result.",""]
            md+=table(["Line · glyph","Inline passage","Use","Face/color on aligned characters","Changed pixels in area"],
                 [[f"{location(ol,nl)} · {oc}→{nc}",code(display(txt)),ro if ro==rn else ro+" → "+rn,
                   "changed" if style else "same","yes" if ink else "no"]
                  for ol,nl,oc,nc,txt,ro,rn,ink,style in inline])
        if p["wrap"]:
            md+=["### Line wrapping",""]
            affected=sorted({i for ol,on,nl,nn,_,_ in p["wrap"] for i in (ol,on,nl,nn)})
            md+=table(["Physical line","Published","Rebuilt"],[[f"L{i}",code(display(p["original"][i-1]["text"])),
                      code(display(p["rebuilt"][i-1]["text"]))] for i in affected])
        lead=[z for z in p["leading"] if abs(z[2]-z[3])>=.05]
        if lead:
            md+=["### Vertical space between consecutive baselines",""]
            md+=table(["Physical rows","Published pt","Rebuilt pt","Δ pt"],[
                [f"L{i-1} → L{i}",n(old),n(new),n(new-old)] for i,_,old,new in lead])
        pos=[s for s in p["positions"] if max(abs(v) for v in s[7:13])>=.05]
        if pos:
            md+=["### Positions of aligned lines","",
                 "The x and y columns give the first character’s horizontal origin and the line baseline. The Δx range covers all aligned characters in that row pair. A rewrapped row can occupy two entries.",""]
            md+=table(["Published → rebuilt line","Published x/y, pt","Rebuilt x/y, pt","Δx min…max, pt","Δy min…max, pt","Δ effective size min…max, pt"],
                     [[location(s[0],s[1]),n(s[3])+" / "+n(s[5]),n(s[4])+" / "+n(s[6]),
                       n(s[7])+" … "+n(s[8]),n(s[9])+" … "+n(s[10]),n(s[11])+" … "+n(s[12])] for s in pos])
        if p["gaps"]:
            md+=["### Horizontal advances differing by at least 0.05 pt","",
                 "Each entry measures the distance between two successive aligned nonspace character origins on the same line. The measurement includes the first character’s width and any intervening blank space.",""]
            rows=[]
            for ol,nl,oc,oc2,nc,nc2,ca,cb,old,new,space in p["gaps"]:
                chars=p["original"][ol-1]["glyphs"]
                context="".join((g[9] if i else "")+g[0] for i,g in enumerate(chars[max(0,oc-7):oc2+6]))
                rows.append([f"{location(ol,nl)} · {oc}–{oc2} / {nc}–{nc2}",code(display(context)),
                             "yes" if space else "no",n(old),n(new),n(new-old)])
            md+=table(["Line · glyphs old / new","Context","Includes blank space","Published pt","Rebuilt pt","Δ pt"],rows)
    return "\n".join(md).rstrip()+"\n"



def listing_rows(record, side):
    return {row["source"]: (page["number"], row) for page in record["pages"]
            for row in page[side] if row["source"]}


def write_current_reports(corpus, out):
    index = ["# Published PDFs and revised manuscripts", "",
             "The page sheets place the publication, the revised PDF and a 144 dpi difference mask side by side. "
             "Each paper’s report lists text and color changes, listing indentation and the baseline positions of moved listings. "
             "The compressed measurements retain every glyph, its font, color and coordinates, every physical row and the exact pixel mask.",
             "", "[Page comparison](page-comparison.pdf) · [Proofreading record](../prose-review.md) · "
             "[First Markdown edition](../differences/README.md)", ""]
    overview = []
    for name, record in corpus.items():
        title = TITLES[name]
        old = listing_rows(record, "original")
        new = listing_rows(record, "rebuilt")
        if old.keys() != new.keys():
            raise ValueError(f"{name}: source lines differ between the two listing inventories")
        listing_changes = []
        indents = code_changes = 0
        for line, (a, before) in old.items():
            b, after = new[line]
            moved = a != b or abs(before["baseline"] - after["baseline"]) >= .05
            indent = abs(before["indent_columns"] - after["indent_columns"]) >= .01
            changed = before["code"] != after["code"]
            indents += indent
            code_changes += changed
            if moved or indent or changed:
                link = f"[{line}](../../{record['source']}#L{line})"
                listing_changes.append([link, f"{a} · {before['line']}", f"{b} · {after['line']}",
                                        f"{before['indent_columns']:.3f} → {after['indent_columns']:.3f}",
                                        f"{before['baseline']:.3f} → {after['baseline']:.3f}",
                                        code(before["code"]) if changed else "", code(after["code"]) if changed else ""])
        pages = record["pages"]
        pixel_count = sum(p["changed_pixels"] for p in pages)
        counts = record["page_counts"]
        edition_pages = f"{counts['original']} / {counts['rebuilt']}"
        overview.append([f"[{title}]({name}.md)", edition_pages, len(old), indents, code_changes, f"{pixel_count:,}"])
        md = [f"# {title}", "",
              f"[Published PDF](../../published/{record['reference']}) · [Revised PDF](../../pdf/kotlin_{name}.pdf) · "
              f"[Per-glyph measurements and pixel masks]({name}.json.gz)", "",
              f"The published and revised editions have {edition_pages} pages. The comparison covers {len(old)} "
              f"nonblank listing lines. Leading indentation changes on {indents} lines and internal spacing or text changes on {code_changes}.", "",
              "## Listings", "",
              "The rows below include line moves of at least 0.05 pt and changes to displayed characters, column spacing "
              "or leading indentation. Baselines are measured from the top of the page. Internal spaces are retained in the measurement file.", ""]
        md += table(["Source line", "Published page · line", "Revised page · line", "Initial column",
                     "Baseline, pt", "Published changed text", "Revised changed text"], listing_changes)
        for p in pages:
            num = p["number"]
            md += [f"## Page {num}", "", f"{p['changed_pixels']:,} of {p['pixels']:,} pixels differ. "
                   f"[Page sheet](page-comparison.pdf#page={p['plate']})", ""]
            if p["word_edits"]:
                md += ["### Text", "",
                       "These are runs of words from the two PDFs in reading order on this numbered page. "
                       "A row can also reflect a line-end hyphen, a footnote or text moving onto another page. "
                       "The raw measurements include punctuation and per-character edits. [Proofreading record](../prose-review.md)", ""]
                md += table(["Published", "Revised"], [(code(" ".join(a)), code(" ".join(b))) for a,b in p["word_edits"]])
            styles = [z for z in p["styles"] if any(x in {"inline code", "code block", "display example"}
                                                      for x in z[5:7])]
            if styles:
                md += ["### Code highlighting", ""]
                md += table(["Published / revised line · glyph", "Text", "Published use", "Revised use",
                             "Published font and RGB", "Revised font and RGB"],
                            [[f"{x} / {y} · {c} / {d}", code(display(value)), a, b, face(f,col), face(h,rgb)]
                             for x,y,c,d,value,a,b,f,col,h,rgb in styles])
            md += [f"The measurement file records {len(p['gaps'])} adjacent-glyph spacing changes of at least 0.05 pt "
                   f"and {len(p['wrap'])} aligned line-break changes on this page. Both editions’ exact glyph positions "
                   "and row baselines are included.", ""]
            if p["text_edits"] or p["gaps"] or p["wrap"]:
                md += ["<details><summary>Character edits, line breaks, and measured spacing</summary>", ""]
                if p["text_edits"]:
                    md += table(["Change", "Published line", "Published characters", "Revised line", "Revised characters"],
                                [[action, a[0] or "—", code(display(a[2])), b[0] or "—", code(display(b[2]))]
                                 for action,a,b in p["text_edits"]])
                if p["wrap"]:
                    md += table(["Published rows", "Revised rows", "Before boundary", "After boundary"],
                                [[f"{a} → {b}", f"{x} → {y}", code(left), code(right)]
                                 for a,b,x,y,left,right in p["wrap"]])
                if p["gaps"]:
                    md += table(["Published / revised line", "Glyph positions, published / revised", "Adjacent glyphs",
                                 "Contains a space", "Published advance, pt", "Revised advance, pt"],
                                [[f"{a} / {b}", f"{c}–{d} / {e}–{f}", code(g+" · "+h), "yes" if blank else "no",
                                  n(old_gap), n(new_gap)]
                                 for a,b,c,d,e,f,g,h,old_gap,new_gap,blank in p["gaps"]])
                md += ["</details>", ""]
            shifted = [r for r in p["positions"] if any(abs(v) >= .05 for v in r[7:13])]
            if shifted:
                md += ["<details><summary>Positions of aligned rows</summary>", ""]
                md += table(["Published / revised line", "Aligned glyphs", "First x, published / revised (pt)",
                             "Baseline y, published / revised (pt)", "Minimum / maximum horizontal movement (pt)"],
                            [[f"{a} / {b}", count, f"{n(x)} / {n(xx)}", f"{n(y)} / {n(yy)}",
                              f"{n(lo)} / {n(hi)}"] for a,b,count,x,xx,y,yy,lo,hi,*_ in shifted])
                md += ["</details>", ""]
        (out/(name+".md")).write_text("\n".join(md).rstrip()+"\n", encoding="utf-8")
    index += table(["Paper", "Pages, published / revised", "Listing lines", "Changed indents",
                    "Changed listing text or internal spaces", "Changed pixels"], overview)
    index += ["A pixel counts when any RGB channel differs. A blank panel represents a page present in only one edition. "
              "Page and line numbers are one-based. Each measurement file contains the original and revised glyph arrays, "
              "including mapped Unicode, measured and interpreted x positions, baseline y, typeface, size, RGB, role and bounding box. "
              "Listings are matched by manuscript line even if they move between pages. [Measurement format](../differences/README.md#how-to-read-the-measurements)", "",
              "Regenerate with the following commands from the repository root.", "",
              "\x60\x60\x60sh", "python tools/compare_pdfs.py --built-dir papers/pdf --require report --output papers/verification/current.json",
              "python tools/audit_pdfs.py --edition current -o papers/verification/current-differences", "\x60\x60\x60", ""]
    (out/"README.md").write_text("\n".join(index), encoding="utf-8")


def write_reports(corpus,out):
    for name,record in corpus.items():
        (out/(name+".md")).write_text(paper_report(record),encoding="utf-8")
    all_counts=Counter()
    for record in corpus.values():
        all_counts.update(status_counts(record))
    index=[
        "# Differences between the published and rebuilt Kotlin PDFs","",
        "This is the audit of the first Markdown edition. Its sources and PDFs are archived here so that page, line and glyph references remain reproducible. [Archived inputs](baseline/) · [Current papers and PDFs](../../README.md)","",
        f"The 13 pairs contain {all_counts['pages']} pages and {all_counts['fences']} fenced examples. "
        "Page counts and dimensions agree throughout. At 144 dpi, 42 pages differ. Distributed Kotlin page 4 matches every RGB pixel. "
        f"Across all pages, {all_counts['pixel']:,} of {all_counts['area']:,} pixels differ "
        f"({100*all_counts['pixel']/all_counts['area']:.3f}%). "
        "[View all 43 pages side by side with their difference masks](page-comparison.pdf)","",
        "## Wording and code","",
        "The running prose has the same words throughout. A word-boundary and case-sensitive comparison isolated one difference in the word-character stream, the two digits in an inline mathematical identifier. The following printed changes account for the differences beyond wrapping, spacing and styling.","",
        "- **Academic Kotlin, page 3.** The published declaration reads `structure Module<R : Rig, this M> : AbMonoid<M>(::plus) { … }`. The rebuilt declaration ends at `(::plus)`. The published proof name “Pythagoras’ Theorem” gains two printed backticks and an ASCII apostrophe. The middle multiplication dot changes its mapped character from U+22C5 to U+00B7. The digits in `△A₁B'A₂` change from lowered mathematical digits to Unicode subscript characters. Five Logix circle signs change typeface and their PDF character mapping becomes U+25EF. The original circles are visible even though copying their glyphs produces U+0A37. [Exact lines and symbols](academic.md#page-3)",
        "- **Structured resource management, page 4.** The published inline expression reads `(w as? Writer.Open)^?.close()`. The rebuilt expression reads `(w as? Writer.Open)?.close()`. The caret is visible in the original. [Page 4 comparison](confinement.md#page-4)",
        f"- **Footnotes.** {all_counts['markers']} superscript callouts move from after punctuation to before it, ten across a period and seven across a comma. All the marker numbers and punctuation characters survive. In the purity paper the original sequence `functions..²` becomes `functions.².`. The page, line, marker number and surrounding text for each move appear below.","",
    ]
    marks=[]
    for key,r in corpus.items():
        for pg in r["pages"]:
            for row,num,punct,old,new in note_markers(pg):
                marks.append([f"[{TITLES[key]}]({key}.md#page-{pg['number']})",f"{pg['number']} · L{row}",num,code(old),code(new)])
    index+=table(["Paper","Page · line","Marker","Published","Rebuilt"],marks)
    index+=["## Indentation, highlighting and spacing","",
        "- **Indentation.** All 821 nonblank listing lines begin at exactly the same measured x coordinate in both editions. This includes 811 lines of Kotlin and 10 lines of plain-text display examples. The distance between successive nonblank baselines inside each listing also agrees to within 0.05 pt. Each rebuilt listing was checked against its manuscript. On Academic page 3 the thin space followed by a space after `◯OR` occupies two display columns. Leading indentation, alignment inside a line, and vertical placement have separate measurements.",
        "- **Internal spaces.** In the five Dependency Injection lines, six Structured resource management lines and fourteen Resources, lifecycles, and structured concurrency lines that differ, each rebuild loses exactly one interior space. Of those 25 losses, 24 follow `//` and one is in the column gap after `*/`. Academic page 1 has eight spaces following `::unaryMinu` in the original and nine in the rebuild. Both editions print `::unaryMinu`. All 31 listing lines with changed characters or column spacing are printed in full in their paper reports. [Dependency Injection](deps.md) · [Structured resource management](confinement.md) · [Resources, lifecycles, and structured concurrency](objects-nominal.md) · [Academic Kotlin](academic.md)",
        "- **Font and token color.** Every original embeds JetBrains Mono 2.242 and every rebuild embeds 2.304. Across aligned characters there are 387 contiguous listing passages with a font-face or RGB change. For example, Academic `plus` after `def` changes from black `#000000` to blue `#0000FF`. Its recognized comments use italic teal `#3D7A7A`. The expression identifier `file` in the objects examples changes from regular black to bold green `#008000`. Startup has no face-name or color changes at all. All of its 23,838 changed pixels fall in the glyph regions of listings, inline code or the author link. [Academic Kotlin](academic.md) · [Objects](objects.md) · [Startup](startup.md)",
        "- **Inline code.** In Literate Kotlin, two inline `set` occurrences, `def` and `fun` lose their bold green highlighting. Seven black inline pipeline triangles change from DejaVu Sans Mono to JetBrains Mono. In the older declarative paper, one `def` and one pipeline triangle undergo those same changes. In the nominal objects paper, `zero` changes from monospaced to roman, and `using var` and `C#` lose boldface. Two additional passages that were plain roman URLs become blue monospaced hyperlinks. Each paper report also lists the inline regions whose pixels change while the face-name and color agree. [Literate](literate.md) · [Older declarative edition](declarative-2025.md) · [Nominal objects](objects-nominal.md)",
        "- **Wrapping.** Three pages redistribute words across line breaks. They are Objects page 3, Type providers page 2 and Nominal objects page 7. The reports print the affected physical lines side by side. [Objects](objects.md#page-3) · [Type providers](meta.md#page-2) · [Nominal objects](objects-nominal.md#page-7)",
        "- **Vertical spacing.** Distributed page 1 retains the title position and moves the subtitle, byline and opening paragraph up 3.985 pt. The title-to-subtitle distance shrinks from 21.918 to 17.933 pt. This page has the largest pixel difference, 8.046%. Nominal objects page 1 increases the two successive bullet baseline gaps from 11.955 pt to 17.932 and 17.933 pt. Its first example moves down about 11.955 pt. The footnote on Structured resource management page 4 moves down 10.945 pt, and its horizontal rule moves down 10.944 pt. [Distributed](distributed.md#page-1) · [Nominal objects](objects-nominal.md#page-1) · [Structured resource management](confinement.md#page-4)","",
        "## Complete differences by paper","",
        "Eleven vector paths move on eight pages. Seven paths are footnote rules. The other four make up the ORCID iD graphics on two title pages. All embedded image records agree. Twenty-one pages have changes to hyperlink rectangles or destinations. The tables give both rectangles and the recorded destination coordinates.","",
        "Each report includes the page and physical line of the difference, exact source-line links for changed listings, old and new foreground colors, positions in PDF points, changes to link targets and the source and output font inventories.",""]
    table_rows=[]
    for key,record in corpus.items():
        c=status_counts(record)
        table_rows.append([f"[{TITLES[key]}]({key}.md)",c["pages"],c["listing_lines"],c["indent"],c["code_changes"],
                           c["style"]-c["inline_style"],c["inline_style"],c["markers"],f"{100*c['pixel']/c['area']:.3f}%"])
    index+=table(["Edition","Pages","Listing lines","Changed starts","Changed listing text or internal columns",
                  "Listing style runs","Other style runs","Moved markers","Changed pixels"],table_rows)
    index+=["## How to read the measurements","",
        "The comparison uses the 13 original files in the publication directory and verifies both editions against their recorded SHA-256 values. The six additional outputs with no corresponding original PDF are the Families and Indexed drafts, the later Declarative Kotlin edition, Type-level lifecycle safety, the slides and the Common Syntax sketch. Their Overleaf ZIPs contain source files only. The four root-level PDFs in the checkout are earlier 2024 revisions. [Catalog](../../catalog.json) · [Archived originals](../../published/)","",
        "A physical line label such as L14 starts again on each page. Superscript callouts belong to the body line carrying them. The styled-passage tables give one-based nonspace glyph positions within that line. The code comparisons use the measured monospaced column grid. Blank space inferred from glyph positions describes what the page displays. A PDF generally cannot establish whether the author typed tabs or spaces.","",
        "Text, drawing bounds and link rectangles use PDF points (1/72 inch) from the top left. Positive y amounts move down. The separate named-destination columns retain the PDF’s native coordinates. The human-readable spacing tables use a 0.05 pt cutoff and round to 0.001 pt. The compressed measurements retain the individual coordinates at the precision MuPDF returns, including smaller changes. They also retain actual and interpreted glyph origins, text-extraction spaces, effective font sizes, color values and the exact binary pixel mask for every page. In the 144 dpi masks, any RGB-channel change counts, including antialiasing differences. Pixel regions use the union of both editions’ glyph boxes padded by 0.5 pt. Overlaps are assigned to listings first, then inline code, then monospaced links. Counts describe the location of the change.","",
        "The original embedded JetBrains Mono uses an empty glyph mapped to a caret for some multicolumn operators. The rebuild has a corresponding empty glyph. The analysis checks the actual TrueType outline offsets before omitting any such caret from the character stream. A caret with ink survives the check. The compared PDFs also change container version from 1.5 to 1.7 and producer from LuaTeX 1.18.0 to 1.24.0. Each paper report records other file-level differences.","",
        "The page comparison PDF preserves the original and rebuilt pages as vector content. Its third column shows all differing pixels in magenta over a pale original. The inspection used PyMuPDF 2.2 with MuPDF 1.28.6 and Pillow 13.0.0. To regenerate this snapshot from the repository root, run the following with those packages installed. [Measurement field definitions](format.md)","",
        "```sh","python tools/audit_pdfs.py -o build/pdf-audit","```",""]
    (out/"README.md").write_text("\n".join(index),encoding="utf-8")
    (out/"format.md").write_text(FORMAT,encoding="utf-8")


FORMAT="""# Measurement files

Each paper’s gzip-compressed JSON contains both file identities, both SHA-256 values and the ordered list of pages. The two file records contain PDF metadata, byte lengths, cross-reference slot counts, trailer dictionaries, embedded font names and program hashes, font versions where readable, hyperlinks, bookmark destinations, vector drawing geometry and image information.

Each page contains its point dimensions, raster DPI, mask bounding box in pixel coordinates, changed-pixel count and a Base64 PNG in `mask_png`. A white mask pixel differs in at least one RGB channel. Rows and glyphs in `original` and `rebuilt` retain the underlying measurements.

| Field | Array layout or interpretation |
| --- | --- |
| Row | One-based line, nominal baseline, displayed text, manuscript source line, fence number and language, measured code cells, indentation in columns, cell width and glyphs. Null source and fence indicate running text. |
| `glyphs` | Character, raw x and y origin, raw right bounding edge, logical x on the monospaced grid when applicable, embedded face, effective size, foreground RGB, role, preceding displayed gap, synthetic-character flag, preceding gap from text extraction or span separation before grid adjustment, and raw bounding box. |
| `opcodes` | SequenceMatcher operation, start and end in the original nonspace character stream, start and end in the rebuilt stream. Half-open zero-based offsets. Concatenate the original or rebuilt row glyphs to reconstruct each stream. |
| `text_edits` | Operation and contextual excerpts on each side. Each excerpt gives its physical line, preceding context, changed text and following context. The original Logix circle maps to U+0A37. The Markdown reports display a circle in code examples. |
| `word_edits` | Original and rebuilt runs of Unicode word tokens for each mismatch. Case and boundaries are preserved. Superscript footnote numbers are separated from the preceding word. |
| `styles` | Original line, rebuilt line, original and rebuilt starting nonspace glyph positions, matched text, original and rebuilt roles, original face and RGB, rebuilt face and RGB. A range ends at the next unmatched character, line boundary or change of styling. Its length includes text-internal spaces. |
| `inline` | Original and rebuilt line, starting glyph on both sides, text, both roles, whether the union bounding rectangle contains a changed pixel, whether any aligned character changes face name or RGB. |
| `blocks` | Original and rebuilt line, manuscript source line, fence number, language, two indents in cells, two displayed text strings, two first-character x values and two baselines. |
| `leading` | Target line on both sides and the old/new distance from the previous physical baseline. |
| `positions` | Original and rebuilt line, matched glyph count, both line-start x values, both baselines, min/max Δx, min/max Δy and min/max effective-size change over aligned glyphs. |
| `gaps` | Original and rebuilt line, original starting and ending glyph index, rebuilt starting and ending glyph index, both characters, both origin-to-origin distances and whether a display space intervenes. Listed from 0.05 pt. All smaller distances can be calculated from the raw glyph arrays. |
| `wrap` | Original rows on either side of the boundary, corresponding rebuilt rows and two excerpts. |
| `pixel_regions` | Disjoint pixel counts for listing glyph regions, inline-code regions, monospaced links and the remainder of the page. |
| `fences` | Fence number, language, first and last nonblank source line and average text-match score. The match is monotonic in manuscript order. |
"""
