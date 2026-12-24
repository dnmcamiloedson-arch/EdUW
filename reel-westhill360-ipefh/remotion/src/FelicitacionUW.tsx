import React from 'react';
import {AbsoluteFill, Audio, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {Sfx} from './shots';
import {ease, F, tw} from './theme';
import {Brinco, rebote, saltar} from './UWFotoPerfil';
import CAPAS from './uwfeliz.json';

// ---------------------------------------------------------------------------
// "¡Felices Fiestas!" de Universidad Westhill (9:16, 9 s). Distinta a la de Institute (marco de guirnalda roja):
// noche nevada sobre el verde de la foto de perfil (o azul con fondo="azul"). La U y la W entran saltando y caen en
// la nieve, a la W le salen astas, "Westhill" brota letra por letra, el trineo de Santa cruza frente a la luna y
// deja caer el gorro sobre la U; en la nieve se escribe "¡Felices Fiestas!" (Universidad va en español).
// Letras: scripts/capas_uw.py (del banderín oficial). Gorro, astas, trineo y paisaje: dibujados aquí.
// Música: python3 sfx/generar_musica_navidad.py remotion/public/navidad/felicitacion_uw.wav 9.5 0.4 3.4 7.4
// ---------------------------------------------------------------------------
export const FELIZ_UW_F = 270;
const W = 1080;
const H = 1920;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const hh = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const TEMAS = {
  verde: {cielo: 'radial-gradient(ellipse 95% 62% at 50% 40%, #1FAE5F 0%, #17994F 38%, #0F7A3E 68%, #0A5229 100%)', lejos: '#0F7440', pino: ['#0B5A30', '#084524'], silueta: '#053019'},
  azul: {cielo: 'radial-gradient(ellipse 95% 62% at 50% 40%, #3B86C6 0%, #27639A 38%, #1B4A78 68%, #10294A 100%)', lejos: '#1E5486', pino: ['#17406A', '#102F52'], silueta: '#0A1D36'},
} as const;
type Tema = keyof typeof TEMAS;

// logo: unidades del recorte (1335×850) → pantalla
const K = 0.585;
const LX = (W - CAPAS.w * K) / 2 + 14; // un poco a la derecha: el gorro sobresale a la izquierda
const BASE = 1182; // donde pisa "Westhill" en la nieve
const LY = BASE - CAPAS.h * K;
const SUELO_UW = 543; // base de la U y la W
const cap = (n: string) => CAPAS.capas.find((c) => c.n === n)!;

const T_U = 6;
const T_W = 10;
const T_ASTA = 58;
const T_WH = 66;
const T_TRINEO = 88;
const D_TRINEO = 92;
const T_SUELTA = 116; // Santa suelta el gorro
const T_GORRO = 132; // cae en la U
const T_TEXTO = 146;
const T_BRILLO = 186;

const BU: Brinco[] = [
  {t0: T_U, dur: 13, x0: -900, x1: -500, h: 330},
  {t0: T_U + 16, dur: 12, x0: -500, x1: -190, h: 230},
  {t0: T_U + 31, dur: 10, x0: -190, x1: 0, h: 140},
];
const BW: Brinco[] = [
  {t0: T_W, dur: 13, x0: 950, x1: 520, h: 330},
  {t0: T_W + 15, dur: 12, x0: 520, x1: 200, h: 230},
  {t0: T_W + 29, dur: 10, x0: 200, x1: 0, h: 140},
];

const Capa: React.FC<{n: string}> = ({n}) => {
  const c = cap(n);
  return <Img src={staticFile(`uwfeliz/${n}.png`)} style={{position: 'absolute', left: c.x, top: c.y, width: c.w, height: c.h}} />;
};

/** asta de reno (blanca, como en la foto de perfil); dir −1 izquierda, 1 derecha. Base en (0,0) */
const Asta: React.FC<{x: number; dir: number; p: number; giro: number}> = ({x, dir, p, giro}) => (
  <svg width={2} height={2} style={{position: 'absolute', left: x, top: 8, overflow: 'visible', transform: `scale(${dir * p}, ${p}) rotate(${giro}deg)`, transformOrigin: '0 0'}}>
    <g fill="none" stroke="#fff" strokeWidth={34} strokeLinecap="round" strokeLinejoin="round">
      <path d="M0,0 C2,-60 18,-104 62,-138 C98,-166 116,-200 116,-246" />
      <path d="M14,-74 C-14,-104 -26,-136 -24,-178" strokeWidth={30} />
      <path d="M66,-142 C46,-172 40,-198 44,-232" strokeWidth={28} />
      <path d="M96,-172 C132,-180 158,-198 172,-228" strokeWidth={28} />
    </g>
  </svg>
);

/** gorro de Santa; (0,0) = centro de la banda blanca */
const Gorro: React.FC<{mece?: number}> = ({mece = 0}) => (
  <svg width={2} height={2} style={{overflow: 'visible', display: 'block'}}>
    <defs>
      <linearGradient id="gorroRojo" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#F0343F" />
        <stop offset="0.55" stopColor="#D01224" />
        <stop offset="1" stopColor="#8E0716" />
      </linearGradient>
      <radialGradient id="felpa" cx="0.4" cy="0.3" r="0.8">
        <stop offset="0" stopColor="#fff" />
        <stop offset="0.65" stopColor="#F3F6F8" />
        <stop offset="1" stopColor="#C5D2DA" />
      </radialGradient>
    </defs>
    <path d="M-128,-10 C-122,-110 -70,-214 22,-236 C-20,-262 -110,-268 -168,-226 C-206,-198 -222,-150 -222,-104 C-206,-140 -176,-160 -148,-158 C-150,-110 -140,-60 -128,-10 Z" fill="#A50B1B" />
    <path d="M-130,0 C-128,-120 -72,-226 -10,-244 C70,-226 126,-120 132,0 Z" fill="url(#gorroRojo)" />
    <path d="M-10,-244 C-70,-272 -150,-262 -188,-214 C-212,-184 -224,-146 -222,-104 C-196,-150 -150,-176 -96,-150 C-74,-190 -46,-230 -10,-244 Z" fill="url(#gorroRojo)" />
    <path d="M-96,-150 C-74,-190 -46,-228 -10,-244" fill="none" stroke="#8E0716" strokeWidth={7} strokeLinecap="round" opacity={0.55} />
    <path d="M44,-190 C76,-150 92,-104 98,-54" fill="none" stroke="#fff" strokeWidth={12} strokeLinecap="round" opacity={0.2} />
    <g transform={`rotate(${mece} -190 -200)`}>
      {Array.from({length: 11}).map((_, i) => {
        const a = (i / 11) * Math.PI * 2;
        return <circle key={i} cx={-222 + Math.cos(a) * 25} cy={-88 + Math.sin(a) * 25} r={17} fill="url(#felpa)" />;
      })}
      <circle cx={-222} cy={-88} r={31} fill="url(#felpa)" />
    </g>
    {/* banda de felpa */}
    <rect x={-150} y={-32} width={302} height={64} rx={32} fill="#EEF3F6" />
    {Array.from({length: 13}).map((_, i) => (
      <circle key={i} cx={-138 + i * 23} cy={(i % 2 ? 9 : -7) + 2 * Math.sin(i * 2.1)} r={27 + (i % 3) * 2} fill="url(#felpa)" />
    ))}
  </svg>
);

/** reno en silueta mirando a la derecha; galopa con la fase ph */
const Reno: React.FC<{x: number; ph: number; color: string; roja?: boolean}> = ({x, ph, color, roja}) => {
  const pata = (px: number, py: number, fase: number, trasera: boolean, k: number) => {
    const a = 0.75 * Math.sin(ph + fase); // muslo
    const dobla = (trasera ? 0.75 : -0.75) * (0.5 + 0.5 * Math.cos(ph + fase));
    const kx = px + Math.sin(a) * 25;
    const ky = py + Math.cos(a) * 25;
    const b = a + (trasera ? -Math.abs(dobla) : -Math.abs(dobla) * 1.2);
    return <path key={k} d={`M${px},${py} L${kx},${ky} L${kx + Math.sin(b) * 28},${ky + Math.cos(b) * 28}`} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />;
  };
  const y = 5 * Math.sin(ph);
  return (
    <g transform={`translate(${x},${y}) rotate(${-5 + 4 * Math.cos(ph)})`}>
      {pata(-34, 8, 0, true, 0)}
      {pata(-28, 8, 0.7, true, 1)}
      {pata(30, 10, 2.6, false, 2)}
      {pata(36, 8, 3.3, false, 3)}
      <path d="M-46,-4 C-46,-20 -30,-22 -10,-18 C10,-15 24,-20 34,-30 C42,-40 46,-52 54,-60 C60,-66 70,-66 76,-60 L92,-50 C96,-46 94,-41 88,-41 L72,-41 C64,-34 60,-20 54,-4 C48,14 34,18 20,14 C2,10 -14,12 -28,16 C-42,18 -46,8 -46,-4 Z" fill={color} />
      <path d="M-44,-12 L-58,-20 L-50,-4 Z" fill={color} />
      <path d="M58,-60 L46,-70 L62,-70 Z" fill={color} />
      <g fill="none" stroke={color} strokeWidth={4.5} strokeLinecap="round">
        <path d="M64,-62 C62,-78 52,-86 42,-98 M58,-80 C64,-88 64,-96 62,-104 M50,-90 C42,-90 36,-92 30,-98" />
        <path d="M68,-62 C70,-78 78,-86 84,-98 M73,-80 C82,-84 90,-86 96,-94" />
      </g>
      {roja && <circle cx={93} cy={-46} r={5.5} fill="#FF4040" style={{filter: 'drop-shadow(0 0 8px #FF5A4A)'}} />}
    </g>
  );
};

/** trineo con Santa y dos renos; (0,0) = centro del trineo, avanza a la derecha */
const Trineo: React.FC<{ph: number; color: string}> = ({ph, color}) => (
  <g>
    <Reno x={210} ph={ph + 1.1} color={color} />
    <Reno x={350} ph={ph} color={color} roja />
    <path d="M70,-2 C130,-22 170,-20 230,-12 C290,-20 330,-22 376,-12" fill="none" stroke={color} strokeWidth={3} />
    <path d="M36,-44 C90,-60 150,-34 246,-38 " fill="none" stroke={color} strokeWidth={2.5} />
    {/* patín */}
    <path d="M-92,48 L64,48 C92,48 104,30 96,14 C92,6 82,8 84,16" fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" />
    <path d="M-56,46 L-50,24 M30,46 L26,24" stroke={color} strokeWidth={6} />
    {/* cuerpo del trineo */}
    <path d="M-104,-48 C-96,-52 -86,-48 -84,-38 C-80,-18 -62,-12 -36,-12 C0,-12 20,-14 40,-28 C54,-38 74,-40 82,-26 C88,-10 70,28 34,28 L-52,28 C-88,28 -98,-10 -104,-48 Z" fill={color} />
    {/* costal */}
    <path d="M-82,-24 C-100,-70 -70,-104 -44,-104 L-50,-118 L-26,-118 L-32,-104 C-6,-98 4,-60 -10,-16 Z" fill={color} />
    {/* Santa: cuerpo, brazo, barba, cabeza y gorro */}
    <path d="M-20,-10 C-22,-52 -4,-76 18,-76 C42,-76 52,-46 48,-14 Z" fill={color} />
    <path d="M20,-58 C32,-46 42,-44 58,-50" fill="none" stroke={color} strokeWidth={13} strokeLinecap="round" />
    <circle cx={20} cy={-88} r={16} fill={color} />
    <path d="M24,-92 C40,-90 44,-72 34,-62 L16,-70 Z" fill={color} />
    <path d="M2,-94 C4,-116 20,-124 34,-108 L38,-96 Z" fill={color} />
    <path d="M12,-114 C-2,-120 -14,-112 -18,-100" fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" />
    <circle cx={-19} cy={-97} r={7.5} fill={color} />
  </g>
);

const trayecto = (p: number) => ({x: -420 + p * (W + 960), y: 372 - 130 * Math.sin(Math.PI * Math.min(1, p * 0.92 + 0.06)) + 60});

const Pino: React.FC<{x: number; y: number; s: number; c: readonly string[]; f: number; i: number}> = ({x, y, s, c, f, i}) => (
  <g transform={`translate(${x},${y}) scale(${s}) rotate(${0.7 * Math.sin(f / 24 + i)})`}>
    <rect x={-9} y={-12} width={18} height={30} fill="#3A2A1C" />
    {[0, 1, 2, 3].map((k) => {
      const w = 96 - k * 20;
      const yy = -10 - k * 52;
      return (
        <g key={k}>
          <path d={`M${-w},${yy} Q${-w * 0.45},${yy - 20} 0,${yy - 96} Q${w * 0.45},${yy - 20} ${w},${yy} Q${w * 0.5},${yy + 14} 0,${yy + 10} Q${-w * 0.5},${yy + 14} ${-w},${yy} Z`} fill={k % 2 ? c[0] : c[1]} />
          <path d={`M${-w * 0.62},${yy - 26} Q${-w * 0.35},${yy - 34} 0,${yy - 96} Q${w * 0.35},${yy - 34} ${w * 0.62},${yy - 26} Q${w * 0.36},${yy - 34} ${w * 0.2},${yy - 26} Q0,${yy - 42} ${-w * 0.22},${yy - 26} Q${-w * 0.4},${yy - 36} ${-w * 0.62},${yy - 26} Z`} fill="#F4FAFC" opacity={0.93} />
        </g>
      );
    })}
  </g>
);

const FOCOS = ['#FFD24A', '#FF5555', '#FFFFFF', '#5BB8FF'];
/** serie de foquitos colgada arriba */
const Serie: React.FC<{f: number; y0: number; caida: number; n: number; seed: number}> = ({f, y0, caida, n, seed}) => {
  const y = (x: number) => {
    const u = (((x + seed * 170) % 540) + 540) % 540 / 540;
    return y0 + caida * 4 * u * (1 - u) + 3 * Math.sin(f / 22 + x / 200);
  };
  const pts = Array.from({length: 61}).map((_, i) => `${i * 18},${y(i * 18).toFixed(1)}`);
  return (
    <g>
      <polyline points={pts.join(' ')} fill="none" stroke="#06331B" strokeWidth={4} />
      {Array.from({length: n}).map((_, i) => {
        const x = ((i + 0.5) / n) * W;
        const c = FOCOS[(i + seed) % 4];
        const a = 0.55 + 0.45 * Math.sin(f / 7 + i * 1.7 + seed);
        return (
          <g key={i} transform={`translate(${x},${y(x)}) rotate(${5 * Math.sin(f / 18 + i)})`}>
            <circle cy={18} r={34} fill={c} opacity={0.2 * a} style={{filter: 'blur(9px)'}} />
            <rect x={-5} y={-2} width={10} height={10} rx={2} fill="#06331B" />
            <path d="M-8,8 C-13,20 -7,34 0,36 C7,34 13,20 8,8 Z" fill={c} opacity={0.72 + 0.28 * a} />
            <ellipse cx={-3} cy={17} rx={2} ry={5} fill="#fff" opacity={0.8} />
          </g>
        );
      })}
    </g>
  );
};

const Copos: React.FC<{f: number; n: number; seed: number; r0: number; r1: number; vel: number}> = ({f, n, seed, r0, r1, vel}) => (
  <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
    {Array.from({length: n}).map((_, i) => {
      const s = seed * 500 + i;
      const r = r0 + hh(s) * (r1 - r0);
      const y = ((hh(s + 0.3) * (H + 80) + f * vel * (0.7 + 0.6 * hh(s + 0.6))) % (H + 80)) - 40;
      const x = hh(s + 0.9) * W + 24 * Math.sin(f / (26 + 20 * hh(s + 0.2)) + i);
      return <circle key={i} cx={x} cy={y} r={r} fill="#fff" opacity={0.45 + 0.5 * hh(s + 0.7)} />;
    })}
  </svg>
);

export const FelicitacionUW: React.FC<{fondo?: Tema; music?: boolean}> = ({fondo = 'verde', music = true}) => {
  const f = useCurrentFrame();
  const t = TEMAS[fondo];
  const paisaje = tw(f, [0, 26], [0, 1], ease.out);
  const sale = tw(f, [FELIZ_UW_F - 14, FELIZ_UW_F - 1], [0, 1], ease.in);
  const camara = 1.06 - 0.06 * tw(f, [0, 90], [0, 1], ease.inOut) + 0.02 * tw(f, [T_BRILLO, FELIZ_UW_F], [0, 1], ease.inOut);

  const mu = saltar(f, BU, 1);
  const mw = saltar(f, BW, -1);
  // cuando cae el gorro la U se aplasta tantito
  const lg = f - T_GORRO;
  const golpe = lg >= 0 ? 0.1 * Math.exp(-lg / 5) * Math.cos(lg / 2.1) : 0;
  const hop = (t0: number) => (f >= t0 && f < t0 + 12 ? -60 * 4 * ((f - t0) / 12) * (1 - (f - t0) / 12) : 0);
  const asta = (d: number) => Math.max(0, rebote(f - T_ASTA - d));
  const giro = (d: number) => (f > T_ASTA + d ? 10 * Math.exp(-(f - T_ASTA - d) / 10) * Math.sin((f - T_ASTA - d) / 2.4) : 0) + 1.2 * Math.sin(f / 16);

  // trineo y caída del gorro
  const pT = (f - T_TRINEO) / D_TRINEO;
  const tr = trayecto(pT);
  const suelta = trayecto((T_SUELTA - T_TRINEO) / D_TRINEO);
  const pg = tw(f, [T_SUELTA, T_GORRO], [0, 1], (u) => u);
  const gx1 = LX + 92 * K;
  const gy1 = LY + 14 * K;
  const gx = suelta.x + (gx1 - suelta.x) * pg + 46 * Math.sin(pg * Math.PI * 2) * (1 - pg);
  const gy = suelta.y + (gy1 - suelta.y) * Math.pow(pg, 1.7);
  const gEsc = K * 0.9 * (0.3 + 0.7 * Math.min(1, pg * 1.5));
  const gRot = -14 + (1 - pg) * 40 * Math.sin(pg * 9) + (lg > 0 ? 7 * Math.exp(-lg / 9) * Math.sin(lg / 2.6) : 0);
  const gSq = lg >= 0 ? 0.24 * Math.exp(-lg / 5) * Math.cos(lg / 2.1) : 0;

  const txt = tw(f, [T_TEXTO, T_TEXTO + 34], [0, 1], ease.inOut);
  const br = interpolate(f, [T_BRILLO, T_BRILLO + 40], [-20, 120], clamp);
  const logoMask = {maskImage: `linear-gradient(110deg, transparent ${br - 12}%, #000 ${br}%, transparent ${br + 12}%)`, WebkitMaskImage: `linear-gradient(110deg, transparent ${br - 12}%, #000 ${br}%, transparent ${br + 12}%)`};

  const letras = (
    <>
      <div style={{position: 'absolute', inset: 0, transformOrigin: `245px ${SUELO_UW}px`, transform: `translate(${mu.x}px, ${mu.y + hop(T_BRILLO)}px) rotate(${mu.rot}deg) scale(${mu.sx * (1 + golpe * 0.7)}, ${mu.sy * (1 - golpe)})`}}>
        <Capa n="u" />
      </div>
      <div style={{position: 'absolute', inset: 0, transformOrigin: `925px ${SUELO_UW}px`, transform: `translate(${mw.x}px, ${mw.y + hop(T_BRILLO + 5)}px) rotate(${mw.rot}deg) scale(${mw.sx}, ${mw.sy})`}}>
        {f >= T_ASTA && <Asta x={800} dir={-1} p={asta(0)} giro={giro(0)} />}
        {f >= T_ASTA + 6 && <Asta x={1062} dir={1} p={asta(6)} giro={giro(6)} />}
        <Capa n="w" />
      </div>
      {Array.from({length: 8}).map((_, i) => {
        const l = f - (T_WH + i * 4);
        if (l < 0) return null;
        const c = cap(`l${i}`);
        const p = Math.min(1, l / 15);
        const k = l - 15;
        const sq = k >= 0 ? 0.28 * Math.exp(-k / 4.5) * Math.cos(k / 2) : -0.25 * (1 - p);
        const y = (l < 15 ? 260 * (1 - p) * (1 - p) - 120 * Math.sin(Math.PI * p) : 0) + 0.5 * hop(T_BRILLO + 8 + i * 3);
        return (
          <div key={i} style={{position: 'absolute', inset: 0, transformOrigin: `${c.x + c.w / 2}px 850px`, transform: `translateY(${y}px) rotate(${l < 15 ? (i % 2 ? 12 : -12) * Math.sin(Math.PI * p) : 0}deg) scale(${1 + sq * 0.7}, ${1 - sq})`}}>
            <Capa n={`l${i}`} />
          </div>
        );
      })}
    </>
  );
  const cajaLogo: React.CSSProperties = {position: 'absolute', left: LX, top: LY, width: CAPAS.w, height: CAPAS.h, transform: `scale(${K})`, transformOrigin: '0 0'};

  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={{background: t.cielo, transform: `scale(${camara})`, transformOrigin: '50% 62%'}}>
        {/* estrellas y luna */}
        <svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
          <defs>
            <filter id="orito" colorInterpolationFilters="sRGB"><feColorMatrix values="0 0 0 0 0.96  0 0 0 0 0.77  0 0 0 0 0.36  0 0 0 1 0" /></filter>
            <radialGradient id="halo"><stop offset="0" stopColor="#FFF6D8" stopOpacity="0.55" /><stop offset="0.45" stopColor="#FFF1C2" stopOpacity="0.18" /><stop offset="1" stopColor="#FFF1C2" stopOpacity="0" /></radialGradient>
            <radialGradient id="luna" cx="0.4" cy="0.35" r="0.75"><stop offset="0" stopColor="#FFFDF3" /><stop offset="0.6" stopColor="#FBEFCB" /><stop offset="1" stopColor="#EBD49A" /></radialGradient>
            <linearGradient id="nieve1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.5" stopColor="#EFF6FA" /><stop offset="1" stopColor="#C9DDE8" /></linearGradient>
          </defs>
          {Array.from({length: 46}).map((_, i) => (
            <circle key={i} cx={hh(i + 700) * W} cy={150 + hh(i + 800) * 760} r={1.4 + hh(i + 900) * 2.2} fill="#FFF8DC" opacity={0.25 + 0.65 * Math.abs(Math.sin(f / 20 + i * 1.3))} />
          ))}
          <g transform={`translate(540,${372 + (1 - paisaje) * 160})`} opacity={paisaje}>
            <circle r={430} fill="url(#halo)" />
            <circle r={172} fill="url(#luna)" />
            <circle cx={-54} cy={-40} r={26} fill="#E9D7A4" opacity={0.45} />
            <circle cx={42} cy={48} r={36} fill="#E9D7A4" opacity={0.38} />
            <circle cx={66} cy={-62} r={15} fill="#E9D7A4" opacity={0.45} />
          </g>
          {/* lomas y pinos de atrás */}
          <g transform={`translate(0,${(1 - paisaje) * 420})`}>
            <path d="M-80,1080 C120,960 300,1010 480,1050 C700,1100 860,960 1160,1000 L1160,1960 L-80,1960 Z" fill={t.lejos} />
            <path d="M-80,1150 C160,1060 360,1130 560,1130 C780,1130 920,1050 1160,1090 L1160,1960 L-80,1960 Z" fill={t.pino[1]} opacity={0.55} />
            <Pino x={52} y={1160} s={0.95} c={t.pino} f={f} i={0} />
            <Pino x={1036} y={1150} s={1.05} c={t.pino} f={f} i={1} />
          </g>
        </svg>
        <Copos f={f} n={60} seed={1} r0={1.6} r1={3.6} vel={2.4} />

        {/* trineo de Santa con estela dorada */}
        {pT > -0.02 && pT < 1.25 && (
          <svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
            {Array.from({length: 170}).map((_, i) => {
              const nace = i / 170;
              const edad = (pT - nace) * D_TRINEO;
              if (edad < 0 || edad > 42) return null;
              const b = trayecto(nace);
              const v = Math.sin((edad / 42) * Math.PI);
              return <circle key={i} cx={b.x - 90 + (hh(i) - 0.5) * 50} cy={b.y + 34 + (hh(i + 40) - 0.5) * 44 + edad * 1.5} r={2 + hh(i + 80) * 4.5} fill={i % 3 ? '#FFDD7A' : '#fff'} opacity={v * (0.6 + 0.4 * Math.sin(f + i))} style={{filter: 'drop-shadow(0 0 6px #FFD36A)'}} />;
            })}
            {pT < 1.02 && (
              <g transform={`translate(${tr.x},${tr.y}) rotate(${-9 + 18 * Math.max(0, Math.min(1, pT))})`}>
                <Trineo ph={f * 0.5} color={t.silueta} />
              </g>
            )}
          </svg>
        )}

        {/* logo UW Westhill */}
        <div style={{...cajaLogo, filter: 'drop-shadow(0 14px 22px rgba(3,30,16,0.35))'}}>{letras}</div>
        {f >= T_BRILLO && f < T_BRILLO + 42 && <div style={{...cajaLogo, ...logoMask, filter: 'url(#orito)'}}>{letras}</div>}
        {f >= T_SUELTA && (
          <div style={{position: 'absolute', left: gx, top: gy + hop(T_BRILLO) * K + (lg >= 0 ? golpe * SUELO_UW * K : 0), transform: `rotate(${gRot}deg) scale(${gEsc * (1 + gSq * 0.6)}, ${gEsc * (1 - gSq)})`, transformOrigin: '0 0', filter: 'drop-shadow(0 8px 12px rgba(3,30,16,0.35))'}}>
            <Gorro mece={8 * Math.sin(f / 13)} />
          </div>
        )}

        {/* nieve del frente: el logo queda clavado en ella y ahí se escribe el mensaje */}
        <svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
          <g transform={`translate(0,${(1 - paisaje) * 760})`}>
            <path d="M-80,1236 C60,1172 200,1194 330,1190 C480,1186 610,1200 760,1190 C900,1182 1010,1176 1160,1230 L1160,2060 L-80,2060 Z" fill="url(#nieve1)" />
            <ellipse cx={540} cy={1204} rx={430} ry={13} fill="#7FA9BC" opacity={0.5 * tw(f, [T_WH + 8, T_WH + 44], [0, 1])} style={{filter: 'blur(8px)'}} />
            <path d="M-80,1660 C180,1590 420,1650 620,1640 C820,1630 980,1580 1160,1630 L1160,2060 L-80,2060 Z" fill="#DDEBF2" opacity={0.75} />
            {Array.from({length: 40}).map((_, i) => (
              <circle key={i} cx={hh(i + 300) * W} cy={1250 + hh(i + 400) * 640} r={2.4} fill={i % 2 ? '#FFE39A' : '#9CC6DC'} opacity={Math.max(0, Math.sin(f / 9 + i * 2.3))} />
            ))}
            <Pino x={92} y={1836} s={1.15} c={t.pino} f={f} i={4} />
            <Pino x={236} y={1886} s={0.8} c={t.pino} f={f} i={5} />
            <Pino x={1000} y={1846} s={1.25} c={t.pino} f={f} i={6} />
          </g>
        </svg>

        {/* ¡Felices Fiestas!, se escribe de izquierda a derecha */}
        <div style={{position: 'absolute', left: 0, right: 0, top: 1342, textAlign: 'center', clipPath: `inset(-60px ${100 - txt * 100}% -60px 0)`}}>
          <span style={{display: 'inline-block', fontFamily: F.script, fontSize: 142, lineHeight: 1.2, color: '#C8142A', textShadow: '0 3px 0 #8E0A1A, 0 10px 18px rgba(20,60,80,0.28)', transform: 'rotate(-3deg)', whiteSpace: 'nowrap'}}>¡Felices Fiestas!</span>
        </div>

        <svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible', transform: `translateY(${(1 - paisaje) * -260}px)`}}>
          <Serie f={f} y0={-6} caida={120} n={13} seed={1} />
          <Serie f={f} y0={-30} caida={210} n={12} seed={2} />
        </svg>
      </AbsoluteFill>
      <Copos f={f} n={34} seed={2} r0={3.5} r1={8} vel={5} />
      <AbsoluteFill style={{background: '#000', opacity: sale}} />

      {[...BU, ...BW].map((b, i) => (
        <React.Fragment key={i}>
          <Sfx at={b.t0} name="cx_hop" volume={0.22} />
          <Sfx at={b.t0 + b.dur} name="cx_land" volume={0.4} />
        </React.Fragment>
      ))}
      <Sfx at={T_ASTA} name="pop" volume={0.4} />
      <Sfx at={T_ASTA + 6} name="pop" volume={0.4} />
      {Array.from({length: 8}).map((_, i) => <Sfx key={`n${i}`} at={T_WH + i * 4 + 14} name={`cx_nota_${i + 1}`} volume={0.25} />)}
      <Sfx at={T_TRINEO + 4} name="ref_swoosh" volume={0.3} />
      <Sfx at={T_GORRO} name="cx_boing" volume={0.35} />
      <Sfx at={T_BRILLO} name="cx_chime" volume={0.4} />
      {music && <Audio src={staticFile('navidad/felicitacion_uw.wav')} volume={(fr) => interpolate(fr, [0, 6, FELIZ_UW_F - 16, FELIZ_UW_F], [0, 0.7, 0.7, 0], clamp)} />}
    </AbsoluteFill>
  );
};
