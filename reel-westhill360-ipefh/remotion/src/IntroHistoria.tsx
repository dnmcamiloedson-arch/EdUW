import React from 'react';
import {AbsoluteFill, Img, interpolate, OffthreadVideo, staticFile, useCurrentFrame} from 'remotion';
import {ScriptWord} from './components';
import {Sfx} from './shots';
import {C, F, ease, tw} from './theme';

// ---------------------------------------------------------------------------
// Intro corta (3.2 s) para la historia de apertura de la Experiencia Westhill de Medicina.
// Misma familia que la intro del reel (ExpWesthillReel.tsx) pero compacta y distinta:
// electrocardiograma con latido → "¡Empezó la" en manuscrita neón → EXPERIENCIA letra por letra →
// WESTHILL gigante con el video dentro de las letras → zoom a través de las letras hacia la primera toma.
// Al terminar, la toma queda a pantalla completa en `desde + INTRO_HIST_F/30` s: la siguiente toma debe
// arrancar ahí con enter 'none' para que el corte sea invisible.
// ---------------------------------------------------------------------------
const W = 1080;
const H = 1920;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const CIAN = '#7FD3FF';
const AMARILLO = '#F2C94C';
const LOGO = staticFile('logos/logo_westhill_blanco_total.png');

export const INTRO_HIST_F = 96;

const ECG_Y = 560;
const ECG: [number, number][] = [
  [-40, 0], [280, 0], [310, -26], [340, 0], [390, 0], [415, 36], [460, -230], [505, 110], [535, 0], [590, 0], [630, -44], [680, 0], [1120, 0],
];
const ECG_PATH = ECG.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${ECG_Y + y}`).join(' ');
const ECG_LEN = ECG.reduce((a, p, i) => (i ? a + Math.hypot(p[0] - ECG[i - 1][0], p[1] - ECG[i - 1][1]) : 0), 0);
const PICO = 12;

export const IntroHistoria: React.FC<{clip: string; desde: number; arriba?: string; abajo?: string}> = ({
  clip,
  desde,
  arriba = '¡Empezó la',
  abajo = 'UN DÍA COMO ESTUDIANTE',
}) => {
  const f = useCurrentFrame();
  const traza = interpolate(f, [0, 24], [0, 1], {...clamp, easing: ease.inOut});
  const ecgSale = tw(f, [30, 42], [0, 1], ease.in);
  const onda = (k: number) => tw(f, [PICO + k * 5, PICO + 34 + k * 5], [0, 1], ease.out);
  const logo = tw(f, [2, 18], [0, 1], ease.out);
  const linea = tw(f, [36, 52], [0, 1], ease.out);
  const west = tw(f, [40, 56], [0, 1], ease.out);
  const sub = tw(f, [50, 62], [0, 1], ease.out);
  const zoom = interpolate(f, [64, 92], [1, 9], {...clamp, easing: (t) => t * t * t});
  const resto = 1 - tw(f, [62, 74], [0, 1]);
  const lleno = tw(f, [72, 90], [0, 1], ease.inOut);
  const textY = 1010;
  const base = textY + 84;
  const tf = `translate(540 ${textY}) scale(${zoom * (0.9 + 0.1 * west)}) translate(-540 ${-textY})`;
  const video = <OffthreadVideo src={staticFile(`proxies/${clip}.mp4`)} startFrom={Math.round(desde * 30)} muted style={{width: W, height: H, objectFit: 'cover'}} />;
  return (
    <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 40%, #1E4F84 0%, ${C.marino} 62%, #070F1D 100%)`, overflow: 'hidden'}}>
      {/* rejilla que se desplaza */}
      <AbsoluteFill style={{opacity: 0.12 * resto, backgroundImage: 'linear-gradient(rgba(127,211,255,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(127,211,255,0.6) 1px, transparent 1px)', backgroundSize: '90px 90px', backgroundPosition: `0 ${f * 1.2}px`}} />
      {/* cruces médicas */}
      {Array.from({length: 14}).map((_, i) => {
        const x = ((i * 397) % 1000) + 40;
        const y = ((i * 613 + f * (2 + (i % 3))) % 2100) - 100;
        const s = 16 + (i % 4) * 8;
        return (
          <div key={i} style={{position: 'absolute', left: x, top: H - y, width: s, height: s, opacity: 0.18 * resto}}>
            <div style={{position: 'absolute', left: s * 0.36, top: 0, width: s * 0.28, height: s, background: CIAN}} />
            <div style={{position: 'absolute', top: s * 0.36, left: 0, height: s * 0.28, width: s, background: CIAN}} />
          </div>
        );
      })}
      {/* ondas del latido */}
      {[0, 1, 2].map((k) => (
        <div key={k} style={{position: 'absolute', left: 460 - 560 * onda(k), top: ECG_Y - 230 - 560 * onda(k), width: 1120 * onda(k), height: 1120 * onda(k), borderRadius: '50%', border: `3px solid ${CIAN}`, opacity: (1 - onda(k)) * 0.6 * (f > PICO + k * 5 ? 1 : 0)}} />
      ))}
      {/* electrocardiograma */}
      <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: 1 - ecgSale}}>
        <path d={ECG_PATH} fill="none" stroke={CIAN} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" strokeDasharray={ECG_LEN} strokeDashoffset={ECG_LEN * (1 - traza)} style={{filter: 'drop-shadow(0 0 14px rgba(127,211,255,0.9))'}} />
      </svg>
      <Img src={LOGO} style={{position: 'absolute', left: W / 2 - 160, top: 200, width: 320, opacity: logo * resto, transform: `translateY(${(1 - logo) * -20}px)`}} />
      {/* "¡Empezó la" manuscrita neón */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 640, textAlign: 'center', opacity: resto}}>
        <ScriptWord text={arriba} start={22} size={118} neon tilt={-5} dur={12} />
      </div>
      {/* EXPERIENCIA letra por letra */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 830, textAlign: 'center', opacity: resto}}>
        {'EXPERIENCIA'.split('').map((l, i) => {
          const q = tw(f, [30 + i * 1.2, 42 + i * 1.2], [0, 1], ease.out);
          return (
            <span key={i} style={{display: 'inline-block', fontFamily: F.sans, fontWeight: 800, fontSize: 64, letterSpacing: 18, color: '#fff', opacity: q, transform: `translateY(${(1 - q) * 40}px)`}}>
              {l}
            </span>
          );
        })}
        <div style={{margin: '8px auto 0', width: 560 * linea, height: 3, background: `linear-gradient(90deg, rgba(242,201,76,0), ${AMARILLO}, rgba(242,201,76,0))`}} />
      </div>
      {/* WESTHILL con la toma dentro de las letras */}
      <svg width={0} height={0} style={{position: 'absolute'}}>
        <defs>
          <clipPath id="letrasHistoria" clipPathUnits="userSpaceOnUse">
            <text x={540} y={base} textAnchor="middle" fontFamily={F.display} fontSize={232} letterSpacing={4} transform={tf}>
              WESTHILL
            </text>
          </clipPath>
        </defs>
      </svg>
      <AbsoluteFill style={{clipPath: 'url(#letrasHistoria)', opacity: west}}>
        {video}
        <AbsoluteFill style={{background: 'rgba(39,99,154,0.22)'}} />
      </AbsoluteFill>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: west * resto}}>
        <text x={540} y={base} textAnchor="middle" fontFamily={F.display} fontSize={232} letterSpacing={4} transform={tf} fill="none" stroke="rgba(255,255,255,0.9)" strokeWidth={3}>
          WESTHILL
        </text>
      </svg>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1170, textAlign: 'center', fontFamily: F.sans, fontWeight: 600, fontSize: 38, letterSpacing: 10, color: 'rgba(255,255,255,0.9)', opacity: sub * resto, transform: `translateY(${(1 - sub) * 20}px)`}}>
        {abajo}
      </div>
      {/* la toma llena la pantalla al terminar el zoom */}
      <AbsoluteFill style={{opacity: lleno}}>{video}</AbsoluteFill>
      <Sfx at={1} name="digital" volume={0.35} />
      <Sfx at={PICO} name="pop" volume={0.5} />
      <Sfx at={22} name="flicker" volume={0.35} />
      <Sfx at={42} name="impact" volume={0.45} />
      <Sfx at={62} name="whoosh_largo" volume={0.45} />
    </AbsoluteFill>
  );
};
