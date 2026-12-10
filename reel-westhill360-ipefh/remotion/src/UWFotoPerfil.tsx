import React from 'react';
import {AbsoluteFill, Audio, Img, interpolate, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Sfx} from './shots';
import {ease, tw} from './theme';

// ---------------------------------------------------------------------------
// Historia (9:16, 10 s): nueva foto de perfil navideña de Universidad Westhill en Instagram. Sin texto.
// El logo se arma capa por capa (U, W, astas, "Westhill", nieve, gorro de Santa), brillo dorado y al final
// la imagen se cierra en un círculo como foto de perfil.
// Capas en public/uwnavidad (del zip "UW Navidad PNG por capas", lienzo 1254x1254). El fondo verde del zip traía
// marcas del logo: aquí se replica con un degradado del mismo verde (#1AA056 centro → #14954F esquinas).
// Música: python3 sfx/generar_musica_navidad.py remotion/public/uwnavidad/musica.wav 10.2 1.0 3.6 7.0
// Efectos: los ref_* del video de referencia.
// ---------------------------------------------------------------------------
export const UW_PERFIL_FRAMES = 300;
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
const rebote = (t: number) => (t <= 0 ? 0 : 1 - Math.exp(-t / 5) * Math.cos(t / 3.2));
const capa = (n: string) => staticFile(`uwnavidad/${n}.png`);

// tiempos
const T_U = 12;
const T_W = 22;
const T_ASTA_I = 38;
const T_ASTA_D = 46;
const T_WH = 58;
const T_NIEVE = 82;
const T_GORRO = 98;
const T_BRILLO = 112;
const T_CIRC = 166; // empieza a cerrarse en círculo
const T_LISTO = 212; // círculo listo (foto de perfil)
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

/** el logo armándose capa por capa */
const Logo: React.FC<{f: number}> = ({f}) => {
  // U y W: saltan desde abajo con rebote
  const qu = Math.max(0, rebote(f - T_U));
  const qw = Math.max(0, rebote(f - T_W));
  // astas: crecen desde la base
  const ai = tw(f, [T_ASTA_I, T_ASTA_I + 14], [0, 1], ease.out);
  const ad = tw(f, [T_ASTA_D, T_ASTA_D + 14], [0, 1], ease.out);
  const ri = Math.max(0, rebote(f - T_ASTA_I));
  const rd = Math.max(0, rebote(f - T_ASTA_D));
  // Westhill: se escribe de izquierda a derecha con una línea de luz
  const wh = tw(f, [T_WH, T_WH + 22], [0, 1], ease.inOut);
  const xWh = 196 + wh * 870;
  // nieve: se extiende desde el centro
  const nv = tw(f, [T_NIEVE, T_NIEVE + 16], [0, 1], ease.out);
  // gorro: cae, aplasta y se mece
  const lg = f - T_GORRO;
  const qg = Math.max(0, rebote(lg));
  const aplasta = lg > 6 ? 0.12 * Math.exp(-(lg - 6) / 5) * Math.cos((lg - 6) / 2.2) : 0;
  const mece = lg > 0 ? 2.5 * Math.sin(lg / 18) * Math.min(1, lg / 30) : 0;
  // brillos dorados
  const b1 = tw(f, [T_BRILLO - 8, T_BRILLO + 38], [0, 1], ease.inOut);
  const b2 = tw(f, [T_LISTO + 24, T_LISTO + 68], [0, 1], ease.inOut);
  const blancas = ['u', 'w', 'asta_izq', 'asta_der', 'westhill'];
  return (
    <>
      <Capa n="u" style={{opacity: Math.min(1, qu * 1.5), transformOrigin: `${pc(368)} ${pc(761)}`, transform: `translateY(${(1 - qu) * 26}%) scale(${0.4 + 0.6 * qu}) rotate(${(1 - qu) * -14}deg)`}} />
      <Capa n="w" style={{opacity: Math.min(1, qw * 1.5), transformOrigin: `${pc(809)} ${pc(759)}`, transform: `translateY(${(1 - qw) * 26}%) scale(${0.4 + 0.6 * qw}) rotate(${(1 - qw) * 14}deg)`}} />
      {f >= T_ASTA_I && <Capa n="asta_izq" style={{clipPath: `inset(${pc(196 + (1 - ai) * 211)} 0 0 0)`, transformOrigin: `${pc(610)} ${pc(407)}`, transform: `scale(${0.7 + 0.3 * ri}) rotate(${(1 - ri) * -12}deg)`}} />}
      {f >= T_ASTA_D && <Capa n="asta_der" style={{clipPath: `inset(${pc(197 + (1 - ad) * 210)} 0 0 0)`, transformOrigin: `${pc(912)} ${pc(407)}`, transform: `scale(${0.7 + 0.3 * rd}) rotate(${(1 - rd) * 12}deg)`}} />}
      {f >= T_WH && <Capa n="westhill" style={{clipPath: `inset(0 ${pc(CV - xWh)} 0 0)`, transform: `translateY(${(1 - wh) * 1.2}%)`}} />}
      {wh > 0 && wh < 1 && <div style={{position: 'absolute', left: pc(xWh - 4), top: pc(770), width: pc(8), height: pc(200), background: '#fff', borderRadius: 8, boxShadow: '0 0 30px 12px rgba(255,255,255,0.8), 0 0 60px 20px rgba(242,201,76,0.6)'}} />}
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

export const UWFotoPerfil: React.FC<{music?: boolean}> = ({music = true}) => {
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
      {/* efectos (los del video de referencia) */}
      <Sfx at={2} name="ref_swoosh" volume={0.3} />
      <Sfx at={T_U} name="ref_swoosh_short" volume={0.35} />
      <Sfx at={T_U + 3} name="ref_tap" volume={0.6} />
      <Sfx at={T_W} name="ref_swoosh_short" volume={0.35} />
      <Sfx at={T_W + 3} name="ref_tap" volume={0.6} />
      <Sfx at={T_ASTA_I} name="ref_flicker" volume={0.4} />
      <Sfx at={T_ASTA_D} name="ref_flicker_b" volume={0.4} />
      <Sfx at={T_WH} name="ref_swoosh" volume={0.4} />
      <Sfx at={T_NIEVE} name="ref_flicker_v3" volume={0.35} />
      <Sfx at={T_GORRO - 2} name="ref_swoosh" volume={0.4} />
      <Sfx at={T_GORRO + 6} name="ref_click_x2" volume={0.6} />
      <Sfx at={T_GORRO + 7} name="ref_tap" volume={0.6} />
      <Sfx at={T_BRILLO} name="ref_flash_flicker" volume={0.45} />
      <Sfx at={T_CIRC} name="ref_charge_swoosh" volume={0.45} />
      <Sfx at={T_LISTO} name="ref_shutter" volume={0.6} />
      <Sfx at={T_LISTO + 1} name="ref_flash_flicker" volume={0.3} />
      <Sfx at={T_LISTO + 26} name="ref_flicker_b" volume={0.25} />
      {music && (
        <Sequence from={0}>
          <Audio src={staticFile('uwnavidad/musica.wav')} volume={(fr) => interpolate(fr, [0, 6, UW_PERFIL_FRAMES - 24, UW_PERFIL_FRAMES], [0, 0.45, 0.45, 0], clamp)} />
        </Sequence>
      )}
    </AbsoluteFill>
  );
};
