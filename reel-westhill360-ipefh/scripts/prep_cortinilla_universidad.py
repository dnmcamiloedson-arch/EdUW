"""Capas de la cortinilla "Comida de fin de año" — Universidad Westhill (2000×1125 → 1920×1080).
Recorta cada capa a su caja, la escala a 1920×1080 y separa la pata del caracal que saluda.
Uso: python3 prep_cortinilla_universidad.py <carpeta_capas> <salida>   (los nombres se mapean en NOMBRES)"""
import os, json, sys
import numpy as np
from PIL import Image, ImageDraw
SRC, OUT = sys.argv[1], sys.argv[2]
os.makedirs(OUT, exist_ok=True)
K = 1920 / 2000
NOMBRES = json.load(open(os.path.join(SRC, 'nombres.json')))  # {"archivo": "nombre_capa"}
info = {}
def save(name, im, x, y):
    w, h = im.size
    im = im.resize((max(1, round(w * K)), max(1, round(h * K))), Image.LANCZOS)
    im.save(os.path.join(OUT, name + '.png'), optimize=True)
    info[name] = [round(x * K, 2), round(y * K, 2), im.size[0], im.size[1]]
for f, nombre in NOMBRES.items():
    im = Image.open(os.path.join(SRC, f))
    if nombre == 'fondo':
        im.convert('RGB').resize((1920, 1080), Image.LANCZOS).save(os.path.join(OUT, 'fondo.jpg'), quality=93)
        continue
    im = im.convert('RGBA')
    if nombre == 'caracal':
        corte = [(1038, 783), (1102, 783), (1102, 834), (1078, 837), (1052, 835), (1038, 830)]
        mano_p = [(1038, 783), (1102, 783), (1102, 838), (1078, 848), (1050, 848), (1038, 834)]
        m = Image.new('L', im.size, 0); ImageDraw.Draw(m).polygon(corte, fill=255)
        mm = Image.new('L', im.size, 0); ImageDraw.Draw(mm).polygon(mano_p, fill=255)
        a = np.array(im); al = a[..., 3].copy()
        mano = a.copy(); mano[..., 3] = (al * (np.array(mm) / 255)).astype(np.uint8)
        cuerpo = a.copy(); cuerpo[..., 3] = (al * (1 - np.array(m) / 255)).astype(np.uint8)
        for nm, arr in (('caracal_mano', mano), ('caracal_cuerpo', cuerpo)):
            ii = Image.fromarray(arr); b = ii.split()[-1].getbbox()
            save(nm, ii.crop(b), b[0], b[1])
        info['caracal_pivote_mano'] = [round(1064 * K, 2), round(846 * K, 2)]
        info['caracal_pies'] = [round(1000 * K, 2), round(1080 * K, 2)]
        continue
    bb = im.split()[-1].getbbox()
    save(nombre, im.crop(bb), bb[0], bb[1])
json.dump(info, open(os.path.join(OUT, 'capas.json'), 'w'), indent=1)
print(json.dumps(info))
