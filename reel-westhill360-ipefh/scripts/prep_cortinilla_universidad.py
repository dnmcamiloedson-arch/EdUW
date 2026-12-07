"""Capas de la cortinilla "Comida de fin de año" — Universidad Westhill (zip de capas 4K → 1920×1080).
Recorta cada capa a su caja, la escala a 1920×1080, separa la pata del caracal (West) que saluda y busca
los destellos dorados de las capas 07/08 (para hacerlos titilar).
Uso: python3 prep_cortinilla_universidad.py <carpeta_capas> <salida>"""
import os, json, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage
SRC, OUT = sys.argv[1], sys.argv[2]
os.makedirs(OUT, exist_ok=True)
info = {}
def save(name, im, x, y, K):
    w, h = im.size
    im = im.resize((max(1, round(w * K)), max(1, round(h * K))), Image.LANCZOS)
    im.save(os.path.join(OUT, name + '.png'), optimize=True)
    info[name] = [round(x * K, 2), round(y * K, 2), im.size[0], im.size[1]]
for f in sorted(os.listdir(SRC)):
    if not f.endswith('.png'): continue
    nombre = f[:-4]
    im = Image.open(os.path.join(SRC, f))
    K = 1920 / im.size[0]
    D = im.size[0] / 2000  # coordenadas medidas sobre la versión de 2000 px
    if f.startswith('01'):
        im.convert('RGB').resize((1920, 1080), Image.LANCZOS).save(os.path.join(OUT, 'fondo.jpg'), quality=93)
        continue
    im = im.convert('RGBA')
    if f.startswith('17'):
        s = lambda pts: [(x * D, y * D) for x, y in pts]
        corte = s([(1038, 783), (1102, 783), (1102, 834), (1078, 837), (1052, 835), (1038, 830)])
        mano_p = s([(1038, 783), (1102, 783), (1102, 838), (1078, 848), (1050, 848), (1038, 834)])
        m = Image.new('L', im.size, 0); ImageDraw.Draw(m).polygon(corte, fill=255)
        mm = Image.new('L', im.size, 0); ImageDraw.Draw(mm).polygon(mano_p, fill=255)
        a = np.array(im); al = a[..., 3].copy()
        mano = a.copy(); mano[..., 3] = (al * (np.array(mm) / 255)).astype(np.uint8)
        cuerpo = a.copy(); cuerpo[..., 3] = (al * (1 - np.array(m) / 255)).astype(np.uint8)
        for nm, arr in (('caracal_mano', mano), ('caracal_cuerpo', cuerpo)):
            ii = Image.fromarray(arr); b = ii.split()[-1].getbbox()
            save(nm, ii.crop(b), b[0], b[1], K)
        info['caracal_pivote_mano'] = [round(1064 * D * K, 2), round(846 * D * K, 2)]
        info['caracal_pies'] = [round(1000 * D * K, 2), round(1080 * D * K, 2)]
        continue
    bb = im.split()[-1].getbbox()
    save(nombre, im.crop(bb), bb[0], bb[1], K)
    if f.startswith(('07', '08')):
        # destellos: puntitos dorados sueltos (componentes pequeños y saturados), no los trazos largos
        a = np.array(im).astype(float)
        r, g, b_, al = a[..., 0], a[..., 1], a[..., 2], a[..., 3]
        oro = (al > 120) & (r > 170) & (r - b_ > 60)
        lab, n = ndimage.label(oro)
        objs = ndimage.find_objects(lab)
        pts = []
        for i, sl in enumerate(objs):
            hgt, wid = sl[0].stop - sl[0].start, sl[1].stop - sl[1].start
            if 3 <= max(hgt, wid) <= 22:
                cy, cx = ndimage.center_of_mass(oro, lab, i + 1)
                pts.append([round(cx * K, 1), round(cy * K, 1), round(max(hgt, wid) * K, 1)])
        info[nombre + '_puntos'] = pts
json.dump(info, open(os.path.join(OUT, 'capas.json'), 'w'), indent=1)
print({k: (v if not k.endswith('_puntos') else len(v)) for k, v in info.items()})
