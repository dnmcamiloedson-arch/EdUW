"""Prepara las fotos del mural (MuralAnual.tsx): corrige la rotación, reduce y escribe remotion/src/mural.json.
Uso: python3 scripts/mural_fotos.py <carpeta de fotos> <foto de fondo>
"""
import glob, json, os, sys
from PIL import Image, ImageOps

R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'remotion')
D = f'{R}/public/mural'
os.makedirs(D, exist_ok=True)
for f in glob.glob(f'{D}/f*.jpg'):
    os.remove(f)
def guarda(src, dst, lado):
    im = ImageOps.exif_transpose(Image.open(src)).convert('RGB')
    im.thumbnail((lado, lado), Image.LANCZOS)
    im.save(dst, quality=93)
    return im.size
fotos = []
srcs = sorted(f for f in glob.glob(os.path.join(sys.argv[1], '*')) if f.lower().endswith(('.jpg', '.jpeg', '.png', '.webp')))
for i, f in enumerate(srcs):
    w, h = guarda(f, f'{D}/f{i:02d}.jpg', 1400)
    fotos.append({'f': f'f{i:02d}.jpg', 'ar': round(w / h, 4)})
w, h = guarda(sys.argv[2], f'{D}/fondo.jpg', 5000)
json.dump({'fondo': round(w / h, 4), 'fotos': fotos}, open(f'{R}/src/mural.json', 'w'), indent=1)
print(len(fotos), 'fotos')
