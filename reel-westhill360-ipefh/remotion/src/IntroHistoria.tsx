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

// ---------------------------------------------------------------------------
// Separador "¡Comienza el recorrido!" (5 s), historia sola entre la Master Class y las paradas del recorrido.
// Fondo azul con calles de mapa que se desplazan, una ruta punteada que se dibuja hasta un pin que cae y rebota,
// y el título con "Recorrido" en manuscrita neón.
// ---------------------------------------------------------------------------
export const RECORRIDO_F = 150;
const RUTA = 'M -40 1960 C 160 1840, 120 1700, 330 1700 S 520 1700, 540 1520';
const RUTA_LEN = 900; // aproximada (dasharray)
const PIN_X = 540;
const PIN_Y = 1500; // punta del pin (abajo; el título va arriba para que la ruta no lo cruce)

export const InicioRecorrido: React.FC<{titulo?: string; script?: string; pie?: string}> = ({titulo = '¡Comienza el', script = 'Recorrido!', pie = 'ACOMPÁÑANOS'}) => {
  const f = useCurrentFrame();
  const fondo = tw(f, [0, 10], [0, 1]);
  const ruta = interpolate(f, [4, 40], [0, 1], {...clamp, easing: ease.inOut});
  const pinT = tw(f, [34, 52], [0, 1], ease.back);
  const onda = (k: number) => tw(f, [50 + k * 7, 86 + k * 7], [0, 1], ease.out);
  const t1 = tw(f, [50, 64], [0, 1], ease.out);
  const pie_ = tw(f, [82, 96], [0, 1], ease.out);
  const sale = tw(f, [RECORRIDO_F - 14, RECORRIDO_F], [0, 1], ease.in);
  const flota = Math.sin(f / 10) * 6 * pinT;
  return (
    <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 38%, ${C.azulClaro} 0%, ${C.azul} 45%, ${C.marino} 100%)`, opacity: fondo, overflow: 'hidden'}}>
      {/* calles del mapa */}
      <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: 0.16, transform: `translateY(${f * 0.8}px) rotate(-8deg) scale(1.3)`}}>
        {Array.from({length: 16}).map((_, i) => (
          <line key={`h${i}`} x1={-200} x2={W + 200} y1={i * 150 - 200} y2={i * 150 - 200 + (i % 3) * 30} stroke="#fff" strokeWidth={i % 4 === 0 ? 10 : 3} />
        ))}
        {Array.from({length: 10}).map((_, i) => (
          <line key={`v${i}`} y1={-300} y2={H + 300} x1={i * 140 - 100} x2={i * 140 - 100 + (i % 2) * 60} stroke="#fff" strokeWidth={i % 3 === 0 ? 10 : 3} />
        ))}
      </svg>
      {/* ruta punteada (máscara que la va descubriendo) */}
      <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: 1 - sale}}>
        <defs>
          <mask id="rutaMask">
            <path d={RUTA} fill="none" stroke="#fff" strokeWidth={30} strokeDasharray={RUTA_LEN} strokeDashoffset={RUTA_LEN * (1 - ruta)} />
          </mask>
        </defs>
        <path d={RUTA} fill="none" stroke={AMARILLO_R} strokeWidth={12} strokeLinecap="round" strokeDasharray="2 34" mask="url(#rutaMask)" style={{filter: `drop-shadow(0 0 10px ${AMARILLO_R})`}} />
      </svg>
      {/* ondas del pin */}
      {[0, 1].map((k) => (
        <div key={k} style={{position: 'absolute', left: PIN_X - 200 * onda(k), top: PIN_Y - 40 * onda(k), width: 400 * onda(k), height: 80 * onda(k), borderRadius: '50%', border: `4px solid ${AMARILLO_R}`, opacity: (1 - onda(k)) * (f > 50 + k * 7 ? 0.8 : 0)}} />
      ))}
      {/* pin */}
      <svg width={180} height={240} viewBox="0 0 24 32" style={{position: 'absolute', left: PIN_X - 90, top: PIN_Y - 240 + flota - (1 - pinT) * 500, opacity: Math.min(1, pinT * 3) * (1 - sale), filter: 'drop-shadow(0 14px 20px rgba(0,0,0,0.4))'}}>
        <path d="M12 0C5.4 0 0 5.2 0 11.7 0 20.4 12 32 12 32s12-11.6 12-20.3C24 5.2 18.6 0 12 0z" fill="#fff" />
        <circle cx={12} cy={11.5} r={6.2} fill={C.azul} />
        <circle cx={12} cy={11.5} r={2.6} fill={AMARILLO_R} />
      </svg>
      {/* título */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 560, textAlign: 'center', opacity: 1 - sale, transform: `scale(${1 + sale * 0.1})`, filter: `blur(${sale * 10}px)`}}>
        <div style={{display: 'inline-block', fontFamily: F.sans, fontWeight: 800, fontSize: 30, letterSpacing: 8, color: CIAN_R, padding: '8px 26px', border: `3px solid ${CIAN_R}`, borderRadius: 40, opacity: t1, transform: `translateY(${(1 - t1) * 20}px)`}}>
          EXPERIENCIA WESTHILL
        </div>
        <div style={{marginTop: 34, fontFamily: F.sans, fontWeight: 900, fontSize: 104, lineHeight: 1, color: '#fff', textShadow: '0 8px 26px rgba(0,0,0,0.35)', clipPath: `inset(-20% ${(1 - tw(f, [56, 70], [0, 1], ease.out)) * 100}% -20% 0)`}}>{titulo}</div>
        <div style={{marginTop: -6}}>
          <ScriptWord text={script} start={66} size={210} neon tilt={-5} dur={14} color={AMARILLO_R} />
        </div>
        <div style={{marginTop: 22, fontFamily: F.sans, fontWeight: 700, fontSize: 38, letterSpacing: 12, color: 'rgba(255,255,255,0.92)', opacity: pie_, transform: `translateY(${(1 - pie_) * 18}px)`}}>{pie}</div>
      </div>
      <Sfx at={4} name="whoosh" volume={0.45} />
      <Sfx at={42} name="pop" volume={0.6} />
      <Sfx at={56} name="swipe" volume={0.4} />
      <Sfx at={66} name="flicker" volume={0.45} />
      <Sfx at={84} name="click" volume={0.35} />
      <Sfx at={RECORRIDO_F - 14} name="whoosh_largo" volume={0.4} />
    </AbsoluteFill>
  );
};
const AMARILLO_R = '#F2C94C';
const CIAN_R = '#9FDcFF';
