// Muñecos y escenarios 3D de pocas caras. Cada escena: montar(scene) devuelve animar(t, camara), con t en segundos.
import React, {useLayoutEffect, useRef} from 'react';
import * as THREE from 'three';
import {useCurrentFrame, useVideoConfig} from 'remotion';

export type Animar = (t: number, cam: THREE.PerspectiveCamera) => void;
export type Montar = (s: THREE.Scene) => Animar;

const mat = (c: string) => new THREE.MeshStandardMaterial({color: c, flatShading: true, roughness: 0.85});
export const pieza = (g: THREE.BufferGeometry, c: string, x = 0, y = 0, z = 0, p?: THREE.Object3D) => {
  const m = new THREE.Mesh(g, mat(c)); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; p?.add(m); return m;
};
export const caja = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
export const bola = (r: number, d = 2) => new THREE.IcosahedronGeometry(r, d);
export const cil = (a: number, b: number, h: number, n = 9) => new THREE.CylinderGeometry(a, b, h, n);
const grupo = (p: THREE.Object3D, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };

export type Gesto = {ceja?: number; boca?: number; ojos?: number; risa?: number};
const cara = (cabeza: THREE.Group, z: number, y: number, sep: number, k: number, bocaY: number, bocaZ: number) => {
  const ojos = [-1, 1].map((s) => { const o = pieza(bola(0.11 * k, 3), '#17120f', s * sep, y, z, cabeza), w = pieza(bola(0.104 * k, 3), '#ffffff', s * sep, y, z + 0.016 * k, cabeza), n = pieza(bola(0.056 * k, 2), '#17120f', s * (sep - 0.022 * k), y, z + 0.055 * k, cabeza), b = pieza(bola(0.019 * k, 1), '#ffffff', s * (sep - 0.022 * k) + 0.018 * k, y + 0.02 * k, z + 0.074 * k, cabeza); n.scale.z = 0.4; w.castShadow = n.castShadow = b.castShadow = false; return [o, w, n, b]; });
  const cejas = [-1, 1].map((s) => pieza(caja(0.2 * k, 0.045 * k, 0.05), '#2c1a10', s * sep, y + 0.19 * k, z + 0.02, cabeza));
  const boca = pieza(bola(0.1 * k), '#4a1010', 0, bocaY, bocaZ, cabeza);
  const lengua = pieza(bola(0.06 * k), '#d8595c', 0, bocaY - 0.03 * k, bocaZ + 0.025, cabeza);
  const sonrisa = pieza(new THREE.TorusGeometry(0.15 * k, 0.03 * k, 6, 12, Math.PI), '#2c1210', 0, bocaY + 0.05 * k, bocaZ + 0.05, cabeza); sonrisa.rotation.z = Math.PI;
  return (g: Gesto, t: number) => {
    const parp = t % 2.7 > 2.58 ? 0.12 : 1, oj = (g.ojos ?? 1) * parp, b = g.boca ?? 0;
    const an = Math.min(1.45, g.ojos ?? 1), al = Math.min(1.45, oj); ojos.forEach(([o, w, n, r]) => { o.scale.set(an, al, 0.45); w.scale.set(an, al, 0.45); [w, n, r].forEach((q) => { q.visible = al > 0.35; }); });
    cejas.forEach((c, i) => { c.rotation.z = (i ? 1 : -1) * (g.ceja ?? 0) * 0.45; c.position.y = y + 0.2 * k + Math.max(0, (g.ojos ?? 1) - 1) * 0.14; });
    sonrisa.visible = b < 0.15 && (g.risa ?? 0) > 0; boca.visible = !sonrisa.visible;
    boca.scale.set(0.75 + (g.risa ?? 0) * 0.7, 0.14 + b * 0.95, 0.35); lengua.visible = b > 0.35; lengua.scale.set(1 + (g.risa ?? 0) * 0.5, 0.5 * b, 0.35);
  };
};
/** Boca que se mueve al hablar. */
export const habla = (t: number) => Math.abs(Math.sin(t * 17) * 0.6 + Math.sin(t * 29) * 0.4);

const extremidad = (p: THREE.Object3D, x: number, y: number, r: number, l: number, c1: string, c2: string, punta: string, pie = false) => {
  const a = grupo(p, x, y, 0); pieza(bola(r * 1.12, 1), c1, 0, 0, 0, a); pieza(cil(r, r * 0.9, l), c1, 0, -l / 2, 0, a);
  const b = grupo(a, 0, -l, 0); pieza(bola(r * 0.92, 1), c1, 0, 0, 0, b); pieza(cil(r * 0.88, r * 0.75, l), c2, 0, -l / 2, 0, b);
  if (pie) pieza(caja(r * 2, r * 1.1, r * 3.3), punta, 0, -l - r * 0.4, r * 0.7, b); else pieza(bola(r * 1.15, 1), punta, 0, -l - r * 0.4, 0, b);
  return {a, b};
};

export const Soldado = (p: THREE.Object3D, o: {piel?: string; ropa?: string; pelo?: string; bigote?: boolean; gorra?: 'boina' | 'casco' | 'nada'; civil?: boolean} = {}) => {
  const {piel = '#e8b48c', ropa = '#8d8152', pelo = '#5b3a22', gorra = 'boina'} = o;
  const g = grupo(p), cad = grupo(g, 0, 0.95, 0);
  pieza(cil(0.3, 0.36, 0.78, 10), ropa, 0, 0.42, 0, cad).scale.z = 0.75;
  pieza(cil(0.375, 0.375, 0.1, 10), '#4d3a22', 0, 0.1, 0, cad).scale.z = 0.77;
  if (!o.civil) [-1, 1].forEach((s) => pieza(caja(0.19, 0.17, 0.04), '#766b41', s * 0.16, 0.56, 0.245, cad));
  const cab = grupo(cad, 0, 0.88, 0); pieza(cil(0.12, 0.13, 0.16), piel, 0, 0, 0, cab);
  const cr = pieza(bola(0.47), piel, 0, 0.44, 0, cab); cr.scale.y = 1.05;
  [-1, 1].forEach((s) => pieza(bola(0.1, 1), piel, s * 0.47, 0.42, 0, cab));
  pieza(bola(0.075, 1), piel, 0, 0.37, 0.48, cab);
  pieza(new THREE.SphereGeometry(0.5, 11, 6, 0, Math.PI * 2, 0, 1.45), pelo, 0, 0.5, -0.06, cab);
  if (o.bigote) [-1, 1].forEach((q) => { const b = pieza(new THREE.ConeGeometry(0.05, 0.27, 6), pelo, q * 0.13, 0.285, 0.46, cab); b.rotation.set(0, q * 0.3, q * -1.45); });
  if (gorra === 'casco') { pieza(new THREE.SphereGeometry(0.55, 12, 5, 0, Math.PI * 2, 0, 1.35), '#6d6a43', 0, 0.56, 0, cab); pieza(cil(0.7, 0.74, 0.05, 14), '#6d6a43', 0, 0.68, 0, cab); }
  else if (gorra === 'boina') { const b = pieza(bola(0.52, 1), '#7a6f45', 0.06, 0.84, -0.02, cab); b.scale.y = 0.34; b.rotation.z = -0.16; }
  const cr2 = cara(cab, 0.445, 0.5, 0.17, 1, 0.19, 0.42);
  const bi = extremidad(cad, -0.43, 0.7, 0.115, 0.34, ropa, ropa, piel), bd = extremidad(cad, 0.43, 0.7, 0.115, 0.34, ropa, ropa, piel);
  const pi = extremidad(g, -0.17, 0.95, 0.14, 0.4, ropa, ropa, '#2b2019', true), pd = extremidad(g, 0.17, 0.95, 0.14, 0.4, ropa, ropa, '#2b2019', true);
  return {g, cad, cab, gesto: cr2, bi, bd, pi, pd};
};

export const Oso = (p: THREE.Object3D, o: {gorra?: boolean; pelo?: string; claro?: string; pata?: string} = {}) => {
  const PELO = o.pelo ?? '#7b4a28', CLARO = o.claro ?? '#c08a55', PATA = o.pata ?? '#5d361c';
  const g = grupo(p), cad = grupo(g, 0, 0.85, 0);
  const tr = pieza(bola(0.78), PELO, 0, 0.62, 0, cad); tr.scale.set(1, 1.22, 0.86);
  const pz = pieza(bola(0.6), CLARO, 0, 0.55, 0.22, cad); pz.scale.set(0.9, 1.1, 0.82);
  const cab = grupo(cad, 0, 1.55, 0.05); const cr = pieza(bola(0.62), PELO, 0, 0.35, 0, cab); cr.scale.set(1.08, 0.98, 0.95);
  [-1, 1].forEach((s) => { const e = pieza(bola(0.21, 1), PELO, s * 0.5, 0.83, -0.05, cab); e.scale.z = 0.55; const i = pieza(bola(0.12, 1), CLARO, s * 0.5, 0.82, 0.07, cab); i.scale.z = 0.4; });
  const h = pieza(bola(0.32), CLARO, 0, 0.18, 0.52, cab); h.scale.set(1.1, 0.8, 0.85);
  const n = pieza(bola(0.115, 1), '#17120f', 0, 0.31, 0.8, cab); n.scale.set(1.25, 0.8, 0.7);
  const gesto = cara(cab, 0.555, 0.5, 0.23, 1.15, 0.1, 0.77);
  if (o.gorra) { const q = grupo(cab, 0.04, 0.96, 0.05); q.rotation.z = -0.12; const a = pieza(cil(0.24, 0.36, 0.26, 4), '#7a6f45', 0, 0, 0, q); a.scale.set(0.75, 1, 1.35); a.rotation.y = 0; pieza(caja(0.09, 0.09, 0.03), '#e8c24a', 0, -0.03, 0.42, q); }
  const bi = extremidad(cad, -0.7, 1.05, 0.23, 0.45, PELO, PELO, PATA), bd = extremidad(cad, 0.7, 1.05, 0.23, 0.45, PELO, PELO, PATA);
  const pi = extremidad(g, -0.34, 0.82, 0.27, 0.3, PELO, PELO, PATA, true), pd = extremidad(g, 0.34, 0.82, 0.27, 0.3, PELO, PELO, PATA, true);
  return {g, cad, cab, gesto, bi, bd, pi, pd};
};

/** Ciclo de andar para Soldado u Oso. */
export const andar = (m: ReturnType<typeof Soldado>, t: number, v = 7, k = 0.6) => {
  const s = Math.sin(t * v);
  m.pi.a.rotation.x = s * k; m.pd.a.rotation.x = -s * k; m.pi.b.rotation.x = Math.max(0, -Math.cos(t * v)) * k * 1.3; m.pd.b.rotation.x = Math.max(0, Math.cos(t * v)) * k * 1.3;
  m.g.position.y = Math.abs(Math.cos(t * v)) * 0.06; m.cad.rotation.z = s * 0.05;
};

export const Municion = (p: THREE.Object3D) => {
  const g = grupo(p); pieza(caja(0.95, 0.5, 0.55), '#a8773f', 0, 0, 0, g);
  [-0.36, 0.36].forEach((x) => pieza(caja(0.1, 0.54, 0.59), '#6d4a25', x, 0, 0, g)); pieza(caja(0.3, 0.07, 0.62), '#3a3a34', 0, 0.06, 0, g); return g;
};
export const Camion = (p: THREE.Object3D) => {
  const g = grupo(p), V = '#6f7244', L = '#b7a874';
  pieza(caja(1.9, 0.3, 4.6), '#3e3f2c', 0, 0.85, 0, g); pieza(caja(1.9, 0.75, 1.0), V, 0, 1.35, 1.95, g); pieza(caja(2.0, 1.45, 1.0), V, 0, 1.75, 0.95, g);
  pieza(caja(1.6, 0.6, 0.06), '#bcd3d6', 0, 2.05, 1.46, g);
  [-1, 1].forEach((s) => { pieza(caja(0.08, 0.7, 2.7), V, s * 0.98, 1.35, -0.95, g); pieza(bola(0.15, 1), '#ffe9a8', s * 0.68, 1.45, 2.46, g); [1.7, -0.6, -1.7].forEach((z) => { const r = pieza(cil(0.5, 0.5, 0.32, 12), '#25211d', s * 0.95, 0.5, z, g); r.rotation.z = Math.PI / 2; const q = pieza(cil(0.2, 0.2, 0.36, 8), '#8f8b68', s * 0.95, 0.5, z, g); q.rotation.z = Math.PI / 2; }); });
  const lona = pieza(new THREE.CylinderGeometry(1.03, 1.03, 2.7, 10, 1, true, -Math.PI / 2, Math.PI), L, 0, 1.75, -0.95, g); lona.rotation.x = -Math.PI / 2; (lona.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide;
  return g;
};

/** Exterior con montañas, suelo, luz cálida y sombras. */
export const Exterior = (s: THREE.Scene, o: {cielo?: string; suelo?: string; monte?: string; sol?: string} = {}) => {
  const {cielo = '#f3c98b', suelo = '#cfa368', monte = '#b98562', sol = '#ffe2b0'} = o;
  s.background = new THREE.Color(cielo); s.fog = new THREE.Fog(cielo, 14, 48);
  const pl = pieza(new THREE.PlaneGeometry(120, 120, 40, 40), suelo, 0, 0, 0, s); pl.rotation.x = -Math.PI / 2; pl.castShadow = false;
  const q = pl.geometry.attributes.position; for (let i = 0; i < q.count; i++) { const d = Math.hypot(q.getX(i), q.getY(i)); if (d > 9) q.setZ(i, Math.abs(Math.sin(i * 12.9)) * 0.5); } pl.geometry.computeVertexNormals();
  for (let i = 0; i < 13; i++) { const h = 5 + Math.abs(Math.sin(i * 7.3)) * 7; const m = pieza(bola(h * 0.8, 1), monte, (i - 6) * 5.5, h * 0.1, -26 - (i % 3) * 5, s); m.rotation.y = i; m.castShadow = false; }
  for (let i = 0; i < 16; i++) { const r = pieza(bola(0.12 + (i % 4) * 0.08, 0), '#a98256', Math.sin(i * 3.7) * 8, 0.08, -2 - (i % 6) * 1.6, s); r.rotation.set(i, i, 0); }
  luces(s, sol);
};
export const luces = (s: THREE.Scene, sol = '#ffe2b0') => {
  s.add(new THREE.HemisphereLight('#fff1da', '#d8a878', 2.3));
  const l = new THREE.DirectionalLight(sol, 2.6); l.position.set(-5, 9, 7); l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.radius = 5; l.shadow.bias = -0.0006; l.shadow.normalBias = 0.03;
  Object.assign(l.shadow.camera, {left: -8, right: 8, top: 8, bottom: -8, far: 30}); s.add(l);
};

/** Lienzo 3D sincronizado con el fotograma. */
export const Escena3D: React.FC<{montar: Montar}> = ({montar}) => {
  const f = useCurrentFrame(), {fps, width, height} = useVideoConfig();
  const ref = useRef<HTMLCanvasElement>(null), st = useRef<{r: THREE.WebGLRenderer; s: THREE.Scene; c: THREE.PerspectiveCamera; a: Animar} | null>(null);
  useLayoutEffect(() => {
    const r = new THREE.WebGLRenderer({canvas: ref.current!, antialias: true, preserveDrawingBuffer: true});
    r.setSize(width, height, false); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
    const s = new THREE.Scene(); st.current = {r, s, c: new THREE.PerspectiveCamera(38, width / height, 0.1, 100), a: montar(s)};
    return () => { r.dispose(); r.forceContextLoss(); st.current = null; };
  }, []);
  useLayoutEffect(() => { const q = st.current!; q.a(f / fps, q.c); q.r.render(q.s, q.c); }, [f]);
  return <canvas ref={ref} width={width} height={height} style={{position: 'absolute', width, height}} />;
};

// ---------- Utilidades de escena ----------
export const mira = (c: THREE.PerspectiveCamera, x: number, y: number, z: number, a = 0, b = 1.7, d = 0) => { c.position.set(x, y, z); c.lookAt(a, b, d); };
/** 0 a 1 entre `en` y `en + dur`, con frenada. */
export const paso = (t: number, en: number, dur = 0.25) => { const k = Math.min(1, Math.max(0, (t - en) / dur)); return 1 - (1 - k) ** 3; };
export const Oficial = (p: THREE.Object3D) => {
  const m = Soldado(p, {ropa: '#4c5a70', gorra: 'nada', pelo: '#2a2a2a', bigote: true});
  pieza(cil(0.62, 0.5, 0.16, 12), '#3a465a', 0, 0.98, 0, m.cab); pieza(cil(0.5, 0.5, 0.16, 12), '#20242c', 0, 0.84, 0, m.cab);
  pieza(caja(0.62, 0.04, 0.3), '#15171b', 0, 0.79, 0.5, m.cab).rotation.x = 0.2; pieza(bola(0.08, 1), '#e8c24a', 0, 0.9, 0.5, m.cab); return m;
};
export const Botella = (p: THREE.Object3D) => { const g = new THREE.Group(); p.add(g); pieza(cil(0.13, 0.13, 0.42), '#f4f0e6', 0, 0, 0, g); pieza(cil(0.05, 0.12, 0.14), '#dfe9ea', 0, 0.28, 0, g); pieza(cil(0.05, 0.05, 0.16), '#dfe9ea', 0, 0.42, 0, g); pieza(cil(0.135, 0.135, 0.18), '#b3201d', 0, -0.02, 0, g); return g; };
export const Barco = (p: THREE.Object3D) => {
  const g = new THREE.Group(); p.add(g); const C = '#7d8a94', D = '#626e78';
  pieza(caja(15, 2.6, 3), C, 0, 1.1, 0, g); pieza(caja(15.05, 0.5, 3.05), '#8e2f27', 0, 0.1, 0, g); const pr = pieza(cil(0.01, 2.1, 3, 4), C, 8.2, 1.1, 0, g); pr.rotation.z = -Math.PI / 2; pr.scale.z = 1;
  pieza(caja(5, 1.6, 2.2), '#d9dde0', -1, 3.2, 0, g); pieza(caja(3, 1.2, 1.8), '#d9dde0', -1, 4.6, 0, g); [-2.2, 0.2].forEach((x) => { pieza(cil(0.45, 0.5, 2, 10), D, x, 6, 0, g); pieza(cil(0.47, 0.47, 0.4, 10), '#25211d', x, 6.9, 0, g); });
  for (let i = 0; i < 9; i++) { const v = pieza(cil(0.2, 0.2, 0.1, 10), '#25303a', -6 + i * 1.5, 1.4, 1.52, g); v.rotation.x = Math.PI / 2; } return g;
};

// ---------- Ciudad antigua ----------
/** Vecino de otra época, sobre el cuerpo de Soldado: falda o túnica larga, delantal, pañuelo, sombrero, melena y barba. */
export const Vecino = (p: THREE.Object3D, o: {piel?: string; ropa?: string; falda?: string; delantal?: boolean; panuelo?: string; sombrero?: string; pelo?: string; melena?: boolean; barba?: string; zapato?: string} = {}) => {
  const {ropa = '#7a4a2e', pelo = '#5b3a22'} = o, m = Soldado(p, {gorra: 'nada', civil: true, ropa, pelo, piel: o.piel});
  pieza(cil(0.345, 0.42, 0.82, 10), ropa, 0, 0.42, 0, m.cad).scale.z = 0.86; pieza(cil(0.43, 0.43, 0.08, 10), '#3b2a1c', 0, 0.06, 0, m.cad).scale.z = 0.88;
  if (o.falda) { pieza(cil(0.4, 0.74, 0.78, 12), o.falda, 0, 0.62, 0, m.g); if (o.delantal) { const d = pieza(caja(0.5, 0.62, 0.03), '#efe6d2', 0, 0.62, 0.56, m.g); d.rotation.x = -0.4; } }
  if (o.melena) { pieza(bola(0.42, 1), pelo, 0, 0.18, -0.24, m.cab).scale.set(1.15, 1.25, 0.7); [-1, 1].forEach((q) => { [0, 1, 2].forEach((k) => pieza(bola(0.13 - k * 0.015, 1), pelo, q * (0.47 + k * 0.02), 0.2 - k * 0.19, 0.16 + k * 0.05, m.cab)); const f = pieza(bola(0.2, 1), pelo, q * 0.2, 0.82, 0.31, m.cab); f.scale.set(1.25, 0.55, 0.6); f.rotation.z = -q * 0.45; }); }
  if (o.panuelo) { pieza(new THREE.SphereGeometry(0.54, 11, 6, 0, Math.PI * 2, 0, 1.42), o.panuelo, 0, 0.5, -0.07, m.cab); pieza(new THREE.ConeGeometry(0.2, 0.42, 6), o.panuelo, 0, 0.12, -0.55, m.cab).rotation.x = 2.7; }
  if (o.sombrero) { pieza(cil(0.6, 0.56, 0.16, 12), o.sombrero, 0, 0.86, -0.03, m.cab); pieza(cil(0.42, 0.52, 0.2, 10), o.sombrero, 0, 1.0, -0.03, m.cab); }
  if (o.barba) { const b = pieza(new THREE.ConeGeometry(0.3, 0.72, 8), o.barba, 0, -0.12, 0.3, m.cab); b.rotation.x = Math.PI - 0.12; b.scale.z = 0.6; }
  if (o.zapato) [m.pi, m.pd].forEach((q) => pieza(caja(0.31, 0.19, 0.5), o.zapato!, 0, -0.45, 0.1, q.b));
  return m;
};
/** Casa de entramado de madera con tejado a dos aguas. */
export const Casa = (p: THREE.Object3D, x: number, z: number, ry = 0, w = 3, h = 4, c = '#efe0c0', tejado = '#8c3b2a') => {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; p.add(g); const V = '#5a3a22';
  pieza(caja(w, h, 2.6), c, 0, h / 2, 0, g); [0, 0.5, 1].forEach((k) => pieza(caja(w + 0.08, 0.16, 0.08), V, 0, 0.1 + k * (h - 0.2), 1.31, g)); [-0.5, 0, 0.5].forEach((k) => pieza(caja(0.16, h, 0.08), V, k * (w - 0.16), h / 2, 1.31, g));
  [-1, 1].forEach((s) => { const d = pieza(caja(0.13, h * 0.58, 0.07), V, s * w * 0.25, h * 0.75, 1.31, g); d.rotation.z = s * 0.62; pieza(caja(0.55, 0.7, 0.1), '#4b6a78', s * w * 0.25, h * 0.72, 1.34, g); });
  pieza(caja(0.8, 1.5, 0.1), '#6d4527', -w * 0.25, 0.75, 1.34, g); pieza(caja(0.55, 0.6, 0.1), '#4b6a78', w * 0.25, h * 0.27, 1.34, g);
  const f = new THREE.Shape([new THREE.Vector2(-w / 2 - 0.3, 0), new THREE.Vector2(w / 2 + 0.3, 0), new THREE.Vector2(0, w * 0.75)]); pieza(new THREE.ExtrudeGeometry(f, {depth: 3, bevelEnabled: false}), tejado, 0, h, -1.5, g); return g;
};
/** Plaza con casas, adoquines y la catedral de una sola torre al fondo. */
export const Plaza = (s: THREE.Scene, o: {cielo?: string; suelo?: string; sol?: string; ancho?: number} = {}) => {
  const {cielo = '#f2a65e', suelo = '#a58f7c', sol = '#ffd9a0', ancho = 5.4} = o; s.background = new THREE.Color(cielo); s.fog = new THREE.Fog(cielo, 18, 60);
  const pl = pieza(new THREE.PlaneGeometry(120, 120), suelo, 0, 0, 0, s); pl.rotation.x = -Math.PI / 2; pl.castShadow = false;
  for (let i = 0; i < 70; i++) { const a = pieza(caja(0.5 + (i % 3) * 0.12, 0.03, 0.34), i % 2 ? '#93806f' : '#b7a28d', ((i * 7) % 23 - 11) * 0.62, 0.01, 4.5 - ((i * 5) % 19) * 0.75, s); a.castShadow = false; }
  const C = ['#efe0c0', '#e6c49a', '#d9d3bd', '#e9b99a'], R = ['#8c3b2a', '#6f3b4a', '#9a5230'];
  for (let i = 0; i < 4; i++) [-1, 1].forEach((q, j) => Casa(s, q * (ancho + (i % 2) * 0.3), -1.5 - i * 3.4, -q * 1.1, 3, 3.6 + ((i + j) % 3) * 0.7, C[(i + j) % 4], R[(i + 2 * j) % 3]));
  [-4.4, -1.4, 1.8, 5].forEach((x, i) => Casa(s, x, -16 - (i % 2), 0, 3, 4 + (i % 3) * 0.6, C[(i + 1) % 4], R[i % 3]));
  const k = new THREE.Group(); k.position.set(-1.6, 0, -25); s.add(k); const P = '#b5705a'; pieza(caja(7, 9, 5), P, 0, 4.5, 0, k); pieza(caja(2.8, 5, 2.8), P, -2, 11, 0.8, k); pieza(new THREE.ConeGeometry(1.7, 7, 8), '#9c5d4b', -2, 17, 0.8, k); const v = pieza(cil(1.1, 1.1, 0.2, 12), '#6d8fa3', 0, 6, 2.55, k); v.rotation.x = Math.PI / 2;
  luces(s, sol);
};
/** Baile desatado para cualquier muñeco; `i` lo desfasa. */
export const baila = (m: ReturnType<typeof Soldado>, t: number, i = 0, v = 9) => {
  const u = t * v + i * 1.9, s = Math.sin(u), q = Math.sin(u / 2);
  m.g.position.y = Math.abs(s) * 0.2; m.cad.rotation.set(0, q * 0.35, s * 0.13); m.cab.rotation.set(0, -q * 0.2, -s * 0.2);
  m.pi.a.rotation.set(-Math.max(0, s) * 0.95, 0, -0.12); m.pi.b.rotation.x = Math.max(0, s) * 0.9; m.pd.a.rotation.set(-Math.max(0, -s) * 0.95, 0, 0.12); m.pd.b.rotation.x = Math.max(0, -s) * 0.9;
  m.bi.a.rotation.set(0, 0, -1.7 - s * 0.75); m.bd.a.rotation.set(0, 0, 1.7 - s * 0.75); m.bi.b.rotation.set(0, 0, -0.7 - q * 0.5); m.bd.b.rotation.set(0, 0, 0.7 - q * 0.5);
};


// ---------- Trincheras nevadas (1914) ----------
const brilla = (m: THREE.Mesh, c: string, k = 1) => { const q = m.material as THREE.MeshStandardMaterial; q.emissive.set(c); q.emissiveIntensity = k; return m; };
/** Soldado de 1914: gorra de plato británica o Pickelhaube alemana. Sin cascos de acero, que aún no existían. */
export const Soldado1914 = (p: THREE.Object3D, o: {bando: 'ingles' | 'aleman'; pelo?: string; piel?: string; bigote?: boolean; gorro?: boolean; jefe?: boolean}) => {
  const ing = o.bando === 'ingles', ropa = ing ? '#8a6d3b' : '#6f8078', m = Soldado(p, {ropa, gorra: 'nada', pelo: o.pelo ?? (ing ? '#5b3a22' : '#c99a4a'), piel: o.piel, bigote: o.bigote}), g = grupo(m.cab);
  if (ing) { pieza(cil(0.62, 0.5, 0.17, 12), '#7a5f31', 0, 0.99, -0.02, g); pieza(cil(0.5, 0.5, 0.15, 12), '#5f4925', 0, 0.85, -0.02, g); pieza(caja(0.6, 0.04, 0.28), '#3b2a16', 0, 0.8, 0.5, g).rotation.x = 0.22; pieza(bola(0.07, 1), '#e8c24a', 0, 0.9, 0.49, g); }
  else { pieza(new THREE.SphereGeometry(0.55, 12, 6, 0, Math.PI * 2, 0, 1.5), '#2b2f33', 0, 0.62, -0.02, g); pieza(cil(0.58, 0.6, 0.05, 14), '#1b1d20', 0, 0.67, 0.02, g); pieza(caja(0.6, 0.04, 0.24), '#1b1d20', 0, 0.68, 0.53, g).rotation.x = 0.3; const a = pieza(bola(0.15, 1), '#e8c24a', 0, 0.87, 0.47, g); a.scale.set(1.2, 1, 0.35); pieza(cil(0.13, 0.17, 0.07, 10), '#e8c24a', 0, 1.18, -0.02, g); pieza(new THREE.ConeGeometry(0.065, 0.36, 8), '#e8c24a', 0, 1.36, -0.02, g); }
  g.visible = o.gorro !== false; g.position.y = ing ? 0 : 0.06;
  for (let i = 0; i < 3; i++) pieza(bola(0.04, 1), '#e8c24a', 0, 0.7 - i * 0.17, 0.27, m.cad);
  if (o.jefe) [-1, 1].forEach((q) => pieza(caja(0.26, 0.06, 0.2), '#e8c24a', q * 0.38, 0.84, 0, m.cad));
  return {...m, gorro: g};
};
/** Parapeto de sacos terreros con nieve encima. */
export const Sacos = (p: THREE.Object3D, z: number, ancho = 9, filas = 3, x0 = 0) => {
  const g = grupo(p, x0, 0, z);
  for (let f = 0; f < filas; f++) for (let i = 0; i * 0.62 < ancho; i++) { const s = pieza(bola(0.36, 1), (i + f) % 3 ? '#a8946c' : '#96835e', -ancho / 2 + i * 0.62 + (f % 2) * 0.31, 0.2 + f * 0.33, Math.sin(i * 5 + f) * 0.05, g); s.scale.set(1.02, 0.56, 0.8); s.rotation.z = Math.sin(i * 7 + f * 3) * 0.08; }
  for (let i = 0; i * 0.62 < ancho; i++) { const s = pieza(bola(0.34, 1), '#f4f8fb', -ancho / 2 + i * 0.62 + (filas % 2 ? 0 : 0.31), 0.12 + filas * 0.33, 0, g); s.scale.set(1.05, 0.3, 0.8); }
  return g;
};
/** Abeto con velas; devuelve las llamas para encenderlas. */
export const Abeto = (p: THREE.Object3D, x: number, y: number, z: number, e = 1) => {
  const g = grupo(p, x, y, z); g.scale.setScalar(e); pieza(cil(0.08, 0.1, 0.4), '#5a3a22', 0, 0.2, 0, g); [0, 1, 2].forEach((i) => pieza(new THREE.ConeGeometry(0.62 - i * 0.15, 0.75, 9), '#2f6b45', 0, 0.65 + i * 0.42, 0, g));
  return [...Array(9)].map((_, i) => { const a = i * 2.4, k = Math.floor(i / 3), r = 0.56 - k * 0.15, y2 = 0.42 + k * 0.42, c = Math.cos(a) * r, d = Math.abs(Math.sin(a)) * r + 0.05; pieza(cil(0.035, 0.035, 0.16, 6), '#f6efe0', c, y2, d, g); const f = brilla(pieza(bola(0.07, 1), '#ffd36b', c, y2 + 0.15, d, g), '#ffb020', 1.6); f.scale.y = 1.7; f.castShadow = false; return f; });
};
/** Tierra de nadie nevada: devuelve la función que hace caer la nieve. */
export const Nevada = (s: THREE.Scene, o: {cielo?: string; suelo?: string; sol?: string; luz?: number; copos?: number} = {}) => {
  const {cielo = '#a9cfe6', suelo = '#e3edf4', sol = '#fff0d8', luz = 1, copos = 90} = o; s.background = new THREE.Color(cielo); s.fog = new THREE.Fog(cielo, 16, 52);
  const pl = pieza(new THREE.PlaneGeometry(120, 120, 60, 60), suelo, 0, 0, 0, s); pl.rotation.x = -Math.PI / 2; pl.castShadow = false; const q = pl.geometry.attributes.position; for (let i = 0; i < q.count; i++) { const d = Math.hypot(q.getX(i), q.getY(i)); if (d > 7) q.setZ(i, Math.abs(Math.sin(i * 12.9)) * 0.55); } pl.geometry.computeVertexNormals();
  for (let i = 0; i < 9; i++) { const x = (i - 4) * 3.4 + Math.sin(i * 5) * 1.2, z = -13 - (i % 3) * 4, a = grupo(s, x, 0, z); pieza(cil(0.13, 0.24, 3.4, 6), '#4d4038', 0, 1.7, 0, a); [[1, 2.5], [-1, 3]].forEach(([k, y]) => { const r = pieza(cil(0.05, 0.1, 1.3, 5), '#4d4038', k * 0.45, y, 0, a); r.rotation.z = -k * 0.9; }); a.rotation.z = Math.sin(i * 3) * 0.1; }
  luces(s, sol); s.children.forEach((x) => { if (x instanceof THREE.Light) x.intensity *= luz; });
  const c = [...Array(copos)].map((_, i) => { const m = brilla(pieza(bola(0.035 + (i % 3) * 0.012, 0), '#ffffff', 0, 0, 0, s), '#ffffff', 0.5); m.castShadow = false; return m; });
  return (t: number) => c.forEach((m, i) => { const y = 7.5 - ((t * (0.7 + (i % 5) * 0.12) + i * 0.83) % 7.5); m.position.set(((i * 1.37) % 9) - 4.5 + Math.sin(t + i) * 0.25, y, ((i * 2.11) % 7) - 4.5); });
};
export const Alambrada = (p: THREE.Object3D, x: number, z: number, n = 3, ry = 0) => {
  const g = grupo(p, x, 0, z); g.rotation.y = ry; for (let i = 0; i < n; i++) [-1, 1].forEach((k) => { pieza(cil(0.05, 0.06, 1.5, 5), '#5a4532', i * 1.5, 0.6, 0, g).rotation.z = k * 0.6; });
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < 3; j++) { const a = pieza(new THREE.TorusGeometry(0.34, 0.018, 4, 12), '#3a3a3a', 0.4 + i * 1.5 + j * 0.36, 0.75, 0, g); a.rotation.y = 0.7; } return g;
};
export const Fusil = (p: THREE.Object3D) => { const g = grupo(p); pieza(caja(0.09, 0.16, 0.6), '#7a4a26', 0, -0.03, -0.62, g); pieza(caja(0.08, 0.1, 1.0), '#8a5a33', 0, 0.02, 0.1, g); pieza(cil(0.028, 0.028, 1.3, 6), '#33363a', 0, 0.08, 0.35, g).rotation.x = Math.PI / 2; return g; };
export const Tijeras = (p: THREE.Object3D) => {
  const g = grupo(p), h = [-1, 1].map((k) => { const a = grupo(g); pieza(caja(0.05, 0.5, 0.025), '#cfd8de', 0, 0.25, k * 0.015, a); pieza(new THREE.TorusGeometry(0.085, 0.026, 5, 10), '#b3201d', k * 0.05, -0.12, 0, a); return a; });
  return {g, abre: (k: number) => h.forEach((a, i) => { a.rotation.z = (i ? 1 : -1) * k; })};
};
/** Cartel o sábana con texto. */
export const Cartel = (p: THREE.Object3D, lineas: string[], w = 2, h = 1.1, fondo = '#f6efe0', tinta = '#1b1410', palo = true) => {
  const g = grupo(p), c = document.createElement('canvas'); c.width = 1024; c.height = Math.round(1024 * h / w); const x = c.getContext('2d')!; x.fillStyle = fondo; x.fillRect(0, 0, c.width, c.height); x.fillStyle = tinta; x.textAlign = 'center'; x.textBaseline = 'middle';
  const tam = Math.min(c.height / lineas.length * 0.72, 1700 / Math.max(...lineas.map((l) => l.length))); x.font = `bold ${tam}px sans-serif`; lineas.forEach((l, i) => x.fillText(l, 512, c.height * (i + 0.5) / lineas.length + 6, 960));
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; const m = pieza(caja(w, h, 0.05), fondo, 0, 0, 0, g); (m.material as THREE.MeshStandardMaterial).dispose(); m.material = [0, 1, 2, 3, 4, 5].map((i) => new THREE.MeshStandardMaterial(i === 4 ? {map: tx, roughness: 0.9} : {color: fondo})) as unknown as THREE.Material;
  if (palo) pieza(cil(0.05, 0.05, 1.5, 6), '#6d4527', 0, -h / 2 - 0.5, -0.05, g); return g;
};


// ---------- París, años veinte ----------
const _v = new THREE.Vector3(), _q = new THREE.Quaternion(), ABAJO = new THREE.Vector3(0, -1, 0);
/** Estira un brazo hacia un punto de la escena y deja ahí el objeto que lleve en la mano. */
export const alcanza = (m: ReturnType<typeof Soldado>, b: ReturnType<typeof Soldado>['bi'], x: number, y: number, z: number, o?: THREE.Object3D) => { m.g.updateWorldMatrix(true, true); const h = b.a.getWorldPosition(new THREE.Vector3()); _v.set(x, y, z).sub(h).normalize(); o?.position.copy(h).addScaledVector(_v, 0.86); m.cad.getWorldQuaternion(_q); _v.applyQuaternion(_q.invert()); b.a.quaternion.setFromUnitVectors(ABAJO, _v); b.b.rotation.set(0, 0, 0); };
/** Señor con traje: chaqueta, camisa, corbata y sombrero (fedora, bombín o chistera). */
export const Trajeado = (p: THREE.Object3D, o: {traje?: string; corbata?: string; pelo?: string; piel?: string; bigote?: boolean; barba?: string; sombrero?: 'fedora' | 'bombin' | 'chistera' | 'nada'; color?: string; gordo?: number} = {}) => {
  const {traje = '#3d4250', color = '#5a4636', sombrero = 'fedora'} = o, m = Soldado(p, {civil: true, gorra: 'nada', ropa: traje, pelo: o.pelo ?? '#20160f', piel: o.piel, bigote: o.bigote}), k = o.gordo ?? 1;
  const c = pieza(cil(0.35, 0.43, 0.86, 10), traje, 0, 0.41, 0, m.cad); c.scale.set(k, 1, 0.86 * k); const z = 0.27 * k;
  const sh = new THREE.Shape([new THREE.Vector2(-0.17, 0.4), new THREE.Vector2(0.17, 0.4), new THREE.Vector2(0, -0.12)]); pieza(new THREE.ExtrudeGeometry(sh, {depth: 0.05, bevelEnabled: false}), '#f7f4ec', 0, 0.42, z + 0.02, m.cad); const co = pieza(new THREE.ConeGeometry(0.065, 0.4, 4), o.corbata ?? '#b3201d', 0, 0.62, z + 0.09, m.cad); co.scale.z = 0.4;
  [-1, 1].forEach((q) => { const l = pieza(caja(0.1, 0.52, 0.04), traje, q * 0.135, 0.57, z + 0.07, m.cad); l.rotation.z = q * -0.3; }); [0.22, 0.08].forEach((y) => pieza(bola(0.03, 1), '#e8c24a', 0, y, z + 0.12, m.cad)); pieza(caja(0.12, 0.08, 0.03), '#f7f4ec', 0.23, 0.6, z + 0.03, m.cad).rotation.z = 0.2;
  if (o.barba) { const b = pieza(new THREE.ConeGeometry(0.3, 0.6, 8), o.barba, 0, -0.06, 0.3, m.cab); b.rotation.x = Math.PI - 0.12; b.scale.z = 0.6; }
  const hats: Record<string, THREE.Group> = {}; (['fedora', 'bombin', 'chistera'] as const).forEach((n) => { const h = grupo(m.cab, 0, 0.8, -0.03); hats[n] = h; h.visible = n === sombrero;
    if (n === 'fedora') { pieza(cil(0.76, 0.72, 0.05, 14), color, 0, 0, 0.03, h); pieza(cil(0.4, 0.51, 0.38, 10), color, 0, 0.2, 0, h); pieza(cil(0.515, 0.525, 0.1, 10), '#1b1410', 0, 0.07, 0, h); }
    if (n === 'bombin') { pieza(cil(0.68, 0.66, 0.05, 14), color, 0, 0, 0.02, h); pieza(new THREE.SphereGeometry(0.5, 11, 6, 0, Math.PI * 2, 0, 1.57), color, 0, 0.0, 0, h); pieza(cil(0.51, 0.515, 0.08, 11), '#1b1410', 0, 0.06, 0, h); }
    if (n === 'chistera') { pieza(cil(0.7, 0.68, 0.05, 14), '#1b1d22', 0, 0, 0.02, h); pieza(cil(0.5, 0.46, 0.72, 12), '#24262c', 0, 0.38, 0, h); pieza(cil(0.485, 0.49, 0.12, 12), '#b3201d', 0, 0.1, 0, h); } });
  return {...m, hats};
};
export const viga = (p: THREE.Object3D, a: number[], b: number[], r: number, c: string) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), m = pieza(caja(r, d.length() + r * 0.5, r), c, 0, 0, 0, p); m.position.copy(A).add(B).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); return m; };
/** Torre Eiffel de `h` de alto. */
export const Eiffel = (p: THREE.Object3D, h = 9, c = '#8a5f3d') => {
  const g = grupo(p), Y = [0, 0.09, 0.185, 0.28, 0.375, 0.52, 0.7, 0.9].map((y) => y * h), W = [0.205, 0.165, 0.128, 0.094, 0.07, 0.043, 0.024, 0.012].map((w) => w * h), O = '#6f4a2e';
  for (let i = 0; i < Y.length - 1; i++) { const r = h * (0.019 - i * 0.0016); for (let q = 0; q < 4; q++) { const sx = q % 2 ? 1 : -1, sz = q < 2 ? 1 : -1; viga(g, [sx * W[i], Y[i], sz * W[i]], [sx * W[i + 1], Y[i + 1], sz * W[i + 1]], r, c); if (i < 4) { const e = 0.45; viga(g, [sx * W[i] * e, Y[i], sz * W[i]], [sx * W[i + 1] * (i === 3 ? 0.1 : e), Y[i + 1], sz * W[i + 1]], r * 0.75, c); viga(g, [sx * W[i], Y[i], sz * W[i]], [sx * W[i + 1] * e, Y[i + 1], sz * W[i + 1]], r * 0.45, O); viga(g, [sx * W[i] * e, Y[i], sz * W[i]], [sx * W[i + 1], Y[i + 1], sz * W[i + 1]], r * 0.45, O); } }
    if (i >= 4) [1, -1].forEach((s) => { viga(g, [-W[i], Y[i], s * W[i]], [W[i + 1], Y[i + 1], s * W[i + 1]], r * 0.5, O); viga(g, [W[i], Y[i], s * W[i]], [-W[i + 1], Y[i + 1], s * W[i + 1]], r * 0.5, O); }); }
  [[2, 1.18], [4, 1.35], [7, 2.6]].forEach(([i, k]) => { pieza(caja(W[i] * 2 * k, h * 0.022, W[i] * 2 * k), c, 0, Y[i], 0, g); pieza(caja(W[i] * 2 * k * 0.94, h * 0.012, W[i] * 2 * k * 0.94), '#c08a55', 0, Y[i] + h * 0.017, 0, g); });
  const a = pieza(new THREE.TorusGeometry(h * 0.115, h * 0.009, 5, 14, Math.PI), c, 0, h * 0.055, W[1] * 1.02, g); a.scale.y = 0.95; pieza(cil(h * 0.014, h * 0.02, h * 0.05, 8), c, 0, h * 0.93, 0, g); pieza(cil(h * 0.002, h * 0.006, h * 0.09, 5), O, 0, h * 0.99, 0, g); return g;
};
/** Calle de París con edificios claros, tejados grises y farolas. */
export const Paris = (s: THREE.Scene, o: {cielo?: string; suelo?: string; sol?: string; luz?: number; ancho?: number; ventana?: string} = {}) => {
  const {cielo = '#f7b27a', suelo = '#b9a58c', sol = '#ffdcae', luz = 1, ancho = 5.6, ventana = '#5c7384'} = o; s.background = new THREE.Color(cielo); s.fog = new THREE.Fog(cielo, 20, 70); const pl = pieza(new THREE.PlaneGeometry(140, 140), suelo, 0, 0, 0, s); pl.rotation.x = -Math.PI / 2; pl.castShadow = false;
  for (let i = 0; i < 4; i++) [-1, 1].forEach((q) => { const g = grupo(s, q * (ancho + i * 0.5), 0, -3 - i * 4.4), h = 4.4 + ((i * 2 + q) % 3) * 0.5; g.rotation.y = -q * 1.05; pieza(caja(4, h, 3), i % 2 ? '#ead9bd' : '#f0e4cc', 0, h / 2, 0, g); const te = pieza(cil(2.0, 2.75, 1.1, 4), '#66707c', 0, h + 0.55, 0, g); te.rotation.y = Math.PI / 4; te.scale.z = 0.78; for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) { pieza(caja(0.55, 0.85, 0.08), ventana, -1.25 + x * 1.25, 0.95 + y * 1.35, 1.52, g); pieza(caja(0.75, 0.08, 0.16), '#4a4f57', -1.25 + x * 1.25, 0.5 + y * 1.35, 1.58, g); } });
  luces(s, sol); s.children.forEach((x) => { if (x instanceof THREE.Light) x.intensity *= luz; });
};
export const Farola = (p: THREE.Object3D, x: number, z: number, luz = 0) => { const g = grupo(p, x, 0, z); pieza(cil(0.06, 0.1, 2.9, 8), '#2f3a3a', 0, 1.45, 0, g); pieza(cil(0.16, 0.2, 0.2, 8), '#2f3a3a', 0, 0.1, 0, g); const f = pieza(cil(0.2, 0.13, 0.4, 6), '#ffe9a8', 0, 3.1, 0, g); if (luz) { brilla(f, '#ffcf5a', 1.6); const l = new THREE.PointLight('#ffc45e', luz, 10, 1.3); l.position.set(0, 3, 0.5); g.add(l); } pieza(new THREE.ConeGeometry(0.27, 0.22, 6), '#2f3a3a', 0, 3.4, 0, g); return g; };
export const Maleta = (p: THREE.Object3D) => { const g = grupo(p); pieza(caja(0.8, 0.52, 0.26), '#8a4f2a', 0, 0, 0, g); [-0.27, 0.27].forEach((x) => pieza(caja(0.08, 0.54, 0.28), '#5a3018', x, 0, 0, g)); pieza(new THREE.TorusGeometry(0.11, 0.028, 5, 10, Math.PI), '#5a3018', 0, 0.26, 0, g); return g; };
export const Billete = (p: THREE.Object3D) => { const g = grupo(p); pieza(caja(0.46, 0.24, 0.015), '#8fbf86', 0, 0, 0, g); pieza(cil(0.075, 0.075, 0.02, 12), '#4d7d4a', 0, 0, 0.005, g).rotation.x = Math.PI / 2; return g; };

// ---------- Animales ----------
/** Caballo cabezón: mira hacia +z. `ojos(x, y, abre)` mueve las pupilas; `pata(k)` levanta la mano derecha (0 suelo, 1 arriba). */
export const Caballo = (p: THREE.Object3D, C = '#b8702f', O = '#4a2812') => {
  const CL = '#f0dcc0', g = grupo(p), cad = grupo(g, 0, 1.62, 0);
  const cu = pieza(bola(0.72), C, 0, 0, 0, cad); cu.scale.set(0.88, 0.95, 1.5); const pe = pieza(bola(0.6), C, 0, 0.12, 0.72, cad); pe.scale.set(0.95, 1.1, 0.9); const gr = pieza(bola(0.62), C, 0, 0.08, -0.72, cad); gr.scale.set(1, 1.02, 0.95);
  const cola = grupo(cad, 0, 0.35, -1.25), co = pieza(bola(0.24, 1), O, 0, -0.5, -0.12, cola); co.scale.set(0.8, 2.6, 0.8);
  const cue = pieza(cil(0.33, 0.54, 1.35, 9), C, 0, 0.78, 1.0, cad); cue.rotation.x = 0.36; for (let i = 0; i < 6; i++) pieza(bola(0.2, 1), O, 0, 0.35 + i * 0.24, 0.48 + i * 0.1, cad).scale.set(0.5, 1, 1);
  const cab = grupo(cad, 0, 1.5, 1.28); const cr = pieza(bola(0.54), C, 0, 0.18, 0, cab); cr.scale.set(0.95, 1.05, 0.95); const ho = pieza(cil(0.3, 0.42, 0.82, 9), C, 0, -0.12, 0.5, cab); ho.rotation.x = 1.15; const mo = pieza(bola(0.36), '#8a5a44', 0, -0.3, 0.84, cab); mo.scale.set(1.05, 0.85, 0.85);
  const lu = pieza(bola(0.2, 1), CL, 0, 0.36, 0.42, cab); lu.scale.set(0.55, 1.5, 0.45); [-1, 1].forEach((q) => pieza(bola(0.055, 1), '#3a2018', q * 0.15, -0.2, 1.12, cab));
  const orejas = [-1, 1].map((q) => { const e = grupo(cab, q * 0.27, 0.62, -0.05); const a = pieza(new THREE.ConeGeometry(0.13, 0.42, 6), C, 0, 0.17, 0, e); a.rotation.z = -q * 0.22; pieza(new THREE.ConeGeometry(0.07, 0.28, 5), CL, q * 0.02, 0.14, 0.07, e).rotation.z = -q * 0.22; return e; });
  [[0, 0.72, 0.1, 0.2], [-0.1, 0.62, 0.3, 0.17], [0.09, 0.56, 0.38, 0.15], [0, 0.6, -0.25, 0.24]].forEach(([x, y, z, r]) => pieza(bola(r, 1), O, x, y, z, cab));
  const oj = [-1, 1].map((q) => { const o = grupo(cab, q * 0.29, 0.3, 0.36); pieza(bola(0.2), '#ffffff', 0, 0, 0, o).castShadow = false; const pu = pieza(bola(0.105), '#17120f', 0, 0, 0.14, o); const br = pieza(bola(0.03, 1), '#ffffff', 0.035, 0.05, 0.235, o); const pa = pieza(bola(0.208), C, 0, 0, 0, o); const ce = pieza(caja(0.27, 0.07, 0.08), O, 0, 0.24, 0.14, o); return {o, pu, br, pa, ce, q}; });
  const boca = grupo(cab, 0, -0.42, 1.0); const di = pieza(caja(0.46, 0.2, 0.12), '#fffdf4', 0, 0.02, 0.08, boca); for (let i = -2; i < 3; i++) pieza(caja(0.014, 0.2, 0.125), '#c9bfae', i * 0.085, 0.02, 0.082, boca); void di;
  const ante = [-1, 1].map((q) => { const a = grupo(cab, q * 0.52, 0.27, 0.42); pieza(caja(0.07, 0.62, 0.66), '#2f1b10', 0, 0, 0, a); return a; }), tira = [pieza(caja(1.1, 0.09, 0.09), '#2f1b10', 0, 0.6, 0.36, cab), pieza(caja(1.0, 0.62, 0.05), '#2f1b10', 0, 0.27, 0.74, cab)];
  const pata = (x: number, z: number) => { const a = grupo(g, x, 1.32, z); pieza(cil(0.2, 0.15, 0.68, 8), C, 0, -0.32, 0, a); const b = grupo(a, 0, -0.64, 0); pieza(cil(0.14, 0.12, 0.5, 8), CL, 0, -0.24, 0, b); pieza(cil(0.15, 0.21, 0.2, 9), '#2b2320', 0, -0.58, 0.02, b); return {a, b}; };
  pata(-0.36, 0.72); const P = pata(0.36, 0.72); pata(-0.36, -0.78); pata(0.36, -0.78);
  const tapa = (v: boolean) => { ante.forEach((x) => { x.visible = v; }); tira.forEach((x) => { x.visible = v; }); }; tapa(false);
  return {g, cad, cab, tapa, ante, tira,
    pata: (k: number) => { P.a.rotation.x = -k * 1.15; P.b.rotation.x = k * 1.7; },
    gesto: (t: number, o: {x?: number; y?: number; abre?: number; ceja?: number; dientes?: number} = {}) => { const {x = 0, y = 0, abre = 1, ceja = 0, dientes = 0} = o, par = (t + 0.7) % 2.7 < 0.13; oj.forEach((e) => { e.pu.position.set(x * 0.09, y * 0.08, 0.13); e.br.position.set(x * 0.09 + 0.035, y * 0.08 + 0.05, 0.225); e.o.scale.setScalar(abre); e.pa.visible = par; e.ce.position.y = 0.24 + Math.max(0, -ceja) * 0.09; e.ce.rotation.z = -e.q * ceja * 0.5; }); boca.visible = dientes > 0; boca.scale.set(0.7 + dientes * 0.4, 0.5 + dientes * 0.7, 1); orejas.forEach((e, i) => { e.rotation.x = Math.sin(t * 5 + i * 2) * 0.15; }); cola.rotation.z = Math.sin(t * 3) * 0.35; }};
};
