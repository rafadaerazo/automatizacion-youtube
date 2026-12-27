"""Genera voz.wav, fondo.wav y tiempos.json de un short. Uso: .cache/venv/bin/python scripts/voz.py shorts/NNN-nombre [--fondo]
Con --fondo no toca la voz: usa voz.wav y tiempos.json de scripts/cuadrar.py (voces de Google) y solo hace el fondo."""
import json, pathlib, subprocess, sys, tempfile
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
raiz = pathlib.Path(__file__).resolve().parent.parent
d = pathlib.Path(sys.argv[1])
g = json.loads((d / 'guion.json').read_text())
_k, _p = [], {}
def kokoro():
    if not _k: _k.append(Kokoro(str(raiz / '.cache/kokoro/kokoro-v1.0.onnx'), str(raiz / '.cache/kokoro/voices-v1.0.bin')))
    return _k[0]
def a24(a, de, tono):
    """Pasa a 24000 Hz; filtra antes si hay que bajar la frecuencia de muestreo."""
    m = int(len(a) * 24000 / de / tono); F = np.fft.rfft(a); F[int(len(F) * min(1, m / len(a))):] = 0; a = np.fft.irfft(F, len(a))
    return np.interp(np.linspace(0, len(a) - 1, m), np.arange(len(a)), a).astype('float32')
def decir(texto, loc, vel, tono):
    """loc: voz de Kokoro (em_alex) 'super:8' (Supertonic, 0-9) o 'piper:davefx'. tono < 1 = más grave. Siempre a 24000 Hz."""
    if loc.startswith('super:'):
        import sherpa_onnx as s
        if 'super' not in _p:
            c, f = str(raiz / '.cache/super') + '/', '.int8.onnx'
            _p['super'] = s.OfflineTts(s.OfflineTtsConfig(model=s.OfflineTtsModelConfig(num_threads=4, supertonic=s.OfflineTtsSupertonicModelConfig(
                duration_predictor=c + 'duration_predictor' + f, text_encoder=c + 'text_encoder' + f, vector_estimator=c + 'vector_estimator' + f, vocoder=c + 'vocoder' + f,
                tts_json=c + 'tts.json', unicode_indexer=c + 'unicode_indexer.bin', voice_style=c + 'voice.bin'))))
        q = s.GenerationConfig(); q.sid = int(loc[6:]); q.speed = vel / tono; q.num_steps = 24; q.extra = {'lang': 'es'}
        x = _p['super'].generate(texto, q); return a24(np.array(x.samples), x.sample_rate, tono)
    if not loc.startswith('piper:'):
        return kokoro().create(texto, voice=loc, speed=vel, lang='es', trim=False)[0]
    from piper import PiperVoice, SynthesisConfig
    n = loc[6:]
    v = _p.setdefault(n, None) or _p.__setitem__(n, PiperVoice.load(str(raiz / f'.cache/piper/{n}.onnx'))) or _p[n]
    c = [x for x in v.synthesize(texto, SynthesisConfig(speaker_id=0 if n == 'sharvard' else None, length_scale=tono / vel, noise_scale=.8, noise_w_scale=.9))]
    return a24(np.concatenate([x.audio_float_array for x in c]), c[0].sample_rate, tono) * .9
sr, out, T, t = 24000, [], [], 0.0
solo = '--fondo' in sys.argv
for l in [] if solo else g['lineas']:
    a = decir(l.get('voz', l['texto']), l.get('locutor', g.get('locutor', 'em_alex')), l.get('velocidad', g.get('velocidad', 1.08)), l.get('tono', g.get('tono', 1)))
    v = np.where(np.abs(a) > .004)[0]
    a = a[max(0, v[0] - int(sr * .06)):v[-1] + int(sr * .1)]
    a = np.concatenate([a, np.zeros(int(sr * l.get('pausa', .14)), dtype=a.dtype)])
    T.append([t, t + len(a) / sr]); t += len(a) / sr; out.append(a)
if solo: T = json.loads((d / 'src/tiempos.json').read_text())
else: sf.write(d / 'public/voz.wav', np.concatenate(out), sr); (d / 'src/tiempos.json').write_text(json.dumps(T))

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
# En los largos, los capítulos de "calma" van sin percusión y el golpe suena solo al cambiar de capítulo
cap = [l.get('cap') for l in g['lineas']]; calma = [T[i] for i, c in enumerate(cap) if c in g.get('calma', [])]
propia = g.get('musica_propia')  # la carpeta trae su música: aquí solo golpes y efectos
for i in range(0 if propia else int((D - 1) / (b / 2))):
    s = i % 8
    if any(x <= i * b / 2 < y for x, y in calma): continue
    if s in (0, 4): add(drum(), i * b / 2, .30)
    if s in (2, 6, 7): add(snare(), i * b / 2, .05)
for i, (f, gan) in enumerate([] if propia else [(73.4, .05), (110, .035), (146.8, .02)]):
    o += gan * np.sin(2 * np.pi * f * t) * (.7 + .3 * np.sin(2 * np.pi * .12 * t + i))
for i, (a, _) in enumerate(T):
    if i and cap[i] and cap[i] == cap[i - 1]: continue
    if i: add(whoosh(), a - .15, .35)
    add(drum(.5, 52), a + (.35 if i else 0), .45)
add(drum(.7, 42), T[0][1] - .95, .8)
# Efectos por frase: "efectos": [["a church bell", 0.4, 0.8]] = petición en inglés o id de earshot, segundos desde el inicio de la frase (o la palabra en la que suena), volumen
with tempfile.TemporaryDirectory() as tmp:
    for l, (a, z) in zip(g['lineas'], T):
        for j, (que, en, gan) in enumerate(l.get('efectos', [])):
            if isinstance(en, str): en = l['texto'].index(en) / len(l['texto']) * (z - a)
            f = f'{tmp}/{a:.2f}-{j}.wav'; ident = '/' in que and ' ' not in que
            x = subprocess.run([sys.executable, '-m', 'earshot', 'make', *(['--sound'] if ident else []), que, '-o', f], capture_output=True, text=True)
            if x.returncode: sys.exit(f'Efecto "{que}": {x.stderr or x.stdout}')
            print(f'{a + en:.1f} s', x.stdout.replace(f, que).strip(), sep=' | ')
            s, fs = sf.read(f, always_2d=True); s = s.mean(1)
            add(np.interp(np.arange(int(len(s) * sr / fs)) * fs / sr, np.arange(len(s)), s), a + en, gan)
# Melodía de campanillas por frase: "melodia": {"en": segundos, "vol": 0.2, "notas": [[nota MIDI, segundos], ...]}. Solo de dominio público.
for l, (a, _) in zip(g['lineas'], T):
    m = l.get('melodia', {}); en = a + m.get('en', 0)
    for nota, dur in m.get('notas', []):
        x = np.arange(int(1.6 * sr)) / sr; f = 440 * 2 ** ((nota - 69) / 12)
        add((np.sin(2 * np.pi * f * x) + .35 * np.sin(2 * np.pi * 3 * f * x) * np.exp(-x * 6)) * np.exp(-x * 2.6) * np.minimum(1, x * 200), en, m['vol']); en += dur
o *= np.minimum(1, (D - t) / .8)
sf.write(d / 'public/fondo.wav', np.clip(o, -1, 1), sr)
print(f'{len(T)} frases, {D:.1f} s')
