"""Efectos caricatura para animaciones con saltos (estilo animación 3D):
hop (salto: blip que sube), land (aterrizaje suave), boing (resorte), bump (choque tierno),
nota_1..nota_8 (marimba en escala mayor para letras que aterrizan), chime (brillo / campanitas).
Uso: python3 sfx/generar_sfx_rebote.py remotion/public/sfx
"""
import sys
import wave
import numpy as np

SR = 44100
out = sys.argv[1] if len(sys.argv) > 1 else '.'


def guardar(nombre, x, pico=0.8):
    x = np.asarray(x, dtype=np.float64)
    x = x / (np.max(np.abs(x)) + 1e-9) * pico
    fade = min(len(x), int(0.004 * SR))
    x[-fade:] *= np.linspace(1, 0, fade)
    st = np.stack([x, x], axis=1)
    with wave.open(f'{out}/{nombre}.wav', 'wb') as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((st * 32767).astype(np.int16).tobytes())


def t_(d):
    return np.arange(int(d * SR)) / SR


def osc(freq):
    """oscilador senoidal con frecuencia variable (array)"""
    return np.sin(2 * np.pi * np.cumsum(freq) / SR)


# hop: blip rápido que sube de tono
t = t_(0.16)
f = 260 + 900 * (t / t[-1]) ** 0.7
guardar('cx_hop', osc(f) * np.exp(-t * 14) * (1 - np.exp(-t * 400)), 0.6)

# land: golpecito suave (thump grave + click)
t = t_(0.18)
thump = osc(140 * np.exp(-t * 9) + 55) * np.exp(-t * 26)
click = np.random.default_rng(1).normal(0, 1, len(t)) * np.exp(-t * 180) * 0.25
guardar('cx_land', thump + click, 0.7)

# boing: resorte con vibrato que baja
t = t_(0.7)
f = (420 - 160 * t / t[-1]) * (1 + 0.18 * np.sin(2 * np.pi * 15 * t) * np.exp(-t * 3))
guardar('cx_boing', (osc(f) + 0.3 * osc(2 * f)) * np.exp(-t * 4.5) * (1 - np.exp(-t * 300)), 0.6)

# bump: choque tierno (dos golpecitos + "squeak")
t = t_(0.3)
sq = osc(900 + 500 * np.sin(np.pi * np.clip(t / 0.12, 0, 1))) * np.exp(-t * 18) * 0.35
th = osc(110 * np.exp(-t * 6) + 60) * np.exp(-t * 20)
guardar('cx_bump', th + sq, 0.7)

# notas de marimba (escala mayor ascendente)
base = 523.25  # C5
escala = [0, 2, 4, 5, 7, 9, 11, 12]
for i, s in enumerate(escala):
    fr = base * 2 ** (s / 12)
    t = t_(0.45)
    x = (np.sin(2 * np.pi * fr * t) + 0.35 * np.sin(2 * np.pi * fr * 4 * t) * np.exp(-t * 30)) * np.exp(-t * 9) * (1 - np.exp(-t * 900))
    guardar(f'cx_nota_{i + 1}', x, 0.5)

# chime: campanitas brillantes (arpegio rápido)
t = t_(1.4)
x = np.zeros_like(t)
for k, s in enumerate([0, 4, 7, 12, 16, 19]):
    d = int(k * 0.05 * SR)
    fr = 1046.5 * 2 ** (s / 12)
    tt = t[: len(t) - d]
    x[d:] += (np.sin(2 * np.pi * fr * tt) + 0.2 * np.sin(2 * np.pi * fr * 2.76 * tt)) * np.exp(-tt * 3.5)
guardar('cx_chime', x, 0.5)

# whoosh de entrada caricatura (ruido filtrado que sube)
t = t_(0.45)
rng = np.random.default_rng(7)
n = rng.normal(0, 1, len(t))
env = np.sin(np.pi * t / t[-1]) ** 2
y = np.zeros_like(n)
a = 0.0
for i in range(len(n)):
    k = 0.02 + 0.25 * (i / len(n))
    a += k * (n[i] - a)
    y[i] = a
guardar('cx_whoosh', y * env, 0.5)
# zarpazo: tres rasguños rápidos (ruido filtrado con barrido descendente)
t = t_(0.75)
rng = np.random.default_rng(11)
x = np.zeros_like(t)
for k in range(3):
    d = int(k * 0.09 * SR)
    L = int(0.2 * SR)
    n = rng.normal(0, 1, L)
    tt = np.arange(L) / SR
    y = np.zeros(L)
    a = 0.0
    for i in range(L):
        c = 0.5 - 0.42 * (i / L)
        a += c * (n[i] - a)
        y[i] = n[i] - a  # pasa-altos que va bajando
    env = (1 - np.exp(-tt * 300)) * np.exp(-tt * 14)
    x[d:d + L] += y * env * (1 - 0.15 * k)
guardar('cx_zarpazo', x, 0.7)

# spin: trompo que gira (tono con vibrato que acelera)
t = t_(0.7)
rate = 8 + 30 * (t / t[-1])
f = 600 + 120 * np.sin(2 * np.pi * np.cumsum(rate) / SR)
guardar('cx_spin', osc(f) * np.sin(np.pi * t / t[-1]) ** 0.6 * 0.8 + osc(2 * f) * 0.2 * np.exp(-t * 2), 0.45)
# riser épico (2.3 s): ruido que se abre + tono que sube, termina de golpe
t = t_(2.3)
rng = np.random.default_rng(21)
n = rng.normal(0, 1, len(t))
y = np.zeros_like(n)
a = 0.0
for i in range(len(n)):
    c = 0.01 + 0.5 * (i / len(n)) ** 2
    a += c * (n[i] - a)
    y[i] = a
tono = osc(110 * 2 ** (3 * (t / t[-1]) ** 1.5)) + 0.5 * osc(220 * 2 ** (3 * (t / t[-1]) ** 1.5))
env = (t / t[-1]) ** 2.2
guardar('cx_riser_epico', (y * 1.2 + tono * 0.35) * env, 0.7)

# boom épico: golpe sub que cae + platillo
t = t_(2.6)
sub = osc(70 * np.exp(-t * 1.6) + 32) * np.exp(-t * 1.5)
golpe = osc(160 * np.exp(-t * 30) + 60) * np.exp(-t * 18)
n = rng.normal(0, 1, len(t))
y = np.zeros_like(n)
a = 0.0
for i in range(len(n)):
    a += 0.6 * (n[i] - a)
    y[i] = n[i] - a
crash = y * np.exp(-t * 2.2) * 0.35
guardar('cx_boom_epico', sub + 0.8 * golpe + crash, 0.85)

# slam: golpe corto con cuerpo (para letras que azotan)
t = t_(0.45)
n = rng.normal(0, 1, len(t))
guardar('cx_slam', osc(120 * np.exp(-t * 14) + 48) * np.exp(-t * 9) + n * np.exp(-t * 60) * 0.35, 0.8)
print('ok')
