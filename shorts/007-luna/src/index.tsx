import React from 'react';
import {AbsoluteFill, Audio, Composition, Sequence, registerRoot, spring, staticFile, useCurrentFrame} from 'remotion';
import '@fontsource/bangers';
import '@fontsource/anton';
import tiempos from './tiempos.json';
import guion from '../guion.json';
import * as THREE from 'three';
import {Cartel, Escena3D, Exterior, Montar, Oso, Trajeado, alcanza, andar, bola, caja, cil, habla, luces, mira, paso, pieza, viga} from '../../../lib/m3d';

type B = ReturnType<typeof Oso>;
const G = (p: THREE.Object3D, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };
const pon = (m: B, x: number, z: number, ry = 0, y = 0) => { m.g.position.set(x, y, z); m.g.rotation.y = ry; return m; };
const brazos = (m: B, ix: number, iz: number, dx: number, dz: number, ib = 0, db = 0) => { m.bi.a.rotation.set(ix, 0, iz); m.bd.a.rotation.set(dx, 0, dz); m.bi.b.rotation.set(ib, 0, 0); m.bd.b.rotation.set(db, 0, 0); };
const luz = (r: number, c: string, x: number, y: number, z: number, p: THREE.Object3D) => { const m = new THREE.Mesh(bola(r, 1), new THREE.MeshBasicMaterial({color: c, fog: false})); m.position.set(x, y, z); p.add(m); return m; };

const Luna = (s: THREE.Scene) => {
  s.background = new THREE.Color('#18204a'); s.fog = new THREE.Fog('#18204a', 20, 70);
  const pl = pieza(new THREE.PlaneGeometry(120, 120, 50, 50), '#b4b8c8', 0, 0, 0, s); pl.rotation.x = -Math.PI / 2; pl.castShadow = false;
  const q = pl.geometry.attributes.position; for (let i = 0; i < q.count; i++) if (Math.hypot(q.getX(i), q.getY(i)) > 7) q.setZ(i, Math.abs(Math.sin(i * 12.9)) * 0.55); pl.geometry.computeVertexNormals();
  [[-2.3, -2.2, 0.9], [2.5, -3.4, 1.2], [1.7, 1.5, 0.5], [-1.9, 2.0, 0.42], [-4.6, -6, 1.7], [4.6, -7.5, 1.6], [0.2, -5.2, 1]].forEach(([x, z, r]) => { const a = pieza(new THREE.TorusGeometry(r, r * 0.17, 6, 16), '#c9ccd9', x, 0.03, z, s); a.rotation.x = Math.PI / 2; const f = pieza(cil(r, r, 0.03, 16), '#8b90a6', x, 0.02, z, s); f.castShadow = false; });
  for (let i = 0; i < 9; i++) { const h = 3 + Math.abs(Math.sin(i * 5.1)) * 4; const m = pieza(new THREE.ConeGeometry(h * 0.75, h, 6), '#8f94ab', (i - 4) * 5.2, h * 0.38, -19 - (i % 3) * 4, s); m.rotation.y = i; m.castShadow = false; }
  for (let i = 0; i < 70; i++) luz(0.05 + (i % 4) * 0.03, i % 6 ? '#ffffff' : '#ffe9a8', Math.sin(i * 7.7) * 22, 5 + Math.abs(Math.sin(i * 3.3)) * 22, -34, s);
  const T = G(s, -4.6, 13.2, -28); pieza(bola(2.5, 2), '#3f86c9', 0, 0, 0, T); [[0.6, 0.8, 2.0, 1.1], [-1.1, -0.5, 1.8, 0.9], [1.3, -1.1, 1.6, 0.7]].forEach(([x, y, z, r]) => pieza(bola(r, 1), '#5fa35a', x, y, z, T));
  luces(s, '#f2f0ff');
};
/** Hombre murciélago: oso gris con orejas grandes y alas. `aletea(t, v, k)` mueve las alas. */
const Bate = (p: THREE.Object3D, claro = '#b8a090') => {
  const m = Oso(p, {pelo: '#6f5b52', claro, pata: '#4a3a36'});
  [-1, 1].forEach((q) => { const e = pieza(new THREE.ConeGeometry(0.33, 1.05, 7), '#6f5b52', q * 0.52, 1.12, -0.02, m.cab); e.rotation.z = -q * 0.3; e.scale.z = 0.5; const i = pieza(new THREE.ConeGeometry(0.2, 0.75, 6), '#d98c86', q * 0.52, 1.06, 0.13, m.cab); i.rotation.z = -q * 0.3; i.scale.z = 0.4; const c = pieza(new THREE.ConeGeometry(0.05, 0.16, 5), '#fffdf4', q * 0.12, -0.06, 0.76, m.cab); c.rotation.x = Math.PI; });
  const alas = [-1, 1].map((q) => { const a = G(m.cad, q * 0.35, 1.0, -0.42), P = [[0, 0.25], [0.6, 1.05], [1.75, 0.95], [2.15, -0.15], [1.65, 0.0], [1.4, -0.75], [0.95, -0.15], [0.6, -0.85], [0.25, -0.3], [0, -0.45]].map(([x, y]) => new THREE.Vector2(q * x, y)); pieza(new THREE.ExtrudeGeometry(new THREE.Shape(P), {depth: 0.03, bevelEnabled: false}), '#b5655c', 0, 0, 0, a); [[1.75, 0.95], [2.15, -0.15], [1.4, -0.75], [0.6, -0.85]].forEach(([x, y]) => viga(a, [q * 0.6, 1.05, 0.05], [q * x, y, 0.05], 0.06, '#5a3b36')); viga(a, [0, 0, 0.05], [q * 0.6, 1.05, 0.05], 0.09, '#5a3b36'); return a; });
  return {...m, aletea: (t: number, v = 9, k = 0.6) => alas.forEach((a, i) => { const q = i ? 1 : -1; a.rotation.set(0, q * (0.15 + Math.sin(t * v) * k), q * Math.sin(t * v + 0.5) * k * 0.4); })};
};
type Bt = ReturnType<typeof Bate>;
const vuela = (b: Bt, t: number, x: number, y: number, z: number, ry = 0) => { pon(b, x, z, ry, y + Math.sin(t * 9) * 0.12); b.aletea(t, 13, 0.65); b.pi.a.rotation.x = 0.5 + Math.sin(t * 5) * 0.2; b.pd.a.rotation.x = 0.3 - Math.sin(t * 5) * 0.2; b.cad.rotation.x = 0.12; };
/** Cabra azul de un solo cuerno; con `bisonte`, un bisonte pardo. */
const Cabra = (p: THREE.Object3D, bisonte = false) => {
  const C = bisonte ? '#6e4526' : '#5b87c4', O = bisonte ? '#4a2c18' : '#3f659c', L = bisonte ? '#8a6040' : '#dbe6f2', g = G(p), k = G(g, 0, 1.05, 0);
  pieza(bola(0.55), C, 0, 0, 0, k).scale.set(0.8, 0.85, 1.35); if (bisonte) pieza(bola(0.6), O, 0, 0.32, 0.35, k).scale.set(0.9, 1.05, 1);
  const pat = [[-0.26, 0.45], [0.26, 0.45], [-0.26, -0.45], [0.26, -0.45]].map(([x, z]) => { const a = G(g, x, 0.85, z); pieza(cil(0.1, 0.08, 0.8, 7), C, 0, -0.38, 0, a); pieza(cil(0.09, 0.12, 0.12, 7), '#2b2320', 0, -0.79, 0, a); return a; });
  const cab = G(k, 0, bisonte ? 0.25 : 0.62, 0.95); if (!bisonte) { const cu = pieza(cil(0.17, 0.27, 0.8, 8), C, 0, 0.32, 0.68, k); cu.rotation.x = 0.45; }
  pieza(bola(0.38), C, 0, 0.1, 0, cab).scale.set(0.95, 1, 1.05); pieza(bola(0.24), L, 0, -0.07, 0.36, cab).scale.set(1, 0.85, 1.1); pieza(bola(0.05, 1), '#2b2320', -0.08, -0.02, 0.6, cab); pieza(bola(0.05, 1), '#2b2320', 0.08, -0.02, 0.6, cab);
  const ojo = [-1, 1].map((q) => { const o = G(cab, q * 0.2, 0.25, 0.28); pieza(bola(0.13), '#ffffff', 0, 0, 0, o); return pieza(bola(0.065, 1), '#17120f', 0, 0, 0.1, o); });
  [-1, 1].forEach((q) => { const e = pieza(bola(0.16, 1), O, q * 0.42, 0.16, -0.05, cab); e.scale.set(1.3, 0.55, 0.5); if (bisonte) { const c = pieza(new THREE.ConeGeometry(0.08, 0.34, 6), '#efe3c4', q * 0.34, 0.42, 0, cab); c.rotation.z = -q * 0.5; } });
  if (!bisonte) { const c = pieza(new THREE.ConeGeometry(0.11, 0.95, 7), '#ffe08a', 0, 0.88, 0.12, cab); c.rotation.x = 0.22; } const ba = pieza(new THREE.ConeGeometry(0.11, 0.4, 6), L, 0, -0.38, 0.34, cab); ba.rotation.x = Math.PI;
  const col = pieza(bola(0.15, 1), O, 0, 0.3, -0.78, k);
  return {g, cab, anima: (t: number, v = 8) => { pat.forEach((a, i) => { a.rotation.x = Math.sin(t * v + (i % 3 ? Math.PI : 0)) * 0.45; }); k.position.y = 1.05 + Math.abs(Math.sin(t * v)) * 0.08; cab.rotation.set(Math.sin(t * v) * 0.12, Math.sin(t * 2.1) * 0.35, 0); col.rotation.z = Math.sin(t * 15) * 0.5; ojo.forEach((o) => { o.position.x = Math.sin(t * 3) * 0.04; }); }};
};
const Castor = (p: THREE.Object3D, e = 1) => { const m = Oso(p, {pelo: '#8a552b', claro: '#d3a56c', pata: '#5a3518'}); m.g.scale.setScalar(e); const c = pieza(bola(0.5, 1), '#4a3428', 0, 0.12, -1.0, m.cad); c.scale.set(0.95, 0.16, 1.45); c.rotation.x = -0.35; [-0.075, 0.075].forEach((x) => pieza(caja(0.13, 0.24, 0.06), '#fffdf4', x, -0.03, 0.82, m.cab)); return {...m, cola: c}; };
const Diario = (p: THREE.Object3D, n?: number, e = 1) => { const g = G(p); g.scale.setScalar(e); Cartel(g, n ? ['THE SUN', `N.º ${n}`] : ['THE SUN', '¡VIDA EN', 'LA LUNA!'], 1.5, n ? 1.1 : 1.7, '#f3ead2', '#1b1410', false); return g; };
const Oficina = (s: THREE.Scene, pared = '#3f6f6a', rotulo = false) => {
  s.background = new THREE.Color(pared); const f = pieza(caja(16, 9, 0.2), pared, 0, 4, -3, s); f.castShadow = false; pieza(caja(16, 1.5, 0.12), '#5a3c26', 0, 0.75, -2.85, s); const su = pieza(new THREE.PlaneGeometry(30, 30), '#9a6b42', 0, 0, 0, s); su.rotation.x = -Math.PI / 2;
  if (rotulo) Cartel(s, ['THE SUN'], 2.2, 0.7, '#f6d24a', '#1b1410', false).position.set(0, 4.7, -2.8); luces(s, '#ffe6b8');
};
const Mesa = (s: THREE.Object3D, z = 0.5) => { const g = G(s, 0, 0, z); pieza(caja(3.2, 0.14, 1.3), '#7d4a28', 0, 1.18, 0, g); pieza(caja(3.0, 1.1, 1.1), '#69391d', 0, 0.56, 0, g); [[-1.2, 0.3], [-1.12, 0.42], [1.15, 0.36]].forEach(([x, h], i) => { for (let k = 0; k < h * 14; k++) pieza(caja(0.56, 0.05, 0.42), k % 2 ? '#f3ead2' : '#e2d6b8', x + Math.sin(k * 5 + i) * 0.04, 1.28 + k * 0.055, i * 0.12 - 0.1, g).rotation.y = Math.sin(k * 3) * 0.12; }); pieza(cil(0.1, 0.13, 0.2, 8), '#1b1d22', 0.62, 1.34, 0.25, g); return g; };
const Plumas = (s: THREE.Object3D) => { const p = G(s); pieza(bola(0.12, 1), '#ffffff', 0, 0.42, 0, p).scale.set(0.6, 3.2, 0.25); pieza(cil(0.015, 0.02, 0.5, 5), '#d8c48a', 0, 0, 0, p); return p; };
const Periodista = (s: THREE.Object3D) => { const m = Trajeado(s, {traje: '#8a3a4a', corbata: '#f2c230', pelo: '#3b2414', sombrero: 'nada'}); [-1, 1].forEach((q) => pieza(bola(0.12, 1), '#3b2414', q * 0.44, 0.28, 0.1, m.cab).scale.set(0.6, 1.7, 1)); return m; };
const Astro = (s: THREE.Object3D) => { const m = Trajeado(s, {traje: '#e3d3ae', corbata: '#2a5f8f', pelo: '#cfcabd', sombrero: 'nada'}); [-1, 1].forEach((q) => { pieza(bola(0.17, 1), '#cfcabd', q * 0.46, 0.4, 0.02, m.cab).scale.set(0.8, 1.9, 1.1); }); return m; };
const Sabio = (s: THREE.Object3D, traje: string, barba?: string) => Trajeado(s, {traje, corbata: '#f7f4ec', pelo: '#8c8780', sombrero: 'chistera', barba, bigote: true});

/** Portada que llena la pantalla: cierra el vídeo y, al repetirse, se rompe en el primer plano. */
const Portada = (p: THREE.Object3D) => { const g = G(p), sup = G(g), inf = G(g); Cartel(sup, ['THE SUN', '¡VIDA EN', 'LA LUNA!'], 1.9, 1.85, '#f3ead2', '#1b1410', false).position.y = 0.72; pieza(caja(1.9, 1.7, 0.04), '#f3ead2', 0, -1.05, 0, inf); for (let i = 0; i < 9; i++) [-0.44, 0.44].forEach((x) => pieza(caja(0.72 - (i % 3) * 0.08, 0.05, 0.02), '#8d8574', x, -0.42 - i * 0.16, 0.03, inf)); return {g, sup, inf}; };
// 0: los hombres murciélago rompen la portada
const s0: Montar = (s) => { Luna(s); const b = Bate(s), v = [0, 1, 2, 3, 4, 5].map((i) => Bate(s, i % 2 ? '#c9a98c' : '#b8a090')), po = Portada(s);
  return (t, c) => { const r = paso(t, 0.1, 0.45), x = Math.max(0, t - 0.1), a = paso(t, 0.08, 0.26), q = paso(t, 0.5, 0.45), tem = t < 0.6 ? Math.sin(t * 90) * 0.05 * (1 - t / 0.6) : 0;
    po.g.position.set(0, 2.5, 3.1); po.g.visible = r < 1; po.sup.position.set(-r * 0.9, r * 2.6, r * 1.2); po.sup.rotation.set(-r * 0.9, 0, r * 0.9); po.inf.position.set(r * 0.8, -r * 2.4, r * 1.2); po.inf.rotation.set(r * 0.9, 0, r * 0.7);
    pon(b, 0, 0.8 + a * 2.5 - q * 2.5, Math.sin(t * 2) * 0.08, a * 0.35 - q * 0.35 + Math.sin(x * 9) * 0.05); b.aletea(t, 12, 0.5); b.cad.rotation.x = 0.25 * a * (1 - q); brazos(b, 0, -1.5 + q * 0.9, 0, 1.5 + q * 1.0 + Math.sin(t * 13) * 0.3, -0.5, -0.3); b.gesto({risa: 1, boca: 1 - q * 0.4, ojos: 1.4, ceja: -0.7}, 0.4 + t); b.cab.rotation.z = Math.sin(t * 6) * 0.08;
    v.forEach((m, i) => { const e = paso(t, 0.55 + i * 0.16, 0.5), X = [-1.75, 1.8, -0.9, 1.0, -2.1, 2.2][i], Y = [2.4, 2.9, 4.3, 4.7, 4.9, 1.6][i], Z = [-1.6, -2.0, -3.6, -4.0, -5.5, -3.2][i]; m.g.visible = e > 0; vuela(m, t + i * 0.37, X * (1 + (1 - e) * 1.5) + Math.sin(t * 1.6 + i) * 0.2, Y + (1 - e) * 4, Z, -X * 0.15); m.g.scale.setScalar(0.72); m.gesto({risa: 1, boca: 0.5, ojos: 1.2, ceja: -0.4}, t + i); });
    mira(c, tem, 2.5 + tem, 8.0 - Math.max(0, t - 0.9) * 0.3, 0, 2.5); }; };
// 1: cabras azules y castores a dos patas
const s1: Montar = (s) => { Luna(s); const a = [0, 1, 2].map(() => Cabra(s)), b = [0, 1].map(() => Cabra(s, true)), k = [0, 1, 2].map((i) => Castor(s, [1.0, 0.85, 0.75][i])), h = Castor(s, 0.38); return (t, c) => { const w = t > 2.25, u = t - 2.25; a.forEach((q, i) => { q.g.visible = !w; q.g.position.set([0.62, -1.15, 1.75][i] + t * 0.08, 0, [1.0, -0.9, -1.5][i]); q.g.rotation.y = [-0.5, 0.6, -0.7][i]; q.g.scale.setScalar([1.15, 0.95, 0.9][i]); q.anima(t + i * 0.6); }); b.forEach((q, i) => { q.g.visible = true; q.g.position.set([-2.6, 2.8][i] + Math.sin(t) * 0.2, 0, -5 - i); q.g.rotation.y = i ? -1 : 1; q.g.scale.setScalar(1.25); q.anima(t + i, 4); });
  k.forEach((m, i) => { m.g.visible = w; pon(m, [0.1, -1.55, 1.5][i] + Math.sin(u * 2) * 0.1, [0.8, -1.0, -1.6][i], [0, 0.35, -0.4][i]); andar(m, t + i * 0.3, 9, 0.55); m.gesto({risa: 1, boca: 0.02, ojos: 1.15, ceja: i ? -0.3 : 0.4}, t + i); if (i) brazos(m, -0.6 - Math.sin(t * 9) * 0.5, -0.1, -0.6 + Math.sin(t * 9) * 0.5, 0.1); else brazos(m, -1.0, 0.45, -1.0, -0.45, -0.8, -0.8); m.cola.rotation.x = -0.35 + Math.sin(t * 9) * 0.2; });
  h.g.visible = w; pon(h, 0.1 + Math.sin(u * 2) * 0.1, 1.68, 0, 0.98 + Math.abs(Math.cos(t * 9)) * 0.06); h.gesto({risa: 1, boca: 0.3, ojos: 1.3}, t); brazos(h, 0, -1.4 + Math.sin(t * 12) * 0.4, 0, 1.4 - Math.sin(t * 12) * 0.4);
  if (!w) { if (t < 1.35) mira(c, 0.1, 2.3, 8.4 - t * 0.3, 0.1, 1.85); else mira(c, 0.0, 2.6, 6.6 - (t - 1.35) * 0.3, 0.2, 2.45, 1.5); } else mira(c, 0, 2.3, 8.1 - u * 0.45, 0, 1.75); }; };
// 2: el periodista se viene arriba
const s2: Montar = (s) => { Oficina(s, '#3f6f6a', true); const m = Periodista(s), p = Plumas(s); Mesa(s, 0.75); const l = [0, 1].map((i) => { const q = i ? 1 : -1, g = G(s), P = [[0, 0.1], [0.35, 0.6], [1.0, 0.55], [1.2, -0.1], [0.8, -0.05], [0.55, -0.45], [0.3, -0.1], [0, -0.25]].map(([x, y]) => new THREE.Vector2(q * x, y)); pieza(new THREE.ExtrudeGeometry(new THREE.Shape(P), {depth: 0.03, bevelEnabled: false}), '#f3ead2', 0, 0, 0, g); return g; }); return (t, c) => { pon(m, 0, -0.35, 0, 0.35); m.gesto({ceja: -0.9, ojos: 1.35, boca: habla(t), risa: 0.4}, t + 0.3); m.cab.rotation.set(-0.1, Math.sin(t * 6) * 0.15, Math.sin(t * 9) * 0.07); const k = paso(t, 0.55, 0.3); l.forEach((g, i) => { g.visible = t > 0.55; const q = i ? 1 : -1; g.position.set(q * 0.42, 1.95, -0.55); g.scale.setScalar(k * 1.35); g.rotation.y = q * Math.sin(t * 16) * 0.5; }); brazos(m, 0, -1.9 - k * 0.5 + Math.sin(t * 16) * 0.25, 0, 0.2); alcanza(m, m.bd, 0.95, 3.0 + Math.sin(t * 10) * 0.1, 0.5, p); mira(c, 0, 2.8, 6.4 - t * 0.55, 0.05, 2.6); }; };
// 3: hablan y construyen templos
const s3: Montar = (s) => { Luna(s); const b = [0, 1, 2].map((i) => Bate(s, ['#b8a090', '#c9a98c', '#a99a8e'][i])), T = G(s, 0, 0, -2.4); T.scale.setScalar(0.74); pieza(caja(5.0, 0.25, 2.4), '#e8dcc0', 0, 0.12, 0, T); pieza(caja(4.5, 0.25, 2.1), '#f4ead2', 0, 0.36, 0, T); const col = [-1.8, -0.9, 0, 0.9, 1.8].map((x) => { const q = G(T, x, 0.48, 0.8); pieza(cil(0.2, 0.24, 2.3, 10), '#f4ead2', 0, 1.15, 0, q); pieza(caja(0.58, 0.15, 0.58), '#e0b95a', 0, 2.36, 0, q); return q; }); const te = G(T, 0, 2.95, 0); pieza(caja(4.7, 0.3, 2.3), '#e8dcc0', 0, 0.15, 0, te); const tr = pieza(cil(1.5, 1.5, 2.2, 3), '#e0b95a', 0, 0.75, 0, te); tr.rotation.set(Math.PI / 2, 0, 0); tr.scale.set(1.75, 1, 0.75); tr.rotation.y = Math.PI;
  const boc = [0, 1].map((i) => Cartel(s, [i ? '¿QUÉ TAL?' : '¡HOLA!'], 1.45, 0.62, '#ffffff', '#1b1410', false)); return (t, c) => { const h = t > 2.05 && t < 2.72, z = t >= 2.72, u = t - 2.72; T.visible = z;
  col.forEach((q, i) => { const k = paso(t, 2.72 + i * 0.11, 0.3); q.position.y = 0.48 + (1 - k) * 6; }); te.position.y = 2.95 + (1 - paso(t, 3.35, 0.3)) * 5;
  boc.forEach((g, i) => { g.visible = h && (i ? t > 2.38 : true); g.position.set(i ? 0.55 : -0.5, i ? 3.95 : 4.45, 0.6); g.rotation.z = i ? -0.08 : 0.08; });
  b.forEach((m, i) => { m.g.scale.setScalar(1); if (h) { m.g.visible = i < 2; pon(m, i ? 0.95 : -0.95, 0.3, i ? -0.9 : 0.9); m.aletea(t, 8, 0.2); m.cad.rotation.x = 0; m.pi.a.rotation.x = m.pd.a.rotation.x = 0; m.cab.rotation.set(0, i ? 0.35 : -0.35, Math.sin(t * 8 + i) * 0.08); m.gesto({risa: 0.6, boca: (i ? t > 2.38 : t < 2.42) ? habla(t + i) : 0.05, ojos: 1.2, ceja: -0.5}, t); brazos(m, -0.9 + Math.sin(t * 10 + i) * 0.4, -0.2, -0.5, 0.3, -0.9, -0.6); }
    else { m.g.visible = true; const e = paso(t, 0.1 + i * 0.3, 0.9), x = [0, -1.45, 1.5][i]; if (z) { m.g.scale.setScalar(0.52); vuela(m, t + i, [0, -1.5, 1.5][i], [3.2, 0.5, 0.8][i], [-2.3, -0.9, -0.9][i], 0); brazos(m, 0, -2.6 + Math.sin(t * 11) * 0.3, 0, 2.6 - Math.sin(t * 11) * 0.3); } else { vuela(m, t + i * 0.4, x, [0.55, 2.35, 2.9][i] + (1 - e) * 3.2, [0.9, -1.4, -1.9][i], -x * 0.12); brazos(m, 0, -1.3, 0, 1.3); } m.cab.rotation.set(0, 0, Math.sin(t * 6 + i) * 0.1); m.gesto({risa: 1, boca: 0.5, ojos: 1.25, ceja: -0.6}, t + i); } });
  if (h) mira(c, 0, 2.7, 8.3, 0, 2.7); else if (z) mira(c, 0, 2.8, 9.4 - u * 0.5, 0, 2.75); else mira(c, 0, 2.3, 8.8 - t * 0.35, 0, 2.75); }; };
const Taza = (s: THREE.Object3D) => { const g = G(s); pieza(cil(0.15, 0.11, 0.2, 9), '#ffffff', 0, 0, 0, g); pieza(new THREE.TorusGeometry(0.07, 0.022, 5, 10), '#ffffff', 0.16, 0, 0, g); pieza(cil(0.13, 0.13, 0.02, 9), '#6b3c1e', 0, 0.1, 0, g); return g; };
const Acacia = (s: THREE.Object3D, x: number, z: number, e = 1) => { const g = G(s, x, 0, z); g.scale.setScalar(e); viga(g, [0, 0, 0], [0.15, 1.8, 0], 0.3, '#7a4f2e'); viga(g, [0.15, 1.7, 0], [-0.9, 3.0, 0], 0.18, '#7a4f2e'); viga(g, [0.15, 1.7, 0], [1.1, 3.1, 0], 0.18, '#7a4f2e'); [[-1.0, 3.2, 1.2], [1.1, 3.35, 1.3], [0, 3.6, 1.4]].forEach(([a, b, r]) => { pieza(bola(r, 1), '#5f8f3a', a, b, 0, g).scale.set(1.25, 0.32, 1.1); }); };
const africa = (s: THREE.Scene) => { Exterior(s, {cielo: '#ffb45e', suelo: '#d9a04e', monte: '#b0623c', sol: '#ffe0a0'}); luz(1.9, '#fff0b8', 3.4, 9.5, -30, s); Acacia(s, -1.9, -2.4, 1.25); Acacia(s, 3.6, -8, 1.1); };
// 4: el telescopio y el astrónomo, tan tranquilo
const s4: Montar = (s) => { const A = G(s); africa(s); const T = G(s, 0.05, 0, -0.9); const tu = G(T, 0, 2.35, 0); tu.rotation.z = -0.75; tu.rotation.y = 0.35; pieza(cil(0.52, 0.42, 3.8, 14), '#d9a63a', 0, 0.5, 0, tu); pieza(cil(0.6, 0.6, 0.24, 14), '#8a5a1e', 0, 2.4, 0, tu); pieza(cil(0.47, 0.47, 0.06, 14), '#bfe6f5', 0, 2.52, 0, tu); pieza(cil(0.25, 0.3, 0.5, 10), '#8a5a1e', 0, -1.6, 0, tu); [[-0.9, 0.6], [0.9, 0.6], [0, -1]].forEach(([x, z]) => viga(T, [0, 2.3, 0], [x, 0, z], 0.14, '#6d4527'));
  const m = Astro(s), z = Taza(s), si = G(s, 0, 0, 0.1); pieza(caja(1.2, 0.14, 1.0), '#8a4f2a', 0, 0.72, 0, si); pieza(caja(1.2, 1.5, 0.14), '#8a4f2a', 0, 1.4, -0.52, si); [-0.52, 0.52].forEach((x) => [-0.4, 0.4].forEach((q) => pieza(caja(0.12, 0.72, 0.12), '#6d3a1c', x, 0.36, q, si))); const lun = luz(1.35, '#f4f1dd', 3.6, 10.4, -24, A); const n = Sabio(s, '#3a3550'); return (t, c) => { const af = t > 2.35, u = t - 2.35; T.visible = !af; lun.visible = !af; m.g.visible = z.visible = si.visible = af; n.g.visible = !af;
  pon(n, -1.15, 0.7, 0.85); n.gesto({ceja: -1, ojos: 1.4, boca: 0.5}, t); n.cab.rotation.set(-0.3, 0, 0); brazos(n, 0, -0.3, -2.2 + Math.sin(t * 7) * 0.15, 0.3);
  tu.rotation.z = -0.75 + Math.sin(t * 1.6) * 0.06; pon(m, 0, 0.15, 0, -0.18); m.pi.a.rotation.x = m.pd.a.rotation.x = -1.45; m.pi.b.rotation.x = m.pd.b.rotation.x = 1.4; m.cab.rotation.set(-0.06, 0, Math.sin(t * 2.4) * 0.1); const be = Math.sin(u * 3.2) * 0.5 + 0.5; m.gesto({risa: 1, ceja: -0.3, ojos: 0.85}, t); brazos(m, -0.5, -0.1, 0, 0, -0.9, 0); alcanza(m, m.bd, 0.28, 1.85 + be * 0.2, 1.0, z);
  if (!af) mira(c, 0, 2.3, 8.9 - t * 0.4, 0.1, 2.9); else if (u < 1.0) mira(c, 0, 2.3, 8.2, 0, 2.2); else mira(c, 0, 2.4, 6.0 - (u - 1.0) * 0.4, 0, 2.05); }; };
// 5: ¿que yo he visto qué?
const s5: Montar = (s) => { africa(s); const m = Astro(s), d = Diario(s, 0, 0.5), z = Taza(s); return (t, c) => { const k = paso(t, 0.0, 0.2); pon(m, 0, 0, 0, Math.sin(k * Math.PI) * 0.35); m.gesto({ceja: -1.2, ojos: 1.6, boca: habla(t) * 0.8 + 0.2}, 0.5); m.cab.rotation.set(-0.08, Math.sin(t * 14) * 0.14, Math.sin(t * 9) * 0.08); brazos(m, 0, -2.3 + Math.sin(t * 17) * 0.3, 0, 0.2); d.position.set(0.7, 1.75, 1.0); alcanza(m, m.bd, 0.7, 1.5, 0.95); d.rotation.set(0, -0.2, -0.12 + Math.sin(t * 15) * 0.05); z.position.set(-1.1 - t * 0.7, 1.9 + t * 2.4 - t * t * 3.6, 0.9); z.rotation.z = t * 6; mira(c, 0.1, 2.6, 6.3 - t * 0.7, 0.12, 2.35); }; };
// 6: los sabios de Yale
const s6: Montar = (s) => { Oficina(s, '#70507a'); Mesa(s, -0.6); const a = Sabio(s, '#28486b', '#cfcabd'), b = Sabio(s, '#4a2f2a'), p = Periodista(s), cj = G(s, 0, 0, 0.25); pieza(caja(1.7, 0.1, 1.0), '#8a5a33', 0, 1.4, 0, cj); [[0, 0.5, 1.7, 0.08], [0, -0.5, 1.7, 0.08], [-0.85, 0, 0.08, 1.0], [0.85, 0, 0.08, 1.0]].forEach(([x, z, w, d]) => pieza(caja(w, 0.55, d), '#a86f3e', x, 1.65, z, cj)); const mo = G(s); const al = [-1, 1].map((q) => { const w = pieza(bola(0.12, 1), '#efe6f5', q * 0.12, 0, 0, mo); w.scale.set(1.1, 0.2, 0.8); return w; }); pieza(bola(0.05, 1), '#5a4a3a', 0, 0, 0, mo).scale.z = 2; const ca = Cartel(s, ['ORIGINALES'], 1.6, 0.36, '#f6efe0', '#1b1410', false); return (t, c) => { const v = t > 3.3, u = t - 3.3; cj.visible = ca.visible = mo.visible = v; ca.position.set(0, 1.66, 0.8);
  pon(a, v ? -1.35 : -1.0, v ? -0.9 : 1.25, v ? 0.4 : Math.PI - 0.55); pon(b, v ? 1.35 : 1.05, v ? -0.9 : 1.25, v ? -0.4 : -Math.PI + 0.55); pon(p, 0, -1.75, 0, v ? 0 : 0.25);
  if (!v) { [a, b].forEach((m, i) => { m.g.rotation.y = i ? -0.95 - 1.2 : 0.95 + 1.2; m.gesto({ceja: 0.9, ojos: 1.1, boca: Math.floor(t * 2) % 2 === i ? habla(t + i) : 0.05}, t + i); m.cab.rotation.set(0, i ? 0.75 : -0.75, Math.sin(t * 6 + i) * 0.06); brazos(m, 0, -0.2, 0, 0.2); alcanza(m, i ? m.bd : m.bi, i ? 0.35 : -0.35, 1.9 + Math.abs(Math.sin(t * 9 + i)) * 0.4, -0.1); }); p.gesto({ceja: -0.9, ojos: 1.3 + Math.sin(t * 20) * 0.05, boca: 0.04, risa: t > 1.8 ? 0.9 : 0}, t); p.cab.rotation.set(0, Math.sin(t * 5) * 0.45, 0); brazos(p, 0, -0.9 - Math.sin(t * 3) * 0.2, 0, 0.9 + Math.sin(t * 3) * 0.2, -1.2, -1.2); }
  else { [a, b].forEach((m, i) => { m.gesto({ceja: -1.2, ojos: 1.5, boca: 0.6}, 0.5); m.cab.rotation.set(0.35, i ? -0.2 : 0.2, 0); brazos(m, 0, -0.3, 0, 0.3); }); p.gesto({risa: 1, ceja: -0.8, ojos: 1.2}, t); brazos(p, 0, -1.3, 0, 1.3, -0.9, -0.9); p.cab.rotation.set(0, 0, 0.18); }
  mo.position.set(Math.sin(u * 5) * 0.35, 1.9 + u * 1.1, 0.35 + Math.cos(u * 5) * 0.15); al.forEach((w, i) => { w.rotation.z = (i ? 1 : -1) * Math.sin(t * 30) * 0.9; });
  if (v) mira(c, 0, 3.7, 6.4 - u * 0.4, 0, 2.15); else mira(c, 0, 2.9, 7.9 - t * 0.35, 0, 2.35); }; };
// 7: se lo inventó, y lanza la portada a la cámara (enlaza con el principio)
const s7: Montar = (s) => { Oficina(s, '#3f6f6a'); Mesa(s, 0.75); const m = Periodista(s), p = Plumas(s), po = Portada(s), d = [0, 1, 2, 3, 4, 5].map((i) => Diario(s, i + 1, 0.36)); const fin = T[7][1] - T[7][0] + 0.1; return (t, c) => { const l = paso(t, fin - 0.45, 0.4);
  const g = t > 0.85; pon(m, 0, -0.35, 0, 0.35); m.gesto(g ? {ceja: -0.8, ojos: 1.2, risa: 1} : {ceja: 0.6, risa: 0.8, ojos: 0.95}, t + 0.3); m.cab.rotation.set(g ? 0 : 0.12, g ? 0 : 0.1, g ? 0.2 : Math.sin(t * 8) * 0.05); if (g) brazos(m, 0, -1.25, 0, 1.25, -1.0, -1.0); else { brazos(m, -0.5, -0.1, 0, 0, -0.9, 0); alcanza(m, m.bd, 0.3 + Math.sin(t * 18) * 0.12, 1.55, 0.75, p); } p.visible = !g; if (g) m.g.position.y = 0.35 + Math.abs(Math.sin((t - 0.85) * 6)) * 0.08;
  d.forEach((q, i) => { const k = paso(t, 0.05 + i * 0.12, 0.25); q.visible = t > 0.05 + i * 0.12; q.position.set((i < 3 ? -1 : 1) * 0.93, 2.35 + (i % 3) * 0.52, 0.1 + (1 - k) * 2); q.rotation.z = Math.sin(i * 3) * 0.12; });
  po.g.visible = l > 0; po.g.position.set(0, 1.9 + l * 0.6, 0.9 + l * 2.2); po.g.scale.setScalar(0.15 + l * 0.85); po.g.rotation.z = (1 - l) * 3; if (l > 0) brazos(m, -1.6, 0, -1.6, 0); mira(c, 0, 2.5 + 0.3 * (1 - l), 7.2 + l * 0.8 - Math.max(0, t - 0.85) * 0.4 * (1 - l), 0, 2.5 + 0.1 * (1 - l)); }; };

const E: Montar[] = [s0, s1, s2, s3, s4, s5, s6, s7];
const T = tiempos as number[][], FPS = 30, N = E.length;
const ROT: Record<number, [string, string, number]> = {0: ['NUEVA YORK, 1835', '#b3201d', 1.25], 4: ['MIENTRAS, EN ÁFRICA...', '#24507a', 2.35], 6: ['SE CUENTA QUE...', '#1f6b5a', 0], 7: ['RICHARD ADAMS LOCKE', '#6b2d8c', 0.2]};
const Subs: React.FC<{i: number}> = ({i}) => {
  const l = guion.lineas[i], t = useCurrentFrame() / FPS, w = l.texto.split(' '), dur = T[i][1] - T[i][0] - 0.2;
  const hab = (x: string) => x.length + 1 + (/[.?!:]$/.test(x) ? 6 : /,$/.test(x) ? 3 : 0);
  const tot = w.reduce((a, x) => a + hab(x), 0); let c = 0;
  const ws = w.map((x) => { const s = (c / tot) * dur; c += hab(x); return {x, s}; });
  const gr: {x: string; s: number}[][] = [[]];
  ws.forEach((q, k) => { const g = gr[gr.length - 1]; g.push(q); const largo = g.map((z) => z.x).join(' ').length, sig = ws[k + 1]?.x.length ?? 0; if (k < ws.length - 2 && (g.length >= 4 || largo + sig > 19 || (/[.?!,]$/.test(q.x) && g.length > 1))) gr.push([]); });
  const g = [...gr].reverse().find((z) => z[0].s <= t) ?? gr[0], act = [...g].reverse().find((z) => z.s <= t) ?? g[0], n = l.quien === 'narrador';
  return <div style={{position: 'absolute', left: 60, right: 60, top: 1370, textAlign: 'center', fontFamily: 'Bangers', fontSize: 96, lineHeight: 1.2, letterSpacing: 2, textTransform: 'uppercase', color: '#fff'}}>
    {g.map((z, k) => <span key={k} style={{display: 'inline-block', margin: '0 4px', padding: '0 14px', borderRadius: 14, background: z === act ? (n ? '#ffd21f' : '#8fe0ff') : 'transparent', color: z === act ? '#1b1410' : '#fff', WebkitTextStroke: z === act ? '0' : '16px #1b1410', paintOrder: 'stroke fill'}}>{z.x}</span>)}
  </div>;
};
const Rotulo: React.FC<{i: number}> = ({i}) => {
  const r = ROT[i], f = useCurrentFrame(), k = spring({frame: f - (r?.[2] ?? 0) * FPS, fps: FPS, config: {damping: 11, stiffness: 190}});
  return r && f >= r[2] * FPS && !(i === 7 && f > TOTAL - Math.round(T[7][0] * FPS) - 14) ? <div style={{position: 'absolute', top: 245, left: 0, right: 0, textAlign: 'center', transform: `scale(${k}) rotate(-3deg)`}}><span style={{background: r[1], color: '#fff', fontFamily: 'Anton', fontSize: 74, padding: '10px 38px', borderRadius: 18, boxShadow: '0 10px 24px #0006'}}>{r[0]}</span></div> : null;
};
const TOTAL = Math.ceil((T[N - 1][1] + 0.1) * FPS);
const Short: React.FC = () => <AbsoluteFill><Audio src={staticFile('voz.wav')} /><Audio src={staticFile('fondo.wav')} volume={0.35} />{E.map((m, i) => {
  const a = Math.round(T[i][0] * FPS), b = i < N - 1 ? Math.round(T[i + 1][0] * FPS) : TOTAL;
  return <Sequence key={i} from={a} durationInFrames={b - a}><Escena3D montar={m} /><Rotulo i={i} /><Subs i={i} /></Sequence>;
})}</AbsoluteFill>;
registerRoot(() => <Composition id="Short" component={Short} width={1080} height={1920} fps={30} durationInFrames={TOTAL} />);
