import React from 'react';
import {AbsoluteFill, Audio, Composition, Sequence, registerRoot, spring, staticFile, useCurrentFrame} from 'remotion';
import '@fontsource/bangers';
import '@fontsource/anton';
import tiempos from './tiempos.json';
import guion from '../guion.json';
import {Animar, Camion, Escena3D, Exterior, Montar, Municion, Oso, Soldado, andar, habla} from '../../../lib/m3d';

// 0: el oso saluda en la fila de soldados
const fila: Montar = (s) => {
  Exterior(s);
  const sol = [-1.75, 1.75].map((x, i) => { const m = Soldado(s, {bigote: !i, gorra: i ? 'casco' : 'boina', pelo: i ? '#8a5a2b' : '#3a2417'}); m.g.position.set(x, 0, 0); return m; });
  const o = Oso(s, {gorra: true}); o.g.position.z = 0.1;
  return (t, c) => {
    const k = Math.min(1, Math.max(0, (t - 0.5) * 5));
    o.bd.a.rotation.z = 0.25 + k * 1.75; o.bd.b.rotation.z = k * 1.95; o.bi.a.rotation.z = -0.2; o.gesto({ceja: -0.3, risa: 1, ojos: 1.15}, t); o.cab.rotation.z = Math.sin(t * 3) * 0.04;
    sol.forEach((m, i) => { m.cab.rotation.y = (i ? -1 : 1) * Math.min(1, Math.max(0, (t - 0.9) * 4)) * 0.95; m.gesto({ceja: -0.8, boca: t > 1 ? 0.9 : 0, ojos: t > 1 ? 1.45 : 1}, t + i); m.bi.a.rotation.z = -0.12; m.bd.a.rotation.z = 0.12; });
    c.position.set(0.2, 1.9, 10.4 - t * 0.6); c.lookAt(0, 1.75, 0);
  };
};
// 1: primer plano del soldado
const queja: Montar = (s) => {
  Exterior(s); const k = Camion(s); k.position.set(2.6, 0, -4.5); k.rotation.y = -0.6;
  const m = Soldado(s, {bigote: true, pelo: '#3a2417'});
  return (t, c) => { m.gesto({ceja: 0.7, boca: habla(t), ojos: 1.2}, t); m.cab.rotation.y = Math.sin(t * 4) * 0.12; m.cab.rotation.z = Math.sin(t * 6) * 0.05; m.bd.a.rotation.set(-0.9, 0, 0.5); m.bd.b.rotation.x = -1.3 + Math.sin(t * 9) * 0.25; m.bi.a.rotation.set(-0.9, 0, -0.5); m.bi.b.rotation.x = -1.3 + Math.sin(t * 9 + 1) * 0.25; c.position.set(-0.5, 2.25, 4.6 - t * 0.2); c.lookAt(0.05, 2, 0); };
};
// 2: carga la caja andando
const carga: Montar = (s) => {
  Exterior(s, {cielo: '#e9b07a'}); const k = Camion(s); k.position.set(-2.4, 0, -4); k.rotation.y = 0.7;
  const o = Oso(s, {gorra: true}), q = Municion(o.cad); q.position.set(0, 0.62, 1.05);
  const m = Soldado(s, {gorra: 'casco'}); m.g.position.set(2.1, 0, -1.6); m.g.rotation.y = -0.5;
  return (t, c) => { andar(o, t, 8, 0.5); o.g.position.z = -2.2 + t * 0.45; [o.bi, o.bd].forEach((b, i) => { b.a.rotation.set(-0.75, 0, (i ? -1 : 1) * 0.12); b.b.rotation.x = -0.85; }); o.gesto({risa: 1, ceja: -0.3}, t); m.gesto({ojos: 1.5, boca: 1, ceja: -0.8}, t); m.bi.a.rotation.z = -2.4; m.bd.a.rotation.z = 2.4; c.position.set(1.1 - t * 0.3, 1.6, 8.6); c.lookAt(0, 1.7, 0); };
};
const E: Montar[] = [fila, queja, carga];
const T = tiempos as number[][], FPS = 30;
const Subs: React.FC<{i: number}> = ({i}) => {
  const t = useCurrentFrame() / FPS, w = guion.lineas[i].texto.split(' '), dur = T[i][1] - T[i][0] - 0.25;
  const tot = w.reduce((a, x) => a + x.length + 2, 0); let c = 0;
  const ws = w.map((x) => { const s = (c / tot) * dur; c += x.length + 2; return {x, s}; });
  const act = Math.max(0, ws.filter((z) => z.s <= t).length - 1), g = Math.floor(act / 4) * 4;
  return <div style={{position: 'absolute', left: 80, right: 80, top: 1330, textAlign: 'center', fontFamily: 'Bangers', fontSize: 100, lineHeight: 1.2, letterSpacing: 2, textTransform: 'uppercase', color: '#fff'}}>
    {ws.slice(g, g + 4).map((z, k) => <span key={k} style={{display: 'inline-block', margin: '0 8px', padding: '0 14px', borderRadius: 14, background: g + k === act ? '#ffd21f' : 'transparent', color: g + k === act ? '#1b1410' : '#fff', WebkitTextStroke: g + k === act ? '0' : '16px #1b1410', paintOrder: 'stroke fill'}}>{z.x}</span>)}
  </div>;
};
const Rotulo: React.FC<{x: string; c: string}> = ({x, c}) => {
  const k = spring({frame: useCurrentFrame() - 8, fps: FPS, config: {damping: 11, stiffness: 190}});
  return <div style={{position: 'absolute', top: 245, left: 0, right: 0, textAlign: 'center', transform: `scale(${k}) rotate(-3deg)`}}><span style={{background: c, color: '#fff', fontFamily: 'Anton', fontSize: 82, padding: '10px 38px', borderRadius: 18, boxShadow: '0 10px 24px #0006'}}>{x}</span></div>;
};
const R = [['SOLDADO WOJTEK', '#b3201d'], ['EL SARGENTO', '#24507a'], ['CARGANDO MUNICIÓN', '#4d6b2c']];
const Short: React.FC = () => <AbsoluteFill><Audio src={staticFile('voz.wav')} /><Audio src={staticFile('fondo.wav')} volume={0.4} />{E.map((m, i) => {
  const a = Math.round(T[i][0] * FPS), b = i < 2 ? Math.round(T[i + 1][0] * FPS) : TOTAL;
  return <Sequence key={i} from={a} durationInFrames={b - a}><Escena3D montar={m} /><Rotulo x={R[i][0]} c={R[i][1]} /><Subs i={i} /></Sequence>;
})}</AbsoluteFill>;
const TOTAL = Math.ceil((T[2][1] + 0.6) * FPS);
registerRoot(() => <Composition id="Short" component={Short} width={1080} height={1920} fps={30} durationInFrames={TOTAL} />);
