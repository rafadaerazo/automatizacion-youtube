import React from 'react';
import {AbsoluteFill, Audio, Composition, Sequence, registerRoot, spring, staticFile, useCurrentFrame} from 'remotion';
import '@fontsource/bangers';
import '@fontsource/anton';
import tiempos from './tiempos.json';
import guion from '../guion.json';
import * as THREE from 'three';
import {Billete, Cartel, Eiffel, Escena3D, Farola, Maleta, Montar, Paris, Trajeado, alcanza, andar, bola, caja, cil, habla, luces, mira, paso, pieza} from '../../../lib/m3d';

type M = ReturnType<typeof Trajeado>;
const pon = (m: M, x: number, z: number, ry = 0, y = 0) => { m.g.position.set(x, y, z); m.g.rotation.y = ry; return m; };
const brazos = (m: M, ix: number, iz: number, dx: number, dz: number, ib = 0, db = 0) => { m.bi.a.rotation.set(ix, 0, iz); m.bd.a.rotation.set(dx, 0, dz); m.bi.b.rotation.set(ib, 0, 0); m.bd.b.rotation.set(db, 0, 0); };
const Lustig = (s: THREE.Object3D, z = {}) => Trajeado(s, {traje: '#3a3f55', corbata: '#c9302a', bigote: true, color: '#4a3a30', ...z});
const Poisson = (s: THREE.Object3D, z = {}) => Trajeado(s, {traje: '#7a5a34', corbata: '#2f6b45', pelo: '#a8692f', sombrero: 'bombin', color: '#4d3a22', gordo: 1.22, ...z});
const PICARO = {ceja: 0.55, risa: 1, ojos: 1};
const billetes = (s: THREE.Object3D, n = 14) => { const b = [...Array(n)].map(() => Billete(s)); return (t: number, y0 = 6, v = 1) => b.forEach((g, i) => { const k = (t * 0.35 * v + i / n) % 1; g.position.set(Math.sin(i * 2.7) * 2 + Math.sin(t * 2 + i) * 0.3, y0 - k * (y0 + 0.5), Math.cos(i * 1.9) * 1.6 - 0.8); g.rotation.set(t * 2 + i, i, Math.sin(t * 3 + i)); }); };
const interroga = (p: THREE.Object3D, c = '#ffd21f') => { const g = new THREE.Group(); p.add(g); const a = pieza(new THREE.TorusGeometry(0.3, 0.09, 6, 14, Math.PI * 1.35), c, 0, 0.3, 0, g); a.rotation.z = -0.65; pieza(cil(0.09, 0.09, 0.34, 7), c, 0, -0.16, 0, g); pieza(bola(0.11, 1), c, 0, -0.5, 0, g); return g; };

/** El plano que abre y cierra el vídeo: la torre con su lazo y el vendedor. */
const venta = (s: THREE.Scene) => {
  Paris(s, {cielo: '#ff9d6b', suelo: '#c4a98c', sol: '#ffd0a0', ancho: 6.4}); const e = Eiffel(s, 10.5); e.position.set(0.35, 0, -6.5); const l = new THREE.Group(); l.position.set(0.35, 4.35, -5.45); s.add(l);
  [-1, 1].forEach((q) => { const a = pieza(bola(0.5, 1), '#e01f2d', q * 0.55, 0.08, 0, l); a.scale.set(1.15, 0.68, 0.5); a.rotation.z = q * 0.3; const b = pieza(caja(0.26, 1.15, 0.08), '#c4161f', q * 0.36, -0.65, 0, l); b.rotation.z = q * 0.38; }); pieza(bola(0.23, 1), '#ff4550', 0, 0, 0.2, l);
  const c = Cartel(s, ['SE', 'VENDE'], 1.15, 1.0, '#fff6dc', '#b3201d', false), m = Lustig(s); return {e, l, c, m};
};
const posa = (o: ReturnType<typeof venta>, t: number) => { pon(o.m, -0.55, 0.8, 0.12); brazos(o.m, 0, -0.35, 0, 0, -0.2, 0); alcanza(o.m, o.m.bd, 0.6, 1.95, 1.35); o.c.position.set(0.78, 2.3 + Math.sin(t * 4) * 0.03, 1.4); o.c.rotation.z = Math.sin(t * 4) * 0.07; o.m.cab.rotation.set(0, 0.12, Math.sin(t * 4) * 0.06); o.m.gesto(PICARO, t + 0.6); };
const plano = (c: THREE.PerspectiveCamera, k = 0) => mira(c, 0.05, 2.0, 8.6 - k, 0.05, 2.75);

// 0: se vende torre, poco uso
const gancho: Montar = (s) => { const o = venta(s), b = billetes(s, 10); return (t, c) => { posa(o, t); b(t + 0.4, 7, 0.8); if (t < 1.25) plano(c, t * 0.4); else { o.c.visible = false; brazos(o.m, 0, -0.5, 0, 0.5, -0.9, -0.9); o.m.cab.rotation.y = Math.sin((t - 1.25) * 7) * 0.45; o.m.gesto({ceja: -0.4, ojos: 1.3, boca: 0.08}, t); mira(c, -0.35, 2.3, 5.1 - (t - 1.25) * 0.3, -0.25, 2.3, 0.8); } }; };
// 1: se disfraza de alto cargo
const disfraz: Montar = (s) => {
  s.background = new THREE.Color('#2f5d8c'); luces(s, '#fff0d8'); const su = pieza(new THREE.PlaneGeometry(40, 40), '#8a5a3a', 0, 0, 0, s); su.rotation.x = -Math.PI / 2; pieza(caja(16, 10, 0.2), '#3a6ea0', 0, 5, -2.6, s); for (let i = 0; i < 7; i++) pieza(caja(0.1, 10, 0.06), '#e8c24a', -4.5 + i * 1.5, 5, -2.45, s); [-1.75, 1.75].forEach((x) => { ['#24418e', '#f7f4ec', '#d02a34'].forEach((c, i) => pieza(caja(0.24, 2.3, 0.08), c, x + (i - 1) * 0.24, 2.7, -2.2, s)); pieza(cil(0.05, 0.05, 4.4, 6), '#e8c24a', x - 0.42, 2.2, -2.2, s); });
  pieza(caja(3.6, 0.16, 1.1), '#7a4a2a', 0, 1.02, 1.25, s); pieza(caja(3.6, 1.0, 0.1), '#613a20', 0, 0.5, 1.75, s); const m = Lustig(s), ba = ['#24418e', '#f7f4ec', '#d02a34'].map((c, i) => { const b = pieza(caja(0.075, 1.05, 0.05), c, -0.09 + i * 0.075, 0.42, 0.42, m.cad); b.rotation.z = 0.72; return b; }), me = [0, 1, 2].map((i) => { const x = pieza(cil(0.075, 0.075, 0.04, 10), '#ffd21f', 0.17 + (i % 2) * 0.13, 0.42 - i * 0.12, 0.43, m.cad); x.rotation.x = Math.PI / 2; return x; });
  const d = Cartel(s, [''], 1.5, 0.95, '#fff6dc', '#24507a', false), se = new THREE.Group(); s.add(se); pieza(cil(0.2, 0.26, 0.16, 10), '#5a3018', 0, 0, 0, se); pieza(cil(0.07, 0.07, 0.32, 8), '#5a3018', 0, 0.22, 0, se); pieza(bola(0.12, 1), '#8a4f2a', 0, 0.44, 0, se); const ro = pieza(cil(0.2, 0.2, 0.02, 14), '#d02a34', 0, 0, 0, s); const po = [...Array(12)].map(() => pieza(bola(0.16, 1), '#ffffff', 0, 0, 0, s));
  return (t, c) => {
    const w = t > 0.75, k = paso(t, 0.7, 0.4); pon(m, 0, 0); m.hats.fedora.visible = !w; m.hats.chistera.visible = w; [...ba, ...me].forEach((x) => { x.visible = w; }); po.forEach((x, i) => { x.visible = t > 0.65 && t < 1.15; const a = i * 0.52; x.position.set(Math.cos(a) * (0.4 + k * 1.2), 2.1 + Math.sin(a) * (0.4 + k * 1.2), 0.6); x.scale.setScalar(1.6 * (1 - k) + 0.01); });
    d.position.set(-0.05, 1.12, 1.5); d.rotation.set(-1.0, 0, 0.05); const q = t < 1.5 ? 1 - paso(t, 1.25, 0.25) : paso(t, 1.75, 0.3) * 0.6; se.position.set(-0.05, 1.35 + q * 0.45, 1.62); se.rotation.x = 0.5; se.visible = t > 1.1; ro.visible = t > 1.5; ro.position.set(-0.05, 1.22, 1.68); ro.rotation.x = 0.55;
    m.gesto(w ? {ceja: 0.9, ojos: 0.9, boca: 0.05} : PICARO, t + 0.5); m.cab.rotation.set(w ? -0.1 : 0, 0, w ? 0 : 0.1); if (!w) brazos(m, 0, -2.2, 0, 2.2, 0, 0); else { brazos(m, -0.6, -0.1, -0.7, 0, -0.7, -0.5); if (t > 1.1) alcanza(m, m.bd, -0.02, 1.8 + q * 0.45, 1.6); } if (!w) { m.bi.b.rotation.z = 1.3; m.bd.b.rotation.z = -1.3; }
    if (t < 1.2) mira(c, 0, 2.5, 7.6 - t * 0.4, 0, 2.3); else mira(c, 0, 2.75, 6.6 - (t - 1.2) * 0.2, 0, 2.0);
  };
};
/** Salón de hotel de lujo con mesa larga. */
const salon = (s: THREE.Scene) => {
  s.background = new THREE.Color('#174a40'); luces(s, '#ffe0a8'); const su = pieza(new THREE.PlaneGeometry(40, 40), '#8e2430', 0, 0, 0, s); su.rotation.x = -Math.PI / 2; pieza(caja(16, 11, 0.2), '#1f6b5a', 0, 5.5, -3.4, s); [-2.5, 0, 2.5].forEach((x) => { [[0, 1.5, 1.9, 0.09], [0, -1.5, 1.9, 0.09]].forEach(([a, b, w, h]) => pieza(caja(w, h, 0.08), '#e8c24a', x + a, 3.4 + b, -3.25, s)); [-0.95, 0.95].forEach((a) => pieza(caja(0.09, 3.1, 0.08), '#e8c24a', x + a, 3.4, -3.25, s)); });
  const l = new THREE.Group(); l.position.set(0, 4.7, -1.4); s.add(l); pieza(cil(0.04, 0.04, 3, 6), '#e8c24a', 0, 1.6, 0, l); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, v = pieza(bola(0.12, 1), '#fff3c4', Math.cos(a) * 0.9, 0.18, Math.sin(a) * 0.5, l); (v.material as THREE.MeshStandardMaterial).emissive.set('#ffd98a'); pieza(cil(0.05, 0.02, 0.22, 6), '#e8c24a', Math.cos(a) * 0.9, 0, Math.sin(a) * 0.5, l); } pieza(new THREE.TorusGeometry(0.9, 0.045, 6, 18), '#e8c24a', 0, -0.05, 0, l).rotation.x = Math.PI / 2; pieza(new THREE.OctahedronGeometry(0.22), '#cfeaf0', 0, -0.4, 0, l);
  pieza(caja(4.4, 0.14, 1.5), '#f3e6cf', 0, 1.15, 1.0, s); pieza(caja(4.4, 0.7, 0.05), '#f3e6cf', 0, 0.83, 1.76, s); [-1.35, -0.45, 0.45, 1.35].forEach((x) => { pieza(cil(0.09, 0.03, 0.2, 8), '#cfeaf0', x, 1.4, 1.3, s); pieza(cil(0.02, 0.02, 0.14, 6), '#cfeaf0', x, 1.28, 1.3, s); });
  const L = Lustig(s, {sombrero: 'chistera'}), v = [Poisson(s), Trajeado(s, {traje: '#5a3f6e', sombrero: 'bombin', color: '#2f2a3a', barba: '#7a4a26', pelo: '#7a4a26'}), Trajeado(s, {traje: '#3f6a4a', sombrero: 'fedora', color: '#6d5a3a', bigote: true, pelo: '#8c8780'}), Trajeado(s, {traje: '#8a3b2a', sombrero: 'bombin', color: '#3a2a1c', piel: '#d59c74', gordo: 1.15})]; return {L, v, l};
};
const X4 = [-0.95, 0.95, -2.0, 2.0], Z4 = [0.1, 0.1, -0.5, -0.5];
// 2: la reunión
const reunion: Montar = (s) => { const {L, v, l} = salon(s); return (t, c) => { const w = t > 2.45; pon(L, 0, -0.55, 0, w ? 0.6 : 0.2); L.gesto(w ? {ceja: 0.3, ojos: 1.15, boca: habla(t) * 0.6} : {ceja: 0.4, risa: 1}, t); L.cab.rotation.set(w ? 0.1 : 0, Math.sin(t * 4) * (w ? 0.45 : 0.15), 0); brazos(L, -0.5, -0.1, w ? -1.9 : -0.4, w ? -0.35 : 0.1, -1.1, w ? -1.4 : -0.5); v.forEach((m, i) => { const e = i % 2 ? 1 : -1; pon(m, X4[i] * (w && i < 2 ? 1.12 : 1), Z4[i], -e * 0.45, w ? -0.4 : -0.28); m.gesto({ceja: w ? -0.8 : 0.1, ojos: w ? 1.35 : 1.05, boca: w ? 0.12 : habla(t + i) * 0.5}, t + i); m.cad.rotation.z = (w ? paso(t, 2.45, 0.4) * 0.08 : Math.sin(t * 3 + i) * 0.03) * e; m.cab.rotation.set(0, (w ? -e * 0.25 : Math.sin(t * 3.3 + i) * 0.3), 0); brazos(m, -0.9, 0.1, -0.9, -0.1, -0.9, -0.9); }); l.rotation.y = Math.sin(t) * 0.1; if (!w) mira(c, Math.sin(t * 0.8) * 0.3, 2.9, 9.6 - t * 0.45, 0, 2.3); else mira(c, 0, 2.45, 6.6 - (t - 2.45) * 0.4, 0, 2.3); }; };
// 3: la bomba
const bomba: Montar = (s) => { const {L, v} = salon(s); return (t, c) => { const w = t > 1.05; pon(L, 0, -0.55, 0, 0.12 + Math.abs(Math.sin(t * 9)) * 0.08); L.gesto({ceja: -0.8, ojos: 1.4, boca: 0.45 + habla(t) * 0.55, risa: 0.7}, t + 0.3); brazos(L, 0, -2.35 + Math.sin(t * 13) * 0.2, 0, 2.35 - Math.sin(t * 13) * 0.2); v.forEach((m, i) => { const e = i % 2 ? 1 : -1, k = w ? Math.abs(Math.sin((t - 1.05) * 8 + i)) * Math.exp(-(t - 1.05) * 1.2) : 0; pon(m, X4[i], Z4[i], w ? e * 0.05 : -e * 0.5, -0.28 + k * 0.16); m.gesto({ceja: -1.1, ojos: 1.6, boca: w ? 1 : 0.4}, t + i + 0.5); Object.values(m.hats).forEach((h) => { h.position.y = 0.8 + k * 0.75; h.rotation.z = k * 0.4 * e; }); brazos(m, 0, w ? -2.2 : -0.3, 0, w ? 2.2 : 0.3, 0, 0); if (w) { m.bi.b.rotation.z = 1.5; m.bd.b.rotation.z = -1.5; } }); if (!w) mira(c, 0, 2.5, 5.6 - paso(t, 0, 0.25) * 0.5, 0, 2.45); else mira(c, 0, 2.5, 8.2 - (t - 1.05) * 0.4, 0, 2.1); }; };
// 4: carísima; y uno empieza a dudar
const dudas: Montar = (s) => {
  Paris(s, {cielo: '#9fd6e8', suelo: '#cdbd9f', sol: '#fff2d8', ancho: 6.8}); const e = Eiffel(s, 8.6, '#9a7350'); e.position.set(0, 0, -3.8); const b = billetes(s, 16), pa = [[-0.75, 2.6, -2.6, 0.5], [0.62, 1.5, -2.35, -0.4], [0.12, 4.6, -3.2, 0.2]].map(([x, y, z, r]) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.z = r; s.add(g); pieza(caja(0.85, 0.26, 0.06), '#f2c49a', 0, 0, 0, g); pieza(caja(0.28, 0.2, 0.07), '#e0a878', 0, 0, 0.01, g); return g; });
  const fa = Cartel(s, ['FACTURA', '¡¡$$$$!!'], 1.5, 1.7, '#ffffff', '#b3201d', false), h = Trajeado(s, {traje: '#54606e', sombrero: 'chistera', bigote: true, pelo: '#8c8780'}), p = Poisson(s), q = [interroga(s), interroga(s, '#ff8a3c')];
  return (t, c) => {
    const w = t > 2.3, u = t - 2.3; h.g.visible = fa.visible = !w; pa.forEach((x) => { x.visible = !w; }); p.g.visible = w; b(w ? -1 : t, 6.5, 1.3); e.rotation.z = w ? 0 : Math.sin(t * 5) * 0.025; pon(h, -0.85, 0.7, 0.3); h.gesto({ceja: -1.1, ojos: 1.6, boca: 0.8}, t); brazos(h, 0, -2.3, -1.2, 0.2, 0, -0.4); h.bi.b.rotation.z = 1.5; alcanza(h, h.bd, 0.1, 2.0, 1.1); fa.position.set(0.68, 2.45, 1.05); fa.rotation.z = Math.sin(t * 9) * 0.04;
    pon(p, 0, 0.8, 0.08); p.gesto({ceja: 0.7, ojos: 0.8 + Math.sin(u * 5) * 0.12, boca: 0.05}, t + 1); p.cab.rotation.set(0.04, Math.sin(u * 3.4) * 0.35, -0.16); brazos(p, -0.7, 0.35, -1.35, -0.5, -1.2, -1.75); q.forEach((g, i) => { const k = paso(t, 2.45 + i * 0.22, 0.25); g.visible = w && k > 0; g.position.set([-1.0, 1.02, 0.1][i], [3.1, 3.25, 3.75][i] + Math.sin(t * 3 + i) * 0.06, 0.6); g.scale.setScalar(k * [0.85, 0.95, 0.75][i] || 0.001); g.rotation.y = Math.sin(t * 2.6 + i) * 0.5; });
    if (!w) mira(c, 0, 2.4, 9.8 - t * 0.35, 0, 2.95); else mira(c, 0, 2.5, 7 - u * 0.3, 0, 2.5);
  };
};
// 5: la mano por debajo
const noche = (s: THREE.Scene) => { Paris(s, {cielo: '#2a2350', suelo: '#5d5578', sol: '#a9a4ff', luz: 0.85, ancho: 4.6, ventana: '#ffce6b'}); Farola(s, 0, -1.3, 30); };
const soborno: Montar = (s) => {
  noche(s); const l = Lustig(s), p = Poisson(s), m = pieza(cil(0.13, 0.13, 0.035, 14), '#ffd21f', 0, 0, 0, s); (m.material as THREE.MeshStandardMaterial).emissive.set('#c98a10');
  return (t, c) => { pon(l, -0.72, 0.4, 0.55); pon(p, 0.78, 0.4, -0.5); const mi = t < 1.55; l.gesto(mi ? {ceja: 0.4, ojos: 1.2, boca: 0.05} : PICARO, t + 0.7); l.cab.rotation.set(0, mi ? Math.sin(t * 6.5) * 0.7 : 0.2, 0); brazos(l, 0, -0.15, 0, 0.1, -0.3, 0); if (!mi) { const f = Math.sin(t * 16) * 0.05; alcanza(l, l.bd, 0.1, 1.5 + f, 1.2); } p.gesto(mi ? {ceja: 0.5, ojos: 0.9, boca: 0.05} : {ceja: -1, ojos: 1.5, boca: 0.3}, t); p.cab.rotation.set(!mi ? 0.2 : 0, -0.1, 0); brazos(p, -0.2, -0.1, -0.2, 0.1, -0.3, -0.3); const k = (t - 2.35) / 0.7; m.visible = k > 0; m.position.set(0.08, 1.68 + Math.max(0, Math.sin(Math.min(1, k) * Math.PI)) * 1.3, 1.25); m.rotation.set(Math.PI / 2 + t * 18, 0, 0); if (mi) mira(c, 0, 2.4, 7.8 - t * 0.3, 0, 2.15); else mira(c, 0, 2.3, 6.4 - (t - 1.55) * 0.25, 0.02, 2.05); };
};
// 6: conclusión lógica
const pica: Montar = (s) => {
  noche(s); const l = Lustig(s), p = Poisson(s), b = new THREE.Group(), ma = Maleta(s); s.add(b); const v = pieza(bola(0.3), '#fff2a0', 0, 0.1, 0, b); (v.material as THREE.MeshStandardMaterial).emissive.set('#ffd23c'); (v.material as THREE.MeshStandardMaterial).emissiveIntensity = 1.3; pieza(cil(0.14, 0.12, 0.2, 8), '#8f9aa3', 0, -0.26, 0, b); const ra = [...Array(7)].map((_, i) => { const a = -0.4 + i * 0.66, r = pieza(caja(0.05, 0.24, 0.05), '#ffd23c', Math.cos(a) * 0.55, 0.1 + Math.sin(a) * 0.55, 0, b); r.rotation.z = a - Math.PI / 2; return r; });
  return (t, c) => { const w = t > 1.45, k = paso(t, 1.45, 0.2); b.visible = w; b.position.set(0.35, 3.55, 0.6); b.scale.setScalar(k * 1.05 || 0.001); ra.forEach((r) => { r.visible = Math.sin(t * 14) > -0.4; }); l.g.visible = t > 2.15; pon(l, -0.95, 0.1, 0.5); l.gesto(PICARO, t); l.cab.rotation.z = Math.sin(t * 7) * 0.08; brazos(l, 0, -0.2, 0, 0.2);
    pon(p, 0.35, 0.6, -0.1, w ? Math.abs(Math.sin(t * 9)) * 0.1 : 0); p.gesto(w ? {ceja: -1, ojos: 1.35, boca: 0.35 + habla(t) * 0.6, risa: 1} : {ceja: 0.7, ojos: 0.85, boca: 0.05}, t + 1); p.cab.rotation.set(0, w ? 0 : Math.sin(t * 3) * 0.3, w ? Math.sin(t * 8) * 0.08 : -0.16); if (!w) brazos(p, -0.7, 0.35, -1.35, -0.5, -1.2, -1.75); else brazos(p, 0, -0.3, 0, 2.7, 0, 0); ma.visible = false; if (t < 2.15) mira(c, 0.35, 2.5, 6.2 - t * 0.25, 0.35, 2.55); else mira(c, 0, 2.5, 7.4 - (t - 2.15) * 0.3, -0.1, 2.4); };
};
// 7: paga, tren y vergüenza
const huida: Montar = (s) => {
  const A = new THREE.Group(), B = new THREE.Group(); s.add(A, B); Paris(s, {cielo: '#f5cf8a', suelo: '#b8a184', sol: '#fff0cc', ancho: 7.2}); const l = Lustig(A), p = Poisson(A), ma = Maleta(A), b = billetes(A, 12);
  const T = new THREE.Group(); B.add(T); [0, 1].forEach((i) => { const x = i * 7.4; pieza(caja(7, 2.1, 1.6), '#2f6b5a', x, 2.0, 0, T); pieza(caja(7.1, 0.25, 1.7), '#e8c24a', x, 1.15, 0, T); pieza(caja(7.2, 0.3, 1.8), '#22352f', x, 3.15, 0, T); for (let k = 0; k < 4; k++) pieza(caja(1.05, 1.0, 0.05), i || k !== 2 ? '#bfe3ea' : '#fff3c4', x - 2.55 + k * 1.7, 2.3, 0.81, T); [-2.4, -1.5, 1.5, 2.4].forEach((k) => { const r = pieza(cil(0.42, 0.42, 0.2, 12), '#25211d', x + k, 0.45, 0.7, T); r.rotation.x = Math.PI / 2; pieza(cil(0.12, 0.12, 0.24, 8), '#c9302a', x + k, 0.45, 0.72, T).rotation.x = Math.PI / 2; }); }); [0.3, 1.1].forEach((z) => pieza(caja(60, 0.08, 0.1), '#6b6b70', 0, 0.04, z - 0.3, B)); const l2 = Lustig(T), m2 = Maleta(T); l2.g.children.forEach((x) => { x.visible = x === l2.cad; }); l2.cad.children.forEach((x) => { x.visible = [l2.cab, l2.bi.a, l2.bd.a].includes(x as THREE.Group); }); l2.g.scale.setScalar(0.8); m2.scale.setScalar(0.8); const hu = [...Array(9)].map(() => pieza(bola(0.3, 1), '#ffffff', 0, 0, 0, B));
  const p2 = Poisson(s, {piel: '#f08a72'}), ve = [Trajeado(s, {traje: '#5a3f6e', sombrero: 'fedora'}), Trajeado(s, {traje: '#3f6a4a', sombrero: 'chistera', bigote: true})], ei = Eiffel(s, 8.6); ei.position.set(0, 0, -5.5); const cr = [0.7, -0.7].map((r) => { const x = pieza(caja(0.34, 0.075, 0.04), '#ffffff', 0, 0.19, 0.6, p2.cab); x.rotation.z = r; return x; });
  return (t, c) => {
    const a = t < 0.9, d = t >= 0.9 && t < 2.27, f = t >= 2.27; A.visible = a; B.visible = d; p2.g.visible = f; ei.visible = !d; ve.forEach((x) => { x.g.visible = f; });
    if (a) { pon(l, -0.85, 0.6, 0.6); pon(p, 0.9, 0.6, -0.6); b(t + 0.5, 6, 1.4); const k = paso(t, 0.25, 0.4); ma.position.set(0.3 - k * 0.55, 1.45, 1.15); alcanza(p, p.bi, ma.position.x + 0.1, 1.75, 1.15); alcanza(l, l.bd, ma.position.x - 0.1, 1.75, 1.15); l.gesto({ceja: -0.5, risa: 1, ojos: 1.35}, t); p.gesto({risa: 1, ceja: -0.6, ojos: 1.1}, t); mira(c, 0, 2.3, 7.4 - t * 0.4, 0, 2.05); return; }
    if (d) { const u = t - 0.9; T.position.set(-0.85 + u * u * 0.7 + u * 0.6, 0, -0.6); l2.g.position.set(0.85, 0.6, 0.92); l2.g.rotation.y = 0; l2.gesto({risa: 1, ceja: 0.4, ojos: 1.1}, t); alcanza(l2, l2.bd, T.position.x + 1.75, 2.75 + Math.sin(t * 14) * 0.35, 1.2); alcanza(l2, l2.bi, T.position.x + 0.35, 1.7, 1.3); m2.position.set(0.32, 1.5, 1.05); hu.forEach((x, i) => { const k = (t * 1.3 + i / 9) % 1; x.position.set(-2.4 + k * 2 + i * 0.35, 3.6 + k * 2.2, -0.8); x.scale.setScalar(0.5 + k * 1.3); }); mira(c, 0.1 + u * 0.7, 2.6, 8.2, 0.1 + u * 0.9, 2.5); return; }
    const u = t - 2.27, y = t > 3.2; pon(p2, 0, 0.8, 0); p2.gesto({ceja: -1.2, ojos: 1.35, boca: 0.05}, t + 0.2); cr.forEach((x) => { x.visible = y; }); p2.cab.rotation.set(0.2, Math.sin(u * 5) * 0.35, 0); brazos(p2, -0.5, 0.25, -0.5, -0.25, -1.3, -1.3); ve.forEach((x, i) => { pon(x, i ? 1.75 : -1.75, -1.3, i ? -0.8 : 0.8); x.gesto({ceja: -0.7, ojos: 1.3, boca: habla(t + i) * 0.6}, t + i); brazos(x, -0.2, -0.1, -0.2, 0.1, -0.4, -0.4); }); mira(c, 0, 2.35, 6.8 - u * 0.5, 0, 2.2);
  };
};
// 8: y vuelta a empezar: acaba en el mismo plano del principio
const vuelve: Montar = (s) => {
  const o = venta(s), ar = new THREE.Group(); s.add(ar); [[0, 0.75, 0.9], [-0.65, 0.5, 0.65], [0.65, 0.5, 0.65]].forEach(([x, y, r]) => pieza(bola(r, 1), '#4f8a4a', x, y, 0, ar)); const ba = pieza(new THREE.ConeGeometry(0.34, 0.75, 8), '#e8e4da', 0, -0.1, 0.36, o.m.cab); ba.rotation.x = Math.PI - 0.1; ba.scale.z = 0.6;
  return (t, c) => {
    const w = t > 2.3, u = t - 2.3; o.c.visible = o.l.visible = w; ar.visible = !w; ba.visible = !w; ar.position.set(0, 0, 1.5);
    if (!w) { const e = t < 1.5 ? paso(t, 0.35, 0.35) : 1; pon(o.m, 0, 0.6, 0, -1.75 + e * 1.0 + (t > 1.5 ? paso(t, 1.5, 0.3) * 0.6 : 0)); o.m.gesto({ceja: 0.5, ojos: 1.25, boca: 0.04}, t + 0.5); o.m.cab.rotation.set(0, t < 1.6 ? Math.sin((t - 0.6) * 6) * 0.65 : 0, 0); brazos(o.m, 0, -0.2, 0, 0.2); mira(c, 0, 2.0, 6.8 - t * 0.35, 0, 1.75, 0.8); return; }
    posa(o, u - 1.25); const k = paso(t, 2.3, 0.3); o.l.scale.setScalar(k || 0.001); o.c.scale.setScalar(k || 0.001); plano(c, 0);
  };
};
const E: Montar[] = [gancho, disfraz, reunion, bomba, dudas, soborno, pica, huida, vuelve];
const T = tiempos as number[][], FPS = 30, N = E.length;
const Subs: React.FC<{i: number}> = ({i}) => {
  const l = guion.lineas[i], t = useCurrentFrame() / FPS, w = l.texto.split(' '), dur = T[i][1] - T[i][0] - l.pausa - 0.1;
  const hab = (x: string) => x.length + 1 + (/[.?!:]$/.test(x) ? 6 : /,$/.test(x) ? 3 : 0);
  const tot = w.reduce((a, x) => a + hab(x), 0); let c = 0;
  const ws = w.map((x) => { const s = (c / tot) * dur; c += hab(x); return {x, s}; });
  const gr: {x: string; s: number}[][] = [[]];
  ws.forEach((q, k) => { const g = gr[gr.length - 1]; g.push(q); const largo = g.map((z) => z.x).join(' ').length, sig = ws[k + 1]?.x.length ?? 0; if (k < ws.length - 2 && (g.length >= 4 || largo + sig > 19 || (/[.?!,]$/.test(q.x) && g.length > 1))) gr.push([]); });
  const g = [...gr].reverse().find((z) => z[0].s <= t) ?? gr[0], act = [...g].reverse().find((z) => z.s <= t) ?? g[0];
  return <div style={{position: 'absolute', left: 60, right: 60, top: 1370, textAlign: 'center', fontFamily: 'Bangers', fontSize: 96, lineHeight: 1.2, letterSpacing: 2, textTransform: 'uppercase', color: '#fff'}}>
    {g.map((z, k) => <span key={k} style={{display: 'inline-block', margin: '0 4px', padding: '0 14px', borderRadius: 14, background: z === act ? '#ffd21f' : 'transparent', color: z === act ? '#1b1410' : '#fff', WebkitTextStroke: z === act ? '0' : '16px #1b1410', paintOrder: 'stroke fill'}}>{z.x}</span>)}
  </div>;
};
const Rotulo: React.FC<{x: string; c: string; ya: boolean}> = ({x, c, ya}) => {
  const k = spring({frame: useCurrentFrame() - 6, fps: FPS, config: {damping: 11, stiffness: 190}});
  return x ? <div style={{position: 'absolute', top: 245, left: 0, right: 0, textAlign: 'center', transform: `scale(${ya ? 1 : k}) rotate(-3deg)`}}><span style={{background: c, color: '#fff', fontFamily: 'Anton', fontSize: 78, padding: '10px 38px', borderRadius: 18, boxShadow: '0 10px 24px #0006'}}>{x}</span></div> : null;
};
const TOTAL = Math.ceil((T[N - 1][1] + 0.25) * FPS);
const Short: React.FC = () => <AbsoluteFill><Audio src={staticFile('voz.wav')} /><Audio src={staticFile('fondo.wav')} volume={0.35} />{E.map((m, i) => {
  const a = Math.round(T[i][0] * FPS), b = i < N - 1 ? Math.round(T[i + 1][0] * FPS) : TOTAL, l = guion.lineas[i];
  return <Sequence key={i} from={a} durationInFrames={b - a}><Escena3D montar={m} /><Rotulo x={l.rotulo} c={l.color} ya={!i} /><Subs i={i} /></Sequence>;
})}</AbsoluteFill>;
registerRoot(() => <Composition id="Short" component={Short} width={1080} height={1920} fps={30} durationInFrames={TOTAL} />);
