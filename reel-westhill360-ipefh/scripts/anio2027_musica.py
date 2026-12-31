"""Música del reel «2026 → 2027»: arma la pista con compases del audio de referencia (uso: referencia.wav salida.wav).
A y B tranquilos, C golpe de bajo, D percusión; D se completa repitiendo su 3er tiempo y luego regresa a C y D para el logo."""
import subprocess, sys
import numpy as np
SR = 48000
x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', sys.argv[1], '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).astype(float)
TRAMOS = [(1.157, 10.27), (9.648, 10.27), (5.905, 10.36)]
k = int(.025 * SR)
y = None
for a, b in TRAMOS:
    if y is None:
        y = x[int(a * SR):int(b * SR)].copy()
        continue
    s = x[int(a * SR) - k:int(b * SR)].copy()
    r = np.sin(np.linspace(0, np.pi / 2, k))[:, None] ** 2
    y[-k:] = y[-k:] * (1 - r) + s[:k] * r
    print('empalme en', round(len(y) / SR, 3))
    y = np.concatenate([y, s[k:]])
y[:int(.03 * SR)] *= np.linspace(0, 1, int(.03 * SR))[:, None]
f = int(1.9 * SR)
y[-f:] *= np.cos(np.linspace(0, np.pi / 2, f))[:, None] ** 2
print('dura', round(len(y) / SR, 3))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-i', '-', '-af', 'volume=1.5dB,alimiter=limit=0.89:level=0', '-c:a', 'pcm_s16le', sys.argv[2]], input=y.astype(np.float32).tobytes(), check=True)
