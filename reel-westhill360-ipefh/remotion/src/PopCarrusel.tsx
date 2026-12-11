import React from 'react';
import {AbsoluteFill, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {F} from './theme';

// ---------------------------------------------------------------------------
// Carrusel Winter Pop Fest (90s – 2000s), Middle & High School — 4:5 (1080×1350), misma idea que el de Cárpatos:
// logo arriba, video/foto en una ventana, nombre del evento abajo y un marco animado distinto en cada lámina,
// pero con la estética Y2K del video (cromo, holográfico, destellos ✦, rejilla, glitch). Sin texto narrativo.
// Las fotos son cuadros sacados de los videos 4K. Todo es periódico en CICLO (8 s) para que las fotos hagan loop.
// ---------------------------------------------------------------------------
export const PW = 1080;
export const PH = 1350;
const CICLO = 240;
const T = (f: number, n = 1) => (2 * Math.PI * n * f) / CICLO;
const hh = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const NEGRO = '#08070F';
const AZUL = '#2B5BFF';
const ROSA = '#FF3EA5';
const CIAN = '#5FF2FF';
const HOLO = 'linear-gradient(100deg, #FF8AD8 0%, #B69CFF 25%, #7FE7FF 50%, #C9FFE5 70%, #FF8AD8 100%)';
const CROMO = 'linear-gradient(180deg, #FFFFFF 0%, #E4E8F0 38%, #7D8597 50%, #F4F6FA 62%, #B4BCCB 100%)';
export const VX = 48;
export const VY = 194;
export const VW = PW - 2 * VX;
export const VH = 998;
const ABAJO = VY + VH;
const R = 34;
const textoGrad = (bg: string, pos = '0% 50%'): React.CSSProperties => ({background: bg, backgroundSize: '200% 100%', backgroundPosition: pos, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent'});

export type DecoPop = 'holo' | 'estrellas' | 'glitch' | 'burbujas' | 'rayos' | 'confeti' | 'puntos' | 'rejilla';
export type CabezaPop = 'cromo' | 'pastilla' | 'sticker';

const TINTES: Record<DecoPop, string[]> = {
  holo: ['rgba(255,62,165,0.45)', 'rgba(43,91,255,0.5)', 'rgba(127,231,255,0.3)'],
  estrellas: ['rgba(182,156,255,0.5)', 'rgba(43,91,255,0.45)', 'rgba(255,138,216,0.3)'],
  glitch: ['rgba(255,62,165,0.5)', 'rgba(95,242,255,0.35)', 'rgba(43,91,255,0.35)'],
  burbujas: ['rgba(127,231,255,0.4)', 'rgba(182,156,255,0.45)', 'rgba(201,255,229,0.25)'],
  rayos: ['rgba(255,200,90,0.35)', 'rgba(255,62,165,0.45)', 'rgba(43,91,255,0.4)'],
  confeti: ['rgba(255,62,165,0.45)', 'rgba(182,156,255,0.4)', 'rgba(255,233,168,0.25)'],
  puntos: ['rgba(43,91,255,0.55)', 'rgba(255,62,165,0.4)', 'rgba(127,231,255,0.25)'],
  rejilla: ['rgba(182,156,255,0.45)', 'rgba(255,62,165,0.35)', 'rgba(95,242,255,0.35)'],
};

const Fondo: React.FC<{deco: DecoPop}> = ({deco}) => {
  const f = useCurrentFrame();
  const c = TINTES[deco];
  return (
    <AbsoluteFill style={{background: NEGRO, overflow: 'hidden'}}>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{position: 'absolute', left: [-250, 420, -100][i] + 90 * Math.sin(T(f) + i * 2), top: [-150, 450, 900][i] + 50 * Math.cos(T(f) + i), width: 950, height: 760, borderRadius: '50%', background: c[i], filter: 'blur(110px)'}} />
      ))}
    </AbsoluteFill>
  );
};

/** nieve fina y destellos ✦ (toque invernal) */
const Brillos: React.FC<{n?: number}> = ({n = 10}) => {
  const f = useCurrentFrame();
  return (
    <>
      {Array.from({length: 50}).map((_, i) => {
        const v = 1 + Math.floor(hh(i + 1) * 2); // vueltas por ciclo (entero = loop perfecto)
        const y = ((hh(i + 2) + (f / CICLO) * v) % 1) * (PH + 40) - 20;
        const x = hh(i + 3) * PW + 14 * Math.sin(T(f, 2) + i);
        const s = 3 + hh(i) * 5;
        return <div key={`n${i}`} style={{position: 'absolute', left: x, top: y, width: s, height: s, borderRadius: '50%', background: '#fff', opacity: 0.55, zIndex: 4}} />;
      })}
      {Array.from({length: n}).map((_, i) => {
        const k = Math.max(0, Math.sin(T(f, 3) + i * 2.3));
        const s = 24 + hh(i + 9) * 34;
        return (
          <div key={`d${i}`} style={{position: 'absolute', left: hh(i + 10) * (PW - 60), top: hh(i + 11) * (PH - 60), fontFamily: 'DejaVu Sans', fontSize: s, color: '#fff', opacity: k, zIndex: 4, transform: `scale(${0.4 + 0.7 * k}) rotate(${T(f, 1) * 57 + i * 20}deg)`, textShadow: '0 0 14px #B69CFF, 0 0 26px #7FE7FF'}}>
            ✦
          </div>
        );
      })}
    </>
  );
};

const Logo: React.FC = () => {
  const f = useCurrentFrame();
  const b = 0.55 + 0.3 * Math.sin(T(f, 2));
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 8, textAlign: 'center', zIndex: 6}}>
      <Img src={staticFile('institute/logo_institute_blanco.png')} style={{width: 370, display: 'inline-block', filter: `drop-shadow(0 3px 0 rgba(8,7,15,0.8)) drop-shadow(0 0 ${10 + 10 * b}px rgba(182,156,255,${b}))`, transform: `translateY(${2.5 * Math.sin(T(f, 2))}px)`}} />
    </div>
  );
};

// ----------------------------------------------------------------- nombre del evento (abajo)
const Cabecera: React.FC<{tipo: CabezaPop}> = ({tipo}) => {
  const f = useCurrentFrame();
  const brillo = `${100 - ((f / CICLO) * 200) % 200}% 50%`;
  const winter = (s: number) => <span style={{fontFamily: F.display, fontSize: s, letterSpacing: 3, ...textoGrad(CROMO), WebkitTextStroke: '3px #1C1A33', paintOrder: 'stroke', verticalAlign: 'middle'}}>WINTER</span>;
  const pop = (s: number, bg = HOLO) => <span style={{display: 'inline-block', padding: '0 12px', fontFamily: F.sans, fontWeight: 900, fontStyle: 'italic', fontSize: s, ...textoGrad(bg, brillo), WebkitTextStroke: '2px #1C1A33', paintOrder: 'stroke', verticalAlign: 'middle'}}>POP FEST</span>;
  if (tipo === 'cromo')
    return (
      <div style={{position: 'absolute', left: 0, right: 0, top: ABAJO + 24, textAlign: 'center', zIndex: 6, transform: `rotate(${-1.5 + 1.2 * Math.sin(T(f, 2))}deg)`}}>
        <div style={{lineHeight: 1, filter: 'drop-shadow(0 5px 0 rgba(43,91,255,0.85))'}}>
          {winter(84)}
          {pop(70)}
        </div>
        <div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 22, letterSpacing: 10, color: '#E4E8F0', marginTop: 6}}>90s · 2000s · MIDDLE & HIGH SCHOOL</div>
      </div>
    );
  if (tipo === 'pastilla')
    return (
      <div style={{position: 'absolute', left: 0, right: 0, top: ABAJO + 40, textAlign: 'center', zIndex: 6}}>
        <div style={{position: 'relative', overflow: 'hidden', display: 'inline-flex', alignItems: 'center', gap: 14, padding: '10px 38px 12px', borderRadius: 60, background: 'rgba(8,7,15,0.7)', border: '4px solid transparent', backgroundImage: `linear-gradient(rgba(8,7,15,0.85), rgba(8,7,15,0.85)), ${HOLO}`, backgroundOrigin: 'border-box', backgroundClip: 'padding-box, border-box', boxShadow: '0 0 26px rgba(182,156,255,0.55)', transform: `translateY(${3 * Math.sin(T(f, 3))}px)`}}>
          {winter(56)}
          {pop(48)}
          <span style={{fontFamily: F.sans, fontWeight: 800, fontSize: 26, letterSpacing: 3, color: CIAN, verticalAlign: 'middle'}}>90s·2000s</span>
        </div>
      </div>
    );
  // sticker inclinado con borde holo
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: ABAJO + 30, textAlign: 'center', zIndex: 6}}>
      <div style={{display: 'inline-block', padding: 6, borderRadius: 18, background: HOLO, backgroundSize: '300% 100%', backgroundPosition: `${(f / CICLO) * 300}% 50%`, transform: `rotate(${-3 + 1.5 * Math.sin(T(f, 2))}deg)`, boxShadow: '0 12px 26px rgba(0,0,0,0.45)'}}>
        <div style={{padding: '8px 30px 10px', borderRadius: 13, background: '#fff'}}>
          <span style={{fontFamily: F.display, fontSize: 60, letterSpacing: 3, color: NEGRO, verticalAlign: 'middle'}}>WINTER </span>
          <span style={{fontFamily: F.sans, fontWeight: 900, fontStyle: 'italic', fontSize: 52, color: ROSA, verticalAlign: 'middle'}}>POP FEST </span>
          <span style={{fontFamily: F.sans, fontWeight: 900, fontSize: 26, color: AZUL, letterSpacing: 2, verticalAlign: 'middle'}}>90s–2000s</span>
        </div>
      </div>
    </div>
  );
};

// ----------------------------------------------------------------- decoraciones (alrededor de la ventana)
const ventana = (extra: React.CSSProperties = {}): React.CSSProperties => ({position: 'absolute', left: VX, top: VY, width: VW, height: VH, borderRadius: R, overflow: 'hidden', background: NEGRO, ...extra});

/** borde holográfico grueso que recorre los colores */
const DecoHolo: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{position: 'absolute', left: VX - 12, top: VY - 12, width: VW + 24, height: VH + 24, borderRadius: R + 12, padding: 12, background: `conic-gradient(from ${(f / CICLO) * 360}deg, #FF8AD8, #B69CFF, #7FE7FF, #C9FFE5, #FFE9A8, #FF8AD8)`, WebkitMask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)', WebkitMaskComposite: 'xor', maskComposite: 'exclude', filter: 'drop-shadow(0 0 18px rgba(182,156,255,0.8))', zIndex: 3}} />
      {[[VX, VY], [VX + VW, VY], [VX, VY + VH], [VX + VW, VY + VH]].map(([x, y], i) => {
        const k = 0.6 + 0.4 * Math.sin(T(f, 2) + i * 1.6);
        return <div key={i} style={{position: 'absolute', left: x - 40, top: y - 40, width: 80, height: 80, lineHeight: '80px', textAlign: 'center', fontFamily: 'DejaVu Sans', fontSize: 74 * k, color: '#fff', textShadow: '0 0 16px #FF8AD8, 0 0 30px #7FE7FF', transform: `rotate(${T(f) * 57}deg)`, zIndex: 5}}>✦</div>;
      })}
    </>
  );
};

/** estrellas cromadas que orbitan por el contorno de la ventana */
const DecoEstrellas: React.FC = () => {
  const f = useCurrentFrame();
  const per = 2 * (VW + VH);
  const pos = (d: number): [number, number] => {
    d = ((d % per) + per) % per;
    if (d < VW) return [VX + d, VY];
    if (d < VW + VH) return [VX + VW, VY + d - VW];
    if (d < 2 * VW + VH) return [VX + VW - (d - VW - VH), VY + VH];
    return [VX, VY + VH - (d - 2 * VW - VH)];
  };
  return (
    <>
      {Array.from({length: 10}).map((_, i) => {
        const [x, y] = pos((i / 10) * per + (f / CICLO) * per);
        const s = i % 2 ? 46 : 64;
        return (
          <div key={i} style={{position: 'absolute', left: x - s / 2, top: y - s / 2, width: s, height: s, zIndex: 5, transform: `rotate(${T(f, 2) * 57 + i * 30}deg)`, filter: 'drop-shadow(0 0 10px rgba(182,156,255,0.9))'}}>
            <div style={{position: 'absolute', inset: 0, clipPath: 'polygon(50% 0, 62% 38%, 100% 50%, 62% 62%, 50% 100%, 38% 62%, 0 50%, 38% 38%)', background: i % 3 ? CROMO : HOLO}} />
          </div>
        );
      })}
    </>
  );
};

/** glitch: bordes rosa/cian desfasados que tiemblan + líneas de barrido */
const DecoGlitch: React.FC = () => {
  const f = useCurrentFrame();
  const sac = (k: number) => (Math.sin(T(f, 12) + k) > 0.85 ? 10 : 0) + 4 * Math.sin(T(f, 3) + k);
  return (
    <>
      <div style={{position: 'absolute', left: VX + sac(0), top: VY - 6, width: VW, height: VH, borderRadius: R, border: `6px solid ${ROSA}`, mixBlendMode: 'screen', zIndex: 3}} />
      <div style={{position: 'absolute', left: VX - sac(1.5), top: VY + 6, width: VW, height: VH, borderRadius: R, border: `6px solid ${CIAN}`, mixBlendMode: 'screen', zIndex: 3}} />
      <div style={{position: 'absolute', left: VX, top: VY, width: VW, height: VH, borderRadius: R, background: 'repeating-linear-gradient(180deg, rgba(255,255,255,0.05) 0 2px, rgba(0,0,0,0) 2px 6px)', zIndex: 3}} />
      <div style={{position: 'absolute', left: VX, width: VW, top: VY + ((f / CICLO) * 3 % 1) * VH, height: 60, background: 'linear-gradient(180deg, rgba(95,242,255,0), rgba(95,242,255,0.18), rgba(255,62,165,0))', zIndex: 3}} />
    </>
  );
};

/** burbujas iridiscentes que suben */
const DecoBurbujas: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{...ventana({boxShadow: '0 0 0 6px rgba(255,255,255,0.9), 0 0 40px 10px rgba(127,231,255,0.45)', background: 'transparent', overflow: 'visible'}), zIndex: 3}} />
      {Array.from({length: 18}).map((_, i) => {
        const lado = i % 2 ? VX + VW - 10 + hh(i) * 40 : VX - 30 + hh(i) * 40;
        const y = PH + 60 - ((hh(i + 4) + (f / CICLO) * (1 + (i % 2))) % 1) * (PH + 140);
        const s = 26 + hh(i + 6) * 54;
        return <div key={i} style={{position: 'absolute', left: lado - s / 2 + 20 * Math.sin(T(f, 2) + i), top: y, width: s, height: s, borderRadius: '50%', background: 'radial-gradient(circle at 30% 30%, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.1) 20%, rgba(182,156,255,0.25) 55%, rgba(127,231,255,0.55) 100%)', border: '2px solid rgba(255,255,255,0.6)', zIndex: 5}} />;
      })}
    </>
  );
};

/** rayos que giran detrás + borde cromado */
const FondoRayos: React.FC = () => {
  const f = useCurrentFrame();
  return <div style={{position: 'absolute', left: PW / 2 - 1100, top: PH / 2 - 1100, width: 2200, height: 2200, background: 'repeating-conic-gradient(from 0deg, rgba(255,233,168,0.14) 0deg 6deg, rgba(0,0,0,0) 6deg 15deg)', transform: `rotate(${(f / CICLO) * 15}deg)`}} />;
};
const DecoRayos: React.FC = () => (
  <div style={{position: 'absolute', left: VX - 10, top: VY - 10, width: VW + 20, height: VH + 20, borderRadius: R + 10, padding: 10, background: CROMO, WebkitMask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)', WebkitMaskComposite: 'xor', maskComposite: 'exclude', filter: 'drop-shadow(0 0 20px rgba(255,233,168,0.6))', zIndex: 3}} />
);

/** confeti holográfico/serpentinas que caen alrededor */
const DecoConfeti: React.FC = () => {
  const f = useCurrentFrame();
  const cols = ['#FF8AD8', '#B69CFF', '#7FE7FF', '#C9FFE5', '#FFE9A8', '#FFFFFF'];
  return (
    <>
      <div style={{...ventana({boxShadow: `0 0 0 7px #fff, 0 0 0 13px ${ROSA}, 0 20px 50px rgba(0,0,0,0.5)`, background: 'transparent', overflow: 'visible'}), zIndex: 3}} />
      {Array.from({length: 34}).map((_, i) => {
        const fuera = i % 2 ? hh(i) * VX * 1.6 : PW - hh(i) * VX * 1.6;
        const x = i % 5 === 0 ? VX + hh(i + 1) * VW : fuera;
        const y = ((hh(i + 2) + (f / CICLO) * (1 + (i % 3))) % 1) * (PH + 80) - 40;
        const larga = i % 4 === 0;
        return <div key={i} style={{position: 'absolute', left: x, top: y, width: larga ? 8 : 18, height: larga ? 46 : 26, borderRadius: 3, background: cols[i % cols.length], opacity: i % 5 === 0 ? 0.7 : 1, transform: `rotate(${T(f, 2 + (i % 3)) * 57 + i * 40}deg)`, zIndex: 5}} />;
      })}
    </>
  );
};

/** puntos pop-art (semitono) detrás + bordes azul/rosa desplazados */
const FondoPuntos: React.FC = () => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{backgroundImage: 'radial-gradient(circle, rgba(255,62,165,0.35) 3px, rgba(0,0,0,0) 4px)', backgroundSize: '26px 26px', backgroundPosition: `${(f / CICLO) * 26}px ${(f / CICLO) * 26}px`, WebkitMaskImage: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 35%, #000 75%)', maskImage: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 35%, #000 75%)'}} />;
};
const DecoPuntos: React.FC = () => {
  const f = useCurrentFrame();
  const d = 14 + 4 * Math.sin(T(f, 2));
  return (
    <>
      <div style={{position: 'absolute', left: VX + d, top: VY + d, width: VW, height: VH, borderRadius: R, background: ROSA, zIndex: 1}} />
      <div style={{position: 'absolute', left: VX - d, top: VY - d, width: VW, height: VH, borderRadius: R, border: `6px solid ${CIAN}`, zIndex: 3}} />
      <div style={{...ventana({boxShadow: '0 0 0 6px #fff', background: 'transparent', overflow: 'visible'}), zIndex: 3}} />
    </>
  );
};

/** rejilla Y2K en perspectiva abajo y arriba + borde neón */
const FondoRejilla: React.FC = () => {
  const f = useCurrentFrame();
  const g: React.CSSProperties = {position: 'absolute', left: -540, right: -540, height: 700, backgroundImage: 'linear-gradient(rgba(182,156,255,0.55) 2px, transparent 2px), linear-gradient(90deg, rgba(182,156,255,0.55) 2px, transparent 2px)', backgroundSize: '80px 80px'};
  return (
    <>
      <div style={{...g, top: 900, transform: 'perspective(500px) rotateX(62deg)', transformOrigin: '50% 0', backgroundPosition: `0 ${(f / CICLO) * 160}px`}} />
      <div style={{...g, top: -250, transform: 'perspective(500px) rotateX(-62deg)', transformOrigin: '50% 100%', backgroundPosition: `0 ${-(f / CICLO) * 160}px`}} />
    </>
  );
};
const DecoRejilla: React.FC = () => {
  const f = useCurrentFrame();
  const k = 0.7 + 0.3 * Math.sin(T(f, 4));
  return <div style={{...ventana({boxShadow: `0 0 0 5px ${CIAN}, 0 0 ${30 * k}px ${10 * k}px rgba(95,242,255,0.6), 0 0 0 11px rgba(255,62,165,0.8)`, background: 'transparent', overflow: 'visible'}), zIndex: 3}} />;
};

// ----------------------------------------------------------------- lámina
export type ClipPop = {src: string; desde: number; seg: number; pos?: string};
export type SlidePop = {src?: string; foto?: boolean; desde?: number; z?: number; fx?: number; fy?: number; pos?: string; clips?: ClipPop[]; deco: DecoPop; cabeza: CabezaPop};

// montaje dentro de la ventana: cada toma entra con un fundido suave + leve zoom (el marco no se mueve)
const XF = 12;
const durClips = (c: ClipPop[]) => c.reduce((a, k) => a + Math.round(k.seg * 30), 0) - XF * (c.length - 1);
const Toma: React.FC<{c: ClipPop; entra: boolean; dur: number}> = ({c, entra, dur}) => {
  const f = useCurrentFrame();
  const a = entra ? interpolate(f, [0, XF], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 1;
  const z = 1.0 + 0.045 * (1 - a) + 0.025 * (f / dur);
  return (
    <AbsoluteFill style={{opacity: a, transform: `scale(${z})`}}>
      <OffthreadVideo src={staticFile(`popfest/${c.src}`)} muted startFrom={Math.round(c.desde * 30)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: c.pos ?? '50% 50%'}} />
    </AbsoluteFill>
  );
};
const Montaje: React.FC<{clips: ClipPop[]}> = ({clips}) => {
  let t = 0;
  return (
    <>
      {clips.map((c, i) => {
        const d = Math.round(c.seg * 30);
        const from = t;
        t += d - XF;
        return (
          <Sequence key={i} from={from} durationInFrames={d}>
            <Toma c={c} entra={i > 0} dur={d} />
          </Sequence>
        );
      })}
    </>
  );
};

export const Medio: React.FC<SlidePop> = ({src = '', foto, desde = 0, z = 1, fx = 0.5, fy = 0.5, pos = '50% 50%', clips}) => {
  const f = useCurrentFrame();
  if (clips) return <Montaje clips={clips} />;
  const url = staticFile(`popfest/${src}`);
  if (!foto) return <OffthreadVideo src={url} muted startFrom={Math.round(desde * 30)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos}} />;
  // foto vertical 9:16: ancho = VW*z, centrada en el punto (fx, fy); respira suave en loop
  const w = VW * z;
  const h = (w * 16) / 9;
  const left = Math.min(0, Math.max(VW - w, VW / 2 - fx * w));
  const top = Math.min(0, Math.max(VH - h, VH / 2 - fy * h));
  return <Img src={url} style={{position: 'absolute', left, top, width: w, height: h, transformOrigin: `${fx * 100}% ${fy * 100}%`, transform: `scale(${1.02 + 0.02 * Math.sin(T(f))})`}} />;
};

export const PopSlide: React.FC<SlidePop> = (p) => {
  const {deco} = p;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <Fondo deco={deco} />
      {deco === 'rayos' && <FondoRayos />}
      {deco === 'puntos' && <FondoPuntos />}
      {deco === 'rejilla' && <FondoRejilla />}
      <div style={{...ventana(), zIndex: 2}}>
        <Medio {...p} />
      </div>
      {deco === 'holo' && <DecoHolo />}
      {deco === 'estrellas' && <DecoEstrellas />}
      {deco === 'glitch' && <DecoGlitch />}
      {deco === 'burbujas' && <DecoBurbujas />}
      {deco === 'rayos' && <DecoRayos />}
      {deco === 'confeti' && <DecoConfeti />}
      {deco === 'puntos' && <DecoPuntos />}
      {deco === 'rejilla' && <DecoRejilla />}
      <Brillos n={deco === 'holo' ? 6 : 9} />
      <Cabecera tipo={p.cabeza} />
      <Logo />
    </AbsoluteFill>
  );
};

// 01 video, 02 foto, 03 video, 04 foto, 05 video, 06 foto, 07 foto, 08 video
// Los videos son montajes de 4 tomas de distinta duración, agrupadas por tema.
const M = (clips: ClipPop[], deco: DecoPop, cabeza: CabezaPop) => ({clips, deco, cabeza, seg: durClips(clips) / 30});
export const CARRUSEL_POP: (SlidePop & {seg: number})[] = [
  // 01 · los bailes grupales
  M([
    {src: 'IMG_5955.mp4', desde: 0, seg: 5, pos: '50% 55%'},
    {src: 'IMG_5919.mp4', desde: 0, seg: 2.9, pos: '50% 62%'},
    {src: 'IMG_5926.mp4', desde: 0, seg: 4, pos: '50% 55%'},
    {src: 'IMG_5946.mp4', desde: 1, seg: 6, pos: '50% 60%'},
  ], 'holo', 'cromo'),
  {src: 'foto_solo.jpg', foto: true, z: 1, fx: 0.5, fy: 0.36, seg: 8, deco: 'estrellas', cabeza: 'pastilla'},
  // 03 · los pasos
  M([
    {src: 'IMG_5983.mp4', desde: 0, seg: 4.5, pos: '50% 60%'},
    {src: 'IMG_5927.mp4', desde: 0, seg: 3.5, pos: '50% 45%'},
    {src: 'IMG_5922.mp4', desde: 1, seg: 7, pos: '50% 66%'},
    {src: 'IMG_5920.mp4', desde: 0.5, seg: 4, pos: '50% 55%'},
  ], 'glitch', 'sticker'),
  {src: 'foto_guitarra.jpg', foto: true, z: 1, fx: 0.5, fy: 0.6, seg: 8, deco: 'burbujas', cabeza: 'cromo'},
  // 05 · las voces
  M([
    {src: 'IMG_5936.mp4', desde: 0.3, seg: 6, pos: '50% 50%'},
    {src: 'IMG_5933.mp4', desde: 0, seg: 4, pos: '50% 55%'},
    {src: 'IMG_5967.mp4', desde: 0, seg: 6, pos: '50% 55%'},
    {src: 'IMG_5957.mp4', desde: 0, seg: 4, pos: '50% 60%'},
  ], 'rayos', 'pastilla'),
  {src: 'foto_rojo.jpg', foto: true, z: 1.55, fx: 0.5, fy: 0.45, seg: 8, deco: 'confeti', cabeza: 'sticker'},
  {src: 'foto_grupo.jpg', foto: true, z: 1, fx: 0.5, fy: 0.5, seg: 8, deco: 'puntos', cabeza: 'cromo'},
  // 08 · el público y el cierre
  M([
    {src: 'IMG_5954.mp4', desde: 0, seg: 4, pos: '50% 60%'},
    {src: 'IMG_5986.mp4', desde: 3.5, seg: 6, pos: '50% 60%'},
    {src: 'IMG_5987.mp4', desde: 5, seg: 5, pos: '50% 60%'},
    {src: 'IMG_5992.mp4', desde: 0, seg: 5.6, pos: '50% 50%'},
  ], 'rejilla', 'pastilla'),
];
