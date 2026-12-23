"""Genera voz.wav, fondo.wav y tiempos.json de un short. Uso: .cache/venv/bin/python scripts/voz.py shorts/NNN-nombre"""
import json, pathlib, sys
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
raiz = pathlib.Path(__file__).resolve().parent.parent
d = pathlib.Path(sys.argv[1])
g = json.loads((d / 'guion.json').read_text())
_k, _p = [], {}
def kokoro():
    if not _k: _k.append(Kokoro(str(raiz / '.cache/kokoro/kokoro-v1.0.onnx'), str(raiz / '.cache/kokoro/voices-v1.0.bin')))
    return _k[0]
def decir(texto, loc, vel, tono):
    """loc: voz de Kokoro (em_alex) o 'piper:davefx'. tono < 1 = más grave. Siempre a 24000 Hz."""
    if not loc.startswith('piper:'):
        return kokoro().create(texto, voice=loc, speed=vel, lang='es', trim=False)[0]
    from piper import PiperVoice, SynthesisConfig
    n = loc[6:]
    v = _p.setdefault(n, None) or _p.__setitem__(n, PiperVoice.load(str(raiz / f'.cache/piper/{n}.onnx'))) or _p[n]
    c = [x for x in v.synthesize(texto, SynthesisConfig(speaker_id=0 if n == 'sharvard' else None, length_scale=tono / vel, noise_scale=.8, noise_w_scale=.9))]
    a = np.concatenate([x.audio_float_array for x in c]); m = int(len(a) * 24000 / c[0].sample_rate / tono)
    return np.interp(np.linspace(0, len(a) - 1, m), np.arange(len(a)), a).astype('float32') * .9
sr, out, T, t = 24000, [], [], 0.0
for l in g['lineas']:
    a = decir(l.get('voz', l['texto']), l.get('locutor', g.get('locutor', 'em_alex')), l.get('velocidad', g.get('velocidad', 1.08)), l.get('tono', g.get('tono', 1)))
    v = np.where(np.abs(a) > .004)[0]
    a = a[max(0, v[0] - int(sr * .06)):v[-1] + int(sr * .1)]
    a = np.concatenate([a, np.zeros(int(sr * .14), dtype=a.dtype)])
    T.append([t, t + len(a) / sr]); t += len(a) / sr; out.append(a)
sf.write(d / 'public/voz.wav', np.concatenate(out), sr)
(d / 'src/tiempos.json').write_text(json.dumps(T))

# Fondo y efectos sintetizados aquí: sin derechos de terceros
sr = 44100; D = T[-1][1] + 1.0; n = int(D * sr); t = np.arange(n) / sr; r = np.random.default_rng(3); o = np.zeros(n)
def add(a, at, gan):
    i = int(at * sr); m = min(len(a), n - i)
    if m > 0: o[i:i + m] += a[:m] * gan
def drum(d=.35, f=70):
    x = np.arange(int(d * sr)) / sr; return np.sin(2 * np.pi * (f * x + 1.2 * (1 - np.exp(-x * 30)))) * np.exp(-x * 11)
def snare(d=.09):
    x = np.arange(int(d * sr)) / sr; return np.diff(r.normal(size=len(x) + 1)) * np.exp(-x * 45)
def whoosh(d=.35):
    m = int(d * sr); return np.convolve(r.normal(size=m), np.ones(12) / 12, 'same') * np.sin(np.pi * np.arange(m) / m) ** 2
b = 60 / g.get('bpm', 104)
for i in range(int((D - 1) / (b / 2))):
    s = i % 8
    if s in (0, 4): add(drum(), i * b / 2, .30)
    if s in (2, 6, 7): add(snare(), i * b / 2, .05)
for i, (f, gan) in enumerate([(73.4, .05), (110, .035), (146.8, .02)]):
    o += gan * np.sin(2 * np.pi * f * t) * (.7 + .3 * np.sin(2 * np.pi * .12 * t + i))
for i, (a, _) in enumerate(T):
    if i: add(whoosh(), a - .15, .35)
    add(drum(.5, 52), a + (.35 if i else 0), .45)
add(drum(.7, 42), T[0][1] - .95, .8)
o *= np.minimum(1, (D - t) / .8)
sf.write(d / 'public/fondo.wav', np.clip(o, -1, 1), sr)
print(f'{len(T)} frases, {D:.1f} s')
