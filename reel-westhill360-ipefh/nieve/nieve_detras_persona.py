# compone nieve detrás de la persona (alfa RVM) y de los objetos de primer plano (máscara fija)
# uso: nieve.py alpha.raw nframes  (frames 1920x1080 rgb24 por stdin → stdout)
import sys, numpy as np, cv2
from multiprocessing import Pool
import os
W, H = int(os.environ.get('NW', 1920)), int(os.environ.get('NH', 1080))
K = W / 1920  # escala de tamaños/velocidades
AW, AH = int(os.environ.get('AW', 1280)), int(os.environ.get('AH', 720))  # tamaño del alfa
FPS = 24
alpha_path, NF = sys.argv[1], int(sys.argv[2])

# máscara fija (coords 1280x720): escritorio, laptop, hoja grande y orquídeas a la izquierda
fija = np.zeros((720, 1280), np.uint8)  # polígonos en coords 1280x720
polys = [
    [(150, 720), (440, 684), (640, 657), (1040, 602), (1280, 574), (1280, 720)],  # escritorio
    [(628, 668), (648, 640), (1012, 630), (1042, 658), (1040, 700), (640, 700)],  # laptop
    [(0, 432), (95, 418), (190, 436), (248, 478), (225, 522), (160, 560), (175, 610), (170, 720), (0, 720)],  # hoja
    [(0, 0), (195, 0), (200, 110), (165, 240), (195, 300), (130, 430), (0, 445)],  # orquídeas
]
for p in polys:
    cv2.fillPoly(fija, [np.array(p, np.int32)], 255)
fija = cv2.GaussianBlur(cv2.resize(fija, (W, H), interpolation=cv2.INTER_LINEAR), (0, 0), 4 * K).astype(np.float32) / 255

rng = np.random.default_rng(7)
capas = []  # (n, rmin, rmax, vmin, vmax, omin, omax)
for n, r0, r1, v0, v1, o0, o1 in [(110, 2.2, 3.2, 50, 75, 0.6, 0.85), (60, 3.6, 5.0, 85, 120, 0.8, 1.0), (16, 6.0, 7.5, 130, 160, 0.7, 0.9)]:
    capas.append(dict(
        x0=rng.uniform(0, W, n), y0=rng.uniform(0, H + 60 * K, n), r=rng.uniform(r0, r1, n) * K, v=rng.uniform(v0, v1, n) * K,
        o=rng.uniform(o0, o1, n), A=rng.uniform(8, 34, n) * K, f=rng.uniform(0.12, 0.4, n), ph=rng.uniform(0, 6.28, n),
    ))
VIENTO = 9.0 * K
SPR = {}
def sprite(r):
    k = round(r * 4) / 4
    if k not in SPR:
        R = int(np.ceil(k * 2.6)) + 1
        yy, xx = np.mgrid[-R:R + 1, -R:R + 1]
        d = np.sqrt(xx ** 2 + yy ** 2)
        SPR[k] = np.clip(1.15 - d / k, 0, 1) ** 1.4 + 0.25 * np.exp(-(d / (k * 1.6)) ** 2)  # núcleo + halo suave
    return SPR[k]

def nieve(i):
    t = i / FPS
    capa = np.zeros((H, W), np.float32)
    for c in capas:
        y = (c['y0'] + c['v'] * t) % (H + 60 * K) - 30 * K
        x = (c['x0'] + VIENTO * t + c['A'] * np.sin(6.283 * c['f'] * t + c['ph'])) % W
        for xi, yi, ri, oi in zip(x, y, c['r'], c['o']):
            s = sprite(ri); R = s.shape[0] // 2
            cx, cy = int(xi), int(yi)
            x1, y1, x2, y2 = cx - R, cy - R, cx + R + 1, cy + R + 1
            sx1, sy1 = max(0, -x1), max(0, -y1)
            x1, y1 = max(0, x1), max(0, y1)
            x2, y2 = min(W, x2), min(H, y2)
            if x2 <= x1 or y2 <= y1: continue
            capa[y1:y2, x1:x2] += s[sy1:sy1 + (y2 - y1), sx1:sx1 + (x2 - x1)] * oi
    return np.clip(capa, 0, 1)

AL = np.memmap(alpha_path, np.uint8, 'r').reshape(-1, AH, AW)
COLOR = np.array([255, 255, 255], np.float32)

def trabajo(args):
    i, buf = args
    fr = np.frombuffer(buf, np.uint8).reshape(H, W, 3).astype(np.float32)
    a = AL[min(i, len(AL) - 1)]
    if a.shape != (H, W): a = cv2.resize(a, (W, H), interpolation=cv2.INTER_LINEAR)
    a = a.astype(np.float32) / 255
    a = cv2.GaussianBlur(a, (0, 0), 1.2 * K)
    vis = (1 - np.maximum(a, fija))
    s = (nieve(i) * vis)[..., None]
    return (fr * (1 - s) + COLOR * s).clip(0, 255).astype(np.uint8).tobytes()

def lector():
    inp = sys.stdin.buffer
    for i in range(NF):
        b = inp.read(W * H * 3)
        if len(b) < W * H * 3: return
        yield i, b

if __name__ == '__main__':
    out = sys.stdout.buffer
    LOTE = 8  # lotes pequeños: no leer más frames de los que se procesan (memoria acotada en 4K)
    with Pool(4) as p:
        lote, k = [], 0
        for item in lector():
            lote.append(item)
            if len(lote) == LOTE:
                for r in p.map(trabajo, lote): out.write(r)
                k += len(lote); lote = []
                if k % 120 == 0: print(k, file=sys.stderr, flush=True)
        if lote:
            for r in p.map(trabajo, lote): out.write(r)
