"""Caja de música: «London's Burning» (canon tradicional, dominio público), en menor. Uso: musica.py CARPETA"""
import json, pathlib, sys
import numpy as np, soundfile as sf
sr = 44100; d = pathlib.Path(sys.argv[1]); T = json.loads((d / 'src/tiempos.json').read_text()); P = json.loads((d / 'src/palabras.json').read_text()); D = T[-1][1]; n = int(D * sr); o = np.zeros(n); r = np.random.default_rng(4)
hz = lambda m: 440 * 2 ** ((m - 69) / 12); W = lambda i, k: T[i][0] + P[i][k]
def pon(a, en, g): i = int(en * sr); m = min(len(a), n - i); o[i:i + max(m, 0)] += a[:max(m, 0)] * g
def lengua(m): x = np.arange(int(1.6 * sr)) / sr; return sum(np.sin(2 * np.pi * hz(m) * k * x) * a * np.exp(-x * c) for k, a, c in ((1, 1, 3), (2.01, .3, 5), (5.4, .22, 14), (8.9, .1, 25)))
# do do fa fa | sol sol la la | do' do' | do' si la la (la y si bemoles: menor)
V = [(72, 0), (72, .5), (77, 1), (77, 2), (72, 3), (72, 3.5), (77, 4), (77, 5), (79, 6), (79, 6.5), (80, 7), (80, 8), (79, 9), (79, 9.5), (80, 10), (80, 11), (84, 12), (84, 14), (84, 15), (84, 17), (84, 18), (82, 18.5), (80, 19), (80, 20), (84, 21), (82, 21.5), (80, 22), (80, 23)]
B = .29; corte = W(7, 3) - .1; cierra = W(9, 6) - .15
for v in range(int(D / (24 * B)) + 1):
    for m, k in V: pon(lengua(m), (v * 24 + k) * B + r.uniform(0, .012), .17)
    for m, k in V: pon(lengua(m - 12), (v * 24 + k + 6) * B, .05)  # entra en canon, una octava abajo
    for k in range(0, 24, 3): pon(lengua((53, 60)[k // 3 % 2]), (v * 24 + k) * B, .1)
x = np.arange(n) / sr
for m in (41, 48): o += np.sin(2 * np.pi * hz(m) * x) * .05 * np.minimum(1, x / 2)
e = np.ones(n); c = int(corte * sr); e[c:] = np.exp(-np.arange(n - c) / sr * 9); o *= e  # calla cuando cae el sello
s = np.arange(int(1.0 * sr)) / sr; pon(np.diff(r.normal(size=len(s) + 1)) * s ** 3, W(6, 9) - 1.05, .1)  # aire que sube antes de la explosión
for k, m in enumerate((84, 82, 80, 77)): a = lengua(m); pon(np.interp(np.arange(len(a)) * (1 - .012 * k), np.arange(len(a)), a), cierra + .5 + k * (.32 + k * .03), .15)  # se queda sin cuerda
y = np.tanh(o / np.abs(o).max() * 1.2) * .85; assert np.isfinite(y).all(); sf.write(d / 'public/musica.wav', y, sr); print(f'{D:.1f} s')
