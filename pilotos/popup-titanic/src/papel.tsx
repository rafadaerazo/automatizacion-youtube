// Libro desplegable: recortes de papel, hojas que giran y figuras que se levantan al abrir, como en un pop-up real.
import * as THREE from 'three';
export const TINTA = '#1d2033', CREMA = '#f3e6c8', ROJO = '#cf3b2a', OCRE = '#e0a033', AZUL = '#1f4a6b', VERDE = '#4f7f63';
export type X = CanvasRenderingContext2D;
export const azar = (i: number) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5; return v - Math.floor(v); };
export const G = (p: THREE.Object3D, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };
const lienzo = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = Math.round(w); c.height = Math.round(h); return c; };
let _grano: HTMLCanvasElement; const grano = () => { if (_grano) return _grano; const c = _grano = lienzo(512, 512), x = c.getContext('2d')!; for (let i = 0; i < 9000; i++) { x.fillStyle = azar(i) > 0.5 ? `rgba(60,40,20,${0.05 + azar(i + 9) * 0.1})` : `rgba(255,250,235,${0.05 + azar(i + 5) * 0.12})`; x.fillRect(azar(i * 3 + 1) * 512, azar(i * 7 + 2) * 512, 1 + azar(i + 3) * 2.5, 1 + azar(i + 4) * 2.5); } return c; };
const tex = (c: HTMLCanvasElement) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
/** Forma con relleno plano y contorno de tinta. */
export const f = (x: X, d: string, c: string | null, l = 0.035) => { const p = new Path2D(d); if (c) { x.fillStyle = c; x.fill(p); } if (l) { x.strokeStyle = TINTA; x.lineWidth = l; x.lineJoin = x.lineCap = 'round'; x.stroke(p); } };
/** Sombreado de grabado antiguo: rayas dentro de una forma. */
export const rayas = (x: X, d: string, ang = 0.8, sep = 0.055, l = 0.014, c = TINTA) => { x.save(); x.clip(new Path2D(d)); x.rotate(ang); x.strokeStyle = c; x.lineWidth = l; for (let i = -8; i < 8; i += sep) { x.beginPath(); x.moveTo(-8, i); x.lineTo(8, i); x.stroke(); } x.restore(); };
const PX = 220;
/** Hoja entera impresa. Origen abajo al centro. */
export const hoja = (w: number, h: number, pinta: (x: X) => void) => { const c = lienzo(w * PX, h * PX), x = c.getContext('2d')!; x.scale(PX, PX); pinta(x); x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = x.createPattern(grano(), 'repeat')!; x.fillRect(0, 0, c.width, c.height); const g = new THREE.PlaneGeometry(w, h); g.translate(0, h / 2, 0); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({map: tex(c), roughness: 1})); m.receiveShadow = m.castShadow = true; return m; };
/** Figura recortada con borde blanco y canto de cartulina. `px`,`py`: punto de giro, desde arriba a la izquierda. */
export const recorte = (p: THREE.Object3D, w: number, h: number, pinta: (x: X) => void, o: {px?: number; py?: number; borde?: number; z?: number} = {}) => {
  const {px = w / 2, py = h, borde = 0.045, z = 0} = o, a = lienzo(w * PX, h * PX), x = a.getContext('2d')!; x.scale(PX, PX); pinta(x); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = x.createPattern(grano(), 'repeat')!; x.fillRect(0, 0, a.width, a.height);
  const b = lienzo(a.width, a.height), y = b.getContext('2d')!; for (let i = 0; i < 24; i++) y.drawImage(a, Math.cos(i / 24 * 6.283) * borde * PX, Math.sin(i / 24 * 6.283) * borde * PX); y.globalCompositeOperation = 'source-in'; y.fillStyle = '#fff8e6'; y.fillRect(0, 0, b.width, b.height); const canto = tex(b), e = lienzo(a.width, a.height), q = e.getContext('2d')!; q.drawImage(b, 0, 0); q.drawImage(a, 0, 0);
  const g = G(p, 0, 0, z), geo = new THREE.PlaneGeometry(w, h); geo.translate(w / 2 - px, py - h / 2, 0);
  [tex(e), canto, canto, canto].forEach((t, i) => { const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({map: t, alphaTest: 0.5, roughness: 1, side: THREE.DoubleSide, color: i ? '#b9a67e' : '#ffffff'})); m.position.z = -i * 0.009; m.castShadow = i === 0; m.receiveShadow = i === 0; g.add(m); });
  return g;
};
export const ANCHO = 3.7, LARGO = 3.75, ABRE = THREE.MathUtils.degToRad(100);
export type Doble = {fondo: (x: X) => void; suelo: (x: X) => void; monta: (pon: (d: number) => THREE.Group) => (t: number) => void};
const suave = (k: number) => k * k * (3 - 2 * k), lim = (k: number) => Math.min(1, Math.max(0, k));
/** Libro con varias dobles páginas. `gira[i]`: segundo en que se abre la doble i (la 0 abre la tapa); `cierra`: se cierra de golpe. Devuelve cuánto está cerrado al final. */
export const Libro = (p: THREE.Object3D, dobles: Doble[], gira: number[], cierra: number, portada: (x: X) => void, dura = 0.6) => {
  const g = G(p), D = dobles.map((d) => {
    const B = G(g), F = G(g), pf = hoja(ANCHO, LARGO, d.fondo), ps = hoja(ANCHO, LARGO, d.suelo); B.add(pf); ps.rotation.x = Math.PI; ps.position.set(0, LARGO, -0.004); F.add(ps);
    const W: {g: THREE.Group; d: number}[] = [], anima = d.monta((q) => { const w = G(g); W.push({g: w, d: q}); return w; }); return {B, F, W, anima};
  });
  const tapa = G(g, 0, 0.02, -0.03), carton = new THREE.Mesh(new THREE.BoxGeometry(ANCHO + 0.22, LARGO + 0.14, 0.08), new THREE.MeshStandardMaterial({color: '#7c1f22', roughness: 0.75})); carton.position.set(0, LARGO / 2 + 0.02, -0.05); carton.castShadow = carton.receiveShadow = true; const cara = hoja(ANCHO + 0.2, LARGO + 0.12, portada); cara.rotation.x = Math.PI; cara.position.set(0, LARGO + 0.08, -0.092); tapa.add(carton, cara);
  return (t: number) => {
    const ab = suave(lim((t - gira[0]) / 0.5)), ce = lim((t - cierra) / 0.42) ** 2, u0 = t - gira[0] - 0.5, tT = ABRE * (t < cierra ? ab : 1 - ce) + (u0 > 0 && u0 < 1 ? Math.sin(u0 * 24) * Math.exp(-u0 * 8) * 0.05 : 0); tapa.rotation.x = Math.PI / 2 - tT; tapa.position.y = 0.02 + (1 - tT / ABRE) * 0.12;
    D.forEach(({B, F, W, anima}, i) => {
      const ult = i === D.length - 1, en = i ? suave(lim((t - gira[i]) / dura)) : 1, sale = ult ? ce : suave(lim((t - gira[i + 1]) / dura)), ve = (i ? t >= gira[i] : true) && sale < (ult ? 0.98 : 1);
      [B, F, ...W.map((w) => w.g)].forEach((o) => { o.visible = ve; }); if (!ve) return;
      const tF = ABRE * (1 - en), tB = i ? ABRE * (1 - sale) : Math.min(tT, ABRE * (1 - sale)), pliega = sale > 0 || (!i && ab < 1), u = t - gira[i] - (i ? dura : 0.5), bote = u > 0 ? Math.sin(u * 26) * Math.exp(-u * 7) * 0.13 : 0;
      F.rotation.x = Math.PI / 2 - tF; F.position.y = en * 0.02 * i; B.rotation.x = Math.PI / 2 - tB; B.position.z = -0.01 + sale * 0.004;
      B.visible = ult || sale < 0.88; W.forEach(({g: w, d}, j) => { w.visible = (!i || en > 0.15) && (ult || sale < 0.88); // fuera de ahí atraviesan la hoja que gira
        w.position.set(0, Math.sin(tF) * d + 0.02 + en * 0.02 * i + j * 0.002 * sale, Math.cos(tF) * d); w.rotation.x = pliega ? Math.PI / 2 - tB : Math.PI / 2 - ABRE + bote * (1 + j * 0.25); }); anima(Math.floor(t * 15 + 0.01) / 15); // a 15 por segundo: se mueve como papel animado a mano
    }); return ce;
  };
};
