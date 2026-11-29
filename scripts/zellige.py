"""Honim House — original vektor zellige naqsh (stok rasmsiz). SVG fayllar yaratadi."""
import math, random, os, sys
OUT = sys.argv[1]
RED, YEL, GRN, SKY, BLU, OCH, INK, CREAM, ORG = '#E1262B', '#F5C11B', '#0F9D6C', '#3FB0DE', '#1F3D9C', '#C77F26', '#141414', '#FFFDF4', '#F08A1C'

def P(cx, cy, r, a):
    t = math.radians(a - 90); return cx + r * math.cos(t), cy + r * math.sin(t)

def star(cx, cy, ro, ri, n=8, rot=0):
    pts = []
    for i in range(2 * n):
        r = ro if i % 2 == 0 else ri
        x, y = P(cx, cy, r, rot + i * 180 / n)
        pts.append(f'{x:.2f},{y:.2f}')
    return 'M' + ' L'.join(pts) + 'Z'

def petal(cx, cy, r0, r1, w, a):
    """Uchli barg (kite): markazdan r0..r1 masofada, kengligi w"""
    x0, y0 = P(cx, cy, r0, a); x1, y1 = P(cx, cy, r1, a)
    xm, ym = P(cx, cy, (r0 + r1) * 0.55, a)
    nx, ny = math.cos(math.radians(a)), math.sin(math.radians(a))
    return f'M{x0:.2f},{y0:.2f} L{xm + nx*w:.2f},{ym + ny*w:.2f} L{x1:.2f},{y1:.2f} L{xm - nx*w:.2f},{ym - ny*w:.2f}Z'

def ring(cx, cy, r, n, size, color, shape='circle', rot=0):
    out = []
    for i in range(n):
        a = rot + i * 360 / n
        x, y = P(cx, cy, r, a)
        if shape == 'circle': out.append(f'<circle cx="{x:.2f}" cy="{y:.2f}" r="{size}" fill="{color}"/>')
        elif shape == 'star': out.append(f'<path d="{star(x, y, size, size*0.45, 4, a)}" fill="{color}"/>')
        elif shape == 'oct': out.append(f'<path d="{star(x, y, size, size*0.82, 8, 22.5)}" fill="{color}"/>')
        elif shape == 'kite': out.append(f'<path d="{petal(cx, cy, r - size, r + size, size*0.55, a)}" fill="{color}"/>')
    return ''.join(out)

def medallion(cx, cy, R):
    """Markaziy medalyon: yashil halqa, qora tishli chegara, ko'k barglar, qizil markaz"""
    s = []
    s.append(ring(cx, cy, R * 0.93, 24, R * 0.075, GRN, 'kite'))
    s.append(ring(cx, cy, R * 0.93, 24, R * 0.03, SKY, 'circle', 7.5))
    s.append(f'<circle cx="{cx}" cy="{cy}" r="{R*0.80}" fill="{INK}"/>')
    s.append(ring(cx, cy, R * 0.80, 32, R * 0.045, INK, 'oct'))
    s.append(f'<circle cx="{cx}" cy="{cy}" r="{R*0.72}" fill="{CREAM}"/>')
    s.append(''.join(f'<path d="{petal(cx, cy, R*0.20, R*0.69, R*0.045, i*360/28)}" fill="{BLU}"/>' for i in range(28)))
    s.append(f'<circle cx="{cx}" cy="{cy}" r="{R*0.21}" fill="{ORG}"/>')
    s.append(f'<circle cx="{cx}" cy="{cy}" r="{R*0.16}" fill="{RED}"/>')
    s.append(ring(cx, cy, R * 0.185, 16, R * 0.018, YEL))
    return ''.join(s)

def rosette_red(cx, cy, R):
    s = [ring(cx, cy, R * 0.88, 16, R * 0.12, SKY, 'circle'),
         f'<circle cx="{cx}" cy="{cy}" r="{R*0.74}" fill="{CREAM}"/>',
         ''.join(f'<path d="{petal(cx, cy, R*0.30, R*0.70, R*0.09, i*360/16)}" fill="{RED}"/>' for i in range(16)),
         ''.join(f'<path d="{petal(cx, cy, R*0.30, R*0.52, R*0.05, i*360/16 + 11.25)}" fill="{YEL}"/>' for i in range(16)),
         f'<circle cx="{cx}" cy="{cy}" r="{R*0.28}" fill="{YEL}"/>',
         f'<circle cx="{cx}" cy="{cy}" r="{R*0.19}" fill="{GRN}"/>']
    return ''.join(s)

def rosette_sun(cx, cy, R):
    s = [f'<path d="{star(cx, cy, R, R*0.78, 8, 0)}" fill="{INK}"/>',
         f'<path d="{star(cx, cy, R*0.9, R*0.72, 8, 22.5)}" fill="{BLU}"/>',
         f'<circle cx="{cx}" cy="{cy}" r="{R*0.68}" fill="{CREAM}"/>',
         ''.join(f'<path d="{petal(cx, cy, R*0.22, R*0.64, R*0.11, i*360/12)}" fill="{YEL}"/>' for i in range(12)),
         ''.join(f'<path d="{petal(cx, cy, R*0.22, R*0.46, R*0.06, i*360/12 + 15)}" fill="{OCH}"/>' for i in range(12)),
         f'<circle cx="{cx}" cy="{cy}" r="{R*0.2}" fill="{BLU}"/>']
    return ''.join(s)

def flower(cx, cy, R):
    s = [ring(cx, cy, R * 0.92, 12, R * 0.07, SKY),
         ''.join(f'<path d="{petal(cx, cy, R*0.22, R*0.82, R*0.13, i*45)}" fill="{RED}"/>' for i in range(8)),
         ''.join(f'<path d="{petal(cx, cy, R*0.50, R*0.80, R*0.05, i*45 + 22.5)}" fill="{YEL}"/>' for i in range(8)),
         f'<path d="{star(cx, cy, R*0.26, R*0.18, 8, 0)}" fill="{GRN}"/>']
    return ''.join(s)

def gstar(cx, cy, r, color=GRN, dot=RED):
    return (f'<path d="{star(cx, cy, r, r*0.55, 8, 22.5)}" fill="{color}"/>'
            f'<circle cx="{cx:.2f}" cy="{cy:.2f}" r="{r*0.32:.2f}" fill="{CREAM}"/><circle cx="{cx:.2f}" cy="{cy:.2f}" r="{r*0.15:.2f}" fill="{dot}"/>')

def tile_h(W=280, H=260):
    """Gorizontal takrorlanadigan zich plitka (chap va o'ng chekkalari ulanadi)"""
    cy = H / 2; s = []
    q = W / 4
    # oxra tasmalar (strapwork) — to'liq olti burchakli panjara
    lines = []
    for x0 in (0, 2*q, 4*q):
        lines += [((x0, cy), (x0 + q, 26)), ((x0, cy), (x0 + q, H - 26)), ((x0, cy), (x0 - q, 26)), ((x0, cy), (x0 - q, H - 26))]
    for x in (q, 3*q):
        lines += [((x, 26), (x, -40)), ((x, H - 26), (x, H + 40))]
    for (a, b) in lines:
        s.append(f'<line x1="{a[0]}" y1="{a[1]}" x2="{b[0]}" y2="{b[1]}" stroke="{OCH}" stroke-width="9" stroke-linecap="round"/>')
        s.append(f'<line x1="{a[0]}" y1="{a[1]}" x2="{b[0]}" y2="{b[1]}" stroke="{INK}" stroke-width="2" stroke-dasharray="3 9" stroke-linecap="round"/>')
    # yirik elementlar
    for x in (0, 4*q):
        s.append(ring(x, cy, 66, 18, 7, GRN, 'kite', 10)); s.append(rosette_red(x, cy, 58))
    s.append(ring(2*q, cy, 92, 24, 6.5, INK, 'oct')); s.append(ring(2*q, cy, 92, 24, 3, SKY, 'circle', 7.5))
    s.append(medallion(2*q, cy, 82))
    for x in (q, 3*q):
        s.append(ring(x, 26, 40, 12, 4, SKY)); s.append(rosette_sun(x, 26, 33))
        s.append(ring(x, H - 26, 40, 12, 4, SKY)); s.append(rosette_sun(x, H - 26, 33))
        s.append(gstar(x, cy, 19)); s.append(ring(x, cy, 30, 8, 5, INK, 'star', 22.5))
    # oraliqlarni to'ldiruvchi kichik gullar va yulduzlar
    for x in (q/2, 3*q/2, 5*q/2, 7*q/2):
        s.append(flower(x, 14, 17)); s.append(flower(x, H - 14, 17))
        s.append(f'<path d="{star(x, cy - 60, 11, 5, 4, 45)}" fill="{INK}"/>')
        s.append(f'<path d="{star(x, cy + 60, 11, 5, 4, 45)}" fill="{INK}"/>')
        s.append(gstar(x, cy, 9, GRN, YEL))
    for x in (2*q,):
        s.append(gstar(x, 12, 12, GRN, YEL)); s.append(gstar(x, H - 12, 12, GRN, YEL))
    return W, H, ''.join(s)

def svg(w, h, body, bg=CREAM):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}"><rect width="{w}" height="{h}" fill="{bg}"/>{body}</svg>'

def svg_t(w, h, body):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">{body}</svg>'

os.makedirs(OUT, exist_ok=True)
W, H, body = tile_h()
open(f'{OUT}/band.svg', 'w').write(svg(W, H, body))
# ingichka chiziq uchun: plitkaning o'rta qismi
open(f'{OUT}/band-core.svg', 'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 {H/2-60} {W} 120" width="{W}" height="120"><rect y="{H/2-60}" width="{W}" height="120" fill="{CREAM}"/>{body}</svg>')

# vertikal kompozitsiya: markaziy tasma + chetlarda tarqoq bo'laklar
def vertical(w, h, seed=7, band_w=H):
    rnd = random.Random(seed); cx = w / 2; s = []
    # tarqoq bo'laklar
    shapes = []
    for _ in range(int(w * h / 420)):
        x = rnd.uniform(0, w); d = abs(x - cx) - band_w / 2
        if d < -6: continue
        if rnd.random() > max(0.0, 1 - d / (w / 2 - band_w / 2 + 1)) ** 2.2: continue
        y = rnd.uniform(0, h); col = rnd.choice([RED, YEL, GRN, SKY, BLU, OCH, INK, INK]); sz = rnd.uniform(3.5, 9); a = rnd.uniform(0, 360)
        kind = rnd.random()
        if kind < 0.4: shapes.append(f'<path d="{star(x, y, sz, sz*0.5, 4, a)}" fill="{col}"/>')
        elif kind < 0.7: shapes.append(f'<path d="{petal(x, y, 0, sz*2.2, sz*0.6, a)}" fill="{col}"/>')
        else: shapes.append(f'<path d="{star(x, y, sz, sz*0.8, 6, a)}" fill="{col}"/>')
    s.append(''.join(shapes))
    # markaziy tasma: plitkani 90° burib, vertikal takrorlaymiz
    reps = math.ceil(h / W) + 2
    g = ''.join(f'<g transform="translate({cx + H/2},{-W/2 + k*W + (h % W)/2}) rotate(90)">{body}</g>' for k in range(reps))
    s.append(f'<defs><clipPath id="bandclip"><rect x="{cx - band_w/2 + 2}" y="0" width="{band_w - 4}" height="{h}"/></clipPath></defs><g clip-path="url(#bandclip)">{g}</g>')
    return ''.join(s)

open(f'{OUT}/ornament.svg', 'w').write(svg(736, 491, vertical(736, 491)))
open(f'{OUT}/band-vertical.svg', 'w').write(svg(440, 491, vertical(440, 491, seed=11)))
for i in range(4):
    open(f'{OUT}/story-{i+1}.svg', 'w').write(svg(540, 960, vertical(540, 960, seed=20 + i, band_w=H)))

# alohida elementlar (shaffof fon, doira ichida)
def roundel(fn, R=200, pad=6):
    size = 2 * (R + pad); c = size / 2
    return svg_t(size, size, f'<circle cx="{c}" cy="{c}" r="{R+pad}" fill="{CREAM}"/>' + fn(c, c, R))
open(f'{OUT}/medallion.svg', 'w').write(roundel(medallion))
open(f'{OUT}/rosette-red.svg', 'w').write(roundel(rosette_red, 160))
open(f'{OUT}/rosette-sun.svg', 'w').write(roundel(rosette_sun, 120))
open(f'{OUT}/rosette-flower.svg', 'w').write(roundel(flower, 120))
# taom joy-rasmlari: krem fon + xira naqsh + markazda element
for i, fn in enumerate([medallion, rosette_red, rosette_sun, flower]):
    bgv = vertical(800, 800, seed=40 + i, band_w=H * 1.4)
    open(f'{OUT}/dish-{i+1}.svg', 'w').write(svg(800, 800, f'<g opacity=".22">{bgv}</g><circle cx="400" cy="400" r="300" fill="{CREAM}"/>' + fn(400, 400, 285)))
print('ok', sorted(os.listdir(OUT)))
