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
  const ojos = [-1, 1].map((s) => { const o = pieza(bola(0.085 * k), '#17120f', s * sep, y, z, cabeza); o.scale.z = 0.45; const b = pieza(bola(0.025 * k, 1), '#ffffff', s * sep + 0.03 * k, y + 0.035 * k, z + 0.035 * k, cabeza); return [o, b]; });
  const cejas = [-1, 1].map((s) => pieza(caja(0.2 * k, 0.045 * k, 0.05), '#2c1a10', s * sep, y + 0.19 * k, z + 0.02, cabeza));
  const boca = pieza(bola(0.1 * k), '#4a1010', 0, bocaY, bocaZ, cabeza);
  const lengua = pieza(bola(0.06 * k), '#d8595c', 0, bocaY - 0.03 * k, bocaZ + 0.025, cabeza);
  const sonrisa = pieza(new THREE.TorusGeometry(0.15 * k, 0.03 * k, 6, 12, Math.PI), '#2c1210', 0, bocaY + 0.05 * k, bocaZ + 0.05, cabeza); sonrisa.rotation.z = Math.PI;
  return (g: Gesto, t: number) => {
    const parp = t % 2.7 > 2.58 ? 0.12 : 1, oj = (g.ojos ?? 1) * parp, b = g.boca ?? 0;
    ojos.forEach(([o, r]) => { o.scale.set(g.ojos ?? 1, oj, 0.45); r.visible = parp === 1; });
    cejas.forEach((c, i) => { c.rotation.z = (i ? 1 : -1) * (g.ceja ?? 0) * 0.45; c.position.y = y + 0.19 * k + Math.max(0, (g.ojos ?? 1) - 1) * 0.12; });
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

export const Soldado = (p: THREE.Object3D, o: {piel?: string; ropa?: string; pelo?: string; bigote?: boolean; gorra?: 'boina' | 'casco' | 'nada'} = {}) => {
  const {piel = '#e8b48c', ropa = '#8d8152', pelo = '#5b3a22', gorra = 'boina'} = o;
  const g = grupo(p), cad = grupo(g, 0, 0.95, 0);
  pieza(cil(0.3, 0.36, 0.78, 10), ropa, 0, 0.42, 0, cad).scale.z = 0.75;
  pieza(cil(0.375, 0.375, 0.1, 10), '#4d3a22', 0, 0.1, 0, cad).scale.z = 0.77;
  [-1, 1].forEach((s) => pieza(caja(0.19, 0.17, 0.04), '#766b41', s * 0.16, 0.56, 0.245, cad));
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

export const Oso = (p: THREE.Object3D, o: {gorra?: boolean} = {}) => {
  const PELO = '#7b4a28', CLARO = '#c08a55';
  const g = grupo(p), cad = grupo(g, 0, 0.85, 0);
  const tr = pieza(bola(0.78), PELO, 0, 0.62, 0, cad); tr.scale.set(1, 1.22, 0.86);
  const pz = pieza(bola(0.6), CLARO, 0, 0.55, 0.22, cad); pz.scale.set(0.9, 1.1, 0.82);
  const cab = grupo(cad, 0, 1.55, 0.05); const cr = pieza(bola(0.62), PELO, 0, 0.35, 0, cab); cr.scale.set(1.08, 0.98, 0.95);
  [-1, 1].forEach((s) => { const e = pieza(bola(0.21, 1), PELO, s * 0.5, 0.83, -0.05, cab); e.scale.z = 0.55; const i = pieza(bola(0.12, 1), CLARO, s * 0.5, 0.82, 0.07, cab); i.scale.z = 0.4; });
  const h = pieza(bola(0.32), CLARO, 0, 0.18, 0.52, cab); h.scale.set(1.1, 0.8, 0.85);
  const n = pieza(bola(0.115, 1), '#17120f', 0, 0.31, 0.8, cab); n.scale.set(1.25, 0.8, 0.7);
  const gesto = cara(cab, 0.555, 0.5, 0.23, 1.15, 0.1, 0.77);
  if (o.gorra) { const q = grupo(cab, 0.04, 0.96, 0.05); q.rotation.z = -0.12; const a = pieza(cil(0.24, 0.36, 0.26, 4), '#7a6f45', 0, 0, 0, q); a.scale.set(0.75, 1, 1.35); a.rotation.y = 0; pieza(caja(0.09, 0.09, 0.03), '#e8c24a', 0, -0.03, 0.42, q); }
  const bi = extremidad(cad, -0.7, 1.05, 0.23, 0.45, PELO, PELO, '#5d361c'), bd = extremidad(cad, 0.7, 1.05, 0.23, 0.45, PELO, PELO, '#5d361c');
  const pi = extremidad(g, -0.34, 0.82, 0.27, 0.3, PELO, PELO, '#5d361c', true), pd = extremidad(g, 0.34, 0.82, 0.27, 0.3, PELO, PELO, '#5d361c', true);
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
