import React from 'react';
import {AbsoluteFill, Audio, Composition, Sequence, registerRoot, spring, staticFile, useCurrentFrame} from 'remotion';
import '@fontsource/bangers';
import '@fontsource/anton';
import tiempos from './tiempos.json';
import guion from '../guion.json';
import * as THREE from 'three';
import {Barco, Botella, Camion, Escena3D, Exterior, Montar, Municion, Oficial, Oso, Soldado, andar, bola, caja, cil, habla, mira, paso, pieza} from '../../../lib/m3d';

type M = ReturnType<typeof Soldado>;
const brazos = (m: M, ix: number, iz: number, dx: number, dz: number, ib = 0, db = 0) => { m.bi.a.rotation.set(ix, 0, iz); m.bd.a.rotation.set(dx, 0, dz); m.bi.b.rotation.x = ib; m.bd.b.rotation.x = db; };
const saluda = (m: M, k: number) => { m.bd.a.rotation.z = 0.25 + k * 1.75; m.bd.b.rotation.z = k * 1.95; };
const pon = (m: M, x: number, z: number, ry = 0, s = 1) => { m.g.position.set(x, 0, z); m.g.rotation.y = ry; m.g.scale.setScalar(s); return m; };
const G = '#7a6f45';

// 0: fila de soldados con un oso en medio
const fila: Montar = (s) => {
  Exterior(s); const m = [pon(Soldado(s, {bigote: true, pelo: '#3a2417'}), -1.75, 0), pon(Soldado(s, {gorra: 'casco', pelo: '#8a5a2b'}), 1.75, 0)], o = pon(Oso(s, {gorra: true}), 0, 0.1);
  return (t, c) => {
    saluda(o, paso(t, 0.2)); o.bi.a.rotation.z = -0.2; o.gesto({ceja: -0.3, risa: 1, ojos: 1.15}, t + 0.3); o.cab.rotation.z = Math.sin(t * 3) * 0.05;
    m.forEach((q, i) => { q.cab.rotation.y = (i ? -1 : 1) * paso(t, 0.8) * 0.95; q.gesto({ceja: -0.8, boca: t > 0.9 ? 0.9 : 0, ojos: t > 0.9 ? 1.45 : 1}, t + i); brazos(q, 0, -0.12, 0, 0.12); });
    if (t < 2.3) mira(c, 0.2, 1.9, 9.6 - t * 0.5); else mira(c, 0.5, 2.5, 5 - (t - 2.3) * 0.5, 0, 2.65);
  };
};
// 1: encuentran el cachorro
const cachorro: Montar = (s) => {
  Exterior(s, {cielo: '#f7d9a0', suelo: '#d9b274', monte: '#c79a6a'}); const o = pon(Oso(s), 0, 0.6, 0, 0.42), a = pon(Soldado(s, {bigote: true, pelo: '#3a2417'}), -1.35, -0.6, 0.55), b = pon(Soldado(s, {pelo: '#a8692f'}), 1.35, -0.6, -0.55);
  return (t, c) => {
    o.gesto({ceja: -1, ojos: 1.5, risa: t > 3.2 ? 1 : 0}, t); o.cab.rotation.z = Math.sin(t * 2.5) * 0.18; o.g.position.y = t > 3.6 ? Math.abs(Math.sin(t * 9)) * 0.16 : 0; brazos(o, 0, -0.3, 0, 0.3 + (t > 3.6 ? 2 : 0));
    [a, b].forEach((q, i) => { q.cad.rotation.x = 0.35; q.cab.rotation.x = 0.35; q.gesto(t > 3.2 ? {risa: 1, ceja: -0.6, ojos: 1.2} : {ceja: -0.7, boca: 0.45, ojos: 1.35}, t + i); brazos(q, t > 3.2 ? -1.2 : -0.5, -0.2, t > 3.2 ? -1.2 : -0.5, 0.2, -0.6, -0.6); });
    if (t < 1.7) mira(c, 0, 1.7, 7.4 - t * 0.4, 0, 1.45); else if (t < 3.2) mira(c, 0.3, 0.9, 3.5 - (t - 1.7) * 0.25, 0, 0.92, 0.6); else mira(c, -0.4, 1.5, 6.6, 0, 1.4);
  };
};
// 2: crece a golpes
const crece: Montar = (s) => {
  Exterior(s, {cielo: '#e7b7a0', suelo: '#c99b6c', monte: '#a87866'}); const o = Oso(s), m = pon(Soldado(s, {pelo: '#a8692f'}), -1.45, 0, 0.5), bt = Botella(o.cad); bt.position.set(0, 1.5, 1.15); bt.rotation.x = -2.1;
  return (t, c) => {
    const e = 0.45 + paso(t, 2.2, 0.2) * 0.3 + paso(t, 3.05, 0.2) * 0.5; pon(o, 0.45, 0, -0.1, e + Math.sin(Math.min(1, Math.max(0, (t - 2.2) * 3)) * Math.PI) * 0.06);
    brazos(o, -1.55, 0.35, -1.55, -0.35, -0.5, -0.5); o.gesto({ojos: 1.2, ceja: -0.4, boca: 0.5}, t); o.cab.rotation.x = -0.15 + Math.sin(t * 10) * 0.03;
    const w = t > 2.2; m.gesto(w ? {ceja: -1, ojos: 1.5, boca: t > 3.05 ? 1 : 0.5} : {risa: 1}, t); m.cab.rotation.x = w ? -paso(t, 3.05) * 0.35 : 0.2; brazos(m, 0, -0.15 - paso(t, 3.05) * 0.4, 0, 0.15 + paso(t, 3.05) * 0.4);
    if (t < 1.5) mira(c, 0.5, 1.25, 3.7, 0.4, 1.1); else mira(c, 0, 2.3, 11.2, -0.1, 2.35);
  };
};
// 3: el oso levanta a un soldado
const lucha: Montar = (s) => {
  Exterior(s, {cielo: '#f0c27c'}); const o = pon(Oso(s, {gorra: true}), 0, 0), v = Soldado(s, {gorra: 'nada', bigote: true, pelo: '#3a2417'}), p = [pon(Soldado(s, {pelo: '#a8692f'}), -2.1, -1.8, 0.4), pon(Soldado(s, {gorra: 'casco'}), 2.1, -1.8, -0.4)];
  return (t, c) => {
    const k = paso(t, 1.9, 0.35);
    if (t < 1.9) { pon(v, 0.95 + Math.sin(t * 12) * 0.05, 0.95, -2.4); pon(o, -0.5 + Math.sin(t * 12) * 0.05, 0, 0.5); brazos(v, -1.5, -0.1, -1.5, 0.1, -0.3, -0.3); brazos(o, -1.3, 0.1, -1.3, -0.1, -0.3, -0.3); }
    else { pon(o, 0, 0); v.g.rotation.set(0, 0, Math.PI / 2 * k); v.g.position.set(1.2, 0.4 + k * 3.25, 0.1); o.bi.a.rotation.set(0, 0, -2.75 * k); o.bd.a.rotation.set(0, 0, 2.75 * k); o.bi.b.rotation.x = o.bd.b.rotation.x = 0; v.pi.a.rotation.x = Math.sin(t * 16) * 0.7; v.pd.a.rotation.x = -Math.sin(t * 16) * 0.7; brazos(v, Math.sin(t * 15) * 1.2, -0.8, -Math.sin(t * 15) * 1.2, 0.8); }
    o.gesto(t < 1.9 ? {ceja: 0.7, risa: 1} : {risa: 1, ceja: -0.3, ojos: 1.1}, t); v.gesto({ceja: -1, ojos: 1.5, boca: t > 1.9 ? 1 : 0.4}, t); if (t >= 1.9) v.cab.rotation.y = 0;
    p.forEach((q, i) => { q.gesto({boca: habla(t + i), risa: 1}, t); const u = Math.sin(t * 9 + i) * 0.25; brazos(q, 0, -2.5 + u, 0, 2.5 - u); q.g.position.y = Math.abs(Math.sin(t * 8 + i)) * 0.15; });
    if (t < 1.9) mira(c, 0.2, 2.2, 8.4 - t * 0.3, 0.1, 2.1); else mira(c, 0, 2.6, 12.6 - (t - 1.9) * 0.4, 0, 2.95);
  };
};
// 4: puerto y barco
const puerto: Montar = (s) => {
  Exterior(s, {cielo: '#a9d3df', suelo: '#c9b48c', monte: '#8fb0b8'}); const mar = pieza(caja(90, 0.1, 40), '#3f86a6', 0, 0.03, -23.5, s), bq = Barco(s); bq.position.set(1, 0.2, -8.5);
  const o = pon(Oso(s, {gorra: true}), 0.5, 0, 0.3), a = pon(Soldado(s, {bigote: true, pelo: '#3a2417'}), -1.3, 0.2, 0.3), b = pon(Soldado(s, {gorra: 'casco'}), 2.1, -0.5, -0.2);
  return (t, c) => {
    mar.position.y = 0.03 + Math.sin(t * 2) * 0.02; bq.position.y = 0.2 + Math.sin(t * 1.6) * 0.1; bq.rotation.z = Math.sin(t * 1.3) * 0.012;
    const w = t > 2.9; [o, a, b].forEach((q, i) => { if (!w) { andar(q as M, t + i * 0.3, 8, 0.5); q.g.position.z = -2.4 + i * 0.1 + t * 0.7; } else andar(q as M, 0, 0, 0); q.gesto(w ? {ojos: 1.4, ceja: -0.8, boca: 0.3} : {risa: 1}, t + i); });
    const pet = b; if (w) { a.cab.rotation.y = 0.8; pet.cab.rotation.y = -0.8; }
    if (t < 1.6) mira(c, -2.2, 2.6, 11.5 - t * 0.5, 0.6, 3); else if (!w) mira(c, 0.2, 2, 9, 0.3, 1.7); else mira(c, 0.4, 2.3, 7.6, 0.4, 2.3, 0);
  };
};
const cartel = (s: THREE.Scene) => { Exterior(s, {cielo: '#a9d3df', suelo: '#c9b48c', monte: '#8fb0b8'}); pieza(caja(90, 0.1, 40), '#3f86a6', 0, 0.03, -23.5, s); const b = Barco(s); b.position.set(-1, 0.2, -8.5); };
// 5: el oficial no pasa una
const no: Montar = (s) => {
  cartel(s); const m = Oficial(s);
  return (t, c) => { m.gesto({ceja: 1, boca: habla(t), ojos: 1.25}, t); m.cab.rotation.y = Math.sin(t * 13) * 0.22; brazos(m, 0, -0.5, -1.45 + Math.sin(t * 13) * 0.08, 0.15); m.bi.b.rotation.z = 1.2; m.cad.rotation.x = 0.08; mira(c, -0.3, 2.1, 4.7 - paso(t, 0, 0.3) * 0.8, 0, 1.95); };
};
// 6: papeleo en la mesa
const mesa: Montar = (s) => {
  Exterior(s, {cielo: '#cdb98a', suelo: '#b9945e', monte: '#93805a'}); [[2.6, 0.12, 1.1, 0, 1.12]].forEach(([w, h, d, x, y]) => pieza(caja(w, h, d), '#8a5a33', x, y, 1.1, s)); [-1.15, 1.15].forEach((x) => [0.7, 1.5].forEach((z) => pieza(caja(0.12, 1.1, 0.12), '#6d4a25', x, 0.55, z, s)));
  const hoja = pieza(caja(0.75, 0.02, 0.55), '#fbf6e6', 0.15, 1.2, 1.2, s); for (let i = 0; i < 4; i++) pieza(caja(0.5, 0.01, 0.03), '#8c8674', 0.1, 1.215, 1.05 + i * 0.09, s);
  const mk = pieza(cil(0.13, 0.13, 0.012, 12), '#b3201d', 0.36, 1.22, 1.35, s), sello = new THREE.Group(); s.add(sello); pieza(cil(0.15, 0.15, 0.1, 10), '#2b2019', 0, 0, 0, sello); pieza(cil(0.05, 0.05, 0.25), '#8a5a33', 0, 0.16, 0, sello);
  const o = pon(Oso(s), 0.75, -0.1, -0.15), m = pon(Soldado(s, {bigote: true, pelo: '#3a2417'}), -0.95, 0, 0.25), q = pieza(cil(0.24, 0.36, 0.26, 4), G, 0.04, 0.96, 0.05, o.cab); q.scale.set(0.75, 1, 1.35);
  return (t, c) => {
    const g = t > 1.5 ? Math.min(1, (t - 1.5) * 7) : 0; sello.position.set(0.36, 1.27 + (1 - g) * 0.9 + (t > 1.9 ? paso(t, 1.9) * 0.6 : 0), 1.35); mk.visible = t > 1.65; hoja.position.y = 1.2;
    q.position.y = 0.96 + (1 - paso(t, 2.2, 0.3)) * 3; brazos(m, -1.1, 0.1, -1.4 + g * 0.35, -0.35, -0.5, -0.4); brazos(o, -0.9, 0.1, -0.9, -0.1, -0.7, -0.7);
    o.gesto(t > 2.4 ? {risa: 1, ceja: -0.4, ojos: 1.2} : {ceja: -0.6, ojos: 1.2}, t); m.gesto({risa: 1, ceja: 0.4}, t); m.cab.rotation.x = 0.25; o.cab.rotation.x = t < 2.2 ? 0.3 : 0;
    if (t > 1.1 && t < 2.1) mira(c, 0.2, 2.5, 3.1, 0.2, 1.2, 1.2); else mira(c, 0, 2.6, 8.2, 0, 2.15);
  };
};
// 7: el oficial traga
const pasa: Montar = (s) => {
  cartel(s); const m = pon(Oficial(s), -0.75, 0, 0.45), o = pon(Oso(s, {gorra: true}), 1.05, 0.1, -0.35), h = pieza(caja(0.42, 0.55, 0.02), '#fbf6e6', 0, -0.62, 0.3, o.bi.b);
  return (t, c) => { m.gesto({ceja: -1, ojos: 1.45, boca: t > 0.4 ? habla(t) * 0.7 : 0.15}, t); m.cab.rotation.set(-0.12, 0.35 + Math.sin(t * 5) * 0.06, 0); saluda(m, paso(t, 0.7)); o.gesto({risa: 1, ceja: 0.2, ojos: 1.05}, t); brazos(o, -1.35, 0.3, 0, 0.2, -0.3, 0); h.rotation.x = 1.4; o.cab.rotation.y = -0.3; mira(c, 0.1, 2.3, 7.4 - t * 0.3, 0.25, 2.1); };
};
// 8: munición
const carga: Montar = (s) => {
  Exterior(s, {cielo: '#e2a57c', suelo: '#a98a5e', monte: '#7d6a58'}); const k = Camion(s); k.position.set(-2.6, 0, -4.5); k.rotation.y = 0.7;
  const o = Oso(s, {gorra: true}), q = Municion(o.cad), a = pon(Soldado(s, {gorra: 'casco'}), 2, -1.4, -0.5), b = pon(Soldado(s, {gorra: 'casco', bigote: true, pelo: '#3a2417'}), -2.1, -0.6, 0.5), q2 = Municion(b.cad); q.position.set(0, 0.62, 1.05); q2.position.set(0, 0.45, 0.62); q2.scale.setScalar(0.8);
  const gal = [0, 1].map((i) => pieza(caja(0.34, 0.07, 0.06), '#e8c24a', 0, -0.12 - i * 0.12, 0.25, o.bd.a));
  return (t, c) => {
    const asc = t > 4.1; andar(o as M, t, asc ? 0 : 8, 0.5); o.g.position.z = asc ? 0 : -2.6 + t * 0.6; q.visible = !asc; gal.forEach((x) => { x.visible = asc; });
    if (asc) { brazos(o, 0, -0.2, 0, 0); saluda(o, paso(t, 4.2)); } else [o.bi, o.bd].forEach((x, i) => { x.a.rotation.set(-0.75, 0, (i ? -1 : 1) * 0.12); x.b.rotation.set(-0.85, 0, 0); });
    o.gesto({risa: 1, ceja: -0.3, ojos: 1.1}, t); a.gesto({ojos: 1.5, boca: 1, ceja: -0.8}, t); brazos(a, 0, -2.4, 0, 2.4); b.gesto({ceja: -1, boca: 0.5, ojos: 1.2}, t); brazos(b, -0.8, 0.1, -0.8, -0.1, -0.7, -0.7); b.cad.rotation.set(0.15, 0, Math.sin(t * 22) * 0.03);
    if (t < 1.8) mira(c, 0.8, 1.6, 9.4, 0, 1.75); else if (!asc) mira(c, 1.9 - t * 0.2, 1.7, 8.2, 0, 1.95, -0.5); else mira(c, 0.25, 2.5, 6.4 - (t - 4.1) * 0.3, 0.1, 2.55);
  };
};
// 9: escudo
const escudo: Montar = (s) => {
  Exterior(s, {cielo: '#5a7f8f', suelo: '#6d7f68', monte: '#4c6a72'}); const g = new THREE.Group(); s.add(g); g.position.y = 2.1;
  [[1.95, '#8e2f27', 0], [1.75, '#f1e3bd', 0.08]].forEach(([r, k, z]) => { const d = pieza(cil(r as number, r as number, 0.2, 28), k as string, 0, 0, z as number, g); d.rotation.x = Math.PI / 2; });
  const o = Oso(g); o.g.scale.set(0.82, 0.82, 0.35); o.g.position.set(-0.1, -1.5, 0.35); o.g.rotation.y = 0; const pr = new THREE.Group(); o.cad.add(pr); pieza(cil(0.2, 0.2, 1.2, 10), '#c9a13b', 0, 0, 0, pr); pieza(new THREE.ConeGeometry(0.2, 0.5, 10), '#6d6a43', 0, 0.85, 0, pr); pr.position.set(0, 0.65, 1.1); pr.rotation.z = -0.9;
  return (t, c) => { g.rotation.y = (1 - paso(t, 0, 0.7)) * -5 + Math.sin(t * 2) * 0.08; o.gesto({risa: 1, ceja: 0.2}, t + 0.3); brazos(o as M, -1.0, 0.1, -1.0, -0.1, -0.6, -0.6); andar({...o, g: new THREE.Group()} as M, t, 6, 0.4); mira(c, 0, 2, 11.2 - t * 0.35, 0, 2.2); };
};
// 10: el zoo
const zoo: Montar = (s) => {
  Exterior(s, {cielo: '#b9d4d8', suelo: '#7fa05f', monte: '#6b8a74', sol: '#fff2d8'}); pieza(caja(9, 0.5, 0.4), '#9a958a', 0, 0.25, -0.2, s); for (let i = 0; i < 19; i++) pieza(cil(0.035, 0.035, 4.6, 6), '#4a4f52', -4.05 + i * 0.45, 2.7, -0.2, s).visible = Math.abs(i - 9) > 2; pieza(caja(9, 0.08, 0.1), '#4a4f52', 0, 5, -0.2, s);
  const o = pon(Oso(s), 0, -1.6), a = pon(Soldado(s, {ropa: '#46506b', bigote: true, pelo: '#8c8780'}), -1.5, 1, 2.5), b = pon(Soldado(s, {ropa: '#7a4a3a', gorra: 'nada', pelo: '#a39d94'}), 1.5, 1, -2.5);
  return (t, c) => {
    const f = t > 1.8, w = Math.sin(t * 11) * 0.3; o.g.position.y = f ? Math.abs(Math.sin(t * 8)) * 0.16 : 0; brazos(o, 0, f ? -2.4 - w : -0.2, 0, f ? 2.4 + w : 0.2); o.gesto(f ? {risa: 1, ceja: -0.6, ojos: 1.3} : {ceja: -0.9, ojos: 1.05}, t); o.cab.rotation.x = f ? 0 : 0.25;
    [a, b].forEach((q, i) => { q.g.position.z = 1 + (1 - paso(t, 1.2, 0.7)) * 5; q.gesto({boca: habla(t + i), risa: 1}, t); brazos(q, 0, i ? -0.2 : -2.5 + w, 0, i ? 2.5 - w : 0.2); });
    if (t < 1.5) mira(c, 0, 1.9, 8 - t * 0.3, 0, 1.9); else if (t < 3.6) mira(c, 0.2, 2.3, 9.2, 0, 1.7); else mira(c, 0.2, 2.6, 4.6 - (t - 3.6) * 0.15, 0, 2.6, -1.6);
  };
};
// 11: el cabo te mira
const cabo: Montar = (s) => {
  Exterior(s, {cielo: '#f2b84b', suelo: '#c98f3d', monte: '#cf8b45'}); const o = Oso(s, {gorra: true}); [0, 1].forEach((i) => pieza(caja(0.36, 0.07, 0.06), '#e8c24a', 0, -0.12 - i * 0.12, 0.25, o.bd.a));
  return (t, c) => { const k = t > 1.7; o.gesto(k ? {risa: 1, ceja: 0.55, ojos: 1.05} : {risa: 1, ceja: -0.3, ojos: 1.15}, t); o.cab.rotation.z = k ? paso(t, 1.7) * 0.16 : 0; brazos(o, 0, -0.35, k ? -1.5 : 0, k ? -0.12 : 0.3, 0, 0); if (!k) saluda(o, paso(t, 0.1)); else o.bd.b.rotation.set(0, 0, 0); if (!k) mira(c, 0.2, 2.1, 8.6, 0, 2.05); else mira(c, 0, 2.6, 5.9 - (t - 1.7) * 0.25, 0, 2.6); };
};
const E: Montar[] = [fila, cachorro, crece, lucha, puerto, no, mesa, pasa, carga, escudo, zoo, cabo];
const T = tiempos as number[][], FPS = 30, N = E.length;
const Subs: React.FC<{i: number}> = ({i}) => {
  const l = guion.lineas[i], t = useCurrentFrame() / FPS, w = l.texto.split(' '), dur = T[i][1] - T[i][0] - l.pausa - 0.1;
  const hab = (x: string) => (/19\d\d/.test(x) ? 32 : x.length) + 1 + (/[.?!:]$/.test(x) ? 6 : /,$/.test(x) ? 3 : 0);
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
const TOTAL = Math.ceil((T[N - 1][1] + 0.7) * FPS);
const Short: React.FC = () => <AbsoluteFill><Audio src={staticFile('voz.wav')} /><Audio src={staticFile('fondo.wav')} volume={0.35} />{E.map((m, i) => {
  const a = Math.round(T[i][0] * FPS), b = i < N - 1 ? Math.round(T[i + 1][0] * FPS) : TOTAL, l = guion.lineas[i];
  return <Sequence key={i} from={a} durationInFrames={b - a}><Escena3D montar={m} /><Rotulo x={l.rotulo} c={l.color} ya={!i} /><Subs i={i} /></Sequence>;
})}</AbsoluteFill>;
registerRoot(() => <Composition id="Short" component={Short} width={1080} height={1920} fps={30} durationInFrames={TOTAL} />);
