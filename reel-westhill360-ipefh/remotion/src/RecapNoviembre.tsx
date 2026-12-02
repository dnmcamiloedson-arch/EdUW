import React from 'react';
import {AbsoluteFill, Audio, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Flash, Grain} from './components';
import {Banner, Sfx} from './shots';
import {C, F, SAFE_X, ease, tw} from './theme';

// ---------------------------------------------------------------------------
// Recap de noviembre (reel 9:16), mismo formato que el de octubre (RecapOctubre.tsx):
// arranque en frío con alguien hablando → título "Recap NOVIEMBRE" (estilo propio: franjas + banda) → secciones con etiqueta arriba a la
// izquierda y banderín UW → cierre con el logo.
//  · Frío: el Dr. Asisclo en la develación de las placas COMAEM ("Estas placas les pertenecen a todos ustedes…")
//  · COMAEM → Museo del Chocolate → Congreso de Derecho → Graduación → Museo Banco de México →
//    Experiencia Gastronómica → Mystika → Experiencia Westhill.
// MÚSICA: provisional (pista original a 120 BPM, BEAT = 15 cuadros) hasta que el cliente mande la canción;
// al cambiarla, ajustar BEAT a su tempo y MUSICA_DESDE para que su entrada fuerte caiga en el título.
// Clips: proxies/placa, comaem, recapnov (Museo del Chocolate), preguntas (Congreso), grad2, banxico, gastro,
// mystika y expw.
// ---------------------------------------------------------------------------
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const BEAT = 15;
const sec = (s: number) => Math.round(s * 30);

type Toma = [src: string, from: number, beats: number];
type Seccion = {titulo: string; sub?: string; tomas: Toma[]};

const FRIO = {src: 'placa/112110', from: 0.0, to: 9.6};
export const FRIO_F = sec(FRIO.to - FRIO.from);
const TITULO_F = 8 * BEAT;
const FIN_F = 10 * BEAT;

const SECCIONES: Seccion[] = [
  {
    titulo: 'Distinción de Excelencia COMAEM',
    sub: 'Facultad de Medicina',
    tomas: [
      ['placa/11218', 0.4, 2],
      ['placa/1126', 2.6, 2],
      ['placa/IMG_4448', 0.5, 2],
      ['placa/1121', 1.0, 2],
      ['comaem/b16', 0.2, 2],
      ['comaem/b15', 0.6, 2],
      ['placa/11211', 0.6, 2],
      ['placa/IMG_4526', 0.5, 2],
    ],
  },
  {
    titulo: 'Museo del Chocolate',
    sub: 'Coordinación de Inclusión',
    tomas: [
      ['recapnov/choco2', 0.3, 2],
      ['recapnov/choco4', 1.5, 2],
      ['recapnov/choco10', 3.0, 2],
      ['recapnov/choco6', 8.0, 2],
      ['recapnov/choco8', 10.0, 2],
      ['recapnov/choco14', 0.6, 2],
    ],
  },
  {
    titulo: 'Onceavo Congreso de Derecho',
    tomas: [
      ['preguntas/a1', 1.0, 2],
      ['preguntas/a2', 2.0, 2],
      ['preguntas/a5', 1.5, 2],
      ['preguntas/a6', 1.0, 2],
      ['preguntas/a8', 0.5, 2],
      ['preguntas/a4', 2.0, 2],
    ],
  },
  {
    titulo: 'Graduación',
    sub: 'Generación 2026',
    tomas: [
      ['grad2/fila_saludos_1118_2', 2.0, 2],
      ['grad2/IMG_4251', 1.0, 2],
      ['grad2/IMG_4268', 1.5, 2],
      ['grad2/IMG_4328', 2.0, 2],
      ['grad2/birretes_1118_1', 2.0, 4],
      ['grad2/IMG_4345', 0.3, 2],
      ['grad2/IMG_4364', 1.0, 2],
    ],
  },
  {
    titulo: 'Museo Banco de México',
    sub: 'Coordinación de Inclusión',
    tomas: [
      ['banxico/wa5', 3.0, 2],
      ['banxico/wa12', 2.0, 2],
      ['banxico/wa9', 1.0, 2],
      ['banxico/wa7', 3.0, 2],
      ['banxico/wa3', 2.0, 2],
    ],
  },
  {
    titulo: 'Experiencia Gastronómica',
    sub: 'Relaciones Internacionales',
    tomas: [
      ['gastro/IMG_4801', 3.6, 2],
      ['gastro/IMG_4788', 0.5, 2],
      ['gastro/IMG_4784', 3.0, 2],
      ['gastro/IMG_4825', 0.8, 2],
      ['gastro/IMG_4782', 2.7, 2],
      ['gastro/IMG_4807', 2.4, 2],
    ],
  },
  {
    titulo: 'Mystika',
    sub: 'Coordinación de Inclusión',
    tomas: [
      ['mystika/m10', 1.0, 2],
      ['mystika/m7', 1.5, 2],
      ['mystika/m12', 0.5, 2],
      ['mystika/m9', 1.0, 2],
      ['mystika/m16', 8.0, 2],
    ],
  },
  {
    titulo: 'Experiencia Westhill',
    sub: 'Master Class y recorrido',
    tomas: [
      ['expw/IMG_4915', 1.0, 2],
      ['expw/IMG_4925', 0.3, 2],
      ['expw/IMG_4952', 0.2, 2],
      ['expw/IMG_4960', 2.5, 2],
      ['expw/IMG_4978', 0.3, 2],
      ['expw/IMG_4977', 0.5, 2],
    ],
  },
];

const durSeccion = (s: Seccion) => s.tomas.reduce((a, t) => a + t[2] * BEAT, 0);
const ARRANQUES = (() => {
  let t = FRIO_F + TITULO_F;
  const secciones = SECCIONES.map((s) => {
    const a = t;
    t += durSeccion(s);
    return a;
  });
  return {secciones, fin: t};
})();
export const RECAP_NOV_FRAMES = ARRANQUES.fin + FIN_F;

const Clip: React.FC<{src: string; from: number; dur: number; k: number}> = ({src, from, dur, k}) => {
  const f = useCurrentFrame();
  const golpe = 1.08 - 0.08 * tw(f, [0, 6], [0, 1], ease.out);
  const z = golpe + 0.04 * (f / dur);
  const x = (k % 2 ? 1 : -1) * 12 * (f / dur);
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: '#000'}}>
      <AbsoluteFill style={{transform: `scale(${z}) translateX(${x}px)`}}>
        <OffthreadVideo src={staticFile(`proxies/${src}.mp4`)} startFrom={sec(from)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Etiqueta de sección: píldora azul arriba a la izquierda (igual que septiembre y octubre) */
const Etiqueta: React.FC<{titulo: string; sub?: string; dur: number}> = ({titulo, sub, dur}) => {
  const f = useCurrentFrame();
  const p = tw(f, [4, 16], [0, 1], ease.back);
  const out = tw(f, [dur - 10, dur], [1, 0]);
  return (
    <div style={{position: 'absolute', left: SAFE_X - 20, top: 170, opacity: out, transform: `translateX(${(1 - p) * -500}px)`}}>
      <div style={{background: C.azul, borderRadius: 26, padding: '16px 28px 18px', boxShadow: '0 12px 30px rgba(0,0,0,0.35)', border: '3px solid rgba(255,255,255,0.85)', maxWidth: 640}}>
        <div style={{fontFamily: F.sans, fontWeight: 900, fontSize: titulo.length > 24 ? 40 : 46, lineHeight: 1.05, color: '#fff'}}>{titulo}</div>
        {sub && <div style={{marginTop: 6, fontFamily: F.sans, fontWeight: 700, fontSize: 28, color: C.amarillo}}>{sub}</div>}
      </div>
    </div>
  );
};

const SeccionVid: React.FC<{s: Seccion}> = ({s}) => {
  let acc = 0;
  const dur = durSeccion(s);
  return (
    <AbsoluteFill>
      {s.tomas.map(([src, from, b], k) => {
        const d = b * BEAT;
        const at = acc;
        acc += d;
        return (
          <Sequence key={k} from={at} durationInFrames={d}>
            <Clip src={src} from={from} dur={d} k={k} />
          </Sequence>
        );
      })}
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0) 22%)'}} />
      <Etiqueta titulo={s.titulo} sub={s.sub} dur={Math.min(dur, 8 * BEAT)} />
      <Flash at={0} dur={8} />
      <Sfx at={0} name="flash" volume={0.45} />
    </AbsoluteFill>
  );
};

/** Arranque en frío: el Dr. Asisclo en la develación, con sus palabras en pantalla */
const LINEAS_FRIO: {text: string; at: number; to: number; big?: boolean}[] = [
  {text: 'Estas placas les pertenecen', at: 0.0, to: 4.6, big: true},
  {text: 'a todos ustedes.', at: 2.6, to: 4.6, big: true},
  {text: 'A nuestros profesores,', at: 5.1, to: 9.4},
  {text: 'gracias por enseñar con el ejemplo.', at: 7.0, to: 9.4, big: true},
];
const Frio: React.FC = () => {
  const f = useCurrentFrame();
  const vis = interpolate(f, [0, 10, FRIO_F - 8, FRIO_F], [0, 1, 1, 0.3], clamp);
  const barras = tw(f, [0, 24], [0, 1], ease.inOut);
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <AbsoluteFill style={{opacity: vis}}>
        <AbsoluteFill style={{transform: `scale(${1.04 + 0.08 * (f / FRIO_F)})`, transformOrigin: '50% 35%', filter: 'contrast(1.08) saturate(0.85) brightness(0.92)'}}>
          <OffthreadVideo src={staticFile(`proxies/${FRIO.src}.mp4`)} startFrom={sec(FRIO.from)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        </AbsoluteFill>
        <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0) 45%, rgba(0,0,0,0.82) 85%)'}} />
      </AbsoluteFill>
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 150 * barras, background: '#000'}} />
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 150 * barras, background: '#000'}} />
      <div style={{position: 'absolute', left: 70, right: 70, top: 1260, textAlign: 'center'}}>
        {LINEAS_FRIO.map((l) => {
          const p = tw(f, [sec(l.at), sec(l.at) + 14], [0, 1]);
          const out = tw(f, [sec(l.to) - 8, sec(l.to)], [1, 0]);
          if (f < sec(l.at) || f > sec(l.to)) return null;
          return (
            <div
              key={l.text}
              style={{
                marginTop: 10,
                fontFamily: l.big ? F.serif : F.sans,
                fontStyle: l.big ? 'italic' : 'normal',
                fontWeight: l.big ? 600 : 500,
                fontSize: l.big ? 76 : 40,
                letterSpacing: l.big ? 0 : 8,
                textTransform: l.big ? 'none' : 'uppercase',
                lineHeight: 1.15,
                color: '#F4F1EA',
                textShadow: '0 4px 24px rgba(0,0,0,0.9)',
                opacity: p * out,
                filter: `blur(${(1 - p) * 10}px)`,
                transform: `translateY(${(1 - p) * 18}px)`,
              }}
            >
              {l.text}
            </div>
          );
        })}
      </div>
      <Grain opacity={0.08} />
      <Sfx at={FRIO_F - 16} name="riser" volume={0.45} />
    </AbsoluteFill>
  );
};

/**
 * Título "Recap NOVIEMBRE" con otro estilo que el de octubre: cinco franjas verticales con momentos del mes que
 * entran alternadas (arriba/abajo) al ritmo y se deslizan en sentidos opuestos; una banda azul cruza el centro
 * con marquesinas ("RECAP" en contorno y "UNIVERSIDAD WESTHILL · 2026") y "NOVIEMBRE" letra por letra; al final
 * las franjas se cierran como persiana y entra la primera sección.
 */
const FRANJAS: Toma[] = [
  ['placa/11218', 1.0, 0],
  ['recapnov/choco10', 4.0, 0],
  ['grad2/birretes_1118_1', 3.0, 0],
  ['gastro/IMG_4801', 3.6, 0],
  ['expw/IMG_4952', 1.0, 0],
];
const Franja: React.FC<{src: string; from: number; i: number}> = ({src, from, i}) => {
  const f = useCurrentFrame();
  const n = FRANJAS.length;
  const w = 1080 / n;
  const at = i * 4;
  const entra = tw(f, [at, at + 12], [0, 1], ease.out);
  const dir = i % 2 === 0 ? -1 : 1;
  const cierra = tw(f, [TITULO_F - 18 + i * 2, TITULO_F - 6 + i * 2], [0, 1], ease.in);
  const deriva = dir * 60 * (f / TITULO_F);
  return (
    <div style={{position: 'absolute', left: i * w, top: 0, width: w, height: 1920, overflow: 'hidden', transform: `translateY(${(1 - entra) * 1920 * dir}px) scaleX(${1 - cierra})`, transformOrigin: '50% 50%'}}>
      <div style={{position: 'absolute', left: -(1080 - w) / 2, top: deriva - 60, width: 1080, height: 2040}}>
        <OffthreadVideo src={staticFile(`proxies/${src}.mp4`)} startFrom={sec(from)} muted style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(0.72) saturate(1.05)'}} />
      </div>
      {i > 0 && <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: 5, background: '#fff'}} />}
    </div>
  );
};
const Marquesina: React.FC<{texto: string; vel: number; style: React.CSSProperties}> = ({texto, vel, style}) => {
  const f = useCurrentFrame();
  const fila = Array.from({length: 8}).map(() => texto).join('   ·   ');
  return (
    <div style={{whiteSpace: 'nowrap', transform: `translateX(${-600 + f * vel}px)`, ...style}}>{fila}</div>
  );
};
const Titulo: React.FC = () => {
  const f = useCurrentFrame();
  const banda = tw(f, [20, 34], [0, 1], ease.out);
  const bandaSale = tw(f, [TITULO_F - 22, TITULO_F - 10], [0, 1], ease.in);
  const letras = 'NOVIEMBRE'.split('');
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      {FRANJAS.map(([src, from], i) => (
        <Franja key={i} src={src} from={from} i={i} />
      ))}
      {/* banda central */}
      <div style={{position: 'absolute', left: -40, right: -40, top: 700, height: 520, transform: `rotate(-4deg) scaleY(${banda * (1 - bandaSale)})`, background: C.azul, boxShadow: '0 30px 80px rgba(0,0,0,0.55)', overflow: 'hidden', borderTop: `8px solid ${C.amarillo}`, borderBottom: `8px solid ${C.amarillo}`}}>
        <div style={{position: 'absolute', top: 26, left: 0}}>
          <Marquesina texto="RECAP" vel={-3} style={{fontFamily: F.display, fontSize: 96, letterSpacing: 8, color: 'transparent', WebkitTextStroke: '2.5px rgba(255,255,255,0.75)'}} />
        </div>
        <div style={{position: 'absolute', top: 136, left: 0, right: 0, textAlign: 'center', fontFamily: F.display, fontSize: 236, lineHeight: 1, color: '#fff', letterSpacing: 4, textShadow: '0 8px 0 rgba(20,35,60,0.35)'}}>
          {letras.map((l, i) => {
            const q = tw(f, [30 + i * 3, 40 + i * 3], [0, 1], ease.back);
            return (
              <span key={i} style={{display: 'inline-block', opacity: Math.min(1, q * 2), transform: `translateY(${(1 - q) * 120}px) scale(${0.6 + 0.4 * q})`}}>
                {l}
              </span>
            );
          })}
        </div>
        <div style={{position: 'absolute', top: 400, left: 0}}>
          <Marquesina texto="UNIVERSIDAD WESTHILL  ·  2026" vel={3} style={{fontFamily: F.sans, fontWeight: 800, fontSize: 44, letterSpacing: 10, color: C.amarillo}} />
        </div>
      </div>
      <Sfx at={0} name="whoosh" volume={0.45} />
      <Sfx at={16} name="whoosh" volume={0.35} />
      <Sfx at={22} name="whoosh_largo" volume={0.45} />
      <Sfx at={30} name="impact" volume={0.55} />
      <Sfx at={30} name="taps" volume={0.35} />
      <Sfx at={TITULO_F - 18} name="whoosh" volume={0.4} />
    </AbsoluteFill>
  );
};

/** Cierre: logo sobre azul y #SOMOSWESTHILL */
const Fin: React.FC = () => {
  const f = useCurrentFrame();
  const entra = tw(f, [0, 16], [0, 1]);
  const logo = tw(f, [10, 34], [0, 1]);
  const t = tw(f, [32, 48], [0, 1]);
  const negro = tw(f, [FIN_F - 26, FIN_F], [0, 1]);
  return (
    <AbsoluteFill style={{background: C.azul, opacity: entra}}>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(61,139,212,0.95) 0%, rgba(39,99,154,0) 65%)'}} />
      <AbsoluteFill style={{backgroundImage: 'radial-gradient(rgba(255,255,255,0.14) 2.5px, transparent 3px)', backgroundSize: '50px 50px', backgroundPosition: `${(f * 0.8) % 50}px ${(f * 0.4) % 50}px`}} />
      <div style={{position: 'absolute', left: 240, top: 680, width: 600, clipPath: `inset(0 0 ${(1 - logo) * 100}% 0)`, transform: `translateY(${(1 - logo) * 30}px)`}}>
        <Img src={staticFile('logos/logo_westhill_blanco_total.png')} style={{width: '100%'}} />
      </div>
      <div style={{position: 'absolute', top: 1020, width: '100%', textAlign: 'center', opacity: t, transform: `translateY(${(1 - t) * 20}px)`}}>
        <span style={{fontFamily: F.sans, fontWeight: 900, fontSize: 46, letterSpacing: 10, color: C.amarillo}}>#SOMOSWESTHILL</span>
      </div>
      <AbsoluteFill style={{background: '#000', opacity: negro}} />
      <Sfx at={10} name="whoosh_largo" volume={0.35} />
    </AbsoluteFill>
  );
};

/** Pista provisional (original, sfx/generar_musica.py con el drop en el segundo 9.6 = inicio del título) */
const MUSICA = 'recapnov/provisional.wav';
export const RecapNoviembre: React.FC<{music?: boolean}> = ({music = true}) => (
  <AbsoluteFill style={{background: '#000'}}>
    <Sequence durationInFrames={FRIO_F}>
      <Frio />
      {/* voz del Dr. Asisclo (de la toma original con audio) */}
      <Audio src={staticFile('recapnov/asisclo_frio.wav')} volume={(fr) => interpolate(fr, [0, 4, FRIO_F - 8, FRIO_F], [0, 1, 1, 0], clamp)} />
    </Sequence>
    <Sequence from={FRIO_F} durationInFrames={TITULO_F}>
      <Titulo />
    </Sequence>
    {SECCIONES.map((s, i) => (
      <Sequence key={i} from={ARRANQUES.secciones[i]} durationInFrames={durSeccion(s)}>
        <SeccionVid s={s} />
      </Sequence>
    ))}
    <Sequence from={ARRANQUES.fin} durationInFrames={FIN_F}>
      <Fin />
    </Sequence>
    <Sequence from={FRIO_F} durationInFrames={ARRANQUES.fin - FRIO_F}>
      <Banner />
    </Sequence>
    <Grain opacity={0.04} />
    {music && <Audio src={staticFile(MUSICA)} volume={(fr) => interpolate(fr, [0, 10, FRIO_F - 10, FRIO_F, RECAP_NOV_FRAMES - 40, RECAP_NOV_FRAMES], [0, 0.16, 0.16, 0.8, 0.8, 0], clamp)} />}
  </AbsoluteFill>
);
