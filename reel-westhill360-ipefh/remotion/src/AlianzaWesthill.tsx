import React from 'react';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {Sfx} from './shots';
import {ease, tw} from './theme';

// ---------------------------------------------------------------------------
// Video épico (9:16, 12 s): alianza de los dos logos navideños — Universidad Westhill (UW, verde) arriba y
// Westhill Institute (WI, rojo) abajo, unidos por una costura dorada de energía.
//  1. Los paneles verde y rojo chocan en diagonal y se enciende la costura dorada.
//  2. Los logos se arman a golpes alternados (letras que azotan, astas, gorros, nieve, zarpazo).
//  3. Carga de energía: brillan, chispas viajan a la costura, riser.
//  4. ¡BOOM!: onda expansiva, medallón dorado con "×" al centro, rayos y brillos dorados.
// Sin texto ni música (sólo efectos). Capas: public/uwnavidad y public/winavidad.
// ---------------------------------------------------------------------------
export const ALIANZA_FRAMES = 360;
const W = 1080;
const H = 1920;
const CV = 1254;
const S = 1110; // tamaño en pantalla del lienzo de cada logo
const K = S / CV;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ORO = '#F2C94C';
const pc = (v: number) => `${(v / CV) * 100}%`;
const hh = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const rebote = (t: number) => (t <= 0 ? 0 : 1 - Math.exp(-t / 5) * Math.cos(t / 3.2));
const gel = (l: number, a = 0.3, k = 4.5) => (l > 0 ? a * Math.exp(-l / k) * Math.cos(l / 2.2) : 0);

// costura diagonal entre los dos paneles
const SY0 = 1000; // y en x=0
const SY1 = 920; // y en x=W
const MX = W / 2;
const MY = (SY0 + SY1) / 2;

// tiempos
const T_CHOQUE = 24;
const UWT = {u: 30, w: 38, wh: 48, ai: 58, ad: 62, gorro: 70, nieve: 78};
const WIT = {w: 34, i: 42, garra: 52, ai: 62, ad: 66, gorro: 74, nieve: 82};
const T_CARGA = 100;
const T_BOOM = 170;
const T_BRILLO1 = 205;
const T_BRILLO2 = 280;

// posición de cada lienzo (centro del contenido del logo -> punto en pantalla)
const UW_C: [number, number] = [595, 585];
const UW_P: [number, number] = [540, 545];
const WI_C: [number, number] = [640, 584];
const WI_P: [number, number] = [540, 1360];

const Capa: React.FC<{src: string; style?: React.CSSProperties}> = ({src, style}) => <Img src={staticFile(src)} style={{position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', ...style}} />;
const Grupo: React.FC<{style?: React.CSSProperties; children: React.ReactNode}> = ({style, children}) => <div style={{position: 'absolute', inset: 0, ...style}}>{children}</div>;

const Brillo: React.FC<{src: string; p: number}> = ({src, p}) => {
  if (p <= 0 || p >= 1) return null;
  const x = -25 + p * 150;
  const banda = `linear-gradient(115deg, rgba(0,0,0,0) ${x - 14}%, #000 ${x}%, rgba(0,0,0,0) ${x + 14}%)`;
  return <Capa src={src} style={{filter: 'brightness(0.72) sepia(1) saturate(5) hue-rotate(-8deg) drop-shadow(0 0 10px rgba(242,201,76,0.8))', WebkitMaskImage: banda, maskImage: banda}} />;
};

/** azote: entra desde (dx,dy) acelerando y aterriza con aplastado */
const azote = (f: number, t0: number, dx: number, dy: number, dur = 8) => {
  const l = f - t0;
  if (l < 0) return {vis: false, x: dx, y: dy, sx: 1, sy: 1, op: 0};
  if (l < dur) {
    const p = l / dur;
    const e = p * p;
    return {vis: true, x: dx * (1 - e), y: dy * (1 - e), sx: 1 + (dx ? 0.25 : -0.1) * p, sy: 1 + (dy ? 0.25 : -0.1) * p, op: Math.min(1, p * 3)};
  }
  const sq = gel(l - dur, 0.3);
  return {vis: true, x: 0, y: 0, sx: 1 + (dx ? sq : -0.7 * sq), sy: 1 - (dx ? 0.7 * sq : sq), op: 1};
};
const tr = (a: ReturnType<typeof azote>, o: [number, number]): React.CSSProperties => ({opacity: a.op, transformOrigin: `${pc(o[0])} ${pc(o[1])}`, transform: `translate(${pc(a.x)}, ${pc(a.y)}) scale(${a.sx}, ${a.sy})`});
const brota = (f: number, t0: number, o: [number, number], lado: number): React.CSSProperties => {
  const q = Math.max(0, rebote(f - t0));
  const sac = f > t0 ? 10 * Math.exp(-(f - t0) / 10) * Math.sin((f - t0) / 2.2) : 0;
  return {transformOrigin: `${pc(o[0])} ${pc(o[1])}`, transform: `scale(${q}) rotate(${lado * (sac + (1 - q) * 25)}deg)`};
};
const cae = (f: number, t0: number, o: [number, number]): React.CSSProperties => {
  const l = f - t0;
  const p = Math.min(1, Math.max(0, l / 10));
  const sq = l > 10 ? gel(l - 10, 0.3, 4) : 0;
  const rot = l < 10 ? 140 * (1 - p) : 10 * Math.exp(-(l - 10) / 14) * Math.sin((l - 10) / 3.2);
  return {opacity: Math.min(1, p * 3), transformOrigin: `${pc(o[0])} ${pc(o[1])}`, transform: `translateY(${pc(-700 * (1 - p * p))}) rotate(${rot}deg) scale(${1 + 0.6 * sq}, ${1 - sq})`};
};
const barre = (f: number, t0: number, x0: number, x1: number) => {
  const p = tw(f, [t0, t0 + 14], [0, 1], ease.out);
  const c = (x0 + x1) / 2;
  const half = ((x1 - x0) / 2) * p;
  return {clipPath: `inset(0 ${pc(CV - (c + half))} 0 ${pc(c - half)})`} as React.CSSProperties;
};

const LogoUW: React.FC<{f: number; b1: number; b2: number}> = ({f, b1, b2}) => {
  const u = azote(f, UWT.u, -900, 0);
  const w = azote(f, UWT.w, 900, 0);
  const lwh = f - UWT.wh;
  const whS = lwh < 0 ? 0 : lwh < 7 ? 2.2 - 1.2 * (lwh / 7) : 1 - gel(lwh - 7, 0.12);
  const blancas = ['u', 'w', 'asta_izq', 'asta_der', 'westhill'];
  const c = (n: string) => `uwnavidad/${n}.png`;
  return (
    <>
      {f >= UWT.ai && <Capa src={c('asta_izq')} style={brota(f, UWT.ai, [610, 407], -1)} />}
      {f >= UWT.ad && <Capa src={c('asta_der')} style={brota(f, UWT.ad, [912, 407], 1)} />}
      {u.vis && <Capa src={c('u')} style={tr(u, [368, 761])} />}
      {w.vis && <Capa src={c('w')} style={tr(w, [809, 759])} />}
      {lwh >= 0 && <Capa src={c('westhill')} style={{opacity: Math.min(1, lwh / 4), transformOrigin: `${pc(631)} ${pc(868)}`, transform: `scale(${whS})`}} />}
      {f >= UWT.nieve && <Capa src={c('nieve')} style={barre(f, UWT.nieve, 179, 1107)} />}
      {f >= UWT.gorro && <Capa src={c('gorro')} style={cae(f, UWT.gorro, [228, 540])} />}
      {blancas.map((n) => (
        <React.Fragment key={n}>
          <Brillo src={c(n)} p={b1} />
          <Brillo src={c(n)} p={b2} />
        </React.Fragment>
      ))}
    </>
  );
};

const LogoWI: React.FC<{f: number; b1: number; b2: number}> = ({f, b1, b2}) => {
  const w = azote(f, WIT.w, -900, 0);
  const i = azote(f, WIT.i, 900, 0);
  const c = (n: string) => `winavidad/${n}.png`;
  const pg = tw(f, [WIT.garra, WIT.garra + 10], [0, 1], ease.out);
  const corte = -8 + pg * 116;
  const m = `linear-gradient(143deg, #000 0%, #000 ${corte}%, rgba(0,0,0,0) ${corte + 6}%)`;
  return (
    <>
      {f >= WIT.garra && <Capa src={c('garra')} style={{WebkitMaskImage: m, maskImage: m}} />}
      {f >= WIT.ai && <Capa src={c('asta_izq')} style={brota(f, WIT.ai, [273, 462], -1)} />}
      {f >= WIT.ad && <Capa src={c('asta_der')} style={brota(f, WIT.ad, [713, 462], 1)} />}
      {w.vis && (
        <Grupo style={tr(w, [491, 893])}>
          <Capa src={c('w_contorno')} />
          <Capa src={c('w_relleno')} />
          <Brillo src={c('w_relleno')} p={b1} />
          <Brillo src={c('w_relleno')} p={b2} />
        </Grupo>
      )}
      {i.vis && (
        <Grupo style={tr(i, [940, 893])}>
          <Capa src={c('i_contorno')} />
          <Capa src={c('i_relleno')} />
          <Brillo src={c('i_relleno')} p={b1} />
          <Brillo src={c('i_relleno')} p={b2} />
        </Grupo>
      )}
      {f >= WIT.nieve && <Capa src={c('nieve')} style={barre(f, WIT.nieve, 136, 1118)} />}
      {f >= WIT.gorro && <Capa src={c('gorro')} style={cae(f, WIT.gorro, [930, 475])} />}
      <Brillo src={c('asta_izq')} p={b1} />
      <Brillo src={c('asta_der')} p={b1} />
    </>
  );
};

/** chispas que viajan de los logos hacia la costura durante la carga */
const Chispas: React.FC<{f: number}> = ({f}) => {
  if (f < T_CARGA || f > T_BOOM + 4) return null;
  const k = tw(f, [T_CARGA, T_BOOM], [0, 1]);
  return (
    <>
      {Array.from({length: 46}).map((_, i) => {
        const arriba = i % 2 === 0;
        const per = 26 - 12 * k;
        const fase = ((f - T_CARGA) / per + hh(i)) % 1;
        const x0 = 80 + hh(i + 1) * 920;
        const y0 = arriba ? 220 + hh(i + 2) * 560 : 1140 + hh(i + 2) * 560;
        const x = x0 + (MX - x0) * fase * fase;
        const y = y0 + (MY - y0) * fase * fase;
        const s = 6 + hh(i + 3) * 8;
        return <div key={i} style={{position: 'absolute', left: x - s / 2, top: y - s / 2, width: s, height: s, borderRadius: '50%', background: i % 3 ? ORO : '#fff', boxShadow: `0 0 ${10 + 10 * k}px ${ORO}`, opacity: Math.sin(Math.PI * fase) * (0.4 + 0.6 * k)}} />;
      })}
    </>
  );
};

/** costura dorada: se enciende del centro hacia afuera, chisporrotea en la carga y explota en el boom */
const Costura: React.FC<{f: number}> = ({f}) => {
  if (f < T_CHOQUE) return null;
  const p = tw(f, [T_CHOQUE, T_CHOQUE + 12], [0, 1], ease.out);
  const k = tw(f, [T_CARGA, T_BOOM], [0, 1]);
  const lb = f - T_BOOM;
  const ancho = 8 + 10 * k + (lb > 0 ? 20 * Math.exp(-lb / 10) : 0);
  const x0 = MX - MX * p;
  const x1 = MX + MX * p;
  const y = (x: number) => SY0 + ((SY1 - SY0) * x) / W;
  // rayito eléctrico durante la carga
  const pts = Array.from({length: 22}).map((_, i) => {
    const x = (i / 21) * W;
    const j = (hh(i + Math.floor(f / 2) * 7) - 0.5) * 40 * k;
    return `${x},${y(x) + j}`;
  });
  return (
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      <line x1={x0} y1={y(x0)} x2={x1} y2={y(x1)} stroke={ORO} strokeWidth={ancho * 3} strokeLinecap="round" opacity={0.35} style={{filter: 'blur(14px)'}} />
      <line x1={x0} y1={y(x0)} x2={x1} y2={y(x1)} stroke={ORO} strokeWidth={ancho} strokeLinecap="round" />
      <line x1={x0} y1={y(x0)} x2={x1} y2={y(x1)} stroke="#FFF6D8" strokeWidth={ancho * 0.35} strokeLinecap="round" />
      {k > 0 && f < T_BOOM && <polyline points={pts.join(' ')} fill="none" stroke="#fff" strokeWidth={3} opacity={0.4 + 0.6 * k * Math.abs(Math.sin(f * 1.7))} style={{filter: 'drop-shadow(0 0 8px #fff)'}} />}
    </svg>
  );
};

/** medallón dorado con "×" al centro */
const Medallon: React.FC<{f: number}> = ({f}) => {
  const l = f - T_BOOM;
  if (l < 0) return null;
  const q = Math.max(0, rebote(l));
  const late = 1 + 0.03 * Math.sin(l / 9);
  return (
    <>
      <div style={{position: 'absolute', left: MX - 520, top: MY - 520, width: 1040, height: 1040, borderRadius: '50%', background: 'repeating-conic-gradient(from 0deg, rgba(242,201,76,0.22) 0deg 7deg, rgba(242,201,76,0) 7deg 18deg)', WebkitMaskImage: 'radial-gradient(circle, #000 20%, rgba(0,0,0,0) 70%)', maskImage: 'radial-gradient(circle, #000 20%, rgba(0,0,0,0) 70%)', transform: `rotate(${l * 0.4}deg) scale(${q})`, opacity: 0.9}} />
      <div style={{position: 'absolute', left: MX - 110, top: MY - 110, width: 220, height: 220, borderRadius: '50%', background: 'radial-gradient(circle at 35% 30%, #FFF1B8 0%, #F2C94C 40%, #B8860B 100%)', border: '8px solid #fff', boxShadow: `0 0 40px 10px rgba(242,201,76,0.7), 0 12px 30px rgba(0,0,0,0.5)`, transform: `scale(${q * late}) rotate(${(1 - q) * -180}deg)`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <div style={{fontFamily: 'Figtree', fontWeight: 900, fontSize: 160, lineHeight: 1, color: '#fff', marginTop: -8, textShadow: '0 4px 0 #8A6508, 0 8px 16px rgba(0,0,0,0.35)'}}>×</div>
      </div>
    </>
  );
};

const Onda: React.FC<{f: number}> = ({f}) => {
  const l = f - T_BOOM;
  if (l < 0 || l > 40) return null;
  return (
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      {[0, 6, 12].map((d, i) => {
        const t = Math.max(0, l - d) / 28;
        if (t <= 0 || t > 1) return null;
        return <circle key={i} cx={MX} cy={MY} r={80 + 1300 * ease.out(t)} fill="none" stroke={i === 1 ? '#fff' : ORO} strokeWidth={30 * (1 - t) + 2} opacity={1 - t} />;
      })}
    </svg>
  );
};

const Particulas: React.FC<{f: number; a: number}> = ({f, a}) => (
  <>
    {Array.from({length: 60}).map((_, i) => {
      const brasa = i % 3 === 0; // brasas doradas que suben, el resto nieve que cae
      const v = 1 + hh(i + 1) * 2;
      const y = brasa ? H - ((hh(i + 2) * (H + 100) + f * v) % (H + 100)) + 50 : ((hh(i + 2) * (H + 100) + f * v) % (H + 100)) - 50;
      const x = hh(i + 3) * W + 26 * Math.sin(f / 30 + i);
      const s = brasa ? 5 + hh(i) * 6 : 6 + hh(i) * 12;
      return <div key={i} style={{position: 'absolute', left: x, top: y, width: s, height: s, borderRadius: '50%', background: brasa ? ORO : '#fff', boxShadow: brasa ? `0 0 10px ${ORO}` : 'none', opacity: (brasa ? 0.8 : 0.5) * a}} />;
    })}
  </>
);

export const AlianzaWesthill: React.FC = () => {
  const f = useCurrentFrame();
  // paneles que chocan
  const pIn = tw(f, [0, T_CHOQUE], [0, 1], (x) => x * x);
  const lc = f - T_CHOQUE;
  // sacudidas: choque, cada azote y el boom
  const golpes = [T_CHOQUE, UWT.u + 8, WIT.w + 8, UWT.w + 8, WIT.i + 8, UWT.wh + 7, WIT.garra, T_BOOM];
  const fuerza = [22, 9, 9, 9, 9, 7, 12, 34];
  let sac = 0;
  golpes.forEach((g, i) => {
    if (f >= g) sac += fuerza[i] * Math.exp(-(f - g) / 5);
  });
  const k = tw(f, [T_CARGA, T_BOOM], [0, 1]);
  sac += k * 4;
  const shx = sac * Math.sin(f * 1.9);
  const shy = sac * Math.cos(f * 2.3);
  const lb = f - T_BOOM;
  const zoom = 1 + 0.05 * ease.inOut(k) * (lb < 0 ? 1 : 0) + (lb >= 0 ? 0.08 * Math.exp(-lb / 8) + 0.02 * tw(f, [T_BOOM, ALIANZA_FRAMES], [0, 1]) : 0);
  const brilloLogo = 8 + 34 * k * (0.5 + 0.5 * Math.sin(f * (0.25 + 0.5 * k))) + (lb >= 0 ? 24 * Math.exp(-lb / 14) + 10 : 0);
  const b1 = tw(f, [T_BRILLO1, T_BRILLO1 + 40], [0, 1], ease.inOut);
  const b2 = tw(f, [T_BRILLO2, T_BRILLO2 + 40], [0, 1], ease.inOut);
  const verde = `polygon(0 0, ${W}px 0, ${W}px ${SY1}px, 0 ${SY0}px)`;
  const rojo = `polygon(0 ${SY0}px, ${W}px ${SY1}px, ${W}px ${H}px, 0 ${H}px)`;
  const lienzo = (c: [number, number], p: [number, number]): React.CSSProperties => ({position: 'absolute', left: p[0] - c[0] * K, top: p[1] - c[1] * K, width: S, height: S, filter: `drop-shadow(0 0 ${brilloLogo}px rgba(242,201,76,${0.25 + 0.5 * k}))`});
  return (
    <AbsoluteFill style={{background: '#050505', overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `translate(${shx}px, ${shy}px) scale(${zoom})`}}>
        {/* panel verde (UW) */}
        <AbsoluteFill style={{clipPath: verde, transform: `translateY(${-1100 * (1 - pIn)}px)`}}>
          <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 30%, #1FB561 0%, #179D54 40%, #0E6B38 100%)'}} />
          <div style={lienzo(UW_C, UW_P)}>
            <LogoUW f={f} b1={b1} b2={b2} />
          </div>
        </AbsoluteFill>
        {/* panel rojo (WI) */}
        <AbsoluteFill style={{clipPath: rojo, transform: `translateY(${1100 * (1 - pIn)}px)`}}>
          <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 70%, #8A0618 0%, #6F010E 40%, #3E0009 100%)'}} />
          <div style={lienzo(WI_C, WI_P)}>
            <LogoWI f={f} b1={b1} b2={b2} />
          </div>
        </AbsoluteFill>
        <Costura f={f} />
        <Chispas f={f} />
        <Onda f={f} />
        <Medallon f={f} />
        <Particulas f={f} a={tw(f, [T_CHOQUE, T_CHOQUE + 20], [0, 1])} />
      </AbsoluteFill>
      {/* destellos: choque y boom */}
      <AbsoluteFill style={{background: '#fff', pointerEvents: 'none', opacity: interpolate(lc, [0, 2, 10], [0, 0.8, 0], clamp) + interpolate(lb, [0, 2, 16], [0, 1, 0], clamp)}} />
      {/* viñeta */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%)', pointerEvents: 'none'}} />
      <AbsoluteFill style={{background: '#000', opacity: interpolate(f, [ALIANZA_FRAMES - 14, ALIANZA_FRAMES], [0, 1], clamp)}} />
      {/* efectos */}
      <Sfx at={0} name="whoosh_largo" volume={0.5} />
      <Sfx at={T_CHOQUE - 1} name="cx_boom_epico" volume={0.6} />
      <Sfx at={UWT.u + 7} name="cx_slam" volume={0.6} />
      <Sfx at={WIT.w + 7} name="cx_slam" volume={0.6} />
      <Sfx at={UWT.w + 7} name="cx_slam" volume={0.6} />
      <Sfx at={WIT.i + 7} name="cx_slam" volume={0.6} />
      <Sfx at={UWT.wh + 5} name="impact" volume={0.4} />
      <Sfx at={WIT.garra - 1} name="cx_zarpazo" volume={0.55} />
      <Sfx at={UWT.ai} name="pop" volume={0.4} />
      <Sfx at={WIT.ai} name="pop" volume={0.4} />
      <Sfx at={UWT.gorro + 9} name="cx_land" volume={0.5} />
      <Sfx at={WIT.gorro + 9} name="cx_land" volume={0.5} />
      <Sfx at={UWT.nieve} name="ref_tap_x4" volume={0.25} />
      <Sfx at={T_BOOM - 69} name="cx_riser_epico" volume={0.55} />
      <Sfx at={T_BOOM - 1} name="cx_boom_epico" volume={0.9} />
      <Sfx at={T_BOOM} name="fw_boom_grande" volume={0.35} />
      <Sfx at={T_BRILLO1} name="ding" volume={0.25} />
      <Sfx at={ALIANZA_FRAMES - 40} name="down_bass" volume={0.35} />
    </AbsoluteFill>
  );
};
