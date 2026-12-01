import React from 'react';
import {AbsoluteFill, Audio, Freeze, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Sfx} from './shots';
import {F, ease, tw} from './theme';

// ---------------------------------------------------------------------------
// Historia/reel navideño (9:16, 15.4 s): el caracal de madera vestido de Santa jala el carrito Westhill con velas
// de pino; se encienden y cierra con "Ya se siente la Navidad". Mismo concepto del video de referencia del
// cliente, armado con cortes de los dos videos de IA que generó (public/navidad, de media/navidad):
//  toma_unica.mp4  (bien al inicio; sus transiciones de cámara se "derriten")
//  stop_motion.mp4 (el carrito entra solo al inicio; el resto bien)
//  1. Cara con esfuerzo jalando      toma_unica 0.0–1.4
//  2. Botas y ruedas                 toma_unica 2.6–4.9
//  3. Plano abierto: jala, se sienta y se encienden las velas   stop_motion 5.8–12.4
//  4. Primer plano sonriendo + "Ya se siente la Navidad"         stop_motion 12.5–15.1
//  5. Cierre: cuadro congelado desenfocado, texto y logo, fundido a negro
// Música original tipo caja de música (sfx/generar_musica_navidad.py ... 15.6 3.7 7.3 12.9); el audio de las
// tomas queda bajito como ambiente.
// ---------------------------------------------------------------------------
const W = 1080;
const H = 1920;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ORO = '#F3D38A';
const A = staticFile('navidad/toma_unica.mp4');
const B = staticFile('navidad/stop_motion.mp4');
const LOGO = staticFile('logos/logo_westhill_blanco_total.png');

type Toma = {src: string; desde: number; dur: number};
const TOMAS: Toma[] = [
  {src: A, desde: 0.0, dur: 42},
  {src: A, desde: 2.6, dur: 69},
  {src: B, desde: 5.8, dur: 198},
  {src: B, desde: 12.5, dur: 78},
];
const T: number[] = [];
let acc = 0;
for (const t of TOMAS) {
  T.push(acc);
  acc += t.dur;
}
const T_FIN = acc; // 387
const FIN_F = 75;
export const NAVIDAD_FRAMES = T_FIN + FIN_F; // 462

const hh = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

const Clip: React.FC<{t: Toma; vol?: number}> = ({t, vol = 0.35}) => (
  <AbsoluteFill style={{background: '#000'}}>
    <OffthreadVideo src={t.src} startFrom={Math.round(t.desde * 30)} volume={(f) => vol * interpolate(f, [0, 3, t.dur - 3, t.dur], [0, 1, 1, 0], clamp)} style={{width: W, height: H, objectFit: 'cover'}} />
  </AbsoluteFill>
);

/** Destellos dorados que flotan (como chispas de las velas) */
const Chispas: React.FC<{n?: number; alpha?: number}> = ({n = 36, alpha = 1}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {Array.from({length: n}).map((_, i) => {
        const x = hh(i) * W + Math.sin(f / 30 + i) * 20;
        const y = ((hh(i + 9) * H - f * (0.8 + hh(i + 4) * 1.6)) % H + H) % H;
        const r = 2 + hh(i + 2) * 4;
        const a = alpha * (0.3 + 0.6 * (0.5 + 0.5 * Math.sin(f / 8 + i * 2.1)));
        return <div key={i} style={{position: 'absolute', left: x, top: y, width: r * 2, height: r * 2, borderRadius: '50%', background: '#FFF1C9', opacity: a, boxShadow: `0 0 ${r * 5}px ${r * 1.5}px rgba(243,211,138,0.7)`}} />;
      })}
    </AbsoluteFill>
  );
};

/** "Ya se siente la / Navidad" palabra por palabra */
const Frase: React.FC<{at: number; top: number}> = ({at, top}) => {
  const f = useCurrentFrame();
  const palabras = ['Ya', 'se', 'siente', 'la'];
  const nav = tw(f, [at + 16, at + 36], [0, 1], ease.out);
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top, textAlign: 'center'}}>
      <div style={{fontFamily: F.serif, fontStyle: 'italic', fontWeight: 600, fontSize: 72, color: '#fff', textShadow: '0 6px 26px rgba(0,0,0,0.75)'}}>
        {palabras.map((p, i) => {
          const q = tw(f, [at + i * 4, at + i * 4 + 14], [0, 1], ease.out);
          return (
            <span key={i} style={{display: 'inline-block', marginRight: 18, opacity: q, transform: `translateY(${(1 - q) * 18}px)`, filter: q < 0.98 ? `blur(${(1 - q) * 8}px)` : undefined}}>
              {p}
            </span>
          );
        })}
      </div>
      <div style={{fontFamily: F.serif, fontStyle: 'italic', fontWeight: 700, fontSize: 170, lineHeight: 1, color: ORO, opacity: nav, transform: `scale(${1.15 - 0.15 * nav})`, filter: nav < 0.98 ? `blur(${(1 - nav) * 12}px)` : undefined, textShadow: '0 0 30px rgba(243,211,138,0.65), 0 8px 30px rgba(0,0,0,0.7)'}}>
        Navidad
      </div>
    </div>
  );
};

/** Texto sobre el primer plano (abajo, con sombra) */
const TextoCU: React.FC = () => {
  const f = useCurrentFrame();
  const sombra = tw(f, [0, 20], [0, 1]);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(20,5,5,0) 50%, rgba(20,5,5,0.75) 100%)', opacity: sombra}} />
      <Frase at={14} top={1380} />
    </AbsoluteFill>
  );
};

/** Cierre: cuadro final congelado y desenfocado, texto, logo y fundido a negro */
const Cierre: React.FC = () => {
  const f = useCurrentFrame();
  const blur = tw(f, [0, 20], [0, 1], ease.inOut);
  const logo = tw(f, [14, 32], [0, 1], ease.out);
  const subir = tw(f, [0, 24], [0, 1], ease.inOut);
  const negro = tw(f, [FIN_F - 14, FIN_F], [0, 1]);
  const ult = TOMAS[3];
  return (
    <AbsoluteFill>
      <Freeze frame={Math.round(ult.desde * 30) + ult.dur - 1}>
        <AbsoluteFill style={{filter: `blur(${16 * blur}px) brightness(${1 - 0.45 * blur})`, transform: `scale(${1 + 0.05 * blur})`}}>
          <OffthreadVideo src={B} muted style={{width: W, height: H, objectFit: 'cover'}} />
        </AbsoluteFill>
      </Freeze>
      <Chispas alpha={blur} />
      {/* la frase sube al centro */}
      <div style={{position: 'absolute', inset: 0, transform: `translateY(${-520 * subir}px)`}}>
        <Frase at={-100} top={1380} />
      </div>
      <div style={{position: 'absolute', left: W / 2 - 60, top: 1130, width: 120, height: 2, background: ORO, opacity: logo * 0.8}} />
      <Img src={LOGO} style={{position: 'absolute', left: W / 2 - 210, top: 1190, width: 420, opacity: logo, transform: `translateY(${(1 - logo) * 24}px)`, filter: 'drop-shadow(0 8px 24px rgba(0,0,0,0.6))'}} />
      <AbsoluteFill style={{background: '#000', opacity: negro}} />
    </AbsoluteFill>
  );
};

export const NavidadCaracal: React.FC<{music?: boolean}> = ({music = true}) => (
  <AbsoluteFill style={{background: '#000'}}>
    {TOMAS.map((t, i) => (
      <Sequence key={i} from={T[i]} durationInFrames={t.dur}>
        <Clip t={t} vol={i === 2 ? 0.3 : 0.35} />
      </Sequence>
    ))}
    {/* chispas cuando se encienden las velas y en el primer plano */}
    <Sequence from={T[2] + 108} durationInFrames={T_FIN - T[2] - 108}>
      <Chispas n={20} alpha={0.6} />
    </Sequence>
    <Sequence from={T[3]} durationInFrames={TOMAS[3].dur}>
      <TextoCU />
    </Sequence>
    <Sequence from={T_FIN} durationInFrames={FIN_F}>
      <Cierre />
    </Sequence>
    {/* viñeta cálida */}
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(25,6,4,0.45) 100%)', pointerEvents: 'none'}} />
    <Sfx at={T[2] + 108} name="ding" volume={0.25} />
    <Sfx at={T[3] + 14} name="whoosh" volume={0.18} />
    {music && <Audio src={staticFile('navidad/musica.wav')} volume={(fr) => interpolate(fr, [0, 6, NAVIDAD_FRAMES - 20, NAVIDAD_FRAMES], [0, 0.8, 0.8, 0], clamp)} />}
  </AbsoluteFill>
);
