"""Ritmo maqsum y melodía propia en escala hiyaz (re mib fa# sol la sib do). Uso: musica.py CARPETA"""
import json, pathlib, sys
import numpy as np, soundfile as sf
sr = 44100; d = pathlib.Path(sys.argv[1]); D = json.loads((d / 'src/tiempos.json').read_text())[-1][1]; n = int(D * sr); o = np.zeros(n); r = np.random.default_rng(4)
def pon(a, en, g): i = int(en * sr); m = max(0, min(len(a), n - i)); o[i:i + m] += a[:m] * g
def cuerda(m, dur=.9):  # cuerda pulsada (Karplus-Strong)
    p = int(sr / (440 * 2 ** ((m - 69) / 12))); b = r.uniform(-1, 1, p); s = []
    for _ in range(int(dur * sr / p) + 1): s.append(b); b = .498 * (b + np.roll(b, 1))
    return np.concatenate(s)
x = np.arange(int(.4 * sr)) / sr
dum = np.sin(2 * np.pi * (78 * x + 1.5 * (1 - np.exp(-x * 35)))) * np.exp(-x * 10); tak = np.diff(r.normal(size=len(x) + 1)) * np.exp(-x * 60) + .5 * np.sin(2 * np.pi * 420 * x) * np.exp(-x * 45)
B = 60 / 124 / 2; C = int(D / (8 * B)) + 1
A = [[74, 75, 78, 79, 78, 75, 74, None], [74, None, 78, 79, 81, 79, 78, 75], [81, 82, 81, 79, 78, 79, 78, 75], [78, 75, 74, 72, 74, None, 74, None]]
for c in range(C):
    for k, g in enumerate('DT_TD_T_'):
        t = (c * 8 + k) * B
        if g == 'D': pon(dum, t, .55); pon(cuerda(38, .7), t, .3)
        if g == 'T': pon(tak, t, .2)
        elif k % 2: pon(tak, t, .06)
        m = A[c % 4][k]
        if m: pon(cuerda(m), t, .22); pon(cuerda(m - 12), t, .12)
o *= np.minimum(1, (D - np.arange(n) / sr) / .25); y = np.tanh(o / np.abs(o).max() * 1.5) * .8; assert np.isfinite(y).all(); sf.write(d / 'public/musica.wav', y, sr); print(f'{D:.1f} s')
