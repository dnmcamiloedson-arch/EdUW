"""Efectos originales estilo 90s/2000s para el Winter Pop Fest (todo sintetizado aquí).

pf_scratch  : rayón de disco (ruido filtrado con barrido de tono ida y vuelta)
pf_glitch   : tartamudeo digital corto (bloques de onda cuadrada y ruido)
pf_cd       : CD que arranca a girar (zumbido que sube) + clic de la bandeja
pf_play     : botón "play" de reproductor (clic doble + bip)
Uso: python3 generar_sfx_popfest.py <carpeta_salida>
"""
import sys
import wave

import numpy as np
from scipy.signal import butter, lfilter

SR = 44100
OUT = sys.argv[1] if len(sys.argv) > 1 else 'remotion/public/sfx'
rng = np.random.default_rng(7)


def guardar(nombre, x):
    x = x / (np.max(np.abs(x)) + 1e-9) * 0.9
    with wave.open(f'{OUT}/{nombre}.wav', 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((x * 32767).astype(np.int16).tobytes())


def banda(x, lo, hi):
    b, a = butter(2, [lo / (SR / 2), hi / (SR / 2)], btype='band')
    return lfilter(b, a, x)


def env(n, a, r):
    t = np.arange(n) / SR
    return np.minimum(1, t / a) * np.exp(-t / r)


# rayón: ruido pasado por un filtro resonante cuya frecuencia va y viene (adelante-atrás-adelante)
n = int(0.42 * SR)
t = np.arange(n) / SR
f = 600 + 1800 * np.abs(np.sin(2 * np.pi * 3.6 * t))
fase = 2 * np.pi * np.cumsum(f) / SR
ruido = banda(rng.standard_normal(n), 300, 6000)
scr = (0.6 * np.sin(fase) * (0.5 + 0.5 * np.sin(fase * 0.5)) + 0.5 * ruido) * env(n, 0.005, 0.25)
guardar('pf_scratch', scr)

# glitch: 6 bloquecitos de cuadrada/ruido de tonos al azar
partes = []
for i in range(6):
    m = int(SR * (0.018 + 0.012 * rng.random()))
    tt = np.arange(m) / SR
    fr = rng.choice([220, 440, 880, 1320, 1760])
    blk = np.sign(np.sin(2 * np.pi * fr * tt)) * 0.5 if i % 2 == 0 else rng.standard_normal(m) * 0.4
    partes.append(blk * np.hanning(m) ** 0.3)
    partes.append(np.zeros(int(SR * 0.006)))
guardar('pf_glitch', banda(np.concatenate(partes), 150, 9000))

# CD que arranca: zumbido que sube de tono + clic de bandeja
n = int(1.1 * SR)
t = np.arange(n) / SR
f = 80 + 900 * (t / t[-1]) ** 1.6
zum = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.4 + banda(rng.standard_normal(n), 1500, 7000) * 0.15
zum *= np.minimum(1, t / 0.6) * np.exp(-np.maximum(0, t - 0.9) / 0.08)
clic = np.zeros(n)
k = int(0.02 * SR)
clic[:k] = banda(rng.standard_normal(k), 1000, 8000) * np.exp(-np.arange(k) / (0.003 * SR))
guardar('pf_cd', zum + clic * 1.5)

# play: clic-clic + bip
n = int(0.32 * SR)
x = np.zeros(n)
for d in (0, 0.05):
    i = int(d * SR)
    k = int(0.012 * SR)
    x[i:i + k] += banda(rng.standard_normal(k), 1500, 9000) * np.exp(-np.arange(k) / (0.002 * SR))
i = int(0.1 * SR)
tt = np.arange(n - i) / SR
x[i:] += 0.5 * np.sin(2 * np.pi * 1760 * tt) * np.exp(-tt / 0.06)
guardar('pf_play', x)
print('ok')
