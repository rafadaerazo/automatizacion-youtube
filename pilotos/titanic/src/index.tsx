import React from 'react';
import {AbsoluteFill, Audio, Composition, Sequence, registerRoot, spring, staticFile, useCurrentFrame} from 'remotion';
import '@fontsource/bangers';
import '@fontsource/anton';
import * as THREE from 'three';
import tiempos from './tiempos.json';
import guion from '../guion.json';
import {Escena3D, Maleta, Montar, Oficial, Trajeado, Vecino, alcanza, andar, bola, caja, cil, habla, mira, paso, pieza, viga} from '../../../lib/m3d';

const T = tiempos as number[][], FPS = 30;
type L = {texto: string; hora?: string};
const lineas = guion.lineas as L[];
type M = ReturnType<typeof Oficial>;
const G = (p: THREE.Object3D, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };
const brilla = (g: THREE.BufferGeometry, c: string, x: number, y: number, z: number, p: THREE.Object3D) => { const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({color: c, fog: false})); m.position.set(x, y, z); p.add(m); return m; };
const pon = (m: M, x: number, z: number, ry = 0, y = 0) => { m.g.position.set(x, y, z); m.g.rotation.y = ry; };
const azar = (i: number, k = 1) => { const v = Math.sin(i * 127.1 * k + k * 311.7) * 43758.5; return v - Math.floor(v); };

const noche = (s: THREE.Scene, k = 1) => {
  s.background = new THREE.Color('#0b1533'); s.fog = new THREE.Fog('#0b1533', 14, 60);
  s.add(new THREE.HemisphereLight('#a9c1f5', '#4a3a52', 1.5 * k)); const l = new THREE.DirectionalLight('#ffd9a0', 2.1 * k); l.position.set(-5, 8, 6); l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.normalBias = 0.03; Object.assign(l.shadow.camera, {left: -9, right: 9, top: 9, bottom: -9, far: 32}); s.add(l);
  for (let i = 0; i < 110; i++) brilla(bola(0.05 + azar(i, 3) * 0.07, 0), '#ffffff', (azar(i) - 0.5) * 70, 4 + azar(i, 2) * 34, -48 + (i % 3) * 2, s);
};
/** Cubierta de noche: barandilla a estribor (derecha), camarotes con luz a babor y chimeneas al fondo. */
const Cubierta = (s: THREE.Scene, o: {pared?: boolean; barandilla?: boolean} = {}) => {
  noche(s); const C = G(s);
  for (let i = 0; i < 15; i++) pieza(caja(0.48, 0.2, 50), i % 2 ? '#b88957' : '#a67846', -3.5 + i * 0.5, -0.1, -12, C).castShadow = false;
  const mar = pieza(new THREE.PlaneGeometry(200, 200, 40, 40), '#12305c', 0, -7, 0, s); mar.rotation.x = -Math.PI / 2; mar.castShadow = false; const q = mar.geometry.attributes.position; for (let i = 0; i < q.count; i++) q.setZ(i, azar(i) * 0.5); mar.geometry.computeVertexNormals();
  if (o.pared !== false) { pieza(caja(0.4, 4.4, 50), '#ece5d6', -3.9, 2.2, -12, C); pieza(caja(1.6, 0.18, 50), '#d9cfba', -3.4, 4.4, -12, C); for (let i = 0; i < 12; i++) { brilla(caja(0.06, 1.1, 0.8), '#ffd27a', -3.68, 2.4, 6 - i * 2.4, C); pieza(caja(0.08, 0.1, 1.0), '#8a5a33', -3.66, 1.8, 6 - i * 2.4, C); } }
  if (o.barandilla !== false) { for (let i = 0; i < 22; i++) pieza(cil(0.05, 0.05, 1.25, 6), '#f4f1e8', 3.4, 0.62, 8 - i * 1.6, C); [0.45, 0.85, 1.25].forEach((y) => pieza(caja(0.07, 0.07, 44), y > 1 ? '#c98f52' : '#f4f1e8', 3.4, y, -12, C)); }
  [-17, -27].forEach((z) => { const c = G(C, -6.5, 0, z); pieza(cil(1.7, 1.8, 11, 14), '#d98a3a', 0, 5.5, 0, c); pieza(cil(1.72, 1.72, 2.6, 14), '#1d1b20', 0, 12, 0, c); });
  return C;
};
const Iceberg = (p: THREE.Object3D) => {
  const g = G(p); for (let i = 0; i < 26; i++) { const r = 1.6 + azar(i) * 2.2, m = pieza(new THREE.IcosahedronGeometry(r, 0), ['#eaf6ff', '#cfe8f8', '#b3d6ee', '#ffffff'][i % 4], (azar(i, 2) - 0.2) * 5, -5 + azar(i, 3) * 13 * (1 - Math.abs(azar(i, 4) - 0.5)), (azar(i, 4) - 0.5) * 12, g); m.rotation.set(i, i * 2, i * 3); m.scale.y = 1.35; const k = m.material as THREE.MeshStandardMaterial; k.emissive.set('#3f78b0'); k.emissiveIntensity = 0.35; }
  return g;
};
/** Móvil en la mano, pegado a la cámara. `sigue(c, t, k, vib)`: k 0 abajo, 1 delante de la cara; vib = temblor. */
const Movil = (s: THREE.Scene, i: number) => {
  const g = G(s), c = document.createElement('canvas'); c.width = 512; c.height = 1040; const x = c.getContext('2d')!; const gr = x.createLinearGradient(0, 0, 0, 1040); gr.addColorStop(0, '#101a2e'); gr.addColorStop(1, '#1c2c4a'); x.fillStyle = gr; x.fillRect(0, 0, 512, 1040); x.fillStyle = '#0a111f'; x.fillRect(0, 0, 512, 170);
  x.fillStyle = '#e23b3b'; x.beginPath(); x.arc(80, 105, 42, 0, 7); x.fill(); x.fillStyle = '#fff'; x.font = 'bold 52px sans-serif'; x.textAlign = 'center'; x.fillText('?', 80, 124); x.textAlign = 'left'; x.font = 'bold 40px sans-serif'; x.fillText('Desconocido', 142, 104); x.font = '28px sans-serif'; x.fillStyle = '#7fe08a'; x.fillText('escribiendo...', 142, 142);
  const ms = lineas.slice(0, i + 1).filter((l) => l.hora).slice(-1); let y = 210;
  ms.forEach((l, k) => { const u = k === ms.length - 1; x.font = `bold ${u ? 46 : 32}px sans-serif`; const w: string[] = ['']; l.texto.replace('Número desconocido: ', '').split(' ').forEach((p) => { if (x.measureText(w[w.length - 1] + p).width > 390) w.push(''); w[w.length - 1] += p + ' '; }); const alto = u ? 58 : 42, h = w.length * alto + 44; x.fillStyle = u ? '#ffffff' : '#31476f'; x.beginPath(); x.roundRect(24, y, 464, h, 28); x.fill(); x.fillStyle = u ? '#14151c' : '#dfe8fb'; w.forEach((q, j) => x.fillText(q, 50, y + 22 + alto * (j + 0.78))); y += h + 22; });
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; pieza(caja(0.36, 0.73, 0.035), '#15161c', 0, 0, 0, g); const pa = new THREE.Mesh(new THREE.PlaneGeometry(0.33, 0.67), new THREE.MeshBasicMaterial({map: tx, toneMapped: false, fog: false})); pa.position.z = 0.0185; g.add(pa);
  const PIEL = '#e8b48c'; const pal = pieza(bola(0.15, 1), PIEL, 0.06, -0.42, -0.05, g); pal.scale.set(1.35, 1.25, 0.8); const pu = pieza(cil(0.042, 0.055, 0.3, 8), PIEL, -0.165, -0.24, 0.045, g); pu.rotation.z = -0.35; pieza(bola(0.046, 1), PIEL, -0.115, -0.1, 0.05, g); [0, 1, 2].forEach((k) => pieza(bola(0.05, 1), PIEL, 0.195, -0.3 + k * 0.1, 0.02, g).scale.set(0.8, 0.95, 1.1)); const ma = pieza(cil(0.17, 0.22, 0.7, 10), '#4a3b35', 0.12, -0.86, -0.12, g); ma.rotation.z = 0.12; pieza(cil(0.155, 0.155, 0.08, 10), '#f4f1e8', 0.075, -0.53, -0.1, g);
  g.traverse((o) => { o.castShadow = o.receiveShadow = false; }); const l = new THREE.PointLight('#a8d4ff', 0.5, 4, 1.6); l.position.set(0, 0.1, 0.4); g.add(l);
  return {g, sigue: (cam: THREE.PerspectiveCamera, t: number, k: number, vib = 0) => { cam.updateMatrixWorld(); const v = Math.sin(t * 95) * 0.008 * vib; g.position.copy(cam.localToWorld(new THREE.Vector3(0.17 - k * 0.14 + v, -0.5 + k * 0.34 + Math.sin(t * 2.1) * 0.008, -1.72 + k * 0.28))); g.quaternion.copy(cam.quaternion); g.rotateX(-0.12 + k * 0.1); g.rotateY(-0.16 + k * 0.14); g.rotateZ(-0.07 + k * 0.05 + v * 3); }};
};
const Bote = (p: THREE.Object3D, n = 0) => {
  const g = G(p), h = new THREE.SphereGeometry(1, 14, 7, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), c = pieza(h, '#f6f2e6', 0, 0.95, 0, g); c.scale.set(1.25, 1.1, 3.3); (c.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide; const b = pieza(new THREE.TorusGeometry(1, 0.06, 6, 24), '#8a5a33', 0, 0.95, 0, g); b.rotation.x = Math.PI / 2; b.scale.set(1.25, 3.3, 1.4);
  for (let i = 0; i < 6; i++) pieza(caja(2.1 - Math.abs(i - 2.5) * 0.28, 0.08, 0.36), '#a86f3e', 0, 0.62, -2.2 + i * 0.88, g); [-2.5, 2.5].forEach((z) => viga(g, [0, 0.9, z], [0, 7, z], 0.05, '#d8c8a0'));
  const R = ['#7a3b4a', '#3d5a80', '#6b5b95', '#2f6b5a', '#8a5a33'];
  const gente = [...Array(n)].map((_, i) => { const m = i % 2 ? Trajeado(g, {traje: R[i % 5], sombrero: i % 4 === 1 ? 'bombin' : 'fedora'}) : Vecino(g, {ropa: R[i % 5], falda: R[i % 5], melena: true, pelo: ['#5b3a22', '#c99a4a', '#2a1c14'][i % 3]}); m.g.scale.setScalar(0.72); m.pi.a.rotation.x = m.pd.a.rotation.x = -1.4; m.pi.b.rotation.x = m.pd.b.rotation.x = 1.4; return m; });
  return {g, gente};
};
const Marinero = (s: THREE.Object3D) => { const m = Oficial(s); m.g.traverse((o) => { const k = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined; if (k?.color?.getHexString() === '4c5a70') k.color.set('#24335c'); }); [0.62, 0.42, 0.22].forEach((y) => [-0.12, 0.12].forEach((x) => pieza(bola(0.04, 1), '#e8c24a', x, y, 0.3, m.cad))); return m; };

/** Vibración del móvil: 1 justo al llegar el mensaje, y se apaga. */
const vibra = (t: number, en: number) => (t < en ? 0 : (t - en) % 0.5 < 0.34 && t - en < 1 ? 1 : 0);
// 0: el iceberg roza el barco por estribor
const s0: Montar = (s) => { Cubierta(s); const b = Iceberg(s), mo = Movil(s, 0), h = [...Array(30)].map((_, i) => { const m = pieza(new THREE.IcosahedronGeometry(0.1 + azar(i) * 0.24, 0), i % 3 ? '#e4f4ff' : '#bfe0f5', 0, 0, 0, s); (m.material as THREE.MeshStandardMaterial).emissive.set('#3f78b0'); return m; });
  return (t, c) => { b.position.set(7.4, 1, -9 + t * 5.2); h.forEach((m, i) => { const en = -0.5 + i * 0.075, u = Math.max(0, t - en), y0 = 6 + azar(i, 2) * 3, fl = Math.sqrt(y0 / 7), z = -6.5 + azar(i, 3) * 6.5, x = 3.6 - azar(i, 4) * 4.4; const bo = Math.max(0, u - fl), k = Math.max(0, 1 - bo * 1.4); m.visible = t > en; m.position.set(x - Math.min(u, fl + 0.5) * 0.8, u < fl ? y0 - 7 * u * u : 0.12 + Math.abs(Math.sin(bo * 8)) * 0.5 * k, z + bo * 0.3 * k); m.rotation.set(u * 5 * (0.2 + k), i, u * 4 * (0.2 + k)); });
    const e = 0.1 * Math.max(0.12, 1 - t / 1.7), dx = Math.sin(t * 57) * e, dy = Math.cos(t * 71) * e, q = paso(t, 1.8, 0.6); mira(c, 0.3 + dx, 2.1 + dy, 4.4, 2.7 - q * 1.5, 2.0 + dy * 2 - q * 0.5, -4); c.rotateZ(0.07 * Math.sin(t * 4) * Math.max(0, 1 - t / 2)); mo.sigue(c, t, paso(t, 1.75, 0.35) * 0.35 - (1 - paso(t, 1.5, 0.3)) * 1.2, vibra(t, 1.9)); }; };
// 1: el primer mensaje
const s1: Montar = (s) => { Cubierta(s); const b = Iceberg(s), mo = Movil(s, 1); for (let i = 0; i < 34; i++) pieza(new THREE.IcosahedronGeometry(0.08 + azar(i) * 0.22, 0), '#dff0fc', 3 - azar(i, 4) * 5, 0.1, 1 - azar(i, 3) * 10, s).rotation.set(i, i, 0); const a = Trajeado(s, {traje: '#3d4250', sombrero: 'bombin'}), v = Vecino(s, {ropa: '#7a3b4a', falda: '#7a3b4a', melena: true});
  return (t, c) => { b.position.set(11 + t * 0.6, 0, -24 - t * 2.4); pon(a, -1.25, -5.0, 0.7); pon(v, 0.35, -5.8, -0.6); a.gesto({risa: 1, boca: habla(t) * 0.5}, t); v.gesto({risa: 1, boca: 0.1}, t + 1); a.bd.a.rotation.z = 0.9 + Math.sin(t * 8) * 0.4; v.cab.rotation.z = Math.sin(t * 5) * 0.08; mira(c, 0.3, 2.1, 4.0 - t * 0.12, 0.2, 1.5 + paso(t, 0, 0.4) * 0.15, -4); mo.sigue(c, t, 0.3 + paso(t, 0, 0.35) * 0.1, vibra(t, 0)); }; };
/** Pasillo de camarotes. */
const Pasillo = (s: THREE.Scene) => {
  s.background = new THREE.Color('#2a2430'); s.fog = new THREE.Fog('#2a2430', 9, 27); const C = G(s); s.add(new THREE.HemisphereLight('#fff0d0', '#8a6a5a', 1.5)); const l = new THREE.DirectionalLight('#ffe2b0', 1.5); l.position.set(1.5, 6, 6); l.castShadow = true; Object.assign(l.shadow.camera, {left: -5, right: 5, top: 5, bottom: -5}); l.shadow.normalBias = 0.03; s.add(l);
  pieza(caja(3.4, 0.2, 34), '#a63a34', 0, -0.1, -12, C); [-1.55, 1.55].forEach((x) => pieza(caja(0.25, 0.21, 34), '#7a4a2c', x, -0.095, -12, C)); [-1, 1].forEach((q) => { const p = pieza(caja(0.2, 3.7, 34), '#f1ead9', q * 1.8, 1.85, -12, C); p.castShadow = false; pieza(caja(0.24, 1.15, 34), '#8fb0a4', q * 1.79, 0.57, -12, C).castShadow = false; pieza(caja(0.3, 0.09, 34), '#c98f52', q * 1.76, 1.2, -12, C).castShadow = false; for (let i = 0; i < 9; i++) { const z = 1.5 - i * 3.1; pieza(caja(0.28, 2.7, 1.25), '#8a5230', q * 1.76, 1.35, z, C); pieza(caja(0.32, 0.9, 0.85), '#a5673e', q * 1.75, 1.85, z, C); pieza(bola(0.07, 1), '#e8c24a', q * 1.57, 1.2, z + 0.45, C); } });
  pieza(caja(3.6, 0.2, 34), '#e6dcc6', 0, 3.75, -12, C).castShadow = false; for (let i = 0; i < 8; i++) { pieza(cil(0.24, 0.3, 0.1, 10), '#c9a24a', 0, 3.6, 2 - i * 3.4, C); brilla(bola(0.17, 1), '#fff0b8', 0, 3.47, 2 - i * 3.4, C); }
  const pl = new THREE.PointLight('#ffcf80', 9, 12, 1.4); pl.position.set(0, 3, -4); s.add(pl); return C;
};
// 2: "no pasa nada, señor"
const s2: Montar = (s) => { Pasillo(s); const mo = Movil(s, 2), m = Trajeado(s, {traje: '#f3efe2', corbata: '#1b1410', sombrero: 'nada', pelo: '#2a1c14', bigote: true}), n = Vecino(s, {ropa: '#cfd6e8', falda: '#cfd6e8', panuelo: '#f4f1e8'});
  return (t, c) => { const k = paso(t, 0.2, 2.4), z = -8.6 + k * 4.2; pon(m, 0.05, z, 0); if (t < 2.2) andar(m, t, 9, 0.5); m.gesto({risa: 1, ceja: -0.7, boca: t > 1.7 ? habla(t) * 0.7 : 0, ojos: 1.1}, t); m.cab.rotation.set(0.05, 0, Math.sin(t * 3) * 0.1); const w = Math.sin(t * 8) * 0.22; m.bi.a.rotation.set(-0.9, 0, -0.5 + w); m.bd.a.rotation.set(-0.9, 0, 0.5 + w); m.bi.b.rotation.set(-0.7, 0, 0); m.bd.b.rotation.set(-0.7, 0, 0); pon(n, 1.2, -9.4, -0.5); n.gesto({ceja: -0.6, ojos: 0.5, boca: 0.5}, t);
    mira(c, Math.sin(t * 5) * 0.05, 2.35 + Math.abs(Math.sin(t * 5)) * 0.05, 1.6 - t * 0.35, 0.05, 1.95, -6); mo.sigue(c, t, 0.12, vibra(t, 0)); }; };
// 3: el agua entra por delante
const s3: Montar = (s) => { const C = Pasillo(s), mo = Movil(s, 3), A = G(C); const ag = pieza(caja(3.4, 1.3, 26), '#2f86a8', 0, 0, -13, A); (ag.material as THREE.MeshStandardMaterial).emissive.set('#0f3f5c'); const es = [...Array(70)].map((_, i) => pieza(bola(0.16 + azar(i) * 0.26, 1), i % 3 ? '#e9f8ff' : '#a9dcee', 0, 0, 0, A)); const ob = [Maleta(A), Maleta(A), G(A)]; pieza(caja(0.8, 0.1, 0.8), '#8a4f2a', 0, 0, 0, ob[2]); pieza(caja(0.8, 0.9, 0.1), '#8a4f2a', 0, 0.45, -0.4, ob[2]); [-0.35, 0.35].forEach((x) => [-0.35, 0.35].forEach((z) => pieza(caja(0.09, 0.6, 0.09), '#6d3a1c', x, -0.3, z, ob[2]))); const m = Vecino(s, {ropa: '#3d5a80', falda: '#3d5a80', melena: true, pelo: '#c99a4a'});
  return (t, c) => { const f = -15 + 13.2 * Math.min(1, t / 2.6) ** 1.25; A.position.set(0, 0, f); ag.position.y = -0.05 + t * 0.1; es.forEach((b, i) => { const x = (azar(i, 2) - 0.5) * 3.2, d = azar(i, 3); b.position.set(x, 0.35 + d * 0.75 + Math.sin(t * 13 + i * 2) * 0.28 + t * 0.1, 0.35 - d * 1.5 + Math.sin(t * 9 + i) * 0.25); }); ob.forEach((o, i) => { o.position.set([-0.9, 0.8, 0.1][i], 0.95 + Math.sin(t * 6 + i * 2) * 0.14 + t * 0.1, [-0.9, -2.2, -3.6][i]); o.rotation.set(Math.sin(t * 5 + i) * 0.3, i + t, Math.sin(t * 4 + i) * 0.4); });
    pon(m, -0.75 - t * 0.12, f + 2.4 + t * 0.9, 0); m.g.visible = m.g.position.z < t * 1.15 - 1.3; andar(m, t, 14, 0.8); m.gesto({boca: 0.9, ojos: 1.5, ceja: -0.9}, 0.4); m.bi.a.rotation.set(0, 0, -2.5 + Math.sin(t * 16) * 0.3); m.bd.a.rotation.set(0, 0, 2.5 - Math.sin(t * 16) * 0.3); const b = Math.abs(Math.sin(t * 8)); mira(c, 0.1 + Math.sin(t * 8) * 0.1, 2.3 + b * 0.1, 1.2 + t * 1.15, 0, 1.45, -5); c.rotateZ(0.09); mo.sigue(c, t, 0.05, vibra(t, 0)); }; };
const Costado = (p: THREE.Object3D, q: number) => { const g = G(p, q * 5.6, 0, -5.2), b = Bote(g, 0); b.g.position.y = 0.35; [-2.6, 2.6].forEach((z) => { viga(g, [q * -1.5, 0, z], [q * -1.4, 3.6, z], 0.16, '#f4f1e8'); viga(g, [q * -1.4, 3.6, z], [0, 4.6, z], 0.16, '#f4f1e8'); }); return b; };
// 4: estribor sí, babor no
const s4: Montar = (s) => { const C = Cubierta(s, {pared: false, barandilla: false}); for (let i = 0; i < 12; i++) [-1, 1].forEach((q) => pieza(caja(0.48, 0.2, 50), i % 2 ? '#b88957' : '#a67846', q * (4 + i * 0.25), -0.12, -12, C)); Costado(s, -1); Costado(s, 1); const a = Marinero(s), b = Marinero(s), mo = Movil(s, 4), v = [0, 1, 2].map((i) => Vecino(s, {ropa: ['#7a3b4a', '#2f6b5a', '#6b5b95'][i], falda: ['#7a3b4a', '#2f6b5a', '#6b5b95'][i], melena: true, pelo: ['#5b3a22', '#c99a4a', '#2a1c14'][i]})), h = Trajeado(s, {traje: '#5a4636', sombrero: 'fedora'});
  return (t, c) => { const g = paso(t, 1.75, 0.35); pon(b, 3.5, -3.4, -0.55); b.gesto({risa: 0.6, boca: habla(t) * 0.8, ojos: 1.1}, t); b.bi.a.rotation.set(-0.4, 0, -0.3); b.bd.a.rotation.set(-1.6, 0, 0.9 + Math.sin(t * 9) * 0.45); b.bd.b.rotation.set(-0.8, 0, 0); pon(h, 4.7, -5.4, 1.2); andar(h, t, 7, 0.4); h.gesto({}, t);
    pon(a, -3.5, -3.0, 0.62); a.gesto({ceja: 1, ojos: 1.1, boca: habla(t + 1)}, t); a.cab.rotation.y = Math.sin(t * 9) * 0.3; alcanza(a, a.bd, -2.5, 2.1, 0.5); a.bi.a.rotation.set(0, 0, -0.9); v.forEach((m, i) => { pon(m, [-4.5, -2.7, -5.2][i], [-3.0, -4.6, -4.0][i], 0.7); if (i === 1) m.g.scale.setScalar(0.62); m.gesto({ceja: -0.7, ojos: 1.2, boca: 0.15}, t + i); });
    mira(c, 0, 2.3, 3.4, 3.3 - g * 6.7, 1.75, -3.2); mo.sigue(c, t, 0.02, vibra(t, 0)); }; };
// 5: el primer bote, medio vacío
const s5: Montar = (s) => { Cubierta(s, {barandilla: false}); const b = Bote(s, 6), mo = Movil(s, 5), o = Marinero(s); [-2.6].forEach((z) => { viga(s, [3.6, 0, z - 3], [3.7, 4.2, z - 3], 0.16, '#f4f1e8'); viga(s, [3.7, 4.2, z - 3], [5.2, 5.2, z - 3], 0.16, '#f4f1e8'); });
  return (t, c) => { const k = paso(t, 3.2, 2.6); b.g.position.set(5.0, -0.2 - k * 1.3, -3); b.g.rotation.z = Math.sin(t * 1.7) * 0.03; b.gente.forEach((m, i) => { m.g.position.set([-0.45, 0.45, 0.1, -0.35, 0.4, 0.2][i], 0.1, [-2.5, -2.2, -1.5, -0.3, 0.9, 2.6][i]); m.g.rotation.y = [0.3, -0.4, -0.5, -0.7, 0, -0.4][i]; m.gesto({ceja: -0.8, ojos: 1.2, boca: 0.15}, t + i); m.cab.rotation.y = Math.sin(t * 1.5 + i * 2) * 0.5; }); pon(o, 2.6, -4.9, 0.8); o.gesto({boca: habla(t), ceja: 0.5}, t); o.bd.a.rotation.set(-1.2, 0, 0.6); o.bi.a.rotation.set(-1.3, 0, -0.1);
    mira(c, 1.7 + t * 0.1, 4.1, 3.2 - t * 0.12, 4.7, 0.3 - k * 0.6, -3); mo.sigue(c, t, -0.05, vibra(t, 0)); }; };
// 6: un pie en el bote
const s6: Montar = (s) => { Cubierta(s, {barandilla: false, pared: false}).position.z = 33.4; const b = Bote(s, 4), mo = Movil(s, 6), o = Marinero(s), pi = G(s); pieza(cil(0.24, 0.17, 1.6, 10), '#7a6250', 0, 0.9, 0.05, pi); pieza(caja(0.32, 0.22, 0.62), '#5a3018', 0, 0, -0.14, pi); pieza(cil(0.19, 0.19, 0.12, 10), '#2b211c', 0, 0.14, 0, pi);
  return (t, c) => { b.g.rotation.set(0, Math.PI / 2, 0); b.g.position.set(0, -0.55 + Math.sin(t * 2) * 0.05, -9.6 + 4.6); b.gente.forEach((m, i) => { m.g.position.set([-0.1, 0.1, -0.3, 0.2][i], 0.1, [-1.9, -1.0, 1.1, 2.0][i]); m.g.rotation.y = -Math.PI / 2 + [0.2, 0.1, -0.1, -0.2][i]; m.gesto({ceja: -0.8, ojos: 1.15, boca: 0.1}, t + i); }); pon(o, 1.3, -4.5, -0.45, -0.15); o.gesto({risa: 0.7, boca: habla(t) * 0.7}, t); alcanza(o, o.bi, 0.35, 1.6, -2.4); const k = paso(t, 0.1, 0.7), q = paso(t, 1.8, 0.4); pi.position.set(-0.22, 0.1 + k * 0.45, 0.6 - k * 3.6); pi.rotation.x = 0.35 * k; mira(c, 0, 2.6 + Math.sin(t * 2) * 0.03, 1.9 - k * 0.7, 0, 0.75 + q * 0.5, -4.2); c.rotateZ(Math.sin(t * 3) * 0.02); mo.sigue(c, t, -1 + paso(t, 1.6, 0.35) * 1.3, vibra(t, 1.9)); }; };
// 7: todos te miran
const s7: Montar = (s) => { Cubierta(s, {barandilla: false, pared: false}).position.z = 33.4; const b = Bote(s, 6), mo = Movil(s, 7), o = Marinero(s); return (t, c) => { b.g.rotation.set(0, Math.PI / 2, 0); b.g.position.set(0, -0.55, -5); const k = paso(t, 0.75, 0.25); b.gente.forEach((m, i) => { m.g.position.set([0.25, 0.25, 0.25, -0.5, -0.5, -0.5][i], [0.1, 0.1, 0.1, 0.45, 0.45, 0.45][i], [-1.15, 0, 1.15, -0.6, 0.6, 1.8][i]); m.g.rotation.y = -Math.PI / 2; m.cab.rotation.set(0, (1 - k) * [1, -1, 0.8, -0.8, 1, -1][i], k * 0.12 * (i % 2 ? 1 : -1)); m.gesto({ceja: 0, ojos: 1 + k * 0.5, boca: 0.02}, 0.5); }); pon(o, 1.4, -3.3, -0.4 * (1 - k), 0); o.cab.rotation.set(0, (1 - k) * 0.9 - 0.2 * k, 0); o.gesto({ojos: 1 + k * 0.5, boca: 0.02}, 0.5); mira(c, 0, 2.45, 2.6 - t * 0.45, 0.1, 1.5, -4.5); mo.sigue(c, t, 0.0, vibra(t, 0)); }; };
// 8: quien te escribe está detrás
const s8: Montar = (s) => { Cubierta(s); s.children.forEach((l) => { if (l instanceof THREE.Light) l.intensity *= 0.45; }); const m = Trajeado(s, {traje: '#1c1a22', corbata: '#1c1a22', sombrero: 'fedora', color: '#14131a', piel: '#c9d8e6', pelo: '#101014'}), te = G(s); pieza(caja(0.2, 0.4, 0.03), '#0a0a0e', 0, 0, 0, te); brilla(caja(0.17, 0.36, 0.01), '#d6efff', 0, 0, -0.02, te); const l = new THREE.PointLight('#a8dcff', 5, 5, 1.2); s.add(l);
  return (t, c) => { const g = paso(t, 0.45, 0.35), n = t < 1.15 ? 0 : t < 1.65 ? 1 : t < 2.15 ? 2 : 3, z = [-13, -8, -4.4, -1.6][n], u = t - [0, 1.15, 1.65, 2.15][n]; pon(m, [0.1, -0.3, 0.2, 0][n], z, 0); m.g.rotation.z = [0, 0.05, -0.05, 0][n]; m.gesto({ojos: n > 2 ? 1.6 : 1.1, boca: 0, risa: n > 2 ? 1 : 0, ceja: n > 2 ? 0.9 : 0}, 0.5); m.cab.rotation.set(n > 2 ? -0.05 : 0.32, 0, n > 2 ? 0.28 : 0); te.position.set(0.35, 1.45, z + 0.8); alcanza(m, m.bd, 0.35 + m.g.position.x, 1.5, z + 0.75, te); te.lookAt(m.g.position.x, 2.35, z + 0.2); l.position.set(m.g.position.x + 0.2, 1.75, z + 1.15);
    const e = n && u < 0.12 ? 0.05 : 0.008; mira(c, Math.sin(t * 60) * e, 2.3 + Math.cos(t * 71) * e, 4.6, (1 - g) * 14, 1.9 + (n > 2 ? 0.25 : 0), -3 + (1 - g) * 6); }; };
const E: Montar[] = [s0, s1, s2, s3, s4, s5, s6, s7, s8], N = E.length;

const habla2 = (x: string) => (/^\d/.test(x) ? 9 : x.length) + 1 + (/[.?!:]$/.test(x) ? 6 : /,$/.test(x) ? 3 : 0);
/** Mensaje en burbuja (con hora) o subtítulo del narrador, frase a frase y con la palabra activa marcada. */
const Texto: React.FC<{i: number}> = ({i}) => {
  const l = lineas[i], f = useCurrentFrame(), t = f / FPS, fin = i === 8 ? 1.3 : i === 7 ? 1.7 : T[i][1] - T[i][0] - 0.2; const w = l.texto.replace('Número desconocido: ', '').split(' '), tot = w.reduce((a, x) => a + habla2(x), 0); let c = 0;
  const fr: {x: string; s: number}[][] = [[]]; w.forEach((x, k) => { fr[fr.length - 1].push({x, s: (c / tot) * fin}); c += habla2(x); if (/[.?!]$/.test(x) && !/\.\.\.$/.test(x) && k < w.length - 1) fr.push([]); });
  const g = [...fr].reverse().find((z) => z[0].s <= t) ?? fr[0], act = [...g].reverse().find((z) => z.s <= t) ?? g[0], k = spring({frame: f, fps: FPS, config: {damping: 13, stiffness: 210}}), vib = l.hora && f < 12 ? Math.sin(f * 3) * 7 : 0;
  const pal = g.map((z, j) => <span key={j} style={{display: 'inline-block', margin: '0 6px', padding: '0 10px', borderRadius: 14, background: z === act ? (l.hora ? '#e23b3b' : '#ffd21f') : 'transparent', color: z === act ? (l.hora ? '#fff' : '#1b1410') : l.hora ? '#14151c' : '#fff', WebkitTextStroke: l.hora || z === act ? '0' : '16px #0b1024', paintOrder: 'stroke fill'}}>{z.x}</span>);
  if (!l.hora) return <div style={{position: 'absolute', left: 60, right: 60, top: 300, textAlign: 'center', fontFamily: 'Bangers', fontSize: 104, lineHeight: 1.2, letterSpacing: 2, textTransform: 'uppercase'}}>{pal}</div>;
  if (i === 8 && t > 2.75) return null;
  return <div style={{position: 'absolute', left: 50, right: 50, top: 235, transform: `translateX(${vib}px) scale(${0.7 + 0.3 * k})`, background: '#fffffff2', borderRadius: 46, padding: '26px 30px 34px', boxShadow: '0 18px 50px #000a', fontFamily: 'Anton'}}>
    <div style={{display: 'flex', alignItems: 'center', gap: 18, fontSize: 38, color: '#6a7080', padding: '0 12px 14px'}}><span style={{width: 58, height: 58, borderRadius: 40, background: '#e23b3b', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40}}>?</span><span style={{flex: 1}}>NÚMERO DESCONOCIDO</span><span>{l.hora}</span></div>
    <div style={{fontSize: 84, lineHeight: 1.24, textAlign: 'center', textTransform: 'uppercase'}}>{pal}</div></div>;
};
const Final: React.FC = () => { const f = useCurrentFrame(), k = spring({frame: f - 82, fps: FPS, config: {damping: 11, stiffness: 190}}); return f < 82 ? null : <div style={{position: 'absolute', top: 250, left: 40, right: 40, textAlign: 'center', transform: `scale(${k})`, fontFamily: 'Bangers', letterSpacing: 2, color: '#fff'}}><div style={{fontSize: 128, lineHeight: 1.05, WebkitTextStroke: '20px #0b1024', paintOrder: 'stroke fill'}}>¿TE SUBES<br />O TE QUEDAS?</div></div>; };
const TOTAL = Math.ceil((T[N - 1][1] + 0.1) * FPS);
const Short: React.FC = () => <AbsoluteFill><Audio src={staticFile('voz.wav')} /><Audio src={staticFile('fondo.wav')} volume={0.4} /><Audio src={staticFile('musica.wav')} volume={0.25} />{E.map((m, i) => {
  const a = Math.round(T[i][0] * FPS), b = i < N - 1 ? Math.round(T[i + 1][0] * FPS) : TOTAL;
  return <Sequence key={i} from={a} durationInFrames={b - a}><Escena3D montar={m} /><Texto i={i} />{i === N - 1 && <Final />}</Sequence>;
})}</AbsoluteFill>;
registerRoot(() => <Composition id="Short" component={Short} width={1080} height={1920} fps={30} durationInFrames={TOTAL} />);
