"""Historia navideña "WESTHILL" (árbol de letras): nieve que cae, foquitos entre las letras,
nieve que se acumula encima de las letras y un banco de nieve abajo que ya existe y va creciendo.

Uso: python3 nieve_westhill.py <imagen_fuente> <salida.mp4> [segundos]
Trabaja a 1080x1920, 30 fps. Las letras se detectan por máscara (blanco puro, poca saturación).
"""
import math
import os
import subprocess
import sys
from multiprocessing import Pool

import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage

W, H, FPS = 1080, 1920, 30
SRC = sys.argv[1]
OUT = sys.argv[2]
SEG = float(sys.argv[3]) if len(sys.argv) > 3 else 12
N = int(SEG * FPS)
rng = np.random.default_rng(7)

base = Image.open(SRC).convert('RGB').resize((W, H), Image.LANCZOS)
A = np.asarray(base).astype(np.float32)
mn, mx = A.min(2), A.max(2)

# ------------------------------------------------------------------ máscara de letras
duro = (mn > 232) & ((mx - mn) < 28)
zona = np.zeros((H, W), bool)
zona[500:1225, 300:800] = True  # árbol WESTHILL (sin la estrella)
zona[1275:1445, 140:945] = True  # pregunta
duro &= zona
duro = ndimage.binary_opening(duro, iterations=1)
cerca = ndimage.binary_dilation(duro, iterations=2)
alfa_letra = np.clip((mn - 196) / 44, 0, 1) * cerca * ((mx - mn) < 40)
LETRAS = Image.fromarray(np.dstack([A, alfa_letra[..., None] * 255]).astype(np.uint8), 'RGBA')

# filas del árbol (para la serie de foquitos)
filas = []
on = duro[:, 300:800].sum(1) > 3
s0 = None
for y in range(500, 1225):
    if on[y] and s0 is None:
        s0 = y
    if not on[y] and s0 is not None:
        if y - s0 > 8:
            xs = np.where(duro[s0:y].any(0))[0]
            filas.append((s0, y, xs.min(), xs.max()))
        s0 = None
print('filas', filas)

# ------------------------------------------------------------------ bordes superiores (donde se posa la nieve)
borde = duro & ~np.roll(duro, 1, axis=0)
borde &= np.roll(duro, -2, axis=0)  # que haya letra debajo (superficie sólida)
lab, nlab = ndimage.label(borde, structure=np.ones((3, 3)))
ey, ex = np.nonzero(borde)
eh = np.zeros(len(ey), np.float32)
idx = lab[ey, ex]
for k in range(1, nlab + 1):
    sel = np.where(idx == k)[0]
    orden = sel[np.argsort(ex[sel])]
    L = len(orden)
    r = (np.arange(L) + 0.5) / L
    taper = np.sin(np.pi * r) ** 0.45 if L > 3 else np.full(L, 0.35)
    if L < 6:
        taper *= 0.55
    eh[orden] = taper
ruido = 0.72 + 0.18 * np.sin(ex * 0.23 + 1.3) + 0.1 * np.sin(ex * 0.61 + ey * 0.1)
HMAX = np.where(ey < 1250, 13.0, 5.0)  # la pregunta sólo lleva una capita ligera
eh = eh * ruido * HMAX
# por columna, superficies (para que los copos se posen)
sup_col = [[] for _ in range(W)]
for y, x, h in zip(ey, ex, eh):
    if h > 2:
        sup_col[x].append(y)
sup_col = [sorted(v) for v in sup_col]


def crece(t):  # 0..1 de acumulación sobre letras (ya hay un poco al inicio)
    return 0.22 + 0.78 * (1 - math.exp(-t / 4.5)) / (1 - math.exp(-SEG / 4.5))


def capas_letras(t):
    g = crece(t)
    h = eh * g
    al = np.zeros((H, W), np.float32)
    prof = np.zeros((H, W), np.float32)
    for k in range(1, 14):
        sel = h > k - 1
        if not sel.any():
            break
        yy, xx = ey[sel] - k, ex[sel]
        v = np.clip(h[sel] - k + 1, 0, 1)
        al[yy, xx] = np.maximum(al[yy, xx], v)
        prof[yy, xx] = np.maximum(prof[yy, xx], k / np.maximum(h[sel], 1))
    al = ndimage.gaussian_filter(al, 0.75)
    # color: blanco arriba, un poco azulado hacia la letra; sombra fina alrededor para que se distinga
    sombra = np.clip(ndimage.gaussian_filter(np.roll(al, 2, axis=0), 2.2) * 0.55 - al, 0, 1)
    tono = 1 - prof  # 1 = pegado a la letra
    r = 236 + 19 * (1 - tono)
    gg = 243 + 12 * (1 - tono)
    b = 252 + 3 * (1 - tono)
    rgba = np.zeros((H, W, 4), np.float32)
    rgba[..., 0] = r
    rgba[..., 1] = gg
    rgba[..., 2] = b
    rgba[..., 3] = al * 255
    som = np.zeros((H, W, 4), np.float32)
    som[..., 0], som[..., 1], som[..., 2] = 40, 70, 120
    som[..., 3] = sombra * 160
    return Image.fromarray(som.astype(np.uint8), 'RGBA'), Image.fromarray(rgba.astype(np.uint8), 'RGBA')


# ------------------------------------------------------------------ banco de nieve de abajo
xs_ = np.arange(W)


def banco_h(t):
    base_h = 48 + 42 * (1 - math.exp(-t / 6)) / (1 - math.exp(-SEG / 6))
    k = base_h / 95
    return base_h + k * (20 * np.sin(xs_ / 95 + 1.1) + 11 * np.sin(xs_ / 41 + 2.3) + 5 * np.sin(xs_ / 17 + 0.4)) + 26 * np.exp(-((xs_ - 860) / 150) ** 2) * k + 18 * np.exp(-((xs_ - 170) / 120) ** 2) * k


BRILLOS = rng.uniform(0, 1, (110, 3))
GRANO = ndimage.gaussian_filter(rng.normal(0, 1, (H, W)).astype(np.float32), 1.2) * 5


def _capa_nieve(h, oscuro):
    sup = H - h
    yy = np.arange(H)[:, None]
    al = np.clip(yy - sup[None, :] + 0.5, 0, 1)
    d = np.clip(yy - sup[None, :], 0, None)
    pend = np.gradient(ndimage.gaussian_filter1d(h, 3))
    luz = np.clip(1 + 0.045 * pend, 0.88, 1.03)[None, :]
    som = np.exp(-d / 30)
    r = (208 + 47 * som) * luz - oscuro
    g = (221 + 34 * som) * luz - oscuro * 0.7
    b = (238 + 17 * som) * np.minimum(luz, 1.0) - oscuro * 0.3
    rgba = np.zeros((H, W, 4), np.float32)
    rgba[..., 0] = r + GRANO
    rgba[..., 1] = g + GRANO
    rgba[..., 2] = b + GRANO
    rgba[..., 3] = al * 255
    return Image.fromarray(np.clip(rgba, 0, 255).astype(np.uint8), 'RGBA'), sup


def banco(t, f):
    h = banco_h(t)
    k = h.mean() / 140
    h2 = h * 0.62 + k * (14 * np.sin(xs_ / 63 + 4.0) + 7 * np.sin(xs_ / 23 + 1.0)) - 4
    atras, sup = _capa_nieve(h, 14)
    frente, sup2 = _capa_nieve(h2, 0)
    yy = np.arange(H)[:, None]
    sh = np.clip(1 - (sup[None, :] - yy) / 18, 0, 1) * (yy < sup[None, :]) * 0.35
    s = np.zeros((H, W, 4), np.uint8)
    s[..., 0], s[..., 1], s[..., 2] = 50, 75, 120
    s[..., 3] = (sh * 255).astype(np.uint8)
    # sombra del banco de enfrente sobre el de atrás
    sh2 = np.clip(1 - (sup2[None, :] - yy) / 14, 0, 1) * (yy < sup2[None, :]) * (yy >= sup[None, :]) * 0.22
    s2 = np.zeros((H, W, 4), np.uint8)
    s2[..., 0], s2[..., 1], s2[..., 2] = 90, 120, 170
    s2[..., 3] = (sh2 * 255).astype(np.uint8)
    capa = Image.alpha_composite(Image.fromarray(s, 'RGBA'), atras)
    capa = Image.alpha_composite(capa, Image.fromarray(s2, 'RGBA'))
    capa = Image.alpha_composite(capa, frente)
    # destellos en la nieve (en capa aparte para que se mezclen bien)
    br = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    dr = ImageDraw.Draw(br)
    for i, (u, v, p) in enumerate(BRILLOS):
        x = int(u * W)
        y = int(sup[x] + 5 + v * (h[x] - 10))
        kk = max(0.0, math.sin(2 * math.pi * (f / 45 + p)))
        if kk > 0.5:
            a = int(255 * (kk - 0.5) / 0.5)
            dr.point([(x, y)], fill=(255, 255, 255, a))
            if kk > 0.8:
                dr.point([(x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)], fill=(255, 255, 255, a // 2))
    capa = Image.alpha_composite(capa, br)
    return capa, sup


# ------------------------------------------------------------------ serie de foquitos (como en un árbol de verdad)
# La serie le da vueltas al árbol de letras por "pisos": por DELANTE va casi horizontal en el espacio entre dos
# renglones (con una curvita natural, vista un poco desde arriba) y por DETRÁS baja un renglón pasando detrás
# de las letras (sólo se asoma entre ellas, más chica y tenue). Pegada a las letras, con un margen chico.
# Foquitos tipo mini incandescente (socket verde, vidrio con filamento y brillo), colgando del cable con
# ángulos naturales, en el orden repetido de una serie real; su luz se derrama sobre las letras.
COLS = [(232, 36, 40), (255, 196, 46), (36, 176, 84), (255, 128, 24), (48, 120, 255)]
CX = 540
MARGEN = 12
centros = [((r0 + r1) / 2, (rx - lx) / 2) for r0, r1, lx, rx in filas]


def medio_ancho(y):
    ys = [c[0] for c in centros]
    ws = [c[1] for c in centros]
    return float(np.interp(y, ys, ws, left=ws[0] * (1 + (y - ys[0]) / 400), right=ws[-1] + (y - ys[-1]) * 0.25)) + MARGEN


# "pisos": arriba (bajo la estrella), entre cada par de renglones y abajo de WESTHILL
pisos = [filas[0][0] - 14]
for i in range(len(filas) - 1):
    pisos.append(filas[i][1] + 5)
pisos.append(filas[-1][1] + 7)

pts_x, pts_y, pts_z = [], [], []


def tramo(y0, y1, delante, n=160):
    u = np.linspace(0, 1, n)
    yy = y0 + (y1 - y0) * u
    w = np.array([medio_ancho(v) for v in yy])
    if delante:  # izquierda -> derecha, se curva hacia abajo al centro
        x = CX - w * np.cos(np.pi * u)
        y = yy + 7 * np.sin(np.pi * u)
        z = np.sin(np.pi * u)
    else:  # derecha -> izquierda por detrás, baja un renglón y se curva hacia arriba
        x = CX + w * np.cos(np.pi * u)
        y = yy - 9 * np.sin(np.pi * u)
        z = -np.sin(np.pi * u)
    return x, y, z


segs = []
for i in range(len(pisos) - 1):
    # detrás: de la derecha del piso i a la izquierda del piso i+1 ; delante: recorre el piso i+1
    segs.append(tramo(pisos[i], pisos[i + 1], False))
    segs.append(tramo(pisos[i + 1], pisos[i + 1] + 3, True))
xs_h = np.concatenate([s_[0] for s_ in segs])
ys_h = np.concatenate([s_[1] for s_ in segs])
prof_h = np.concatenate([s_[2] for s_ in segs])
# el primer tramo arranca a la derecha bajo la estrella; colgadito suave entre "ramas"
seg_ = np.hypot(np.diff(xs_h), np.diff(ys_h))
arco = np.concatenate([[0], np.cumsum(seg_)])
RAMA = 46
ys_h = ys_h + 2.6 * np.sin(np.pi * ((arco / RAMA) % 1)) ** 2 * (prof_h > 0)


def _cable(delante):
    k = 3
    c = Image.new('RGBA', (W * k, H * k), (0, 0, 0, 0))
    d = ImageDraw.Draw(c)
    sel = prof_h > 0 if delante else prof_h <= 0
    i = 0
    n = len(xs_h)
    while i < n:
        if not sel[i]:
            i += 1
            continue
        j = i
        while j < n and sel[j]:
            j += 1
        pts = [(float(xs_h[q]) * k, float(ys_h[q]) * k) for q in range(max(0, i - 1), min(n, j + 1))]
        if len(pts) > 1:
            d.line(pts, fill=(14, 40, 20, 255 if delante else 170), width=int(2.2 * k) if delante else int(1.7 * k), joint='curve')
            d.line([(x_, y_ - k * 0.6) for x_, y_ in pts], fill=(70, 110, 72, 120 if delante else 60), width=max(1, int(0.6 * k)))
        i = j
    return c.resize((W, H), Image.LANCZOS)


CABLE_ATRAS = _cable(False)
CABLE_FRENTE = _cable(True)

# foquitos: espaciado parejo "en 3D" (se amontonan en las orillas por la perspectiva)
focos = []
orden = 0
for sx, sy, sz in segs:
    largo = np.pi * np.mean([medio_ancho(v) for v in sy]) * 0.5
    nb = max(3, int(round(largo / 19)))
    for j in range(nb):
        t_ = (j + 0.5) / nb
        u_ = 0.45 * t_ + 0.55 * math.acos(1 - 2 * t_) / math.pi  # mezcla: parejo en pantalla / en 3D
        q = int(u_ * (len(sx) - 1))
        x, y, z = float(sx[q]), float(sy[q]), float(sz[q])
        if z > 0:
            # recalcular y con el colgadito
            y += 2.6 * math.sin(math.pi * ((arco[min(len(arco) - 1, int(np.argmin(np.abs(xs_h - x) + np.abs(ys_h - y))))] / RAMA) % 1)) ** 2
        q2 = min(len(sx) - 1, q + 1)
        q1 = max(0, q - 1)
        tang = math.degrees(math.atan2(sy[q2] - sy[q1], sx[q2] - sx[q1]))
        # cuelga hacia abajo, ladeado según el cable y con un poco de azar
        ang = 0.45 * (tang if abs(tang) < 90 else tang - math.copysign(180, tang)) + rng.uniform(-22, 22)
        focos.append((x, y, COLS[orden % len(COLS)], float(rng.uniform(0, 1)), z, ang))
        orden += 1


def sprite_foco(col, nivel, ang, esc):
    k = 6
    w, h = 12 * k, 20 * k
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    # socket
    d.rounded_rectangle([w / 2 - 2.6 * k, 0, w / 2 + 2.6 * k, 5.2 * k], radius=1.2 * k, fill=(22, 70, 34, 255))
    d.rectangle([w / 2 - 2.6 * k, 4.4 * k, w / 2 + 2.6 * k, 5.4 * k], fill=(12, 44, 20, 255))
    # vidrio (gota), color más claro al centro según encendido
    claro = tuple(min(255, int(c * (0.7 + 0.3 * nivel) + 255 * 0.35 * nivel)) for c in col)
    osc = tuple(int(c * (0.45 + 0.35 * nivel)) for c in col)
    for r in range(10, 0, -1):
        t = r / 10
        cc = tuple(int(osc[i_] * t + claro[i_] * (1 - t)) for i_ in range(3))
        d.ellipse([w / 2 - 4.2 * k * t, 5 * k + (1 - t) * 3 * k, w / 2 + 4.2 * k * t, 5 * k + 12.5 * k * t + (1 - t) * 3 * k], fill=cc + (255,))
    # punta
    d.polygon([(w / 2 - 2.2 * k, 14.5 * k), (w / 2 + 2.2 * k, 14.5 * k), (w / 2, 19 * k)], fill=osc + (255,))
    # filamento y reflejo
    d.ellipse([w / 2 - 1.3 * k, 8.5 * k, w / 2 + 1.3 * k, 12 * k], fill=(255, 250, 225, int(120 + 135 * nivel)))
    d.ellipse([w / 2 - 3 * k, 6.5 * k, w / 2 - 1.6 * k, 10 * k], fill=(255, 255, 255, 170))
    im = im.resize((max(4, int(12 * esc)), max(6, int(20 * esc))), Image.LANCZOS)
    return im.rotate(-ang, resample=Image.BICUBIC, expand=True, center=(im.width / 2, 0))


ANGS = list(range(-60, 61, 10))
SPR = {}
SPR_ATRAS = {}
for col in COLS:
    for nv in range(4):
        for a_ in ANGS:
            SPR[(col, nv, a_)] = sprite_foco(col, 0.4 + 0.2 * nv, a_, 1.0)
            sp = sprite_foco(col, 0.3 + 0.15 * nv, a_, 0.78)
            sp.putalpha(sp.getchannel('A').point(lambda v: int(v * 0.8)))
            SPR_ATRAS[(col, nv, a_)] = sp


def _nivel(f, ph):
    return 0.78 + 0.22 * math.sin(2 * math.pi * (f / 75 + ph))


def poner_focos(im, f, delante):
    for x, y, col, ph, z, ang in focos:
        if (z > 0) != delante:
            continue
        on = _nivel(f, ph)
        nv = min(3, int((on - 0.56) / 0.11))
        a_ = int(max(-60, min(60, round(ang / 10) * 10)))
        sp = (SPR if delante else SPR_ATRAS)[(col, nv, a_)]
        # el socket queda en el cable: el centro de rotación es la parte de arriba del sprite
        im.alpha_composite(sp, (int(x - sp.width / 2), int(y - sp.height / 2 + (sp.height / 2 - 2) * math.cos(math.radians(ang)) * 0.85)))


# halo de luz (se suma en modo "pantalla" encima de todo: tiñe las letras cercanas)
_g = np.arange(-28, 29)
HALO = np.exp(-(_g[None, :] ** 2 + _g[:, None] ** 2) / (2 * 9.5 ** 2)).astype(np.float32)


def capa_luz(f):
    L = np.zeros((H, W, 3), np.float32)
    for x, y, col, ph, z, ang in focos:
        fuerza = (0.36 if z > 0 else 0.2) * _nivel(f, ph)
        cx_ = int(x + 9 * math.sin(math.radians(-ang)) * 0.0)
        cy_ = int(y + 9)
        x0, y0 = cx_ - 28, cy_ - 28
        if x0 < 0 or y0 < 0 or x0 + 57 > W or y0 + 57 > H:
            continue
        L[y0:y0 + 57, x0:x0 + 57] += HALO[..., None] * (np.array(col, np.float32) * fuerza)
    return np.clip(L, 0, 255)


# ------------------------------------------------------------------ estrella (brillo)
STAR = (540, 451)


def destello(f):
    S = 260
    im = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    k = 0.6 + 0.4 * math.sin(2 * math.pi * f / 50)
    g = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    ImageDraw.Draw(g).ellipse([S / 2 - 42, S / 2 - 42, S / 2 + 42, S / 2 + 42], fill=(255, 220, 120, int(120 * k)))
    im = Image.alpha_composite(im, g.filter(ImageFilter.GaussianBlur(22)))
    d = ImageDraw.Draw(im)
    rot = f * 0.03
    for ang in (0, math.pi / 2):
        for sg in (1, -1):
            L = 95 * k
            a = rot + ang
            x2, y2 = S / 2 + sg * L * math.cos(a), S / 2 + sg * L * math.sin(a)
            d.polygon([(S / 2 + 3 * math.sin(a), S / 2 - 3 * math.cos(a)), (x2, y2), (S / 2 - 3 * math.sin(a), S / 2 + 3 * math.cos(a))], fill=(255, 250, 225, int(200 * k)))
    return im.filter(ImageFilter.GaussianBlur(1.2))


# ------------------------------------------------------------------ copos (simulación)
def sprite_copo(r, blur):
    S = int(r * 4 + 8)
    im = Image.new('L', (S, S), 0)
    ImageDraw.Draw(im).ellipse([S / 2 - r, S / 2 - r, S / 2 + r, S / 2 + r], fill=255)
    im = im.filter(ImageFilter.GaussianBlur(blur))
    rgba = Image.new('RGBA', (S, S), (255, 255, 255, 0))
    rgba.putalpha(im)
    return rgba


NC = 260
capa_c = rng.choice([0, 1, 2], NC, p=[0.45, 0.4, 0.15])
rad = np.where(capa_c == 0, rng.uniform(1.4, 2.4, NC), np.where(capa_c == 1, rng.uniform(2.6, 4.0, NC), rng.uniform(5.0, 7.5, NC)))
vel = np.where(capa_c == 0, rng.uniform(1.6, 2.4, NC), np.where(capa_c == 1, rng.uniform(2.6, 3.6, NC), rng.uniform(4.0, 5.5, NC)))
alf = np.where(capa_c == 0, 0.55, np.where(capa_c == 1, 0.85, 0.9))
SPC = [sprite_copo(r, 0.8 if c < 2 else 2.0) for r, c in zip(rad, capa_c)]
px = rng.uniform(0, W, NC)
py = rng.uniform(-H, H, NC)
fase = rng.uniform(0, 2 * math.pi, NC)
amp = rng.uniform(6, 26, NC)
posado = np.full(NC, -1)  # frame en que se posó
posx = np.zeros(NC)
posy = np.zeros(NC)
estados = []
for f in range(N):
    t = f / FPS
    hb = banco_h(t)
    g = crece(t)
    frame = []
    for i in range(NC):
        if posado[i] >= 0:
            edad = f - posado[i]
            if edad > 22:
                posado[i] = -1
                px[i] = rng.uniform(0, W)
                py[i] = rng.uniform(-80, -10)
            else:
                frame.append((i, posx[i], posy[i], alf[i] * (1 - edad / 22)))
                continue
        y0 = py[i]
        py[i] += vel[i]
        x = px[i] + amp[i] * math.sin(fase[i] + f / 38)
        xi = int(round(x))
        if 0 <= xi < W:
            # ¿cae sobre una letra?
            if capa_c[i] < 2:
                for ys in sup_col[xi]:
                    tope = ys - 8 * g
                    if y0 < tope <= py[i]:
                        posado[i], posx[i], posy[i] = f, x, tope
                        break
            if posado[i] < 0 and py[i] >= H - hb[xi] + 4:
                posado[i], posx[i], posy[i] = f, x, H - hb[xi] + 4
        if posado[i] >= 0:
            frame.append((i, posx[i], posy[i], alf[i]))
        elif py[i] > -20:
            frame.append((i, x, py[i], alf[i]))
    estados.append(frame)


# ------------------------------------------------------------------ render
def render(f):
    t = f / FPS
    im = base.convert('RGBA')
    # parte de la serie que va por detrás del árbol (detrás de las letras)
    im = Image.alpha_composite(im, CABLE_ATRAS)
    poner_focos(im, f, False)
    im = Image.alpha_composite(im, LETRAS)
    som, cap = capas_letras(t)
    im = Image.alpha_composite(im, som)
    im = Image.alpha_composite(im, cap)
    # parte que va por delante (encima de las letras)
    im = Image.alpha_composite(im, CABLE_FRENTE)
    poner_focos(im, f, True)
    # luz de los foquitos sobre todo lo de alrededor (modo pantalla)
    luz = capa_luz(f)
    arr = np.asarray(im).astype(np.float32)
    arr[..., :3] = 255 - (255 - arr[..., :3]) * (255 - luz) / 255
    im = Image.fromarray(arr.astype(np.uint8), 'RGBA')
    d = destello(f)
    im.alpha_composite(d, (STAR[0] - 130, STAR[1] - 130))
    # copos lejanos y medios
    capa_b, _ = banco(t, f)
    for i, x, y, a in estados[f]:
        if capa_c[i] == 2:
            continue
        sp = SPC[i]
        if a < 0.99:
            sp = sp.copy()
            sp.putalpha(sp.getchannel('A').point(lambda v, a=a: int(v * a)))
        im.alpha_composite(sp, (int(x - sp.width / 2), int(y - sp.height / 2)))
    im = Image.alpha_composite(im, capa_b)
    for i, x, y, a in estados[f]:
        if capa_c[i] != 2:
            continue
        sp = SPC[i].copy()
        sp.putalpha(sp.getchannel('A').point(lambda v, a=a: int(v * a)))
        im.alpha_composite(sp, (int(x - sp.width / 2), int(y - sp.height / 2)))
    return im.convert('RGB').tobytes()


if __name__ == '__main__':
    if os.environ.get('PRUEBA'):
        for f in [int(v) for v in os.environ['PRUEBA'].split(',')]:
            Image.frombytes('RGB', (W, H), render(f)).save(f'{OUT}_{f}.png')
        sys.exit()
    ff = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-c:v', 'libx264', '-crf', '17', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', OUT], stdin=subprocess.PIPE)
    with Pool(4) as pool:
        for b in pool.imap(render, range(N), chunksize=4):
            ff.stdin.write(b)
    ff.stdin.close()
    ff.wait()
    print('listo', OUT)
