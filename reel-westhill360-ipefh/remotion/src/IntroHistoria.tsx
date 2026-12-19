import React from 'react';
import {AbsoluteFill, interpolate, OffthreadVideo, staticFile, useCurrentFrame} from 'remotion';
import {ScriptWord} from './components';
import {Sfx} from './shots';
import {C, F, ease, tw} from './theme';

// ---------------------------------------------------------------------------
// Intro corta (3 s) para la historia de apertura de la Experiencia Westhill de Medicina.
// Distinta a la del reel (nada de electrocardiograma ni letras con video):
//  1. Tres franjas verticales de video (tres tomas distintas) entran alternando arriba/abajo, tintadas de azul.
//  2. Al centro: pastilla "● EN VIVO", cinta azul inclinada "¡EMPEZÓ LA", "Experiencia" en manuscrita neón
//     y WESTHILL que cae letra por letra.
//  3. El texto sale y la franja central se abre a pantalla completa: es la primera toma de la historia.
// La toma central queda a pantalla completa en `desde + INTRO_HIST_F/30` s: la siguiente toma debe arrancar
// ahí con enter 'none' para que el corte sea invisible.
// ---------------------------------------------------------------------------
const W = 1080;
const H = 1920;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ROJO = '#E5383B';

export const INTRO_HIST_F = 90;

type Franja = {clip: string; desde: number};

const Video: React.FC<{c: Franja}> = ({c}) => (
  <OffthreadVideo src={staticFile(`proxies/${c.clip}.mp4`)} startFrom={Math.round(c.desde * 30)} muted style={{width: W, height: H, objectFit: 'cover'}} />
);

export const IntroHistoria: React.FC<{izq: Franja; centro: Franja; der: Franja; arriba?: string}> = ({izq, centro, der, arriba = '¡EMPEZÓ LA'}) => {
  const f = useCurrentFrame();
  const fw = W / 3;
  // entrada de las franjas (izq y der desde arriba, centro desde abajo)
  const e = (k: number) => tw(f, [k * 3, k * 3 + 16], [0, 1], ease.out);
  // apertura de la franja central y salida de las laterales
  const abre = tw(f, [62, 86], [0, 1], ease.inOut);
  const sale = tw(f, [60, 74], [0, 1], ease.in);
  const tinte = 1 - tw(f, [64, 84], [0, 1]);
  const lado = (x: number, desdeArriba: boolean, k: number, c: Franja, dir: number) => (
    <AbsoluteFill style={{clipPath: `inset(0 ${W - x - fw}px 0 ${x}px)`, transform: `translate(${dir * abre * fw}px, ${(1 - e(k)) * (desdeArriba ? -H : H)}px)`}}>
      <Video c={c} />
      <AbsoluteFill style={{background: 'rgba(14,32,60,0.62)'}} />
    </AbsoluteFill>
  );
  const ci = fw * (1 - abre); // recorte lateral de la franja central
  // textos
  const pill = tw(f, [14, 24], [0, 1], ease.back);
  const cinta = tw(f, [18, 30], [0, 1], ease.out);
  const texto = 1 - sale;
  const blurSale = sale * 14;
  return (
    <AbsoluteFill style={{background: C.marino, overflow: 'hidden'}}>
      {lado(0, true, 0, izq, -1)}
      {lado(2 * fw, true, 2, der, 1)}
      <AbsoluteFill style={{clipPath: `inset(0 ${ci}px 0 ${ci}px)`, transform: `translateY(${(1 - e(1)) * H}px)`}}>
        <Video c={centro} />
        <AbsoluteFill style={{background: `rgba(14,32,60,${0.62 * tinte})`}} />
      </AbsoluteFill>
      {/* divisiones blancas entre franjas */}
      {[fw, 2 * fw].map((x, i) => (
        <div key={i} style={{position: 'absolute', top: 0, bottom: 0, left: x - 3 + (i ? 1 : -1) * abre * fw, width: 6, background: '#fff', opacity: 0.9 * (1 - sale), transform: `scaleY(${tw(f, [8, 24], [0, 1], ease.out)})`, transformOrigin: i ? '50% 100%' : '50% 0%'}} />
      ))}
      {/* viñeta central para que el texto se lea */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 34% at 50% 50%, rgba(8,18,36,0.55) 0%, rgba(8,18,36,0) 100%)', opacity: texto}} />
      <AbsoluteFill style={{opacity: texto, filter: `blur(${blurSale}px)`, transform: `scale(${1 + sale * 0.12})`}}>
        {/* pastilla EN VIVO */}
        <div style={{position: 'absolute', left: 0, right: 0, top: 640, display: 'flex', justifyContent: 'center'}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 14, padding: '12px 30px', borderRadius: 40, background: '#fff', boxShadow: '0 10px 30px rgba(0,0,0,0.35)', transform: `scale(${pill})`}}>
            <div style={{width: 22, height: 22, borderRadius: 11, background: ROJO, opacity: Math.floor(f / 8) % 2 === 0 ? 1 : 0.35, boxShadow: `0 0 12px ${ROJO}`}} />
            <span style={{fontFamily: F.sans, fontWeight: 800, fontSize: 34, letterSpacing: 4, color: C.marino}}>EN VIVO</span>
          </div>
        </div>
        {/* cinta azul inclinada */}
        <div style={{position: 'absolute', left: 0, right: 0, top: 760, display: 'flex', justifyContent: 'center', transform: 'rotate(-4deg)'}}>
          <div style={{background: C.azul, padding: '10px 44px 14px', boxShadow: '0 14px 36px rgba(0,0,0,0.4)', clipPath: `inset(0 ${(1 - cinta) * 100}% 0 0)`}}>
            <span style={{fontFamily: F.sans, fontWeight: 900, fontSize: 92, letterSpacing: 2, color: '#fff'}}>{arriba}</span>
          </div>
        </div>
        {/* Experiencia (manuscrita neón) */}
        <div style={{position: 'absolute', left: 0, right: 0, top: 890, textAlign: 'center'}}>
          <ScriptWord text="Experiencia" start={28} size={170} neon tilt={-5} dur={12} />
        </div>
        {/* WESTHILL letra por letra */}
        <div style={{position: 'absolute', left: 0, right: 0, top: 1100, textAlign: 'center'}}>
          {'WESTHILL'.split('').map((l, i) => {
            const q = tw(f, [38 + i * 1.6, 48 + i * 1.6], [0, 1], ease.back);
            return (
              <span key={i} style={{display: 'inline-block', fontFamily: F.display, fontSize: 210, lineHeight: 1, letterSpacing: 6, color: '#fff', textShadow: '0 10px 30px rgba(0,0,0,0.5)', opacity: interpolate(q, [0, 0.3], [0, 1], clamp), transform: `translateY(${(1 - q) * -120}px)`}}>
                {l}
              </span>
            );
          })}
        </div>
      </AbsoluteFill>
      <Sfx at={0} name="whoosh" volume={0.5} />
      <Sfx at={14} name="pop" volume={0.5} />
      <Sfx at={18} name="swipe" volume={0.45} />
      <Sfx at={28} name="flicker" volume={0.35} />
      <Sfx at={40} name="taps" volume={0.4} />
      <Sfx at={60} name="whoosh_largo" volume={0.45} />
    </AbsoluteFill>
  );
};
