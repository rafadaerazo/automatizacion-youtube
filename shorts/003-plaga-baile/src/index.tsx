import React from 'react';
import {AbsoluteFill, Audio, Composition, Sequence, registerRoot, spring, staticFile, useCurrentFrame} from 'remotion';
import '@fontsource/bangers';
import '@fontsource/anton';
import tiempos from './tiempos.json';
import guion from '../guion.json';
import * as THREE from 'three';
import {Casa, Escena3D, Montar, Plaza, Vecino, baila, bola, caja, cil, habla, luces, mira, paso, pieza} from '../../../lib/m3d';

type M = ReturnType<typeof Vecino>;
const pon = (m: M, x: number, z: number, ry = 0, s = 1) => { m.g.position.set(x, m.g.position.y, z); m.g.rotation.y = ry; m.g.scale.setScalar(s); return m; };
const brazos = (m: M, ix: number, iz: number, dx: number, dz: number, ib = 0, db = 0) => { m.bi.a.rotation.set(ix, 0, iz); m.bd.a.rotation.set(dx, 0, dz); m.bi.b.rotation.set(ib, 0, 0); m.bd.b.rotation.set(db, 0, 0); };
const APURO = {ceja: -1, ojos: 1.5, boca: 0.9};
const Troffea = (s: THREE.Object3D) => Vecino(s, {ropa: '#6b7d3a', falda: '#a8462f', delantal: true, panuelo: '#e9b53a', pelo: '#7a3a1a', melena: true});
const ROPA: Parameters<typeof Vecino>[1][] = [
  {ropa: '#2f5d7c', pelo: '#3a2417', sombrero: '#7a4a2e'}, {ropa: '#8a3f5e', falda: '#5a3f7c', delantal: true, pelo: '#c98a3a', melena: true}, {ropa: '#b9852f', pelo: '#a8692f', barba: '#a8692f'},
  {ropa: '#4f6f4a', falda: '#2f5d5a', panuelo: '#5fa8c0', pelo: '#3a2417', melena: true}, {ropa: '#9a3b2a', pelo: '#20160f', sombrero: '#2f4a3a', piel: '#d59c74'}, {ropa: '#6b5a8c', falda: '#8c6a3a', delantal: true, panuelo: '#d9e2e6', pelo: '#8c8780'},
];
const vecino = (s: THREE.Object3D, i: number, z = {}) => Vecino(s, {...ROPA[i % 6], ...z});
const Medico = (s: THREE.Object3D, c = '#2a2530', b = '#e8e4da') => Vecino(s, {ropa: c, falda: c, sombrero: '#8e1f2b', pelo: b, barba: b});
/** Gotas de sudor que saltan de la cabeza. */
const sudor = (p: THREE.Object3D) => { const g = [0, 1, 2, 3].map(() => { const d = pieza(bola(0.07, 1), '#7fd0ee', 0, 0, 0, p); d.scale.y = 1.6; return d; }); return (t: number) => g.forEach((d, i) => { const k = (t * 1.6 + i * 0.27) % 1, q = i % 2 ? 1 : -1; d.position.set(q * (0.5 + k * 0.6), 0.75 + Math.sin(k * 3) * 0.45, 0.2); d.scale.setScalar(1 - k * 0.6); }); };

// 0: nadie puede parar
const plaga: Montar = (s) => {
  Plaza(s, {cielo: '#f08a4b'}); const f = Troffea(s), g = sudor(f.cab), v = [0, 1, 2, 4, 5].map((i) => vecino(s, i));
  return (t, c) => {
    const T = t + 0.25; baila(f, T, 0, 11); pon(f, 0, 1.1, Math.sin(T * 4) * 0.25); f.gesto(APURO, t + 0.3); g(T);
    v.forEach((m, i) => { baila(m, T, i + 1, 10); pon(m, [-2, 1.95, -1.1, 1.05, -2.9][i], [-1, -1.2, -3, -3.2, -4][i], Math.sin(T * 3 + i) * 0.5); m.gesto(APURO, t + i); });
    if (t < 1.15) mira(c, 0, 1.9, 8.6 - t * 0.5, 0, 2.05); else mira(c, 0.25, 2.5, 4.9 - (t - 1.15) * 0.4, 0, 2.55, 1);
  };
};
// 1: sale de casa bailando, y pasan los días
const primera: Montar = (s) => {
  Plaza(s, {cielo: '#9fd0e6', sol: '#fff2d8'}); const f = Troffea(s), g = sudor(f.cab), a = pon(vecino(s, 0), -1.85, -0.9, 0.7), b = pon(vecino(s, 3), 1.9, -1.1, -0.7);
  const dia = new THREE.Color('#9fd0e6'), noche = new THREE.Color('#1c2350'), L = s.children.filter((x) => x instanceof THREE.Light) as THREE.Light[], I = L.map((l) => l.intensity), luna = pieza(bola(1.1), '#fff3c4', 3.4, 9.2, -20, s); (luna.material as THREE.MeshStandardMaterial).emissive.set('#fff3c4'); (luna.material as THREE.MeshStandardMaterial).fog = false;
  return (t, c) => {
    const e = paso(t, 0, 1.6), k = t > 3.1 ? (1 - Math.cos((t - 3.1) * 8.2)) / 2 : 0;
    baila(f, t, 0, 10); pon(f, -3 + e * 3, -3.2 + e * 4, Math.sin(t * 4) * 0.3); f.gesto(t < 2.6 ? {risa: 1, ceja: -0.3, ojos: 1.15} : APURO, t); g(t); f.cab.children.slice(-4).forEach((x) => { x.visible = t > 2.6; });
    [a, b].forEach((m, i) => { m.gesto({ceja: -0.8, ojos: 1.4, boca: t > 1.4 ? 0.6 : 0.1}, t + i); m.cab.rotation.z = Math.sin(t * 2 + i) * 0.12; brazos(m, 0, -0.2, i ? -0.1 : -2.3, 0.2, 0, i ? 0 : -1.6); });
    (s.background as THREE.Color).copy(dia).lerp(noche, k); s.fog!.color.copy(s.background as THREE.Color); L.forEach((l, i) => { l.intensity = I[i] * (1 - k * 0.68); }); luna.visible = k > 0.4;
    if (t < 1.7) mira(c, -0.6 + t * 0.35, 2.3, 10.4 - t * 0.6, -0.6 + t * 0.35, 2.1); else if (t < 3.1) mira(c, 0.2, 2.3, 5.4 - (t - 1.7) * 0.2, 0, 2.3, 0.8); else mira(c, 0, 2.4, 10.2, 0, 3);
  };
};
// 2: se suman, y los médicos piensan
const contagio: Montar = (s) => {
  Plaza(s, {cielo: '#f4b56a'}); const f = Troffea(s), v = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => vecino(s, i, i > 5 ? {ropa: '#3f7a6a'} : {})), d = [Medico(s), Medico(s, '#3a2f4a', '#b9a58a'), Medico(s, '#26343a', '#8c8780')];
  return (t, c) => {
    const w = t > 1.95; f.g.visible = !w; baila(f, t, 0, 11); pon(f, 0, 1); f.gesto(APURO, t);
    v.forEach((m, i) => { const k = paso(t, 0.15 + i * 0.17, 0.18); m.g.visible = !w && k > 0; baila(m, t, i, 10); pon(m, [-1.6, 1.6, -0.9, 1, -2.7, 2.7, -1.9, 2][i], [0, -0.1, -1.9, -2, -1.6, -1.7, -3.6, -3.8][i], Math.sin(t * 3 + i) * 0.5, 0.3 + k * 0.7); m.gesto(APURO, t + i); });
    d.forEach((m, i) => { m.g.visible = w; pon(m, [0, -1.15, 1.15][i], i ? -0.3 : 0.9, [0, 0.45, -0.45][i]); m.gesto({ceja: 0.5, ojos: 0.95, boca: 0.1}, t + i); m.cab.rotation.set(0.08, (i ? -1 : 1) * Math.sin(t * 3 + i) * 0.3, Math.sin(t * 2.2 + i) * 0.1); brazos(m, -0.5, 0.35, -1.75, -0.35, -1.3, -1.75); });
    if (!w) mira(c, 0, 2.5 + t * 0.35, 9 + t * 0.9, 0, 1.9); else mira(c, 0, 2.2, 8 - (t - 1.95) * 0.5, 0, 2.05);
  };
};
// 3: la gran idea
const receta: Montar = (s) => { Plaza(s, {cielo: '#f4b56a'}); const m = Medico(s); return (t, c) => { m.gesto({ceja: -0.7, ojos: 1.45, boca: 0.4 + habla(t) * 0.6, risa: 0.5}, t + 0.4); brazos(m, 0, -0.5, 0, 2.75 + Math.sin(t * 16) * 0.12); m.cab.rotation.z = Math.sin(t * 12) * 0.07; mira(c, 0.1, 2.1, 5.2 - paso(t, 0, 0.25) * 0.7, 0.12, 2.1); }; };
// 4: escenario y banda
const banda: Montar = (s) => {
  Plaza(s, {cielo: '#e98a6a', suelo: '#9c8674'}); const e = new THREE.Group(); s.add(e); pieza(caja(5.4, 0.7, 3.2), '#8a5a33', 0, 0.35, 0, e); for (let i = 0; i < 9; i++) pieza(caja(0.56, 0.06, 3.3), i % 2 ? '#a8733f' : '#9a6636', -2.4 + i * 0.6, 0.73, 0, e); [-2.6, 2.6].forEach((x) => pieza(cil(0.08, 0.1, 4.4), '#5a3a22', x, 2.2, -1.4, e)); for (let i = 0; i < 11; i++) { const b = pieza(new THREE.ConeGeometry(0.2, 0.42, 3), ['#e9c46a', '#b3201d', '#2f5d7c'][i % 3], -2.5 + i * 0.5, 4.2 - Math.sin(i / 10 * Math.PI) * 0.45, -1.35, e); b.rotation.x = Math.PI; }
  const u = new THREE.Group(); e.add(u); u.position.y = 0.76; const tam = vecino(u, 4), fla = vecino(u, 0), f = Troffea(u), g = sudor(f.cab), x = pieza(cil(0.42, 0.42, 0.5, 12), '#c9402f', 0, 0.25, 0.62, tam.cad); [-0.24, 0.24].forEach((y) => pieza(cil(0.44, 0.44, 0.07, 12), '#f1e3bd', 0, 0.25 + y, 0.62, tam.cad)); x.rotation.x = 0;
  const fl = pieza(cil(0.045, 0.06, 0.95, 8), '#e8c24a', 0, -0.02, 0.86, fla.cab); fl.rotation.x = 1.1; const palo = [tam.bi, tam.bd].map((b) => { const q = pieza(cil(0.035, 0.05, 0.5, 6), '#f1e3bd', 0, -0.5, 0.2, b.b); q.rotation.x = 1.2; return q; });
  const med = Medico(s);
  return (t, c) => {
    const k = Math.min(1, Math.max(0, (t - 0.6) / 0.3)); e.position.y = (1 - k * k) * 9; const b = t > 0.9 && t < 1.2 ? Math.sin((t - 0.9) * 10) * 0.12 : 0; e.rotation.z = b * 0.2; e.visible = t > 0.6;
    [tam, fla].forEach((m, i) => { const q = paso(t, 1.75 + i * 0.2, 0.25); m.g.visible = q > 0; pon(m, i ? 1.4 : -1.4, -0.3, i ? -0.25 : 0.25, 0.4 + q * 0.6); m.gesto({risa: 1, ceja: -0.5, ojos: 1.1}, t + i); m.cad.rotation.z = Math.sin(t * 9 + i) * 0.08; });
    const p = Math.sin(t * 20) * 0.35; brazos(tam, -0.75 + p, 0.12, -0.75 - p, -0.12, -0.7, -0.7); brazos(fla, -1.35, 0.42, -1.2, -0.42, -0.9, -0.75 + p * 0.3); palo.forEach((q) => { q.visible = true; });
    baila(f, t, 0, 12); f.g.visible = t > 1.05; pon(f, 0, 0.6, Math.sin(t * 4) * 0.3); f.gesto(APURO, t); g(t);
    pon(med, 0, 1.5); med.g.visible = t < 0.6; med.gesto({risa: 1, ceja: 0.45, ojos: 0.95}, t); brazos(med, 0, -0.4, 0, 0.4); med.cab.rotation.x = Math.sin(t * 16) * 0.14;
    if (t < 0.6) mira(c, 0, 2.4, 6.4, 0, 2.2, 1.5); else if (t < 1.7) mira(c, 0, 2.7, 11.4, 0, 2.5 + b * 0.4); else mira(c, 0, 3, 10.4 - (t - 1.7) * 0.4, 0, 2.75);
  };
};
// 5: la plaza entera
const multitud: Montar = (s) => {
  Plaza(s, {cielo: '#e26d4f', ancho: 8.2}); const f = Troffea(s), v = [0, 1, 2, 3].map((i) => vecino(s, i + 1)), med = Medico(s); const N = 400, C = ['#2f5d7c', '#8a3f5e', '#b9852f', '#4f6f4a', '#9a3b2a', '#6b5a8c'];
  const cu = new THREE.InstancedMesh(new THREE.ConeGeometry(0.42, 1.5, 7), new THREE.MeshStandardMaterial({flatShading: true}), N), ca = new THREE.InstancedMesh(bola(0.33, 1), new THREE.MeshStandardMaterial({color: '#e8b48c', flatShading: true}), N), pe = new THREE.InstancedMesh(new THREE.SphereGeometry(0.36, 7, 4, 0, 6.3, 0, 1.4), new THREE.MeshStandardMaterial({flatShading: true}), N), br = new THREE.InstancedMesh(caja(1.25, 0.14, 0.14), new THREE.MeshStandardMaterial({color: '#f0dcc0', flatShading: true}), N);
  [cu, ca, pe, br].forEach((m) => { m.frustumCulled = false; s.add(m); }); const o = new THREE.Object3D(), P = [...Array(N)].map((_, i) => [((i % 20) - 9.5 + (Math.floor(i / 20) % 2) * 0.5) * 0.76 + Math.sin(i * 12.9) * 0.36, 7.5 - Math.floor(i / 20) * 1.05 + Math.sin(i * 7.7) * 0.45]);
  for (let i = 0; i < N; i++) { cu.setColorAt(i, new THREE.Color(C[(i * 7) % 6])); pe.setColorAt(i, new THREE.Color(['#3a2417', '#f3ead2', '#a8692f', '#e9c46a'][(i * 5) % 4])); }
  return (t, c) => {
    const w = t > 1.95; [cu, ca, pe, br].forEach((m) => { m.visible = w; }); [f, med, ...v].forEach((m) => { m.g.visible = !w; });
    if (!w) { [f, ...v].forEach((m, i) => { baila(m, t, i, 11); pon(m, [0, -1.7, 1.7, -2.6, 2.6][i], [0.4, -0.6, -0.8, -2.3, -2.4][i], Math.sin(t * 3 + i) * 0.4); m.gesto(APURO, t + i); }); pon(med, 0.95, 2.3, 2.75 - paso(t, 0.75, 0.3) * 2.4); med.gesto({ceja: -1, ojos: 1.55, boca: 0.7}, t); brazos(med, 0, -2.4, 0, 2.4, 0, 0); if (t < 0.75) mira(c, 0, 2.3, 8.2, 0, 1.95); else mira(c, 0.7, 2.45, 7, 0.75, 2.15, 1.5); return; }
    const k = (t - 1.95) / 2.05, n = Math.min(N, 90 + Math.floor(paso(t, 1.95, 1.5) * 310));
    for (let i = 0; i < N; i++) { const [x, z] = P[i], q = t * 10 + i * 1.7, y = Math.abs(Math.sin(q)) * 0.32, h = (N - 1 - i) < n ? 1 : 0.0001, r = Math.sin(q) * 0.25; const pone = (m: THREE.InstancedMesh, yy: number, rz: number) => { o.position.set(x, (yy + y) * h, z); o.rotation.set(0, Math.sin(t * 3 + i), rz); o.scale.setScalar(h); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.instanceMatrix.needsUpdate = true; }; pone(cu, 0.75, r * 0.5); pone(ca, 1.72, 0); pone(pe, 1.8, 0); pone(br, 1.25, r * 2.6); }
    mira(c, 0, 6 + k * 7, 15 + k * 5, 0, 1.6, -1);
  };
};
// 6: se prohíbe la música; santuario y zapatos rojos
const santuario: Montar = (s) => {
  const p = new THREE.Group(), q = new THREE.Group(); s.add(p, q); s.background = new THREE.Color('#8fb7c9'); s.fog = new THREE.Fog('#8fb7c9', 20, 60); luces(s, '#fff0d0');
  const su = pieza(new THREE.PlaneGeometry(120, 120), '#7f9a5a', 0, 0, 0, s); su.rotation.x = -Math.PI / 2; Casa(p, -3.4, -3, 0.5, 3, 4.2); Casa(p, 3.4, -3, -0.5, 3, 4.6, '#e6c49a', '#6f3b4a');
  const m = Medico(p, '#5c2230'), v = [0, 4].map((i) => vecino(p, i)), t0 = new THREE.Group(); p.add(t0); const di = [pieza(cil(0.95, 0.95, 0.1, 24), '#b3201d', 0, 0, 0, t0), pieza(cil(0.8, 0.8, 0.1, 24), '#fbf6e6', 0, 0, 0.04, t0)]; di.forEach((z) => { z.rotation.x = Math.PI / 2; }); [-0.3, 0.3].forEach((x) => { const b = pieza(bola(0.17, 1), '#1b1410', x - 0.1, -0.35, 0.12, t0); b.scale.set(1.25, 0.9, 0.5); pieza(caja(0.07, 0.8, 0.06), '#1b1410', x + 0.07, 0.02, 0.12, t0); }); pieza(caja(0.68, 0.17, 0.06), '#1b1410', 0.07, 0.42, 0.12, t0).rotation.z = 0.08; const X = [0.78].map((r) => { const b = pieza(caja(1.75, 0.2, 0.08), '#d8221d', 0, 1.55, 1.75, p); b.rotation.z = r; return b; });
  pieza(caja(1.7, 0.75, 1.3), '#8a5a33', 0, 0.375, -0.3, p);
  // ermita en la colina
  for (let i = 0; i < 9; i++) pieza(bola(4 + (i % 3) * 1.5, 1), '#5f8068', (i - 4) * 6, -0.4, -22 - (i % 2) * 5, s); pieza(caja(3.2, 3, 3), '#efe6d2', 0, 1.5, -5.5, q); const te = new THREE.Shape([new THREE.Vector2(-2, 0), new THREE.Vector2(2, 0), new THREE.Vector2(0, 2)]); pieza(new THREE.ExtrudeGeometry(te, {depth: 3.4, bevelEnabled: false}), '#8c3b2a', 0, 3, -7.2, q); pieza(caja(1, 1.8, 0.1), '#5a3a22', 0, 0.9, -3.97, q); pieza(caja(0.12, 1, 0.12), '#e8c24a', 0, 5.5, -4.2, q); pieza(caja(0.6, 0.12, 0.12), '#e8c24a', 0, 5.65, -4.2, q);
  const d = [Vecino(q, {ropa: '#6b7d3a', falda: '#a8462f', delantal: true, panuelo: '#e9b53a', pelo: '#7a3a1a', melena: true, zapato: '#e01f1f'}), vecino(q, 2, {zapato: '#e01f1f'}), vecino(q, 1, {zapato: '#e01f1f'}), vecino(q, 4, {zapato: '#e01f1f'})];
  return (t, c) => {
    const w = t > 1.75; p.visible = !w; q.visible = w;
    if (!w) { t0.position.set(0, 1.45, 0.75); X[0].scale.x = paso(t, 0.45, 0.18) || 0.001; X[0].position.set(0, 1.45, 0.98); m.g.position.y = 0.75; pon(m, 0, -0.3); m.gesto({ceja: 1, boca: habla(t), ojos: 1.2}, t); m.cab.rotation.y = Math.sin(t * 13) * 0.2; brazos(m, -0.9, -0.55, -0.9, 0.55, -0.4, -0.4); v.forEach((z, i) => { pon(z, i ? 1.9 : -1.9, -0.9, i ? -0.5 : 0.5); z.gesto({ceja: -1, ojos: 1.2, boca: 0.15}, t + i); z.cab.rotation.x = 0.25; brazos(z, 0, -0.15, 0, 0.15); }); mira(c, 0, 2.4, 8.2 - t * 0.3, 0, 2.15); return; }
    const u = t - 1.75, fin = paso(t, 3.5, 0.35); d.forEach((z, i) => { baila(z, t, i, 10); if (fin > 0) { const e = 1 - fin; z.g.position.y *= e; [z.cad, z.cab, z.pi.a, z.pi.b, z.pd.a, z.pd.b].forEach((r) => { r.rotation.x *= e; r.rotation.y *= e; r.rotation.z *= e; }); brazos(z, 0, -0.2 - e * 1.5, 0, 0.2 + e * 1.5); z.cad.rotation.x = Math.sin(t * 6 + i) * 0.03; } pon(z, [-0.75, 0.75, -2.1, 2.1][i], [0.4, 0.2, -0.9, -1][i], 0); z.gesto(fin > 0.5 ? {risa: 1, ceja: -0.6, ojos: 0.9} : APURO, t + i); });
    if (u < 0.85) mira(c, 0, 3, 11.5 - u, 0, 2.6); else if (t < 3.4) mira(c, 0, 0.7, 5, 0, 0.42, 0.3); else mira(c, 0, 2.2, 8.4 - (t - 3.4) * 0.4, 0, 2);
  };
};
// 7: nadie sabe por qué
const misterio: Montar = (s) => {
  Plaza(s, {cielo: '#3a2a5e', suelo: '#6d5f7c', sol: '#c9b0ff'}); const f = Troffea(s), m = Medico(s), Q = [...Array(3)].map((_, i) => { const g = new THREE.Group(); s.add(g); const a = pieza(new THREE.TorusGeometry(0.34, 0.1, 6, 14, Math.PI * 1.35), '#ffd21f', 0, 0.3, 0, g); a.rotation.z = -0.65; pieza(cil(0.1, 0.1, 0.4, 7), '#ffd21f', 0, -0.2, 0, g); pieza(bola(0.12, 1), '#ffd21f', 0, -0.58, 0, g); g.position.set([-0.95, 0.95, 0][i], [3.45, 3.45, 3.3][i], [0, 0, -0.4][i]); return g; });
  return (t, c) => { const k = paso(t, 0.15, 0.3) * (0.9 + Math.sin(t * 5) * 0.1); pon(f, -0.8, 0, 0.3); pon(m, 0.8, 0, -0.3); [f, m].forEach((z, i) => { z.gesto({ceja: -0.8, ojos: 1.2, boca: 0.12}, t + i); brazos(z, -0.4, -0.55 - k * 0.35, -0.4, 0.55 + k * 0.35, -1.2, -1.2); z.cab.rotation.set(0, (i ? -1 : 1) * (t > 1.4 ? 0.35 : 0), (i ? 1 : -1) * 0.14 * k); }); Q.forEach((g, i) => { const e = paso(t, 0.1 + i * 0.14, 0.25); g.scale.setScalar(e * 0.8 || 0.001); g.rotation.y = Math.sin(t * 2.4 + i) * 0.45; g.position.y += Math.sin(t * 3 + i) * 0.002; }); if (t < 1.55) mira(c, 0, 2.4, 8.6 - t * 0.3, 0, 2.45); else mira(c, 0, 2.3, 7.4 - (t - 1.55) * 0.25, 0, 2.5); };
};
// 8: la cena de hoy
const cena: Montar = (s) => {
  s.background = new THREE.Color('#7c3b34'); luces(s, '#ffdca0'); const su = pieza(new THREE.PlaneGeometry(40, 40), '#8a5a3a', 0, 0, 0, s); su.rotation.x = -Math.PI / 2; pieza(caja(16, 9, 0.2), '#a34f42', 0, 4.5, -3.6, s); pieza(caja(1.7, 1.8, 0.1), '#24395e', -1.9, 3.6, -3.45, s); [0, 1.57].forEach((r) => { const b = pieza(caja(r ? 1.9 : 1.8, 0.1, 0.12), '#efe0c0', -1.9, 3.6, -3.4, s); b.rotation.z = r; });
  const ar = new THREE.Group(); ar.position.set(2.1, 0, -2.4); s.add(ar); [0, 1, 2].forEach((i) => pieza(new THREE.ConeGeometry(1.15 - i * 0.28, 1.4, 9), '#2f6b45', 0, 1.2 + i * 0.85, 0, ar)); for (let i = 0; i < 12; i++) pieza(bola(0.09, 1), ['#e9c46a', '#d8332a', '#5fb0d8'][i % 3], Math.sin(i * 2.4) * (0.95 - i * 0.06), 0.85 + i * 0.2, Math.cos(i * 2.4) * (0.95 - i * 0.06), ar); pieza(new THREE.OctahedronGeometry(0.24), '#ffd21f', 0, 3.75, 0, ar);
  pieza(caja(4.6, 0.14, 1.7), '#f6efe0', 0, 1.35, 1.2, s); pieza(caja(4.6, 0.75, 0.05), '#f6efe0', 0, 1, 2.05, s); pieza(bola(0.36, 1), '#b56a2c', 0, 1.62, 1.2, s).scale.set(1.3, 0.75, 1); [-1.5, -0.75, 0.75, 1.5].forEach((x) => { pieza(cil(0.27, 0.2, 0.05, 12), '#ffffff', x, 1.45, 1.5, s); pieza(cil(0.07, 0.05, 0.26, 8), '#a8d8e0', x + 0.33, 1.55, 1.2, s); });
  const ab = Vecino(s, {ropa: '#3f6a8c', pelo: '#b9b4aa', barba: '#dcd8d0'}), r = [Vecino(s, {ropa: '#b3402f', pelo: '#3a2417', melena: true}), Vecino(s, {ropa: '#4f7a4a', pelo: '#a8692f'})], g = sudor(ab.cab);
  return (t, c) => {
    const k = t > 1; if (k) baila(ab, t, 0, 11); else { ab.cad.rotation.z = Math.sin(t * 11) * 0.06; brazos(ab, -0.6, 0.1, -0.6, -0.1, -0.8, -0.8); } pon(ab, 0, -0.5); ab.g.position.y += k ? paso(t, 1, 0.25) * 0.75 : 0; ab.gesto(k ? APURO : {risa: 1}, t); g(t); ab.cab.children.slice(-4).forEach((x) => { x.visible = k; });
    r.forEach((m, i) => { pon(m, i ? 1.75 : -1.75, -0.2, i ? -0.35 : 0.35); m.gesto(t > 1.25 ? {ceja: -1, ojos: 1.5, boca: 0.6} : {risa: 1}, t + i); m.cab.rotation.set(0, t > 1.25 ? (i ? -0.7 : 0.7) * (t > 2.9 ? 0 : 1) : 0, 0); brazos(m, -0.7, 0.1, -0.7, -0.1, -0.7, -0.7); });
    if (t < 1) mira(c, 0, 2.4, 9.4, 0, 2.05); else if (t < 2.9) mira(c, 0, 2.9, 10 - t * 0.2, 0, 2.6); else mira(c, 0, 3.1, 6.2 - (t - 2.9) * 0.5, 0, 3.05);
  };
};
const E: Montar[] = [plaga, primera, contagio, receta, banda, multitud, santuario, misterio, cena];
const T = tiempos as number[][], FPS = 30, N = E.length;
const Subs: React.FC<{i: number}> = ({i}) => {
  const l = guion.lineas[i], t = useCurrentFrame() / FPS, w = l.texto.split(' '), dur = T[i][1] - T[i][0] - l.pausa - 0.1;
  const hab = (x: string) => (/^1518/.test(x) ? 22 : /^400/.test(x) ? 13 : x.length) + 1 + (/[.?!:]$/.test(x) ? 6 : /,$/.test(x) ? 3 : 0);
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
