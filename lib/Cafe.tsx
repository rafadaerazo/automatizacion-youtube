import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import '@fontsource/anton';

/** Seña del canal: la taza que se llena según sube la locura, la salpicadura tras el gancho y el botón de suscribirse. Va encima de todo, menos de los subtítulos. */
const lim = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const, T = '#2a1712', CAFE = '#6b3a20', AMA = '#ffd21f';

const Taza: React.FC<{nivel: number; f: number; anda?: boolean}> = ({nivel, f, anda}) => {
  const y = 142 - nivel * 90, o = Math.sin(f * 0.3) * 4, loca = nivel > 0.97, abre = 11 + nivel * 7, id = React.useId();
  return <svg viewBox="0 0 160 170" width="100%" style={{overflow: 'visible', display: 'block'}}>
    <defs><clipPath id={id}><path d="M14 44 h104 l-9 92 q-2 14 -16 14 h-54 q-14 0 -16 -14 z" /></clipPath></defs>
    {nivel > 0.25 ? [46, 86].map((x, i) => <path key={x} d={`M${x} 32 q${Math.sin(f * 0.35 + i) * 14} -14 0 -28 q${-Math.sin(f * 0.35 + i) * 14} -14 0 -26`} stroke="#fff" strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.9 * nivel} />) : null}
    <path d="M112 66 q46 -4 38 30 q-8 26 -46 24" stroke={T} strokeWidth={26} fill="none" /><path d="M112 66 q46 -4 38 30 q-8 26 -46 24" stroke={AMA} strokeWidth={13} fill="none" />
    <path d="M14 44 h104 l-9 92 q-2 14 -16 14 h-54 q-14 0 -16 -14 z" fill={AMA} />
    <g clipPath={`url(#${id})`}><path d={`M0 ${y + o} q33 ${-9 - nivel * 5} 66 0 t66 0 V170 H0 z`} fill={CAFE} /><path d={`M0 ${y + o} q33 ${-9 - nivel * 5} 66 0 t66 0`} stroke="#d9a566" strokeWidth={8} fill="none" /></g>
    <path d="M14 44 h104 l-9 92 q-2 14 -16 14 h-54 q-14 0 -16 -14 z" fill="none" stroke={T} strokeWidth={8} strokeLinejoin="round" />
    {loca ? [18, 50, 104].map((x, i) => <path key={x} d={`M${x} 42 q-4 ${20 + ((f * 5 + i * 17) % 40)} 0 ${34 + ((f * 5 + i * 17) % 50)}`} stroke={CAFE} strokeWidth={15} fill="none" strokeLinecap="round" />) : null}
    {[44, 86].map((x) => <g key={x}><circle cx={x} cy={88} r={abre + 4} fill="#fff" stroke={T} strokeWidth={5} /><circle cx={x + (loca ? Math.sin(f * 1.3) * 4 : 3)} cy={88 + (loca ? Math.cos(f * 1.3) * 4 : 0)} r={loca ? 5 : 7} fill={T} /></g>)}
    {nivel > 0.6 ? <ellipse cx={65} cy={122} rx={9 + nivel * 4} ry={5 + nivel * 7} fill="#8f1f2a" stroke={T} strokeWidth={5} /> : <path d="M53 118 q12 9 24 0" stroke={T} strokeWidth={6} fill="none" strokeLinecap="round" />}
    {anda ? [44, 84].map((x, i) => <path key={x} d={`M${x} 150 v${12 + Math.sin(f * 0.9 + i * Math.PI) * 5} h12`} stroke={T} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />) : null}
  </svg>;
};

/** Mancha de café que tapa la pantalla: 0,9 s, sin parar la voz. */
const MANCHA = 27;
const Mancha: React.FC<{f: number}> = ({f}) => {
  if (f < 0 || f >= MANCHA) return null;
  const cae = interpolate(f, [0, 6], [-900, 0], {...lim, easing: (t) => t * t}), g = f - 6, r = interpolate(f, [6, 11], [0, 1500], lim), baja = interpolate(f, [18, MANCHA], [0, 2500], {...lim, easing: (t) => t * t}), ap = g > 0 ? Math.exp(-g / 3) * Math.cos(g) : 0;
  const borde = [...Array(10)].map((_, i) => `Q${i * 120 + 30} ${-90 - ((i * 73) % 5) * 45} ${i * 120 + 60} ${-20 - ((i * 37) % 3) * 30} T${(i + 1) * 120} 0`).join(' ');
  return <AbsoluteFill><svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
    {f < 18 ? <><circle cx={540} cy={860} r={r} fill={CAFE} />{[...Array(11)].map((_, i) => { const a = i * 0.571; return <circle key={i} cx={540 + Math.cos(a) * r * 1.25} cy={860 + Math.sin(a) * r * 1.25} r={40 + (i % 4) * 26} fill={i % 3 ? CAFE : '#d9a566'} />; })}</> : <g transform={`translate(0 ${baja})`}><path d={`M0 0 ${borde} V2200 H0 z`} fill={CAFE} /></g>}
  </svg>
  <div style={{position: 'absolute', left: 340, top: 560, width: 400, transform: `translateY(${cae + baja}px) scale(${1 + ap * 0.22}, ${1 - ap * 0.25})`, transformOrigin: '50% 100%'}}><Taza nivel={0.7} f={f} /></div>
  {g > 1 ? <div style={{position: 'absolute', top: 1010, left: 0, right: 0, textAlign: 'center', fontFamily: 'Anton', fontSize: 128, lineHeight: 1.05, color: '#fff', WebkitTextStroke: `14px ${T}`, paintOrder: 'stroke fill', transform: `translateY(${baja}px) scale(${1 + Math.exp(-g / 3) * 0.5}) rotate(-3deg)`}}>HISTORIAS<br /><span style={{color: AMA}}>CON CAFÉ</span></div> : null}</AbsoluteFill>;
};

const BOTON_S = 2.6, GOLPE = 27;
const Boton: React.FC<{f: number; fps: number}> = ({f, fps}) => {
  const fin = BOTON_S * fps; if (f < 0 || f >= fin) return null;
  const entra = interpolate(f, [0, 8], [0, 1], {...lim, easing: (t) => 1 - (1 - t) ** 3}), sale = interpolate(f, [fin - 9, fin - 1], [0, 1], {...lim, easing: (t) => t * t}), dado = f >= GOLPE, g = f - GOLPE, ap = dado ? Math.exp(-g / 4) * Math.cos(g * 0.9) : 0;
  return <div style={{position: 'absolute', top: 300, left: 0, right: 0, height: 130, transform: `translateY(${(entra - 1) * 480 - sale * 620}px)`}}>
    <div style={{position: 'absolute', left: 230, width: 620, height: 128, borderRadius: 30, background: dado ? '#1f9a5a' : '#e0202b', border: '7px solid #fff', boxSizing: 'border-box', boxShadow: `0 ${14 - 10 * Math.max(0, ap)}px 0 ${dado ? '#0f5f37' : '#8f0f18'}, 0 26px 34px #0006`, transform: `translateY(${10 * Math.max(0, ap)}px) scale(${1 + ap * 0.06}, ${1 - ap * 0.18})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Anton', fontSize: dado ? 70 : 92, color: '#fff'}}>{dado ? 'UNA HISTORIA AL DÍA' : 'SUSCRÍBETE'}</div></div>;
};

/** niveles: [segundo, de 0 a 1]; mancha y boton: segundo en que empiezan (sin rótulo durante el botón). */
export const Cafe: React.FC<{niveles: [number, number][]; mancha: number; boton: number; hasta: number}> = ({niveles, mancha, boton, hasta}) => {
  const f = useCurrentFrame(), {fps} = useVideoConfig(), t = f / fps, i = niveles.reduce((k, n, j) => (t >= n[0] ? j : k), 0), [t0, n0] = niveles[i], u = t - t0, ant = niveles[i - 1]?.[1] ?? n0;
  const nivel = ant + (n0 - ant) * Math.min(1, u / 0.35), salto = i ? Math.exp(-u * 5) * Math.sin(u * 22) : 0, loca = nivel > 0.97, fm = f - Math.round(mancha * fps), fb = f - Math.round(boton * fps), enBoton = fb >= 0 && fb < BOTON_S * fps;
  const ver = fm >= 18 && t < hasta, sale = interpolate(fm, [18, 26], [-260, 0], lim);
  // Durante el botón, la propia taza deja su sitio, salta encima y vuelve
  const B = BOTON_S * fps, x = enBoton ? interpolate(fb, [6, GOLPE, B - 12, B - 1], [36, 455, 455, 36], lim) : 36, y = enBoton ? interpolate(fb, [6, GOLPE, B - 12, B - 1], [430, 112, 112, 430], lim) - (fb < GOLPE ? Math.sin(interpolate(fb, [6, GOLPE], [0, 1], lim) * Math.PI) * 120 : 0) : 430;
  const gb = fb - GOLPE, ap = enBoton && gb >= 0 ? Math.exp(-gb / 4) * Math.cos(gb * 0.9) : 0;
  return <AbsoluteFill style={{pointerEvents: 'none'}}>
    <Boton f={fb} fps={fps} />
    {ver ? <div style={{position: 'absolute', left: x + sale, top: y, width: 178, filter: 'drop-shadow(0 8px 10px #0007)', transform: `rotate(${salto * 9 + (loca && !enBoton ? Math.sin(f * 1.6) * 5 : 0)}deg) scale(${1 + Math.abs(salto) * 0.16 + ap * 0.12}, ${1 + Math.abs(salto) * 0.16 - ap * 0.2})`, transformOrigin: '50% 100%'}}><Taza nivel={nivel} f={f} anda={enBoton} />
      {enBoton ? null : <div style={{fontFamily: 'Anton', textAlign: 'center', color: '#fff', WebkitTextStroke: `9px ${T}`, paintOrder: 'stroke fill', lineHeight: 1.08, marginTop: 6}}><div style={{fontSize: 40, marginLeft: -22}}>LOCURA</div><div style={{fontSize: 56, marginLeft: -22, color: loca ? '#ff4a3a' : AMA}}>{Math.round(nivel * 100)}%</div></div>}</div> : null}
    <Mancha f={fm} />
  </AbsoluteFill>;
};
