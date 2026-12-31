"""Alarga la canción del mural para el cierre con logo: busca hacia atrás el instante que más se parece al final
y sigue desde ahí con un cruce corto (el corte cae a tiempo).
Uso: python3 scripts/mural_cancion_larga.py entrada.wav salida.wav segundos"""
import subprocess, sys
import numpy as np

SR = 48000


def lee(p):
    b = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(b, np.float32).reshape(-1, 2).astype(np.float64)


def corr(m, fin, win, a, b):
    """parecido (correlación normalizada) de los `win` previos a `fin` con los previos a cada punto entre a y b"""
    ref = m[fin - win:fin] - m[fin - win:fin].mean()
    seg = m[a - win:b]
    n = 1 << int(np.ceil(np.log2(len(seg) + win)))
    c = np.fft.irfft(np.fft.rfft(seg, n) * np.conj(np.fft.rfft(ref, n)), n)[:b - a]
    e = np.concatenate([[0], np.cumsum(seg ** 2)])
    return c / (np.sqrt((e[win:win + b - a] - e[:b - a]) * (ref ** 2).sum()) + 1e-9)


def main():
    ent, sal, dur = sys.argv[1], sys.argv[2], float(sys.argv[3])
    x = lee(ent)
    m = x.mean(1)
    falta = dur - len(x) / SR
    win = int(1.5 * SR)
    mejor = []
    for fin_s in np.arange(len(x) / SR - 1.6, len(x) / SR - 0.1, 0.1):
        fin = int(fin_s * SR)
        tope = len(x) - int((dur - fin_s) * SR)  # que alcance la canción para llegar a dur
        if tope <= win:
            continue
        c = corr(m, fin, win, win, tope)
        j = int(np.argmax(c))
        mejor.append((c[j], fin, win + j))
    mejor.sort(reverse=True)
    for q, fin, j in mejor[:5]:
        print(f'parecido {q:.3f}: en {fin / SR:.2f}s sigue desde {j / SR:.3f}s')
    q, fin, j = mejor[0]
    k = int(0.06 * SR)
    r = np.linspace(0, 1, k)[:, None]
    total = int(dur * SR)
    y = np.concatenate([x[:fin - k], x[fin - k:fin] * np.cos(r * np.pi / 2) ** 2 + x[j - k:j] * np.sin(r * np.pi / 2) ** 2, x[j:]])[:total]
    print(f'faltaban {falta:.2f}s, queda de {len(y) / SR:.2f}s')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-i', '-', '-c:a', 'pcm_s16le', sal], input=y.astype(np.float32).tobytes(), check=True)


main()
