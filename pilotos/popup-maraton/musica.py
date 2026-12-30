"""Caja de música: galop infernal de Offenbach (1858, dominio público), a cuerda. Uso: musica.py CARPETA"""
import json, pathlib, sys
import numpy as np, soundfile as sf
sr = 44100; d = pathlib.Path(sys.argv[1]); T = json.loads((d / 'src/tiempos.json').read_text()); P = json.loads((d / 'src/palabras.json').read_text()); D = T[-1][1]; n = int(D * sr); o = np.zeros(n); r = np.random.default_rng(4)
hz = lambda m: 440 * 2 ** ((m - 69) / 12); W = lambda i, k: T[i][0] + P[i][k]
def pon(a, en, g): i = int(en * sr); m = min(len(a), n - i); o[i:i + max(m, 0)] += a[:max(m, 0)] * g
def lengua(m): x = np.arange(int(1.6 * sr)) / sr; return sum(np.sin(2 * np.pi * hz(m) * k * x) * a * np.exp(-x * c) for k, a, c in ((1, 1, 3), (2.01, .3, 5), (5.4, .22, 14), (8.9, .1, 25)))
# galop: do | re fa mi re | sol sol | sol la mi fa | re re | re fa mi re | do do' si la | sol fa mi re
V = [(72, 0), (72, 1), (74, 2), (77, 2.5), (76, 3), (74, 3.5), (79, 4), (79, 5), (79, 6), (81, 6.5), (76, 7), (77, 7.5), (74, 8), (74, 9), (74, 10), (77, 10.5), (76, 11), (74, 11.5), (72, 12), (84, 12.5), (83, 13), (81, 13.5), (79, 14), (77, 14.5), (76, 15), (74, 15.5)]
B = .4; corte = W(7, 3) - .1; cierra = W(9, 9) - .15
for v in range(int(D / (16 * B)) + 1):
    for m, k in V: pon(lengua(m), (v * 16 + k) * B + r.uniform(0, .012), .17)
    for k in range(16): pon(lengua((48, 55)[k % 2]), (v * 16 + k) * B, .12); pon(lengua(64), (v * 16 + k + .5) * B, .05)
x = np.arange(n) / sr
for m in (36, 43): o += np.sin(2 * np.pi * hz(m) * x) * .05 * np.minimum(1, x / 2)
e = np.ones(n); c = int(corte * sr); e[c:] = np.exp(-np.arange(n - c) / sr * 9); o *= e  # calla cuando cae el sello
for k, m in enumerate((84, 83, 81, 79)): a = lengua(m); pon(np.interp(np.arange(len(a)) * (1 - .012 * k), np.arange(len(a)), a), cierra + .5 + k * (.32 + k * .03), .15)  # se queda sin cuerda
y = np.tanh(o / np.abs(o).max() * 1.2) * .85; assert np.isfinite(y).all(); sf.write(d / 'public/musica.wav', y, sr); print(f'{D:.1f} s')
