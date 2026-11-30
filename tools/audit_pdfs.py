#!/usr/bin/env python3
"""Reproduce the detailed audit of the checksum-pinned Kotlin publications and rebuilt editions."""

import argparse
import base64
from collections import Counter, defaultdict
from dataclasses import dataclass, field
from difflib import SequenceMatcher
import gzip
import hashlib
import io
import json
import re
import shutil
import statistics
import struct
import unicodedata
from pathlib import Path

import pymupdf
from PIL import Image, ImageChops, ImageDraw

from pdf_audit_report import TITLES, write_reports, write_current_reports

DPI = 144
# Units are PDF points. Round only for compact human-readable reports.
GRID = 4.782
MARGIN = 93.60


def sha(data):
    return hashlib.sha256(data).hexdigest()


def font_info(doc):
    info, blanks = {}, set()
    for p in doc:
        for ref, ext, kind, fullname, *_ in p.get_fonts():
            if ref in info:
                continue
            name = fullname.split("+")[-1]
            raw = doc.extract_font(ref)[3] or b""
            version = ""
            if ext == "ttf" and raw[:4] in (b"true", b"\0\1\0\0"):
                tables = {}
                for i in range(struct.unpack_from(">H", raw, 4)[0]):
                    tag, _, pos, length = struct.unpack_from(">4s3I", raw, 12+16*i)
                    tables[tag] = raw[pos:pos+length]
                tab = tables.get(b"name", b"")
                if tab:
                    _, n, offset = struct.unpack_from(">3H", tab)
                    for i in range(n):
                        platform, _, _, ident, size, pos = struct.unpack_from(">6H", tab, 6+12*i)
                        if ident == 5 and platform in (0, 1, 3):
                            version = tab[offset+pos:offset+pos+size].decode(
                                "mac_roman" if platform == 1 else "utf-16-be", errors="replace")
                            if platform == 3:
                                break
                if name.startswith("JetBrainsMono") and b"loca" in tables:
                    long = struct.unpack_from(">h", tables[b"head"], 50)[0]
                    offsets = [x[0] for x in struct.iter_unpack(">I" if long else ">H", tables[b"loca"])]
                    blanks.update((name, i) for i,(a,b) in enumerate(zip(offsets, offsets[1:])) if a == b)
            info[ref] = dict(font=name, subset=fullname, format=kind, version=version, sha256=sha(raw))
    return list(info.values()), blanks


@dataclass
class Glyph:
    c: str
    x: float
    y: float
    end: float
    font: str
    size: float
    rgb: str
    synthetic: bool
    row: int = -1
    col: int = -1
    vx: float = 0
    role: str = "prose"
    gap: str = ""
    raw_gap: str = ""
    bbox: tuple = ()


@dataclass
class Row:
    y: float
    parts: list = field(default_factory=list)
    chars: list = field(default_factory=list)
    text: str = ""
    page: int = 0
    num: int = 0
    source: int = 0
    fence: int = 0
    lang: str = ""
    code: str = ""
    indent: float = 0
    cell: float = 0


def mono(font):
    return any(w in font for w in ("Mono", "Typewriter", "Symbola"))


def extract_rows(page, blank_glyphs):
    phantom = set()
    for s in page.get_texttrace():
        for u,g,(x,y),_ in s["chars"]:
            if u == 94 and (s["font"],g) in blank_glyphs:
                phantom.add((s["font"],round(x,2),round(y,2)))
    rows = []
    flags = pymupdf.TEXTFLAGS_RAWDICT & ~pymupdf.TEXT_PRESERVE_IMAGES
    for b in page.get_text("rawdict", flags=flags)["blocks"]:
        for ln in b.get("lines", []):
            chars = []
            for s in ln["spans"]:
                for c in s["chars"]:
                    x,y = c["origin"]
                    if c["c"] == "^" and (s["font"],round(x,2),round(y,2)) in phantom:
                        value = "\x00"
                    else:
                        value = c["c"]
                    chars.append(Glyph(value,x,y,c["bbox"][2],s["font"],s["size"],
                                       "#%06X" % s["color"],c.get("synthetic", False),vx=x,bbox=c["bbox"]))
            if not chars or not any(g.c.strip() for g in chars):
                continue
            y = Counter(round(g.y,3) for g in chars if g.c.strip()).most_common(1)[0][0]
            row = next((r for r in rows if abs(r.y-y) < 1.5),None)
            if row is None:
                row=Row(y,page=page.number+1)
                rows.append(row)
            row.parts.append(chars)
    rows.sort(key=lambda r:r.y)
    uris = [a for a in page.get_links() if a["kind"] in (pymupdf.LINK_URI,pymupdf.LINK_LAUNCH)]
    for rnum,r in enumerate(rows):
        r.num = rnum+1
        prev = None
        space = ""
        for part in sorted(r.parts,key=lambda cs:min(g.x for g in cs)):
            first = next((g for g in part if not g.c.isspace()),part[0])
            if prev and first.x-prev.end > max(1.0, first.size*.16) and not space:
                space = " "
            count = left = 0
            first_cell = 0
            for g in part:
                if g.c == "\x00":
                    if not count:
                        first_cell = g.x
                    count += 1
                    left = count+1
                    continue
                if g.c.isspace():
                    space += g.c
                    continue
                if left:
                    g.vx = first_cell + (count+1-left)*g.size*.6
                    left -= 1
                    if not left:
                        count = 0
                g.gap = space if r.chars else ""
                g.raw_gap = g.gap
                if (prev and mono(prev.font) and mono(g.font) and abs(prev.size-g.size)<.05
                        and abs(prev.y-g.y)<.1 and not g.gap.strip(" ")):
                    pitch = prev.size*.6
                    advance = (g.vx-prev.vx)/pitch
                    if 1<=round(advance) and abs(advance-round(advance))<.16:
                        g.gap = " "*(round(advance)-1)
                space = ""
                g.row, g.col = rnum, len(r.chars)
                if mono(g.font):
                    g.role = "inline code"
                    if any(a["from"].x0-1 < g.x < a["from"].x1+1 and
                           a["from"].y0 < g.y < a["from"].y1+2 for a in uris):
                        g.role="monospaced link"
                elif g.font.startswith(("CM","MS","LatinModernMath")):
                    g.role="math"
                r.chars.append(g)
                prev=g
        r.text="".join(g.gap+g.c for g in r.chars)
    return [r for r in rows if r.chars]


def source_fences(source):
    out = []
    mark = None
    for i,line in enumerate(source.splitlines(),1):
        if mark is None:
            opening=re.match(r"^ {0,3}(`{3,}|~{3,})(.*)$",line)
            if opening:
                mark=opening[1]
                language=opening[2].strip() or "text"
                out.append((language,[]))
        elif re.fullmatch(r" {0,3}"+mark[0]+"{"+str(len(mark))+r",}\s*",line):
            mark=None
        elif line.strip():
            out[-1][1].append((i,line))
    return out


def key(text):
    return "".join(unicodedata.normalize("NFKC",text).split())


def tag_fences(rows, source):
    flat=[r for page in rows for r in page]
    text=[key(r.text) for r in flat]
    cursor=0
    mapping=[]
    for number,(lang,lines) in enumerate(source_fences(source),1):
        if not lines:
            continue
        want=[key(t) for _,t in lines]
        anchor=max(range(len(want)),key=lambda i:len(want[i]))
        candidates=[i-anchor for i in range(cursor+anchor,len(text)) if text[i]==want[anchor]]
        if not candidates:
            candidates=list(range(cursor,min(len(text)-len(want)+1,cursor+160)))
        def score(i):
            if i<cursor or i+len(want)>len(text):
                return -1
            return sum(1.0 if a==b else SequenceMatcher(None,a,b,autojunk=False).ratio()
                       for a,b in zip(want,text[i:i+len(want)]))/len(want)
        start=max(candidates,key=score,default=-1)
        if start<0 or (confidence:=score(start))<.68:
            raise ValueError(f"could not locate fence {number}, source line {lines[0][0]}, {want[:2]}")
        for (src,_),r in zip(lines,flat[start:start+len(lines)]):
            r.source,r.fence,r.lang=src,number,lang
            for g in r.chars:
                g.role="code block" if lang!="text" else "display example"
            widths=[g.size*.6 for g in r.chars if g.font.startswith("JetBrainsMono")]
            r.cell=statistics.median(widths) if widths else GRID
            r.indent=(r.chars[0].vx-MARGIN)/r.cell
            previous=None
            pieces=[]
            for g in r.chars:
                if previous:
                    width=previous.size*.6 if previous.font.startswith("JetBrainsMono") else previous.end-previous.x
                    spaces=max(0,round((g.vx-previous.vx-width)/r.cell))
                    pieces.append(" "*spaces)
                pieces.append(g.c)
                previous=g
            r.code="".join(pieces)
        cursor=start+len(lines)
        mapping.append((number,lang,lines[0][0],lines[-1][0],round(confidence,4)))
    return mapping


def dict_glyph(g):
    # Array schema in the index. All numerical measurements retain the parser's precision.
    return [g.c,g.x,g.y,g.end,g.vx,g.font,g.size,g.rgb,g.role,g.gap,int(g.synthetic),g.raw_gap,g.bbox]


def serialize_rows(rows):
    return [dict(line=r.num,baseline=r.y,text=r.text,source=r.source or None,fence=r.fence or None,
                 language=r.lang or None,code=r.code if r.fence else None,
                 indent_columns=r.indent if r.fence else None,cell_width=r.cell if r.fence else None,
                 glyphs=[dict_glyph(g) for g in r.chars]) for r in rows]


def align(a,b):
    ga=[c for r in a for c in r.chars]
    gb=[c for r in b for c in r.chars]
    ta="".join(g.c for g in ga)
    tb="".join(g.c for g in gb)
    opcodes=SequenceMatcher(None,ta,tb,autojunk=False).get_opcodes()
    return ga,gb,opcodes


def file_facts(doc):
    def val(v):
        if isinstance(v, (pymupdf.Rect,pymupdf.Point,pymupdf.Matrix,pymupdf.Quad)):
            return [val(x) for x in v]
        if isinstance(v,bytes):
            return v.hex()
        return v
    fonts,blanks=font_info(doc)
    links=[]
    drawings=[]
    images=[]
    for p in doc:
        images.append([{k:val(v) for k,v in img.items()} for img in p.get_image_info(hashes=True)])
        links.append([{k:val(v) for k,v in a.items() if k not in ("xref","id")} for a in p.get_links()])
        drawings.append([dict(rect=list(d["rect"]),type=d["type"],color=d["color"],fill=d["fill"],
                              width=d["width"],items=[[val(v) for v in item] for item in d["items"]])
                         for d in p.get_drawings()])
    return dict(meta=doc.metadata,fonts=fonts,toc=doc.get_toc(),links=links,
                drawings=drawings,images=images,objects=doc.xref_length(),trailer=doc.pdf_trailer(),
                bookmark_destinations=[[level,title,page,{k:val(v) for k,v in details.items() if k!="xref"}]
                                       for level,title,page,details in doc.get_toc(simple=False)]),blanks


def render_delta(p,q):
    px=[pg.get_pixmap(dpi=DPI,alpha=False) for pg in (p,q)]
    images=[Image.frombytes("RGB",(im.width,im.height),im.samples) for im in px]
    diff=ImageChops.difference(*images)
    red,green,blue=diff.split()
    mx=ImageChops.lighter(ImageChops.lighter(red,green),blue)
    mask=mx.point(lambda x:255 if x else 0)
    return mask


def pixel_regions(mask,rows):
    todo=mask
    counts={}
    for kind,roles in (("listings",{"code block","display example"}),("inline_code",{"inline code"}),
                       ("monospaced_links",{"monospaced link"})):
        region=Image.new("L",mask.size)
        draw=ImageDraw.Draw(region)
        for row in rows:
            for g in row.chars:
                if g.role in roles:
                    x0,y0,x1,y1=g.bbox
                    draw.rectangle((int((min(x0,g.vx)-.5)*DPI/72),int((y0-.5)*DPI/72),
                                    int((x1+.5)*DPI/72),int((y1+.5)*DPI/72)),fill=255)
        selected=ImageChops.darker(region,todo)
        counts[kind]=selected.histogram()[255]
        todo=ImageChops.subtract(todo,selected)
    counts["remainder"]=todo.histogram()[255]
    assert sum(counts.values())==mask.histogram()[255]
    return counts



def group_matches(ga,gb,ops,key_fn):
    groups=[]
    for tag,first,last,other,_ in ops:
        if tag!="equal":
            continue
        prior=None
        for i,j in zip(range(first,last),range(other,other+last-first)):
            g,h=ga[i],gb[j]
            key=key_fn(g,h)
            if key is not None and prior==(key,g.row,h.row):
                groups[-1][1]+=1
                groups[-1][3]+=1
            elif key is not None:
                groups.append([i,i+1,j,j+1,key])
            prior=(key,g.row,h.row) if key is not None else None
    return groups


def wording(ga,gb,ops):
    def excerpt(gs,lo,hi):
        if not gs:
            return [None,"","",""]
        left=gs[max(0,lo-1)] if lo==len(gs) or (lo==hi and lo>0 and gs[lo-1].row!=gs[lo].row) else gs[lo]
        line=left.row
        bef="".join(c.gap+c.c for c in gs[max(0,lo-36):lo] if c.row==line)
        val="".join(("" if i==0 else c.gap)+c.c for i,c in enumerate(gs[lo:hi]))
        aft="".join(c.gap+c.c for c in gs[hi:hi+32] if c.row==line)
        return [left.row+1,bef,val,aft]
    return [[tag,excerpt(ga,i,j),excerpt(gb,k,l)] for tag,i,j,k,l in ops if tag!="equal"]


def fragment(chars):
    return "".join(("" if i==0 else g.gap)+g.c for i,g in enumerate(chars))


def crop_changes(mask, chars):
    px=DPI/72
    rect=(max(0,int((min(g.vx for g in chars)-.4)*px)),
          max(0,int(min(g.y-g.size*.95 for g in chars)*px)),
          min(mask.width,int((max(g.end for g in chars)+.5)*px)+1),
          min(mask.height,int(max(g.y+g.size*.30 for g in chars)*px)+1))
    return mask.crop(rect).getbbox() is not None


def analysis(a,b,mask,first_edition=True):
    ga,gb,ops=align(a,b)
    for rows in (a,b):
        assert all(g.row==i and g.col==j for i,r in enumerate(rows) for j,g in enumerate(r.chars))
    styles=[]
    for i,j,k,l,role in group_matches(ga,gb,ops,lambda g,h:
            (g.role,h.role,g.font,g.rgb,h.font,h.rgb) if (g.font,g.rgb)!=(h.font,h.rgb) else None):
        g,h=ga[i],gb[k]
        styles.append([g.row+1,h.row+1,g.col+1,h.col+1,fragment(ga[i:j]),*role])
    inline=[]
    inline_types={"inline code","monospaced link"}
    for i,j,k,l,role in group_matches(ga,gb,ops,lambda g,h:
                                     (g.role,h.role) if g.role in inline_types or h.role in inline_types else None):
        g,h=ga[i],gb[k]
        inline.append([g.row+1,h.row+1,g.col+1,h.col+1,fragment(ga[i:j]),g.role,h.role,
                       crop_changes(mask,ga[i:j]+gb[k:l]),
                       any((x.font,x.rgb)!=(y.font,y.rgb) for x,y in zip(ga[i:j],gb[k:l]))])
    blocks=[]
    before={r.source:r for r in a if r.source}
    after={r.source:r for r in b if r.source}
    if first_edition and set(before)!=set(after):
        raise ValueError("a code listing crossed a page boundary differently")
    for src,r in before.items():
        if src not in after:
            continue
        t=after[src]
        blocks.append([r.num,t.num,src,r.fence,r.lang,r.indent,t.indent,r.code,t.code,
                       r.chars[0].vx,t.chars[0].vx,r.y,t.y])
    positions=defaultdict(list)
    gap_changes=[]
    wrap=[]
    for tag,i,j,k,l in ops:
        if tag!="equal":
            continue
        prev=None
        for g,h in zip(ga[i:j],gb[k:l]):
            positions[g.row,h.row].append((g,h))
            if prev:
                p,q=prev
                line_old=p.row!=g.row
                line_new=q.row!=h.row
                if line_old!=line_new:
                    wrap.append([p.row+1,g.row+1,q.row+1,h.row+1,
                                 fragment(a[p.row].chars[max(0,p.col-13):p.col+1]),
                                 fragment(a[g.row].chars[g.col:g.col+15])])
                if not line_old and not line_new:
                    old=g.vx-p.vx
                    new=h.vx-q.vx
                    if abs(old-new)>=.05:
                        gap_changes.append([g.row+1,h.row+1,p.col+1,g.col+1,q.col+1,h.col+1,
                                            p.c,g.c,old,new,bool(g.gap or h.gap)])
            prev=g,h
    line_stats=[]
    for (old,new),matches in sorted(positions.items()):
        delta_x=[h.vx-g.vx for g,h in matches]
        delta_y=[h.y-g.y for g,h in matches]
        delta_size=[h.size-g.size for g,h in matches]
        line_stats.append([old+1,new+1,len(matches),a[old].chars[0].vx,b[new].chars[0].vx,
                           a[old].y,b[new].y,min(delta_x),max(delta_x),min(delta_y),max(delta_y),
                           min(delta_size),max(delta_size)])
    # Footnote anchors are superscript LMRoman7 in the body. Spacing them as
    # distinct tokens avoids falsely reading "Elsewhere¹" as the word "Elsewhere1".
    def word_stream(rows):
        result=[]
        for row in rows:
            parts=[]
            for g in row.chars:
                small=g.font.startswith("LMRoman7") and g.c.isdecimal() and g.y<row.y-.8
                parts.extend([g.gap," " if small else "",g.c," " if small else ""])
            result.append("".join(parts))
        return re.findall(r"\w+","\n".join(result))
    wa,wb=word_stream(a),word_stream(b)
    word_edits=[[wa[i:j],wb[k:l]] for tag,i,j,k,l in SequenceMatcher(None,wa,wb,autojunk=False).get_opcodes()
                if tag!="equal"]
    return dict(opcodes=ops,text_edits=wording(ga,gb,ops),word_edits=word_edits,styles=styles,
                inline=inline,blocks=blocks,positions=line_stats,gaps=gap_changes,wrap=wrap)


def pdf_plate(out,doc,rebuilt,pagenum,title,mask,count):
    old=doc[pagenum]
    margin,gutter,head=12,10,48
    w,h=old.rect.width,old.rect.height
    page=out.new_page(width=3*w+2*margin+2*gutter,height=h+head+margin)
    page.insert_text((margin,17),f"{title}   |   Page {pagenum+1}   |   {count:,} changed pixels at {DPI} dpi",
                     fontname="hebo",fontsize=12)
    rects=[pymupdf.Rect(margin+i*(w+gutter),head,margin+i*(w+gutter)+w,head+h) for i in range(3)]
    for rect,heading in zip(rects,("Published","Rebuilt","Changed pixels in magenta on a pale reference")):
        page.insert_text((rect.x0,36),heading,fontname="helv",fontsize=10)
    if old.get_contents():
        page.show_pdf_page(rects[0],doc,pagenum)
    if rebuilt[pagenum].get_contents():
        page.show_pdf_page(rects[1],rebuilt,pagenum)
    if old.get_contents():
        page.show_pdf_page(rects[2],doc,pagenum)
    page.draw_rect(rects[2],color=None,fill=(1,1,1),fill_opacity=.83)
    picture=Image.new("P",mask.size)
    picture.putpalette([255,255,255,209,0,98]+[0]*762)
    picture.paste(1,mask=mask)
    data=io.BytesIO()
    picture.save(data,format="PNG",bits=1,transparency=0)
    page.insert_image(rects[2],stream=data.getvalue(),keep_proportion=False)


def compare_edition(book, spec, facts, old, new, paper, source, ref, first_edition=True):
    counts=(len(old),len(new))
    if len(old)!=len(new):
        if first_edition:
            raise ValueError(f"{paper} has a different page count")
        shorter,longer=sorted((old,new),key=len)
        for i in range(len(shorter),len(longer)):
            rect=longer[i].rect
            shorter.new_page(width=rect.width,height=rect.height)
    refs=[]
    for doc, (_, blank) in zip((old,new),facts):
        pages=[extract_rows(page,blank) for page in doc]
        refs.append((pages,tag_fences(pages,source)))
    (a,am),(b,bm)=refs
    (origfacts,_),(freshfacts,_)=facts
    clean=dict(paper=paper,reference=spec["reference"],source=spec.get("source",paper+".tex"),
               original=origfacts,rebuilt=freshfacts,fences={"original":am,"rebuilt":bm},pages=[])
    if not first_edition:
        clean["page_counts"]={"original":counts[0],"rebuilt":counts[1]}
    for i,(p,q) in enumerate(zip(old,new)):
        if p.rect!=q.rect:
            raise ValueError(f"{paper} page {i+1}: different media dimensions")
        mask=render_delta(p,q)
        diff=analysis(a[i],b[i],mask,first_edition)
        count=mask.histogram()[255]
        if i < min(counts) and ref[paper]["pages"][i]["changed_pixels"]!=count:
            raise ValueError(f"{paper} page {i+1}: pixel comparison disagrees with published audit")
        exact=io.BytesIO()
        mask.convert("1").save(exact,format="PNG")
        if first_edition and len(a[i])!=len(b[i]):
            raise ValueError(f"{paper} page {i+1}: physical row counts differ")
        leading=[[y.num,v.num,y.y-x.y,v.y-u.y] for x,y,u,v in zip(a[i],a[i][1:],b[i],b[i][1:])]
        clean["pages"].append(dict(number=i+1,plate=len(book)+1,changed_pixels=count,pixels=mask.width*mask.height,
                                   dpi=DPI,pixel_regions=pixel_regions(mask,a[i]+b[i]),leading=leading,
                                   mask_png=base64.b64encode(exact.getvalue()).decode("ascii"),
                                   mask_bbox=mask.getbbox(),dimension=list(p.rect),
                                   original=serialize_rows(a[i]),rebuilt=serialize_rows(b[i]),**diff))
        pdf_plate(book,old,new,i,TITLES[paper],mask,count)
    return clean



def run(root,out,first_edition=True):
    papers=root/"papers"
    baseline=papers/"verification/differences/baseline"
    catalog=json.loads((papers/"catalog.json").read_text())
    pinned={}
    for name in (("published","historical") if first_edition else ("current",)):
        pinned.update(json.loads((papers/"verification"/(name+".json")).read_text()))
    out.mkdir(parents=True,exist_ok=True)
    if first_edition and (out/"baseline").resolve()!=baseline.resolve():
        shutil.copytree(baseline,out/"baseline",dirs_exist_ok=True)
    book=pymupdf.open()
    corpus={}
    bookmarks=[]
    for name,spec in catalog.items():
        if "reference" not in spec:
            continue
        old_path=papers/"published"/spec["reference"]
        base=baseline if first_edition else papers
        new_path=base/"pdf"/("kotlin_"+name+".pdf")
        old_hash,new_hash=(sha(p.read_bytes()) for p in (old_path,new_path))
        if old_hash!=spec["sha256"] or new_hash!=pinned[name]["built_sha256"]:
            raise ValueError(f"{name}: input SHA-256 differs from the pinned comparison")
        with pymupdf.open(old_path) as old,pymupdf.open(new_path) as new:
            facts=(file_facts(old),file_facts(new))
            for (f,_),path,checksum in zip(facts,(old_path,new_path),(old_hash,new_hash)):
                f["bytes"]=path.stat().st_size
                f["sha256"]=checksum
            bookmarks.append([1,TITLES[name],len(book)+1])
            source_dir=baseline/"sources" if first_edition else papers
            source=(source_dir/spec.get("source",name+".tex")).read_text(encoding="utf-8")
            record=compare_edition(book,spec,facts,old,new,name,source,pinned,first_edition)
            output=json.dumps(record,ensure_ascii=False,separators=(",",":")).encode()
            (out/(name+".json.gz")).write_bytes(gzip.compress(output,compresslevel=9,mtime=0))
            corpus[name]=record
            print(name,len(record["pages"]),"pages",flush=True)
    book.set_toc(bookmarks)
    book.set_metadata(dict(title="Kotlin PDF comparison",subject="Published, rebuilt, and changed pixels at 144 dpi"))
    book.save(out/"page-comparison.pdf",garbage=4,deflate=True,no_new_id=True)
    book.close()
    return corpus


if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root",type=Path,default=Path(__file__).resolve().parents[1])
    parser.add_argument("-o","--output",type=Path)
    parser.add_argument("--edition",choices=("current","first"),default="first",
                        help="compare the publications with the revised papers or with the archived first Markdown edition")
    args=parser.parse_args()
    first=args.edition=="first"
    output=args.output or args.root/("build/pdf-audit" if first else "build/current-pdf-audit")
    corpus=run(args.root,output,first)
    (write_reports if first else write_current_reports)(corpus,output)
