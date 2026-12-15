"""Typography helpers, run once: python3 scripts/type.py
- outlines the wordmark (her Quentin script 'studio' + Fahkwang 'ZILLAH ATZMON') to SVG paths
- measures shaped advance widths (em) of fit-to-width titles in Fahkwang
- finds the counter (inner hole) of Fahkwang 'O' for the hero window
"""
import json, sys
import uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.recordingPen import RecordingPen
from fontTools.pens.transformPen import TransformPen

FAH = 'public/fonts/fahkwang-400.woff2'
QUE = '.cache/src/quentin.woff2'

def load(path):
    tt = TTFont(path)
    blob = hb.Blob.from_file_path(path) if not path.endswith('woff2') else None
    # harfbuzz needs sfnt bytes: decompress woff2 via fontTools
    import io
    buf = io.BytesIO(); tt.flavor = None; tt.save(buf)
    face = hb.Face(buf.getvalue()); font = hb.Font(face)
    return TTFont(io.BytesIO(buf.getvalue())), font

def shape(font, text):
    b = hb.Buffer(); b.add_str(text); b.guess_segment_properties()
    hb.shape(font, b, {'kern': True, 'liga': True})
    return b.glyph_infos, b.glyph_positions

def outline(tt, font, text, scale, x0, y0):
    """SVG path data of shaped text; y0 = baseline in SVG units (y down)."""
    gs = tt.getGlyphSet(); order = tt.getGlyphOrder()
    infos, poss = shape(font, text)
    x = 0; d = []; xmin = 1e9; xmax = -1e9; ymin = 1e9; ymax = -1e9
    for i, p in zip(infos, poss):
        name = order[i.codepoint]
        pen = SVGPathPen(gs, ntos=lambda v: ('%.1f' % v).rstrip('0').rstrip('.'))
        tp = TransformPen(pen, (scale, 0, 0, -scale, x0 + (x + p.x_offset) * scale, y0 - p.y_offset * scale))
        gs[name].draw(tp)
        d.append(pen.getCommands())
        bp = BoundsPen(gs); gs[name].draw(bp)
        if bp.bounds:
            bx0, by0, bx1, by1 = bp.bounds
            xmin = min(xmin, x0 + (x + bx0) * scale); xmax = max(xmax, x0 + (x + bx1) * scale)
            ymin = min(ymin, y0 - by1 * scale); ymax = max(ymax, y0 - by0 * scale)
        x += p.x_advance
    return ' '.join(d), (xmin, ymin, xmax, ymax), x * scale

def advance(font, upem, text):
    infos, poss = shape(font, text)
    return sum(p.x_advance for p in poss) / upem

def ink(tt, font, text):
    """ink bbox in em of shaped text: x from pen origin, y up from baseline"""
    gs = tt.getGlyphSet(); order = tt.getGlyphOrder(); upem = tt['head'].unitsPerEm
    infos, poss = shape(font, text); x = 0; b = [1e9, 1e9, -1e9, -1e9]
    for i, p in zip(infos, poss):
        bp = BoundsPen(gs); gs[order[i.codepoint]].draw(bp)
        if bp.bounds:
            b = [min(b[0], x + bp.bounds[0]), min(b[1], bp.bounds[1]), max(b[2], x + bp.bounds[2]), max(b[3], bp.bounds[3])]
        x += p.x_advance
    return [v / upem for v in b]

fah_tt, fah = load(FAH); que_tt, que = load(QUE)
F_UPEM = fah_tt['head'].unitsPerEm; Q_UPEM = que_tt['head'].unitsPerEm
CAP = fah_tt['OS/2'].sCapHeight / F_UPEM

# ---------- wordmark ----------
W = 1000.0  # svg width units for ZILLAH ATZMON ink
zb = ink(fah_tt, fah, 'ZILLAH ATZMON')
zs = W / ((zb[2] - zb[0]) * F_UPEM)  # scale font units -> svg units
cap_h = CAP * F_UPEM * zs
# studio: width ~30% of wordmark, centred, baseline just inside the top of the caps
sb = ink(que_tt, que, 'studio')
qs = (0.30 * W) / ((sb[2] - sb[0]) * Q_UPEM)
top_pad = 2
studio_base = top_pad + sb[3] * Q_UPEM * qs          # ink top of the script at the top edge
studio_bottom = studio_base - sb[1] * Q_UPEM * qs     # ink bottom of the script
caps_top = studio_bottom - 0.07 * cap_h               # the script just touches the caps, as in her logo
caps_base = caps_top + cap_h
zd, zbox, _ = outline(fah_tt, fah, 'ZILLAH ATZMON', zs, -zb[0] * F_UPEM * zs, caps_base)
sx = W / 2 - (sb[0] + sb[2]) / 2 * Q_UPEM * qs + 0.01 * W
sd, sbox, _ = outline(que_tt, que, 'studio', qs, sx, studio_base)
H = max(zbox[3], sbox[3]) + 2
wm = {
    'viewBox': f'0 0 {W:.0f} {H:.1f}', 'w': W, 'h': round(H, 1),
    'studio': sd, 'name': zd,
}
svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W:.0f} {H:.1f}" fill="#372B29">'
       f'<path d="{sd}"/><path d="{zd}"/></svg>')
open('public/svg/wordmark.svg', 'w').write(svg)

# ---------- fit-to-width titles (em width of ink, and advance) ----------
titles = ['ZILLAH ATZMON', 'STUDIO', "LET'S TALK", 'WORK WITH US', 'HOTELS', 'SOOS SOUND', 'SOOS', 'SOUND',
          'MIRIAM', 'MERENFELD', 'JEWELRY', 'MIRIAM MERENFELD', 'LOVELAB', 'ANTWERP', 'LOVELAB ANTWERP', 'APOLLO',
          'EVERY', 'BRAND', 'NEEDS', 'A', 'WORLD', 'SELECTED WORK', 'WHAT WE DO']
fit = {}
for t in titles:
    b = ink(fah_tt, fah, t)
    fit[t] = {'adv': round(advance(fah, F_UPEM, t), 4), 'ink': round(b[2] - b[0], 4), 'lsb': round(b[0], 4)}
    # pair kerning after each letter: lines split into per-letter boxes lose it, so it is put back as a margin
    kern = [round(advance(fah, F_UPEM, t[i:i + 2]) - advance(fah, F_UPEM, t[i]) - advance(fah, F_UPEM, t[i + 1]), 4)
            for i in range(len(t) - 1)] + [0]
    if any(kern): fit[t]['kern'] = kern

# ---------- counter of O ----------
gs = fah_tt.getGlyphSet(); cmap = fah_tt.getBestCmap(); gO = cmap[ord('O')]
rp = RecordingPen(); gs[gO].draw(rp)
contours = []; cur = []
for op, args in rp.value:
    if op == 'moveTo': cur = [args[0]]
    elif op in ('lineTo', 'qCurveTo', 'curveTo'): cur += list(args)
    elif op in ('closePath', 'endPath'): contours.append(cur); cur = []
bbs = []
for c in contours:
    xs = [p[0] for p in c if p]; ys = [p[1] for p in c if p]
    bbs.append((min(xs), min(ys), max(xs), max(ys)))
bbs.sort(key=lambda b: (b[2] - b[0]) * (b[3] - b[1]))
inner, outer = bbs[0], bbs[-1]
adv = gs[gO].width
O = {
    'adv': adv / F_UPEM,
    'inner': [round(v / F_UPEM, 4) for v in inner],  # x0,y0,x1,y1 em, y up from baseline
    'outer': [round(v / F_UPEM, 4) for v in outer],
}
json.dump({'cap': CAP, 'asc': fah_tt['hhea'].ascent / F_UPEM, 'desc': -fah_tt['hhea'].descent / F_UPEM,
           'fit': fit, 'O': O, 'wordmark': {'w': W, 'h': round(H, 1)}},
          open('src/content/type.json', 'w'), indent=1)
json.dump(wm, open('src/content/wordmark.json', 'w'))
print('wordmark', W, H, 'cap', CAP)
print('O', O)
for k, v in fit.items(): print(k, v)
