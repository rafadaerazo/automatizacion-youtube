"""Piloto en píxeles. Uso: pinta.py CARPETA salida.mp4 | pinta.py CARPETA --fotos s1 s2 ... salida.png"""
import json, pathlib, subprocess, sys
import numpy as np
from multiprocessing import Pool
from scipy import ndimage as nd
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[2] / 'lib'))
from pixel import *
D = pathlib.Path(sys.argv[1]); F = str(D / 'letra.ttf'); T = json.loads((D / 'src/tiempos.json').read_text()); L = [l['texto'] for l in json.loads((D / 'guion.json').read_text())['lineas']]; FPS = 30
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
        g[-1].append((x, c / tot * (dur - .2))); c += hab(x); largo = len(' '.join(z[0] for z in g[-1])); sig = len(w[k + 1]) if k < len(w) - 1 else 0
        if k < len(w) - 1 and (largo + sig > 13 or x[-1] in '.?!'): g.append([])
    a = [z for z in g if z[0][1] <= t][-1] if g[0][0][1] <= t else g[0]; s = [z[0].upper() for z in a]; act = max([k for k, z in enumerate(a) if z[1] <= t] or [0]); from_ = ImageFont.truetype(F, 16); an = [from_.getlength(z) for z in s]; x = W / 2 - (sum(an) + 10 * (len(s) - 1)) / 2
    for k, z in enumerate(s): texto(im, z, x, 338 - (2 if k == act else 0), F, 16, '#ffd21f' if k == act else '#ffffff', centro=False, g=2); x += an[k] + 10
def rotulo(im, s, y=92, col='#ffd21f', x=W / 2): texto(im, s, x, y, F, 16, col, g=2)
# ---------- 0 y 1: la cabeza cortada ----------
def cabeza():
    im = np.zeros((HB, W, 3), 'uint8'); im[:H] = cielo(1); im[H:] = im[H - 30:H]
    piel = masc(curva([(58, 150), (76, 106), (122, 82), (168, 90), (199, 120), (207, 152), (206, 172), (202, 184), (214, 206), (227, 224), (217, 233), (208, 238), (215, 249), (211, 257), (215, 266), (206, 276), (209, 292), (196, 308), (170, 312), (156, 330), (158, 380), (170, 440), (190, 540), (40, 540), (58, 440), (60, 370), (56, 320), (47, 270), (43, 210)]), W, HB)
    pega(im, piel, tono(np.clip(volumen(piel, 10) + (ruido(W, HB, 3, 3, 2) - .5) * .25, 0, .99), PIEL)); c = nd.binary_erosion(piel, iterations=5)
    fib = np.clip(.5 + (ruido(W, HB, 2.2, 26, 3) - .5) * 1.7, 0, .99); pega(im, c, tono(fib, CARNE))
    i, d, r = celdas(W, HB, 9, 4); gr = c & ~nd.binary_erosion(piel, iterations=10); pega(im, gr, tono(np.clip(.25 + d * .16, 0, .99), GRASA))
    cav = masc(curva([(64, 176), (72, 132), (96, 104), (132, 96), (168, 106), (190, 132), (193, 158), (180, 176), (156, 188), (126, 204), (98, 218), (76, 212)]), W, HB); hu = nd.binary_dilation(cav, iterations=9) & nd.binary_erosion(piel, iterations=6)
    cara = masc(curva([(184, 172), (201, 186), (206, 206), (208, 232), (196, 240), (150, 240), (140, 222), (150, 194)]), W, HB) & c; mand = masc(curva([(146, 256), (160, 268), (188, 274), (201, 272), (203, 292), (192, 302), (166, 300), (146, 284)]), W, HB) & c; nuca = masc(curva([(62, 206), (92, 214), (100, 230), (90, 246), (68, 244), (58, 226)]), W, HB)
    tx = ruido(W, HB, 2, 2, 5) - .5
    for m in (hu | nuca, cara, mand): pega(im, m, tono(np.clip(volumen(m, 7) + .16 + tx * .5, 0, .99), HUESO)); im[borde(m)] = hexa('#4a3026')
    n = ruido(W, HB, 7, 7, 9); on = np.abs(np.sin(n * 40 + X[:1].repeat(HB, 0) * .03)); se = np.clip(.12 + on * .75, 0, .99); pega(im, cav, tono(np.clip(se * .8 + volumen(cav, 18) * .25, 0, .99), SESO)); im[borde(cav, 2)] = hexa('#5c1c3a')
    cer = masc(curva([(76, 196), (96, 186), (118, 192), (116, 206), (98, 216), (80, 212)]), W, HB); yy, xx = np.mgrid[:HB, :W]; pega(im, cer, tono(np.clip(.35 + .4 * np.sin(np.hypot(xx - 120, yy - 214) * 1.5), 0, .99), SESO)); im[borde(cer)] = hexa('#5c1c3a')
    nas = masc(curva([(158, 200), (178, 190), (198, 200), (206, 220), (196, 230), (164, 231), (150, 224)]), W, HB); pega(im, nas, tono(np.clip(.15 + (ruido(W, HB, 14, 2, 6) - .3) * .5, 0, .99), CARNE))
    for a in (204, 214, 223): q = masc(curva([(166, a), (180, a - 3), (194, a), (190, a + 5), (172, a + 5)]), W, HB); pega(im, q, tono(volumen(q, 4), ['#701a28', '#a8404a', '#d2737a', '#eda0a0']))
    boca = masc(curva([(148, 243), (180, 241), (210, 244), (210, 268), (188, 272), (154, 266), (144, 254)]), W, HB); pega(im, boca, '#2a0812'); le = masc(curva([(146, 256), (160, 246), (184, 247), (200, 257), (194, 266), (168, 270), (150, 268)]), W, HB); pega(im, le, tono(np.clip(volumen(le, 9) + tx * .3, 0, .99), ['#7a1f30', '#ad3a48', '#d85f64', '#f08d86']))
    for x0, y0, y1 in ((201, 239, 249), (194, 240, 248), (187, 240, 247), (201, 263, 273), (194, 264, 273), (187, 265, 273)): caja(im, x0, y0, x0 + 6, y1, HUESO[1:], False)
    gar = masc(curva([(136, 226), (148, 232), (146, 262), (144, 300), (146, 360), (150, 540), (134, 540), (132, 360), (130, 290), (130, 250)]), W, HB); pega(im, gar, tono(np.clip(.1 + fib * .3, 0, .99), CARNE))
    for k in range(9):
        v = masc(curva([(98 - k, 252 + k * 30), (122 - k, 250 + k * 30), (124 - k, 274 + k * 30), (98 - k, 276 + k * 30)]), W, HB); pega(im, v, tono(np.clip(volumen(v, 7) + .15 + tx * .5, 0, .99), HUESO)); im[borde(v)] = hexa('#4a3026')
    im[borde(piel)] = hexa('#3a1a20'); return im
_c = {}
def una(k, f):
    if k not in _c: _c[k] = f()
    return _c[k]
FX, FY = 84, 219; ENT = 209
def herida(im, desde, y=FY):
    r = np.random.default_rng(3)
    for x in range(int(max(desde, FX + 8)), ENT + 2): g = 5 + int(r.integers(0, 3)); im[y - g:y + g + 1, x] = np.where(np.arange(2 * g + 1)[:, None] % 2 == x % 2, hexa(SANGRE[1]), hexa(SANGRE[2])); im[y - g, x] = im[y + g, x] = hexa(SANGRE[0])
def tiembla(im, t, a=5):
    if t < 0 or t > .4: return im
    k = a * (1 - t / .4); dy, dx = int(round(np.sin(t * 95) * k)), int(round(np.cos(t * 80) * k)); return im[np.clip(np.arange(im.shape[0]) - dy, 0, im.shape[0] - 1)][:, np.clip(np.arange(W) - dx, 0, W - 1)]
def e0(t, dur):
    im = una('cab', cabeza).copy(); k = np.clip((t - .06) / .34, 0, 1); x = lerp(196, FX, 1 - (1 - k) ** 2.2); herida(im, x + 10) if x < ENT - 12 else None; m = im.copy(); flecha(m, x, FY); im = m
    sangre(im, ENT, FY, t - .1); im = tiembla(im, t - .08, 7)[:H]
    if .1 < t < .16: im = 255 - im // 3
    cm = int(np.clip((ENT - x) / (ENT - FX) * 15, 0, 15)); 
    if t > .16: im[FY - 26:FY - 24, int(x):ENT] = hexa('#ffd21f'); im[FY - 30:FY - 20, int(x):int(x) + 2] = im[FY - 30:FY - 20, ENT:ENT + 2] = hexa('#ffd21f'); texto(im, f'{cm} CM', (x + ENT) / 2, FY - 50, F, 16, '#ffd21f', g=2)
    vida(im, 5 if t < .12 else 5 - min(4, int((t - .12) / .09)), t); return im
def e1(t, dur):
    im = una('cab', cabeza).copy(); s = dur * .42; q = paso(t, s, .22) * 150; tira = 0 if t > s else np.sin(t * 38) * 1.5 + 1; herida(im, FX + 20)
    if t < s + .3: caja(im, FX + 26 + tira + q, FY - 2, FX + 250 + q, FY + 3, MADERA)
    flecha(im, FX + (tira * .4 if t < s else 0), FY, 0); sangre(im, ENT, FY, t - s, 60, 7, 90); im = tiembla(im, t - s, 4)[:H]
    if s < t < s + .55: rotulo(im, '¡CRAC!', FY - 60, '#ff6a55', 178)
    if t > s + .5 and int(t * 5) % 2 == 0:
        for a, b in ((FX - 6, FY - 13), (FX + 36, FY - 13), (FX - 6, FY + 13), (FX + 36, FY + 13)): u, v = (1 if a < FX else -1), (1 if b < FY else -1); im[b:b + 2, min(a, a + 7 * u):max(a, a + 7 * u)] = hexa('#ffd21f'); im[min(b, b + 7 * v):max(b, b + 7 * v), a:a + 2] = hexa('#ffd21f')
    vida(im, 1, t); return im
# ---------- 2 y 8: el príncipe ----------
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
def e2(t, dur):
    im = una('pri', lambda: retrato(False)).copy(); r = np.random.default_rng(9)
    for i in range(16):
        x, y = r.uniform(0, W * 1.3), r.uniform(-200, 220); u = (t * r.uniform(1.0, 1.5) + r.uniform(0, 1)) % 1; px, py = x - u * 150, y + u * 260
        if py < 262 and not (68 < px < 202 and py > 118):
            for k in range(16): a, b = int(px + k * .5), int(py - k); 
            for k in range(16):
                a, b = int(px + k * .5), int(py - k)
                if 0 <= a < W and 0 <= b < H: im[b, a] = hexa('#e2ebf2' if k < 4 else '#5c3a24' if k < 12 else '#ee6a55')
    ojos(im, t, True); q = [(150, 238), (157, 243), (153, 252), (158, 262)]; disco(im, 153, 240, 7, SANGRE)
    for k in range(int(8 + 34 * min(1, t))): im[244 + k:246 + k, 151 + int(np.sin(k * .3) * 2):154 + int(np.sin(k * .3) * 2)] = hexa(SANGRE[2])
    b = int(3 + 2 * np.sin(t * 18)); im[276:276 + b, 124:147] = hexa('#4a0f1e'); im[276:278, 126:145] = 255; texto(im, 'PRÍNCIPE ENRIQUE', 135, 82, F, 16, '#ffffff', g=2)
    if t > .9: texto(im, '16 AÑOS', 135, 106, F, 16, '#ffd21f', g=2)
    vida(im, 1, t); return im
def e8(t, dur):
    im = una('rey', lambda: retrato(True)).copy(); ojos(im, t, False)
    for k in range(-13, 14): y = 280 - int(k * k * .035); im[y:y + 3, 135 + k] = hexa('#7a2a28')
    r = np.random.default_rng(5)
    for i in range(34): x, y, v = r.uniform(0, W), r.uniform(0, H), r.uniform(50, 110); yy = int((y + t * v) % 330); xx = int(x + np.sin(t * 3 + i) * 5) % (W - 3); im[yy:yy + 3, xx:xx + 3] = hexa(['#ffd21f', '#ee3346', '#4aa3ff', '#ffffff'][i % 4]) if not (60 < xx < 210 and yy > 90) else im[yy:yy + 3, xx:xx + 3]
    if t > dur * .45: rotulo(im, 'ENRIQUE V', 72)
    vida(im, 5, t); z = t - (dur - .28)
    if z > 0: flecha(im, lerp(300, 130, z / .28), 226); im = tiembla(im, .1, 3) if z > .2 else im
    return im
# ---------- 3 a 7: dentro del agujero ----------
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
def e3(t, dur):
    fase = min(2, int(t / dur * 3)); u = t / dur * 3 - fase; g = 11 + 9 * (fase + paso(u, .15, .45)); im = hueco(t, g); punta(im, 18, CY, .9); x = lerp(300, 112, paso(u, .05, .5)) + paso(u, .8, .2) * 180; r = 6 + fase * 8
    b = im.copy(); m = masc(curva([(x, CY), (x + 12, CY - r), (x + 60, CY - r - 2), (x + 260, CY - r - 3), (x + 260, CY + r + 3), (x + 60, CY + r + 2), (x + 12, CY + r)])); te = (((X - int(x)) // 3 + Y // 3) % 2) * .16; pega(im, m, tono(np.clip(volumen(m, r) + te - .02, 0, .99), HUESO)); im[borde(m)] = hexa('#5a4030'); miel(im, x + 8, 262, CY, r + 1, t); rng = np.random.default_rng(6)
    for i in range(9): a = rng.uniform(120, 250); v = (t * 26 + rng.uniform(0, 40)) % 40; im[int(CY + r + 4 + v):int(CY + r + 9 + v), int(a):int(a) + 3] = hexa(MIEL[3]) if a > x + 10 else im[int(CY + r + 4 + v):int(CY + r + 9 + v), int(a):int(a) + 3]
    rotulo(im, f'PALITO {fase + 1}/3', 92); vida(im, 1, t); return im
def e4(t, dur):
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
def e5(t, dur):
    ab = paso(t, dur * .62, dur * .26); ent = paso(t, dur * .3, dur * .22); im = hueco(t, 40); punta(im, 14, CY, 1.35, True); x = lerp(300, 92, ent); giro = max(0, t - dur * .55) * 5; pinza(im, x, ab * 5, giro)
    if t < dur * .3:
        im = una('mesa', lambda: tono(np.clip(.4 + (ruido(W, H, 40, 2, 31) - .5) * 1.4, 0, .99), MADERA)).copy(); y = CY; k = t / (dur * .3); caja(im, 24, 150, 246, 280, HUESO[1:], brillo=.45); im[150:152, 24:246] = im[278:280, 24:246] = im[150:280, 24:26] = im[150:280, 244:246] = hexa(HUESO[0]); im2 = im.copy(); pinza(im2, 52, 3 + 3 * np.sin(t * 7), t * 5); m = X < 30 + 230 * min(1, k * 1.7); m &= (np.abs(Y - CY) < 40); im[m] = im2[m]; hx = int(min(240, 30 + 230 * k * 1.7)); rotulo(im, 'LA PINZA', 120)
    if t > dur * .6 and ab < 1:
        for s in (-1, 1): q = 268 - 22; im[CY + s * 24:CY + s * 24 + 2, q - 8:q + 9] = hexa('#ffd21f')
    if ab >= .98:
        z = t - dur * .88; r = np.random.default_rng(3); rotulo(im, '¡CLIC!', 124)
        for k in range(14): b = r.uniform(0, 6.28); v = r.uniform(30, 90); px, py = int(112 + np.cos(b) * v * z * 2.2), int(CY + np.sin(b) * v * z * 2.2); im[max(0, py):py + 2, max(0, px):px + 2] = hexa('#fff09a') if z < .4 else im[max(0, py):py + 2, max(0, px):px + 2]
    vida(im, 2, t); return im
def e6(t, dur):
    s = dur * .68; k = paso(t, s, .28); dx = k * 330 + min(t / s, 1) * 16; osc = np.sin(t * 9) * 5 * (t < s); g = 40; im = hueco(t, g); b = im.copy(); punta(b, 14 + dx, CY, 1.35, True); pinza(b, 92 + dx, 5, 3); b = np.roll(b, int(round(osc)), 0); m = np.abs(Y - CY) < g + 6; im[m] = b[m]
    if t < s: rotulo(im, '<  >' if int(t * 4) % 2 else '>  <', 124)
    sangre(im, 70, CY, t - s, 90, 4, 170, 1.4); im = tiembla(im, t - s, 8)
    if s + .02 < t < s + .1: im = 255 - (255 - im) // 4
    if t > s + .2: texto(im, '¡FUERA!', 135, 112, F, 32, '#ffd21f', g=2)
    vida(im, 3 if t > s else 2, t); return im
def e7(t, dur):
    v = paso(t, 0, dur * .3); z = np.clip((t - dur * .42) / (dur * .48), 0, 1); im = hueco(t, 40, v, gl=v < .6); lleno = lerp(30, 268, z)
    if t < dur * .42:
        a, b = lerp(290, 34, paso(t, 0, dur * .24)), 264 - 235 * paso(t, dur * .3, dur * .1) * 0; m = (np.abs(Y - CY + 0) < 37 - 6 * np.sin(X * .06 + t * 9) * .4) & (X > a) & (X < b); im[m] = tono(np.clip(.55 + .3 * np.sin(X * .12 + t * 14 + np.sin(Y * .2) * 2), 0, .99), ['#b89a4a', '#d9c06a', '#f0de94', '#fff7cf'])[m]; r = np.random.default_rng(4)
        for i in range(22): x, y = a + (r.uniform(0, 230) + t * 60) % 230, CY + r.uniform(-30, 30); disco(im, x, y, r.uniform(1.6, 3.4), ['#d9c06a', '#ffffff', '#ffffff']) if x < 262 else None
        rotulo(im, 'VINO BLANCO', 116)
    else:
        i, d, c = celdas(W, H, 12, 41); q = np.clip(.3 + d * .13, 0, .99); m = (np.abs(Y - CY) < 41) & (X > 36) & (X < lleno + 5 * np.sin(Y * .2)); im[m] = tono(q, ['#8a2e40', '#c9586a', '#f0908f', '#ffc4b4'])[m]; im[m & (c < 2)] = hexa('#6e1f3a'); fr = m & (X > lleno - 6); im[fr] = hexa(MIEL[3])
        p = m & (X > 236); im[p] = tono(q, PIEL)[p]; di = int(1 + z * 19); texto(im, 'DÍA', 135, 92, F, 16, '#ffffff', g=2); texto(im, str(di), 135, 108, F, 32, '#ffd21f', g=2)
    vida(im, 3 + int(z * 2.01), t); return im
E = [e0, e1, e2, e3, e4, e5, e6, e7, e8]; TOTAL = int(np.ceil((T[-1][1] + .1) * FPS))
def cuadro(f):
    t = f / FPS; i = max(k for k in range(len(T)) if T[k][0] <= t + 1e-6); fin = T[i + 1][0] if i < len(T) - 1 else TOTAL / FPS; im = E[i](t - T[i][0], fin - T[i][0]).astype('uint8').copy(); subs(im, i, t - T[i][0], fin - T[i][0]); return im
if __name__ == '__main__':
    if sys.argv[2] == '--fotos':
        s = [float(x) for x in sys.argv[3:-1]]
        with Pool(4) as p: r = p.map(cuadro, [int(x * FPS) for x in s])
        while len(r) % 5: r.append(np.zeros_like(r[0]))
        Image.fromarray(np.concatenate([np.concatenate(r[i:i + 5], 1) for i in range(0, len(r), 5)])).save(sys.argv[-1])
    else:
        q = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-i', str(D / 'public/voz.wav'), '-i', str(D / 'public/fondo.wav'), '-filter_complex', f'[0]scale={W * 4}:{H * 4}:flags=neighbor,format=yuv420p[v];[2]volume=0.35[b];[1]apad[a];[a][b]amix=2:duration=shortest:normalize=0,loudnorm=I=-15:TP=-1.5[s]', '-map', '[v]', '-map', '[s]', '-t', str(TOTAL / FPS), '-c:v', 'libx264', '-crf', '17', '-preset', 'medium', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart', sys.argv[2]], stdin=subprocess.PIPE)
        with Pool(4) as p:
            for im in p.imap(cuadro, range(TOTAL), 8): q.stdin.write(im.tobytes())
        q.stdin.close(); sys.exit(q.wait())
