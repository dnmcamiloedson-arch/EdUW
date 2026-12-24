import React from 'react';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {Sfx} from './shots';
import {ease, tw} from './theme';

// ---------------------------------------------------------------------------
// Historia (9:16, 10 s): nueva foto de perfil navideña de Universidad Westhill en Instagram. Sin texto.
// El logo se arma capa por capa (U, W, astas, "Westhill", nieve, gorro de Santa), brillo dorado y al final
// la imagen se cierra en un círculo como foto de perfil.
// Capas en public/uwnavidad (del zip "UW Navidad PNG por capas", lienzo 1254x1254). El fondo verde del zip traía
// marcas del logo: aquí se replica con un degradado del mismo verde (#1AA056 centro → #14954F esquinas).
// Sin música (se agrega aparte). Efectos caricatura: python3 sfx/generar_sfx_rebote.py remotion/public/sfx + ref_*.
// La U entra saltando desde la izquierda y la W desde la derecha (squash & stretch), se juntan y las letras de
// "Westhill" brotan una por una con rebote y hacen la ola.
// ---------------------------------------------------------------------------
export const UW_PERFIL_FRAMES = 340;
const W = 1080;
const H = 1920;
const CV = 1254; // lienzo de las capas
const CX = W / 2;
const CY = 960;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ORO = '#F2C94C';
const pc = (v: number) => `${(v / CV) * 100}%`;
const hh = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
export const rebote = (t: number) => (t <= 0 ? 0 : 1 - Math.exp(-t / 5) * Math.cos(t / 3.2));
const capa = (n: string) => staticFile(`uwnavidad/${n}.png`);

// tiempos
const T_U = 8; // la U entra saltando desde la izquierda (3 brincos)
const T_W = 12; // la W desde la derecha
const T_JUNTA = 48; // llegan, se inclinan una hacia la otra
const T_SALTITO = 58; // saltito juntas
const T_ASTA_I = 70;
const T_ASTA_D = 76;
const T_WH = 86; // las letras de "Westhill" brotan una por una
const T_OLA = 134; // ola de saltitos por las letras
const T_NIEVE = 146;
const T_GORRO = 158;
const T_BRILLO = 174;
const T_CIRC = 214; // empieza a cerrarse en círculo
const T_LISTO = 258; // círculo listo (foto de perfil)
const S0 = 1000; // tamaño del lienzo en pantalla completa
const S1 = 860; // tamaño final (diámetro del círculo)

const Destello: React.FC<{x: number; y: number; t: number; size?: number; color?: string}> = ({x, y, t, size = 40, color = '#fff'}) => {
  const k = Math.max(0, Math.sin(t / 5));
  return <div style={{position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, lineHeight: `${size}px`, textAlign: 'center', fontFamily: 'DejaVu Sans', fontSize: size, color, opacity: k, transform: `scale(${0.4 + 0.8 * k}) rotate(${t * 4}deg)`, textShadow: `0 0 14px ${color}`}}>✦</div>;
};

/** capa a tamaño de lienzo */
const Capa: React.FC<{n: string; style?: React.CSSProperties}> = ({n, style}) => <Img src={capa(n)} style={{position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', ...style}} />;

/** brillo dorado que cruza las letras blancas (máscara de la capa + banda que avanza) */
const Brillo: React.FC<{n: string; p: number}> = ({n, p}) => {
  if (p <= 0 || p >= 1) return null;
  const x = -25 + p * 150;
  const banda = `linear-gradient(115deg, rgba(0,0,0,0) ${x - 14}%, #000 ${x}%, rgba(0,0,0,0) ${x + 14}%)`;
  // copia de la capa teñida de dorado, visible sólo dentro de la banda
  return <Capa n={n} style={{filter: 'brightness(0.72) sepia(1) saturate(5) hue-rotate(-8deg) drop-shadow(0 0 10px rgba(242,201,76,0.8))', WebkitMaskImage: banda, maskImage: banda}} />;
};

export type Brinco = {t0: number; dur: number; x0: number; x1: number; h: number};
/** posición y squash & stretch de un personaje que salta (unidades del lienzo) */
export const saltar = (f: number, brincos: Brinco[], dir: number) => {
  const ini = brincos[0];
  if (f < ini.t0) return {x: ini.x0, y: 0, sx: 1, sy: 1, rot: 0};
  let ultimo = ini.t0;
  for (const b of brincos) {
    // anticipación: se aplasta 3 frames antes de despegar
    if (f >= b.t0 - 3 && f < b.t0 && b !== ini) {
      const k = (f - (b.t0 - 3)) / 3;
      return {x: b.x0, y: 0, sx: 1 + 0.14 * k, sy: 1 - 0.18 * k, rot: -dir * 4 * k};
    }
    if (f >= b.t0 && f < b.t0 + b.dur) {
      const p = (f - b.t0) / b.dur;
      const st = 0.2 * Math.sin(Math.PI * Math.min(1, p * 1.6)) * (1 - p);
      return {x: b.x0 + (b.x1 - b.x0) * p, y: -b.h * 4 * p * (1 - p), sx: 1 - st * 0.7, sy: 1 + st, rot: dir * 12 * Math.sin(Math.PI * p)};
    }
    ultimo = b.t0 + b.dur;
  }
  // al aterrizar: aplasta y rebota como gelatina
  const fin = brincos[brincos.length - 1];
  let l = f - ultimo;
  for (const b of brincos) if (f >= b.t0 + b.dur) l = f - (b.t0 + b.dur);
  const x = brincos.reduce((acc, b) => (f >= b.t0 + b.dur ? b.x1 : acc), ini.x0);
  const sq = 0.26 * Math.exp(-l / 5) * Math.cos(l / 2.1);
  return {x: f >= fin.t0 + fin.dur ? fin.x1 : x, y: 0, sx: 1 + sq * 0.75, sy: 1 - sq, rot: 0};
};

const BRINCOS_U: Brinco[] = [
  {t0: T_U, dur: 13, x0: -820, x1: -480, h: 300},
  {t0: T_U + 16, dur: 12, x0: -480, x1: -190, h: 210},
  {t0: T_U + 31, dur: 10, x0: -190, x1: 0, h: 130},
];
const BRINCOS_W: Brinco[] = [
  {t0: T_W, dur: 13, x0: 860, x1: 500, h: 300},
  {t0: T_W + 15, dur: 12, x0: 500, x1: 200, h: 210},
  {t0: T_W + 29, dur: 10, x0: 200, x1: 0, h: 130},
];
// letras de "Westhill" (cortes en x del lienzo) y su base
const LETRAS: [number, number][] = [[190, 416], [416, 545], [545, 646], [646, 735], [735, 859], [859, 915], [915, 991], [991, 1072]];
const BASE_WH = 947;

/** la U o la W: llega saltando, se inclina hacia la otra y dan un saltito juntas */
const Personaje: React.FC<{f: number; n: string; brincos: Brinco[]; dir: number; ox: number; oy: number}> = ({f, n, brincos, dir, ox, oy}) => {
  const m = saltar(f, brincos, dir);
  // se inclinan una hacia la otra al juntarse
  const lj = f - T_JUNTA;
  const inclina = lj > 0 ? dir * 9 * Math.exp(-lj / 9) * Math.sin(lj / 3.2) : 0;
  // saltito juntas
  const ls = f - T_SALTITO;
  let y2 = 0;
  let sq2 = 0;
  if (ls >= -3 && ls < 0) sq2 = 0.12 * ((ls + 3) / 3);
  else if (ls >= 0 && ls < 12) y2 = -70 * 4 * (ls / 12) * (1 - ls / 12);
  else if (ls >= 12) sq2 = 0.2 * Math.exp(-(ls - 12) / 5) * Math.cos((ls - 12) / 2.1);
  return (
    <Capa
      n={n}
      style={{
        transformOrigin: `${pc(ox)} ${pc(oy)}`,
        transform: `translate(${pc(m.x)}, ${pc(m.y + y2)}) rotate(${m.rot + inclina}deg) scale(${m.sx * (1 + sq2 * 0.7)}, ${m.sy * (1 - sq2)})`,
      }}
    />
  );
};

/** cada letra de "Westhill" brota del suelo con un brinco, aterriza aplastándose y luego hace la ola */
const Letra: React.FC<{f: number; i: number}> = ({f, i}) => {
  const [x0, x1] = LETRAS[i];
  const t0 = T_WH + i * 4;
  const l = f - t0;
  if (l < 0) return null;
  const D = 15;
  let y = 0;
  let sx = 1;
  let sy = 1;
  let rot = 0;
  if (l < D) {
    const p = l / D;
    // sale de abajo (escondida bajo la línea), sube por encima y cae a su lugar
    y = 190 * (1 - p) * (1 - p) - 150 * Math.sin(Math.PI * p) * (p < 1 ? 1 : 0);
    const st = 0.3 * (1 - p);
    sx = 1 - st * 0.5;
    sy = 1 + st;
    rot = (i % 2 ? 1 : -1) * 14 * Math.sin(Math.PI * p);
  } else {
    const k = l - D;
    const sq = 0.3 * Math.exp(-k / 4.5) * Math.cos(k / 2);
    sx = 1 + sq * 0.8;
    sy = 1 - sq;
  }
  // la ola: saltito en cadena
  const lo = f - (T_OLA + i * 3);
  if (lo >= 0 && lo < 10) y += -55 * 4 * (lo / 10) * (1 - lo / 10);
  else if (lo >= 10 && lo < 24) {
    const sq = 0.15 * Math.exp(-(lo - 10) / 4) * Math.cos((lo - 10) / 2);
    sx *= 1 + sq * 0.8;
    sy *= 1 - sq;
  }
  const op = Math.min(1, l / 3);
  return (
    <Capa
      n="westhill"
      style={{
        opacity: op,
        clipPath: `inset(${pc(600)} ${pc(CV - x1)} ${pc(CV - 990)} ${pc(x0)})`,
        transformOrigin: `${pc((x0 + x1) / 2)} ${pc(BASE_WH)}`,
        transform: `translateY(${pc(y)}) rotate(${rot}deg) scale(${sx}, ${sy})`,
      }}
    />
  );
};

/** el logo armándose: personajes que saltan */
const Logo: React.FC<{f: number}> = ({f}) => {
  // astas: brotan con resorte desde la base
  const ri = Math.max(0, rebote(f - T_ASTA_I));
  const rd = Math.max(0, rebote(f - T_ASTA_D));
  const wi = f > T_ASTA_I ? 10 * Math.exp(-(f - T_ASTA_I) / 10) * Math.sin((f - T_ASTA_I) / 2.4) : 0;
  const wd = f > T_ASTA_D ? 10 * Math.exp(-(f - T_ASTA_D) / 10) * Math.sin((f - T_ASTA_D) / 2.4) : 0;
  // nieve: se extiende desde el centro
  const nv = tw(f, [T_NIEVE, T_NIEVE + 16], [0, 1], ease.out);
  // gorro: cae, aplasta y se mece
  const lg = f - T_GORRO;
  const qg = Math.max(0, rebote(lg));
  const aplasta = lg > 6 ? 0.14 * Math.exp(-(lg - 6) / 5) * Math.cos((lg - 6) / 2.2) : 0;
  const mece = lg > 0 ? 2.5 * Math.sin(lg / 18) * Math.min(1, lg / 30) : 0;
  // brillos dorados
  const b1 = tw(f, [T_BRILLO - 8, T_BRILLO + 38], [0, 1], ease.inOut);
  const b2 = tw(f, [T_LISTO + 24, T_LISTO + 68], [0, 1], ease.inOut);
  const blancas = ['u', 'w', 'asta_izq', 'asta_der', 'westhill'];
  return (
    <>
      {f >= T_ASTA_I && <Capa n="asta_izq" style={{transformOrigin: `${pc(640)} ${pc(407)}`, transform: `scale(${ri}) rotate(${wi - (1 - ri) * 20}deg)`}} />}
      {f >= T_ASTA_D && <Capa n="asta_der" style={{transformOrigin: `${pc(880)} ${pc(407)}`, transform: `scale(${rd}) rotate(${-wd + (1 - rd) * 20}deg)`}} />}
      <Personaje f={f} n="u" brincos={BRINCOS_U} dir={1} ox={368} oy={761} />
      <Personaje f={f} n="w" brincos={BRINCOS_W} dir={-1} ox={809} oy={759} />
      {LETRAS.map((_, i) => (
        <Letra key={i} f={f} i={i} />
      ))}
      {f >= T_NIEVE && <Capa n="nieve" style={{clipPath: `inset(0 ${pc(CV - (643 + 470 * nv))} 0 ${pc(643 - 470 * nv)})`}} />}
      {f >= T_GORRO - 2 && (
        <Capa n="gorro" style={{transformOrigin: `${pc(300)} ${pc(520)}`, transform: `translateY(${(1 - qg) * -90}%) rotate(${(1 - qg) * 30 + mece}deg) scale(${1 + aplasta * 0.6}, ${1 - aplasta})`}} />
      )}
      {blancas.map((n) => (
        <React.Fragment key={n}>
          <Brillo n={n} p={b1} />
          <Brillo n={n} p={b2} />
        </React.Fragment>
      ))}
    </>
  );
};

/** copos de nieve que caen */
const Copos: React.FC<{f: number; n?: number; a?: number}> = ({f, n = 70, a = 1}) => (
  <>
    {Array.from({length: n}).map((_, i) => {
      const sz = 6 + hh(i) * 16;
      const vel = 1.2 + hh(i + 1) * 2.2;
      const y = ((hh(i + 2) * (H + 100) + f * vel) % (H + 100)) - 50;
      const x = hh(i + 3) * W + Math.sin(f / (25 + hh(i + 4) * 20) + i) * 30;
      return <div key={i} style={{position: 'absolute', left: x, top: y, width: sz, height: sz, borderRadius: '50%', background: '#fff', opacity: (0.35 + hh(i + 5) * 0.5) * a, filter: sz > 16 ? 'blur(2px)' : 'blur(0.6px)'}} />;
    })}
  </>
);

export const UWFotoPerfil: React.FC = () => {
  const f = useCurrentFrame();
  const entra = tw(f, [0, 16], [0, 1], ease.out);
  const c = tw(f, [T_CIRC, T_LISTO], [0, 1], ease.inOut);
  const S = S0 + (S1 - S0) * c;
  const R = interpolate(c, [0, 1], [1150, S1 / 2]);
  const respira = f > T_LISTO ? 1 + 0.012 * Math.sin((f - T_LISTO) / 14) : 1;
  const k = S / CV;
  const anillo = tw(f, [T_CIRC + 24, T_LISTO + 4], [0, 1], ease.inOut);
  const oro = tw(f, [T_CIRC + 34, T_LISTO + 14], [0, 1], ease.inOut);
  const circ = (r: number) => 2 * Math.PI * r;
  return (
    <AbsoluteFill style={{background: '#062F18'}}>
      {/* fondo de afuera (se ve cuando la foto se vuelve círculo) */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, #0F7038 0%, #0A4F28 55%, #06321A 100%)'}} />
      {Array.from({length: 14}).map((_, i) => {
        const x = hh(i + 50) * W;
        const y = (hh(i + 51) * H - f * (0.4 + hh(i + 52) * 0.5) + H) % H;
        const s = 60 + hh(i + 53) * 140;
        return <div key={i} style={{position: 'absolute', left: x - s / 2, top: y - s / 2, width: s, height: s, borderRadius: '50%', background: i % 3 ? 'rgba(242,201,76,0.16)' : 'rgba(255,255,255,0.12)', filter: 'blur(10px)', opacity: c}} />;
      })}
      {/* sombra del círculo */}
      {c > 0 && <div style={{position: 'absolute', left: CX - R * respira, top: CY - R * respira, width: 2 * R * respira, height: 2 * R * respira, borderRadius: '50%', boxShadow: `0 30px 80px rgba(0,0,0,${0.45 * c})`}} />}
      {/* la "foto": fondo verde + logo, recortada en círculo al final */}
      <AbsoluteFill style={{clipPath: `circle(${R * respira}px at ${CX}px ${CY}px)`, opacity: entra}}>
        <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 50%, #1AA056 0%, #179D54 45%, #14954F 100%)'}} />
        {/* destello de luz detrás del logo */}
        <div style={{position: 'absolute', left: CX - 700, top: CY - 700, width: 1400, height: 1400, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0) 60%)', opacity: interpolate(f, [0, 20, 60, 120], [0, 1, 0.5, 0.35], clamp) + 0.4 * interpolate(f, [T_BRILLO, T_BRILLO + 4, T_BRILLO + 30], [0, 1, 0], clamp)}} />
        <div style={{position: 'absolute', left: CX - S / 2, top: CY - S / 2, width: S, height: S, transform: `scale(${respira})`}}>
          <Logo f={f} />
        </div>
        {/* flash cuando la foto queda lista */}
        <AbsoluteFill style={{background: '#fff', opacity: interpolate(f, [T_LISTO, T_LISTO + 2, T_LISTO + 12], [0, 0.55, 0], clamp)}} />
      </AbsoluteFill>
      {/* anillos (blanco y dorado) que se dibujan alrededor de la foto de perfil */}
      {anillo > 0 && (
        <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
          <circle cx={CX} cy={CY} r={R * respira + 16} fill="none" stroke="#fff" strokeWidth={10} strokeLinecap="round" strokeDasharray={circ(R * respira + 16)} strokeDashoffset={circ(R * respira + 16) * (1 - anillo)} transform={`rotate(-90 ${CX} ${CY})`} />
          <circle cx={CX} cy={CY} r={R * respira + 36} fill="none" stroke={ORO} strokeWidth={5} strokeLinecap="round" strokeDasharray={circ(R * respira + 36)} strokeDashoffset={circ(R * respira + 36) * (1 - oro)} transform={`rotate(90 ${CX} ${CY})`} opacity={0.9} />
        </svg>
      )}
      {/* estallido de destellos cuando brilla el logo */}
      {f >= T_BRILLO && f < T_BRILLO + 30 &&
        Array.from({length: 18}).map((_, i) => {
          const l = f - T_BRILLO;
          const ang = (i / 18) * Math.PI * 2;
          const d = 300 + tw(l, [0, 30], [0, 1], ease.out) * (260 + hh(i + 9) * 200);
          const sz = 40 + hh(i) * 34;
          const col = i % 2 ? ORO : '#fff';
          return <div key={i} style={{position: 'absolute', left: CX + Math.cos(ang) * d - sz / 2, top: CY + Math.sin(ang) * d * 0.9 - sz / 2, width: sz, height: sz, lineHeight: `${sz}px`, textAlign: 'center', fontFamily: 'DejaVu Sans', fontSize: sz, color: col, textShadow: `0 0 14px ${col}`, opacity: interpolate(l, [0, 3, 20, 30], [0, 1, 1, 0], clamp), transform: `rotate(${l * 8}deg) scale(${interpolate(l, [0, 6, 30], [0.3, 1.2, 0.6], clamp)})`}}>✦</div>;
        })}
      {/* destellos que orbitan la foto de perfil */}
      {f >= T_LISTO &&
        Array.from({length: 8}).map((_, i) => {
          const l = f - T_LISTO;
          const ang = (i / 8) * Math.PI * 2 + l / 60;
          const r = R + 70 + 14 * Math.sin(l / 10 + i);
          return <Destello key={i} x={CX + Math.cos(ang) * r} y={CY + Math.sin(ang) * r} t={l + i * 9} size={30 + (i % 3) * 14} color={i % 2 ? ORO : '#fff'} />;
        })}
      {/* destellos sueltos alrededor del logo antes del círculo */}
      {f > 20 && f < T_LISTO &&
        [[160, 560], [930, 520], [200, 1380], [880, 1420], [540, 400], [120, 980], [960, 1080]].map(([x, y], i) => <Destello key={i} x={x} y={y} t={f + i * 13} size={34 + (i % 3) * 12} color={i % 2 ? ORO : '#fff'} />)}
      <Copos f={f} a={entra} />
      {/* efectos (sin música: la música se pone aparte) */}
      <Sfx at={2} name="cx_whoosh" volume={0.35} />
      {[...BRINCOS_U, ...BRINCOS_W].map((b, i) => (
        <React.Fragment key={`b${i}`}>
          <Sfx at={b.t0} name="cx_hop" volume={0.3} />
          <Sfx at={b.t0 + b.dur} name="cx_land" volume={0.55} />
        </React.Fragment>
      ))}
      <Sfx at={T_JUNTA} name="cx_bump" volume={0.5} />
      <Sfx at={T_SALTITO} name="cx_boing" volume={0.4} />
      <Sfx at={T_SALTITO + 12} name="cx_land" volume={0.5} />
      <Sfx at={T_ASTA_I} name="pop" volume={0.5} />
      <Sfx at={T_ASTA_D} name="pop" volume={0.5} />
      {LETRAS.map((_, i) => (
        <Sfx key={`n${i}`} at={T_WH + i * 4 + 14} name={`cx_nota_${i + 1}`} volume={0.45} />
      ))}
      <Sfx at={T_OLA} name="ref_tap_x4" volume={0.3} />
      <Sfx at={T_NIEVE} name="ref_flicker_v3" volume={0.3} />
      <Sfx at={T_GORRO - 4} name="cx_whoosh" volume={0.35} />
      <Sfx at={T_GORRO + 6} name="cx_land" volume={0.55} />
      <Sfx at={T_GORRO + 7} name="cx_boing" volume={0.35} />
      <Sfx at={T_BRILLO} name="cx_chime" volume={0.45} />
      <Sfx at={T_CIRC} name="ref_charge_swoosh" volume={0.45} />
      <Sfx at={T_LISTO} name="ref_shutter" volume={0.6} />
      <Sfx at={T_LISTO + 1} name="ref_flash_flicker" volume={0.3} />
      <Sfx at={T_LISTO + 26} name="cx_chime" volume={0.3} />
    </AbsoluteFill>
  );
};
