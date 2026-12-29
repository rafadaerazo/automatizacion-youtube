import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import '@fontsource/anton';

/** La taza del canal salta sobre el botón y lo pulsa. Dura 2,6 s; va en su propia <Sequence>, en el hueco del rótulo (y 245-420): nunca a la vez que uno. */
export const SUSCRIBETE_S = 2.6;
const GOLPE = 27;
export const Suscribete: React.FC = () => {
  const f = useCurrentFrame(), {fps} = useVideoConfig(), fin = SUSCRIBETE_S * fps;
  const lim = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
  const entra = spring({frame: f, fps, config: {damping: 12, stiffness: 180}}), sale = interpolate(f, [fin - 9, fin - 1], [0, 1], {...lim, easing: (t) => t * t});
  const dado = f >= GOLPE, g = f - GOLPE, aplasta = dado ? Math.exp(-g / 4) * Math.cos(g * 0.9) : 0;
  // La taza corre por el botón, salta y cae encima
  const tx = interpolate(f, [4, 14, GOLPE], [-520, -300, 0], lim), ty = f < 14 ? -Math.abs(Math.sin(f * 0.9)) * 26 : f < GOLPE ? -Math.sin(((f - 14) / (GOLPE - 14)) * Math.PI) * 190 : -Math.max(0, Math.sin(g * 0.32)) * 34 * Math.exp(-g / 16);
  return <div style={{position: 'absolute', top: 300, left: 0, right: 0, height: 130, transform: `translateY(${(1 - entra) * -480 - sale * 520}px)`}}>
    <div style={{position: 'absolute', left: 230, width: 620, height: 128, borderRadius: 30, background: dado ? '#1f9a5a' : '#e0202b', border: '7px solid #fff', boxSizing: 'border-box', boxShadow: `0 ${14 - 10 * Math.max(0, aplasta)}px 0 ${dado ? '#0f5f37' : '#8f0f18'}, 0 26px 34px #0006`, transform: `translateY(${10 * Math.max(0, aplasta)}px) scale(${1 + aplasta * 0.06}, ${1 - aplasta * 0.18})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Anton', fontSize: dado ? 70 : 92, color: '#fff', letterSpacing: 1}}>{dado ? 'UNA HISTORIA AL DÍA' : 'SUSCRÍBETE'}</div>
    {dado && g < 16 ? [...Array(12)].map((_, i) => { const a = (i / 12) * Math.PI * 2, d = 60 + g * 26; return <div key={i} style={{position: 'absolute', left: 540 + Math.cos(a) * d * 1.5 - 9, top: 10 + Math.sin(a) * d * 0.7 - 9, width: 18, height: 18, borderRadius: i % 2 ? 9 : 3, background: ['#ffd21f', '#ffffff', '#ff8a3c'][i % 3], opacity: 1 - g / 16}} />; }) : null}
    <svg viewBox="0 0 160 170" width={200} height={212} style={{position: 'absolute', left: 440, top: -186, overflow: 'visible', transform: `translate(${tx}px, ${ty + 10 * Math.max(0, aplasta)}px) rotate(${f < 14 ? Math.sin(f * 0.9) * 9 : 0}deg) scale(${1 + aplasta * 0.16}, ${1 - aplasta * 0.22})`, transformOrigin: '50% 100%'}}>
      {[52, 78].map((x, i) => <path key={i} d={`M${x} 30 q${Math.sin(f * 0.35 + i) * 14} -14 0 -28 q${-Math.sin(f * 0.35 + i) * 14} -14 0 -26`} stroke="#fff" strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.85} />)}
      <path d="M112 66 q46 -4 38 30 q-8 26 -46 24" stroke="#2a1712" strokeWidth={26} fill="none" /><path d="M112 66 q46 -4 38 30 q-8 26 -46 24" stroke="#ffd21f" strokeWidth={13} fill="none" />
      <path d="M14 44 h104 l-9 92 q-2 14 -16 14 h-54 q-14 0 -16 -14 z" fill="#ffd21f" stroke="#2a1712" strokeWidth={7} strokeLinejoin="round" /><ellipse cx={66} cy={45} rx={51} ry={13} fill="#5a2f1c" stroke="#2a1712" strokeWidth={7} />
      {[46, 84].map((x) => <g key={x}><circle cx={x} cy={88} r={14} fill="#fff" stroke="#2a1712" strokeWidth={4} /><circle cx={x + 3} cy={dado ? 87 : 92} r={7} fill="#2a1712" /></g>)}
      {dado ? <path d="M48 112 q18 22 36 0 z" fill="#8f1f2a" stroke="#2a1712" strokeWidth={5} strokeLinejoin="round" /> : <path d="M54 116 q12 8 24 0" stroke="#2a1712" strokeWidth={6} fill="none" strokeLinecap="round" />}
      {[44, 84].map((x, i) => <path key={x} d={`M${x} 148 v${f < 14 ? 12 + Math.sin(f * 0.9 + i * Math.PI) * 6 : 14} h12`} stroke="#2a1712" strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />)}
    </svg></div>;
};
