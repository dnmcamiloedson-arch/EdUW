"""Separa el logo «UW Westhill» del banderín en capas (u, w y las 8 letras de Westhill) con fondo transparente.
Salida: remotion/public/uwfeliz/*.png y remotion/src/uwfeliz.json (caja de cada capa, en px del recorte).
Uso: python3 scripts/capas_uw.py
"""
import json, os
import numpy as np
from PIL import Image
from scipy.ndimage import label, find_objects, binary_dilation

R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'remotion')
im = np.asarray(Image.open(f'{R}/public/logos/banderin_uw.png').convert('RGBA')).astype(float)
rojo = im[..., 0]
azul = np.median(rojo[im[..., 3] > 250][:20000])
a = np.clip((rojo - azul) / (246 - azul), 0, 1) * (im[..., 3] / 255)
lab, n = label(a > 0.35)
cajas = []
for i, s in enumerate(find_objects(lab), 1):
    m = lab == i
    if m.sum() > 1500:
        cajas.append([s[1].start, s[0].start, s[1].stop, s[0].stop, m])
corte = (min(c[1] for c in cajas) + max(c[3] for c in cajas)) / 2 + 60
arriba = sorted([c for c in cajas if c[1] < corte - 200 and c[3] < 870], key=lambda c: c[0])
abajo = sorted([c for c in cajas if c not in arriba] if False else [c for c in cajas if not any(c is x for x in arriba)], key=lambda c: c[0])
# el punto de la i se une con su palo
letras = []
for c in abajo:
    if letras and c[0] < letras[-1][2] - 20 and min(c[2], letras[-1][2]) - max(c[0], letras[-1][0]) > 40:
        p = letras[-1]
        letras[-1] = [min(p[0], c[0]), min(p[1], c[1]), max(p[2], c[2]), max(p[3], c[3]), p[4] | c[4]]
    else:
        letras.append(c)
print(len(arriba), [c[:4] for c in arriba])
print(len(letras), [c[:4] for c in letras])
x0 = min(c[0] for c in arriba + letras); y0 = min(c[1] for c in arriba + letras)
x1 = max(c[2] for c in arriba + letras); y1 = max(c[3] for c in arriba + letras)
os.makedirs(f'{R}/public/uwfeliz', exist_ok=True)
out = {'w': int(x1 - x0), 'h': int(y1 - y0), 'capas': []}
for nom, c in zip(['u', 'w'] + [f'l{i}' for i in range(len(letras))], arriba + letras):
    al = a * binary_dilation(c[4], iterations=3)
    b = [max(0, c[0] - 3), max(0, c[1] - 3), c[2] + 3, c[3] + 3]
    rec = al[b[1]:b[3], b[0]:b[2]]
    px = np.full(rec.shape + (4,), 255, np.uint8); px[..., 3] = (rec * 255).round()
    Image.fromarray(px).save(f'{R}/public/uwfeliz/{nom}.png')
    out['capas'].append({'n': nom, 'x': int(b[0] - x0), 'y': int(b[1] - y0), 'w': int(b[2] - b[0]), 'h': int(b[3] - b[1])})
json.dump(out, open(f'{R}/src/uwfeliz.json', 'w'), indent=1)
print(json.dumps(out))
