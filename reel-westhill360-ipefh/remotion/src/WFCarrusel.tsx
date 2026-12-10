import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, staticFile, useCurrentFrame} from 'remotion';
import {AZUL_WF, HIELO, MORADO_WF, ORO_WF, Pino, ROSA_WF} from './WinterFestival';

// ---------------------------------------------------------------------------
// Carrusel 4:5 (1080x1350) del Carpatos Winter Festival 2026.
// Misma línea (aurora, nieve, colores y letra del festival, logo blanco de Institute) pero cada lámina
// con un marco animado distinto: luces, esferas colgantes, bastón de caramelo con moño, carámbanos,
// estrellas, bosque y borde de aurora.
// Fotos: la foto queda fija y el marco se mueve (loop perfecto de 8 s). Videos: el clip dentro del marco.
// ---------------------------------------------------------------------------
export const CW = 1080;
export const CH = 1350;
export const CICLO = 240; // 8 s: todas las animaciones se repiten exacto en este periodo
const T = (f: number, n = 1) => (2 * Math.PI * n * f) / CICLO;
const hh = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
// ventana de la foto/video
const VX = 48;
const VY = 194;
const VW = CW - 2 * VX;
const VH = 998;
const ABAJO = VY + VH; // borde inferior de la ventana: el texto va debajo
const R = 36;
const FOCOS = [HIELO, MORADO_WF, ROSA_WF, ORO_WF, '#7CF0B0'];
const GLIFO: React.CSSProperties = {position: 'absolute', textAlign: 'center', fontFamily: 'DejaVu Sans'};

export type Deco = 'luces' | 'esferas' | 'caramelo' | 'escarcha' | 'estrellas' | 'bosque' | 'aurora';
export type Cabeza = 'pastilla' | 'cinta' | 'titulo';

// ----------------------------------------------------------------- base común
const FONDOS: Record<Deco, [string, string[]]> = {
  luces: ['linear-gradient(160deg, #0B1F5C 0%, #1E3FA8 45%, #4B2FA8 100%)', ['rgba(142,92,247,0.45)', 'rgba(79,183,255,0.4)', 'rgba(255,95,162,0.3)']],
  esferas: ['linear-gradient(170deg, #2A145E 0%, #4B2FA8 50%, #1E3FA8 100%)', ['rgba(255,95,162,0.4)', 'rgba(142,92,247,0.45)', 'rgba(242,167,27,0.22)']],
  caramelo: ['linear-gradient(150deg, #13307A 0%, #2F6BEA 55%, #5B8CFF 100%)', ['rgba(255,255,255,0.18)', 'rgba(255,95,162,0.35)', 'rgba(79,183,255,0.4)']],
  escarcha: ['linear-gradient(180deg, #0B2A6E 0%, #1F67C9 60%, #2A78D6 100%)', ['rgba(191,230,255,0.4)', 'rgba(79,183,255,0.45)', 'rgba(255,255,255,0.2)']],
  estrellas: ['linear-gradient(165deg, #0A1440 0%, #22237A 50%, #3B1F7A 100%)', ['rgba(242,167,27,0.28)', 'rgba(142,92,247,0.4)', 'rgba(79,183,255,0.3)']],
  bosque: ['linear-gradient(180deg, #0B1F5C 0%, #1E4FB8 55%, #4FA6F0 100%)', ['rgba(124,240,176,0.3)', 'rgba(79,183,255,0.4)', 'rgba(142,92,247,0.35)']],
  aurora: ['linear-gradient(160deg, #10083A 0%, #2B1A80 50%, #0E3A8C 100%)', ['rgba(124,240,176,0.35)', 'rgba(255,95,162,0.35)', 'rgba(79,183,255,0.45)']],
};

const Aurora: React.FC<{deco: Deco}> = ({deco}) => {
  const f = useCurrentFrame();
  const [bg, cols] = FONDOS[deco];
  return (
    <AbsoluteFill style={{background: bg, overflow: 'hidden'}}>
      {cols.map((c, i) => (
        <div key={i} style={{position: 'absolute', left: -300 + i * 180, top: -120 + i * 520, width: 1600, height: 420, borderRadius: '50%', background: c, filter: 'blur(80px)', transform: `rotate(${-14 + i * 12 + 6 * Math.sin(T(f) + i)}deg) translateX(${90 * Math.sin(T(f) + i * 2)}px)`}} />
      ))}
    </AbsoluteFill>
  );
};

/** nieve que cae (en loop exacto) */
const Nieve: React.FC<{n?: number; copos?: number}> = ({n = 70, copos = 10}) => {
  const f = useCurrentFrame();
  return (
    <>
      {Array.from({length: n}).map((_, i) => {
        const k = 1 + Math.floor(hh(i + 1) * 2);
        const y = ((hh(i + 2) * (CH + 60) + (f * k * (CH + 60)) / CICLO) % (CH + 60)) - 30;
        const x = hh(i + 3) * CW + 22 * Math.sin(T(f, 2) + i);
        const s = 4 + hh(i + 4) * 9;
        return <div key={i} style={{position: 'absolute', left: x, top: y, width: s, height: s, borderRadius: '50%', background: '#fff', opacity: 0.4 + 0.45 * hh(i + 5), boxShadow: '0 0 6px rgba(255,255,255,0.8)'}} />;
      })}
      {Array.from({length: copos}).map((_, i) => {
        const y = ((hh(i + 22) * (CH + 140) + (f * (CH + 140)) / CICLO) % (CH + 140)) - 70;
        const x = hh(i + 23) * CW + 40 * Math.sin(T(f) + i * 2);
        return <div key={`c${i}`} style={{...GLIFO, left: x, top: y, fontSize: 34 + hh(i + 24) * 26, color: ['#FFFFFF', '#BFE6FF', '#FFE29A'][i % 3], opacity: 0.75, transform: `rotate(${360 * (f / CICLO) * (i % 2 ? 1 : -1)}deg)`, textShadow: '0 0 10px rgba(255,255,255,0.6)'}}>❄</div>;
      })}
    </>
  );
};

/** logo de Institute en blanco (PNG transparente) con brillo suave, sin recuadro */
const Logo: React.FC = () => {
  const f = useCurrentFrame();
  const brillo = 0.55 + 0.25 * Math.sin(T(f, 2));
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 8, textAlign: 'center', zIndex: 6}}>
      <Img src={staticFile('institute/logo_institute_blanco.png')} style={{width: 370, display: 'inline-block', filter: `drop-shadow(0 3px 0 rgba(11,31,92,0.75)) drop-shadow(0 0 ${10 + 8 * brillo}px rgba(191,230,255,${brillo}))`, transform: `translateY(${2.5 * Math.sin(T(f, 2))}px)`}} />
    </div>
  );
};

// ----------------------------------------------------------------- cabeceras
const Brillito: React.FC<{f: number}> = ({f}) => {
  const b = ((f % 120) / 120) * 1.6 - 0.3;
  return <div style={{position: 'absolute', top: -20, bottom: -20, width: 80, left: `${b * 100}%`, background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.55), transparent)', transform: 'skewX(-20deg)'}} />;
};

const Cabecera: React.FC<{tipo: Cabeza}> = ({tipo}) => {
  const f = useCurrentFrame();
  const txt = (
    <>
      <span style={{fontFamily: 'Figtree', fontWeight: 900, fontSize: 24, letterSpacing: 6, color: '#BFE6FF', verticalAlign: 'middle'}}>❄ CARPATOS ❄ </span>
      <span style={{fontFamily: 'Figtree', fontWeight: 900, fontSize: 46, color: '#fff', verticalAlign: 'middle'}}> WINTER FESTIVAL </span>
      <span style={{fontFamily: 'Figtree', fontWeight: 900, fontSize: 30, color: '#FFE29A', letterSpacing: 4, verticalAlign: 'middle'}}>2026</span>
    </>
  );
  if (tipo === 'pastilla')
    return (
      <div style={{position: 'absolute', left: 0, right: 0, top: ABAJO + 40, textAlign: 'center', zIndex: 6}}>
        <div style={{position: 'relative', overflow: 'hidden', display: 'inline-block', padding: '12px 40px 14px', borderRadius: 40, background: `linear-gradient(135deg, ${AZUL_WF}, ${MORADO_WF})`, border: '5px solid #fff', boxShadow: '0 7px 0 rgba(11,31,92,0.85), 0 14px 26px rgba(0,0,0,0.35)', transform: `rotate(${-1.5 + 1.2 * Math.sin(T(f, 2))}deg) translateY(${3 * Math.sin(T(f, 3))}px)`}}>
          {txt}
          <Brillito f={f} />
        </div>
      </div>
    );
  if (tipo === 'cinta') {
    // listón con puntas dobladas que ondula
    const ond = 3 * Math.sin(T(f, 2));
    return (
      <div style={{position: 'absolute', left: 0, right: 0, top: ABAJO + 38, textAlign: 'center', zIndex: 6, transform: `translateY(${ond}px)`}}>
        <div style={{position: 'relative', display: 'inline-block'}}>
          {[-1, 1].map((s) => (
            <div key={s} style={{position: 'absolute', top: 22, [s < 0 ? 'left' : 'right']: -58, width: 90, height: 66, background: '#B8337A', clipPath: s < 0 ? 'polygon(0 0, 100% 0, 100% 100%, 0 100%, 26% 50%)' : 'polygon(0 0, 100% 0, 74% 50%, 100% 100%, 0 100%)', transform: `rotate(${s * (4 + 2 * Math.sin(T(f, 2) + s))}deg)`}} />
          ))}
          <div style={{position: 'relative', overflow: 'hidden', padding: '14px 46px 16px', background: `linear-gradient(90deg, ${ROSA_WF}, ${MORADO_WF})`, borderTop: '4px solid rgba(255,255,255,0.85)', borderBottom: '4px solid rgba(255,255,255,0.85)', boxShadow: '0 12px 24px rgba(0,0,0,0.35)', transform: `rotate(${0.8 * Math.sin(T(f, 2))}deg)`}}>
            {txt}
            <Brillito f={f} />
          </div>
        </div>
      </div>
    );
  }
  // título suelto con contorno, como sticker
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: ABAJO + 22, textAlign: 'center', zIndex: 6, transform: `rotate(${-1.5 + 1.5 * Math.sin(T(f, 2))}deg) scale(${1 + 0.015 * Math.sin(T(f, 4))})`}}>
      <div style={{fontFamily: 'Figtree', fontWeight: 900, fontSize: 26, letterSpacing: 8, color: '#FFE29A', textShadow: '0 3px 0 rgba(11,31,92,0.8)'}}>❄ CARPATOS · 2026 ❄</div>
      <div style={{fontFamily: 'Figtree', fontWeight: 900, fontSize: 64, lineHeight: 1, color: '#fff', WebkitTextStroke: `10px ${MORADO_WF}`, paintOrder: 'stroke', textShadow: `0 7px 0 ${AZUL_WF}, 0 14px 22px rgba(0,0,0,0.4)`}}>WINTER FESTIVAL</div>
    </div>
  );
};

// ----------------------------------------------------------------- decoraciones
const ventana = (extra: React.CSSProperties = {}): React.CSSProperties => ({position: 'absolute', left: VX, top: VY, width: VW, height: VH, borderRadius: R, overflow: 'hidden', background: '#0B1F5C', ...extra});

/** A: foquitos que persiguen la luz + copos dorados en las esquinas + nieve acumulada */
const DecoLuces: React.FC = () => {
  const f = useCurrentFrame();
  const pts: [number, number][] = [];
  const lados: [number, number, number, number][] = [
    [VX + R, VY, VX + VW - R, VY],
    [VX + VW, VY + R, VX + VW, VY + VH - R],
    [VX + VW - R, VY + VH, VX + R, VY + VH],
    [VX, VY + VH - R, VX, VY + R],
  ];
  lados.forEach(([x1, y1, x2, y2]) => {
    const n = Math.round(Math.hypot(x2 - x1, y2 - y1) / 62);
    for (let k = 0; k < n; k++) pts.push([x1 + ((x2 - x1) * k) / n, y1 + ((y2 - y1) * k) / n]);
  });
  return (
    <>
      <svg width={CW} height={CH} style={{position: 'absolute', inset: 0}}>
        {Array.from({length: 15}).map((_, i) => <ellipse key={i} cx={VX + 20 + (i * (VW - 40)) / 14} cy={VY - 2} rx={(26 + hh(i + 40) * 22) * 1.5} ry={(26 + hh(i + 40) * 22) * 0.62} fill="#F6FBFF" />)}
      </svg>
      {pts.map(([x, y], i) => {
        const c = FOCOS[i % FOCOS.length];
        const b = 0.3 + 0.7 * Math.max(0, Math.sin(T(f, 6) - (i / pts.length) * 2 * Math.PI * 4));
        return <div key={i} style={{position: 'absolute', left: x - 10, top: y - 13, width: 20, height: 26, borderRadius: '50% 50% 45% 45%', background: c, opacity: 0.45 + 0.55 * b, boxShadow: `0 0 ${8 + 26 * b}px ${4 + 10 * b}px ${c}`, border: '2px solid rgba(255,255,255,0.7)'}} />;
      })}
      {[[VX, VY], [VX + VW, VY], [VX, VY + VH], [VX + VW, VY + VH]].map(([x, y], i) => (
        <div key={i} style={{...GLIFO, left: x - 50, top: y - 50, width: 100, height: 100, lineHeight: '100px', fontSize: 84, color: '#FFD45C', WebkitTextStroke: '4px #fff', paintOrder: 'stroke', textShadow: `0 0 18px ${ORO_WF}`, transform: `rotate(${(i % 2 ? 1 : -1) * 360 * (f / CICLO)}deg) scale(${1 + 0.12 * Math.sin(T(f, 2) + i)})`}}>❄</div>
      ))}
    </>
  );
};

/** B: esferas navideñas colgando que se mecen en las esquinas de arriba */
const DecoEsferas: React.FC = () => {
  const f = useCurrentFrame();
  const esferas = [
    {x: VX + 70, l: 150, r: 34, c: ROSA_WF},
    {x: VX + 150, l: 90, r: 26, c: ORO_WF},
    {x: VX + 225, l: 190, r: 30, c: HIELO},
    {x: VX + VW - 70, l: 160, r: 34, c: MORADO_WF},
    {x: VX + VW - 155, l: 95, r: 27, c: ORO_WF},
    {x: VX + VW - 235, l: 200, r: 30, c: ROSA_WF},
  ];
  return (
    <>
      {/* guirnalda de pino arriba */}
      <svg width={CW} height={CH} style={{position: 'absolute', inset: 0}}>
        <path d={`M${VX - 10},${VY - 6} Q${CW / 2},${VY + 60} ${VX + VW + 10},${VY - 6}`} stroke="#1E5868" strokeWidth={30} fill="none" strokeLinecap="round" />
        <path d={`M${VX - 10},${VY - 6} Q${CW / 2},${VY + 60} ${VX + VW + 10},${VY - 6}`} stroke="#2E7D5B" strokeWidth={16} fill="none" strokeDasharray="6 14" strokeLinecap="round" />
        {Array.from({length: 18}).map((_, i) => {
          const t = (i + 0.5) / 18;
          const x = (1 - t) * (1 - t) * (VX - 10) + 2 * (1 - t) * t * (CW / 2) + t * t * (VX + VW + 10);
          const y = (1 - t) * (1 - t) * (VY - 6) + 2 * (1 - t) * t * (VY + 60) + t * t * (VY - 6);
          const b = 0.4 + 0.6 * Math.max(0, Math.sin(T(f, 4) + i * 1.3));
          const c = FOCOS[i % FOCOS.length];
          return <circle key={i} cx={x} cy={y + 8} r={7} fill={c} opacity={0.5 + 0.5 * b} style={{filter: `drop-shadow(0 0 ${4 + 10 * b}px ${c})`}} />;
        })}
      </svg>
      {esferas.map((e, i) => {
        const ang = 7 * Math.sin(T(f, 2) + i * 1.1);
        return (
          <div key={i} style={{position: 'absolute', left: e.x, top: VY - 6, width: 0, height: 0, transformOrigin: '0 0', transform: `rotate(${ang}deg)`}}>
            <div style={{position: 'absolute', left: -1.5, top: 0, width: 3, height: e.l, background: 'rgba(255,255,255,0.8)'}} />
            <div style={{position: 'absolute', left: -9, top: e.l - 6, width: 18, height: 14, borderRadius: 3, background: '#E8C36A'}} />
            <div style={{position: 'absolute', left: -e.r, top: e.l + 4, width: 2 * e.r, height: 2 * e.r, borderRadius: '50%', background: `radial-gradient(circle at 35% 30%, #fff 0%, ${e.c} 28%, ${e.c} 60%, rgba(0,0,0,0.35) 100%)`, boxShadow: `0 0 22px ${e.c}`}} />
            <div style={{position: 'absolute', left: -e.r * 0.5, top: e.l + 4 + e.r * 0.35, width: e.r * 0.5, height: e.r * 0.3, borderRadius: '50%', background: 'rgba(255,255,255,0.75)', transform: 'rotate(-30deg)', opacity: 0.5 + 0.5 * Math.max(0, Math.sin(T(f, 3) + i))}} />
          </div>
        );
      })}
    </>
  );
};

/** C: borde de bastón de caramelo que avanza + moño de regalo en la esquina */
const FondoCaramelo: React.FC = () => {
  const f = useCurrentFrame();
  const p = 62.2; // periodo horizontal de las rayas
  return <div style={{position: 'absolute', left: VX - 16, top: VY - 16, width: VW + 32, height: VH + 32, borderRadius: R + 16, background: `repeating-linear-gradient(45deg, #fff 0 22px, ${ROSA_WF} 22px 44px)`, backgroundPosition: `${(f / CICLO) * p * 4}px 0`, boxShadow: '0 16px 40px rgba(0,0,0,0.4)'}} />;
};
const DecoCaramelo: React.FC = () => {
  const f = useCurrentFrame();
  const late = 1 + 0.05 * Math.sin(T(f, 3));
  return (
    <>
      {/* moño */}
      <div style={{position: 'absolute', left: VX + VW - 150, top: VY - 70, width: 200, height: 160, transformOrigin: '100px 80px', transform: `rotate(${12 + 4 * Math.sin(T(f, 2))}deg) scale(${late})`}}>
        <svg width={200} height={160} viewBox="0 0 200 160">
          <path d="M100,80 C60,10 0,20 20,70 C30,100 70,95 100,80 Z" fill={MORADO_WF} stroke="#fff" strokeWidth={5} />
          <path d="M100,80 C140,10 200,20 180,70 C170,100 130,95 100,80 Z" fill={MORADO_WF} stroke="#fff" strokeWidth={5} />
          <path d="M92,86 L60,150 L80,140 L90,158 L100,90 Z" fill="#6B3FD0" stroke="#fff" strokeWidth={4} />
          <path d="M108,86 L140,150 L120,140 L110,158 L100,90 Z" fill="#6B3FD0" stroke="#fff" strokeWidth={4} />
          <circle cx={100} cy={80} r={20} fill={ORO_WF} stroke="#fff" strokeWidth={5} />
        </svg>
      </div>
      {/* estrellitas que parpadean en el borde */}
      {[[VX - 8, VY + 300], [VX - 8, VY + 760], [VX + VW + 8, VY + 520], [VX + 260, VY - 10], [VX + 520, VY + VH + 10]].map(([x, y], i) => {
        const k = Math.max(0, Math.sin(T(f, 3) + i * 1.7)) ** 2;
        return <div key={i} style={{...GLIFO, left: x - 30, top: y - 30, width: 60, height: 60, lineHeight: '60px', fontSize: 50, color: '#FFE29A', opacity: 0.3 + 0.7 * k, transform: `scale(${0.6 + 0.6 * k}) rotate(${30 * k}deg)`, textShadow: `0 0 16px ${ORO_WF}`}}>★</div>;
      })}
    </>
  );
};

/** D: carámbanos que cuelgan del borde de arriba con destellos, escarcha en las esquinas */
const DecoEscarcha: React.FC = () => {
  const f = useCurrentFrame();
  const n = 26;
  return (
    <>
      <svg width={CW} height={CH} style={{position: 'absolute', inset: 0}}>
        <defs>
          <linearGradient id="hielo" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#FFFFFF" />
            <stop offset="0.6" stopColor="#CFEAFF" stopOpacity={0.95} />
            <stop offset="1" stopColor={HIELO} stopOpacity={0.4} />
          </linearGradient>
        </defs>
        <rect x={VX - 6} y={VY - 18} width={VW + 12} height={26} rx={13} fill="#F6FBFF" />
        {Array.from({length: n}).map((_, i) => {
          const x = VX + 18 + (i * (VW - 36)) / (n - 1);
          const L = 34 + hh(i + 60) * 90 * (i % 3 === 0 ? 1.3 : 0.8);
          const w = 14 + hh(i + 61) * 12;
          const g = (f / CICLO + hh(i + 62)) % 1; // destello que baja por el carámbano
          return (
            <g key={i}>
              <path d={`M${x - w / 2},${VY + 4} Q${x},${VY + 10} ${x + w / 2},${VY + 4} L${x},${VY + 4 + L} Z`} fill="url(#hielo)" />
              <circle cx={x} cy={VY + 6 + g * L * 0.85} r={3.5 * (1 - g)} fill="#fff" opacity={Math.sin(Math.PI * g)} />
            </g>
          );
        })}
        <rect x={VX - 6} y={VY + VH - 10} width={VW + 12} height={26} rx={13} fill="#F6FBFF" />
      </svg>
      {/* gotas que caen */}
      {[3, 9, 15, 21].map((i, k) => {
        const x = VX + 18 + (i * (VW - 36)) / (n - 1);
        const L = 34 + hh(i + 60) * 90 * (i % 3 === 0 ? 1.3 : 0.8);
        const g = ((f + k * 60) % CICLO) / CICLO;
        return <div key={k} style={{position: 'absolute', left: x - 4, top: VY + 4 + L + g * 260, width: 8, height: 12, borderRadius: '50% 50% 50% 50% / 60% 60% 40% 40%', background: '#E6F5FF', opacity: g < 0.6 ? 0.9 * (1 - g / 0.6) : 0}} />;
      })}
      {/* escarcha en las esquinas */}
      {[[VX, VY], [VX + VW, VY], [VX, VY + VH], [VX + VW, VY + VH]].map(([x, y], i) => (
        <div key={`e${i}`} style={{...GLIFO, left: x - 70, top: y - 70, width: 140, height: 140, lineHeight: '140px', fontSize: 120, color: 'rgba(230,246,255,0.92)', textShadow: `0 0 20px ${HIELO}`, transform: `rotate(${(i % 2 ? -1 : 1) * 30 * Math.sin(T(f))}deg) scale(${1 + 0.06 * Math.sin(T(f, 2) + i)})`}}>❅</div>
      ))}
    </>
  );
};

/** E: rayos de luz girando detrás, borde dorado punteado que avanza y estrellas */
const FondoRayos: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <div style={{position: 'absolute', left: CW / 2 - 1100, top: CH / 2 - 1100, width: 2200, height: 2200, borderRadius: '50%', background: 'repeating-conic-gradient(from 0deg, rgba(255,226,154,0.16) 0deg 9deg, rgba(255,226,154,0) 9deg 22.5deg)', transform: `rotate(${(f / CICLO) * 45}deg)`}} />
  );
};
const DecoEstrellas: React.FC = () => {
  const f = useCurrentFrame();
  const per = 2 * (VW + VH);
  return (
    <>
      <svg width={CW} height={CH} style={{position: 'absolute', inset: 0}}>
        <rect x={VX - 14} y={VY - 14} width={VW + 28} height={VH + 28} rx={R + 14} fill="none" stroke="#FFD45C" strokeWidth={8} strokeDasharray="26 18" strokeDashoffset={-(f / CICLO) * 44 * 6} strokeLinecap="round" style={{filter: `drop-shadow(0 0 8px ${ORO_WF})`}} />
        <rect x={VX - 2} y={VY - 2} width={VW + 4} height={VH + 4} rx={R + 2} fill="none" stroke="#fff" strokeWidth={6} />
      </svg>
      {Array.from({length: 16}).map((_, i) => {
        // estrellas repartidas por el contorno
        const d = (i / 16) * per;
        let x: number;
        let y: number;
        if (d < VW) [x, y] = [VX + d, VY - 14];
        else if (d < VW + VH) [x, y] = [VX + VW + 14, VY + d - VW];
        else if (d < 2 * VW + VH) [x, y] = [VX + VW - (d - VW - VH), VY + VH + 14];
        else [x, y] = [VX - 14, VY + VH - (d - 2 * VW - VH)];
        if (y > ABAJO && x > 200 && x < CW - 200) return null;
        const k = Math.max(0, Math.sin(T(f, 2) + i * 0.9)) ** 2;
        const s = 30 + (i % 3) * 12;
        return <div key={i} style={{...GLIFO, left: x - s / 2, top: y - s / 2, width: s, height: s, lineHeight: `${s}px`, fontSize: s, color: i % 2 ? '#FFE29A' : '#fff', opacity: 0.35 + 0.65 * k, transform: `scale(${0.7 + 0.6 * k}) rotate(${(f / CICLO) * 360 * (i % 2 ? 1 : -1)}deg)`, textShadow: `0 0 ${8 + 14 * k}px ${ORO_WF}`}}>★</div>;
      })}
    </>
  );
};

/** F: pinos nevados en las esquinas de abajo + copos colgando de hilos arriba */
const DecoBosque: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <svg width={CW} height={CH} style={{position: 'absolute', inset: 0}}>
        <ellipse cx={90} cy={CH + 40} rx={300} ry={150} fill="#F6FBFF" />
        <ellipse cx={CW - 90} cy={CH + 40} rx={300} ry={150} fill="#F6FBFF" />
        <Pino x={70} base={VY + VH + 30} h={330} tono="#1E5868" sombra="#143F4C" i={1} />
        <Pino x={175} base={VY + VH + 40} h={200} tono="#2C6E7A" sombra="#1E5868" i={2} />
        <Pino x={CW - 70} base={VY + VH + 30} h={360} tono="#1E5868" sombra="#143F4C" i={3} />
        <Pino x={CW - 175} base={VY + VH + 40} h={210} tono="#2C6E7A" sombra="#1E5868" i={4} />
      </svg>
      {[VX + 60, VX + 150, VX + VW - 60, VX + VW - 150].map((x, i) => {
        const l = [80, 140, 120, 70][i];
        return (
          <div key={i} style={{position: 'absolute', left: x, top: VY - 4, width: 0, height: 0, transformOrigin: '0 0', transform: `rotate(${8 * Math.sin(T(f, 2) + i * 1.4)}deg)`}}>
            <div style={{position: 'absolute', left: -1, top: 0, width: 2, height: l, background: 'rgba(255,255,255,0.8)'}} />
            <div style={{...GLIFO, left: -36, top: l - 8, width: 72, height: 72, lineHeight: '72px', fontSize: 66, color: i % 2 ? '#FFE29A' : '#fff', textShadow: `0 0 14px ${i % 2 ? ORO_WF : HIELO}`, transform: `rotate(${(f / CICLO) * 360 * (i % 2 ? 1 : -1)}deg)`}}>❄</div>
          </div>
        );
      })}
    </>
  );
};

/** G: borde de aurora que gira de color + copos grandes translúcidos */
const FondoAuroraBorde: React.FC = () => {
  const f = useCurrentFrame();
  const g = `conic-gradient(from ${(f / CICLO) * 360}deg at 50% 50%, ${HIELO}, ${MORADO_WF}, ${ROSA_WF}, ${ORO_WF}, #7CF0B0, ${HIELO})`;
  return (
    <>
      <div style={{position: 'absolute', left: VX - 18, top: VY - 18, width: VW + 36, height: VH + 36, borderRadius: R + 18, background: g, filter: 'blur(26px)', opacity: 0.9}} />
      <div style={{position: 'absolute', left: VX - 12, top: VY - 12, width: VW + 24, height: VH + 24, borderRadius: R + 12, background: g}} />
    </>
  );
};
const DecoAurora: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      {[[VX - 10, VY + 110, 170], [VX + VW + 10, VY + VH - 140, 200], [VX + VW - 30, VY + 40, 120], [VX + 40, VY + VH - 30, 130]].map(([x, y, s], i) => (
        <div key={i} style={{...GLIFO, left: x - s / 2, top: y - s / 2, width: s, height: s, lineHeight: `${s}px`, fontSize: s, color: 'rgba(255,255,255,0.85)', textShadow: `0 0 24px ${FOCOS[i]}`, transform: `rotate(${(f / CICLO) * 120 * (i % 2 ? 1 : -1)}deg) scale(${1 + 0.08 * Math.sin(T(f, 2) + i)})`}}>❆</div>
      ))}
    </>
  );
};

// ----------------------------------------------------------------- lámina
export type SlideWF = {src: string; foto?: boolean; desde?: number; zoom?: number; alto?: number; pos?: string; deco?: Deco; cabeza?: Cabeza};

const Medio: React.FC<SlideWF> = ({src, foto, desde = 0, zoom = 1, alto, pos = '50% 50%'}) => {
  const url = staticFile(`winterfest/${src}`);
  if (!foto) return <OffthreadVideo src={url} muted startFrom={Math.round(desde * 30)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos}} />;
  return (
    <>
      <Img src={url} style={{position: 'absolute', inset: -60, width: VW + 120, height: VH + 120, objectFit: 'cover', filter: 'blur(28px) brightness(0.75) saturate(1.2)'}} />
      <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <div style={{width: alto ? VW : VW * zoom, maxWidth: alto ? VW : VW * zoom, height: alto, overflow: 'hidden', boxShadow: '0 20px 50px rgba(0,0,0,0.45)'}}>
          <Img src={url} style={{width: '100%', height: alto ?? 'auto', display: 'block', objectFit: 'cover', objectPosition: pos}} />
        </div>
      </div>
    </>
  );
};

export const WFSlide: React.FC<SlideWF> = (p) => {
  const deco = p.deco ?? 'luces';
  const borde: Record<Deco, React.CSSProperties> = {
    luces: {boxShadow: '0 0 0 8px #fff, 0 0 40px 12px rgba(79,183,255,0.55)'},
    esferas: {boxShadow: '0 0 0 8px #fff, 0 0 0 16px rgba(255,95,162,0.6), 0 20px 50px rgba(0,0,0,0.45)'},
    caramelo: {boxShadow: '0 0 0 6px #fff'},
    escarcha: {boxShadow: '0 0 0 8px #E6F5FF, 0 0 50px 14px rgba(191,230,255,0.6)'},
    estrellas: {boxShadow: '0 20px 50px rgba(0,0,0,0.5)'},
    bosque: {boxShadow: '0 0 0 8px #fff, 0 0 40px 10px rgba(124,240,176,0.4)'},
    aurora: {boxShadow: '0 0 0 5px rgba(255,255,255,0.9)'},
  };
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <Aurora deco={deco} />
      {deco === 'estrellas' && <FondoRayos />}
      {deco === 'caramelo' && <FondoCaramelo />}
      {deco === 'aurora' && <FondoAuroraBorde />}
      <div style={ventana(borde[deco])}>
        <Medio {...p} />
      </div>
      {deco === 'luces' && <DecoLuces />}
      {deco === 'esferas' && <DecoEsferas />}
      {deco === 'caramelo' && <DecoCaramelo />}
      {deco === 'escarcha' && <DecoEscarcha />}
      {deco === 'estrellas' && <DecoEstrellas />}
      {deco === 'bosque' && <DecoBosque />}
      {deco === 'aurora' && <DecoAurora />}
      <Nieve n={deco === 'escarcha' ? 90 : 60} copos={deco === 'estrellas' ? 4 : 9} />
      <Cabecera tipo={p.cabeza ?? 'pastilla'} />
      <Logo />
    </AbsoluteFill>
  );
};

// Láminas en el orden del carrusel: 01 video, 02 foto, 03 video, 04 foto, 05 foto, 06 video, 07 video (paneo de todos)
export const CARRUSEL: (SlideWF & {seg: number})[] = [
  {src: 'final_v1.mp4', desde: 0.5, seg: 11.5, pos: '50% 62%', deco: 'luces', cabeza: 'pastilla'},
  {src: 'foto_santas.jpg', foto: true, alto: 720, pos: '50% 60%', seg: 8, deco: 'esferas', cabeza: 'cinta'},
  {src: 'IMG_5625.mp4', desde: 0, seg: 9.4, pos: '50% 55%', deco: 'caramelo', cabeza: 'titulo'},
  {src: 'foto_renos.jpg', foto: true, alto: 720, pos: '50% 100%', seg: 8, deco: 'escarcha', cabeza: 'pastilla'},
  {src: 'foto_elenco.jpg', foto: true, zoom: 1.1, seg: 8, deco: 'estrellas', cabeza: 'cinta'},
  {src: 'vo1_video.mp4', desde: 0.5, seg: 10, pos: '50% 45%', deco: 'bosque', cabeza: 'titulo'},
  {src: 'final_v2.mp4', desde: 0, seg: 5.9, pos: '50% 55%', deco: 'aurora', cabeza: 'pastilla'},
];
