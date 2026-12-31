import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ConfetiUW} from './ConfetiUW';
import {F} from './theme';

// ---------------------------------------------------------------------------
// Reel «2026 → 2027» de Universidad Westhill (24 fps, igual que los clips del campus).
// Mecánica de la referencia: el 6 sube y el 7 llega a velocidad constante; al llegar, el 6 se apaga y cambian los textos.
// Detrás, el campus cortado a ritmo: el inicio va a ritmo y lo demás suelto; las fachadas se intercalan con interiores y jardines. Al final todo desaparece y sale el logo.
// Música: scripts/anio2027_musica.py (golpes en 4.75 s y 7.24 s).
// ---------------------------------------------------------------------------
export const ANIO_FPS = 24;
export const ANIO_F = 340;
const LLEGA = 174; // el 7 queda en su lugar (entra la percusión)
const LOGO = 262;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const io = {...clamp, easing: Easing.inOut(Easing.cubic)};
const out = {...clamp, easing: Easing.out(Easing.cubic)};

type Clip = {n: string; de: number; a: number; z?: [number, number]; o?: string; luz?: number};
const CLIPS: Clip[] = [
  {n: '6891', de: 0, a: 24, luz: 1.4},
  {n: '6897', de: 24, a: 54}, // fachada
  {n: '6892', de: 54, a: 84, luz: 1.18},
  {n: '6896', de: 84, a: 114},
  {n: '6900', de: 114, a: 135, luz: 1.08},
  {n: '6893', de: 135, a: 156, z: [1.3, 1.36], o: '100% 45%', luz: 1.38}, // recorte: fuera la cubeta roja
  {n: '6898', de: 156, a: LLEGA}, // fachada
  {n: '6894', de: LLEGA, a: 196, luz: 1.38},
  {n: '6895', de: 196, a: 218, luz: 1.18},
  {n: '6899', de: 218, a: LOGO + 6, z: [1.02, 1.1]}, // fachada con el letrero
];

const Toma: React.FC<{c: Clip}> = ({c}) => {
  const f = useCurrentFrame();
  const [z0, z1] = c.z ?? [1, 1.07];
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <OffthreadVideo muted src={staticFile(`anio2027/${c.n}.mp4`)} style={{width: '100%', height: '100%', objectFit: 'cover', transformOrigin: c.o ?? '50% 50%', transform: `scale(${interpolate(f, [0, c.a - c.de], [z0, z1])})`, filter: `brightness(${c.luz ?? 1}) contrast(1.06) saturate(1.05)`}} />
    </AbsoluteFill>
  );
};

// métricas de los números de Anton (en em)
const ALTO = 0.861;
const PASO = 0.93; // separación vertical entre el 6 y el 7

export const Anio2027: React.FC<{music?: boolean; confeti?: boolean}> = ({music = true, confeti = false}) => {
  const f = useCurrentFrame();
  const {width: W, height: H} = useVideoConfig();
  const em = W * 0.2; // tamaño de letra
  const chico = em * 0.155;
  const cifra: React.CSSProperties = {fontFamily: F.display, fontSize: em, lineHeight: 1, whiteSpace: 'pre', display: 'block'};
  const texto: React.CSSProperties = {position: 'absolute', left: em * 0.02, whiteSpace: 'nowrap', fontFamily: F.recta, fontWeight: 800, fontSize: chico, lineHeight: 1, letterSpacing: '-0.015em', wordSpacing: '0.06em'};
  const rueda = interpolate(f, [5, LLEGA], [0, 1], clamp);
  const cambio = interpolate(f, [LLEGA + 1, LLEGA + 10], [0, 1], io); // el 6 se apaga
  const viejo = interpolate(f, [LLEGA, LLEGA + 4], [1, 0], clamp); // textos: sale uno y entra el otro, sin encimarse
  const nuevo = interpolate(f, [LLEGA + 5, LLEGA + 13], [0, 1], out);
  const fuera = interpolate(f, [LOGO - 14, LOGO], [1, 0], io);
  const lg = interpolate(f, [LOGO - 2, LOGO + 18], [0, 1], out);
  const fin = interpolate(f, [ANIO_F - 26, ANIO_F - 3], [1, 0], io);
  const golpe = interpolate(f, [LLEGA, LLEGA + 3, LLEGA + 16], [1, 1.035, 1], io);
  const anchoLogo = W * 0.68;
  return (
    <AbsoluteFill style={{background: '#05070b'}}>
      <AbsoluteFill style={{opacity: fuera, filter: fuera < 1 ? `blur(${(1 - fuera) * 18}px)` : undefined, transform: `scale(${1 + 0.05 * (1 - fuera)})`}}>
        {CLIPS.map((c) => (
          <Sequence key={c.n} from={c.de} durationInFrames={c.a - c.de}>
            <Toma c={c} />
          </Sequence>
        ))}
        <AbsoluteFill style={{background: 'rgba(5,9,18,0.40)'}} />
        <AbsoluteFill style={{background: 'radial-gradient(75% 42% at 50% 50%, rgba(5,9,18,0.34) 0%, rgba(5,9,18,0) 100%)'}} />
      </AbsoluteFill>
      {confeti && fuera > 0 && <AbsoluteFill style={{opacity: fuera}}><ConfetiUW f={f - LLEGA} capa="atras" /></AbsoluteFill>}
      {fuera > 0 && (
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', opacity: fuera, transform: `scale(${golpe * (1 - 0.05 * (1 - fuera))})`, color: '#fff', filter: 'drop-shadow(0 3px 16px rgba(0,0,0,0.4))'}}>
          <div style={{position: 'relative', display: 'flex', height: em}}>
            <span style={cifra}>202</span>
            <span style={{...cifra, position: 'relative'}}>
              <span style={{display: 'block', opacity: 1 - cambio, transform: `translateY(${-rueda * PASO}em)`}}>6</span>
              <span style={{position: 'absolute', left: 0, top: 0, transform: `translateY(${(1 - rueda) * PASO}em)`}}>7</span>
            </span>
            <div style={{...texto, bottom: em * (0.5 + ALTO / 2 + 0.06), opacity: viejo}}>365/365</div>
            <div style={{...texto, bottom: em * (0.5 + ALTO / 2 + 0.06), opacity: nuevo}}>1/365 BIENVENIDO</div>
            <div style={{...texto, top: em * (0.5 + ALTO / 2 + 0.06), opacity: nuevo}}>UN NUEVO COMIENZO</div>
          </div>
        </AbsoluteFill>
      )}
      {confeti && fuera > 0 && <AbsoluteFill style={{opacity: fuera}}><ConfetiUW f={f - LLEGA} capa="frente" /></AbsoluteFill>}
      {lg > 0 && (
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', opacity: lg * fin}}>
          <Img src={staticFile('logos/logo_westhill_blanco_total.png')} style={{width: anchoLogo, transform: `scale(${interpolate(f, [LOGO - 2, ANIO_F], [0.95, 1.02], out)})`}} />
        </AbsoluteFill>
      )}
      {music && <Audio src={staticFile('anio2027/musica.wav')} />}
    </AbsoluteFill>
  );
};
