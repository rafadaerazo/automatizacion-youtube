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
corte = int(T[-1][0] * sr); o[corte:] *= np.exp(-np.arange(n - corte) / sr * 5); y = np.tanh(o / np.abs(o).max() * 1.2) * .85; assert np.isfinite(y).all(); sf.write(d / 'public/musica.wav', y, sr); print(f'{D:.1f} s')
