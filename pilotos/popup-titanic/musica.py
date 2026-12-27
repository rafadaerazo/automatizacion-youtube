"""Caja de música propia, sin derechos de terceros. Uso: musica.py CARPETA"""
import json, pathlib, sys
import numpy as np, soundfile as sf
sr = 44100; d = pathlib.Path(sys.argv[1]); T = json.loads((d / 'src/tiempos.json').read_text()); D = T[-1][1] + .1; n = int(D * sr); o = np.zeros(n); r = np.random.default_rng(4)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def pon(a, en, g): i = int(en * sr); m = min(len(a), n - i); o[i:i + max(m, 0)] += a[:max(m, 0)] * g
def lengua(m): x = np.arange(int(1.6 * sr)) / sr; return sum(np.sin(2 * np.pi * hz(m) * k * x) * a * np.exp(-x * c) for k, a, c in ((1, 1, 3), (2.01, .3, 5), (5.4, .22, 14), (8.9, .1, 25)))
V = [(81, 0), (77, 1), (76, 2), (77, 2.5), (74, 3), (69, 4), (72, 5), (70, 6), (74, 7), (77, 8), (76, 9), (73, 10), (69, 11)]; P = .3
for v in range(int(D / (12 * P)) + 1):
    for m, k in V: pon(lengua(m), (v * 12 + k) * P + r.uniform(0, .012), .16)
    for k, m in enumerate((50, 57, 53, 46, 53, 58, 55, 58, 62, 45, 52, 57)): pon(lengua(m + 12), (v * 12 + k) * P, .06)
x = np.arange(n) / sr
for m in (38, 45): o += np.sin(2 * np.pi * hz(m) * x) * .05 * np.minimum(1, x / 2)
e = np.ones(n); c = int((T[7][0] + 2.75) * sr); e[c:] = np.exp(-np.arange(n - c) / sr * 9); o *= e  # calla cuando cae la cara
s = np.arange(int(1.2 * sr)) / sr; pon(np.diff(r.normal(size=len(s) + 1)) * (s / 1.2) ** 3, T[7][0] + 1.55, .1)  # aire que sube antes del golpe
for k, m in enumerate((81, 77, 74, 69, 62)): a = lengua(m); pon(np.interp(np.arange(len(a)) * (1 - .012 * k), np.arange(len(a)), a), T[8][0] + .75 + k * (.34 + k * .035), .15)  # la caja de música se queda sin cuerda
y = np.tanh(o / np.abs(o).max() * 1.2) * .85; assert np.isfinite(y).all(); sf.write(d / 'public/musica.wav', y, sr); print(f'{D:.1f} s')
