import React from 'react';
import {AbsoluteFill, Audio, Composition, Easing, OffthreadVideo, Sequence, getStaticFiles, interpolate, random, registerRoot, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {geoMercator, geoPath} from 'd3-geo';
import {feature} from 'topojson-client';
import atlas from 'world-atlas/countries-110m.json';
import '@fontsource/anton';
import '@fontsource/bangers';
import '@fontsource/special-elite';
import tiempos from './tiempos.json';
import guion from '../guion.json';

const FPS = 30;
const T = tiempos as number[][];
const TOTAL = Math.ceil((T[T.length - 1][1] + 1) * FPS);
const INK = '#26211c', RED = '#b3201d', YEL = '#ffd21f', PAPER = '#efe4c8';
const TEXTOS = guion.lineas.map((l) => l.texto);

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const usePop = (at: number, damping = 13) => {
  const f = useCurrentFrame();
  return spring({frame: f - at * FPS, fps: FPS, config: {damping, stiffness: 170}});
};

// ---------- Dibujos ----------
const Emu: React.FC<{size: number; run?: number; flip?: boolean; style?: React.CSSProperties; phase?: number}> = ({size, run = 0, flip, style, phase = 0}) => {
  const f = useCurrentFrame();
  const p = f * 0.62 + phase;
  const leg = (o: number) => {
    const a = run ? Math.sin(p + o) * 38 * run : o ? 7 : -5;
    const k = run ? Math.max(0, Math.cos(p + o)) * 60 * run : 0;
    return (
      <g key={o} transform={`translate(${o ? 128 : 108} 238) rotate(${-a})`}>
        <path d="M-15,-6 L15,-6 L6,66 L-6,66 Z" />
        <g transform={`translate(0 62) rotate(${k})`}>
          <path d="M-5,-4 L5,-4 L4,84 L34,94 L4,95 L20,103 L-8,97 L-16,93 L-5,86 Z" />
        </g>
      </g>
    );
  };
  const shag = Array.from({length: 26}, (_, i) => {
    const x = 42 + i * 6, y = 150 + random(`s${i}`) * 70;
    return <path key={i} d={`M${x},${y} q-12,16 -20,${34 + random(i) * 20}`} stroke={i % 3 ? '#6d5b49' : '#9b8467'} strokeWidth={4} fill="none" strokeLinecap="round" />;
  });
  const shape = (
    <>
      {leg(Math.PI)}{leg(0)}
      <path d="M22,246 L36,190 C40,140 95,108 150,122 C172,120 186,104 194,78 C198,58 204,34 224,26 C240,20 254,28 258,38 L288,48 L258,54 C250,64 236,66 228,76 C222,110 222,150 204,182 C186,226 150,256 112,256 L98,270 L88,256 L70,272 L64,252 L42,266 L44,244 Z" />
    </>
  );
  const bob = run ? Math.abs(Math.sin(p)) * -10 : Math.sin(f / 14 + phase) * 2;
  return (
    <svg viewBox="0 -10 310 420" width={size} height={size * 1.35} style={{overflow: 'visible', filter: 'drop-shadow(6px 9px 5px rgba(0,0,0,.4))', ...style}}>
      <g transform={`${flip ? 'translate(310 0) scale(-1 1)' : ''} translate(0 ${bob})`}>
        <g fill="#fffdf6" stroke="#fffdf6" strokeWidth={15} strokeLinejoin="round">{shape}</g>
        <g fill="#40362d">{shape}</g>
        {shag}
        <path d="M200,86 C205,60 212,42 226,36 C238,32 248,36 250,42 C240,56 226,60 220,74 C214,100 212,120 202,140 Z" fill="#7f8d96" />
        <path d="M206,40 l-10,-18 M214,33 l-5,-20 M223,29 l0,-19 M232,27 l6,-15" stroke="#40362d" strokeWidth={5} strokeLinecap="round" />
        <path d="M250,37 L288,48 L254,51 Z" fill="#23201d" />
        <circle cx={236} cy={41} r={8} fill="#e9812b" /><circle cx={238} cy={41} r={4} fill="#111" />
      </g>
    </svg>
  );
};

const Cut: React.FC<{w: number; h: number; size: number; children: React.ReactNode}> = ({w, h, size, children}) => (
  <svg viewBox={`0 0 ${w} ${h}`} width={size} height={(size * h) / w} style={{overflow: 'visible', filter: 'drop-shadow(6px 9px 5px rgba(0,0,0,.4))'}}>
    <g fill="#fffdf6" stroke="#fffdf6" strokeWidth={16} strokeLinejoin="round">{children}</g>
    <g fill={INK}>{children}</g>
  </svg>
);
// Lewis: camisa ancha de refrigeración y cargador de disco
const Gun: React.FC<{size: number}> = ({size}) => (
  <Cut w={520} h={250} size={size}>
    <path d="M0,86 L70,72 L150,78 L150,112 L88,116 L20,142 Z" />
    <rect x={140} y={74} width={130} height={40} rx={5} />
    <path d="M165,112 L190,112 L180,165 L155,160 Z" />
    <rect x={160} y={48} width={118} height={24} rx={8} />
    <rect x={265} y={66} width={205} height={50} rx={20} />
    <rect x={465} y={82} width={50} height={18} rx={4} />
    <path d="M405,112 L420,112 L480,238 L462,238 L412,134 L366,238 L348,238 Z" />
  </Cut>
);
const Soldier: React.FC<{size: number}> = ({size}) => (
  <Cut w={200} h={420} size={size}>
    <path d="M32,64 C60,48 66,46 68,28 C80,8 122,8 132,28 C134,46 142,50 172,56 C150,74 60,78 32,64 Z" />
    <path d="M74,70 L128,70 C130,100 118,114 101,114 C84,114 74,98 74,70 Z" />
    <path d="M56,122 C80,112 122,112 146,122 L164,226 L142,232 L134,176 L136,252 L66,252 L68,176 L58,232 L38,226 Z" />
    <path d="M66,250 L136,250 L132,400 L150,412 L106,412 L102,280 L94,412 L52,412 L70,400 Z" />
    <path d="M150,60 L158,58 L176,300 L160,302 Z" />
  </Cut>
);
const Truck: React.FC<{size: number}> = ({size}) => {
  const f = useCurrentFrame();
  const wheel = (x: number) => (
    <g transform={`translate(${x} 232) rotate(${f * 24})`}>
      <circle r={43} fill="#fffdf6" /><circle r={36} fill={INK} /><circle r={22} fill="#b9a981" />
      {[0, 45, 90, 135].map((a) => <rect key={a} x={-22} y={-3} width={44} height={6} fill={INK} transform={`rotate(${a})`} />)}
    </g>
  );
  return (
    <div style={{position: 'relative', transform: `translateY(${Math.sin(f * 1.3) * 7}px) rotate(${Math.sin(f * 0.9) * 1.6}deg)`}}>
      <div style={{position: 'absolute', left: size * 0.05, top: -size * 0.015}}><Gun size={size * 0.5} /></div>
      <Cut w={600} h={280} size={size}>
        <path d="M10,130 L300,130 L300,60 L410,60 L436,128 L560,136 L578,170 L578,222 L10,222 Z" />
      </Cut>
      <svg viewBox="0 0 600 280" width={size} height={(size * 280) / 600} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        <path d="M322,76 L400,76 L418,126 L322,126 Z" fill="#cfc09a" />
        {[40, 90, 140, 190, 240].map((x) => <rect key={x} x={x} y={138} width={6} height={74} fill="#5d5041" />)}
        <circle cx={572} cy={156} r={13} fill={YEL} />
        {wheel(110)}{wheel(480)}
      </svg>
    </div>
  );
};
const Wheat: React.FC<{n?: number; h?: number}> = ({n = 46, h = 230}) => {
  const f = useCurrentFrame();
  return (
    <svg width={1000} height={h} style={{position: 'absolute', bottom: 0, left: 0}}>
      {Array.from({length: n}, (_, i) => {
        const x = (i / n) * 1000 + random(`w${i}`) * 16, hh = h * (0.55 + random(`h${i}`) * 0.4), a = Math.sin(f / 11 + i * 0.5) * 5;
        return (
          <g key={i} transform={`translate(${x} ${h}) rotate(${a})`}>
            <path d={`M0,0 L0,${-hh}`} stroke="#a57a1f" strokeWidth={5} />
            {[0, 1, 2, 3, 4].map((k) => <g key={k} fill={i % 2 ? '#d8a531' : '#c18d22'}><ellipse cx={-7} cy={-hh + k * 15} rx={6} ry={11} transform={`rotate(-24 -7 ${-hh + k * 15})`} /><ellipse cx={7} cy={-hh + k * 15} rx={6} ry={11} transform={`rotate(24 7 ${-hh + k * 15})`} /></g>)}
          </g>
        );
      })}
    </svg>
  );
};
const aus = (feature(atlas as any, (atlas as any).objects.countries) as any).features.find((x: any) => x.properties.name === 'Australia');
const proj = geoMercator().fitSize([800, 720], aus);
const ausPath = geoPath(proj)(aus)!;
const CAMPION = proj([118.4, -31.1])!; // zona de Campion, Australia Occidental

// ---------- Piezas de collage ----------
const Desk: React.FC<{seed: number}> = ({seed}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: '#d9cba7', transform: `scale(${1.08 + f * 0.0004}) translateY(${-f * 0.12}px)`}}>
      {Array.from({length: 9}, (_, i) => {
        const r = (k: string) => random(`${seed}-${i}-${k}`);
        return (
          <div key={i} style={{position: 'absolute', left: (i % 3) * 370 - 70 + r('x') * 50, top: Math.floor(i / 3) * 660 - 60 + r('y') * 80, width: 420, height: 620, background: ['#eee3c6', '#e4d6b2', '#f4ecd6'][i % 3], transform: `rotate(${(r('a') - 0.5) * 16}deg)`, boxShadow: '0 5px 16px rgba(0,0,0,.28)', padding: 28, boxSizing: 'border-box', opacity: 0.93}}>
            <div style={{height: 34, width: '80%', background: '#6b5f4c', opacity: 0.45}} />
            {Array.from({length: 19}, (_, k) => <div key={k} style={{height: 6, marginTop: 17, width: `${64 + random(`${seed}${i}${k}`) * 36}%`, background: '#6b5f4c', opacity: 0.3}} />)}
          </div>
        );
      })}
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <path d={`M-20,${260 + seed * 23} Q500,${430 + seed * 10} 1100,${170 + seed * 31}`} stroke={RED} strokeWidth={5} fill="none" />
      </svg>
      <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 45%, transparent 42%, rgba(50,32,10,.62) 100%)'}} />
    </AbsoluteFill>
  );
};
const Tape: React.FC<{style: React.CSSProperties}> = ({style}) => <div style={{position: 'absolute', width: 170, height: 52, background: 'rgba(226,205,135,.86)', boxShadow: '0 2px 5px rgba(0,0,0,.25)', ...style}} />;
const Card: React.FC<{top?: number; h?: number; rot?: number; bg?: string; children: React.ReactNode}> = ({top = 300, h = 950, rot = -1.5, bg = PAPER, children}) => {
  const f = useCurrentFrame();
  const s = usePop(0, 15);
  return (
    <div style={{position: 'absolute', left: 60, top, width: 960, height: h, transform: `translateY(${(1 - s) * 700}px) rotate(${rot + (1 - s) * 9}deg) scale(${1 + f * 0.0004})`}}>
      <div style={{position: 'absolute', inset: 0, background: bg, boxShadow: '0 16px 40px rgba(0,0,0,.45)', border: '16px solid #fbf6e7', boxSizing: 'border-box', overflow: 'hidden'}}>{children}</div>
      <Tape style={{left: -40, top: -8, transform: 'rotate(-38deg)'}} /><Tape style={{right: -40, top: -8, transform: 'rotate(38deg)'}} />
    </div>
  );
};
const Stamp: React.FC<{at: number; text: string; top: number; left?: number; size?: number; rot?: number}> = ({at, text, top, left = 0, size = 130, rot = -9}) => {
  const f = useCurrentFrame() - at * FPS;
  if (f < 0) return null;
  const s = interpolate(f, [0, 5], [2.6, 1], {...clamp, easing: Easing.in(Easing.quad)});
  return (
    <div style={{position: 'absolute', left, right: 0, top, display: 'flex', justifyContent: 'center', opacity: interpolate(f, [0, 3], [0, 1], clamp)}}>
      <div style={{fontFamily: 'Anton', fontSize: size, lineHeight: 1.15, color: RED, border: `12px solid ${RED}`, borderRadius: 14, padding: '6px 38px', background: 'rgba(255,249,232,.9)', transform: `rotate(${rot}deg) scale(${s})`, whiteSpace: 'nowrap'}}>{text}</div>
    </div>
  );
};
const Big: React.FC<{children: React.ReactNode; top: number; size?: number; at?: number; color?: string}> = ({children, top, size = 170, at = 0, color = '#fff'}) => {
  const s = usePop(at);
  return <div style={{position: 'absolute', left: 0, right: 0, top, textAlign: 'center', fontFamily: 'Anton', fontSize: size, lineHeight: 1.1, color, WebkitTextStroke: '20px #15110d', paintOrder: 'stroke fill', transform: `scale(${s}) rotate(-2deg)`, textShadow: '0 10px 0 rgba(0,0,0,.35)'}}>{children}</div>;
};
const Hazard: React.FC<{top: number; rot: number; text: string; at?: number}> = ({top, rot, text, at = 0.2}) => {
  const f = useCurrentFrame();
  const x = interpolate(f, [at * FPS, at * FPS + 9], [-1500, 0], {...clamp, easing: Easing.out(Easing.cubic)});
  return <div style={{position: 'absolute', left: -120, width: 1340, top, transform: `rotate(${rot}deg) translateX(${x}px)`, background: YEL, borderTop: '10px solid #17130f', borderBottom: '10px solid #17130f', fontFamily: 'Anton', fontSize: 52, lineHeight: '78px', color: '#17130f', whiteSpace: 'nowrap', overflow: 'hidden', boxShadow: '0 8px 18px rgba(0,0,0,.4)'}}>{`${text}  ///  `.repeat(9)}</div>;
};
const num = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+$)/g, '.');
const Count: React.FC<{to: number; dur?: number; at?: number}> = ({to, dur = 1.1, at = 0}) => <>{num(interpolate(useCurrentFrame(), [at * FPS, (at + dur) * FPS], [0, to], {...clamp, easing: Easing.out(Easing.quad)}))}</>;

// ---------- Escenas ----------
const S0 = () => {
  const f = useCurrentFrame();
  return (
    <>
      <Card bg="#cfdcd6">
        <svg viewBox="-60 -60 920 880" width={928} height={888}>
          <path d={ausPath} fill="#d9a65a" stroke="#fffdf6" strokeWidth={14} strokeLinejoin="round" /><path d={ausPath} fill="#d9a65a" stroke={INK} strokeWidth={4} />
          <circle cx={CAMPION[0]} cy={CAMPION[1]} r={34 + Math.sin(f / 5) * 9} fill="none" stroke={RED} strokeWidth={10} />
        </svg>
      </Card>
      <div style={{position: 'absolute', left: 390, top: 560, transform: `scale(${usePop(0.05)})`}}><Emu size={470} /></div>
      <Big top={170} size={250} color={YEL}>1932</Big>
      <Hazard top={1130} rot={-5} text="ESTADO DE GUERRA" at={0.9} />
      <Stamp at={T[0][1] - 0.95} text="DERROTA" top={640} size={210} />
    </>
  );
};
const S1 = () => {
  const f = useCurrentFrame();
  return (
    <>
      <Card bg="linear-gradient(#f2d9a0 0 45%, #d9b45c 45%)">
        {Array.from({length: 13}, (_, i) => {
          const row = i % 3, sz = 180 + row * 70;
          return <div key={i} style={{position: 'absolute', left: ((i * 173 + f * (9 + row * 3)) % 1350) - 320, top: 250 + row * 105}}><Emu size={sz} run={1} phase={i * 1.7} /></div>;
        })}
        <Wheat />
      </Card>
      <Big top={150} size={230} color={YEL}><Count to={20000} /></Big>
      <Big top={410} size={110} at={0.4}>EMÚS</Big>
    </>
  );
};
const S2 = () => (
  <>
    <Card>
      <div style={{position: 'absolute', left: 30, top: 62, fontFamily: 'Special Elite', fontSize: 44, color: INK}}>EXPEDIENTE: OPERACIÓN EMÚ</div>
      <div style={{position: 'absolute', left: 60, top: 130, transform: `scale(${usePop(0.3)})`}}><Soldier size={225} /></div>
      <div style={{position: 'absolute', left: 350, top: 130, transform: `scale(${usePop(0.5)})`}}><Soldier size={225} /></div>
      <div style={{position: 'absolute', left: 640, top: 130, transform: `scale(${usePop(0.7)})`}}><Soldier size={225} /></div>
      <div style={{position: 'absolute', left: 25, top: 635, transform: `translateX(${(1 - usePop(1.5)) * -900}px)`}}><Gun size={430} /></div>
      <div style={{position: 'absolute', left: 475, top: 635, transform: `translateX(${(1 - usePop(1.8)) * 900}px)`}}><Gun size={430} /></div>
    </Card>
    <Sequence from={Math.round(2.6 * FPS)} layout="none"><Big top={85} size={190} color={YEL}><Count to={10000} dur={0.8} /> BALAS</Big></Sequence>
  </>
);
const S3 = () => {
  const f = useCurrentFrame();
  const spread = interpolate(f, [1.3 * FPS, 3.3 * FPS], [0, 1], {...clamp, easing: Easing.out(Easing.quad)});
  const g = [[-300, -260], [280, -290], [-330, 90], [300, 110], [0, -330], [0, 210]];
  const v = interpolate(f, [3.6 * FPS, 4.8 * FPS], [0, 50], clamp);
  return (
    <>
      <Card bg="#e6d6a8">
        <svg width={928} height={918} style={{position: 'absolute'}}>
          {Array.from({length: 9}, (_, i) => <path key={i} d={`M0,${i * 115} Q460,${i * 115 + 70} 928,${i * 115 - 20}`} stroke="#8c7a4d" strokeOpacity={0.35} strokeWidth={3} fill="none" />)}
          {g.map(([x, y], i) => <path key={i} d={`M464,440 L${464 + x * spread * 0.72},${440 + y * spread * 0.72}`} stroke={RED} strokeWidth={9} strokeDasharray="24 16" />)}
        </svg>
        {g.flatMap(([x, y], i) => [0, 1, 2].map((k) => (
          <div key={`${i}${k}`} style={{position: 'absolute', left: 385 + x * spread + (k - 1) * 58, top: 330 + y * spread + (k % 2) * 34}}><Emu size={145} run={spread > 0 ? 1 : 0} flip={x < 0} phase={i + k * 2} /></div>
        )))}
      </Card>
      {f < 1.2 * FPS ? <Stamp at={0.15} text="FÁCIL" top={650} size={200} /> : null}
      {f > 3.5 * FPS ? <Big top={130} size={220} at={3.5} color={YEL}>{Math.round(v)} KM/H</Big> : null}
    </>
  );
};
const X: React.FC<{at: number}> = ({at}) => {
  const f = useCurrentFrame();
  const d = (o: number) => interpolate(f, [(at + o) * FPS, (at + o + 0.16) * FPS], [900, 0], clamp);
  return <svg width={1080} height={1000} style={{position: 'absolute', top: 300}}><g stroke={RED} strokeWidth={42} strokeLinecap="round" opacity={0.88} strokeDasharray={900}><path d="M250,190 L830,720" strokeDashoffset={d(0)} /><path d="M830,190 L250,720" strokeDashoffset={d(0.17)} /></g></svg>;
};
const S4 = () => {
  const f = useCurrentFrame();
  const sh = f > 6 && f < 22 ? Math.sin(f * 3) * 12 : 0;
  return (
    <>
      <Card rot={2}><div style={{position: 'absolute', left: 60 + sh, top: 270}}><Gun size={800} /></div></Card>
      <X at={0.75} />
      <Stamp at={1.15} text="ENCASQUILLADA" top={1010} size={125} />
    </>
  );
};
const S5 = () => {
  const f = useCurrentFrame();
  const adv = interpolate(f, [0, 95], [0, 1], clamp);
  return (
    <>
      <Card bg="linear-gradient(#efd6a2 0 58%, #c99d56 58%)" rot={1}>
        {Array.from({length: 9}, (_, i) => <div key={i} style={{position: 'absolute', left: 1000 - ((f * 30 + i * 190) % 1400), top: 620 + (i % 4) * 68, width: 120, height: 9, background: '#8f6a33', opacity: 0.6}} />)}
        <div style={{position: 'absolute', left: 20 - adv * 60, top: 470}}><Truck size={560} /></div>
        {[0, 1, 2].map((i) => <div key={i} style={{position: 'absolute', left: 430 + i * 95 + adv * 45, top: 200 + i * 125}}><Emu size={250} run={1} phase={i * 2} /></div>)}
        {[0, 1, 2, 3].map((i) => <div key={i} style={{position: 'absolute', left: -20 - i * 26 + Math.sin(f / 3 + i) * 12, top: 690 - i * 22, width: 110, height: 110, borderRadius: 99, background: '#ead2a0', opacity: 0.75}} />)}
      </Card>
      <Stamp at={1.9} text="DEMASIADO LENTO" top={175} size={115} rot={-4} />
    </>
  );
};
const S6 = () => (
  <>
    <Card bg="#f1ead7" rot={-3}>
      <div style={{padding: '26px 38px', color: INK, textAlign: 'center'}}>
        <div style={{fontFamily: 'Special Elite', fontSize: 34, borderBottom: `5px solid ${INK}`, paddingBottom: 8}}>NOVIEMBRE DE 1932</div>
        <div style={{fontFamily: 'Anton', fontSize: 128, lineHeight: 1.12, marginTop: 20}}>EL EJÉRCITO<br />SE RETIRA</div>
      </div>
      <div style={{position: 'absolute', left: 50, top: 420}}>{Array.from({length: 14}, (_, i) => <div key={i} style={{height: 9, width: 330 - (i % 4) * 26, background: INK, opacity: 0.4, marginBottom: 21}} />)}</div>
      <div style={{position: 'absolute', right: 35, top: 415, width: 460, height: 440, background: '#d8c79c', overflow: 'hidden'}}>
        {[0, 1, 2].map((i) => <Walk key={i} i={i} />)}
      </div>
    </Card>
    <Stamp at={1.35} text="RETIRADA" top={1040} size={170} />
  </>
);
const Walk: React.FC<{i: number}> = ({i}) => {
  const f = useCurrentFrame();
  return <div style={{position: 'absolute', left: 280 - i * 125 - f * 1.6, top: 50 + Math.abs(Math.sin(f / 4 + i)) * -9}}><Soldier size={165} /></div>;
};
const S7 = () => {
  const f = useCurrentFrame();
  return (
    <>
      <Card bg="linear-gradient(#f2d9a0 0 45%, #d9b45c 45%)" rot={1.5}>
        {[60, 340, 620, 200, 480].map((x, i) => {
          const s = spring({frame: f - (1.1 + i * 0.18) * FPS, fps: FPS, config: {damping: 11}});
          return <div key={i} style={{position: 'absolute', left: x, top: 330 + (i > 2 ? 90 : 0) + (1 - s) * 760}}><Emu size={280} flip={i % 2 === 1} phase={i} /></div>;
        })}
        <Wheat h={300} n={52} />
      </Card>
      <Big top={150} size={180} color={YEL}>2.º INTENTO</Big>
      <Stamp at={2.0} text="AQUÍ SEGUIMOS" top={420} size={110} rot={-5} />
    </>
  );
};
const S8 = () => {
  const row = (a: string, b: string, at: number, c: string) => (
    <div style={{display: 'flex', justifyContent: 'space-between', padding: '4px 50px', fontFamily: 'Anton', fontSize: 120, color: c, transform: `scale(${usePop(at)})`}}><span>{a}</span><span>{b}</span></div>
  );
  return (
    <>
      <Card bg="#f1ead7" h={1000}>
        <div style={{marginTop: 20}}>{row('AUSTRALIA', '0', 0.4, INK)}{row('EMÚS', '1', 1.0, RED)}</div>
      </Card>
      <div style={{position: 'absolute', left: 270, top: 640, transform: `translateY(${(1 - usePop(1.0)) * 500}px)`}}><Emu size={490} /></div>
      <Big top={140} size={150} color={YEL}>¿QUIÉN GANÓ?</Big>
    </>
  );
};
const ESC = [S0, S1, S2, S3, S4, S5, S6, S7, S8];

// ---------- Subtítulos: grupos cortos, palabra activa en amarillo ----------
const Subs: React.FC<{i: number}> = ({i}) => {
  const t = useCurrentFrame() / FPS;
  const dur = T[i][1] - T[i][0] - 0.25;
  const w = TEXTOS[i].split(' ');
  const hab = (x: string) => x.replace('1932,', 'mil novecientos treinta y dos').replace('20.000', 'veinte mil').replace('10.000', 'diez mil').replace('50', 'cincuenta').length + 1 + (/[.,?]$/.test(x) ? 4 : 0);
  const tot = w.reduce((a, x) => a + hab(x), 0);
  let c = 0;
  const ws = w.map((x) => { const s = (c / tot) * dur; c += hab(x); return {x, s}; });
  const gr: {x: string; s: number}[][] = [[]];
  ws.forEach((q) => { const g = gr[gr.length - 1]; g.push(q); if (g.length >= 4 || /[.?!,]$/.test(q.x) || g.map((z) => z.x).join(' ').length > 17) gr.push([]); });
  const ok = gr.filter((g) => g.length);
  const g = [...ok].reverse().find((z) => z[0].s <= t) ?? ok[0];
  const act = [...g].reverse().find((z) => z.s <= t) ?? g[0];
  return (
    <div style={{position: 'absolute', left: 70, right: 70, top: 1335, textAlign: 'center', fontFamily: 'Bangers', fontSize: 104, lineHeight: 1.08, letterSpacing: 2, textTransform: 'uppercase', WebkitTextStroke: '18px #0d0b09', paintOrder: 'stroke fill'}}>
      {g.map((z, k) => <span key={k} style={{color: z === act ? YEL : '#fff', whiteSpace: 'pre-wrap'}}>{z.x}{k < g.length - 1 ? ' ' : ''}</span>)}
    </div>
  );
};

const Short: React.FC = () => {
  const {fps} = useVideoConfig();
  const files = getStaticFiles().map((x) => x.name);
  return (
    <AbsoluteFill style={{background: '#d9cba7'}}>
      <Audio src={staticFile('voz.wav')} />
      <Audio src={staticFile('fondo.wav')} volume={0.55} />
      {ESC.map((S, i) => {
        const from = Math.round(T[i][0] * fps);
        const end = i === ESC.length - 1 ? TOTAL : Math.round(T[i + 1][0] * fps);
        const clip = `flow/escena-${i + 1}.mp4`; // si existe, sustituye al dibujo
        return (
          <Sequence key={i} from={from} durationInFrames={end - from}>
            {files.includes(clip) ? <OffthreadVideo muted src={staticFile(clip)} style={{width: '100%', height: '100%', objectFit: 'cover'}} /> : <><Desk seed={i + 1} /><S /></>}
            <Subs i={i} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
// ---------- Miniatura: una figura enorme, 2-4 palabras y un contraste absurdo ----------
const Portada: React.FC = () => (
  <AbsoluteFill style={{background: YEL, overflow: 'hidden'}}>
    <svg width={1080} height={1920} style={{position: 'absolute'}}>
      {Array.from({length: 28}, (_, i) => {
        const a = (i / 28) * Math.PI * 2, b = a + Math.PI / 28;
        return <path key={i} d={`M560,1000 L${560 + Math.cos(a) * 1700},${1000 + Math.sin(a) * 1700} L${560 + Math.cos(b) * 1700},${1000 + Math.sin(b) * 1700} Z`} fill="#f2a900" />;
      })}
      <g stroke={RED} strokeWidth={150} strokeLinecap="round" opacity={0.92}><path d="M60,620 L1020,1560" /><path d="M1020,620 L60,1560" /></g>
    </svg>
    <div style={{position: 'absolute', left: 175, top: 560}}><Emu size={840} /></div>
    {[20, 190, 720, 885].map((x, i) => <div key={i} style={{position: 'absolute', left: x, top: 1290 + (i % 3 ? 45 : 0)}}><Soldier size={175} /></div>)}
    <div style={{position: 'absolute', left: 0, right: 0, top: 130, textAlign: 'center', fontFamily: 'Anton', lineHeight: 1.08, transform: 'rotate(-3deg)', WebkitTextStroke: '30px #15110d', paintOrder: 'stroke fill', color: '#fff'}}>
      <div style={{fontSize: 150}}>EL EJÉRCITO</div>
      <div style={{fontSize: 265, color: YEL, marginTop: 34}}>PERDIÓ</div>
    </div>
    <svg width={1080} height={1920} style={{position: 'absolute'}}>
      <ellipse cx={835} cy={722} rx={190} ry={118} fill="none" stroke="#e01b1b" strokeWidth={24} transform="rotate(-6 835 722)" />
    </svg>
    <div style={{position: 'absolute', left: -60, width: 1200, top: 1700, transform: 'rotate(-3deg)', background: '#15110d', color: YEL, fontFamily: 'Anton', fontSize: 92, lineHeight: '150px', textAlign: 'center'}}>CONTRA ESTO · 1932</div>
  </AbsoluteFill>
);
registerRoot(() => (
  <>
    <Composition id="Short" component={Short} width={1080} height={1920} fps={FPS} durationInFrames={TOTAL} />
    <Composition id="Portada" component={Portada} width={1080} height={1920} fps={FPS} durationInFrames={1} />
  </>
));
