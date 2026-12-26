"""Escribe cola/NOMBRE.json de un largo con los capítulos a partir de 0:00. Uso: python3 scripts/cola_largo.py largos/NNN-nombre 2026-12-27T16:00:00+01:00"""
import json, pathlib, sys

def nombre(c):
    i = next(i for i, x in enumerate(c) if x.isalpha()); return c[:i + 1] + c[i + 1:].lower()

def capitulos(L, T):
    r = [(0, L[0]['cap'])] + [(int(T[i][0]), L[i]['cap']) for i in range(1, len(L)) if L[i]['cap'] != L[i - 1]['cap']]
    assert len(r) >= 3 and all(b[0] - a[0] >= 10 for a, b in zip(r, r[1:])), 'YouTube pide 3 capítulos o más, de 10 s como mínimo'
    return '\n'.join(f'{s // 60}:{s % 60:02d} {nombre(c)}' for s, c in r)

if __name__ == '__main__':
    d = pathlib.Path(sys.argv[1]); g = json.loads((d / 'guion.json').read_text()); p = g['publicacion']
    x = p['youtube_texto'].replace('{CAPITULOS}', capitulos(g['lineas'], json.loads((d / 'src/tiempos.json').read_text()))).replace('{FUENTES}', '\n'.join(g['fuentes']))
    assert '{' not in x and len(x.encode()) < 5000 and len(p['youtube_titulo']) <= 100 and not set('<>') & set(x)
    q = {'video': f'{d}/{d.name}.mp4', 'miniatura': f'{d}/{d.name}.jpg', 'fecha': sys.argv[2], 'titulo': p['youtube_titulo'], 'texto': x, 'etiquetas': p['etiquetas']}
    pathlib.Path(f'cola/{d.name}-largo.json').write_text(json.dumps(q, ensure_ascii=False, indent=1)); print(x)
