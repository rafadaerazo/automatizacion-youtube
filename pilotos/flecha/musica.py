"""Música propia del piloto, sin derechos de terceros. Cambia con cada escena según src/tiempos.json. Uso: musica.py CARPETA"""
import json, pathlib, sys
import numpy as np
FUERA = .72  # parte de la escena 6 en la que sale la punta; pinta.py la usa también
sr = 44100
def compone(T):
    D = T[-1][1] + .1; n = int(D * sr); o = np.zeros(n); r = np.random.default_rng(1); st = 60 / 112 / 4; hz = lambda m: 440 * 2 ** ((m - 69) / 12)
    def pon(a, en, g):
        i = int(en * sr); m = min(len(a), n - i)
        if i >= 0 and m > 0: o[i:i + m] += a[:m] * g
    def eje(d): return np.arange(int(d * sr)) / sr
    def suma(m, d, arm): x = eje(d); return sum(np.sin(2 * np.pi * hz(m) * k * x) * a for k, a in arm if hz(m) * k < 9000), x
    def pulso(m, d=.18, cae=9): y, x = suma(m, d, [(k, np.sin(np.pi * k * .25) / k) for k in range(1, 14)]); return y * np.exp(-x * cae) * np.minimum(1, x * 400) * np.minimum(1, (d - x) * 200)
    def laud(m, d=.9): y, x = suma(m, d, [(1, 1), (2, .6), (3, .4), (4, .22), (5, .14)]); return y * np.exp(-x * 5) * np.minimum(1, x * 600)
    def bajo(m, d=.3): y, x = suma(m, d, [(1, 1), (2, .5), (3, .3), (5, .1)]); return np.tanh(y * 1.4) * np.exp(-x * 4) * np.minimum(1, x * 300) * np.minimum(1, (d - x) * 100)
    def cuerda(m, d): y, x = suma(m, d, [(k, 1 / k) for k in range(1, 9)]); z, _ = suma(m + .08, d, [(k, 1 / k) for k in range(1, 9)]); return (y + z) * np.minimum(1, x * 5) * np.minimum(1, (d - x) * 6)
    def bombo(): x = eje(.35); return np.sin(2 * np.pi * (50 * x + 4 * (1 - np.exp(-x * 35)))) * np.exp(-x * 11)
    def caja(d=.14, c=26): x = eje(d); return (np.diff(r.normal(size=len(x) + 1)) * .5 + np.sin(2 * np.pi * 190 * x) * .5) * np.exp(-x * c)
    def plato(d=.04): return np.diff(np.diff(r.normal(size=int(d * sr) + 2))) * np.exp(-eje(d) * 90)[:int(d * sr)] * .4
    def sube(d): x = eje(d); return np.diff(r.normal(size=len(x) + 1)) * (x / d) ** 3 * .5 + np.sin(2 * np.pi * (180 * x + 260 * x * x / d)) * (x / d) ** 2 * .5
    sale = T[6][0] + (T[7][0] - T[6][0]) * FUERA
    #        raíces por compás de 8 pasos           arpegio (semitonos)
    M = {0: ([38, 38, 39, 38], (0, 7, 12, 13)), 1: ([38, 39, 38, 37], (0, 7, 12, 13)), 2: ([38, 36, 41, 38], (0, 7, 12, 15)), 3: ([43, 41, 39, 38], (0, 3, 7, 12)), 4: ([46, 48, 46, 48], (0, 4, 7, 12)), 5: ([38, 39, 41, 42, 43, 45], (0, 7, 12, 19)), 6: ([45, 46, 47, 48], (0, 1, 12, 13)), 7: ([41, 48, 38, 46], (0, 7, 12, 16)), 8: ([43, 45, 38, 38], (0, 4, 7, 12))}
    MEL = {2: [74, 0, 77, 76, 74, 0, 72, 74, 69, 0, 72, 74, 76, 0, 74, 0], 4: [82, 0, 79, 0, 82, 84, 0, 79], 7: [77, 0, 0, 76, 0, 74, 72, 0, 74, 0, 0, 77, 0, 79, 81, 0], 8: [74, 0, 78, 81, 0, 78, 81, 83, 86, 0, 83, 81, 78, 0, 81, 0]}
    ini = {}
    for i in range(int(D / st)):
        t = i * st; k = max([j for j in range(len(T)) if T[j][0] <= t + st / 2] or [0]); j = i - ini.setdefault(k, i)
        if sale - .3 < t < sale + 1.05: continue  # silencio y golpe de la punta al salir
        R, A = M[k]; q = R[(j // 8) % len(R)]; a = 1.12 if j % 4 == 0 else .8
        if k in (0, 1, 3, 5, 6): pon(bajo(q), t, .34 * a) if j % 8 in (0, 3, 6) or k == 6 else None; pon(pulso(q + 24 + A[j % 4]), t, .10 * a)
        else: pon(bajo(q), t, .32 * a) if j % 4 in (0, 3) else None; pon(laud(q + 24 + A[(j * 3) % 4]), t, .11 * a) if j % 2 == 0 else None
        if j % 8 == 0 and k != 4:
            for s in ((0, 7) if k in (0, 1, 6) else (0, 7, 12)): pon(cuerda(q + 12 + s, st * 8), t, .035)
        m = MEL.get(k); m = m and m[j % len(m)]
        if m: pon(laud(m, 1.1) if k in (2, 7) else pulso(m, .22, 6), t, .24 if k in (2, 7) else .17)
        if j % 8 == 0 or (j % 8 == 5 and k in (4, 6, 8)): pon(bombo(), t, .55)
        if j % 8 == 4 and k not in (2,): pon(caja(), t, .20 if k in (4, 6, 8) else .11)
        if k in (4, 5, 6, 8) or j % 2 == 0: pon(plato(), t, .10)
        if k == 6 and t > sale - 1.2: pon(caja(.08, 40), t + st / 2, .13)
    pon(sube(min(1.6, sale - T[6][0])), sale - min(1.6, sale - T[6][0]), .28); pon(bombo(), sale, .9)
    for x, notas in ((.2, (62, 66, 69)), (.33, (64, 67, 71)), (.46, (66, 69, 74)), (.62, (69, 74, 78, 81, 50))):
        for m in notas: pon(pulso(m, .13 if x < .6 else .75, 5 if x < .6 else 2.5), sale + x, .15)
    for i, (a, _) in enumerate(T): pon(bombo(), a, .5) if i else None
    pon(sube(.5), D - .5, .16)
    F = np.fft.rfft(o); f = np.fft.rfftfreq(n, 1 / sr); o = np.fft.irfft(F / np.sqrt(1 + (f / 7500) ** 4), n)
    e = int(.11 * sr); y = o.copy(); y[e:] += o[:-e] * .16; y[2 * e:] += o[:-2 * e] * .07
    return np.tanh(y / np.abs(y).max() * 1.5) * .8
if __name__ == '__main__':
    import soundfile as sf
    d = pathlib.Path(sys.argv[1]); y = compone(json.loads((d / 'src/tiempos.json').read_text())); assert np.isfinite(y).all() and .5 < np.abs(y).max() <= 1
    sf.write(d / 'public/musica.wav', y, sr); print(f'{len(y) / sr:.1f} s')
