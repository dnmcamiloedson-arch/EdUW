"""Arma la pista del Recap de noviembre con "Flower in a Hurricane" sin cortes audibles.

Las partes se unen en puntos donde la canción suena igual (su base se repite cada 32 tiempos), buscados por
similitud de armonía y timbre tiempo por tiempo, y siempre fuera de las frases cantadas. Cada unión se afina
por correlación (±40 ms) y se mezcla con un fundido de potencia constante de un tiempo. Al final, el último
compás se va "tapando" (filtro paso bajo que se cierra) y se funde con la parte tapada de la canción (3:29).

Uso: python3 recapnov_musica.py <cancion.mp3> <salida.wav> [fin_secciones_s]
"""
import subprocess
import sys
import wave

import numpy as np
import librosa

SR = 48000
BEAT = 0.46439
# (entra, sale) en segundos de la canción; cada parte empieza donde terminó la anterior
PARTES = [
    (24.371, 37.547),   # intro bajo el arranque en frío y el drop del título (33.971)
    (45.166, 52.059),   # final de la ruptura y vuelve el ritmo (48)
    (59.675, 63.550),   # salta 16 tiempos dentro de la misma construcción instrumental (la onda coincide al 91 %)
    (78.788, 95.388),   # de la antesala del 1er coro a la del 2.º (son el mismo tramo, 15.238 s después) justo
                        # antes de "Only love never hesitates", que suena igual en los dos; sigue el coro completo
    (118.245, None),    # instrumental que lleva a la parte de 2:06 ("Let's take it fast… like a second chance")
]
FIN_SECCIONES = float(sys.argv[3]) if len(sys.argv) > 3 else 63.4667  # segundo del video en que terminan las secciones
OUTRO = (209.35, 216.6)  # la parte tapada
XF = BEAT                # fundido entre partes
XF_UNION = {}            # fundido por unión, si alguna lo necesita más corto
BARRIDO = 4 * BEAT       # el último compás se va tapando

src, out = sys.argv[1], sys.argv[2]
raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', src, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
x = np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)
n = lambda t: int(round(t * SR))


def lag_optimo(t_sale, t_entra, rango=0.04, ventana=1.5):
    """desplazamiento de la entrada que mejor coincide con lo que seguiría sonando de la salida"""
    a = x[n(t_sale):n(t_sale + ventana)].mean(1)
    best, lag = -1e9, 0
    for d in np.arange(-rango, rango + 1e-9, 0.0005):
        b = x[n(t_entra + d):n(t_entra + d + ventana)].mean(1)
        c = float(np.dot(a, b) / (np.linalg.norm(a) * np.linalg.norm(b) + 1e-9))
        if c > best:
            best, lag = c, d
    return lag, best


# la última parte termina justo donde terminan las secciones del video
PARTES[-1] = (PARTES[-1][0], PARTES[-1][0] + FIN_SECCIONES - sum(s - e for e, s in PARTES[:-1]))
# ajusta cada entrada
partes = [list(PARTES[0])]
for (e, s), (e2, s2) in zip(PARTES[:-1], PARTES[1:]):
    lag, c = lag_optimo(s, e2)
    print(f'unión {s:.3f} → {e2:.3f}: ajuste {lag*1000:+.1f} ms, correlación {c:.2f}')
    partes.append([e2 + lag, s2])

total = sum(s - e for e, s in partes) + (OUTRO[1] - OUTRO[0])
y = np.zeros((n(total) + n(2 * XF), 2))
t_out = 0.0
h = n(XF) // 2
fade_in = np.sin(np.linspace(0, np.pi / 2, 2 * h))[:, None]
fade_out = np.cos(np.linspace(0, np.pi / 2, 2 * h))[:, None]
hu = lambda k: n(XF_UNION.get(k, XF)) // 2  # medio fundido de la unión k (entre la parte k-1 y la k)
for k, (e, s) in enumerate(partes):
    a = hu(k) if k else 0
    b = hu(k + 1) if k + 1 < len(partes) else h
    seg = x[n(e) - a: n(s) + b].copy()
    if k:
        seg[:2 * a] *= np.sin(np.linspace(0, np.pi / 2, 2 * a))[:, None]
    seg[-2 * b:] *= np.cos(np.linspace(0, np.pi / 2, 2 * b))[:, None]
    i0 = n(t_out) - a
    y[i0:i0 + len(seg)] += seg
    t_out += s - e
fin_secciones = t_out

# barrido "tapado" sobre el último compás de la última parte (STFT con corte que baja de 16 kHz a 450 Hz)
a, b = n(fin_secciones - BARRIDO), n(fin_secciones) + h
for ch in range(2):
    S = librosa.stft(y[a:b, ch], n_fft=2048, hop_length=256)
    f = librosa.fft_frequencies(sr=SR, n_fft=2048)[:, None]
    tt = np.linspace(0, 1, S.shape[1])[None, :]
    corte = np.exp(np.log(16000) + (np.log(450) - np.log(16000)) * tt ** 1.5)
    mascara = 1 / (1 + (f / corte) ** 4)
    y[a:b, ch] = librosa.istft(S * mascara, hop_length=256, length=b - a) * (1 - 0.35 * np.linspace(0, 1, b - a))

# la parte tapada entra fundiéndose con el barrido
seg = x[n(OUTRO[0]) - h: n(OUTRO[1])].copy()
seg[:2 * h] *= fade_in
seg *= 1.6  # la parte tapada es más baja; se empareja con el barrido
seg[-n(1.5):] *= np.linspace(1, 0, n(1.5))[:, None] ** 2
i0 = n(fin_secciones) - h
y[i0:i0 + len(seg)] += seg
y = y[:i0 + len(seg)]

pico = np.abs(y).max()
y = y / max(pico, 1e-9) * 10 ** (-1 / 20) if pico > 0.89 else y
with wave.open(out, 'wb') as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((np.clip(y, -1, 1) * 32767).astype('<i2').tobytes())
print(f'ok {out}: {len(y)/SR:.2f} s; fin de las secciones en {fin_secciones:.3f} s; título (33.971) en 9.600 s')
