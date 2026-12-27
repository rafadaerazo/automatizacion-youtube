"""Cuadra audios ya grabados (un archivo por capítulo) con las líneas del guion. Uso: .cache/venv/bin/python scripts/cuadrar.py CARPETA AUDIO1 AUDIO2 ...
Escribe public/voz.wav, src/tiempos.json y src/palabras.json (segundo en que empieza cada palabra, desde el inicio de su línea, para los subtítulos). Los audios van en el orden de los capítulos ("cap") de guion.json; un short, sin capítulos, lleva un solo audio.
"dicho" en una línea: lo que se oye, si no es igual que el subtítulo (mismas palabras al final).
Avisa de las líneas que el transcriptor no reconoce: pueden estar mal leídas o faltar."""
import difflib, itertools, json, pathlib, re, subprocess, sys, unicodedata
import numpy as np, soundfile as sf
SR = 24000

def limpia(x): return re.sub(r'[^a-z0-9 ]', '', unicodedata.normalize('NFD', x.lower()).encode('ascii', 'ignore').decode()).split()

def silencios(a, minimo=.1):
    """Centros de las pausas, en segundos."""
    h = int(SR * .02); e = np.sqrt([np.mean(a[i:i + h] ** 2) for i in range(0, len(a) - h, h)]); r = []; i = 0
    for v, g in itertools.groupby(e < max(.004, np.percentile(e, 90) * .06)):
        n = len(list(g)); i += n
        if v and n * .02 >= minimo: r.append((i - n / 2) * .02)
    return r

def oido():
    """Transcriptor: función audio (24000 Hz) -> [(palabra, segundo en que empieza)]."""
    import sherpa_onnx
    d = str(pathlib.Path(__file__).resolve().parent.parent / '.cache/parakeet') + '/'
    m = sherpa_onnx.OfflineRecognizer.from_transducer(encoder=d + 'encoder.int8.onnx', decoder=d + 'decoder.int8.onnx', joiner=d + 'joiner.int8.onnx', tokens=d + 'tokens.txt', num_threads=4, model_type='nemo_transducer')
    def oye(a):
        s = m.create_stream(); s.accept_waveform(16000, np.interp(np.arange(0, len(a) / SR, 1 / 16000), np.arange(len(a)) / SR, a).astype('float32')); m.decode_stream(s); p = []
        for k, t in zip(s.result.tokens, s.result.timestamps):
            if k[0] in ' ▁' or not p: p.append([k, t])
            else: p[-1][0] += k
        return [(w, t) for k, t in p for w in limpia(k)]
    return oye

def cortes(a, textos, oido_):
    """Límites de las líneas en segundos, y qué se ha oído en cada una con su parecido (0 a 1)."""
    tx = [limpia(x) for x in textos]; todo = sum(tx, []); oidas = [w for w, _ in oido_]; pausas = np.array(silencios(a)); D = len(a) / SR
    xy = [(0, 0.)] + [(b.a + k, oido_[b.b + k][1]) for b in difflib.SequenceMatcher(None, todo, oidas, False).get_matching_blocks() for k in range(b.size)] + [(len(todo), D)]
    r = [0.]
    for i in list(itertools.accumulate(map(len, tx)))[:-1]:
        t = float(np.interp(i, *zip(*xy))); c = pausas[(pausas > t - .7) & (pausas < t + .25) & (pausas > r[-1] + .2)]
        r.append(float(c[np.argmin(abs(c - t + .12))]) if len(c) else t - .04)
    r.append(D); q = []
    for x, y, l in zip(r, r[1:], tx):
        o = [w for w, t in oido_ if x - .1 <= t < y - .05]; q.append((difflib.SequenceMatcher(None, ' '.join(l), ' '.join(o), False).ratio(), ' '.join(o)))
    return r, q

def palabras(textos, T, oido_):
    """Segundos de cada palabra (texto.split()) desde el inicio de su línea; las que el transcriptor escribe distinto se reparten entre sus vecinas."""
    W = [(i, ''.join(limpia(w))) for i, x in enumerate(textos) for w in x.split()]; xy = [(0, T[0][0])]
    for b in difflib.SequenceMatcher(None, [w for _, w in W], [w for w, _ in oido_], False).get_matching_blocks(): xy += [(b.a + k, oido_[b.b + k][1]) for k in range(b.size) if b.a + k]
    r = [[] for _ in T]
    for k, (i, _) in enumerate(W): r[i].append(round(max(0, float(np.interp(k, *zip(*xy, (len(W), T[-1][1])))) - T[i][0]), 2))
    assert all(x == sorted(x) for x in r); return r

if __name__ == '__main__':
    d = pathlib.Path(sys.argv[1]); L = json.loads((d / 'guion.json').read_text())['lineas']; caps = [list(g) for _, g in itertools.groupby(L, lambda l: l.get('cap'))]
    if len(caps) != len(sys.argv) - 2: sys.exit(f'Hacen falta {len(caps)} audios, uno por capítulo, y hay {len(sys.argv) - 2}')
    voz, T, P, t, oye = [], [], [], 0., oido()
    for c, f in zip(caps, sys.argv[2:]):
        a = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, 'float32')
        v = np.where(np.abs(a) > .01)[0]; a = np.concatenate([a[max(0, v[0] - 1200):v[-1] + 2400], np.zeros(int(SR * .6), 'float32')])
        tx, o = [l.get('dicho', l['texto']) for l in c], oye(a); b, q = cortes(a, tx, o); P += palabras(tx, list(zip(b, b[1:])), o); T += [[round(t + x, 3), round(t + y, 3)] for x, y in zip(b, b[1:])]; t += len(a) / SR; voz.append(a)
        print(f"{pathlib.Path(f).name}: {len(a) / SR:.1f} s, {sum(len(l['texto']) for l in c) / (len(a) / SR):.1f} letras/s | {c[0].get('cap', '')}")
        for l, (r, x) in zip(c, q):
            if r < .85: print(f'  REVISAR {r:.2f}: {l["texto"]}\n          oído: {x}')
    sf.write(d / 'public/voz.wav', np.concatenate(voz), SR); (d / 'src/tiempos.json').write_text(json.dumps(T)); (d / 'src/palabras.json').write_text(json.dumps(P)); print(f'{len(T)} líneas, {t:.1f} s')
