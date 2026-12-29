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

/** Recordatorio de «me gusta»: 1,3 s, cuando la taza se desborda. La espuma escupe un pulgar que da un golpe y se va. */
const LIKE_S = 1.3;
export const Pulgar: React.FC<{f: number; fps: number; texto: string; top?: number}> = ({f, fps, texto, top = 285}) => {
  const fin = LIKE_S * fps; if (f < 0 || f >= fin) return null;
  const e = interpolate(f, [0, 5], [0, 1], lim), re = f > 5 ? Math.exp(-(f - 5) / 5) * Math.sin((f - 5) * 0.8) : 0, s = interpolate(f, [fin - 5, fin - 1], [1, 0], lim), g = f - 14, ap = g > 0 ? Math.exp(-g / 4) * Math.cos(g * 0.8) : 0;
  return <div style={{position: 'absolute', top, left: 0, right: 0, display: 'flex', justifyContent: 'center', transform: `scale(${e * s * (1 + re * 0.18)}) rotate(${-2 + re * 4}deg)`}}>
    <div style={{display: 'flex', alignItems: 'center', gap: 22, background: '#fff', border: `8px solid ${T}`, borderRadius: 40, padding: '10px 34px 14px 22px', boxShadow: '0 16px 30px #0007', fontFamily: 'Anton', fontSize: 78, lineHeight: 1.1, color: T, whiteSpace: 'nowrap'}}>
      <svg viewBox="0 0 120 120" width={118} style={{overflow: 'visible', transform: `rotate(${interpolate(f, [5, 14], [0, -26], lim) + (g > 0 ? 26 - ap * 14 : 0)}deg) scale(${1 + ap * 0.25})`, transformOrigin: '20% 90%'}}>
        <path d="M46 52 L64 12 Q82 8 80 28 L76 46 H100 Q116 48 112 64 L104 100 Q102 110 90 110 H46 Z" fill={g > 0 ? AMA : '#fff'} stroke={T} strokeWidth={8} strokeLinejoin="round" /><rect x={10} y={50} width={32} height={62} rx={8} fill={g > 0 ? '#e0202b' : '#cfc4b4'} stroke={T} strokeWidth={8} />
        {g > 0 && g < 9 ? [0, 1, 2, 3, 4].map((i) => { const a = -2.7 + i * 0.55, r = 62 + g * 5; return <line key={i} x1={66 + Math.cos(a) * r} y1={58 + Math.sin(a) * r} x2={66 + Math.cos(a) * (r + 20 - g * 2)} y2={58 + Math.sin(a) * (r + 20 - g * 2)} stroke={AMA} strokeWidth={9} strokeLinecap="round" />; }) : null}
      </svg>{texto}</div></div>;
};

/** niveles: puntos [segundo, de 0 a 1], la barra sube sin saltos entre ellos; mancha y boton: segundo en que empiezan (sin rótulo durante el botón); like: segundo del «me gusta», al llegar al 100 %. */
const TUBO = {x: 44, y: 600, w: 78, h: 560};
export const Cafe: React.FC<{niveles: [number, number][]; mancha: number; boton: number; hasta: number; like?: number}> = ({niveles, mancha, boton, hasta, like}) => {
  const f = useCurrentFrame(), {fps} = useVideoConfig(), t = f / fps, nivel = interpolate(t, niveles.map((n) => n[0]), niveles.map((n) => n[1]), lim), loca = nivel > 0.97;
  const fm = f - Math.round(mancha * fps), fb = f - Math.round(boton * fps), B = BOTON_S * fps, enBoton = fb >= 0 && fb < B, sale = interpolate(fm, [18, 26], [-300, 0], lim), k = [6, GOLPE, B - 12, B - 1];
  // La taza echa el café desde arriba; durante el botón deja su sitio, salta encima y vuelve
  const x = enBoton ? interpolate(fb, k, [62, 455, 455, 62], lim) : 62, y = enBoton ? interpolate(fb, k, [440, 112, 112, 440], lim) - (fb < GOLPE ? Math.sin(interpolate(fb, [6, GOLPE], [0, 1], lim) * Math.PI) * 120 : 0) : 440, giro = enBoton ? interpolate(fb, [0, 6, B - 6, B - 1], [-52, 0, 0, -52], lim) : -52 + Math.sin(f * 0.25) * 4;
  const gb = fb - GOLPE, ap = enBoton && gb >= 0 ? Math.exp(-gb / 4) * Math.cos(gb * 0.9) : 0, id = React.useId(), sup = TUBO.y + TUBO.h * (1 - nivel), ola = Math.sin(f * 0.4) * 5, {x: X, y: Y, w: W, h: H} = TUBO;
  return <AbsoluteFill style={{pointerEvents: 'none'}}>
    <Boton f={fb} fps={fps} />
    {like === undefined ? null : <Pulgar f={f - Math.round(like * fps)} fps={fps} texto="¿LOCURA? ¡LIKE!" />}
    {fm >= 18 && t < hasta ? <div style={{position: 'absolute', inset: 0, transform: `translateX(${sale + (loca ? Math.sin(f * 1.7) * 5 : 0)}px)`, filter: 'drop-shadow(0 8px 10px #0007)'}}>
      <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
        <defs><clipPath id={id}><rect x={X} y={Y} width={W} height={H} rx={W / 2} /></clipPath></defs>
        <rect x={X} y={Y} width={W} height={H} rx={W / 2} fill="#fff6e2" opacity={0.92} />
        <g clipPath={`url(#${id})`}>{enBoton ? null : <rect x={X + W / 2 - 9 + ola * 0.3} y={Y - 40} width={18} height={sup - Y + 50} fill={CAFE} />}
          <path d={`M${X} ${sup + ola} q${W / 4} ${-12 - ola} ${W / 2} 0 t${W / 2} 0 V${Y + H} H${X} z`} fill={loca ? '#a5301c' : CAFE} /><path d={`M${X} ${sup + ola} q${W / 4} ${-12 - ola} ${W / 2} 0 t${W / 2} 0`} stroke="#e8b877" strokeWidth={12} fill="none" />
          {[0, 1, 2, 3].map((i) => { const q = ((f * 0.012 + i * 0.27) % 1); return <circle key={i} cx={X + 20 + ((i * 29) % 44)} cy={Y + H - q * H * nivel} r={5 + (i % 3) * 2} fill="#e8b877" opacity={0.6} />; })}<rect x={X + 13} y={Y + 26} width={9} height={H - 60} rx={5} fill="#fff" opacity={0.45} /></g>
        {[0.25, 0.5, 0.75].map((q) => <rect key={q} x={X + W - 24} y={Y + H * (1 - q) - 4} width={24} height={8} fill={T} />)}
        <rect x={X} y={Y} width={W} height={H} rx={W / 2} fill="none" stroke={T} strokeWidth={10} />
        {enBoton ? null : <rect x={X + W / 2 - 9 + ola * 0.3} y={Y - 52} width={18} height={60} rx={8} fill={CAFE} />}
        {loca ? [0, 1, 2, 3, 4, 5].map((i) => { const q = ((f * 0.05 + i / 6) % 1), s = i % 2 ? 1 : -1; return <circle key={i} cx={X + W / 2 + s * (20 + q * (30 + i * 9))} cy={Y - Math.sin(q * Math.PI) * 60 + q * 150} r={13 - q * 6} fill={CAFE} stroke={T} strokeWidth={4} />; }) : null}
      </svg>
      <div style={{position: 'absolute', left: X - 60, width: W + 120, top: Y + H + 8, fontFamily: 'Anton', textAlign: 'center', color: '#fff', WebkitTextStroke: `10px ${T}`, paintOrder: 'stroke fill', lineHeight: 1.05}}><div style={{fontSize: 42}}>LOCURA</div><div style={{fontSize: 58, color: loca ? '#ff4a3a' : AMA}}>{Math.round(nivel * 100)}%</div></div>
      <div style={{position: 'absolute', left: x, top: y, width: 150, transform: `rotate(${giro}deg) scale(${1 + ap * 0.12}, ${1 - ap * 0.2})`, transformOrigin: enBoton ? '50% 100%' : '50% 60%'}}><Taza nivel={enBoton ? Math.max(0.65, nivel) : 0.65} f={f} anda={enBoton} /></div>
    </div> : null}
    <Mancha f={fm} />
  </AbsoluteFill>;
};
