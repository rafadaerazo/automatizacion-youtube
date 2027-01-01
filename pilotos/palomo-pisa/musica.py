"""Sintonía propia de «Palomo informa»: telediario urgente y un arrullo de cuatro notas (cu-CÚ, cu-cú), que es la firma. Uso: musica.py CARPETA"""
import json, pathlib, sys
import numpy as np, soundfile as sf
sr = 44100; d = pathlib.Path(sys.argv[1]); D = json.loads((d / 'src/tiempos.json').read_text())[-1][1]; n = int(D * sr); o = np.zeros(n); r = np.random.default_rng(7)
def pon(a, en, g): i = int(en * sr); m = max(0, min(len(a), n - i)); o[i:i + m] += a[:m] * g
def nota(m, dur, cae, arm): x = np.arange(int(dur * sr)) / sr; f = 440 * 2 ** ((m - 69) / 12); return sum(np.sin(2 * np.pi * f * k * x) / k for k in range(1, arm)) * np.minimum(1, x * 120) * np.exp(-x * cae) * np.minimum(1, (dur - x) * 60)
x = np.arange(int(.25 * sr)) / sr; bombo = np.sin(2 * np.pi * (52 * x + 2 * (1 - np.exp(-x * 40)))) * np.exp(-x * 14); plato = np.diff(r.normal(size=len(x) + 1)) * np.exp(-x * 55)
B = 60 / 128 / 2; A = [(50, [62, 65, 69]), (46, [62, 65, 70]), (53, [60, 65, 69]), (45, [61, 64, 69])]  # re menor, si bemol, fa, la mayor
for c in range(int(D / (8 * B)) + 1):
    b, ac = A[c % 4]
    for k in range(8):
        t = (c * 8 + k) * B; pon(nota(ac[(0, 2, 1, 2)[k % 4]] + 12, B, 16, 7), t, .13); pon(plato, t, .05 if k % 2 else .02)
        if k % 4 == 0: pon(bombo, t, .5); pon(nota(b - 12, B * 1.6, 5, 9), t, .28)
        if k % 4 == 2: pon(nota(b - 5, B * 1.2, 7, 9), t, .2)
    if c % 2 == 0:
        for k, du in ((0, 2), (3, 1), (4, 3)): [pon(nota(m, du * B, 3, 10), (c * 8 + k) * B, .07) for m in ac]
def cu(m, dur):  # arrullo: nota redonda que sube y cae, con aire en la garganta
    x = np.arange(int(dur * sr)) / sr; z = x / dur; f = 440 * 2 ** ((m - 69 + 1.6 * np.sin(np.pi * z) - 1.2 * z ** 3) / 12); w = 2 * np.pi * np.cumsum(f) / sr
    return (np.sin(w) + .32 * np.sin(2 * w) + .1 * np.sin(3 * w)) * np.sin(np.pi * z) ** .6 * (1 + .35 * np.sin(2 * np.pi * 27 * x))
Ts = json.loads((d / 'src/tiempos.json').read_text()); TN = o.std() / .2
for t0 in (Ts[1][0] + .05,):
    o[int(t0 * sr):int((t0 + 1.25) * sr)] *= .45
    for k, m, du in ((0, 62, .8), (1, 69, 1.5), (3, 65, .8), (4, 62, 1.6)): pon(cu(m, du * B * 1.15), t0 + k * B, 1.1 * TN); pon(cu(m + 12, du * B * 1.15), t0 + k * B, .35 * TN)
o *= np.minimum(1, (D - np.arange(n) / sr) / .1); y = np.tanh(o / np.abs(o).max() * 1.6) * .8; assert np.isfinite(y).all(); sf.write(d / 'public/musica.wav', y, sr); print(f'{D:.1f} s')
