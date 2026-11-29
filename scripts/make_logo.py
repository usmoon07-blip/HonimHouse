import math, sys, io
import uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

FONT = sys.argv[1]; OUT = sys.argv[2]
font = TTFont(FONT); data = open(FONT, 'rb').read()
# woff -> sfnt bytes for harfbuzz
buf = io.BytesIO(); font.flavor = None; font.save(buf); sfnt = buf.getvalue()
face = hb.Face(sfnt); hfont = hb.Font(face)
upem = face.upem
gs = font.getGlyphSet(); order = font.getGlyphOrder()

def text_path(text, size, cx, baseline):
    b = hb.Buffer(); b.add_str(text); b.guess_segment_properties()
    hb.shape(hfont, b, {"kern": True, "liga": True, "calt": True})
    scale = size / upem
    total = sum(p.x_advance for p in b.glyph_positions) * scale
    x = cx - total / 2
    pen = SVGPathPen(gs)
    for info, pos in zip(b.glyph_infos, b.glyph_positions):
        name = order[info.codepoint]
        tp = TransformPen(pen, (scale, 0, 0, -scale, x + pos.x_offset * scale, baseline - pos.y_offset * scale))
        gs[name].draw(tp)
        x += pos.x_advance * scale
    return pen.getCommands(), total

C = 256
RED, YEL, GRN, SKY, BLU, OCH, INK, CREAM = '#E1262B', '#F5C11B', '#0F9D6C', '#3FB0DE', '#1F3D9C', '#C77F26', '#141414', '#FFFDF4'

def pol(r, a):  # a in degrees, 0 = top
    t = math.radians(a - 90); return C + r * math.cos(t), C + r * math.sin(t)

def star(cx, cy, ro, ri, n=8, rot=0):
    pts = []
    for i in range(2 * n):
        r = ro if i % 2 == 0 else ri
        t = math.radians(rot + i * 180 / n - 90)
        pts.append(f'{cx + r*math.cos(t):.2f},{cy + r*math.sin(t):.2f}')
    return 'M' + ' L'.join(pts) + 'Z'

def petals(cx, cy, dist, rx, ry, n, color, rot=0):
    out = []
    for i in range(n):
        a = rot + i * 360 / n
        out.append(f'<ellipse cx="{cx:.2f}" cy="{cy - dist:.2f}" rx="{rx}" ry="{ry}" fill="{color}" transform="rotate({a:.2f} {cx:.2f} {cy:.2f})"/>')
    return ''.join(out)

def rosette_a(x, y, s=1):  # qizil gul: qizil barglar, sariq halqa, yashil markaz
    return (f'<circle cx="{x}" cy="{y}" r="{27*s}" fill="{SKY}"/>'
            f'<circle cx="{x}" cy="{y}" r="{22*s}" fill="{CREAM}"/>'
            + petals(x, y, 13*s, 4.2*s, 8*s, 12, RED)
            + f'<circle cx="{x}" cy="{y}" r="{8.5*s}" fill="{YEL}"/>'
            f'<circle cx="{x}" cy="{y}" r="{5*s}" fill="{GRN}"/>')

def rosette_b(x, y, s=1):  # ko'k yulduz: sariq barglar, ko'k markaz
    return (f'<path d="{star(x, y, 27*s, 20*s, 8)}" fill="{INK}"/>'
            f'<circle cx="{x}" cy="{y}" r="{18*s}" fill="{CREAM}"/>'
            + petals(x, y, 11*s, 3.8*s, 7*s, 10, YEL) + petals(x, y, 11*s, 2.2*s, 4.5*s, 10, OCH, 18)
            + f'<circle cx="{x}" cy="{y}" r="{5.5*s}" fill="{BLU}"/>')

parts = []
parts.append(f'<circle cx="{C}" cy="{C}" r="254" fill="{CREAM}"/>')
# halqa: 12 ta katta rozetka
for i in range(12):
    x, y = pol(208, i * 30)
    parts.append(rosette_a(round(x, 2), round(y, 2), 1.32) if i % 2 == 0 else rosette_b(round(x, 2), round(y, 2), 1.32))
# oraliqlar: yashil-qora yulduzchalar va havorang nuqtalar
for i in range(12):
    x, y = pol(210, i * 30 + 15)
    parts.append(f'<path d="{star(x, y, 15, 8, 8, 22.5)}" fill="{GRN}"/><circle cx="{x:.2f}" cy="{y:.2f}" r="4.5" fill="{CREAM}"/><circle cx="{x:.2f}" cy="{y:.2f}" r="2.2" fill="{RED}"/>')
    x, y = pol(176, i * 30 + 15); parts.append(f'<path d="{star(x, y, 10, 4, 4, i*30+15)}" fill="{INK}"/>')
    x, y = pol(244, i * 30 + 15); parts.append(f'<path d="{star(x, y, 11, 4.5, 4, i*30+15)}" fill="{OCH}"/>')
    for k in (-1, 1):
        x, y = pol(186, i * 30 + 15 + k * 8); parts.append(f'<circle cx="{x:.2f}" cy="{y:.2f}" r="3" fill="{BLU}"/>')
        x, y = pol(236, i * 30 + 15 + k * 7); parts.append(f'<circle cx="{x:.2f}" cy="{y:.2f}" r="2.6" fill="{RED}"/>')
for i in range(12):
    x, y = pol(250, i * 30); parts.append(f'<path d="{star(x, y, 9, 4, 4, i*30)}" fill="{SKY}"/>')
# ichki krem maydon: 8 qirrali yulduz-medalyon, qora chegara va nuqtalar
parts.append(f'<path d="{star(C, C, 166, 146, 8, 22.5)}" fill="{CREAM}" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>')
parts.append(f'<path d="{star(C, C, 155, 136, 8, 22.5)}" fill="none" stroke="{INK}" stroke-width="1.6" stroke-dasharray="2 6" stroke-linecap="round"/>')
for i in range(8):
    x, y = pol(166, i * 45 + 22.5); parts.append(f'<circle cx="{x:.2f}" cy="{y:.2f}" r="5" fill="{RED}" stroke="{INK}" stroke-width="2"/>')
# bug' (uchta to'lqin) va uchqunlar
steam = ''.join(f'<path d="M{x} 206 c-14 -12 14 -22 0 -36 c-10 -10 6 -18 2 -26" fill="none" stroke="{INK}" stroke-width="6.5" stroke-linecap="round"/>' for x in (240, 258, 276))
spark = lambda x, y, r: f'<path d="M{x} {y-r} Q{x} {y} {x+r} {y} Q{x} {y} {x} {y+r} Q{x} {y} {x-r} {y} Q{x} {y} {x} {y-r}Z" fill="{INK}"/>'
parts.append(steam + spark(222, 158, 8) + spark(296, 150, 9) + spark(305, 182, 5))
# yozuv
d, w = text_path('Honim House', 47, C, 280)
parts.append(f'<path d="{d}" fill="{INK}"/>')
# tovoq (laganda)
parts.append(f'<path d="M160 302 H352" stroke="{INK}" stroke-width="7" stroke-linecap="round"/>'
             f'<path d="M174 310 Q256 362 338 310" fill="none" stroke="{INK}" stroke-width="7" stroke-linecap="round"/>'
             f'<path d="M226 344 H286" stroke="{INK}" stroke-width="6" stroke-linecap="round"/>'
             f'<path d="M262 326 Q300 322 318 314" fill="none" stroke="{INK}" stroke-width="3.5" stroke-linecap="round"/>')

svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">'
       f'<defs><clipPath id="c"><circle cx="{C}" cy="{C}" r="254"/></clipPath></defs>'
       f'<g clip-path="url(#c)">' + ''.join(parts) + '</g>'
       f'<circle cx="{C}" cy="{C}" r="253" fill="none" stroke="{INK}" stroke-width="3" stroke-opacity=".15"/></svg>')
open(OUT, 'w').write(svg)
print('text width', round(w), 'svg bytes', len(svg))
