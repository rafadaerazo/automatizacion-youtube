import React from 'react';
import {AbsoluteFill, Audio, Composition, Sequence, registerRoot, spring, staticFile, useCurrentFrame} from 'remotion';
import '@fontsource/bangers';
import '@fontsource/anton';
import tiempos from './tiempos.json';
import guion from '../guion.json';
import * as THREE from 'three';
import {Abeto, Alambrada, Cartel, Escena3D, Fusil, Montar, Municion, Nevada, Sacos, Soldado1914, Tijeras, andar, bola, caja, cil, habla, mira, paso, pieza} from '../../../lib/m3d';

type M = ReturnType<typeof Soldado1914>;
const pon = (m: M, x: number, z: number, ry = 0, y?: number) => { m.g.position.set(x, y ?? m.g.position.y, z); m.g.rotation.y = ry; return m; };
const brazos = (m: M, ix: number, iz: number, dx: number, dz: number, ib = 0, db = 0) => { m.bi.a.rotation.set(ix, 0, iz); m.bd.a.rotation.set(dx, 0, dz); m.bi.b.rotation.set(ib, 0, 0); m.bd.b.rotation.set(db, 0, 0); };
const sienta = (m: M) => { [m.pi, m.pd].forEach((q, i) => { q.a.rotation.set(-1.45, 0, i ? 0.16 : -0.16); q.b.rotation.x = 1.45; }); };
const SUSTO = {ceja: -1, ojos: 1.45, boca: 0.35};
const ingles = (s: THREE.Object3D, z = {}) => Soldado1914(s, {bando: 'ingles', ...z}), aleman = (s: THREE.Object3D, z = {}) => Soldado1914(s, {bando: 'aleman', ...z});
/** Estira un brazo hacia un punto de la escena y deja ahí la mano (y lo que lleve). */
const V = new THREE.Vector3(), Q = new THREE.Quaternion();
const alcanza = (m: M, q: M['bi'], x: number, y: number, z: number, o: THREE.Object3D) => { m.g.updateWorldMatrix(true, true); const h = q.a.getWorldPosition(new THREE.Vector3()); V.set(x, y, z).sub(h).normalize(); o.position.copy(h).addScaledVector(V, 0.86); m.cad.getWorldQuaternion(Q); V.applyQuaternion(Q.invert()); q.a.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), V); q.b.rotation.set(0, 0, 0); };
/** Greñas para la peluquería: mechones que se pueden ir quitando. */
const grenas = (m: M, c = '#c99a4a') => [...Array(12)].map((_, i) => { const a = -0.35 + (i / 11) * (Math.PI + 0.7), b = pieza(new THREE.ConeGeometry(0.17, 0.62, 5), c, Math.cos(a) * 0.5, 0.45 + Math.max(0, Math.sin(a)) * 0.42 - (i < 2 || i > 9 ? 0.12 : 0), i % 2 ? 0.08 : -0.12, m.cab); b.rotation.z = a - Math.PI / 2 + (i < 2 ? -0.6 : i > 9 ? 0.6 : 0); return b; });
const babero = (m: M) => { pieza(cil(0.2, 0.62, 0.72, 12), '#f7f4ec', 0, 0.42, 0.03, m.cad); pieza(cil(0.23, 0.2, 0.1, 12), '#b3201d', 0, 0.79, 0.02, m.cad); };
/** Mechones que caen al cortar. */
const caen = (s: THREE.Object3D, x: number, y: number, z: number) => { const h = [0, 1, 2, 3, 4].map(() => pieza(new THREE.ConeGeometry(0.07, 0.26, 4), '#c99a4a', 0, 0, 0, s)); return (t: number) => h.forEach((m, i) => { const k = (t * 1.1 + i * 0.21) % 1; m.position.set(x + Math.sin(i * 4) * 0.14 + k * 0.05, y - k * k * 1.7, z + 0.3); m.rotation.set(k * 6, i, k * 8 + i); }); };
const notas = (s: THREE.Object3D, c: string) => { const g = [...Array(6)].map(() => { const q = new THREE.Group(); s.add(q); const a = pieza(bola(0.13, 1), c, 0, 0, 0, q); a.scale.set(1.25, 0.9, 0.6); pieza(caja(0.045, 0.5, 0.045), c, 0.13, 0.25, 0, q); pieza(caja(0.2, 0.08, 0.045), c, 0.22, 0.46, 0, q); q.traverse((m) => { if (m instanceof THREE.Mesh) { m.castShadow = false; (m.material as THREE.MeshStandardMaterial).emissive.set(c); (m.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.6; } }); return q; }); return (t: number, y0 = 2.5) => g.forEach((q, i) => { const k = (t * 0.55 + i / 6) % 1; q.visible = t > 0; q.position.set((i - 2.5) * 0.62 + Math.sin(t * 3 + i) * 0.15, y0 + k * 1.7, 0.6); q.rotation.z = Math.sin(t * 4 + i) * 0.25; q.scale.setScalar(Math.sin(k * Math.PI) * 1.1 + 0.001); }); };

// 0: el corte de pelo, y de pronto se ve dónde están
const corte: Montar = (s) => {
  const n = Nevada(s), a = aleman(s, {gorro: false}), i = ingles(s, {bigote: true}), g = grenas(a), tj = Tijeras(s), cae = caen(s, 0.0, 2.2, 0.35); babero(a); tj.g.scale.setScalar(1.35);
  Municion(s).position.set(0.45, 0.25, -0.05); Sacos(s, -3.4, 9, 3); [-3.3, 1.2].forEach((x) => Alambrada(s, x, -2.3, 3));
  const mi = [ingles(s, {pelo: '#a8692f'}), aleman(s), aleman(s, {bigote: true}), ingles(s)], f = Fusil(s), f2 = Fusil(s); f.position.set(-1.75, 0.75, 0.6); f.rotation.set(-1.25, 0.3, 0); f2.position.set(1.95, 0.75, 0.5); f2.rotation.set(-1.25, -0.3, 0);
  return (t, c) => {
    n(t); cae(t); sienta(a); pon(a, 0.5, 0, -0.08, -0.42); a.gesto({...SUSTO, boca: 0.12}, t + 0.5); a.cab.rotation.set(0, Math.sin(t * 2.4) * 0.12, Math.sin(t * 5) * 0.05); g.forEach((m, k) => { m.visible = k > t * 1.4; });
    pon(i, -0.86, 0, 0.12, 0); i.cad.rotation.x = 0.1; brazos(i, -0.9, -0.2, 0, 0, -0.8, 0); alcanza(i, i.bd, 0.1, 2.35 + Math.sin(t * 4.5) * 0.06, 0.62, tj.g); tj.g.rotation.set(0, 0, -1.25); tj.abre(0.1 + Math.abs(Math.sin(t * 9)) * 0.38); i.gesto({risa: 1, ceja: -0.3, ojos: 1.05}, t); i.cab.rotation.set(0.12, 0.1, Math.sin(t * 4.5) * 0.07);
    const w = t > 2.35; mi.forEach((m, k) => { m.g.visible = w; pon(m, [-2.35, 2.45, 1.45, -1.5][k], [-1.2, -1.1, -2, -1.9][k], [0.8, -0.8, -0.35, 0.35][k], 0); m.gesto({ceja: -0.6, ojos: 1.25, boca: 0.3}, t + k); m.cab.rotation.z = Math.sin(t * 3 + k) * 0.1; brazos(m, -0.25, -0.12, -0.25, 0.12, -0.5, -0.5); });
    if (!w) mira(c, -0.1, 2.25, 7.4 - t * 0.3, -0.1, 1.9); else mira(c, 0, 3.0, 10.2 + (t - 2.35) * 0.5, 0, 1.95);
  };
};
// 1: Nochebuena en la trinchera alemana
const velas: Montar = (s) => {
  const n = Nevada(s, {cielo: '#1f3566', suelo: '#8fa9d6', sol: '#9db8ff', luz: 0.5, copos: 70}), v = [aleman(s, {bigote: true}), aleman(s, {pelo: '#7a4a26'}), aleman(s, {piel: '#d9a27c'})], nt = notas(s, '#ffd36b'); Sacos(s, 0.9, 9, 3);
  const ab = [Abeto(s, -1.3, 1.05, 0.9, 0.95), Abeto(s, 1.3, 1.05, 0.9, 0.95), Abeto(s, -3.1, 1.05, 0.7, 0.9), Abeto(s, 3.1, 1.05, 0.7, 0.9)], L = [-1.2, 1.2].map((x) => { const l = new THREE.PointLight('#ffb347', 0, 9, 1.4); l.position.set(x, 2.1, 2.4); s.add(l); return l; });
  const lu = pieza(bola(0.9), '#fff3c4', -2.6, 8.2, -20, s), ml = lu.material as THREE.MeshStandardMaterial; ml.emissive.set('#fff3c4'); ml.fog = false;
  return (t, c) => {
    n(t); const luz = paso(t, 0.7, 1.2); ab.forEach((f, k) => f.forEach((m, j) => { const e = paso(t, 0.6 + k * 0.12 + j * 0.09, 0.15); m.scale.set(e || 0.001, (1.6 + Math.sin(t * 13 + j * 2) * 0.35) * e || 0.001, e || 0.001); })); L.forEach((l, k) => { l.intensity = luz * (9 + Math.sin(t * 11 + k * 2) * 1.2); });
    const ca = t > 2.45; v.forEach((m, k) => { pon(m, [0, -0.98, 0.98][k] * (ca ? 1 : 0.85), k ? -0.45 : 0, k ? (k > 1 ? -0.15 : 0.15) : 0, -0.32); m.cad.rotation.z = Math.sin(t * 3.2) * (ca ? 0.13 : 0.03); m.cab.rotation.set(ca ? -0.12 : 0, 0, Math.sin(t * 3.2) * 0.1); m.gesto(ca ? {boca: 0.35 + Math.abs(Math.sin(t * 6 + k * 0.4)) * 0.65, ojos: 0.9, ceja: -0.7, risa: 0.3} : {risa: 1, ceja: -0.4}, t + k); brazos(m, -0.5, -0.2, -0.5, 0.2, -1.4, -1.4); });
    nt(t - 2.45, 2.75); if (!ca) mira(c, 0, 2.7, 9.6 - t * 0.35, 0, 2.35); else mira(c, 0.1, 2.35, 7.7 - (t - 2.45) * 0.3, 0, 2.45);
  };
};
// 2: los ingleses contestan
const coro: Montar = (s) => {
  const n = Nevada(s, {cielo: '#2a2c5a', suelo: '#9aa6d6', sol: '#c0c8ff', luz: 0.62, copos: 70}), v = [ingles(s, {bigote: true}), ingles(s, {pelo: '#a8692f'}), ingles(s, {piel: '#d59c74', pelo: '#20160f'})], nt = notas(s, '#ff9d5c'); Sacos(s, 1.05, 9, 3); [-2.0, 2.0].forEach((x) => { const f = pieza(cil(0.16, 0.16, 0.36, 8), '#ffcf66', x, 1.35, 1.1, s); (f.material as THREE.MeshStandardMaterial).emissive.set('#ffae30'); pieza(cil(0.2, 0.2, 0.06, 8), '#3a3a34', x, 1.56, 1.1, s); });
  const l = new THREE.PointLight('#ffb060', 24, 9, 1.4); l.position.set(0, 1.9, 3); s.add(l);
  return (t, c) => {
    n(t + 3); const k = t > 0.85; v.forEach((m, i) => { pon(m, [0, -0.98, 0.98][i], i ? -0.4 : 0, 0, -0.32); m.cad.rotation.z = k ? Math.sin(t * 6) * 0.12 : 0; m.cab.rotation.set(k ? -0.14 : 0, k ? 0 : [0, 0.55, -0.55][i], k ? Math.sin(t * 6) * 0.1 : 0); m.gesto(k ? {boca: 0.4 + Math.abs(Math.sin(t * 8 + i)) * 0.6, ceja: -0.8, ojos: 1.05, risa: 0.6} : {ceja: -0.9, ojos: 1.4, boca: 0.1}, t + i + 0.4); if (i || !k) brazos(m, -0.5, -0.2, -0.5, 0.2, -1.4, -1.4); else brazos(m, 0, -2.3 + Math.sin(t * 12) * 0.35, 0, 2.3 - Math.sin(t * 12) * 0.35, 0, 0); });
    nt(t - 0.85, 2.85); if (!k) mira(c, 0, 2.3, 7.2, 0, 2.15); else mira(c, -0.1, 2.5, 8.4 - (t - 0.85) * 0.4, 0, 2.4);
  };
};
// 3: el público alemán
const otra: Montar = (s) => { const n = Nevada(s, {cielo: '#1f3566', suelo: '#8fa9d6', sol: '#c4d2ff', luz: 0.75}), m = aleman(s, {bigote: true}); Sacos(s, 1.0, 9, 3); const l = new THREE.PointLight('#ffb347', 22, 9, 1.4); l.position.set(0.6, 2, 3.2); s.add(l); return (t, c) => { n(t); pon(m, 0, 0, 0, -0.25 + Math.abs(Math.sin(t * 11)) * 0.12); m.gesto({ceja: -0.9, ojos: 1.35, boca: 0.45 + habla(t) * 0.55, risa: 0.9}, t + 0.3); const p = Math.abs(Math.sin(t * 15)) * 0.3; brazos(m, -1.35, 0.42 - p, -1.35, -0.42 + p, -0.75, -0.75); m.cab.rotation.z = Math.sin(t * 11) * 0.08; mira(c, 0.1, 2.35, 5.2 - paso(t, 0, 0.25) * 0.6, 0.05, 2.25); }; };
// 4: salen y se cambian cosas
const salen: Montar = (s) => {
  const n = Nevada(s, {cielo: '#f3c9a0', suelo: '#f2ebe6', sol: '#ffe0b0'}), I = [ingles(s, {bigote: true}), ingles(s, {pelo: '#a8692f'}), ingles(s, {pelo: '#20160f'})], A = [aleman(s), aleman(s, {bigote: true, pelo: '#7a4a26'}), aleman(s, {piel: '#d9a27c'})]; [-3.6, 1.6].forEach((x) => Alambrada(s, x, -4, 3));
  const caj = pieza(caja(0.36, 0.26, 0.14), '#b3201d', 0, -0.45, 0.16, I[0].bd.b), ci = pieza(caja(0.28, 0.1, 0.15), '#f6efe0', 0, -0.3, 0.16, I[0].bd.b), sal = pieza(cil(0.12, 0.12, 0.62, 8), '#9a3f2a', 0, -0.45, 0.16, A[0].bi.b); sal.rotation.z = 1.4; const b = pieza(cil(0.2, 0.2, 0.06, 16), '#f0c63c', 0, 0, 0, s); b.rotation.x = Math.PI / 2; const ag = [-1, 1].map((k) => pieza(cil(0.035, 0.035, 0.09, 6), '#6b4d10', k * 0.055, 0, 0.0, s)); ag.forEach((h) => { h.rotation.x = Math.PI / 2; });
  return (t, c) => {
    n(t); const w = t < 1.3, bt = t > 2.95;
    [...I, ...A].forEach((m, k) => { const al = k > 2, q = k % 3; m.g.visible = !bt || !q; if (w) { andar(m, t + k * 0.2, 9, 0.6); const e = t * 0.75; pon(m, (al ? 1 : -1) * ([2.0, 2.5, 1.6][q] - e), [0.6, -0.9, -2.2][q], al ? -1.1 : 1.1); brazos(m, 0, -0.3, 0, al ? 0.3 : 2.4 + Math.sin(t * 12 + k) * 0.3); m.gesto({risa: 1, ceja: -0.6, ojos: 1.2}, t + k); } else { [m.pi, m.pd].forEach((z) => { z.a.rotation.x = 0; z.b.rotation.x = 0; }); m.cad.rotation.z = 0; pon(m, (al ? 1 : -1) * [0.78, 1.75, 1.35][q], [0, -1.7, -3][q], (al ? -1 : 1) * (bt ? 0.5 : 0.75), Math.abs(Math.sin(t * 6 + k)) * 0.03); brazos(m, -0.3, -0.15, -0.3, 0.15, -0.6, -0.6); m.gesto({risa: 1, ceja: -0.5, ojos: 1.1}, t + k); m.cab.rotation.z = Math.sin(t * 4 + k) * 0.09; } });
    caj.visible = ci.visible = sal.visible = !w && !bt; if (!w && !bt) { const e = Math.sin(t * 7) * 0.07; brazos(I[0], -0.2, -0.15, -1.25 + e, -0.05, -0.3, -0.25); brazos(A[0], -1.25 - e, 0.05, -0.2, 0.15, -0.25, -0.3); }
    b.visible = bt; ag.forEach((h, k) => { h.visible = bt; h.position.set(0 + (k ? 1 : -1) * 0.06, 1.93 + Math.sin(t * 5) * 0.03, 0.88); }); if (bt) { b.position.set(0, 1.93 + Math.sin(t * 5) * 0.03, 0.85); b.scale.setScalar(paso(t, 2.95, 0.2) || 0.001); brazos(I[0], -0.2, -0.15, -1.45, -0.35, -0.3, -0.5); brazos(A[0], -1.45, 0.35, -0.2, 0.15, -0.5, -0.3); I[0].gesto({ceja: -1, ojos: 1.35, risa: 1}, t); A[0].gesto({ceja: -1, ojos: 1.5, boca: 0.75}, t + 1); }
    if (w) mira(c, 0, 2.5, 9.6 - t * 0.3, 0, 1.75); else if (!bt) mira(c, 0, 2.1, 7.4 - (t - 1.3) * 0.25, 0, 1.75); else mira(c, 0, 2.2, 5.6 - (t - 2.95) * 0.3, 0, 2.08);
  };
};
// 5: la peluquería, con cola y todo
const pelu: Montar = (s) => {
  const n = Nevada(s, {cielo: '#8fd0c8', suelo: '#e6f2ee'}), a = aleman(s, {gorro: false}), i = ingles(s, {bigote: true}), g = grenas(a), tj = Tijeras(s), cae = caen(s, -0.02, 2.2, 0.35), co = [0, 1, 2].map((k) => aleman(s, {gorro: false, pelo: ['#7a4a26', '#c99a4a', '#3a2417'][k], bigote: k === 1})); co.forEach((m, k) => grenas(m, ['#7a4a26', '#c99a4a', '#3a2417'][k])); babero(a); tj.g.scale.setScalar(1.35);
  Municion(s).position.set(-0.55, 0.25, -0.05); const p = new THREE.Group(); s.add(p); p.position.set(-1.72, 0, -0.5); pieza(cil(0.2, 0.2, 2.5, 14), '#f7f4ec', 0, 1.25, 0, p); const ra = [...Array(7)].map((_, k) => { const r = pieza(new THREE.TorusGeometry(0.2, 0.055, 5, 14), k % 2 ? '#24507a' : '#c9302a', 0, 0, 0, p); r.rotation.set(Math.PI / 2, 0.45, 0); return r; }); [0.05, 2.5].forEach((y) => pieza(cil(0.27, 0.27, 0.14, 14), '#e8c24a', 0, y, 0, p)); pieza(bola(0.22), '#e8c24a', 0, 2.72, 0, p);
  const mechon = [-0.25, 0.05, 0.3].map((r) => { const m = pieza(new THREE.ConeGeometry(0.07, 0.5, 5), '#c99a4a', r * 0.6, 1.15, 0, a.cab); m.rotation.z = -r * 1.6; return m; });
  return (t, c) => {
    n(t); const f = t > 2.1; cae(t); ra.forEach((r, k) => { r.position.y = 0.2 + ((k * 0.33 + t * 0.6) % 2.25); }); sienta(a); pon(a, -0.55, 0.1, 0.1, -0.42); g.forEach((m, k) => { m.visible = !f && k > 3 + t * 3; }); mechon.forEach((m) => { m.visible = f; m.rotation.x = Math.sin(t * 14) * 0.12; });
    pon(i, 0.82, 0, -0.12, 0); i.cad.rotation.x = 0.1; brazos(i, 0, 0, -0.8, 0.3, 0, -0.7); alcanza(i, i.bi, -0.1, 2.5 + Math.sin(t * 6.5) * 0.06, 0.62, tj.g); tj.g.rotation.set(0, 0, 1.25); tj.abre(0.1 + Math.abs(Math.sin(t * 13)) * 0.38); i.gesto({risa: 1, ceja: f ? -0.9 : 0.35, ojos: 1.05}, t); i.cab.rotation.set(0.1, -0.1, Math.sin(t * 6) * 0.08);
    co.forEach((m, k) => { pon(m, 1.75 + k * 0.5, -1.3 - k * 1.1, -0.55, Math.abs(Math.sin(t * 5 + k)) * 0.03); m.g.visible = !f; m.gesto({ojos: 1.2, ceja: -0.5, boca: 0.15}, t + k); m.cab.rotation.z = Math.sin(t * 3 + k) * 0.12; brazos(m, -0.6, 0.15, -0.6, -0.15, -1.5, -1.5); }); a.gesto(f ? {ceja: -1, ojos: 1.55, boca: 0.2} : {...SUSTO, boca: 0.1}, t); a.cab.rotation.set(0, f ? Math.sin(t * 7) * 0.16 : 0, 0);
    if (!f) mira(c, 0.15, 2.5, 9.0 - t * 0.35, 0.12, 1.85); else mira(c, -0.4, 2.15, 5.2 - (t - 2.1) * 0.3, -0.28, 2.1);
  };
};
// 6: en otras zonas seguía la guerra, y los jefes echan humo
const w0 = (t: number) => t < 1.72;
const jefes: Montar = (s) => {
  const n = Nevada(s, {cielo: '#6b4a5e', suelo: '#b9aab8', sol: '#ffb890', luz: 0.75, copos: 50}), p = new THREE.Group(), q = new THREE.Group(); s.add(p, q); Sacos(p, 1.2, 9, 3); const v = [ingles(p), ingles(p, {pelo: '#a8692f', bigote: true})], ex = [0, 1, 2].map((k) => { const m = pieza(bola(1.1, 1), '#ff9a3c', [-2.4, 2.2, 0.2][k], 1.3, [-9, -10, -12][k], p), e = m.material as THREE.MeshStandardMaterial; e.emissive.set('#ff7a1c'); m.castShadow = false; return m; });
  pieza(caja(14, 8, 0.2), '#6d4b33', 0, 4, -2.2, q); for (let i = 0; i < 9; i++) pieza(caja(0.08, 8, 0.05), '#553825', -4 + i, 4, -2.07, q); pieza(caja(3.6, 1.15, 0.06), '#e9dcb8', 0, 3.2, -2.0, q); for (let i = 0; i < 7; i++) { const r = pieza(caja(0.36, 0.07, 0.05), '#c9302a', -0.85 + i * 0.28, 3.4 + Math.sin(i * 1.9) * 0.15, -1.95, q); r.rotation.z = Math.cos(i * 1.9) * 0.7; } pieza(caja(4.2, 0.16, 1.2), '#8a5a33', 0, 1.0, 1.15, q); pieza(caja(4.2, 0.9, 0.08), '#74492a', 0, 0.5, 1.7, q);
  const J = [ingles(q, {jefe: true, bigote: true, pelo: '#b9b4aa', piel: '#ee9a7c'}), aleman(q, {jefe: true, bigote: true, pelo: '#b9b4aa', piel: '#ee9a7c'})], hu = [...Array(16)].map(() => { const m = pieza(bola(0.13, 1), '#ffffff', 0, 0, 0, q); m.castShadow = false; return m; });
  return (t, c) => {
    n(t); const w = w0(t); p.visible = w; q.visible = !w; s.children.forEach((x) => { if (x instanceof THREE.Mesh && x.geometry.type === 'IcosahedronGeometry') x.visible = w; });
    if (w) { v.forEach((m, k) => { const e = Math.sin(t * 26 + k) * 0.03; pon(m, k ? 0.72 : -0.72, 0.1, k ? -0.2 : 0.2, -0.72 + e); m.cab.rotation.set(0.12, 0, e * 2); m.gesto({ceja: -1, ojos: 1.55, boca: 0.45}, t + k); brazos(m, 0, -2.35, 0, 2.35, 0, 0); m.bi.b.rotation.z = 1.7; m.bd.b.rotation.z = -1.7; }); ex.forEach((m, k) => { const e = (t * 1.5 + k * 0.37) % 1; m.scale.setScalar(Math.sin(e * Math.PI) * 1.5 + 0.001); }); mira(c, Math.sin(t * 40) * 0.03, 2.3, 7.6, 0, 1.95); return; }
    const u = t - 1.72; J.forEach((m, k) => { pon(m, k ? 0.82 : -0.82, 0, k ? -0.22 : 0.22, 0); m.gesto({ceja: 1.25, ojos: 0.85, boca: 0.05}, t + k); m.gorro.position.y = 0.1; m.gorro.rotation.x = -0.1; m.cab.rotation.set(0.06, Math.sin(t * 9 + k * 3) * 0.28, 0); const g = Math.max(0, Math.sin(t * 9)) * 0.35; brazos(m, -0.85 - g, 0.05, -0.85 - g, -0.05, -0.75, -0.75); });
    hu.forEach((m, k) => { const e = (t * 1.5 + (k % 4) / 4) % 1, j = k < 8 ? -0.82 : 0.82, l = k % 8 < 4 ? -1 : 1; m.position.set(j + l * (0.55 + e * 0.38), 2.45 + e * 0.8, 0); m.scale.setScalar(0.5 + e * 1.2); (m.material as THREE.MeshStandardMaterial).transparent = true; (m.material as THREE.MeshStandardMaterial).opacity = 0.9 * (1 - e); }); mira(c, 0, 2.3, 7.4 - u * 0.4, 0, 2.15);
  };
};
// 7: tres tiros al aire y un cartel
const TIROS = [2.0, 2.3, 2.6];
const tiros: Montar = (s) => {
  const n = Nevada(s, {cielo: '#b9c7d6', suelo: '#e6ecf1', sol: '#fff4e4'}), m = ingles(s, {jefe: true, bigote: true}), v = [ingles(s), ingles(s, {pelo: '#a8692f'})], b = Sacos(s, 0.2, 9, 3), ca = Cartel(s, ['MERRY', 'CHRISTMAS'], 2.5, 1.15, '#f6efe0', '#b3201d', false); [-3.6, 1.7].forEach((x) => Alambrada(s, x, -3.4, 3)); void b;
  const pi = new THREE.Group(); m.bd.b.add(pi); pi.position.set(0, -0.44, 0.04); pieza(caja(0.08, 0.34, 0.09), '#2b2f33', 0, -0.16, 0, pi); pieza(caja(0.07, 0.1, 0.2), '#5a3a22', 0, 0, 0.1, pi); const fu = pieza(bola(0.24, 0), '#ffd23c', 0, -0.52, 0, pi); (fu.material as THREE.MeshStandardMaterial).emissive.set('#ff9a1c'); fu.castShadow = false;
  return (t, c) => {
    n(t); const e = paso(t, 0.55, 0.45), k = t > 2.95; pon(m, 0, -0.15 + e * 0.35, 0, -0.45 + e * 1.55); m.gesto(k ? {risa: 1, ceja: -0.5, ojos: 1.1} : {ceja: 0.4, ojos: 1.05, boca: 0.1}, t); const ti = TIROS.find((x) => t >= x && t < x + 0.12), r = TIROS.reduce((a, x) => a + (t >= x ? Math.exp(-(t - x) * 14) : 0), 0);
    if (!k) brazos(m, 0, -0.25, 0, t > 1.4 ? 0.25 + paso(t, 1.4, 0.25) * 2.75 - r * 0.25 : 0.25); else brazos(m, 0, -1.95, 0, 1.95); if (k) { m.bi.b.rotation.z = -0.9; m.bd.b.rotation.z = 0.9; } pi.visible = !k; fu.visible = ti !== undefined; fu.rotation.z = t * 40; m.cad.rotation.z = r * 0.04; m.cab.rotation.set(!k && t > 1.5 ? -0.12 : 0, 0, k ? Math.sin(t * 5) * 0.06 : 0);
    ca.visible = k; const z = paso(t, 2.95, 0.22); ca.position.set(0, 4.55 - (1 - z) * 1.2, 0.35); ca.rotation.z = Math.sin(t * 4) * 0.03; ca.scale.setScalar(z || 0.001);
    v.forEach((h, i) => { pon(h, i ? 1.25 : -1.25, -0.7, i ? -0.3 : 0.3, -0.45); h.cab.rotation.set(-0.15, i ? -0.3 : 0.3, 0); h.gesto(k ? {risa: 1, ceja: -0.4} : {ceja: -0.9, ojos: ti !== undefined ? 1.6 : 1.25, boca: 0.3}, t + i); brazos(h, 0, -0.15, 0, 0.15); }); const x = r * 0.04;
    if (t < 1.35) mira(c, 0, 2.6, 9.6 - t * 0.3, 0, 2.5); else if (!k) mira(c, x, 3.1, 7.4 + x, 0, 3.35 + x); else mira(c, 0, 3.4, 9.2 - (t - 2.95) * 0.3, 0, 3.55);
  };
};
// 8: "gracias", y cada uno a su trinchera
const gracias: Montar = (s) => {
  const n = Nevada(s, {cielo: '#c9b7a6', suelo: '#efe8e2', sol: '#ffe6c4'}), m = aleman(s, {jefe: true, bigote: true}), b = Sacos(s, 0.2, 9, 3), ca = Cartel(s, ['THANK YOU'], 2.5, 0.95, '#ffffff', '#24507a', false), h = [aleman(s, {pelo: '#7a4a26'}), aleman(s)], fs = [-1.05, 0, 1.05].map(() => Fusil(s)); void b; const dia = new THREE.Color('#c9b7a6'), gris = new THREE.Color('#4a5360'), L = s.children.filter((x) => x instanceof THREE.Light) as THREE.Light[], I = L.map((l) => l.intensity);
  return (t, c) => {
    n(t); const w = t > 1.72, u = t - 1.72, k = w ? paso(t, 1.72, 0.5) : 0; (s.background as THREE.Color).copy(dia).lerp(gris, k); s.fog!.color.copy(s.background as THREE.Color); L.forEach((l, i) => { l.intensity = I[i] * (1 - k * 0.45); });
    const y = w ? 1.1 - paso(t, 1.8, 0.3) * 1.65 : 1.1; pon(m, 0, w ? 0.2 - k * 0.7 : 0.2, 0, y); if (!w) { brazos(m, 0, -1.95, 0, 1.95); m.bi.b.rotation.z = -0.9; m.bd.b.rotation.z = 0.9; } else brazos(m, -0.9, 0.2, -0.9, -0.2, -0.7, -0.7); m.gesto(w ? {ceja: 0.7, ojos: 1, boca: 0.08} : {risa: 1, ceja: -0.6, ojos: 1.1}, t); m.cad.rotation.x = !w && t > 1.05 ? Math.sin(Math.min(1, (t - 1.05) / 0.55) * Math.PI) * 0.3 : 0;
    ca.visible = !w; const z = paso(t, 0.12, 0.25); ca.position.set(0, 4.45 - (1 - z) * 1.2, 0.35); ca.rotation.z = Math.sin(t * 4) * 0.03; ca.scale.setScalar(z || 0.001); h.forEach((q, i) => { pon(q, i ? 1.15 : -1.15, w ? -0.5 : -0.7, w ? 0 : i ? -0.3 : 0.3, w ? -0.55 : -0.45); q.gesto(w ? {ceja: 0.7, ojos: 1, boca: 0.08} : {risa: 1, ceja: -0.4}, t + i); brazos(q, w ? -0.9 : 0, w ? 0.2 : -0.15, w ? -0.9 : 0, w ? -0.2 : 0.15, w ? -0.7 : 0, w ? -0.7 : 0); });
    fs.forEach((f, i) => { f.visible = w && u > 0.25; f.position.set([-1.15, 0, 1.15][i] + 0.12, 0.75 + paso(t, 1.97, 0.2) * 0.72, 0.25); f.rotation.set(-0.35, -1.0, 0); }); if (!w) mira(c, 0, 3.3, 9.1 - t * 0.25, 0, 3.5); else mira(c, 0, 2.1, 7.6 - u * 0.5, 0, 1.75);
  };
};
// 9: la peluquería vacía
const vacio: Montar = (s) => {
  const n = Nevada(s, {cielo: '#8797a8', suelo: '#d5dfe8', sol: '#e6eeff', luz: 0.85, copos: 130}); Municion(s).position.set(0, 0.25, 0); const tj = Tijeras(s); tj.g.position.set(0.12, 0.53, 0.05); tj.g.rotation.set(-Math.PI / 2, 0, 0.7); tj.g.scale.setScalar(1.15); tj.abre(0.3); Sacos(s, -3.4, 9, 3); [-3.3, 1.2].forEach((x) => Alambrada(s, x, -2.3, 3));
  for (let i = 0; i < 14; i++) { const h = pieza(new THREE.ConeGeometry(0.08, 0.34, 4), '#c99a4a', Math.sin(i * 2.4) * (0.65 + (i % 3) * 0.25), 0.05, 0.25 + Math.cos(i * 2.4) * 0.55, s); h.rotation.set(1.5, 0, i * 1.7); }
  return (t, c) => { n(t * 0.8 + 4); mira(c, 0, 2.5 - t * 0.12, 6.8 - t * 0.9, 0, 0.12); };
};
const E: Montar[] = [corte, velas, coro, otra, salen, pelu, jefes, tiros, gracias, vacio];
const T = tiempos as number[][], FPS = 30, N = E.length;
const Subs: React.FC<{i: number}> = ({i}) => {
  const l = guion.lineas[i], t = useCurrentFrame() / FPS, w = l.texto.split(' '), dur = T[i][1] - T[i][0] - l.pausa - 0.1;
  const hab = (x: string) => (/^1914/.test(x) ? 23 : x.length) + 1 + (/[.?!:]$/.test(x) ? 6 : /,$/.test(x) ? 3 : 0);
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
