import React from 'react';
import {AbsoluteFill, Audio, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Grain} from './components';
import {CTA_F, Cta, Intro, INTRO_F} from './ExpWesthillReel';
import {Banner, Sfx} from './shots';
import {F, ease, tw} from './theme';

// ---------------------------------------------------------------------------
// Recap de la Experiencia Westhill (9:16, 53 s). No va por lugares con etiquetas (eso son las historias):
// es un montaje al ritmo de la música (120 BPM, 1 tiempo = 15 cuadros) que mezcla momentos.
//  0–6 s    intro con motion graphics (electrocardiograma + WESTHILL con video en las letras) — ExpWesthillReel
//  6–14 s   APRENDE   (conferencia y master class)
//  14–28 s  PRACTICA  (hospital, suturas en pantalla dividida, anatomía; fotos congeladas)
//  28–36 s  EXPLORA   (laboratorios, alberca, gimnasio)
//  36–40 s  ráfaga de momentos (un corte por tiempo, con destellos)
//  40–44 s  mosaico 3×3 que se arma: "UN DÍA EN WESTHILL"
//  44–53 s  CTA (uw.edu.mx y redes sociales) — ExpWesthillReel
// Música: python3 sfx/generar_musica_emotiva.py remotion/public/expw/recap.wav 1 3 18 22 9.5 2
// ---------------------------------------------------------------------------
const W = 1080;
const H = 1920;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const AMARILLO = '#F2C94C';
const src = (n: number) => staticFile(`proxies/expw/IMG_${n}.mp4`);

type Entrada = 'corte' | 'flash' | 'zoom' | 'deslizar';
/** Toma a pantalla completa con deriva lenta de cámara */
const Toma: React.FC<{n: number; desde: number; dur: number; rate?: number; entrada?: Entrada; z?: [number, number]; ox?: number}> = ({n, desde, dur, rate = 1, entrada = 'corte', z = [1.04, 1.12], ox = 50}) => {
  const f = useCurrentFrame();
  const k = tw(f, [0, 9], [0, 1], ease.out);
  const zz = z[0] + (z[1] - z[0]) * (f / dur);
  const extra = entrada === 'zoom' ? 0.25 * (1 - k) : 0;
  const dx = entrada === 'deslizar' ? (1 - k) * 260 : 0;
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: '#000'}}>
      <OffthreadVideo src={src(n)} startFrom={Math.round(desde * 30)} playbackRate={rate} muted style={{width: W, height: H, objectFit: 'cover', transformOrigin: `${ox}% 50%`, transform: `translateX(${dx}px) scale(${zz + extra})`, filter: entrada === 'zoom' && k < 1 ? `blur(${(1 - k) * 10}px)` : undefined}} />
      {entrada === 'flash' && <AbsoluteFill style={{background: '#fff', opacity: interpolate(f, [0, 5], [0.85, 0], clamp)}} />}
    </AbsoluteFill>
  );
};

/** La toma corre y, con un destello, se vuelve fotografía (cuadro elegido a mano y sacado del original 4K) */
const Foto: React.FC<{n: number; desde: number; dur: number; congela: number; img: string; rate?: number; giro?: number}> = ({n, desde, dur, congela, img, rate = 1, giro = -3}) => {
  const f = useCurrentFrame();
  const p = tw(f, [congela, congela + 12], [0, 1], ease.out);
  if (f < congela) return <Toma n={n} desde={desde} dur={dur} rate={rate} z={[1.04, 1.04]} />;
  const foto = staticFile(`expw/${img}.jpg`);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Img src={foto} style={{position: 'absolute', inset: 0, width: W, height: H, objectFit: 'cover', filter: `blur(${22 * p}px) brightness(${1 - 0.45 * p})`, transform: 'scale(1.08)'}} />
      <AbsoluteFill style={{transform: `scale(${1 - 0.2 * p + 0.015 * ((f - congela) / Math.max(1, dur - congela))}) rotate(${giro * p}deg)`}}>
        <AbsoluteFill style={{border: `${26 * p}px solid #fff`, borderBottomWidth: 110 * p, boxShadow: `0 40px 90px rgba(0,0,0,${0.6 * p})`, overflow: 'hidden', background: '#000'}}>
          <Img src={foto} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        </AbsoluteFill>
      </AbsoluteFill>
      <AbsoluteFill style={{background: '#fff', opacity: interpolate(f, [congela, congela + 5], [0.95, 0], clamp)}} />
    </AbsoluteFill>
  );
};

/** Pantalla dividida en tres franjas verticales que entran alternadas */
const Triptico: React.FC<{tomas: [number, number][]; dur: number}> = ({tomas, dur}) => {
  const f = useCurrentFrame();
  const fw = W / 3;
  return (
    <AbsoluteFill style={{background: '#fff'}}>
      {tomas.map(([n, d], i) => {
        const k = tw(f, [i * 6, i * 6 + 14], [0, 1], ease.out);
        const dir = i % 2 === 0 ? -1 : 1;
        return (
          <div key={n} style={{position: 'absolute', left: i * fw + (i ? 4 : 0), top: 0, width: fw - (i === 0 || i === 2 ? 4 : 8), height: H, overflow: 'hidden', transform: `translateY(${(1 - k) * H * dir}px)`}}>
            <OffthreadVideo src={src(n)} startFrom={Math.round(d * 30)} muted style={{position: 'absolute', left: -(W - fw) / 2, top: 0, width: W, height: H, objectFit: 'cover', transform: `scale(${1.15 - 0.08 * (f / dur)})`}} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/** Palabra gigante que marca cada bloque (las letras se juntan) */
const Palabra: React.FC<{texto: string; sub: string; dur?: number}> = ({texto, sub, dur = 60}) => {
  const f = useCurrentFrame();
  const a = tw(f, [0, 14], [0, 1], ease.out);
  const s = tw(f, [dur - 10, dur], [0, 1], ease.in);
  const b = tw(f, [10, 22], [0, 1], ease.out);
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill style={{background: `rgba(8,18,36,${0.45 * (1 - s)})`}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 820, textAlign: 'center', opacity: a * (1 - s)}}>
        <div style={{fontFamily: F.display, fontSize: 200, lineHeight: 1, color: '#fff', letterSpacing: 10 + 70 * (1 - a) + 30 * s, textShadow: '0 10px 40px rgba(0,0,0,0.5)', filter: a < 0.98 ? `blur(${(1 - a) * 12}px)` : undefined, transform: `scale(${1.15 - 0.15 * a})`}}>{texto}</div>
        <div style={{marginTop: 14, fontFamily: F.sans, fontWeight: 700, fontSize: 38, letterSpacing: 8, color: AMARILLO, opacity: b, transform: `translateY(${(1 - b) * 14}px)`}}>{sub}</div>
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// Línea de tiempo
// ---------------------------------------------------------------------------
type Pieza = {dur: number; el: React.ReactNode; sfx?: string};
const t = (n: number, desde: number, dur: number, entrada: Entrada = 'corte', rate = 1): Pieza => ({dur, el: <Toma n={n} desde={desde} dur={dur} entrada={entrada} rate={rate} />, sfx: entrada === 'flash' ? 'flash' : undefined});
const conPalabra = (p: Pieza, texto: string, sub: string): Pieza => ({...p, sfx: 'impact', el: (
  <>
    {p.el}
    <Palabra texto={texto} sub={sub} dur={p.dur} />
  </>
)});
const foto = (n: number, desde: number, dur: number, congela: number, img: string, rate = 1, giro = -3): Pieza => ({dur, el: <Foto n={n} desde={desde} dur={dur} congela={congela} img={img} rate={rate} giro={giro} />});

const APRENDE: Pieza[] = [
  conPalabra(t(4908, 1.8, 60, 'zoom'), 'APRENDE', 'DE LOS EXPERTOS'),
  t(4904, 0.6, 30),
  t(4914, 0.8, 30, 'deslizar'),
  t(4921, 2.1, 30),
  t(4907, 0.8, 30),
  foto(4915, 1.4, 60, 21, 'foto_loera', 1, -3),
];
const PRACTICA: Pieza[] = [
  conPalabra(t(4925, 0.3, 60, 'zoom'), 'PRACTICA', 'COMO UN ESTUDIANTE MÁS'),
  t(4928, 0.4, 45),
  t(4934, 0.6, 30, 'flash'),
  {dur: 90, el: <Triptico tomas={[[4943, 0.5], [4960, 2.5], [4961, 1.0]]} dur={90} />, sfx: 'whoosh'},
  t(4957, 0.8, 30),
  foto(4952, 0.0, 60, 12, 'foto_practica', 0.5, 3),
  t(4978, 0.3, 30, 'deslizar'),
  t(4986, 1.2, 45),
  t(4985, 1.8, 30),
];
const EXPLORA: Pieza[] = [
  conPalabra(t(4966, 0.4, 60, 'zoom'), 'EXPLORA', 'CADA RINCÓN DEL CAMPUS'),
  t(4970, 1.5, 30),
  t(4971, 0.8, 30, 'deslizar'),
  t(4973, 1.6, 30),
  t(4976, 2.0, 30, 'flash', 0.7),
  foto(4977, 0.9, 60, 15, 'foto_alberca', 0.7, -2),
];
const RAFAGA: Pieza[] = [
  [4909, 2.0], [4915, 2.0], [4931, 1.0], [4939, 1.0], [4958, 2.2], [4995, 1.2], [4968, 1.0], [4976, 2.0],
].map(([n, d]) => t(n, d, 15, 'flash'));

/** Mosaico 3×3 que se arma con 9 momentos */
const MOSAICO: [number, number][] = [[4908, 2.0], [4914, 1.5], [4928, 1.0], [4960, 3.0], [4952, 1.2], [4971, 1.4], [4978, 1.0], [4977, 1.0], [4973, 2.4]];
const MOSAICO_F = 120;
const Mosaico: React.FC = () => {
  const f = useCurrentFrame();
  const cw = W / 3;
  const ch = H / 3;
  const texto = tw(f, [36, 50], [0, 1], ease.out);
  const zoom = 1 + 0.04 * (f / MOSAICO_F);
  return (
    <AbsoluteFill style={{background: '#0B1A30', transform: `scale(${zoom})`}}>
      {MOSAICO.map(([n, d], i) => {
        const orden = [4, 0, 8, 2, 6, 1, 7, 3, 5][i];
        const k = tw(f, [orden * 3, orden * 3 + 12], [0, 1], ease.out);
        const x = (i % 3) * cw;
        const y = Math.floor(i / 3) * ch;
        return (
          <div key={n} style={{position: 'absolute', left: x + 5, top: y + 5, width: cw - 10, height: ch - 10, overflow: 'hidden', borderRadius: 14, opacity: k, transform: `scale(${0.6 + 0.4 * k})`}}>
            <OffthreadVideo src={src(n)} startFrom={Math.round(d * 30)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
          </div>
        );
      })}
      <AbsoluteFill style={{background: `rgba(8,18,36,${0.45 * texto})`}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 800, textAlign: 'center', opacity: texto, transform: `scale(${1.2 - 0.2 * texto})`}}>
        <div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 56, letterSpacing: 14, color: '#fff'}}>UN DÍA EN</div>
        <div style={{fontFamily: F.display, fontSize: 210, lineHeight: 1, color: AMARILLO, textShadow: '0 10px 40px rgba(0,0,0,0.6)'}}>WESTHILL</div>
      </div>
    </AbsoluteFill>
  );
};

const BLOQUES: Pieza[][] = [APRENDE, PRACTICA, EXPLORA, RAFAGA];
const PIEZAS: (Pieza & {from: number})[] = [];
let cursor = INTRO_F;
for (const b of BLOQUES) {
  for (const p of b) {
    PIEZAS.push({...p, from: cursor});
    cursor += p.dur;
  }
}
const T_MOSAICO = cursor; // 1200
const T_CTA = T_MOSAICO + MOSAICO_F; // 1320 = 44 s
export const EXPW_RECAP_FRAMES = T_CTA + CTA_F;

export const ExpWesthillRecap: React.FC<{music?: boolean}> = ({music = true}) => (
  <AbsoluteFill style={{background: '#000'}}>
    <Sequence durationInFrames={INTRO_F + 4}>
      <Intro />
    </Sequence>
    {PIEZAS.map((p, i) => (
      <Sequence key={i} from={p.from} durationInFrames={p.dur}>
        {p.el}
      </Sequence>
    ))}
    <Sequence from={T_MOSAICO} durationInFrames={MOSAICO_F}>
      <Mosaico />
    </Sequence>
    {/* banderín UW durante el montaje */}
    <Sequence from={INTRO_F} durationInFrames={T_CTA - INTRO_F}>
      <Banner />
    </Sequence>
    <Sequence from={T_CTA} durationInFrames={CTA_F}>
      <Cta />
    </Sequence>
    {/* viñeta ligera en todo el montaje */}
    <Sequence from={INTRO_F} durationInFrames={T_CTA - INTRO_F}>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.35) 100%)', pointerEvents: 'none'}} />
    </Sequence>
    <Grain opacity={0.04} />

    {/* efectos */}
    <Sfx at={2} name="digital" volume={0.35} />
    <Sfx at={20} name="impact" volume={0.3} />
    <Sfx at={22} name="ding" volume={0.25} />
    <Sfx at={44} name="whoosh" volume={0.3} />
    <Sfx at={56} name="whoosh_largo" volume={0.3} />
    <Sfx at={136} name="riser" volume={0.35} />
    {PIEZAS.map((p, i) => (p.sfx ? <Sfx key={i} at={p.from} name={p.sfx} volume={p.sfx === 'impact' ? 0.4 : 0.25} /> : null))}
    {PIEZAS.filter((p) => (p.el as React.ReactElement).type === Foto).map((p, i) => (
      <Sfx key={`s${i}`} at={p.from + ((p.el as React.ReactElement).props as {congela: number}).congela} name="shutter" volume={0.45} />
    ))}
    <Sfx at={T_MOSAICO} name="whoosh_largo" volume={0.3} />
    <Sfx at={T_MOSAICO + 2} name="taps" volume={0.3} />
    <Sfx at={T_MOSAICO + 36} name="impact" volume={0.4} />
    <Sfx at={T_CTA + 8} name="whoosh" volume={0.3} />
    <Sfx at={T_CTA + 64} name="pop" volume={0.35} />
    {Array.from({length: 9}).map((_, i) => (
      <Sfx key={`c${i}`} at={T_CTA + 82 + i * 3} name="click" volume={0.25} />
    ))}
    <Sfx at={T_CTA + 118} name="click" volume={0.6} />
    <Sfx at={T_CTA + 150} name="ding" volume={0.35} />
    {music && <Audio src={staticFile('expw/recap.wav')} volume={(fr) => interpolate(fr, [0, 4, EXPW_RECAP_FRAMES - 30, EXPW_RECAP_FRAMES], [0, 0.65, 0.65, 0], clamp)} />}
  </AbsoluteFill>
);
