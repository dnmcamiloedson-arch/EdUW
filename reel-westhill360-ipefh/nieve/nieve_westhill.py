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
HMAX = np.where(ey < 1250, 13.0, 11.0)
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
    base_h = 95 + 95 * (1 - math.exp(-t / 6)) / (1 - math.exp(-SEG / 6))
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


# ------------------------------------------------------------------ foquitos entre las filas
COLS = [(255, 59, 59), (255, 176, 32), (255, 225, 77), (65, 211, 107), (63, 169, 255), (182, 107, 255), (255, 111, 181)]


def bezier(p0, p1, p2, n):
    t = np.linspace(0, 1, n)[:, None]
    return (1 - t) ** 2 * np.array(p0) + 2 * (1 - t) * t * np.array(p1) + t ** 2 * np.array(p2)


tramos = []
lado = 0
for i in range(len(filas) - 1):
    a0, a1, l0, r0 = filas[i]
    b0, b1, l1, r1 = filas[i + 1]
    yg = (a1 + b0) / 2 - 3
    L = min(l0, l1) - 26
    R = max(r0, r1) + 26
    izq, der = (L, yg - 5), (R, yg + 5)
    if lado:
        izq, der = (L, yg + 5), (R, yg - 5)
    p = (izq, ((L + R) / 2, yg + 12), der) if lado == 0 else (der, ((L + R) / 2, yg + 12), izq)
    tramos.append(p)
    lado ^= 1
# conectar tramos por el borde del árbol (zigzag continuo)
cable = []
focos = []
for i, (p0, p1, p2) in enumerate(tramos):
    pts = bezier(p0, p1, p2, 80)
    cable.append(pts)
    largo = abs(p2[0] - p0[0])
    n = max(4, int(largo / 34))
    for j in range(n):
        t = (j + 0.5) / n
        q = bezier(p0, p1, p2, 2)  # dummy para forma
        x, y = ((1 - t) ** 2 * np.array(p0) + 2 * (1 - t) * t * np.array(p1) + t ** 2 * np.array(p2))
        focos.append((x, y, COLS[(i * 3 + j) % len(COLS)], rng.uniform(0, 1)))
    if i + 1 < len(tramos):
        q0 = p2
        q2 = tramos[i + 1][0]
        sx = 1 if q0[0] > W / 2 else -1
        cable.append(bezier(q0, (q0[0] + sx * 14, (q0[1] + q2[1]) / 2), q2, 30))

# capa del cable (estática, dibujada al doble y reducida para suavizar)
c2 = Image.new('RGBA', (W * 2, H * 2), (0, 0, 0, 0))
d2 = ImageDraw.Draw(c2)
for pts in cable:
    d2.line([(float(x) * 2, float(y) * 2) for x, y in pts], fill=(28, 60, 34, 235), width=5, joint='curve')
CABLE = c2.resize((W, H), Image.LANCZOS)


def sprite_foco(col, on):
    S = 64
    im = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    g = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    dg = ImageDraw.Draw(g)
    dg.ellipse([S / 2 - 12, S / 2 - 10, S / 2 + 12, S / 2 + 14], fill=col + (int(200 * on),))
    g = g.filter(ImageFilter.GaussianBlur(9))
    im = Image.alpha_composite(im, g)
    d = ImageDraw.Draw(im)
    d.rectangle([S / 2 - 3, S / 2 - 9, S / 2 + 3, S / 2 - 4], fill=(45, 60, 45, 255))
    br = tuple(int(c * (0.55 + 0.45 * on) + 255 * 0.25 * on) for c in col)
    br = tuple(min(255, v) for v in br)
    d.ellipse([S / 2 - 5, S / 2 - 5, S / 2 + 5, S / 2 + 9], fill=br + (255,))
    d.ellipse([S / 2 - 3, S / 2 - 3, S / 2, S / 2 + 1], fill=(255, 255, 255, int(150 + 100 * on)))
    return im


SPR = {}
for col in COLS:
    for k in range(6):
        SPR[(col, k)] = sprite_foco(col, k / 5)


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
    # foquitos detrás de las letras
    im = Image.alpha_composite(im, CABLE)
    for x, y, col, ph in focos:
        on = 0.5 + 0.5 * math.sin(2 * math.pi * (f / 36 + ph))
        sp = SPR[(col, int(round(on * 5)))]
        im.alpha_composite(sp, (int(x - 32), int(y - 27)))
    im = Image.alpha_composite(im, LETRAS)
    som, cap = capas_letras(t)
    im = Image.alpha_composite(im, som)
    im = Image.alpha_composite(im, cap)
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
