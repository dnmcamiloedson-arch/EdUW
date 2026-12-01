"""Pista original (libre de derechos) navideña tipo caja de música, vals 3/4 a 96 BPM, sin voz.

Celesta (campanitas con parciales inarmónicos) con la melodía, pizzicato de cuerdas en el bajo (1 del compás)
y acordes (2 y 3), cascabeles suaves, colchón de cuerdas que entra en ENTRA, un barrido de glockenspiel y
crecida en VELAS (cuando se encienden las velas) y un acorde final con campanas en FINAL. Re mayor:
D – Bm – G – A. Todo compuesto aquí; no copia ninguna canción.
Uso: python3 generar_musica_navidad.py <salida.wav> <duración s> <ENTRA s> <VELAS s> <FINAL s>
"""
import sys
import wave

import numpy as np
from scipy.signal import butter, fftconvolve, lfilter

SR = 44100
OUT = sys.argv[1]
DUR = float(sys.argv[2])
ENTRA = float(sys.argv[3])
VELAS = float(sys.argv[4])
FINAL = float(sys.argv[5])
BPM = 96
BEAT = 60 / BPM
BAR = 3 * BEAT
N = int(SR * DUR)
rng = np.random.default_rng(12)
L = np.zeros(N)
R = np.zeros(N)
RL = np.zeros(N)
RR = np.zeros(N)


def add(x, t0, g=1.0, pan=0.0, rev=0.35):
    i = int(t0 * SR)
    if i >= N or i + len(x) <= 0:
        return
    if i < 0:
        x = x[-i:]
        i = 0
    x = x[: N - i] * g
    gl = np.cos((pan + 1) * np.pi / 4) * 1.414
    gr = np.sin((pan + 1) * np.pi / 4) * 1.414
    L[i:i + len(x)] += x * gl
    R[i:i + len(x)] += x * gr
    RL[i:i + len(x)] += x * gl * rev
    RR[i:i + len(x)] += x * gr * rev


def tt(d):
    return np.arange(int(SR * d)) / SR


def hz(n):
    return 440 * 2 ** ((n - 69) / 12)


def lp(x, f):
    b, a = butter(2, min(f, SR / 2 - 100) / (SR / 2), 'low')
    return lfilter(b, a, x)


def hp(x, f):
    b, a = butter(2, f / (SR / 2), 'high')
    return lfilter(b, a, x)


def celesta(n, d=1.6):
    t = tt(d)
    f = hz(n)
    x = np.sin(2 * np.pi * f * t) * np.exp(-t * 2.2) + 0.45 * np.sin(2 * np.pi * f * 3.98 * t) * np.exp(-t * 7) + 0.15 * np.sin(2 * np.pi * f * 9.1 * t) * np.exp(-t * 14)
    return x * np.minimum(1, t / 0.002)


def pizz(n, d=0.5):
    t = tt(d)
    f = hz(n)
    x = sum((1 / k) * np.sin(2 * np.pi * f * k * t) * np.exp(-t * (9 + 6 * k)) for k in range(1, 7))
    return x * np.minimum(1, t / 0.003)


def cuerdas(notas, d, ataque=1.2):
    t = tt(d)
    x = np.zeros_like(t)
    for n in notas:
        for c in (-7, -2, 3, 8):
            fase = np.cumsum(hz(n) * 2 ** (c / 1200) * (1 + 0.003 * np.sin(2 * np.pi * 5 * t))) / SR + rng.random()
            x += 2 * (fase % 1) - 1
    return lp(x, 1500) / (4 * len(notas)) * np.minimum(1, t / ataque) * np.minimum(1, (d - t) / 0.8)


def cascabel():
    t = tt(0.18)
    return hp(rng.standard_normal(len(t)), 6500) * np.exp(-t * 28) * (1 + 0.6 * np.sin(2 * np.pi * 40 * t))


# Re mayor: D – Bm – G – A (un acorde por compás)
ACORDES = [(38, [62, 66, 69]), (35, [62, 66, 71]), (31, [62, 67, 71]), (33, [61, 64, 69])]
# melodía (tiempo en tiempos dentro de 4 compases = 12 tiempos, nota, duración)
MEL = [(0, 78, 1), (1, 81, 1), (2, 78, 1), (3, 76, 2), (5, 74, 1), (6, 79, 1), (7, 78, 1), (8, 76, 1), (9, 73, 1.5), (10.5, 76, 0.5), (11, 74, 1)]
MEL2 = [(0, 81, 1), (1, 83, 1), (2, 81, 1), (3, 78, 2), (5, 76, 1), (6, 79, 1), (7, 83, 1), (8, 81, 1), (9, 76, 1.5), (10.5, 78, 0.5), (11, 81, 1)]

nb = int(FINAL / BAR) + 1
for b in range(nb):
    t0 = b * BAR
    if t0 >= FINAL - 0.05:
        break
    raiz, ac = ACORDES[b % 4]
    lleno = t0 >= ENTRA
    add(pizz(raiz), t0, 0.5, -0.1, 0.25)
    for k in (1, 2):
        for j, n in enumerate(ac):
            add(pizz(n, 0.35), t0 + k * BEAT, 0.12, -0.2 + 0.2 * j, 0.3)
    if lleno:
        add(cuerdas(ac, BAR + 0.6), t0, 0.22 if t0 < VELAS else 0.32, 0, 0.6)
        add(cuerdas([raiz + 12], BAR + 0.6), t0, 0.16, 0, 0.5)
        for k in range(3):
            add(cascabel(), t0 + k * BEAT, 0.07, 0.5, 0.3)
            add(cascabel(), t0 + (k + 0.5) * BEAT, 0.04, 0.5, 0.3)
    if b % 4 == 0:
        mel = MEL if (b // 4) % 2 == 0 else MEL2
        for x, n, d in mel:
            if t0 + x * BEAT < FINAL - 0.1:
                add(celesta(n, d * BEAT + 1.2), t0 + x * BEAT, 0.26, 0.15, 0.45)
                if t0 >= VELAS:
                    add(celesta(n + 12, d * BEAT + 1.0), t0 + x * BEAT, 0.08, 0.3, 0.5)

# velas: barrido de glockenspiel y crecida
for i, n in enumerate([74, 78, 81, 86, 90, 93, 98]):
    add(celesta(n, 2.0), VELAS - 0.35 + i * 0.05, 0.12, -0.6 + 0.2 * i, 0.6)
d = 1.2
add(hp(rng.standard_normal(int(SR * d)), 5000) * (tt(d) / d) ** 3, VELAS - d, 0.06, 0, 0.5)

# acorde final: D mayor amplio, campanas y cuerdas largas
cola = DUR - FINAL
add(cuerdas([50, 57, 62, 66, 69, 74], cola, 0.3), FINAL, 0.38, 0, 0.7)
add(pizz(38, 1.5), FINAL, 0.6)
for i, n in enumerate([74, 78, 81, 86]):
    add(celesta(n, 4.0), FINAL + i * 0.09, 0.2, -0.4 + 0.25 * i, 0.7)
for k in range(6):
    add(cascabel(), FINAL + k * 0.12, 0.08 * (1 - k / 6), 0.4, 0.4)

# reverberación
ti = tt(3.0)
irs = []
for _ in range(2):
    ir = lp(rng.standard_normal(len(ti)), 5000) * np.exp(-ti * 2.0) * np.minimum(1, ti / 0.01)
    irs.append(ir / np.sqrt((ir ** 2).sum()))
pre = int(0.02 * SR)
L[pre:] += fftconvolve(RL, irs[0])[:N][:-pre]
R[pre:] += fftconvolve(RR, irs[1])[:N][:-pre]

L = hp(L, 35)
R = hp(R, 35)
fi = int(SR * 0.3)
fo = int(SR * 1.5)
env = np.ones(N)
env[:fi] = np.linspace(0, 1, fi)
env[-fo:] = np.linspace(1, 0, fo) ** 2
st = np.stack([L * env, R * env], 1)
st = np.tanh(st / (np.abs(st).max() + 1e-9) * 1.2)
st = st / np.abs(st).max() * 10 ** (-1.0 / 20)
with wave.open(OUT, 'wb') as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((st * 32767).astype('<i2').tobytes())
print('ok', OUT, f'{DUR:.2f}s')
