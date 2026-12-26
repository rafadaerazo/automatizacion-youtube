import React from 'react';
import {AbsoluteFill, Audio, Composition, Sequence, registerRoot, spring, staticFile, useCurrentFrame} from 'remotion';
import '@fontsource/bangers';
import '@fontsource/anton';
import tiempos from './tiempos.json';
import guion from '../guion.json';
import * as THREE from 'three';
import {Cartel, Escena3D, Montar, Plaza, Trajeado, alcanza, andar, bola, caja, cil, habla, mira, paso, pieza} from '../../../lib/m3d';

type M = ReturnType<typeof Trajeado>;
const G = (p: THREE.Object3D, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };
const pon = (m: M, x: number, z: number, ry = 0, y = 0) => { m.g.position.set(x, y, z); m.g.rotation.y = ry; return m; };
const brazos = (m: M, ix: number, iz: number, dx: number, dz: number, ib = 0, db = 0) => { m.bi.a.rotation.set(ix, 0, iz); m.bd.a.rotation.set(dx, 0, dz); m.bi.b.rotation.set(ib, 0, 0); m.bd.b.rotation.set(db, 0, 0); };

/** Caballo cabezón: mira hacia +z. `ojos(x, y, abre)` mueve las pupilas; `pata(k)` levanta la mano derecha (0 suelo, 1 arriba). */
const Caballo = (p: THREE.Object3D) => {
  const C = '#b8702f', O = '#4a2812', CL = '#f0dcc0', g = G(p), cad = G(g, 0, 1.62, 0);
  const cu = pieza(bola(0.72), C, 0, 0, 0, cad); cu.scale.set(0.88, 0.95, 1.5); const pe = pieza(bola(0.6), C, 0, 0.12, 0.72, cad); pe.scale.set(0.95, 1.1, 0.9); const gr = pieza(bola(0.62), C, 0, 0.08, -0.72, cad); gr.scale.set(1, 1.02, 0.95);
  const cola = G(cad, 0, 0.35, -1.25), co = pieza(bola(0.24, 1), O, 0, -0.5, -0.12, cola); co.scale.set(0.8, 2.6, 0.8);
  const cue = pieza(cil(0.33, 0.54, 1.35, 9), C, 0, 0.78, 1.0, cad); cue.rotation.x = 0.36; for (let i = 0; i < 6; i++) pieza(bola(0.2, 1), O, 0, 0.35 + i * 0.24, 0.48 + i * 0.1, cad).scale.set(0.5, 1, 1);
  const cab = G(cad, 0, 1.5, 1.28); const cr = pieza(bola(0.54), C, 0, 0.18, 0, cab); cr.scale.set(0.95, 1.05, 0.95); const ho = pieza(cil(0.3, 0.42, 0.82, 9), C, 0, -0.12, 0.5, cab); ho.rotation.x = 1.15; const mo = pieza(bola(0.36), '#8a5a44', 0, -0.3, 0.84, cab); mo.scale.set(1.05, 0.85, 0.85);
  const lu = pieza(bola(0.2, 1), CL, 0, 0.36, 0.42, cab); lu.scale.set(0.55, 1.5, 0.45); [-1, 1].forEach((q) => pieza(bola(0.055, 1), '#3a2018', q * 0.15, -0.2, 1.12, cab));
  const orejas = [-1, 1].map((q) => { const e = G(cab, q * 0.27, 0.62, -0.05); const a = pieza(new THREE.ConeGeometry(0.13, 0.42, 6), C, 0, 0.17, 0, e); a.rotation.z = -q * 0.22; pieza(new THREE.ConeGeometry(0.07, 0.28, 5), CL, q * 0.02, 0.14, 0.07, e).rotation.z = -q * 0.22; return e; });
  [[0, 0.72, 0.1, 0.2], [-0.1, 0.62, 0.3, 0.17], [0.09, 0.56, 0.38, 0.15], [0, 0.6, -0.25, 0.24]].forEach(([x, y, z, r]) => pieza(bola(r, 1), O, x, y, z, cab));
  const oj = [-1, 1].map((q) => { const o = G(cab, q * 0.29, 0.3, 0.36); pieza(bola(0.2), '#ffffff', 0, 0, 0, o).castShadow = false; const pu = pieza(bola(0.105), '#17120f', 0, 0, 0.14, o); const br = pieza(bola(0.03, 1), '#ffffff', 0.035, 0.05, 0.235, o); const pa = pieza(bola(0.208), C, 0, 0, 0, o); const ce = pieza(caja(0.27, 0.07, 0.08), O, 0, 0.24, 0.14, o); return {o, pu, br, pa, ce, q}; });
  const boca = G(cab, 0, -0.42, 1.0); const di = pieza(caja(0.46, 0.2, 0.12), '#fffdf4', 0, 0.02, 0.08, boca); for (let i = -2; i < 3; i++) pieza(caja(0.014, 0.2, 0.125), '#c9bfae', i * 0.085, 0.02, 0.082, boca); void di;
  const ante = [-1, 1].map((q) => { const a = G(cab, q * 0.52, 0.27, 0.42); pieza(caja(0.07, 0.62, 0.66), '#2f1b10', 0, 0, 0, a); return a; }), tira = [pieza(caja(1.1, 0.09, 0.09), '#2f1b10', 0, 0.6, 0.36, cab), pieza(caja(1.0, 0.62, 0.05), '#2f1b10', 0, 0.27, 0.74, cab)];
  const pata = (x: number, z: number) => { const a = G(g, x, 1.32, z); pieza(cil(0.2, 0.15, 0.68, 8), C, 0, -0.32, 0, a); const b = G(a, 0, -0.64, 0); pieza(cil(0.14, 0.12, 0.5, 8), CL, 0, -0.24, 0, b); pieza(cil(0.15, 0.21, 0.2, 9), '#2b2320', 0, -0.58, 0.02, b); return {a, b}; };
  pata(-0.36, 0.72); const P = pata(0.36, 0.72); pata(-0.36, -0.78); pata(0.36, -0.78);
  const tapa = (v: boolean) => { ante.forEach((x) => { x.visible = v; }); tira.forEach((x) => { x.visible = v; }); }; tapa(false);
  return {g, cad, cab, tapa, ante, tira,
    pata: (k: number) => { P.a.rotation.x = -k * 1.15; P.b.rotation.x = k * 1.7; },
    gesto: (t: number, o: {x?: number; y?: number; abre?: number; ceja?: number; dientes?: number} = {}) => { const {x = 0, y = 0, abre = 1, ceja = 0, dientes = 0} = o, par = (t + 0.7) % 2.7 < 0.13; oj.forEach((e) => { e.pu.position.set(x * 0.09, y * 0.08, 0.13); e.br.position.set(x * 0.09 + 0.035, y * 0.08 + 0.05, 0.225); e.o.scale.setScalar(abre); e.pa.visible = par; e.ce.position.y = 0.24 + Math.max(0, -ceja) * 0.09; e.ce.rotation.z = -e.q * ceja * 0.5; }); boca.visible = dientes > 0; boca.scale.set(0.7 + dientes * 0.4, 0.5 + dientes * 0.7, 1); orejas.forEach((e, i) => { e.rotation.x = Math.sin(t * 5 + i * 2) * 0.15; }); cola.rotation.z = Math.sin(t * 3) * 0.35; }};
};
type H = ReturnType<typeof Caballo>;
const quieto = (h: H, t: number, x: number, z: number, ry: number) => { h.g.position.set(x, 0, z); h.g.rotation.y = ry; h.cad.position.y = 1.62 + Math.sin(t * 3) * 0.015; h.cab.rotation.set(0, 0, 0); h.pata(0); };
/** Altura de la pata para que golpee justo en los segundos dados. */
const golpes = (t: number, T: number[], v = 0.24) => { const s = T.find((x) => x >= t); return s === undefined || s - t > v ? 0 : Math.sin(((v - (s - t)) / v) * Math.PI) ** 0.8; };
const Polvo = (s: THREE.Object3D) => { const p = [...Array(8)].map(() => pieza(bola(0.12, 1), '#efe0c4', 0, 0, 0, s)); return (t: number, T: number[], x: number, z: number) => { const u = [...T].reverse().find((q) => q <= t), k = u === undefined ? 1 : (t - u) / 0.3; p.forEach((m, i) => { m.visible = k < 1; const a = i * 0.785; m.position.set(x + Math.cos(a) * k * 0.7, 0.1 + Math.sin(k * 3) * 0.2, z + Math.sin(a) * k * 0.5); m.scale.setScalar(Math.max(0.01, 1 - k)); }); }; };
const patio = (s: THREE.Scene, cielo = '#6cc5c1') => Plaza(s, {cielo, suelo: '#b89d78', sol: '#ffe9b0', ancho: 6.2});
const Pizarra = (s: THREE.Object3D) => { const g = G(s); [-0.5, 0.5].forEach((x) => { pieza(caja(0.09, 2.3, 0.09), '#8a5a33', x, 1.1, -0.08, g).rotation.z = -x * 0.16; }); pieza(caja(1.55, 1.2, 0.08), '#8a5a33', 0, 1.55, 0, g); Cartel(g, ['3 + 2'], 1.38, 1.03, '#26352f', '#ffffff', false).position.set(0, 1.55, 0.04); return g; };
const Dueno = (s: THREE.Object3D) => Trajeado(s, {traje: '#4a4236', corbata: '#7a2a20', pelo: '#e8e4da', barba: '#e8e4da', bigote: true, sombrero: 'fedora', color: '#2f2a22'});
const Psi = (s: THREE.Object3D) => { const m = Trajeado(s, {traje: '#c9c4b4', corbata: '#24507a', pelo: '#7a4a26', bigote: true, sombrero: 'nada'}); [-1, 1].forEach((q) => pieza(new THREE.TorusGeometry(0.17, 0.025, 6, 16), '#e8c24a', q * 0.2, 0.42, 0.56, m.cab)); return m; };
const Publico = (s: THREE.Object3D) => [['#7a3b52', 'chistera'], ['#2f5d6b', 'bombin'], ['#6d5a2a', 'fedora'], ['#54407a', 'chistera'], ['#8a4a2a', 'bombin'], ['#3f6a4a', 'fedora']].map(([traje, sombrero], i) => Trajeado(s, {traje, sombrero: sombrero as 'fedora', bigote: i % 2 === 0, pelo: ['#20160f', '#a8692f', '#8c8780'][i % 3], color: ['#5a4636', '#2f2a3a', '#4d3a22'][i % 3], gordo: 1 + (i % 3) * 0.1}));

/** Plano que abre y cierra el vídeo: caballo y pizarra. */
const apertura = (s: THREE.Scene) => { patio(s); const h = Caballo(s), p = Pizarra(s), v = Publico(s), po = Polvo(s); s.userData.h = h; p.position.set(0.98, 0.4, 1.0); p.rotation.y = -0.2; p.scale.setScalar(0.84); const TP = [0.45, 0.9, 1.35, 1.8, 2.2];
  return (t: number, c: THREE.PerspectiveCamera) => { const no = t > 2.3 && t < 3.55, si = t > 4.3; quieto(h, t, -0.5, 0.1, 0.42); h.pata(golpes(t, TP)); po(t, TP, 0.25, 1.0); h.cab.rotation.set(si ? Math.sin((t - 4.3) * 12) * 0.12 : 0.06, no ? Math.sin((t - 2.3) * 9) * 0.45 : 0.1, 0); h.gesto(t, no ? {ceja: -1, abre: 1.12} : {x: si ? 0 : 0.6, y: si ? 0 : -0.3, dientes: si ? 1 : 0.55, ceja: 0.3});
    v.forEach((m, i) => { const x = [-2.3, -1.35, 0.35, 1.2, 2.1, 2.9][i]; pon(m, x, -2.3 - (i % 2) * 0.5, -x * 0.15, si ? Math.abs(Math.sin(t * 9 + i)) * 0.25 : 0); m.gesto(si ? {risa: 1, ceja: -0.6, ojos: 1.2, boca: 0.5} : no ? {ceja: 0.6, boca: 0.05} : {ceja: -0.9, ojos: 1.35, boca: 0.4}, t + i); brazos(m, 0, si ? -2.5 : -0.2, 0, si ? 2.5 : 0.2); });
    if (no) mira(c, 0.35, 3.0, 5.3 - (t - 2.3) * 0.2, 0.0, 2.95, 1.2); else mira(c, 0.2, 2.5, 8.7 - Math.min(t, 2.3) * 0.25, 0.15, 2.35); }; };
const s0: Montar = (s) => { const a = apertura(s); return (t, c) => a(t, c); };
// 1: el dueño pregunta
const s1: Montar = (s) => { patio(s, '#f0b86a'); const h = Caballo(s), d = Dueno(s), p = Pizarra(s); p.position.set(-0.05, 0.75, -1.6); p.scale.setScalar(1.15); return (t, c) => { quieto(h, t, 1.25, -0.6, -0.55); h.cab.rotation.set(0.1, -0.15, Math.sin(t * 4) * 0.08); h.gesto(t, {x: -0.9, y: -0.2, ceja: -0.6, abre: 1.05}); pon(d, -1.1, 0.75, 0.45); d.cab.rotation.set(0, 0.2, Math.sin(t * 7) * 0.05); brazos(d, -0.8 + Math.sin(t * 7) * 0.2, -0.2, 0, 0, -0.9, 0); if (t > 0.95) alcanza(d, d.bd, 0.0, 2.7, -0.6); else brazos(d, -0.7, -0.2, -0.9, 0.2, -0.9, -0.9); d.gesto({ceja: -0.5, ojos: 1.15, boca: habla(t)}, t + 0.4); if (t < 0.95) mira(c, -0.1, 2.5, 5.9, -0.45, 2.35); else mira(c, 0.05, 2.6, 8.3 - (t - 0.95) * 0.3, 0.05, 2.35); }; };
// 2: cinco golpes
const T5 = [0.2, 0.52, 0.84, 1.16, 1.48];
const s2: Montar = (s) => { patio(s); const h = Caballo(s), po = Polvo(s), n = T5.map((_, i) => Cartel(s, [String(i + 1)], 0.95, 0.95, ['#ffd21f', '#ff8a3c', '#8fe0ff', '#a9e0b0', '#d02a34'][i], i === 4 ? '#ffffff' : '#1b1410', false)); return (t, c) => { quieto(h, t, -0.35, -0.3, 0.55); h.pata(golpes(t, T5)); po(t, T5, 0.45, 0.6); const f = T5.filter((x) => t >= x).length, fin = t > 1.55; n.forEach((g, i) => { g.visible = i === f - 1; const k = paso(t, T5[i], 0.14); g.position.set(-0.62, 4.0, 0.2); g.scale.setScalar((i === 4 ? 1.35 : 1) * (0.6 + k * 0.4)); g.rotation.z = Math.sin(t * 20) * 0.04; }); h.cab.rotation.set(fin ? -0.18 : 0.2, fin ? 0 : 0.15, 0); h.gesto(t + 1, fin ? {dientes: 1, ceja: 0.4} : {y: -0.7, x: 0.3}); if (t < 0.75) mira(c, 1.15, 1.2, 5.0, 0.3, 1.3); else mira(c, 0.35, 2.5, 7.4 - (t - 0.75) * 0.3, 0.15, 2.45); }; };
const Lupa = (s: THREE.Object3D) => { const g = G(s); pieza(new THREE.TorusGeometry(0.3, 0.055, 6, 16), '#e8c24a', 0, 0.42, 0, g); pieza(cil(0.045, 0.045, 0.5, 6), '#5a3018', 0, -0.1, 0, g); return g; };
// 3: los expertos y las anteojeras
const s3: Montar = (s) => { patio(s, '#a9d6e8'); const h = Caballo(s), v = Publico(s).filter((m, i) => { m.g.visible = i < 4; return i < 4; }), l = v.map(() => Lupa(s)), p = Psi(s); return (t, c) => { const w = t > 2.75, k = paso(t, 3.85, 0.35), hoy = t > 4.85; quieto(h, t, 0.35, -0.7, w ? 0 : -0.35); p.g.visible = w && !hoy;
  v.forEach((m, i) => { m.g.visible = l[i].visible = !w; const e = [[-1.25, 0.9, 0.9], [1.45, 1.1, -0.7], [-1.35, -1.0, 1.0], [1.75, -0.5, -1.2]][i], nada = t > 1.9; pon(m, e[0], e[1], nada ? 0 : e[2]); m.gesto(nada ? {ceja: -1.1, ojos: 1.3, boca: 0.05} : {ceja: 0.8, ojos: 0.9}, t + i); m.cab.rotation.set(nada ? 0 : 0.2, nada ? Math.sin(t * 9 + i) * 0.4 : 0, 0); brazos(m, 0, -0.2, 0, 0.2); alcanza(m, m.bd, e[0] * 0.55, 2.0 + Math.sin(t * 4 + i) * 0.25, e[1] + 0.55, l[i]); });
  h.tapa(k > 0); h.ante.forEach((a, i) => { a.position.y = 0.27 + (1 - k) * 1.6; void i; }); h.tira.forEach((a, i) => { a.position.y = (i ? 0.27 : 0.6) + (1 - k) * 1.6; });
  h.cab.rotation.set(0, w ? 0 : Math.sin(t * 5) * 0.4, w && k > 0.9 ? Math.sin(t * 8) * 0.12 : 0); h.gesto(t, w ? {ceja: -1, abre: 1.1, x: -0.5} : {x: Math.sin(t * 5), ceja: -0.6, abre: 1.1});
  pon(p, -1.05, 0.7, 0.75); p.gesto({ceja: 0.5, ojos: 1.05, risa: 0.6}, t); p.cab.rotation.set(-0.1, 0.25, 0); brazos(p, 0, -0.2, 0, 0.2); alcanza(p, p.bd, -0.1, 3.9 - k * 0.7, 0.9); alcanza(p, p.bi, -0.7, 3.7 - k * 0.7, 0.9);
  if (!w) mira(c, 0.1, 2.6, 8.4 - t * 0.35, 0.1, 2.2); else if (!hoy) mira(c, -0.1, 2.8, 7.0 - (t - 2.75) * 0.25, -0.1, 2.45); else mira(c, 0.35, 3.0, 5.0 - (t - 4.85) * 0.35, 0.35, 2.95); }; };
// 4: sin ver, no para
const T15 = [0.35, 0.6, 0.85, 1.1, 1.35, 1.7, 2.0, 2.3, 2.66, 2.95, 3.2, 3.45, 3.7, 3.95, 4.2, 4.45];
const s4: Montar = (s) => { patio(s, '#ff9d6b'); const h = Caballo(s), d = Dueno(s), po = Polvo(s), n = ['3 + 2 = ?', '14', '15', '16', '17', '18'].map((x, i) => Cartel(s, [x], i ? 1.15 : 2.1, i ? 1.05 : 0.8, i ? '#d02a34' : '#26352f', '#ffffff', false)); return (t, c) => { quieto(h, t, 0.75, -0.5, -0.25); h.tapa(true); h.pata(golpes(t, T15, 0.2)); po(t, T15, 0.9, 0.4); h.cad.rotation.x = Math.sin(t * 25) * 0.012; h.cab.rotation.set(0.12, Math.sin(t * 3) * 0.2, 0); h.gesto(t, {dientes: 0.4});
  const q = t < 1.65 ? 0 : t < 2.6 ? 1 : t < 3.2 ? 2 : t < 3.6 ? 3 : t < 4.0 ? 4 : 5; n.forEach((g, i) => { g.visible = i === q; g.position.set(q ? (t < 3.5 ? -0.14 : -0.7) : -0.1, q ? (t < 3.5 ? 4.42 : 4.0) : 4.55, 0.3); g.scale.setScalar(q && t < 3.5 ? 0.78 : 1); g.rotation.z = Math.sin(t * 14) * 0.05; }); const pa = t > 3.5; pon(d, -0.95, 0.8, pa ? 0.6 : 0.4, pa ? Math.abs(Math.sin(t * 11)) * 0.18 : 0); d.gesto({ceja: t > 1.6 ? -1.1 : -0.4, ojos: t > 1.6 ? 1.5 : 1.1, boca: habla(t)}, t + 0.4); if (pa) brazos(d, 0, -2.4 + Math.sin(t * 18) * 0.4, 0, 2.4 - Math.sin(t * 18) * 0.4); else { brazos(d, -0.6, -0.2, -0.8 + Math.sin(t * 7) * 0.3, 0.2, -0.9, -0.9); } d.cab.rotation.set(0, 0.2, Math.sin(t * 9) * 0.07);
  if (t < 1.65) mira(c, 0, 2.7, 7.9 - t * 0.25, 0, 2.6); else if (t < 3.5) mira(c, 0.75, 2.9, 6.8 - (t - 1.65) * 0.25, 0.45, 2.75); else mira(c, -0.2, 2.6, 6.8 - (t - 3.5) * 0.4, -0.15, 2.5); }; };
// 5: el truco era la gente
const s5: Montar = (s) => { patio(s, '#8fd0b8'); const h = Caballo(s), v = Publico(s), po = Polvo(s), X = [2.95, 3.35, 3.75, 4.15], f = G(s); pieza(caja(0.13, 0.6, 0.1), '#ffd21f', 0, 0, 0, f); const pf = pieza(new THREE.ConeGeometry(0.27, 0.4, 4), '#ffd21f', 0, 0.48, 0, f); void pf;
  return (t, c) => { const a = t < 1.5, b = t >= 1.5 && t < 2.6, d = t >= 2.6 && t < 5.95, e = t >= 5.95; const k = paso(t, 4.25, 0.18) * (1 - paso(t, 4.95, 0.3));
  quieto(h, t, a || e ? -0.2 : 1.05, a || e ? -0.3 : -1.2, a || e ? 0.35 : -0.6); h.pata(d ? golpes(t, X) : e ? 0.75 * (1 - paso(t, 6.35, 0.3)) : 0); po(t, X, 0.75, -0.3); h.cab.rotation.set(0, a ? Math.sin(t * 8) * 0.4 : 0, 0); h.gesto(t + 0.9, a ? {ceja: -0.8, dientes: 0.3} : b ? {x: Math.sin(t * 7), abre: 1.15, ceja: 0.6} : d ? {x: -1, y: 0.1, abre: 1.1, ceja: 0.7} : {dientes: 1, ceja: 0.6, x: 0.5});
  v.forEach((m, i) => { m.g.visible = b ? i < 4 : d ? i < 2 : i < 6; const x = b ? [-1.7, -0.75, -2.3, -0.1][i] : d ? [-0.8, -2.0][i] : [-2.4, -1.4, 0.9, 1.7, 2.6, 3.3][i]; pon(m, x ?? 0, b ? (i < 2 ? 0.3 : -1.2) : d ? [0.9, -0.3][i] ?? 0 : -2.8, b || d ? 0.5 : 0); m.cab.rotation.set(d ? 0.22 - k * 0.55 : 0.1, d ? 0.15 : 0, 0); m.cad.rotation.x = d ? 0.1 - k * 0.12 : 0; m.gesto(d ? {ceja: k > 0.4 ? -1 : 0.2, ojos: 1.2, boca: 0.05} : {ceja: -0.5, ojos: 1.15, risa: 0.5}, t + i); brazos(m, -0.1, -0.12, -0.1, 0.12, -0.2, -0.2); });
  f.visible = d && k > 0.15; f.scale.setScalar(0.7); f.position.set(0.0, 2.95 + Math.sin(t * 14) * 0.1, 1.35);
  if (a) mira(c, 0.25, 3.0, 5.4 - t * 0.2, 0.1, 2.8); else if (b) mira(c, 0, 2.7, 7.6, 0, 2.3); else if (d) { if (t < 3.85) mira(c, 0, 2.7, 7.4 - (t - 2.6) * 0.2, 0.05, 2.35); else mira(c, -0.55, 2.6, 5.2 - (t - 3.85) * 0.12, -0.5, 2.45, 0.5); } else mira(c, 0.2, 2.3, 7.4 - (t - 5.95) * 0.3, 0, 2.2); }; };
// 6: te lee a ti, y vuelta al principio
const s6: Montar = (s) => { const ap = apertura(s); const d = T[6][1] - T[6][0] + 0.25; return (t, c) => { ap(t < 2.45 ? 0.1 : Math.min(0.1, t - d), c); if (t < 2.45) { const h = s.userData.h as H; h.cab.rotation.set(0.05, -0.42, t > 1.4 ? Math.sin((t - 1.4) * 5) * 0.12 : 0); h.gesto(t + 1.2, t > 1.4 ? {abre: 1.2, dientes: 0.9, ceja: 0.7, x: -0.1} : {x: Math.sin(t * 5) * 0.8, ceja: -0.5}); mira(c, -0.05, 3.1, 5.9 - paso(t, 1.35, 0.35) * 0.9 - t * 0.1, 0.05, 3.0, 1.2); } }; };

const E: Montar[] = [s0, s1, s2, s3, s4, s5, s6];
const T = tiempos as number[][], FPS = 30, N = E.length;
const ROT: Record<number, [string, string, number]> = {0: ['BERLÍN, 1904', '#1d6b8c', 0], 3: ['¿DÓNDE ESTÁ EL TRUCO?', '#b3201d', 0], 5: ['¡AQUÍ ESTÁ EL TRUCO!', '#2f8f4a', 3.9]};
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
  return r && f >= r[2] * FPS ? <div style={{position: 'absolute', top: 245, left: 0, right: 0, textAlign: 'center', transform: `scale(${i ? k : 1}) rotate(-3deg)`}}><span style={{background: r[1], color: '#fff', fontFamily: 'Anton', fontSize: 74, padding: '10px 38px', borderRadius: 18, boxShadow: '0 10px 24px #0006'}}>{r[0]}</span></div> : null;
};
const TOTAL = Math.ceil((T[N - 1][1] + 0.1) * FPS);
const Short: React.FC = () => <AbsoluteFill><Audio src={staticFile('voz.wav')} /><Audio src={staticFile('fondo.wav')} volume={0.35} />{E.map((m, i) => {
  const a = Math.round(T[i][0] * FPS), b = i < N - 1 ? Math.round(T[i + 1][0] * FPS) : TOTAL;
  return <Sequence key={i} from={a} durationInFrames={b - a}><Escena3D montar={m} /><Rotulo i={i} /><Subs i={i} /></Sequence>;
})}</AbsoluteFill>;
registerRoot(() => <Composition id="Short" component={Short} width={1080} height={1920} fps={30} durationInFrames={TOTAL} />);
