import os, json, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage
SRC, OUT = sys.argv[1], sys.argv[2]
info = {}
def save(name, im, x, y):
    # recorta a su caja y guarda a la mitad (1920×1080)
    w, h = im.size
    im = im.resize((max(1, round(w / 2)), max(1, round(h / 2))), Image.LANCZOS)
    im.save(os.path.join(OUT, name + '.png'), optimize=True)
    info[name] = [x / 2, y / 2, im.size[0], im.size[1]]
for f in sorted(os.listdir(SRC)):
    if not f.endswith('.png'): continue
    k = f[:2]
    im = Image.open(os.path.join(SRC, f))
    if k == '01':
        im.convert('RGB').resize((1920, 1080), Image.LANCZOS).save(os.path.join(OUT, 'fondo.jpg'), quality=93)
        continue
    im = im.convert('RGBA')
    bb = im.split()[-1].getbbox()
    if k == '34':
        # separar la pata que saluda: la mano va detrás del cuerpo (el puño de peluche la tapa al girar)
        poly = [(2010, 1365), (2145, 1365), (2145, 1470), (2096, 1478), (2088, 1490), (2042, 1490), (2033, 1472), (2010, 1466)]
        m = Image.new('L', im.size, 0); ImageDraw.Draw(m).polygon(poly, fill=255)
        mano_m = Image.new('L', im.size, 0); ImageDraw.Draw(mano_m).polygon([(2010, 1365), (2145, 1365), (2145, 1470), (2100, 1508), (2035, 1508), (2010, 1466)], fill=255)
        a = np.array(im); al = a[..., 3].copy()
        mano = a.copy(); mano[..., 3] = (al * (np.array(mano_m) / 255)).astype(np.uint8)
        cuerpo = a.copy(); cuerpo[..., 3] = (al * (1 - np.array(m) / 255)).astype(np.uint8)
        for nm, arr in (('caracal_mano', mano), ('caracal_cuerpo', cuerpo)):
            ii = Image.fromarray(arr); b = ii.split()[-1].getbbox()
            save(nm, ii.crop(b), b[0], b[1])
        info['caracal_pivote_mano'] = [2066 / 2, 1494 / 2]
        info['caracal_pies'] = [1952 / 2, 2070 / 2]
        continue
    c = im.crop(bb)
    save(f[:-4], c, bb[0], bb[1])
    if k in ('16', '17', '18'):
        # punto de donde cuelga: centro del hilo en la fila superior
        a = np.array(c)[..., 3]
        xs = np.where(a[0] > 40)[0]
        info[f[:-4] + '_pivote'] = [(bb[0] + xs.mean()) / 2, bb[1] / 2]
    if k in ('07', '08'):
        a = np.array(c).astype(float)
        lum = a[..., 0] * 0.4 + a[..., 1] * 0.5 + a[..., 2] * 0.1
        brillo = (lum > 215) & (a[..., 3] > 200) & (a[..., 0] > a[..., 2] + 30)
        lab, n = ndimage.label(brillo)
        pts = []
        for s in ndimage.find_objects(lab):
            cy = (s[0].start + s[0].stop) / 2; cx = (s[1].start + s[1].stop) / 2
            area = (s[0].stop - s[0].start) * (s[1].stop - s[1].start)
            if area >= 9: pts.append([(bb[0] + cx) / 2, (bb[1] + cy) / 2])
        info[f[:-4] + '_puntos'] = pts
# color del título y del nombre
for f, key in (('33_Titulo_End_of_Year.png', 'color_titulo'), ('31_Nombre_Westhill_Institute.png', 'color_nombre'), ('29_Filete_dorado_derecho.png', 'color_filete')):
    a = np.array(Image.open(os.path.join(SRC, f)).convert('RGBA')).reshape(-1, 4)
    a = a[a[:, 3] > 250]
    info[key] = '#%02X%02X%02X' % tuple(int(v) for v in np.median(a[:, :3], 0))
json.dump(info, open(os.path.join(OUT, 'capas.json'), 'w'), indent=1)
print({k: (len(v) if k.endswith('_puntos') else v) for k, v in info.items() if 'color' in k or 'puntos' in k or 'pivote' in k})
