"""Pixel art por código: lienzo de 270x480 que se amplía x4 a 1080x1920. Texturas con tramado Bayer y rampas de color, sin antialias."""
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as nd
W, H = 270, 480
_b = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16 - .47
def hexa(c): return tuple(int(c[i:i + 2], 16) for i in (1, 3, 5))
def ruido(w, h, sx, sy, s=0):
    """Ruido suave de 0 a 1; sx y sy, tamaño de la mancha en cada eje (fibras: uno grande y otro pequeño)."""
    a = nd.gaussian_filter(np.random.default_rng(s).normal(size=(h, w)), (sy, sx), mode='wrap'); a -= a.min(); return a / a.max()
def tono(v, rampa, tramado=1.):
    """Campo de 0 a 1 -> colores de la rampa (oscuro a claro), con tramado."""
    h, w = v.shape; n = len(rampa); b = np.tile(_b, (h // 4 + 1, w // 4 + 1))[:h, :w]
    return np.array([hexa(c) for c in rampa], 'uint8')[np.clip(np.floor(v * n + b * tramado), 0, n - 1).astype(int)]
def curva(p, cerrada=True, n=14):
    """Catmull-Rom por los puntos."""
    p = np.array(p, float); m = len(p); r = []
    for i in range(m if cerrada else m - 1):
        a, b, c, d = (p[(i + k) % m] if cerrada else p[min(max(i + k, 0), m - 1)] for k in (-1, 0, 1, 2)); t = np.linspace(0, 1, n, False)[:, None]
        r.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t ** 2 + (3 * b - a - 3 * c + d) * t ** 3))
    return np.concatenate(r + ([] if cerrada else [p[-1:]]))
def masc(pts, w=W, h=H):
    i = Image.new('1', (w, h)); ImageDraw.Draw(i).polygon([tuple(x) for x in pts], fill=1); return np.array(i)
def borde(m, g=1): return m & ~nd.binary_erosion(m, iterations=g, border_value=1)
def volumen(m, alcance=14, luz=(-.5, -.8)):
    """Luz de 0 a 1 dentro de la máscara, como si tuviera bulto."""
    d = np.minimum(nd.distance_transform_edt(m), alcance) / alcance; z = nd.gaussian_filter(np.sqrt(1 - (1 - d) ** 2) * alcance, 1.2); gy, gx = np.gradient(z)
    return np.clip(.55 + (gx * luz[0] + gy * luz[1]) * -.45 * -1 + .12 * d, 0, 1)
def pega(im, m, col): im[m] = col[m] if isinstance(col, np.ndarray) else hexa(col); return im
def celdas(w, h, paso, s=0, aplasta=1.):
    """Voronoi: (número de celda, distancia al borde entre celdas, distancia al centro)."""
    r = np.random.default_rng(s); py = paso * aplasta; gx, gy = np.meshgrid(np.arange(-1, w / paso + 2), np.arange(-1, h / py + 2)); q = np.stack([(gx + (gy % 2) * .5 + r.uniform(-.28, .28, gx.shape)) * paso, (gy + r.uniform(-.28, .28, gx.shape)) * py], -1).reshape(-1, 2)
    from scipy.spatial import cKDTree
    y, x = np.mgrid[:h, :w]; d, i = cKDTree(q / [1, aplasta]).query(np.stack([x, y / aplasta], -1).reshape(-1, 2), k=2); return i[:, 0].reshape(h, w), (d[:, 1] - d[:, 0]).reshape(h, w), d[:, 0].reshape(h, w)
def paso(t, a, d=.3):
    k = np.clip((t - a) / d, 0, 1); return float(k * k * (3 - 2 * k))
def lerp(a, b, k): return a + (b - a) * k
_f, _til = {}, dict(zip('ÁÉÍÓÚÑ', 'AEIOUN'))
def texto(im, s, x, y, fuente, tam, col='#ffffff', sombra='#120a1e', centro=True, g=1):
    f = _f.setdefault((fuente, tam), ImageFont.truetype(fuente, tam)); w = int(f.getlength(s)); e = tam // 8; m = Image.new('1', (w + 8, tam * 2)); d = ImageDraw.Draw(m); d.fontmode = '1'
    # Las mayúsculas con tilde salen pequeñas en esta letra: se dibuja la letra normal y la tilde encima.
    for k, c in enumerate(s):
        b = _til.get(c); px = 4 + int(f.getlength(s[:k])); d.text((px, 4), b or c, font=f, fill=1)
        for i, j in (((3, -2), (4, -2), (2, -1), (3, -1)) if b and b != 'N' else ((1, -1), (2, -2), (3, -2), (4, -1), (5, -2)) if b else ()): d.rectangle((px + i * e, 4 + j * e, px + i * e + e - 1, 4 + j * e + e - 1), fill=1)
    a = np.array(m); x = int(x - w / 2 - 4) if centro else int(x - 4); y = int(y - 4); o = nd.binary_dilation(a, np.ones((3, 3)), iterations=g) if sombra else None
    for k, c in ((o, sombra), (a, col)):
        if k is None: continue
        ys, xs = np.nonzero(k); ys += y; xs += x; v = (ys >= 0) & (ys < im.shape[0]) & (xs >= 0) & (xs < im.shape[1]); im[ys[v], xs[v]] = hexa(c)
    return w
