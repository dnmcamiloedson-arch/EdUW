import React from 'react';
import {AbsoluteFill, Audio, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {Sfx} from './shots';
import {ease, tw} from './theme';

// ---------------------------------------------------------------------------
// Historia (9:16, ~11 s): nueva foto de perfil navideña de Westhill Institute (WI) en Instagram. Sin texto.
// Música: audio de la grabación que mandó el usuario (public/winavidad/musica.wav).
// Misma idea que la de Universidad (UWFotoPerfil) pero con movimientos distintos y más juguetones:
//  la W cae del cielo y se tambalea como gelatina, la I entra girando como trompo y le da un empujoncito,
//  brotan las astas, un zarpazo del caracal rasga el fondo (con sacudida), el gorro sale volando y aterriza en la I,
//  la nieve se espolvorea de izquierda a derecha, saltito de festejo, brillo dorado y cierre en círculo.
// Capas del zip "WI_Navidad_Rojo_PNG" en public/winavidad (lienzo 1254). El fondo rojo del zip traía fantasmas de
// las letras: aquí se replica con un degradado del mismo rojo. A los arañazos se les quitó lo que quedaba debajo de las letras.
// Efectos: python3 sfx/generar_sfx_rebote.py remotion/public/sfx (cx_*) + ref_*.
// ---------------------------------------------------------------------------
export const WI_PERFIL_FRAMES = 324;
const W = 1080;
const H = 1920;
const CV = 1254;
const CX = W / 2;
const CY = 960;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ORO = '#F2C94C';
const pc = (v: number) => `${(v / CV) * 100}%`;
const hh = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const rebote = (t: number) => (t <= 0 ? 0 : 1 - Math.exp(-t / 5) * Math.cos(t / 3.2));
const capa = (n: string) => staticFile(`winavidad/${n}.png`);
const gel = (l: number, a = 0.32, k = 5) => (l > 0 ? a * Math.exp(-l / k) * Math.cos(l / 2.2) : 0); // aplastado tipo gelatina

// tiempos
const T_W = 10; // la W cae
const D_W = 14;
const T_I = 30; // la I entra girando
const D_I = 18;
const T_EMPUJE = T_I + D_I; // la I llega y empuja a la W
const T_ASTA_I = 60;
const T_ASTA_D = 67;
const T_GARRA = 82; // zarpazo
const T_GORRO = 100; // aparece con un "puf" mágico arriba de la I
const D_GORRO = 32; // cae meciéndose como hoja hasta la I
const T_NIEVE = 146;
const T_SALTO = 168; // saltito de festejo
const T_BRILLO = 192;
const T_CIRC = 222;
const T_LISTO = 264;
const S0 = 1000;
const S1 = 860;

// anclas en el lienzo
const W_BASE: [number, number] = [491, 893];
const I_BASE: [number, number] = [940, 893];
const I_CENTRO: [number, number] = [940, 676];
const GORRO_APOYO: [number, number] = [930, 475];

const Capa: React.FC<{n: string; style?: React.CSSProperties}> = ({n, style}) => <Img src={capa(n)} style={{position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', ...style}} />;
const Grupo: React.FC<{style?: React.CSSProperties; children: React.ReactNode}> = ({style, children}) => <div style={{position: 'absolute', inset: 0, ...style}}>{children}</div>;

const Brillo: React.FC<{n: string; p: number}> = ({n, p}) => {
  if (p <= 0 || p >= 1) return null;
  const x = -25 + p * 150;
  const banda = `linear-gradient(115deg, rgba(0,0,0,0) ${x - 14}%, #000 ${x}%, rgba(0,0,0,0) ${x + 14}%)`;
  return <Capa n={n} style={{filter: 'brightness(0.72) sepia(1) saturate(5) hue-rotate(-8deg) drop-shadow(0 0 10px rgba(242,201,76,0.8))', WebkitMaskImage: banda, maskImage: banda}} />;
};

const Destello: React.FC<{x: number; y: number; t: number; size?: number; color?: string}> = ({x, y, t, size = 40, color = '#fff'}) => {
  const k = Math.max(0, Math.sin(t / 5));
  return <div style={{position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, lineHeight: `${size}px`, textAlign: 'center', fontFamily: 'DejaVu Sans', fontSize: size, color, opacity: k, transform: `scale(${0.4 + 0.8 * k}) rotate(${t * 4}deg)`, textShadow: `0 0 14px ${color}`}}>✦</div>;
};

/** saltito de festejo (altura en unidades del lienzo) */
const saltito = (f: number, t0: number, alto = 80, dur = 12) => {
  const l = f - t0;
  if (l < -3) return {y: 0, sq: 0};
  if (l < 0) return {y: 0, sq: 0.12 * ((l + 3) / 3)};
  if (l < dur) return {y: -alto * 4 * (l / dur) * (1 - l / dur), sq: -0.1 * Math.sin(Math.PI * (l / dur))};
  return {y: 0, sq: gel(l - dur, 0.2, 4.5)};
};

const Logo: React.FC<{f: number}> = ({f}) => {
  // ---- W: cae del cielo, aplasta y se tambalea; luego recibe el empujón de la I
  const lw = f - T_W;
  let wy = 0;
  let wsx = 1;
  let wsy = 1;
  if (lw < D_W) {
    const p = Math.max(0, lw / D_W);
    wy = -950 * (1 - p * p);
    wsy = 1 + 0.28 * p;
    wsx = 1 - 0.12 * p;
  } else {
    const sq = gel(lw - D_W, 0.36, 5);
    wsy = 1 - sq;
    wsx = 1 + 0.8 * sq;
  }
  const lb = f - T_EMPUJE;
  const tambalea = (lw > D_W ? 6 * Math.exp(-(lw - D_W) / 12) * Math.sin((lw - D_W) / 3) : 0) + (lb > 0 ? -6 * Math.exp(-lb / 9) * Math.sin(lb / 2.6) : 0);
  const sw = saltito(f, T_SALTO);
  // ---- I: entra girando como trompo con un brinco, aterriza y empuja
  const li = f - T_I;
  let ix = 0;
  let iy = 0;
  let irot = 0;
  let isx = 1;
  let isy = 1;
  if (li < D_I) {
    const p = Math.max(0, li / D_I);
    const e = ease.out(p);
    ix = 760 * (1 - e);
    iy = -300 * 4 * p * (1 - p);
    irot = -720 * (1 - e);
  } else {
    const sq = gel(li - D_I, 0.3, 4.5);
    isy = 1 - sq;
    isx = 1 + 0.8 * sq;
  }
  const si = saltito(f, T_SALTO + 6);
  // ---- astas: brotan como resorte y se sacuden
  const asta = (t0: number) => {
    const q = Math.max(0, rebote(f - t0));
    const sacude = f > t0 ? 12 * Math.exp(-(f - t0) / 10) * Math.sin((f - t0) / 2.2) : 0;
    return {q, sacude};
  };
  const ai = asta(T_ASTA_I);
  const ad = asta(T_ASTA_D);
  // ---- gorro: aparece con un "puf" de magia arriba, cae meciéndose como hoja (con estela de destellos),
  //      aterriza en la I (que se aplasta), suelta un soplo de nieve y la punta se columpia
  const lg = f - T_GORRO;
  const ALTO_G = -430;
  const pos = (t: number) => {
    // posición del gorro t cuadros después de aparecer (sólo durante la caída)
    const p = Math.min(1, Math.max(0, (t - 6) / (D_GORRO - 6)));
    const caida = p < 0 ? 0 : p * p * (3 - 2 * p) * 0.4 + p * p * 0.6;
    const vaiven = Math.sin(p * Math.PI * 2.5) * (1 - p);
    return {x: 120 * vaiven, y: ALTO_G * (1 - caida), rot: 28 * Math.cos(p * Math.PI * 2.5) * (1 - p) * (p > 0 ? 1 : 0.4)};
  };
  let gx = 0;
  let gy = 0;
  let grot = 0;
  let gsx = 1;
  let gsy = 1;
  let gsc = 1;
  let hatSq = 0;
  if (lg < D_GORRO) {
    const g = pos(lg);
    gx = g.x;
    gy = g.y;
    grot = g.rot;
    gsc = lg < 6 ? Math.max(0, rebote(lg * 1.6)) : 1 + 0.04 * Math.sin(lg / 2);
  } else {
    const l = lg - D_GORRO;
    const sq = gel(l, 0.34, 4.5);
    gsy = 1 - sq;
    gsx = 1 + 0.7 * sq;
    grot = 16 * Math.exp(-l / 16) * Math.sin(l / 3.2);
    hatSq = gel(l, 0.16, 4);
  }
  // ---- brillos
  const b1 = tw(f, [T_BRILLO - 8, T_BRILLO + 36], [0, 1], ease.inOut);
  const b2 = tw(f, [T_LISTO + 24, T_LISTO + 66], [0, 1], ease.inOut);
  return (
    <>
      {/* W (con sus astas) */}
      {f >= T_W && (
        <Grupo style={{transformOrigin: `${pc(W_BASE[0])} ${pc(W_BASE[1])}`, transform: `translateY(${pc(wy + sw.y)}) rotate(${tambalea}deg) scale(${wsx * (1 + sw.sq * 0.8)}, ${wsy * (1 - sw.sq)})`}}>
          {f >= T_ASTA_I && <Capa n="asta_izq" style={{transformOrigin: `${pc(273)} ${pc(462)}`, transform: `scale(${ai.q}) rotate(${ai.sacude - (1 - ai.q) * 25}deg)`}} />}
          {f >= T_ASTA_D && <Capa n="asta_der" style={{transformOrigin: `${pc(713)} ${pc(462)}`, transform: `scale(${ad.q}) rotate(${-ad.sacude + (1 - ad.q) * 25}deg)`}} />}
          <Capa n="w_contorno" />
          <Capa n="w_relleno" />
          <Brillo n="w_relleno" p={b1} />
          <Brillo n="w_relleno" p={b2} />
          <Brillo n="asta_izq" p={b1} />
          <Brillo n="asta_der" p={b1} />
        </Grupo>
      )}
      {/* I (con su gorro) */}
      {f >= T_I && (
        <Grupo style={{transformOrigin: `${pc(I_BASE[0])} ${pc(I_BASE[1])}`, transform: `translate(${pc(ix)}, ${pc(iy + si.y)}) scale(${isx * (1 + si.sq * 0.8) * (1 + 0.7 * hatSq)}, ${isy * (1 - si.sq) * (1 - hatSq)})`}}>
          <Grupo style={{transformOrigin: `${pc(I_CENTRO[0])} ${pc(I_CENTRO[1])}`, transform: `rotate(${irot}deg)`}}>
            <Capa n="i_contorno" />
            <Capa n="i_relleno" />
            <Brillo n="i_relleno" p={b1} />
            <Brillo n="i_relleno" p={b2} />
          </Grupo>
          {/* estela de destellos mientras cae */}
          {lg > 6 && lg < D_GORRO + 4 &&
            [4, 8, 12, 16].map((k, i) => {
              const t = lg - k;
              if (t < 6) return null;
              const g = pos(t);
              const a = (1 - i / 4) * (lg < D_GORRO ? 1 : 1 - (lg - D_GORRO) / 4);
              return <div key={k} style={{position: 'absolute', left: pc(GORRO_APOYO[0] + 40 + g.x - 22), top: pc(GORRO_APOYO[1] - 70 + g.y - 22), width: pc(44), height: pc(44), lineHeight: 1, fontSize: `${(44 / CV) * S0 * (1 - i * 0.15)}px`, textAlign: 'center', fontFamily: 'DejaVu Sans', color: i % 2 ? ORO : '#fff', opacity: a, textShadow: `0 0 10px ${ORO}`, transform: `rotate(${t * 12}deg)`}}>✦</div>;
            })}
          {f >= T_GORRO && <Capa n="gorro" style={{transformOrigin: `${pc(GORRO_APOYO[0])} ${pc(GORRO_APOYO[1])}`, transform: `translate(${pc(gx)}, ${pc(gy)}) rotate(${grot}deg) scale(${gsx * gsc}, ${gsy * gsc})`}} />}
          {/* "puf" de magia donde aparece */}
          {lg >= 0 && lg < 16 &&
            Array.from({length: 8}).map((_, i) => {
              const ang = (i / 8) * Math.PI * 2;
              const d = 30 + lg * 9;
              const r = 40 + lg * 4;
              return <div key={`p${i}`} style={{position: 'absolute', left: pc(GORRO_APOYO[0] + 20 + Math.cos(ang) * d - r), top: pc(GORRO_APOYO[1] - 120 + ALTO_G + Math.sin(ang) * d * 0.7 - r), width: pc(2 * r), height: pc(2 * r), borderRadius: '50%', background: i % 3 ? '#fff' : '#FFE9A8', filter: 'blur(6px)', opacity: 0.85 * (1 - lg / 16)}} />;
            })}
          {/* soplo de nieve al aterrizar */}
          {lg >= D_GORRO && lg < D_GORRO + 22 &&
            Array.from({length: 14}).map((_, i) => {
              const l = lg - D_GORRO;
              const ang = Math.PI + (i / 13) * Math.PI;
              const v = 9 + hh(i + 70) * 8;
              const x = GORRO_APOYO[0] + Math.cos(ang) * v * l;
              const y = GORRO_APOYO[1] + 10 + Math.sin(ang) * v * l * 0.8 + 0.35 * l * l;
              const r = 8 + hh(i + 71) * 10;
              return <div key={`n${i}`} style={{position: 'absolute', left: pc(x - r), top: pc(y - r), width: pc(2 * r), height: pc(2 * r), borderRadius: '50%', background: '#fff', boxShadow: '0 0 8px #fff', opacity: 1 - l / 22}} />;
            })}
        </Grupo>
      )}
    </>
  );
};

/** nieve que se espolvorea de izquierda a derecha sobre la línea */
const Nieve: React.FC<{f: number}> = ({f}) => {
  const p = tw(f, [T_NIEVE, T_NIEVE + 22], [0, 1], ease.inOut);
  if (f < T_NIEVE) return null;
  const xFin = 136 + 982 * p;
  return (
    <>
      <Capa n="nieve" style={{clipPath: `inset(0 ${pc(CV - xFin)} 0 0)`}} />
      {/* polvito que cae justo donde va apareciendo */}
      {Array.from({length: 26}).map((_, i) => {
        const t0 = T_NIEVE + (i / 26) * 22;
        const l = f - t0;
        if (l < 0 || l > 16) return null;
        const x = 136 + (982 * i) / 26 + (hh(i) - 0.5) * 40;
        const y = 760 + (l / 16) * 150;
        return <div key={i} style={{position: 'absolute', left: pc(x), top: pc(y), width: pc(10 + hh(i + 3) * 10), height: pc(10 + hh(i + 3) * 10), borderRadius: '50%', background: '#fff', opacity: 1 - l / 16, boxShadow: '0 0 8px #fff'}} />;
      })}
    </>
  );
};

/** zarpazo: los 3 arañazos se rasgan en diagonal */
const Garra: React.FC<{f: number}> = ({f}) => {
  if (f < T_GARRA) return null;
  const p = tw(f, [T_GARRA, T_GARRA + 10], [0, 1], ease.out);
  const corte = -8 + p * 116;
  const m = `linear-gradient(143deg, #000 0%, #000 ${corte}%, rgba(0,0,0,0) ${corte + 6}%)`;
  const l = f - T_GARRA;
  return (
    <>
      <Capa n="garra" style={{WebkitMaskImage: m, maskImage: m}} />
      {/* destello rojo-blanco al rasgar */}
      {l < 14 && <Capa n="garra" style={{filter: 'brightness(3) saturate(0.3) blur(4px)', opacity: interpolate(l, [0, 3, 14], [0, 0.7, 0], clamp), WebkitMaskImage: m, maskImage: m}} />}
    </>
  );
};

const Copos: React.FC<{f: number; a?: number}> = ({f, a = 1}) => (
  <>
    {Array.from({length: 70}).map((_, i) => {
      const sz = 6 + hh(i) * 16;
      const vel = 1.2 + hh(i + 1) * 2.2;
      const y = ((hh(i + 2) * (H + 100) + f * vel) % (H + 100)) - 50;
      const x = hh(i + 3) * W + Math.sin(f / (25 + hh(i + 4) * 20) + i) * 30;
      return <div key={i} style={{position: 'absolute', left: x, top: y, width: sz, height: sz, borderRadius: '50%', background: '#fff', opacity: (0.35 + hh(i + 5) * 0.5) * a, filter: sz > 16 ? 'blur(2px)' : 'blur(0.6px)'}} />;
    })}
  </>
);

export const WIFotoPerfil: React.FC = () => {
  const f = useCurrentFrame();
  const entra = tw(f, [0, 14], [0, 1], ease.out);
  const c = tw(f, [T_CIRC, T_LISTO], [0, 1], ease.inOut);
  const S = S0 + (S1 - S0) * c;
  const R = interpolate(c, [0, 1], [1150, S1 / 2]);
  const respira = f > T_LISTO ? 1 + 0.012 * Math.sin((f - T_LISTO) / 14) : 1;
  const anillo = tw(f, [T_CIRC + 24, T_LISTO + 4], [0, 1], ease.inOut);
  const oro = tw(f, [T_CIRC + 34, T_LISTO + 14], [0, 1], ease.inOut);
  const circ = (r: number) => 2 * Math.PI * r;
  // sacudida de cámara con el zarpazo y cuando cae la W
  const lg = f - T_GARRA;
  const lw = f - (T_W + D_W);
  const sac = (lg > 0 ? 14 * Math.exp(-lg / 6) : 0) + (lw > 0 ? 8 * Math.exp(-lw / 5) : 0);
  const shx = sac * Math.sin(f * 1.9);
  const shy = sac * Math.cos(f * 2.3);
  return (
    <AbsoluteFill style={{background: '#2A0006'}}>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, #7A0A18 0%, #4A0510 55%, #2A0006 100%)'}} />
      {Array.from({length: 14}).map((_, i) => {
        const x = hh(i + 50) * W;
        const y = (hh(i + 51) * H - f * (0.4 + hh(i + 52) * 0.5) + H) % H;
        const s = 60 + hh(i + 53) * 140;
        return <div key={i} style={{position: 'absolute', left: x - s / 2, top: y - s / 2, width: s, height: s, borderRadius: '50%', background: i % 3 ? 'rgba(242,201,76,0.16)' : 'rgba(255,255,255,0.12)', filter: 'blur(10px)', opacity: c}} />;
      })}
      {c > 0 && <div style={{position: 'absolute', left: CX - R * respira, top: CY - R * respira, width: 2 * R * respira, height: 2 * R * respira, borderRadius: '50%', boxShadow: `0 30px 80px rgba(0,0,0,${0.5 * c})`}} />}
      {/* la "foto": fondo rojo + arañazos + logo, recortada en círculo al final */}
      <AbsoluteFill style={{clipPath: `circle(${R * respira}px at ${CX}px ${CY}px)`, opacity: entra}}>
        {/* el rojo del zip replicado (centro #6F010E, aro #75010F, esquinas #47010A) */}
        <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 50%, #6F010E 0%, #75010F 42%, #74010F 57%, #69010E 71%, #58010B 85%, #47010A 100%)'}} />
        <div style={{position: 'absolute', left: CX - 700, top: CY - 700, width: 1400, height: 1400, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,255,255,0.14) 0%, rgba(255,255,255,0) 60%)', opacity: interpolate(f, [0, 20, 60, 120], [0, 1, 0.5, 0.35], clamp) + 0.4 * interpolate(f, [T_BRILLO, T_BRILLO + 4, T_BRILLO + 30], [0, 1, 0], clamp)}} />
        <div style={{position: 'absolute', left: CX - S / 2 + shx, top: CY - S / 2 + shy, width: S, height: S, transform: `scale(${respira})`}}>
          <Garra f={f} />
          <Logo f={f} />
          <Nieve f={f} />
        </div>
        <AbsoluteFill style={{background: '#fff', opacity: interpolate(f, [T_LISTO, T_LISTO + 2, T_LISTO + 12], [0, 0.55, 0], clamp) + interpolate(f, [T_GARRA, T_GARRA + 2, T_GARRA + 8], [0, 0.25, 0], clamp)}} />
      </AbsoluteFill>
      {anillo > 0 && (
        <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
          <circle cx={CX} cy={CY} r={R * respira + 16} fill="none" stroke="#fff" strokeWidth={10} strokeLinecap="round" strokeDasharray={circ(R * respira + 16)} strokeDashoffset={circ(R * respira + 16) * (1 - anillo)} transform={`rotate(-90 ${CX} ${CY})`} />
          <circle cx={CX} cy={CY} r={R * respira + 36} fill="none" stroke={ORO} strokeWidth={5} strokeLinecap="round" strokeDasharray={circ(R * respira + 36)} strokeDashoffset={circ(R * respira + 36) * (1 - oro)} transform={`rotate(90 ${CX} ${CY})`} opacity={0.9} />
        </svg>
      )}
      {/* estallido de destellos con el brillo */}
      {f >= T_BRILLO && f < T_BRILLO + 30 &&
        Array.from({length: 18}).map((_, i) => {
          const l = f - T_BRILLO;
          const ang = (i / 18) * Math.PI * 2;
          const d = 300 + tw(l, [0, 30], [0, 1], ease.out) * (260 + hh(i + 9) * 200);
          const sz = 40 + hh(i) * 34;
          const col = i % 2 ? ORO : '#fff';
          return <div key={i} style={{position: 'absolute', left: CX + Math.cos(ang) * d - sz / 2, top: CY + Math.sin(ang) * d * 0.9 - sz / 2, width: sz, height: sz, lineHeight: `${sz}px`, textAlign: 'center', fontFamily: 'DejaVu Sans', fontSize: sz, color: col, textShadow: `0 0 14px ${col}`, opacity: interpolate(l, [0, 3, 20, 30], [0, 1, 1, 0], clamp), transform: `rotate(${l * 8}deg) scale(${interpolate(l, [0, 6, 30], [0.3, 1.2, 0.6], clamp)})`}}>✦</div>;
        })}
      {f >= T_LISTO &&
        Array.from({length: 8}).map((_, i) => {
          const l = f - T_LISTO;
          const ang = (i / 8) * Math.PI * 2 + l / 60;
          const r = R + 70 + 14 * Math.sin(l / 10 + i);
          return <Destello key={i} x={CX + Math.cos(ang) * r} y={CY + Math.sin(ang) * r} t={l + i * 9} size={30 + (i % 3) * 14} color={i % 2 ? ORO : '#fff'} />;
        })}
      {f > 20 && f < T_LISTO &&
        [[160, 560], [930, 520], [200, 1380], [880, 1420], [540, 400], [120, 980], [960, 1080]].map(([x, y], i) => <Destello key={i} x={x} y={y} t={f + i * 13} size={34 + (i % 3) * 12} color={i % 2 ? ORO : '#fff'} />)}
      <Copos f={f} a={entra} />
      {/* música que mandó el usuario (audio de su grabación de pantalla, 10.4 s) */}
      <Audio src={staticFile('winavidad/musica.wav')} volume={(fr) => interpolate(fr, [0, 4, 290, 312], [0, 0.8, 0.8, 0], clamp)} />
      {/* efectos */}
      <Sfx at={2} name="cx_whoosh" volume={0.3} />
      <Sfx at={T_W} name="cx_whoosh" volume={0.4} />
      <Sfx at={T_W + D_W} name="cx_land" volume={0.65} />
      <Sfx at={T_W + D_W + 1} name="cx_boing" volume={0.35} />
      <Sfx at={T_I} name="cx_spin" volume={0.45} />
      <Sfx at={T_I + D_I} name="cx_land" volume={0.55} />
      <Sfx at={T_EMPUJE + 1} name="cx_bump" volume={0.5} />
      <Sfx at={T_ASTA_I} name="pop" volume={0.5} />
      <Sfx at={T_ASTA_I + 2} name="cx_boing" volume={0.25} />
      <Sfx at={T_ASTA_D} name="pop" volume={0.5} />
      <Sfx at={T_ASTA_D + 2} name="cx_boing" volume={0.25} />
      <Sfx at={T_GARRA - 1} name="cx_zarpazo" volume={0.6} />
      <Sfx at={T_GARRA} name="impact" volume={0.3} />
      <Sfx at={T_GORRO} name="cx_chime" volume={0.4} />
      <Sfx at={T_GORRO} name="pop" volume={0.45} />
      <Sfx at={T_GORRO + 8} name="cx_whoosh" volume={0.25} />
      <Sfx at={T_GORRO + 19} name="cx_whoosh" volume={0.22} />
      <Sfx at={T_GORRO + D_GORRO} name="cx_land" volume={0.55} />
      <Sfx at={T_GORRO + D_GORRO + 1} name="ref_flicker_v3" volume={0.25} />
      <Sfx at={T_GORRO + D_GORRO + 2} name="cx_boing" volume={0.4} />
      <Sfx at={T_NIEVE} name="ref_flicker_v3" volume={0.3} />
      <Sfx at={T_NIEVE + 2} name="cx_chime" volume={0.25} />
      <Sfx at={T_SALTO} name="cx_hop" volume={0.35} />
      <Sfx at={T_SALTO + 6} name="cx_hop" volume={0.35} />
      <Sfx at={T_SALTO + 12} name="cx_land" volume={0.45} />
      <Sfx at={T_SALTO + 18} name="cx_land" volume={0.45} />
      <Sfx at={T_BRILLO} name="cx_chime" volume={0.45} />
      <Sfx at={T_CIRC} name="ref_charge_swoosh" volume={0.45} />
      <Sfx at={T_LISTO} name="ref_shutter" volume={0.6} />
      <Sfx at={T_LISTO + 1} name="ref_flash_flicker" volume={0.3} />
      <Sfx at={T_LISTO + 26} name="cx_chime" volume={0.3} />
    </AbsoluteFill>
  );
};
