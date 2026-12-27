"""Música propia del piloto, sin derechos de terceros: reloj, bajo tenso y un vals lejano, como la orquesta del barco. Uso: musica.py CARPETA"""
import json, pathlib, sys
import numpy as np
sr = 44100
def compone(T):
    D = T[-1][1] + .1; n = int(D * sr); o = np.zeros(n); lejos = np.zeros(n); r = np.random.default_rng(2); hz = lambda m: 440 * 2 ** ((m - 69) / 12); eje = lambda d: np.arange(int(d * sr)) / sr
    def pon(a, en, g, d=o):
        i = int(en * sr); m = min(len(a), n - i)
        if i >= 0 and m > 0: d[i:i + m] += a[:m] * g
    def tono(m, d, arm, cae=0): x = eje(d); return sum(np.sin(2 * np.pi * hz(m) * k * x) * a for k, a in arm) * np.exp(-x * cae) * np.minimum(1, x * 8) * np.minimum(1, (d - x) * 6)
    def tic(f): x = eje(.05); return np.sin(2 * np.pi * f * x) * np.exp(-x * 110)
    def latido(): x = eje(.4); return np.sin(2 * np.pi * (44 * x + 3 * (1 - np.exp(-x * 30)))) * np.exp(-x * 9)
    def sube(d): x = eje(d); return (np.diff(r.normal(size=len(x) + 1)) * .4 + np.sin(2 * np.pi * (110 * x + 190 * x * x / d))) * (x / d) ** 3
    corte, fin = T[7][0] + .85, T[8][0]
    for i in range(int(D / .5)):
        t = i * .5
        if corte < t < fin + 2.1: continue  # silencio cuando todos te miran
        pon(tic(2300 if i % 2 else 1700), t, .16); k = sum(a <= t for a, _ in T) - 1; ritmo = 4 if k < 2 else 2
        if i % ritmo == 0: pon(latido(), t, .55); pon(latido(), t + .2, .35)
        if i % 4 == 0: q = [38, 38, 39, 37, 38, 41, 39, 37][(i // 4) % 8]; [pon(tono(q + s, 2.3, [(1, 1), (2, .5), (3, .3), (4, .15)]), t, g) for s, g in ((0, .22), (7, .08), (12.08, .06))]
    # vals propio en re menor, de lejos, desde que sales a cubierta
    V = [(74, 2), (77, 1), (76, 2), (72, 1), (74, 1), (69, 1), (65, 1), (69, 3), (70, 2), (74, 1), (72, 2), (69, 1), (67, 1), (70, 1), (67, 1), (62, 3)]; t = T[4][0]; j = 0
    while t < corte - .3: m, d = V[j % len(V)]; x = eje(d * .42 + .2); vib = 5 * np.sin(2 * np.pi * 5.5 * x) / 5.5; y = sum(np.sin(2 * np.pi * hz(m) * k * x + k * vib * .5) / k for k in range(1, 7)); pon(y * np.minimum(1, x * 14) * np.minimum(1, (x[-1] - x) * 8), t, .12, lejos); t += d * .42; j += 1
    F = np.fft.rfft(lejos); f = np.fft.rfftfreq(n, 1 / sr); lejos = np.fft.irfft(F * (f > 350) / (1 + (f / 1500) ** 4), n); e = int(.17 * sr)
    for k, g in ((1, .5), (2, .3), (3, .18)): o[k * e:] += lejos[:-k * e] * g
    o += lejos
    for a, _ in T[1:8]: pon(latido(), a, .7)
    pon(sube(1.1), corte - 1.1, .35); pon(sube(1.0), fin + 1.1, .3)
    for s in (0, 6, 11, 13): pon(tono(50 + s, D - fin - 2.1, [(1, 1), (2, .5), (3, .35), (5, .2)]), fin + 2.13, .16)
    return np.tanh(o / np.abs(o).max() * 1.4) * .85
if __name__ == '__main__':
    import soundfile as sf
    d = pathlib.Path(sys.argv[1]); y = compone(json.loads((d / 'src/tiempos.json').read_text())); assert np.isfinite(y).all() and .5 < np.abs(y).max() <= 1
    sf.write(d / 'public/musica.wav', y, sr); print(f'{len(y) / sr:.1f} s')
