"""Piloto en píxeles. Uso: pinta.py CARPETA salida.mp4 | pinta.py CARPETA --fotos s1 s2 ... salida.png"""
import json, pathlib, subprocess, sys
import numpy as np
from multiprocessing import Pool
from scipy import ndimage as nd
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[2] / 'lib'))
from pixel import *
from musica import FUERA
D = pathlib.Path(sys.argv[1]); F = str(D / 'letra.ttf'); T = json.loads((D / 'src/tiempos.json').read_text()); L = [l['texto'] for l in json.loads((D / 'guion.json').read_text())['lineas']]; FPS = 30; PAL = json.loads(p.read_text()) if (p := D / 'src/palabras.json').exists() else None
Y, X = np.mgrid[:H, :W].astype(float); HB = 510
NOCHE = ['#0b0a1f', '#11112e', '#17193f', '#1f2452', '#2a3268']; PIEL = ['#7a3b2e', '#a85a3e', '#cf8054', '#e9a670', '#f7c890']; HUESO = ['#6d5a4a', '#9c866a', '#c9b48d', '#e6d8b4', '#faf3dc']
CARNE = ['#4a0f1e', '#701a28', '#982b34', '#bd4343', '#d9675c']; SESO = ['#6e2f4e', '#9a4a66', '#c76f82', '#e497a0', '#f6bdbd']; GRASA = ['#8f5a1e', '#c4872e', '#e8b046', '#f9d470', '#ffeea6']; SANGRE = ['#3a0612', '#6b0a1c', '#9c1426', '#c92430', '#ee4b45']
HIERRO = ['#23263a', '#444a63', '#707b94', '#a4b1c4', '#e2ebf2']; MADERA = ['#3f2415', '#6a3f20', '#96602f', '#bd8544', '#dcab66']; MIEL = ['#8a4a08', '#c97a10', '#f0a51e', '#ffc93f', '#fff09a']; PUS = ['#12401f', '#1f6b2c', '#38a03a', '#74d24a', '#c8f57e']
def mezcla(a, b, m): return np.where(m[..., None] if m.ndim == 2 else m, a, b)
def disco(im, x, y, r, ramp, luz=-.45):
    x0, x1, y0, y1 = int(max(0, x - r - 1)), int(min(im.shape[1], x + r + 2)), int(max(0, y - r - 1)), int(min(im.shape[0], y + r + 2))
    if x0 >= x1 or y0 >= y1: return
    yy, xx = np.mgrid[y0:y1, x0:x1]; dx, dy = (xx - x) / r, (yy - y) / r; q = dx * dx + dy * dy; m = q <= 1; v = .62 - .42 * (dx * .6 + dy * .8) - .2 * q; s = im[y0:y1, x0:x1]; s[m] = tono(v, ramp)[m]; b = m & (q > (1 - 1.3 / r) ** 2) if r > 2.5 else m & False; s[b] = hexa(ramp[0])
def caja(im, x0, y0, x1, y1, ramp, vert=True, brillo=.3):
    x0, x1, y0, y1 = int(x0), int(x1), int(y0), int(y1); a, b, c, d = max(0, x0), min(im.shape[1], x1), max(0, y0), min(im.shape[0], y1)
    if a >= b or c >= d: return
    yy, xx = np.mgrid[c:d, a:b]; k = (yy - y0 + .5) / (y1 - y0) if vert else (xx - x0 + .5) / (x1 - x0); im[c:d, a:b] = tono(np.clip(1 - np.abs(k - brillo) * 1.35, 0, .999), ramp, .8)
def poli(im, p, col):
    m = masc(p, im.shape[1], im.shape[0]); im[m] = tono(volumen(m, 7), col)[m] if isinstance(col, list) else hexa(col); im[borde(m)] = hexa(col[0]) if isinstance(col, list) else hexa(col); return m
def flecha(im, x, y, palo=1., largo=215):
    """x, y = punta. palo: 1 entero; 0 = solo la punta. La punta mira a la izquierda."""
    if palo > 0:
        a = x + 24; caja(im, a, y - 2, a + largo, y + 3, MADERA)
        for s in (-1, 1): poli(im, [(a + largo - 34, y + s * 2), (a + largo - 26, y + s * 11), (a + largo - 2, y + s * 11), (a + largo - 8, y + s * 2)], ['#5c1220', '#96202c', '#cf3a38', '#ee6a55', '#ffb08a'])
    poli(im, [(x, y), (x + 15, y - 6), (x + 19, y - 4), (x + 30, y - 4), (x + 30, y + 5), (x + 19, y + 5), (x + 15, y + 7)], HIERRO); im[max(0, int(y) - 1):int(y), max(0, int(x) + 5):max(0, int(x) + 27)] = hexa(HIERRO[4])
def sangre(im, x, y, t, n=46, s=1, vx=70, fuerza=1.):
    if t <= 0: return
    r = np.random.default_rng(s)
    for a, b, c, g in zip(r.uniform(.2, 1, n) * vx, r.uniform(-75, 45, n) * fuerza, r.uniform(1, 3.4, n), r.integers(1, 5, n)):
        px, py = x + a * t * 1.6, y + b * t + 120 * t * t
        if 0 <= px < W and 0 <= py < im.shape[0]: im[int(py):int(py + c), int(px):int(px + c)] = hexa(SANGRE[g])
def cielo(s=0):
    im = tono(np.clip(.2 + Y / H * .55 + (ruido(W, H, 30, 14, s) - .5) * .5, 0, .99), NOCHE); r = np.random.default_rng(s + 5)
    for x, y in zip(r.integers(0, W, 60), r.integers(0, 300, 60)): im[y, x] = hexa('#c9d4ff')
    return im
# ---------- HUD, subtítulos ----------
_cor = ['.XX.XX.', 'XXXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...']
def vida(im, n, t, x=20, y=52):
    texto(im, 'VIDA', x, y - 13, F, 8, '#ffffff', centro=False)
    for i in range(5):
        k = np.kron(np.array([[c == 'X' for c in f] for f in _cor]), np.ones((2, 2), bool)); lleno = i < n; late = lleno and n <= 1 and int(t * 6) % 2
        x0, y0 = x + i * 18, y + (1 if late else 0); o = nd.binary_dilation(np.pad(k, 1)); im[y0 - 1:y0 + 13, x0 - 1:x0 + 15][o] = hexa('#120a1e'); im[y0:y0 + 12, x0:x0 + 14][k] = hexa('#ee3346' if lleno else '#4a4560')
        if lleno: im[y0 + 2:y0 + 4, x0 + 2:x0 + 4] = hexa('#ffc2c2')
def subs(im, i, t, dur):
    w = L[i].split(' '); hab = lambda x: len(x) + 1 + (6 if x[-1] in '.?!:' else 3 if x[-1] == ',' else 0); tot = sum(map(hab, w)); c = 0; g = [[]]
    for k, x in enumerate(w):
        g[-1].append((x, PAL[i][k] if PAL else c / tot * (dur - .2))); c += hab(x); largo = len(' '.join(z[0] for z in g[-1])); sig = len(w[k + 1]) if k < len(w) - 1 else 0
        if k < len(w) - 1 and (largo + sig > 13 or x[-1] in '.?!'): g.append([])
    a = [z for z in g if z[0][1] <= t][-1] if g[0][0][1] <= t else g[0]; s = [z[0].upper() for z in a]; act = max([k for k, z in enumerate(a) if z[1] <= t] or [0]); from_ = ImageFont.truetype(F, 16); an = [from_.getlength(z) for z in s]; x = W / 2 - (sum(an) + 10 * (len(s) - 1)) / 2
    for k, z in enumerate(s): texto(im, z, x, 338 - (2 if k == act else 0), F, 16, '#ffd21f' if k == act else '#ffffff', centro=False, g=2); x += an[k] + 10
def rotulo(im, s, y=92, col='#ffd21f', x=W / 2): texto(im, s, x, y, F, 16, col, g=2)
# ---------- el príncipe de perfil ----------
_c = {}
def una(k, f):
    if k not in _c: _c[k] = f()
    return _c[k]
def tiembla(im, t, a=5):
    if t < 0 or t > .4: return im
    k = a * (1 - t / .4); dy, dx = int(round(np.sin(t * 95) * k)), int(round(np.cos(t * 80) * k)); return im[np.clip(np.arange(im.shape[0]) - dy, 0, im.shape[0] - 1)][:, np.clip(np.arange(W) - dx, 0, W - 1)]
def campo():
    im = tono(np.clip(.2 + (1 - np.hypot(X - 170, Y - 236) / 300) * .7 + (ruido(W, H, 50, 5, 81) - .5) * .35, 0, .99), ['#2a1440', '#6e2346', '#c2443c', '#f07f3a', '#ffd06a']); r = np.random.default_rng(4)
    for a, c, d in ((262, '#7a2c44', 15), (292, '#45203c', 13), (330, '#231430', 12)):
        im[Y > a + 12 * np.sin(X * .03 + a) + 5 * np.sin(X * .11)] = hexa(c)
        for x in range(3, W, d):
            y = int(a + 12 * np.sin(x * .03 + a) + r.integers(-4, 4)); im[y - 40:y, x] = hexa(c); disco(im, x, y - 3, 5, [c, c])
            if r.random() < .16: im[y - 44:y - 28, x:x + 13] = hexa(['#c9303a', '#3558c4', '#e8b046'][int(r.integers(3))])
    return im
def perfil():
    im = una('cam', campo).copy()
    cu = masc(curva([(-6, 480), (0, 400), (34, 352), (84, 330), (138, 330), (184, 352), (218, 400), (226, 480)])); q = (X > 112) ^ (Y > 420); v = volumen(cu, 26); im[cu] = np.where(q[..., None], tono(v, ['#4a0f1e', '#8a1a28', '#c02c30', '#e4503c']), tono(v, ['#101a4a', '#1f3384', '#2f52b8', '#5a83dc']))[cu]; im[borde(cu)] = hexa('#190c18')
    ma = masc(curva([(58, 300), (150, 296), (166, 330), (176, 356), (120, 372), (62, 362), (44, 340)])); im[ma] = tono(np.clip(volumen(ma, 14) * .7 + .3 * ((X // 3 + Y // 3) % 2), 0, .99), HIERRO)[ma]; im[borde(ma)] = hexa('#190c18')
    ca = masc(curva([(70, 150), (110, 100), (168, 98), (196, 124), (204, 152), (203, 168), (199, 180), (212, 200), (226, 220), (218, 230), (207, 233), (214, 245), (209, 253), (213, 262), (204, 271), (207, 286), (194, 302), (168, 304), (150, 318), (152, 340), (70, 340), (66, 250)])); pega(im, ca, tono(np.clip(volumen(ca, 26) * .8 + .22 - np.clip((Y - 292) / 70, 0, .4) * np.clip((176 - X) / 30, 0, 1) - .14 * np.clip((150 - X) / 30, 0, 1), 0, .99), PIEL)); im[borde(ca)] = hexa('#4a1f20')
    co = np.exp(-(((X - 178) / 17) ** 2 + ((Y - 238) / 13) ** 2)); m = ca & (co > .35); im[m] = tono(np.clip(.5 + co * .3, 0, .99), ['#c06048', '#d8795a', '#ea9670', '#f0a67c'])[m]
    im[226:229, 209:216] = hexa('#5a2420'); im[222:226, 206:208] = hexa('#b86a4a')
    pe = masc(curva([(200, 154), (190, 160), (164, 163), (150, 168), (148, 206), (144, 262), (120, 278), (74, 276), (46, 262), (38, 200), (44, 134), (80, 86), (138, 70), (184, 88), (204, 122)])); pega(im, pe, tono(np.clip(.52 + (ruido(W, H, 2, 26, 8) - .5) * 1.4 + .25 * np.exp(-((Y - 116 - (X - 120) ** 2 * .004) / 9) ** 2), 0, .99), ['#2a140e', '#5a2d18', '#8a4c26', '#bd7c42'])); im[borde(pe)] = hexa('#190c18')
    ar = masc([(42, 128), (90, 119), (150, 119), (200, 130), (201, 143), (150, 132), (90, 132), (42, 142)]); pega(im, ar, tono(np.clip(volumen(ar, 7) + .2, 0, .99), GRASA)); im[borde(ar)] = hexa('#5a3410')
    for x, y, c in ((68, 129, '#ee3346'), (106, 125, '#4aa3ff'), (144, 125, '#ee3346'), (180, 131, '#4aa3ff')): disco(im, x, y, 4, ['#190c18', c, c, '#ffffff'])
    return im
PX, PY = 184, 218  # donde entra la flecha, en la mejilla
def cara(im, t, dolor, mira=0):
    """Ojo, ceja y boca del perfil. dolor: 0 sereno, 1 susto, 2 ojos apretados."""
    if dolor == 2:
        for k in range(20): im[186 + abs(k - 13) // 4 + (k > 13):189 + abs(k - 13) // 4 + (k > 13), 176 + k] = hexa('#4a1f20')
    else:
        oj = masc(curva([(172, 188), (180, 178 - 3 * dolor), (192, 177 - 3 * dolor), (199, 184), (196, 193 + dolor), (182, 195 + dolor)])); b = im.copy(); b[oj] = hexa('#f8f2f4'); disco(b, 191 + mira * .5, 186 + mira, 6 - dolor, ['#0f2440', '#2a5a8a', '#4a8ac0']); disco(b, 192 + mira * .5, 186 + mira, 2.6, ['#05050c'] * 2); im[oj] = b[oj]; im[borde(oj)] = hexa('#4a1f20')
    for k in range(27): y = 170 - 5 * (dolor == 1) + int((k - 13) * (.3 if dolor == 2 else -.22 if dolor else .05)) + abs(k - 13) // 6; im[y:y + 4, 173 + k] = hexa('#2a140e')
    if dolor:
        bo = masc(curva([(190, 250), (211, 243), (213, 252), (209, 266), (194, 268)])); im[bo] = hexa('#3a0612'); im[borde(bo)] = hexa('#7a2a28'); m = bo & ((Y < 251) | ((Y > 263) & (dolor == 2))); im[m] = hexa('#fff6ea')
    else: im[253:255, 192:211] = hexa('#7a2a28')
def lluvia(im, t):
    r = np.random.default_rng(9)
    for i in range(12):
        u = (t * r.uniform(1., 1.5) + r.uniform(0, 1)) % 1; px, py = r.uniform(40, W * 1.5) - u * 170, r.uniform(-60, 60) + u * 270
        for k in range(18):
            a, b = int(px + k * .6), int(py - k)
            if 0 <= a < W and 0 <= b < 250 and not (a < 206 and b > 72): im[b, a] = hexa('#e2ebf2' if k < 4 else '#3a2018' if k < 14 else '#ee6a55')
def chorro(im, t, largo=70):
    for k in range(int(largo * min(1, max(0, t)))): d = int(np.sin(k * .25) * 2 - k * .08); im[PY + 4 + k:PY + 6 + k, PX - 3 + d:PX + 1 + d] = hexa(SANGRE[2 + (k % 9 < 4)])
def asta(im, x, y, a=0., roto=False):
    """Palo con plumas; a = ángulo de vibración."""
    n = 130
    for k in range(n):
        q = int(round(y - k * .10 + np.sin(a) * k * .12)); u = int(x + k)
        if 0 <= u < W: im[q - 2:q + 3, u] = np.array([hexa(MADERA[j]) for j in (4, 3, 2, 1, 0)])
    for s in (-1, 1): b = y - (n - 12) * .10 + np.sin(a) * (n - 12) * .12; poli(im, [(x + n - 38, b + s * 2), (x + n - 28, b + s * 12), (x + n, b + s * 11), (x + n - 8, b + s * 2)], ['#5c1220', '#96202c', '#cf3a38', '#ee6a55', '#ffb08a'])
    if roto: poli(im, [(x - 7, y - 1), (x + 4, y - 4), (x - 2, y + 1), (x - 9, y + 3), (x + 4, y + 4), (x + 8, y)], MADERA)
def e0(t, dur):
    """Fotograma 0: la flecha ya está llegando. Golpe a los 0,17 s."""
    g = .17; im = una('per', perfil).copy(); lluvia(im, t)
    if t < g:
        cara(im, t, 0); x = lerp(PX + 62, PX - 14, t / g); asta(im, x + 24, PY); poli(im, [(x, PY), (x + 15, PY - 6), (x + 19, PY - 4), (x + 30, PY - 4), (x + 30, PY + 5), (x + 19, PY + 5), (x + 15, PY + 7)], HIERRO); return subevida(im, 5, t)
    u = t - g; cara(im, t, 1, 2); disco(im, PX, PY, 9, SANGRE); chorro(im, u * .7); asta(im, PX, PY, np.sin(u * 60) * 1.6 * np.exp(-u * 4)); sangre(im, PX + 4, PY, u, 80, 1, 85, 1.3); vida(im, 5 - min(4, int(u / .09)), t)
    if u < .035: im = 255 - (255 - im) // 3
    return tiembla(im, u, 11)
def subevida(im, n, t): vida(im, n, t); return im
def e1(t, dur):
    s = dur * .40
    if t < s + .12:
        im = una('per', perfil).copy(); lluvia(im, t + 2); d = 0 if t > s else 4 + 3 * np.sin(t * 34); q = paso(t, s, .12) * 150; cara(im, t, 2); disco(im, PX, PY, 9, SANGRE); chorro(im, .7 + t); asta(im, PX + (d if t < s else 0) + q, PY, roto=t > s); mano(im, PX + 62 + d + q, PY - 7); sangre(im, PX, PY, t - s, 70, 7, 110, 1.3); vida(im, 1, t); return tiembla(im, t - s, 9)
    u = np.clip((t - s - .12) / (dur - s - .55), 0, 1); im = tunel(t, lerp(-8, 140, 1 - (1 - u) ** 2))
    if u > .82 and int(t * 6) % 2 == 0:
        for sx in (-1, 1):
            for sy in (-1, 1): x, y = 135 + sx * 62, 206 + sy * 62; caja(im, min(x, x - sx * 14), y - 1, max(x, x - sx * 14), y + 2, ['#ffd21f'] * 2); caja(im, x - 1, min(y, y - sy * 14), x + 2, max(y, y - sy * 14), ['#ffd21f'] * 2)
    texto(im, f'{int(round(15 * u))} CM', 135, 92, F, 32, '#ffd21f', g=2); vida(im, 1, t); return im
# ---------- el príncipe de frente ----------
def retrato(rey):
    im = tono(np.clip(.25 + (1 - np.hypot(X - 135, Y - 190) / 300) * .7 + .06 * np.sin(np.arctan2(Y - 190, X - 135) * 16), 0, .99), ['#3a1430', '#6e2338', '#b04a35', '#e68a35', '#ffc552'] if rey else ['#1a1430', '#38234a', '#6b3350', '#b0504c', '#e88a4c'])
    if not rey:
        for a, c in ((250, '#33213f'), (285, '#21162e')): im[Y > a + 14 * np.sin(X * .03 + a) + 6 * np.sin(X * .11)] = hexa(c)
        r = np.random.default_rng(4)
        for x in range(4, W, 13): y = int(262 + 14 * np.sin(x * .03) + r.integers(-5, 5)); im[y - 34:y, x] = hexa('#130c1c'); im[y - 37:y - 33, x:x + 2] = hexa('#8c93a8'); disco(im, x, y, 4.5, ['#130c1c'] * 2)
    cu = masc(curva([(30, 480), (38, 372), (78, 336), (108, 326), (162, 326), (192, 336), (232, 372), (240, 480)])); v = volumen(cu, 26); q = (X > 135) ^ (Y > 410); im[cu] = np.where(q[..., None], tono(v, ['#4a0f1e', '#8a1a28', '#c02c30', '#e4503c']), tono(v, ['#101a4a', '#1f3384', '#2f52b8', '#5a83dc']))[cu]; im[borde(cu)] = hexa('#190c18')
    if rey:
        ar = masc(curva([(40, 480), (52, 372), (100, 340), (170, 340), (218, 372), (230, 480), (190, 480), (170, 392), (135, 372), (100, 392), (80, 480)])); pega(im, ar, tono(np.clip(.8 + (ruido(W, H, 3, 3, 2) - .5) * .4, 0, .99), HUESO[1:])); r = np.random.default_rng(2)
        for x, y in zip(r.integers(45, 225, 60), r.integers(345, 470, 60)):
            if ar[y, x] and ar[min(y + 5, 479), x]: im[y:y + 5, x:x + 2] = hexa('#1b1420')
    cu2 = masc([(112, 300), (158, 300), (160, 342), (135, 352), (110, 342)]); pega(im, cu2, tono(np.clip(.15 + (Y - 300) / 90, 0, .99), PIEL))
    pe = masc(curva([(70, 208), (76, 150), (135, 122), (194, 150), (200, 208), (196, 268), (182, 276), (88, 276), (74, 268)])); pega(im, pe, tono(np.clip(.45 + (ruido(W, H, 2, 24, 8) - .5) * 1.3 - abs(X - 120) / 260, 0, .99), ['#2a140e', '#4e2817', '#7a4424', '#a5653a'])); im[borde(pe)] = hexa('#190c18')
    ca = masc(curva([(84, 200), (90, 168), (135, 156), (180, 168), (186, 200), (183, 250), (164, 290), (135, 306), (106, 290), (87, 250)])); pega(im, ca, tono(np.clip(volumen(ca, 30) + .1, 0, .99), PIEL)); im[borde(ca)] = hexa('#4a1f20')
    fl = masc(curva([(82, 206), (84, 158), (135, 134), (186, 158), (188, 206), (178, 186), (150, 180), (135, 184), (112, 179), (92, 188)])); pega(im, fl, tono(np.clip(.5 + (ruido(W, H, 2, 14, 9) - .5) * 1.4, 0, .99), ['#2a140e', '#4e2817', '#7a4424', '#a5653a']))
    na = masc(curva([(131, 216), (138, 216), (143, 250), (135, 256), (127, 250)])); pega(im, na, tono(volumen(na, 6), PIEL[1:]))
    if rey:
        co = masc([(82, 152), (76, 104), (102, 130), (116, 92), (135, 126), (154, 92), (168, 130), (194, 104), (188, 152), (135, 160)]); pega(im, co, tono(np.clip(volumen(co, 12) + .15, 0, .99), GRASA)); im[borde(co)] = hexa('#5a3410')
        for x, y, c in ((76, 103, '#ee3346'), (116, 91, '#4aa3ff'), (154, 91, '#4aa3ff'), (194, 103, '#ee3346'), (135, 142, '#ee3346'), (105, 140, '#4aa3ff'), (165, 140, '#4aa3ff')): disco(im, x, y, 4, ['#190c18', c, c, '#ffffff'])
        for k in range(13): im[224 + k:226 + k, 152 + k // 2 + (k % 3 == 0):155 + k // 2] = hexa('#a8443e')
    return im
def ojos(im, t, miedo):
    for x in (111, 159):
        if (t + .4) % 2.3 < .1: im[212:214, x - 10:x + 10] = hexa('#4a1f20'); continue
        disco(im, x, 212, 10, ['#4a1f20', '#d9d2d8', '#ffffff', '#ffffff']); d = int(np.sin(t * 5) * 2) if miedo else 0; disco(im, x + d, 213, 4.6 if miedo else 5.6, ['#120a1e', '#2a5a8a', '#4a8ac0']); im[210:212, x + d - 2:x + d] = 255
    for x, s in ((111, 1), (159, -1)):
        for k in range(-10, 11): y = 195 + int(k * s * (-.45 if miedo else .1)) + abs(k) // 5; im[y:y + 4, x + k] = hexa('#2a140e')
def e7(t, dur):
    s = dur * .42; rey = t >= s; im = una('rey' if rey else 'pri', lambda: retrato(rey)).copy(); ojos(im, t, False)
    for k in range(-13, 14): y = 280 - int(k * k * (.035 if rey else .012)); im[y:y + 3, 135 + k] = hexa('#7a2a28')
    if not rey:
        for k in range(13): im[224 + k:226 + k, 152 + k // 2 + (k % 3 == 0):155 + k // 2] = hexa('#c4584e')
        texto(im, '16 AÑOS', 135, 86, F, 32, '#ffd21f', g=2); vida(im, 5, t); return im
    r = np.random.default_rng(5)
    for i in range(34):
        x, y, v = r.uniform(0, W), r.uniform(0, H), r.uniform(50, 110); yy = int((y + t * v) % 330); xx = int(x + np.sin(t * 3 + i) * 5) % (W - 3)
        if not (60 < xx < 210 and yy > 90): im[yy:yy + 3, xx:xx + 3] = hexa(['#ffd21f', '#ee3346', '#4aa3ff', '#ffffff'][i % 4])
    rotulo(im, 'ENRIQUE V', 70); vida(im, 5, t); z = t - (dur - .22)
    if z > 0: flecha(im, lerp(290, 190, z / .22), 222)
    return tiembla(im, t - s, 4)
# ---------- dentro del agujero ----------
CY = 214
def tejido():
    """Tejido a los lados del agujero: hueso a la izquierda, músculo, grasa y piel a la derecha."""
    im = tono(np.clip(.5 + (ruido(W, H, 30, 2.4, 11) - .5) * 1.5, 0, .99), CARNE); r = np.random.default_rng(1)
    i, d, c = celdas(W, H, 21, 12, .9); g = X > 186 + 5 * np.sin(Y * .05); im[g] = tono(np.clip(.16 + d * .085, 0, .99), GRASA)[g]; p = X > 236 + 4 * np.sin(Y * .07 + 1); i, d, c = celdas(W, H, 11, 13, .8); im[p] = tono(np.clip(.28 + d * .14, 0, .99), PIEL)[p]; im[(c < 1.8) & p] = hexa('#7a2f3a'); im[X > 262 + 2 * np.sin(Y * .09)] = hexa('#1a1430')
    h = X < 40 + 7 * np.sin(Y * .045) + 3 * np.sin(Y * .21); i, d, c = celdas(W, H, 13, 14); im[h] = tono(np.clip(.45 + d * .07 + (ruido(W, H, 2, 2, 3) - .5) * .5, 0, .99), HUESO)[h]; im[h & (c < 2.6)] = hexa('#8c4a40'); im[borde(h, 2)] = hexa('#4a3026')
    for a, b, k in ((108, .035, 0), (330, .03, 2)):
        y = a + 13 * np.sin(X * b + k); m = (np.abs(Y - y) < 9) & (X > 46) & (X < 186); im[m] = tono(np.clip(1 - np.abs(Y - y) / 10, 0, .99), SANGRE)[m]; im[(np.abs(Y - y) >= 8) & m] = hexa(SANGRE[0])
    return im
def globulos(im, t, y0, y1, n=40, s=2, v=14, x0=36, x1=262):
    r = np.random.default_rng(s)
    for i in range(n):
        x = x0 + (r.uniform(0, x1 - x0) + t * v * r.uniform(.6, 1.4)) % (x1 - x0); y = r.uniform(y0, y1) + np.sin(t * 3 + i) * 1.5; disco(im, x, y, r.uniform(2.2, 3.6), SANGRE[1:]); im[int(y), int(np.clip(x, 0, W - 1))] = hexa(SANGRE[1])
def hueco(t, g, limpio=0., hx=30, gl=True):
    """Agujero horizontal de media altura g. limpio: 0 con sangre, 1 lavado."""
    b = una('tej', tejido); k = int(g); im = b.copy(); im[:CY - k] = b[k // 2:k // 2 + CY - k]; n = H - CY - k; im[CY + k:] = b[H - n - k // 2:H - k // 2]; o = np.sin(X * .17) * 1.6 + np.sin(X * .41 + 1) * 1.2; m = (np.abs(Y - CY) < k + o) & (X > hx + 14 + 3 * np.sin(Y * .4)) & (X < 263 + 2 * np.sin(Y * .09)); im[m] = tono(np.clip(.12 + .3 * (np.abs(Y - CY) / max(k, 1)) ** 2 + (ruido(W, H, 16, 3, 7) - .5) * .25, 0, .99), SANGRE if limpio < .5 else ['#2a0e18', '#4a1a24', '#6e2c30', '#96483e'])[m]; im[borde(m, 2)] = hexa(SANGRE[2])
    if gl: globulos(im, t, CY - k + 4, CY + k - 4, int(k * 1.6 * (1 - limpio)))
    return im
def punta(im, x=22, y=CY, e=1., corte=False):
    """Punta de hierro en grande; el casquillo hueco mira a la derecha."""
    p = [(x, y), (x + 34 * e, y - 15 * e), (x + 44 * e, y - 11 * e), (x + 84 * e, y - 13 * e), (x + 84 * e, y + 13 * e), (x + 44 * e, y + 11 * e), (x + 34 * e, y + 15 * e)]; poli(im, p, HIERRO); im[int(y - 7 * e):int(y - 6 * e) + 1, int(max(0, x + 34 * e)):int(max(0, x + 80 * e))] = hexa(HIERRO[4])
    if corte: poli(im, [(x + 48 * e, y - 2 * e), (x + 85 * e, y - 8 * e), (x + 85 * e, y + 8 * e), (x + 48 * e, y + 2 * e)], ['#0d0d18', '#16182a', '#23263a'])
def miel(im, x0, x1, y, g, t, s=1):
    r = np.random.default_rng(s)
    for i in range(int(max(0, x1 - x0) / 4)): x = x0 + i * 4; disco(im, x, y + g + np.sin(x * .3 + t * 3) * 2, 5, MIEL); disco(im, x, y - g + np.sin(x * .37 + t * 2) * 1.5, 4, MIEL)
def corte3(t, dur):
    fase = min(2, int(t / dur * 3)); u = t / dur * 3 - fase; g = 11 + 9 * (fase + paso(u, .15, .45)); im = hueco(t, g); punta(im, 18, CY, .9); x = lerp(300, 112, paso(u, .05, .5)) + paso(u, .8, .2) * 180; r = 6 + fase * 8
    b = im.copy(); m = masc(curva([(x, CY), (x + 12, CY - r), (x + 60, CY - r - 2), (x + 260, CY - r - 3), (x + 260, CY + r + 3), (x + 60, CY + r + 2), (x + 12, CY + r)])); te = (((X - int(x)) // 3 + Y // 3) % 2) * .16; pega(im, m, tono(np.clip(volumen(m, r) + te - .02, 0, .99), HUESO)); im[borde(m)] = hexa('#5a4030'); miel(im, x + 8, 262, CY, r + 1, t); rng = np.random.default_rng(6)
    for i in range(9): a = rng.uniform(120, 250); v = (t * 26 + rng.uniform(0, 40)) % 40; im[int(CY + r + 4 + v):int(CY + r + 9 + v), int(a):int(a) + 3] = hexa(MIEL[3]) if a > x + 10 else im[int(CY + r + 4 + v):int(CY + r + 9 + v), int(a):int(a) + 3]
    rotulo(im, f'PALITO {fase + 1}/3', 92); vida(im, 1, t); return im
def cirujano():
    im = tono(np.clip(.2 + (1 - np.hypot(X - 215, Y - 150) / 330) * .6 + (ruido(W, H, 40, 3, 51) - .5) * .5, 0, .99), ['#1a100c', '#3a2214', '#61391d', '#8f5a28', '#c98a3c'])
    for a in (118, 176): caja(im, 0, a, W, a + 7, MADERA)
    for k, (x, a, c) in enumerate(((14, 118, PUS), (46, 118, SANGRE), (228, 118, MIEL), (12, 176, MIEL), (236, 176, NOCHE[1:] + ['#6f86d8']))): caja(im, x, a - 26, x + 20, a, c, False); caja(im, x + 5, a - 33, x + 15, a - 26, HUESO, False)
    cu = masc(curva([(36, 480), (42, 330), (84, 296), (135, 288), (186, 296), (228, 330), (236, 480)])); pega(im, cu, tono(np.clip(volumen(cu, 26) + (ruido(W, H, 3, 20, 52) - .5) * .3, 0, .99), ['#0f1a1c', '#1c3236', '#2c4f52', '#437472'])); im[borde(cu)] = hexa('#0b0f12')
    ca = masc(curva([(88, 190), (94, 156), (135, 144), (176, 156), (182, 190), (179, 240), (135, 286), (91, 240)])); pega(im, ca, tono(np.clip(volumen(ca, 30) + .08, 0, .99), PIEL)); im[borde(ca)] = hexa('#4a1f20')
    ba = masc(curva([(88, 206), (100, 226), (118, 232), (135, 229), (152, 232), (170, 226), (182, 206), (184, 250), (164, 292), (135, 316), (106, 292), (86, 250)])); pega(im, ba, tono(np.clip(.55 + (ruido(W, H, 2, 16, 53) - .5) * 1.4, 0, .99), ['#3b3a44', '#6d6b78', '#a3a1ac', '#dcdae0'])); im[borde(ba)] = hexa('#26242c')
    go = masc(curva([(80, 190), (76, 150), (96, 116), (135, 104), (174, 116), (194, 150), (190, 190), (176, 168), (135, 160), (94, 168)])); pega(im, go, tono(np.clip(volumen(go, 16) + .05, 0, .99), ['#3a0c18', '#64162a', '#92243a', '#c04450'])); im[borde(go)] = hexa('#1c0810')
    na = masc(curva([(131, 200), (139, 200), (146, 226), (135, 233), (124, 226)])); pega(im, na, tono(volumen(na, 7), PIEL[1:])); return im
def tarro(im, t):
    """La mano moja el palito y lo saca chorreando hacia la cámara."""
    k = paso(t, .12, .55); y = lerp(330, 214, k); x = 196
    for a, b in ((0, 1), ): caja(im, x - 4, y - 70, x + 5, y + 50, HUESO, False)
    disco(im, x, y + 46, 10, MIEL)
    for q in range(5): disco(im, x + np.sin(q * 2 + t * 5) * 2, y + 50 - q * 8, 8 - q * .6, MIEL)
    for q in range(int(max(0, 330 - y - 50) / 3)): im[int(y + 54 + q * 3):int(y + 57 + q * 3), int(x - 1 + np.sin(q * .5 + t * 8)):int(x + 2 + np.sin(q * .5 + t * 8))] = hexa(MIEL[3])
    for q in range(4): disco(im, x + 9 - q, y - 60 + q * 9, 7, PIEL)
    caja(im, x + 8, y - 66, x + 90, y - 28, ['#0f1a1c', '#1c3236', '#2c4f52', '#437472'])
    m = masc(curva([(150, 322), (242, 322), (250, 360), (238, 410), (154, 410), (142, 360)])); pega(im, m, tono(np.clip(volumen(m, 18) + .05, 0, .99), ['#4a1c10', '#7e341c', '#b0552c', '#dc8448'])); im[borde(m)] = hexa('#2a0f0a'); caja(im, 146, 316, 246, 327, ['#4a1c10', '#7e341c', '#b0552c', '#dc8448']); caja(im, 154, 318, 238, 323, MIEL)
def e2(t, dur):
    s = dur * .5
    if t >= s: return corte3(t - s, dur - s)
    im = una('cir', cirujano).copy()
    for x in (115, 155):
        disco(im, x, 190, 8, ['#4a1f20', '#d9d2d8', '#ffffff', '#ffffff']); disco(im, x + 2, 192, 4.4, ['#120a1e', '#3b5a2a', '#5a8a3a'])
        for k in range(-9, 10): im[177 + abs(k) // 4:181 + abs(k) // 4, x + k] = hexa('#a3a1ac')
    tarro(im, t); caja(im, 0, 408, W, H, MADERA, brillo=.08); texto(im, 'JOHN BRADMORE', 135, 82, F, 16, '#ffffff', g=2); vida(im, 1, t); return im
def e3(t, dur):
    im = una('mic', lambda: tono(np.clip(.32 + (ruido(W, H, 18, 18, 21) - .5) * .9, 0, .99), ['#1c0a22', '#3a1238', '#5e1d48', '#8a2e54'])).copy(); globulos(im, t, 90, 420, 26, 3, 20, -10, 280); fr = lerp(300, -40, paso(t, dur * .3, dur * .55)); r = np.random.default_rng(8); vivos = 0
    if fr < 290:
        o = fr + 9 * np.sin(Y * .06 + t * 4) + 5 * np.sin(Y * .15 - t * 3); m = X > o; im[m] = tono(np.clip(.62 + (ruido(W, H, 14, 9, 22) - .5) * .8 - np.clip((X - o) / 700, 0, .3), 0, .99), MIEL)[m]; q = m & (X < o + 5); im[q] = hexa(MIEL[4])
        for i in range(14): disco(im, (r.uniform(0, W) + t * 9) % W, r.uniform(80, 440), r.uniform(2, 5), MIEL[1:]) if (r.uniform(0, W)) > fr else None
    r = np.random.default_rng(12)
    for i in range(17):
        x = (i % 4) * 66 + 34 + r.uniform(-13, 13) + np.sin(t * 2.2 + i) * 4; y = 112 + (i // 4) * 62 + r.uniform(-13, 13) + np.cos(t * 2 + i) * 4; a = r.uniform(-.5, .5) + np.sin(t * 9 + i) * .08; w = np.clip((x - fr) / 34, 0, 1); vivos += w < .75
        if w >= 1:
            z = (x - fr) / 34 - 1
            if z < 1.4:
                for k in range(8): b = k * .785; px, py = x + np.cos(b) * z * 26, y + np.sin(b) * z * 26; im[int(max(0, py)):int(max(0, py)) + 3, int(max(0, px)):int(max(0, px)) + 3] = hexa(PUS[3])
            continue
        e = 1 - w * .25; dx, dy = (X - x), (Y - y); ca, sa = np.cos(a), np.sin(a); u, v = dx * ca + dy * sa, -dx * sa + dy * ca; d = np.hypot(np.maximum(np.abs(u) - 11 * e, 0), v) / (11 * e); m = d < 1; pil = (d < 1.45) & (np.sin(np.arctan2(v, u) * 14 + t * 10) > .75); im[pil] = hexa(PUS[1]); im[m] = tono(np.clip(.75 - v / 40 - d * .3 - w * .3, 0, .99), PUS)[m]; im[m & (d > .86)] = hexa(PUS[0])
        for s in (-1, 1):
            ex, ey = x + s * 6 * ca, y - 2 + s * 6 * sa
            if w > .15:
                for k in range(-3, 4): q = int(np.clip(ex + k, 0, W - 1)); im[int(ey + k), q] = im[int(ey - k), q] = hexa('#0c2412')
            else: disco(im, ex, ey, 4, ['#0c2412', '#ffffff', '#ffffff']); im[int(ey):int(ey) + 3, int(ex) - 1:int(ex) + 2] = hexa('#0c2412'); 
            if w <= .15:
                for k in range(-4, 5): im[int(ey - 6 + k * s * .5):int(ey - 6 + k * s * .5) + 2, int(np.clip(ex + k, 0, W - 1))] = hexa('#0c2412')
        im[int(y + 7):int(y + 9), int(x) - 4:int(x) + 5] = hexa('#0c2412')
    texto(im, 'BACTERIAS', 208, 44, F, 8, '#ffffff'); texto(im, str(vivos * 1000 + (r.integers(0, 999) if vivos else 0)), 208, 56, F, 16, '#c8f57e' if vivos else '#ffd21f', g=2); vida(im, 1 if vivos > 5 else 2, t); return im
def pinza(im, x, ab, giro, e=1.):
    """Pinza con tornillo central. x = extremo de las palas; ab = apertura."""
    a = ab
    for s in (-1, 1): poli(im, [(x, CY + s * (2 + a)), (x + 4, CY + s * (6 + a)), (x + 60, CY + s * (7 + a * .5)), (x + 118, CY + s * 9), (x + 118, CY + s * 3), (x + 60, CY + s * (2 + a * .4)), (x + 8, CY + s * (1 + a * .8))], HIERRO); [im.__setitem__((slice(int(CY + s * (6 + a) - 1), int(CY + s * (6 + a) + 1)), slice(int(x + 5 + k * 5), int(x + 7 + k * 5))), hexa(HIERRO[0])) for k in range(5) if x + 5 + k * 5 < W - 3]
    caja(im, x + 26, CY - 2, x + 300, CY + 3, GRASA)
    for k in range(60):
        q = x + 34 + k * 5 + (giro * 5) % 5
        if q < W: im[CY - 3:CY + 4, int(q):int(q) + 2] = hexa(GRASA[0])
    caja(im, x + 116, CY - 13, x + 128, CY + 14, HIERRO, False)
TZ = 190
def tunel(t, cam, fin=True):
    """Primera persona dentro del agujero: piel, grasa, músculo y hueso según la profundidad."""
    dx, dy = X - 135, Y - 206; r = np.hypot(dx, dy) * (1 + .05 * np.sin(np.arctan2(dy, dx) * 5 + t)); z = 3000 / (r + 6); p = cam + z; an = np.abs((np.arctan2(dx, dy) + np.sin(p * .02) * .5 + np.pi) % (2 * np.pi) - np.pi); g = una('txt', lambda: ruido(W, H, 9, 5, 61))
    v = np.clip(.98 - z / 95 + (g[(p * 5).astype(int) % H, (np.minimum(an, np.pi) / np.pi * 268).astype(int) % W] - .5) * .75 + .14 * np.sin(p * .55), 0, .99); im = tono(v, CARNE)
    for lim, ramp in ((62, GRASA), (26, PIEL)): im[p < lim] = tono(v, ramp)[p < lim]
    q = np.random.default_rng(6)
    for i in range(46):
        pz = (q.uniform(0, 200) - cam) % 200 + 9; ra, b = 3000 / pz * q.uniform(.25, .8), q.uniform(0, 6.28); disco(im, 135 + np.cos(b) * ra, 206 + np.sin(b) * ra, min(9, 1 + 90 / pz), SANGRE[1:])
    if fin:
        ra = 3000 / (TZ - cam) - 6; disco(im, 135, 206, ra, HIERRO); disco(im, 135, 206, ra * .68, ['#05050c', '#0d0d18', '#16182a'])
    return im
def e4(t, dur):
    if t < dur * .4:
        im = una('mesa', lambda: tono(np.clip(.4 + (ruido(W, H, 40, 2, 31) - .5) * 1.4, 0, .99), MADERA)).copy(); y = CY; k = t / (dur * .4); caja(im, 24, 150, 246, 280, HUESO[1:], brillo=.45); im[150:152, 24:246] = im[278:280, 24:246] = im[150:280, 24:26] = im[150:280, 244:246] = hexa(HUESO[0]); im2 = im.copy(); pinza(im2, 52, 3 + 3 * np.sin(t * 7), t * 5); m = X < 30 + 230 * min(1, k * 1.7); m &= (np.abs(Y - CY) < 40); im[m] = im2[m]; hx = int(min(240, 30 + 230 * k * 1.7)); rotulo(im, 'LA PINZA', 120)
        vida(im, 2, t); return im
    v = t - dur * .4; ab = paso(t, dur * .72, dur * .2); y = CY; im = una('rad', lambda: tono(np.clip(.35 - np.hypot(X - 120, Y - CY) / 420 + ((X % 18 < 1) | (Y % 18 < 1)) * .28, 0, .99), ['#040b1c', '#07183a', '#0c2a5c', '#15488c'])).copy()
    poli(im, [(6, y), (70, y - 46), (92, y - 34), (206, y - 40), (206, y + 40), (92, y + 34), (70, y + 46)], HIERRO); poli(im, [(92, y - 6), (112, y - 26), (207, y - 28), (207, y + 28), (112, y + 26), (92, y + 6)], ['#05050c', '#0d0d18', '#16182a'])
    a = ab * 11; x = lerp(262, 112, paso(t, dur * .4, dur * .2)); g = v * 26
    for s in (-1, 1):
        poli(im, [(x, y + s * (3 + a)), (x + 6, y + s * (13 + a)), (x + 96, y + s * (14 + a * .5)), (x + 170, y + s * 15), (x + 170, y + s * 5), (x + 96, y + s * (5 + a * .4)), (x + 8, y + s * (3 + a))], HIERRO)
        for k in range(8): poli(im, [(x + 10 + k * 9, y + s * (12 + a * (1 - k * .06))), (x + 14 + k * 9, y + s * (17 + a * (1 - k * .06))), (x + 18 + k * 9, y + s * (12 + a * (1 - k * .06)))], HIERRO)
    caja(im, x + 20 - ab * 0, y - 4, W, y + 5, GRASA)
    for k in range(40):
        q = x + 22 + k * 8 + g % 8
        if q < W: im[y - 6:y + 7, int(q):int(q) + 3] = hexa(GRASA[1]); im[y - 6:y - 4, int(q):int(q) + 3] = hexa(GRASA[4])
    if 0 < ab < 1:
        for s in (-1, 1): h = y + s * (58 + int(t * 8) % 2 * 4); poli(im, [(128, h), (142, h), (135, h + s * 9)], '#ffd21f')
    if ab >= 1:
        z = t - dur * .92; r = np.random.default_rng(3); rotulo(im, '¡CLIC!', 124)
        for k in range(26): b = r.uniform(0, 6.28); w = r.uniform(30, 110); px, py = int(np.clip(130 + np.cos(b) * w * (.3 + z * 2), 0, W - 3)), int(y + np.sin(b) * w * (.3 + z * 2)); im[py:py + 3, px:px + 3] = hexa('#fff09a')
        im = tiembla(im, z, 4)
    vida(im, 2, t); return im
def mano(im, x, y):
    caja(im, x + 14, y - 15, x + 330, y + 16, ['#0f1a1c', '#1c3236', '#2c4f52', '#437472'])
    for q in range(4): disco(im, x + 4 + q * 5, y - 9 + q * 6, 8, PIEL)
    disco(im, x + 2, y - 12, 6, PIEL)
def gira(p, cx, cy, e, a): c, s = np.cos(a), np.sin(a); return [(cx + (x * c - y * s) * e, cy + (x * s + y * c) * e) for x, y in p]
def e5(t, dur):
    s = dur * FUERA
    if t < s + .2:
        k = paso(t, s, .16); im = una('per', perfil).copy(); o = np.sin(t * 9) * 5 * (t < s); x = PX + 4 + min(t / s, 1) * 14 + k * 190; y = PY + o; cara(im, t, 1 if t > s else 2); disco(im, PX, PY, 11, SANGRE); chorro(im, 1.2)
        if t >= s: flecha(im, x - 22, y, 0)
        for q in (-1, 1): poli(im, [(x - 6, y + q * 2), (x + 2, y + q * 6), (x + 44, y + q * 6), (x + 44, y + q * 2)], HIERRO)
        caja(im, x, y - 1, x + 200, y + 3, GRASA); caja(im, x + 42, y - 9, x + 48, y + 10, HIERRO, False); mano(im, x + 62, y); disco(im, PX - 3, PY, 8, SANGRE) if t < s else None
        if t < s and int(t * 4.5) % 2 == 0: rotulo(im, '¡TIRA!', 92)
        sangre(im, PX, PY, t - s, 90, 4, 150, 1.4); vida(im, 2, t); return tiembla(im, t - s, 9)
    u = t - s - .2; g = np.arctan2(Y - 220, X - 135); im = tono(np.clip(.95 - np.hypot(X - 135, Y - 220) / 330 + .13 * np.sign(np.sin(g * 9 + t * 1.6)), 0, .99), ['#4a1c08', '#8a3c0c', '#c97a10', '#f0a51e', '#ffe27a']); e = 1.9 * min(1, .3 + u * 6) + .06 * np.sin(u * 14); y = 222 - 6 * np.sin(u * 3)
    pt = [(-42, 0), (-8, -15), (2, -11), (42, -13), (42, 13), (2, 11), (-8, 15)]; poli(im, gira(pt, 135, y, e * 1.1, .9), ['#190c18'] * 2); poli(im, gira(pt, 135, y, e, .9), HIERRO); poli(im, gira([(8, -1), (42, -8), (42, 8), (8, 1)], 135, y, e, .9), ['#0d0d18', '#16182a', '#23263a']); poli(im, gira([(-40, 0), (-10, -12), (-4, -2), (-18, 1)], 135, y, e, .9), SANGRE[1:])
    r = np.random.default_rng(2)
    for i in range(16):
        b, w = r.uniform(0, 6.28), r.uniform(70, 125); z = int(3 + 3 * np.sin(t * 9 + i)); px, py = int(135 + np.cos(b) * w), int(220 + np.sin(b) * w)
        if z > 1 and 8 < px < W - 8: im[py - z:py + z + 1, px] = 255; im[py, px - z:px + z + 1] = 255
    texto(im, '¡FUERA!', 135, 92, F, 32, '#ffffff', g=2); vida(im, 3, t); return im
HX, HY = 122, 254
def mejilla():
    im = tono(np.clip(.74 - np.hypot(X - 150, Y - 250) / 620 - .34 * np.exp(-((X - 34 + (Y - 200) * .12) / 13) ** 2) * (Y < 300) + (ruido(W, H, 3, 3, 71) - .5) * .22 - .16 * np.exp(-((Y - 214) / 7) ** 2) * (X > 130), 0, .99), PIEL); r = np.random.default_rng(7)
    for x, y in zip(r.integers(4, W - 4, 150), r.integers(220, H - 4, 150)): im[y, x:x + 2] = hexa(PIEL[2])
    n = masc(curva([(-20, 60), (14, 90), (26, 190), (34, 250), (22, 290), (-20, 300)])); pega(im, n, tono(np.clip(volumen(n, 30) + .1, 0, .99), PIEL)); ce = masc(curva([(98, 146), (150, 128), (214, 128), (262, 150), (214, 142), (150, 143)])); pega(im, ce, tono(np.clip(.4 + (ruido(W, H, 9, 2, 72) - .5), 0, .99), ['#2a140e', '#4e2817', '#7a4424'])); return im
def e6(t, dur):
    im = una('mej', mejilla).copy(); v = dur * .42; z = np.clip((t - dur * .46) / (dur * .46), 0, 1); oj = masc(curva([(128, 186), (152, 164), (190, 158), (226, 168), (246, 190), (222, 206), (188, 210), (150, 204)])); im[oj] = hexa('#f4eef0')
    if 1.0 < t < 1.12 or t < .3: pega(im, oj, tono(np.clip(volumen(oj, 18), 0, .99), PIEL))
    else: b = im.copy(); q = 6 * np.sin(t * 1.7); disco(b, 184 + q, 186, 21, ['#0f2440', '#2a5a8a', '#4a8ac0', '#8cc0e0']); disco(b, 184 + q, 186, 9, ['#05050c'] * 2); disco(b, 177 + q, 178, 4, ['#ffffff'] * 2); im[oj] = b[oj]
    im[borde(oj, 3)] = hexa('#4a1f20'); R = 44 * (1 - z) ** .8; d = np.hypot(X - HX, Y - HY) + 2.5 * np.sin(np.arctan2(Y - HY, X - HX) * 5) + 1.5 * np.sin(np.arctan2(Y - HY, X - HX) * 11); lim = paso(t, .2, v * .8)
    if R > 3:
        m = d < R + 12; im[m] = tono(np.clip(.9 - (R + 12 - d) / 26, 0, .99), ['#a83c48', '#d26a68', '#e98f7e', '#f0a67c'])[m]; m = d < R; im[m] = tono(np.clip(d / R * .8 - .05 + (ruido(W, H, 3, 3, 73) - .5) * .3, 0, .99), SANGRE if lim < .7 else CARNE)[m]; im[m & (d > R - 2)] = hexa(SANGRE[0])
        if z > 0: i, dd, c = celdas(W, H, 9, 74); m = (d < R) & (d > R * .45); im[m] = tono(np.clip(.4 + dd * .14, 0, .99), ['#8a2e40', '#c9586a', '#f0908f', '#ffc4b4'])[m]
    if z > .75:
        for k in range(-11, 12): im[HY + k:HY + k + 2, HX + k // 2 + (k % 3 == 0):HX + k // 2 + 4] = hexa('#c4584e')
    if t < v:
        V = ['#b89a4a', '#d9c06a', '#f0de94', '#fff7cf']; r = np.random.default_rng(4)
        for k in range(60):
            u = k / 59
            if u < t * 5: disco(im, 50 + u * (HX - 50), 142 + u * u * (HY - 142), 6 + 2 * np.sin(k * .5 - t * 30), V)
        if t > .2:
            for i in range(60): b, w = r.uniform(0, 6.28), r.uniform(10, 60); q = (t * 2.4 + r.uniform(0, 1)) % 1; px, py = HX + np.cos(b) * w * q * 1.3, HY - 40 * q + np.sin(b) * w * .5 + 130 * q * q; disco(im, px, py, r.uniform(1.4, 3.6), V)
            for x, g in ((96, 3), (117, 5), (142, 4)):
                largo = int(paso(t, .25 + x % 7 * .05, .6) * (90 + x % 5 * 22))
                for k in range(0, largo, 2): disco(im, x + np.sin(k * .06 + x) * 5, HY + 34 + k, g * (.6 if k < largo - 8 else 1), V)
        poli(im, [(-10, 92), (30, 104), (58, 132), (54, 142), (38, 146), (-10, 170)], ['#33445a', '#5c7690', '#93adc0', '#d4e4ec']); rotulo(im, 'VINO BLANCO', 84, x=160)
    else: texto(im, 'DÍA', 135, 74, F, 16, '#ffffff', g=2); texto(im, str(int(1 + z * 19)), 135, 94, F, 32, '#ffd21f', g=2)
    vida(im, 3 + int(z * 2.01), t); return im
E = [e0, e1, e2, e3, e4, e5, e6, e7]; TOTAL = int(np.ceil((T[-1][1] + .1) * FPS))
def cuadro(f):
    t = f / FPS; i = max(k for k in range(len(T)) if T[k][0] <= t + 1e-6); fin = T[i + 1][0] if i < len(T) - 1 else TOTAL / FPS; im = E[i](t - T[i][0], fin - T[i][0]).astype('uint8').copy(); subs(im, i, t - T[i][0], fin - T[i][0]); return im
if __name__ == '__main__':
    if sys.argv[2] == '--fotos':
        s = [float(x) for x in sys.argv[3:-1]]
        with Pool(4) as p: r = p.map(cuadro, [int(x * FPS) for x in s])
        while len(r) % 5: r.append(np.zeros_like(r[0]))
        Image.fromarray(np.concatenate([np.concatenate(r[i:i + 5], 1) for i in range(0, len(r), 5)])).save(sys.argv[-1])
    else:
        import soundfile as sf; NIVEL = ',loudnorm=I=-14.5:TP=-1.5' if sf.read(D / 'public/voz.wav')[0].any() else ''
        q = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-i', str(D / 'public/voz.wav'), '-i', str(D / 'public/fondo.wav'), '-i', str(D / 'public/musica.wav'), '-filter_complex', f'[0]scale={W * 4}:{H * 4}:flags=neighbor,format=yuv420p[v];[1]apad,asplit[a][c];[3]volume=0.12[m];[m][c]sidechaincompress=threshold=0.03:ratio=5:attack=15:release=250[n];[2]volume=0.32[b];[a][b][n]amix=3:duration=shortest:normalize=0{NIVEL}[s]', '-map', '[v]', '-map', '[s]', '-t', str(TOTAL / FPS), '-c:v', 'libx264', '-crf', '17', '-preset', 'medium', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart', sys.argv[2]], stdin=subprocess.PIPE)
        with Pool(4) as p:
            for im in p.imap(cuadro, range(TOTAL), 8): q.stdin.write(im.tobytes())
        q.stdin.close(); sys.exit(q.wait())
