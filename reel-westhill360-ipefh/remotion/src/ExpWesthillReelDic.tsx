import React from 'react';
import {AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Grain} from './components';
import {CTA_F, Cta, Intro, INTRO_F, PICO, Rotulo, URL} from './ExpWesthillReel';
import {Item, LlegadaText, S, Section, sectionDur, SectionsPlayer} from './Reel';
import {Sfx} from './shots';
import {SAFE_X, ease, tw} from './theme';

// ---------------------------------------------------------------------------
// Reel de la Experiencia Westhill de Medicina, DICIEMBRE 2026 (9:16, 63 s). Mismo formato que el de noviembre
// (ExpWesthillReel.tsx): intro con motion graphics (6 s), 7 capítulos numerados de 6 s con barra de progreso,
// cierre "¡Gracias! por vivir la Experiencia" (6 s) y CTA (9 s). Clips: public/proxies/expwdic (los mismos de las historias de diciembre).
// Música original 120 BPM (1 compás = 60 cuadros), acorde final al empezar el CTA (compás 27):
//   python3 sfx/generar_musica_emotiva.py remotion/public/expw/reel_dic.wav 1 3 23 27 9.5 2
// ---------------------------------------------------------------------------
const W = 1080;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const d = (n: string) => `expwdic/IMG_${n}`;
const sh = (n: string, desde: number, cuadros: number, e: Parameters<typeof S>[3]) => S(d(n), desde, cuadros / 30, e);

type Cap = {titulo: string; sub: string; tomas: Item[]};
const CAPS: Cap[] = [
  {titulo: 'Conferencia', sub: 'el inicio de la experiencia', tomas: [sh('6315', 0.5, 60, 'zoom'), sh('6313', 1.0, 45, 'whipL'), sh('6316', 1.5, 45, 'whipR'), sh('6317', 0.6, 30, 'zoom')]},
  {titulo: 'Master Class', sub: 'Dr. Armando Ávila', tomas: [sh('6323', 0.5, 45, 'card'), sh('C002', 0.4, 45, 'whipL'), sh('6318', 0.6, 30, 'zoom'), sh('C002', 3.4, 60, 'whipR')]},
  {titulo: 'Taller de suturas', sub: 'manos a la obra', tomas: [sh('7709', 0.5, 45, 'card'), sh('6341', 0.3, 30, 'whipL'), sh('6368', 0.5, 30, 'zoom'), sh('6365', 1.0, 30, 'whipR'), sh('6367', 0.8, 45, 'zoom')]},
  {titulo: 'Laboratorio de Anatomía', sub: 'aprender de cerca', tomas: [sh('6339', 0.3, 45, 'card'), sh('6338', 1.5, 45, 'whipL'), sh('6336', 2.0, 45, 'zoom'), sh('6337', 0.3, 45, 'whipR')]},
  {titulo: 'Hospital Westhill', sub: 'de simulación', tomas: [sh('6352', 0.2, 45, 'card'), sh('7719', 8.0, 45, 'whipL'), sh('6356', 0.5, 30, 'zoom'), sh('6354', 0.3, 30, 'whipR'), sh('7719', 16.5, 30, 'zoom')]},
  {titulo: 'Laboratorios', sub: 'ciencia de cerca', tomas: [sh('6331', 0.0, 45, 'card'), sh('6334', 0.0, 45, 'whipL'), sh('6334', 5.0, 45, 'zoom'), sh('6330', 0.5, 45, 'whipR')]},
  {titulo: 'Alberca y Gimnasio', sub: 'deporte en Westhill', tomas: [sh('6374', 0.3, 30, 'card'), sh('6375', 0.5, 45, 'whipL'), sh('7739', 1.5, 30, 'zoom'), sh('7734', 1.0, 30, 'whipR'), sh('7735', 6.0, 45, 'zoom')]},
];
const CAP_F = 180;
// cierre (6 s): el final de la visita (IMG_7742) con "¡Gracias! por vivir la Experiencia", sin rótulo ni barra
const GRACIAS: Section = {name: 'gracias', items: [sh('7742', 0.0, 60, 'card'), sh('7742', 3.0, 60, 'whipL'), sh('7742', 5.5, 60, 'zoom')], overlay: <LlegadaText title="¡Gracias!" script="por vivir la Experiencia" />};
const SECCIONES: Section[] = [...CAPS.map((c, i) => ({name: `cap${i + 1}`, shade: true, items: c.tomas, overlay: <Rotulo n={i + 1} titulo={c.titulo} sub={c.sub} />})), GRACIAS];
const T_CAPS = INTRO_F;
const T_GRACIAS = T_CAPS + CAPS.length * CAP_F;
const T_CTA = T_CAPS + SECCIONES.reduce((a, s) => a + sectionDur(s), 0);
export const EXPW_DIC_FRAMES = T_CTA + CTA_F;

/** Barra de progreso de los capítulos (arriba) */
const Progreso: React.FC = () => {
  const f = useCurrentFrame();
  const entra = tw(f, [0, 15], [0, 1], ease.out);
  const sale = tw(f, [T_GRACIAS - T_CAPS - 10, T_GRACIAS - T_CAPS], [0, 1]);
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

export const ExpWesthillReelDic: React.FC<{music?: boolean}> = ({music = true}) => (
  <AbsoluteFill style={{background: '#000'}}>
    <Sequence durationInFrames={INTRO_F + 4}>
      <Intro clip={d('6323')} />
    </Sequence>
    <Sequence from={T_CAPS} durationInFrames={T_CTA - T_CAPS}>
      <SectionsPlayer sections={SECCIONES} />
      <Progreso />
    </Sequence>
    <Sequence from={T_CTA} durationInFrames={CTA_F}>
      <Cta bg={d('6375')} bgDesde={1} />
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
    {music && <Audio src={staticFile('expw/reel_dic.wav')} volume={(fr) => interpolate(fr, [0, 4, EXPW_DIC_FRAMES - 30, EXPW_DIC_FRAMES], [0, 0.65, 0.65, 0], clamp)} />}
  </AbsoluteFill>
);
