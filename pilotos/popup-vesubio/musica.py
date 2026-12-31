"""Caja de música: «En la gruta del rey de la montaña», de Grieg (1875, dominio público), acelerando. Uso: musica.py CARPETA"""
import json, pathlib, sys
import numpy as np, soundfile as sf
sr = 44100; d = pathlib.Path(sys.argv[1]); T = json.loads((d / 'src/tiempos.json').read_text()); P = json.loads((d / 'src/palabras.json').read_text()); D = T[-1][1]; n = int(D * sr); o = np.zeros(n); r = np.random.default_rng(4)
hz = lambda m: 440 * 2 ** ((m - 69) / 12); W = lambda i, k: T[i][0] + P[i][k]
def pon(a, en, g): i = int(en * sr); m = min(len(a), n - i); o[i:i + max(m, 0)] += a[:max(m, 0)] * g
def lengua(m): x = np.arange(int(1.6 * sr)) / sr; return sum(np.sin(2 * np.pi * hz(m) * k * x) * a * np.exp(-x * c) for k, a, c in ((1, 1, 3), (2.01, .3, 5), (5.4, .22, 14), (8.9, .1, 25)))
# «En la gruta del rey de la montaña»: si do# re mi fa# re fa# | fa do# fa | mi do mi | si do# re mi fa# re fa# si | la fa# re fa# la
V = [(59, 0), (61, .5), (62, 1), (64, 1.5), (66, 2), (62, 2.5), (66, 3), (65, 4), (61, 4.5), (65, 5), (64, 6), (60, 6.5), (64, 7), (59, 8), (61, 8.5), (62, 9), (64, 9.5), (66, 10), (62, 10.5), (66, 11), (71, 11.5), (69, 12), (66, 12.5), (62, 13), (66, 13.5), (69, 14)]
corte = W(7, 3) - .1; cierra = W(9, 8) - .15; t = 0.; v = 0
while t < corte + 1:  # cada vuelta, más deprisa, como en la obra
    B = max(.23, .46 - .05 * v); s = 12 if v % 2 else 0
    for m, k in V: pon(lengua(m + 12 + s), t + k * B + r.uniform(0, .01), .17)
    for k in range(16): pon(lengua((47, 54)[k % 2]), t + k * B, .13)
    t += 16 * B; v += 1
x = np.arange(n) / sr
for m in (35, 42): o += np.sin(2 * np.pi * hz(m) * x) * .05 * np.minimum(1, x / 2)
e = np.ones(n); c = int(corte * sr); e[c:] = np.exp(-np.arange(n - c) / sr * 9); o *= e  # calla cuando cae el sello
for k, m in enumerate((71, 69, 66, 62)): a = lengua(m + 12); pon(np.interp(np.arange(len(a)) * (1 - .012 * k), np.arange(len(a)), a), cierra + .5 + k * (.32 + k * .03), .15)  # se queda sin cuerda
y = np.tanh(o / np.abs(o).max() * 1.2) * .85; assert np.isfinite(y).all(); sf.write(d / 'public/musica.wav', y, sr); print(f'{D:.1f} s')
