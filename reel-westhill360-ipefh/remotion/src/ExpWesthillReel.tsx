import React from 'react';
import {AbsoluteFill, Audio, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Grain} from './components';
import {Item, S, Section, sectionDur, SectionsPlayer} from './Reel';
import {Sfx} from './shots';
import {C, F, SAFE_X, ease, tw} from './theme';

// ---------------------------------------------------------------------------
// Reel final de la Experiencia Westhill (conferencia + recorrido), 9:16, 57 s. Distinto a las historias:
//  1. Intro con motion graphics (6 s): línea de electrocardiograma que se dibuja, latido con ondas, "EXPERIENCIA"
//     y "WESTHILL" gigante con video dentro de las letras; zoom a través de las letras hacia la primera toma.
//  2. Siete capítulos numerados (6 s c/u) con barra de progreso arriba y rótulo "01 · Conferencia" abajo.
//  3. CTA (9 s): "¿Te quedaste con ganas de más?", barra de navegador que escribe uw.edu.mx con clic, y
//     "síguenos en redes sociales" con campana; logo arriba y fundido a negro.
// Música original cinematográfica a 120 BPM (1 compás = 60 cuadros), acorde final al empezar el CTA:
//   python3 sfx/generar_musica_emotiva.py remotion/public/expw/reel.wav 1 3 20 24 9.5 2
// Clips: public/proxies/expw (los mismos de las historias, ExpWesthillHistorias.tsx).
// ---------------------------------------------------------------------------
const W = 1080;
const H = 1920;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const CIAN = '#7FD3FF';
const AMARILLO = '#F2C94C';
const LOGO = staticFile('logos/logo_westhill_blanco_total.png');
const v = (n: string) => `expw/IMG_${n}`;

export const INTRO_F = 180;
export const CTA_F = 270;

// ---------------------------------------------------------------------------
// Capítulos
// ---------------------------------------------------------------------------
type Cap = {titulo: string; sub: string; tomas: Item[]};
const sh = (n: string, desde: number, cuadros: number, e: Parameters<typeof S>[3]) => S(v(n), desde, cuadros / 30, e);
const CAPS: Cap[] = [
  {titulo: 'Conferencia', sub: 'el inicio de la experiencia', tomas: [sh('4908', 1.8, 60, 'zoom'), sh('4907', 0.8, 45, 'whipL'), sh('4909', 1.5, 45, 'whipR'), sh('4904', 0.6, 30, 'zoom')]},
  {titulo: 'Master Class', sub: 'Dr. Juan José Loera Pineda', tomas: [sh('4914', 0.8, 60, 'card'), sh('4915', 1.2, 45, 'whipL'), sh('4918', 1.5, 30, 'zoom'), sh('4921', 2.1, 45, 'whipR')]},
  {titulo: 'Hospital Westhill', sub: 'de simulación', tomas: [sh('4925', 0.3, 45, 'card'), sh('4928', 0.4, 45, 'whipL'), sh('4934', 0.6, 30, 'zoom'), sh('4952', 0.8, 60, 'whipR')]},
  {titulo: 'Taller de suturas', sub: 'manos a la obra', tomas: [sh('4944', 0.3, 45, 'card'), sh('4939', 0.5, 30, 'whipL'), sh('4943', 0.5, 30, 'zoom'), sh('4960', 2.5, 45, 'whipR'), sh('4961', 1.0, 30, 'zoom')]},
  {titulo: 'Laboratorios', sub: 'ciencia de cerca', tomas: [sh('4966', 0.4, 45, 'card'), sh('4970', 0.2, 60, 'whipL'), sh('4971', 0.8, 75, 'zoom')]},
  {titulo: 'Laboratorio de Anatomía', sub: 'aprender haciendo', tomas: [sh('4978', 0.3, 60, 'card'), sh('4986', 1.2, 45, 'whipL'), sh('4985', 1.8, 30, 'zoom'), sh('4993', 0.6, 45, 'whipR')]},
  {titulo: 'Alberca y Gimnasio', sub: 'deporte en Westhill', tomas: [sh('4977', 0.5, 60, 'card'), sh('4974', 0.4, 45, 'whipL'), sh('4973', 1.6, 75, 'zoom')]},
];
const CAP_F = 180;
const SECCIONES: Section[] = CAPS.map((c, i) => ({name: `cap${i + 1}`, shade: true, items: c.tomas, overlay: <Rotulo n={i + 1} titulo={c.titulo} sub={c.sub} />}));
const T_CAPS = INTRO_F;
const T_CTA = T_CAPS + SECCIONES.reduce((a, s) => a + sectionDur(s), 0);
export const EXPW_REEL_FRAMES = T_CTA + CTA_F;

/** Rótulo de capítulo: número grande con contorno, título y subtítulo; entra con una cortina y sale */
export function Rotulo({n, titulo, sub}: {n: number; titulo: string; sub: string}) {
  const f = useCurrentFrame();
  const a = tw(f, [4, 20], [0, 1], ease.out);
  const b = tw(f, [10, 26], [0, 1], ease.out);
  const s = tw(f, [CAP_F - 70, CAP_F - 56], [0, 1], ease.in);
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(8,18,36,0) 55%, rgba(8,18,36,0.75) 100%)', opacity: 1 - s}} />
      <div style={{position: 'absolute', left: SAFE_X, right: SAFE_X, top: 1330, opacity: 1 - s, transform: `translateY(${s * 30}px)`}}>
        <div style={{display: 'flex', alignItems: 'flex-end', gap: 22}}>
          <div style={{fontFamily: F.display, fontSize: 190, lineHeight: 0.8, color: 'transparent', WebkitTextStroke: `3px ${AMARILLO}`, clipPath: `inset(${(1 - a) * 100}% 0 0 0)`}}>{String(n).padStart(2, '0')}</div>
          <div style={{paddingBottom: 8, clipPath: `inset(0 ${(1 - b) * 100}% 0 0)`}}>
            <div style={{fontFamily: F.sans, fontWeight: 700, fontSize: 26, letterSpacing: 6, color: CIAN}}>EXPERIENCIA WESTHILL</div>
            <div style={{fontFamily: F.sans, fontWeight: 900, fontSize: titulo.length > 14 ? 60 : 72, lineHeight: 1.02, color: '#fff', textShadow: '0 6px 24px rgba(0,0,0,0.5)'}}>{titulo}</div>
          </div>
        </div>
        <div style={{marginTop: 14, height: 4, width: `${b * 100}%`, background: `linear-gradient(90deg, ${AMARILLO}, rgba(242,201,76,0))`, borderRadius: 2}} />
        <div style={{marginTop: 12, fontFamily: F.sans, fontWeight: 600, fontSize: 36, color: 'rgba(255,255,255,0.92)', opacity: tw(f, [20, 34], [0, 1]), transform: `translateX(${(1 - tw(f, [20, 34], [0, 1], ease.out)) * -30}px)`}}>{sub}</div>
      </div>
    </AbsoluteFill>
  );
}

/** Barra de progreso de los 7 capítulos (arriba) */
const Progreso: React.FC = () => {
  const f = useCurrentFrame();
  const entra = tw(f, [0, 15], [0, 1], ease.out);
  const sale = tw(f, [T_CTA - T_CAPS - 10, T_CTA - T_CAPS], [0, 1]);
  const gap = 10;
  const w = (W - 2 * SAFE_X - gap * (CAPS.length - 1)) / CAPS.length;
  return (
    <div style={{position: 'absolute', left: SAFE_X, top: 150, display: 'flex', gap, opacity: entra * (1 - sale)}}>
      {CAPS.map((_, i) => {
        const p = interpolate(f, [i * CAP_F, (i + 1) * CAP_F], [0, 1], clamp);
        return (
          <div key={i} style={{width: w, height: 6, borderRadius: 3, background: 'rgba(255,255,255,0.3)', overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.3)'}}>
            <div style={{width: `${p * 100}%`, height: '100%', background: '#fff'}} />
          </div>
        );
      })}
    </div>
  );
};

// ---------------------------------------------------------------------------
// 1. Intro con motion graphics
// ---------------------------------------------------------------------------
const ECG_Y = 600;
// trazo de electrocardiograma (x, y relativo a ECG_Y)
const ECG: [number, number][] = [
  [-40, 0], [300, 0], [330, -30], [360, 0], [400, 0], [425, 40], [470, -260], [515, 120], [545, 0], [600, 0], [640, -50], [690, 0], [1120, 0],
];
const ECG_PATH = ECG.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${ECG_Y + y}`).join(' ');
const ECG_LEN = ECG.reduce((a, p, i) => (i ? a + Math.hypot(p[0] - ECG[i - 1][0], p[1] - ECG[i - 1][1]) : 0), 0);
export const PICO = 22; // cuadro en que el trazo pasa por el pico

export const Intro: React.FC<{clip?: string}> = ({clip = 'expw/IMG_4921'}) => {
  const f = useCurrentFrame();
  const traza = interpolate(f, [0, 40], [0, 1], {...clamp, easing: ease.inOut});
  const ecgSale = tw(f, [50, 66], [0, 1], ease.in);
  const onda = (k: number) => tw(f, [PICO + k * 6, PICO + 40 + k * 6], [0, 1], ease.out);
  const exp = tw(f, [44, 62], [0, 1], ease.out);
  const west = tw(f, [56, 76], [0, 1], ease.out);
  const sub = tw(f, [78, 96], [0, 1], ease.out);
  const logo = tw(f, [8, 26], [0, 1], ease.out);
  // zoom a través de las letras
  const zoom = interpolate(f, [138, 178], [1, 9], {...clamp, easing: (t) => t * t * t});
  const lleno = tw(f, [150, 172], [0, 1], ease.inOut);
  const resto = 1 - tw(f, [136, 150], [0, 1]);
  const textY = 1000; // centro vertical de WESTHILL (y del zoom)
  const base = textY + 84; // línea base del texto
  const tf = `translate(540 ${textY}) scale(${zoom * (0.9 + 0.1 * west)}) translate(-540 ${-textY})`;
  return (
    <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 42%, #1E4F84 0%, ${C.marino} 60%, #070F1D 100%)`, overflow: 'hidden'}}>
      {/* rejilla tenue que se desplaza */}
      <AbsoluteFill style={{opacity: 0.12 * resto, backgroundImage: 'linear-gradient(rgba(127,211,255,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(127,211,255,0.6) 1px, transparent 1px)', backgroundSize: '90px 90px', backgroundPosition: `0 ${f * 0.8}px`}} />
      {/* cruces médicas flotando */}
      {Array.from({length: 14}).map((_, i) => {
        const x = ((i * 397) % 1000) + 40;
        const y = ((i * 613 + f * (1 + (i % 3) * 0.5)) % 2100) - 100;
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
        <div key={k} style={{position: 'absolute', left: 470 - 600 * onda(k), top: ECG_Y - 260 - 600 * onda(k), width: 1200 * onda(k), height: 1200 * onda(k), borderRadius: '50%', border: `3px solid ${CIAN}`, opacity: (1 - onda(k)) * 0.6 * (f > PICO + k * 6 ? 1 : 0)}} />
      ))}
      {/* electrocardiograma */}
      <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: 1 - ecgSale}}>
        <path d={ECG_PATH} fill="none" stroke={CIAN} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" strokeDasharray={ECG_LEN} strokeDashoffset={ECG_LEN * (1 - traza)} style={{filter: 'drop-shadow(0 0 14px rgba(127,211,255,0.9))'}} />
      </svg>
      <Img src={LOGO} style={{position: 'absolute', left: W / 2 - 170, top: 190, width: 340, opacity: logo * resto, transform: `translateY(${(1 - logo) * -20}px)`}} />
      {/* EXPERIENCIA */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 790, textAlign: 'center', opacity: resto}}>
        {'EXPERIENCIA'.split('').map((l, i) => {
          const q = tw(f, [44 + i * 1.5, 58 + i * 1.5], [0, 1], ease.out);
          return (
            <span key={i} style={{display: 'inline-block', fontFamily: F.sans, fontWeight: 800, fontSize: 64, letterSpacing: 18, color: '#fff', opacity: q, transform: `translateY(${(1 - q) * 40}px)`}}>
              {l}
            </span>
          );
        })}
        <div style={{margin: '10px auto 0', width: 560 * exp, height: 3, background: `linear-gradient(90deg, rgba(242,201,76,0), ${AMARILLO}, rgba(242,201,76,0))`}} />
      </div>
      {/* WESTHILL con video dentro de las letras */}
      <svg width={0} height={0} style={{position: 'absolute'}}>
        <defs>
          <clipPath id="letrasWesthill" clipPathUnits="userSpaceOnUse">
            <text x={540} y={base} textAnchor="middle" fontFamily={F.display} fontSize={232} letterSpacing={4} transform={tf}>
              WESTHILL
            </text>
          </clipPath>
        </defs>
      </svg>
      <AbsoluteFill style={{clipPath: 'url(#letrasWesthill)', opacity: west}}>
        <OffthreadVideo src={staticFile(`proxies/${clip}.mp4`)} startFrom={0} muted style={{width: W, height: H, objectFit: 'cover', transform: `scale(${1.1 - 0.06 * (f / INTRO_F)})`}} />
        <AbsoluteFill style={{background: 'rgba(39,99,154,0.25)'}} />
      </AbsoluteFill>
      {/* contorno de las letras para que se lean */}
      <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: west * resto}}>
        <text x={540} y={base} textAnchor="middle" fontFamily={F.display} fontSize={232} letterSpacing={4} transform={tf} fill="none" stroke="rgba(255,255,255,0.9)" strokeWidth={3}>
          WESTHILL
        </text>
      </svg>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1150, textAlign: 'center', fontFamily: F.sans, fontWeight: 600, fontSize: 40, letterSpacing: 10, color: 'rgba(255,255,255,0.9)', opacity: sub * resto, transform: `translateY(${(1 - sub) * 20}px)`}}>
        UN DÍA COMO ESTUDIANTE
      </div>
      {/* la primera toma llena la pantalla al final del zoom */}
      <AbsoluteFill style={{opacity: lleno}}>
        <OffthreadVideo src={staticFile(`proxies/${clip}.mp4`)} startFrom={0} muted style={{width: W, height: H, objectFit: 'cover', transform: `scale(${1.1 - 0.06 * (f / INTRO_F)})`}} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 3. CTA
// ---------------------------------------------------------------------------
export const URL = 'uw.edu.mx';
const Campana: React.FC<{s: number; giro: number}> = ({s, giro}) => (
  <svg width={s} height={s} viewBox="0 0 24 24" style={{transform: `rotate(${giro}deg)`, transformOrigin: '50% 10%'}}>
    <path d="M12 2a1.5 1.5 0 0 1 1.5 1.5v.6A6.5 6.5 0 0 1 18.5 10.5V15l1.8 2.2a.8.8 0 0 1-.6 1.3H4.3a.8.8 0 0 1-.6-1.3L5.5 15v-4.5A6.5 6.5 0 0 1 10.5 4.1v-.6A1.5 1.5 0 0 1 12 2z" fill={AMARILLO} />
    <path d="M9.5 19.5h5a2.5 2.5 0 0 1-5 0z" fill={AMARILLO} />
  </svg>
);
export const Cta: React.FC<{bg?: string; bgDesde?: number}> = ({bg = "expw/IMG_4977", bgDesde = 1}) => {
  const f = useCurrentFrame();
  const fondo = tw(f, [0, 20], [0, 1]);
  const preg = ['¿Te', 'quedaste', 'con', 'ganas', 'de', 'más?'];
  const t2 = tw(f, [46, 62], [0, 1], ease.out);
  const barra = tw(f, [64, 80], [0, 1], ease.out);
  const letras = Math.floor(interpolate(f, [82, 82 + URL.length * 3], [0, URL.length], clamp));
  const clic = tw(f, [118, 130], [0, 1], ease.out);
  const pulso = f > 118 ? 1 + 0.05 * Math.sin(((f - 118) / 20) * Math.PI * 2) * Math.exp(-(f - 118) / 50) : 1;
  const t3 = tw(f, [140, 156], [0, 1], ease.out);
  const giro = f > 150 ? 18 * Math.sin((f - 150) / 3) * Math.exp(-(f - 150) / 30) : 0;
  const logo = tw(f, [6, 24], [0, 1], ease.out);
  const negro = tw(f, [CTA_F - 16, CTA_F], [0, 1]);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{opacity: fondo}}>
        <OffthreadVideo src={staticFile(`proxies/${bg}.mp4`)} startFrom={Math.round(bgDesde * 30)} playbackRate={0.6} muted style={{width: W, height: H, objectFit: 'cover', filter: 'blur(14px) brightness(0.55)', transform: 'scale(1.15)'}} />
        <AbsoluteFill style={{background: `linear-gradient(180deg, rgba(20,35,60,0.85) 0%, rgba(20,35,60,0.6) 50%, rgba(10,20,40,0.92) 100%)`}} />
      </AbsoluteFill>
      <Img src={LOGO} style={{position: 'absolute', left: W / 2 - 200, top: 170, width: 400, opacity: logo, transform: `translateY(${(1 - logo) * -24}px)`}} />
      <div style={{position: 'absolute', left: SAFE_X, right: SAFE_X, top: 520, textAlign: 'center'}}>
        <div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 92, lineHeight: 1.08, color: '#fff'}}>
          {preg.map((p, i) => {
            const q = tw(f, [8 + i * 4, 22 + i * 4], [0, 1], ease.out);
            return (
              <span key={i} style={{display: 'inline-block', marginRight: 20, opacity: q, transform: `translateY(${(1 - q) * 30}px)`, color: p === 'más?' ? AMARILLO : undefined}}>
                {p}
              </span>
            );
          })}
        </div>
        <div style={{marginTop: 40, fontFamily: F.sans, fontWeight: 600, fontSize: 42, lineHeight: 1.3, color: 'rgba(255,255,255,0.92)', opacity: t2, transform: `translateY(${(1 - t2) * 20}px)`}}>
          Entérate de las próximas
          <br />
          <span style={{fontWeight: 900, color: '#fff'}}>Experiencias Westhill</span> en:
        </div>
      </div>
      {/* barra de navegador */}
      <div style={{position: 'absolute', left: 130, right: 130, top: 1080, height: 128, borderRadius: 64, background: '#fff', boxShadow: `0 20px 60px rgba(0,0,0,0.45), 0 0 ${40 * clic}px rgba(242,201,76,${0.6 * clic})`, display: 'flex', alignItems: 'center', padding: '0 44px', gap: 22, opacity: barra, transform: `scale(${(0.85 + 0.15 * barra) * pulso})`}}>
        <svg width={40} height={40} viewBox="0 0 24 24">
          <path d="M7 10V8a5 5 0 0 1 10 0v2h1a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1h1zm2 0h6V8a3 3 0 0 0-6 0v2z" fill={C.azul} />
        </svg>
        <span style={{fontFamily: F.sans, fontWeight: 800, fontSize: 64, color: C.marino, letterSpacing: 1}}>
          {URL.slice(0, letras)}
          <span style={{display: 'inline-block', width: 4, height: 60, marginLeft: 4, verticalAlign: 'middle', background: C.azul, opacity: f < 118 && Math.floor(f / 8) % 2 === 0 ? 1 : 0}} />
        </span>
      </div>
      {/* clic */}
      {f >= 112 && (
        <div style={{position: 'absolute', left: 700, top: 1150, opacity: 1 - tw(f, [150, 162], [0, 1])}}>
          <div style={{position: 'absolute', left: -60 * clic, top: -60 * clic, width: 120 * clic, height: 120 * clic, borderRadius: '50%', border: `4px solid ${AMARILLO}`, opacity: 1 - clic}} />
          <svg width={70} height={70} viewBox="0 0 24 24" style={{transform: `translate(${(1 - tw(f, [112, 118], [0, 1], ease.out)) * 120}px, ${(1 - tw(f, [112, 118], [0, 1], ease.out)) * 120}px) scale(${f > 118 && f < 124 ? 0.85 : 1})`}}>
            <path d="M5 2l14 11-6 1 4 8-3 1.4-4-8-5 4z" fill="#fff" stroke={C.marino} strokeWidth={1.2} />
          </svg>
        </div>
      )}
      {/* redes */}
      <div style={{position: 'absolute', left: SAFE_X, right: SAFE_X, top: 1300, textAlign: 'center', opacity: t3, transform: `translateY(${(1 - t3) * 24}px)`}}>
        <div style={{fontFamily: F.sans, fontWeight: 600, fontSize: 42, color: 'rgba(255,255,255,0.92)'}}>y en nuestras</div>
        <div style={{display: 'inline-flex', alignItems: 'center', gap: 20, marginTop: 8}}>
          <Campana s={76} giro={giro} />
          <span style={{fontFamily: F.sans, fontWeight: 900, fontSize: 70, color: '#fff'}}>redes sociales</span>
        </div>
        <div style={{marginTop: 26, display: 'inline-block', padding: '12px 30px', borderRadius: 40, border: `3px solid ${AMARILLO}`, fontFamily: F.sans, fontWeight: 800, fontSize: 34, letterSpacing: 2, color: AMARILLO, opacity: tw(f, [170, 186], [0, 1])}}>
          ¡No te pierdas la próxima!
        </div>
      </div>
      <AbsoluteFill style={{background: '#000', opacity: negro}} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// Composición
// ---------------------------------------------------------------------------
export const ExpWesthillReel: React.FC<{music?: boolean}> = ({music = true}) => (
  <AbsoluteFill style={{background: '#000'}}>
    <Sequence durationInFrames={INTRO_F + 4}>
      <Intro />
    </Sequence>
    <Sequence from={T_CAPS} durationInFrames={T_CTA - T_CAPS}>
      <SectionsPlayer sections={SECCIONES} />
      <Progreso />
    </Sequence>
    <Sequence from={T_CTA} durationInFrames={CTA_F}>
      <Cta />
    </Sequence>
    <Grain opacity={0.04} />

    {/* efectos de la intro */}
    <Sfx at={2} name="digital" volume={0.35} />
    <Sfx at={PICO - 2} name="impact" volume={0.3} />
    <Sfx at={PICO} name="ding" volume={0.25} />
    <Sfx at={44} name="whoosh" volume={0.3} />
    <Sfx at={56} name="whoosh_largo" volume={0.3} />
    <Sfx at={136} name="riser" volume={0.35} />
    <Sfx at={INTRO_F - 4} name="impact" volume={0.4} />
    {/* rótulos de capítulo */}
    {CAPS.map((_, i) => (
      <Sfx key={i} at={T_CAPS + i * CAP_F + 6} name="flicker" volume={0.3} />
    ))}
    {/* CTA */}
    <Sfx at={T_CTA + 8} name="whoosh" volume={0.3} />
    <Sfx at={T_CTA + 64} name="pop" volume={0.35} />
    {Array.from({length: URL.length}).map((_, i) => (
      <Sfx key={i} at={T_CTA + 82 + i * 3} name="click" volume={0.25} />
    ))}
    <Sfx at={T_CTA + 118} name="click" volume={0.6} />
    <Sfx at={T_CTA + 150} name="ding" volume={0.35} />
    {music && <Audio src={staticFile('expw/reel.wav')} volume={(fr) => interpolate(fr, [0, 4, EXPW_REEL_FRAMES - 30, EXPW_REEL_FRAMES], [0, 0.65, 0.65, 0], clamp)} />}
  </AbsoluteFill>
);
