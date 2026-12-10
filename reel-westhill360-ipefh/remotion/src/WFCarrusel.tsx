import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, staticFile, useCurrentFrame} from 'remotion';
import {AZUL_WF, HIELO, MORADO_WF, ORO_WF, ROSA_WF} from './WinterFestival';

// ---------------------------------------------------------------------------
// Carrusel 4:5 (1080x1350) del Carpatos Winter Festival 2026.
// Marco animado con la identidad del festival: aurora, foquitos de colores que corren por el borde,
// nieve cayendo, copos dorados girando en las esquinas, nieve acumulada arriba, cabecera y logo.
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
const VY = 150;
const VW = CW - 2 * VX;
const VH = 1072;
const R = 36;
const FOCOS = [HIELO, MORADO_WF, ROSA_WF, ORO_WF, '#7CF0B0'];

const Aurora: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: 'linear-gradient(160deg, #0B1F5C 0%, #1E3FA8 45%, #4B2FA8 100%)', overflow: 'hidden'}}>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{position: 'absolute', left: -300 + i * 180, top: -120 + i * 520, width: 1600, height: 420, borderRadius: '50%', background: ['rgba(142,92,247,0.45)', 'rgba(79,183,255,0.4)', 'rgba(255,95,162,0.3)'][i], filter: 'blur(80px)', transform: `rotate(${-14 + i * 12 + 6 * Math.sin(T(f) + i)}deg) translateX(${90 * Math.sin(T(f) + i * 2)}px)`}} />
      ))}
    </AbsoluteFill>
  );
};

/** foquitos navideños por todo el borde de la ventana, con persecución de luz */
const Foquitos: React.FC = () => {
  const f = useCurrentFrame();
  const pts: [number, number][] = [];
  const paso = 62;
  const lados: [number, number, number, number][] = [
    [VX + R, VY, VX + VW - R, VY],
    [VX + VW, VY + R, VX + VW, VY + VH - R],
    [VX + VW - R, VY + VH, VX + R, VY + VH],
    [VX, VY + VH - R, VX, VY + R],
  ];
  lados.forEach(([x1, y1, x2, y2]) => {
    const L = Math.hypot(x2 - x1, y2 - y1);
    const n = Math.round(L / paso);
    for (let k = 0; k < n; k++) pts.push([x1 + ((x2 - x1) * k) / n, y1 + ((y2 - y1) * k) / n]);
  });
  return (
    <>
      {pts.map(([x, y], i) => {
        const c = FOCOS[i % FOCOS.length];
        // la luz "corre" alrededor del marco: 3 vueltas por ciclo
        const b = 0.3 + 0.7 * Math.max(0, Math.sin(T(f, 6) - (i / pts.length) * 2 * Math.PI * 4));
        return (
          <div key={i} style={{position: 'absolute', left: x - 10, top: y - 13, width: 20, height: 26, borderRadius: '50% 50% 45% 45%', background: c, opacity: 0.45 + 0.55 * b, boxShadow: `0 0 ${8 + 26 * b}px ${4 + 10 * b}px ${c}`, border: '2px solid rgba(255,255,255,0.7)'}} />
        );
      })}
    </>
  );
};

/** nieve acumulada sobre el borde superior de la ventana */
const NieveArriba: React.FC = () => (
  <svg width={CW} height={CH} style={{position: 'absolute', inset: 0}}>
    {Array.from({length: 15}).map((_, i) => {
      const x = VX + 20 + (i * (VW - 40)) / 14;
      const r = 26 + hh(i + 40) * 22;
      return <ellipse key={i} cx={x} cy={VY - 2} rx={r * 1.5} ry={r * 0.62} fill="#F6FBFF" />;
    })}
    <rect x={VX + 4} y={VY - 4} width={VW - 8} height={10} fill="#F6FBFF" />
  </svg>
);

/** nieve que cae (en loop exacto) */
const Nieve: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      {Array.from({length: 70}).map((_, i) => {
        const k = 1 + Math.floor(hh(i + 1) * 2);
        const y = ((hh(i + 2) * (CH + 60) + (f * k * (CH + 60)) / CICLO) % (CH + 60)) - 30;
        const x = hh(i + 3) * CW + 22 * Math.sin(T(f, 2) + i);
        const s = 4 + hh(i + 4) * 9;
        return <div key={i} style={{position: 'absolute', left: x, top: y, width: s, height: s, borderRadius: '50%', background: '#fff', opacity: 0.4 + 0.45 * hh(i + 5), boxShadow: '0 0 6px rgba(255,255,255,0.8)'}} />;
      })}
      {Array.from({length: 10}).map((_, i) => {
        const y = ((hh(i + 22) * (CH + 140) + (f * (CH + 140)) / CICLO) % (CH + 140)) - 70;
        const x = hh(i + 23) * CW + 40 * Math.sin(T(f) + i * 2);
        return <div key={`c${i}`} style={{position: 'absolute', left: x, top: y, fontFamily: 'DejaVu Sans', fontSize: 34 + hh(i + 24) * 26, color: ['#FFFFFF', '#BFE6FF', '#FFE29A'][i % 3], opacity: 0.75, transform: `rotate(${360 * (f / CICLO) * (i % 2 ? 1 : -1)}deg)`, textShadow: '0 0 10px rgba(255,255,255,0.6)'}}>❄</div>;
      })}
    </>
  );
};

const Esquinas: React.FC = () => {
  const f = useCurrentFrame();
  const pos: [number, number][] = [[VX, VY], [VX + VW, VY], [VX, VY + VH], [VX + VW, VY + VH]];
  return (
    <>
      {pos.map(([x, y], i) => {
        const s = 1 + 0.12 * Math.sin(T(f, 2) + i);
        return (
          <div key={i} style={{position: 'absolute', left: x - 50, top: y - 50, width: 100, height: 100, lineHeight: '100px', textAlign: 'center', fontFamily: 'DejaVu Sans', fontSize: 84, color: '#FFD45C', WebkitTextStroke: '4px #fff', paintOrder: 'stroke', textShadow: `0 0 18px ${ORO_WF}, 0 4px 0 rgba(11,31,92,0.6)`, transform: `rotate(${(i % 2 ? 1 : -1) * 360 * (f / CICLO)}deg) scale(${s})`}}>❄</div>
        );
      })}
    </>
  );
};

/** destellos ✦ que aparecen sobre el marco */
const Brillos: React.FC = () => {
  const f = useCurrentFrame();
  const P: [number, number][] = [[140, 95], [930, 110], [24, 520], [1056, 760], [230, 1300], [860, 1290], [1050, 300], [26, 1010]];
  return (
    <>
      {P.map(([x, y], i) => {
        const k = Math.max(0, Math.sin(T(f, 3) + i * 1.9)) ** 3;
        return <div key={i} style={{position: 'absolute', left: x - 30, top: y - 30, width: 60, height: 60, lineHeight: '60px', textAlign: 'center', fontFamily: 'DejaVu Sans', fontSize: 48, color: '#FFF6C9', opacity: k, transform: `scale(${0.4 + 0.8 * k}) rotate(${45 * k}deg)`, textShadow: '0 0 14px #FFE29A'}}>✦</div>;
      })}
    </>
  );
};

const Cabecera: React.FC = () => {
  const f = useCurrentFrame();
  const brillo = ((f % 120) / 120) * 1.6 - 0.3;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 26, textAlign: 'center', zIndex: 5}}>
      <div style={{position: 'relative', overflow: 'hidden', display: 'inline-block', padding: '12px 40px 14px', borderRadius: 40, background: `linear-gradient(135deg, ${AZUL_WF}, ${MORADO_WF})`, border: '5px solid #fff', boxShadow: '0 7px 0 rgba(11,31,92,0.85), 0 14px 26px rgba(0,0,0,0.35)', transform: `rotate(${-1.5 + 1.2 * Math.sin(T(f, 2))}deg) translateY(${3 * Math.sin(T(f, 3))}px)`}}>
        <span style={{fontFamily: 'Figtree', fontWeight: 900, fontSize: 24, letterSpacing: 6, color: '#BFE6FF', verticalAlign: 'middle'}}>❄ CARPATOS ❄ </span>
        <span style={{fontFamily: 'Figtree', fontWeight: 900, fontSize: 46, color: '#fff', verticalAlign: 'middle'}}> WINTER FESTIVAL </span>
        <span style={{fontFamily: 'Figtree', fontWeight: 900, fontSize: 30, color: '#FFE29A', letterSpacing: 4, verticalAlign: 'middle'}}>2026</span>
        <div style={{position: 'absolute', top: -20, bottom: -20, width: 80, left: `${brillo * 100}%`, background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.55), transparent)', transform: 'skewX(-20deg)'}} />
      </div>
    </div>
  );
};

const Logo: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: VY + VH - 34, textAlign: 'center', zIndex: 5}}>
      <div style={{display: 'inline-block', padding: '12px 26px', borderRadius: 26, background: 'rgba(255,255,255,0.97)', boxShadow: `0 7px 0 ${HIELO}, 0 16px 28px rgba(0,0,0,0.35)`, transform: `translateY(${3 * Math.sin(T(f, 2))}px)`}}>
        <Img src={staticFile('institute/35_Logotipo_Westhill_Institute.png')} style={{width: 300, display: 'block'}} />
      </div>
    </div>
  );
};

export type SlideWF = {src: string; foto?: boolean; desde?: number; zoom?: number; pos?: string};

const Medio: React.FC<SlideWF> = ({src, foto, desde = 0, zoom = 1, pos = '50% 50%'}) => {
  const url = staticFile(`winterfest/${src}`);
  if (!foto) return <OffthreadVideo src={url} muted startFrom={Math.round(desde * 30)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos}} />;
  return (
    <>
      <Img src={url} style={{position: 'absolute', inset: -60, width: VW + 120, height: VH + 120, objectFit: 'cover', filter: 'blur(28px) brightness(0.75) saturate(1.2)'}} />
      <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <div style={{width: VW * zoom, maxWidth: VW * zoom, overflow: 'hidden', boxShadow: '0 20px 50px rgba(0,0,0,0.45)'}}>
          <Img src={url} style={{width: '100%', display: 'block', objectPosition: pos}} />
        </div>
      </div>
    </>
  );
};

export const WFSlide: React.FC<SlideWF> = (p) => (
  <AbsoluteFill style={{overflow: 'hidden'}}>
    <Aurora />
    <div style={{position: 'absolute', left: VX, top: VY, width: VW, height: VH, borderRadius: R, overflow: 'hidden', background: '#0B1F5C', boxShadow: '0 0 0 8px #fff, 0 0 40px 12px rgba(79,183,255,0.55)'}}>
      <Medio {...p} />
    </div>
    <NieveArriba />
    <Foquitos />
    <Esquinas />
    <Nieve />
    <Brillos />
    <Cabecera />
    <Logo />
  </AbsoluteFill>
);

// Videos del carrusel (segundos de inicio y duración)
export const CAR_VIDEOS: (SlideWF & {seg: number})[] = [
  {src: 'final_v1.mp4', desde: 0.5, seg: 11.5, pos: '50% 62%'},
  {src: 'IMG_5625.mp4', desde: 0, seg: 9.4, pos: '50% 55%'},
  {src: 'vo1_video.mp4', desde: 0.5, seg: 10, pos: '50% 45%'},
];
// Fotos (provisionales hasta que lleguen las definitivas)
export const CAR_FOTOS: SlideWF[] = [
  {src: 'final_foto.jpg', foto: true, zoom: 1.2},
  {src: 'foto_r1.jpg', foto: true, zoom: 1.3},
  {src: 'foto_r2.jpg', foto: true, zoom: 1.2},
  {src: 'foto_r3.jpg', foto: true, zoom: 1.25},
];
