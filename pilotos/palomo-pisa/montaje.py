"""Corta la voz de Elio (src/base.wav) y deja huecos mudos para la torre. Escribe voz.wav, tiempos, palabras y guion.json."""
import json, pathlib
import numpy as np, soundfile as sf
d = pathlib.Path(__file__).parent; v, sr = sf.read(d / 'src/base.wav'); v = v if v.ndim == 1 else v.mean(1)
# (texto, desde, hasta, palabras) de la base, o (texto, duración) si es un momento mudo
S = [("¡Última hora! Le quitan el suelo a la torre de Pisa... ¡para que no se caiga!", 0, 4.12, [0, .56, .96, 1.12, 1.44, 1.52, 1.76, 1.84, 2, 2.24, 2.48, 2.96, 3.12, 3.28, 3.44, 3.6]),
 ("Palomo informa.", 1.4), ("Trescientos sesenta y un agujeros, y ochenta toneladas de cemento.", 8.5, 12.0, [8.6, 8.85, 9.1, 9.38, 9.68, 10.24, 10.52, 10.8, 11.44, 11.52]),
 ("Se inclina más.", 1.6), ("Le congelan el suelo. Y una noche, empieza a moverse.", 15.8, 19.3, [15.92, 16.08, 16.8, 16.88, 17.55, 17.68, 17.88, 18.24, 18.64, 18.8]),
 ("¡Plomo, rápido!", 2.0), ("¿Y qué funcionó? Quitarle setenta toneladas de tierra, justo del lado contrario.", 21.28, 25.42, [21.36, 21.46, 21.6, 22.22, 22.6, 23.04, 23.68, 23.76, 24.16, 24.48, 24.64, 24.88]),
 ("Se enderezó cuarenta y cinco centímetros. Y ahí pararon, a propósito.", 25.48, 29.05, [25.5, 25.6, 25.9, 26.2, 26.5, 26.8, 27.5, 27.6, 27.92, 28.4, 28.56]),
 ("Una torre recta la tiene cualquiera.", 2.4), ("Y ahora les dejamos, porque nos llega una...", 32.2, 34.9, [32.32, 32.56, 32.88, 33.04, 33.52, 33.76, 33.92, 34.4])]
F = [[["impact/slam", 0, .4], ["break/rock", 1.2, .45], ["swoosh/in", 2.8, .3], ["impact/slam", 3.6, .35]], [["impact/slam", .05, .4]], [["hammer/nail", .1, .4], ["water/pour", 2.0, .45], ["coin/bright", 3.1, .2]],
 [["door/creak", 0, .6], ["impact/slam", .35, .5]], [["water/sizzle", .15, .5], ["ice/crack", .8, .45], ["door/creak", 2.4, .4], ["pop/pluck", 2.5, .4]], [["impact/slam", .25, .5], ["impact/slam", .65, .5], ["impact/slam", 1.05, .5], ["impact/slam", 1.45, .5]],
 [["break/rock", .9, .4], ["break/rock", 2.2, .35], ["pop/soft", 2.9, .4]], [["door/creak", .1, .3], ["coin/bright", .45, .25], ["pop/pluck", 2.1, .5]], [["switch/small", .5, .7], ["switch/small", 1.0, .7], ["pop/bubble", 1.45, .9], ["switch/small", 1.9, .6]], [["whoosh/soft", 1.2, .35], ["whoosh/fast", 2.1, .4]]]
o, T, P, L, t = [], [], [], [], 0
for s, f in zip(S, F, strict=True):
    if len(s) == 2: a = np.zeros(int(s[1] * sr)); p = [0] * len(s[0].split())
    else:
        a = v[int(s[1] * sr):int(s[2] * sr)].copy(); m = int(.02 * sr); a[:m] *= np.linspace(0, 1, m); a[-m:] *= np.linspace(1, 0, m); p = [round(max(0, x - s[1]), 2) for x in s[3]]
    assert len(p) == len(s[0].split()), s[0]
    o.append(a); T.append([round(t, 3), round(t + len(a) / sr, 3)]); P.append(p); t += len(a) / sr; L.append(dict(quien='narrador' if len(s) > 2 else 'mudo', texto=s[0], efectos=f))
sf.write(d / 'public/voz.wav', np.concatenate(o), sr); (d / 'src/tiempos.json').write_text(json.dumps(T)); (d / 'src/palabras.json').write_text(json.dumps(P))
g = json.loads((d / 'guion.json').read_text()); g['lineas'] = L; (d / 'guion.json').write_text(json.dumps(g, ensure_ascii=False, indent=1)); print(f'{t:.1f} s')
