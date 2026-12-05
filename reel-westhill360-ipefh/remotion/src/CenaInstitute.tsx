import React from 'react';
import {AbsoluteFill, Audio, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Grain} from './components';
import {F, ease, tw} from './theme';

// ---------------------------------------------------------------------------
// Historia (9:16, 43 s) de la cena de fin de año de colaboradores de Westhill Institute: agradecimiento al
// personal ("Westhill wouldn't be possible without you"). Tomas en public/cenawi (proxies 1080×1920 de los
// IMG_52xx.mov del cliente, sin audio en el video), textos en inglés con el estilo de la cortinilla (Playfair
// Display + Open Sans, filete dorado), nieve suave y cierre sobre el fondo crema de la cortinilla con el logo.
// Música original: sfx/generar_musica_emotiva.py cenawi/musica.wav 1 4 12 20 3.2 (acorde final en 40 s).
// ---------------------------------------------------------------------------
const W = 1080;
const H = 1920;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ORO = '#D9BC7E';
const X = 8; // fundido entre tomas

type Toma = {n: string; desde: number; dur: number; foco?: string};
// detalle → llegada → regalo → mesas → reconocimientos → rifa → la cena desde arriba
const TOMAS: Toma[] = [
  {n: 'IMG_5240', desde: 0.3, dur: 60}, // centro de mesa
  {n: 'IMG_5224', desde: 0.2, dur: 54}, // llegada
  {n: 'IMG_5218', desde: 0.8, dur: 48}, // lobby
  {n: 'IMG_5219', desde: 0.3, dur: 60}, // el regalo
  {n: 'IMG_5217', desde: 0.6, dur: 54},
  {n: 'IMG_5226', desde: 0.4, dur: 48},
  {n: 'IMG_5242', desde: 0.3, dur: 54}, // las mesas
  {n: 'IMG_5245', desde: 0.6, dur: 54},
  {n: 'IMG_5247', desde: 1.0, dur: 54},
  {n: 'IMG_5256', desde: 0.8, dur: 54},
  {n: 'IMG_5229', desde: 0.2, dur: 48},
  {n: 'IMG_5276', desde: 0.6, dur: 54}, // reconocimientos
  {n: 'IMG_5281', desde: 0.0, dur: 48},
  {n: 'IMG_5315', desde: 0.6, dur: 54},
  {n: 'IMG_5301', desde: 0.8, dur: 54},
  {n: 'IMG_5352', desde: 1.0, dur: 48}, // rifa: ¡ganó!
  {n: 'IMG_5349', desde: 0.0, dur: 48},
  {n: 'IMG_5338', desde: 2.2, dur: 42},
  {n: 'IMG_5335', desde: 0.3, dur: 42},
  {n: 'IMG_5337', desde: 0.6, dur: 48},
  {n: 'IMG_5353', desde: 0.3, dur: 54},
  {n: 'IMG_5234', desde: 0.6, dur: 60}, // la cena desde arriba
  {n: 'IMG_5237', desde: 0.3, dur: 60},
];
const T: number[] = [];
let acc = 0;
for (const t of TOMAS) {
  T.push(acc);
  acc += t.dur;
}
const T_CIERRE = acc; // 1200 (acorde final de la música en 1260)
export const CENA_FRAMES = T_CIERRE + 150; // 45 s

/** cada frase: [inicio, fin, texto con *cursiva*, posición vertical] */
const FRASES: [number, number, string, number][] = [
  [14, 110, 'One night to celebrate *the people behind it all.*', 1290],
  [170, 322, 'Thank you for your *time*, your *talent* and your *heart.*', 330],
  [334, 486, 'More than colleagues, *a team.*', 1330],
  [496, 636, 'Every day, *you* make Westhill possible.', 1300],
  [650, 794, '*Your dedication* leaves a mark.', 330],
  [806, 900, '*And a little luck, too!*', 330],
  [1044, 1192, "Westhill wouldn't be possible *without you.*", 1270],
];

const hh = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

const Clip: React.FC<{t: Toma}> = ({t}) => {
  const f = useCurrentFrame();
  const z = interpolate(f, [0, t.dur + X], [1.02, 1.09]);
  const a = interpolate(f, [0, X], [0, 1], clamp);
  return (
    <AbsoluteFill style={{opacity: a}}>
      <AbsoluteFill style={{transform: `scale(${z})`, filter: 'contrast(1.05) saturate(1.06) brightness(1.02)'}}>
        <OffthreadVideo src={staticFile(`cenawi/${t.n}.mp4`)} startFrom={Math.round(t.desde * 30)} muted style={{width: W, height: H, objectFit: 'cover', objectPosition: t.foco ?? '50% 50%'}} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** nieve blanca muy suave sobre las tomas */
const Nieve: React.FC<{n: number; alfa: number}> = ({n, alfa}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {Array.from({length: n}).map((_, i) => {
        const v = 0.8 + hh(i + 3) * 1.6;
        const y = ((hh(i) * H + f * v) % (H + 40)) - 20;
        const x = hh(i + 1) * W + 24 * Math.sin(f / (40 + hh(i + 2) * 40) + i);
        const r = 2.5 + hh(i + 4) * 5;
        return <div key={i} style={{position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: '50%', background: 'radial-gradient(circle, #fff 0%, rgba(255,255,255,0.8) 45%, rgba(255,255,255,0) 72%)', opacity: alfa * (0.5 + 0.5 * hh(i + 5)), filter: r > 6 ? 'blur(1.5px)' : undefined}} />;
      })}
    </AbsoluteFill>
  );
};

const Destello: React.FC<{x: number; y: number; s: number; a: number}> = ({x, y, s, a}) =>
  a <= 0.01 ? null : (
    <svg width={s * 2} height={s * 2} viewBox="-10 -10 20 20" style={{position: 'absolute', left: x - s, top: y - s, opacity: a, filter: `drop-shadow(0 0 ${s / 3}px ${ORO})`}}>
      <path d="M0 -10 L1.6 -1.6 L10 0 L1.6 1.6 L0 10 L-1.6 1.6 L-10 0 L-1.6 -1.6 Z" fill="#F4E3B5" />
    </svg>
  );

/** frase: palabras que entran con desenfoque, filete dorado que se abre y destellos; sale suave */
const Frase: React.FC<{texto: string; dur: number; y: number; color?: string; sombra?: boolean}> = ({texto, dur, y, color = '#FFFFFF', sombra = true}) => {
  const f = useCurrentFrame();
  // palabras con tramos en cursiva (así "*time*," no deja espacio antes de la coma)
  const palabras: {t: string; it: boolean}[][] = [];
  let it = false;
  let actual: {t: string; it: boolean}[] = [];
  for (const ch of texto) {
    if (ch === '*') it = !it;
    else if (ch === ' ') {
      if (actual.length) palabras.push(actual);
      actual = [];
    } else if (actual.length && actual[actual.length - 1].it === it) actual[actual.length - 1].t += ch;
    else actual.push({t: ch, it});
  }
  if (actual.length) palabras.push(actual);
  const largo = texto.replace(/\*/g, '').length;
  const tam = largo <= 24 ? 104 : largo <= 36 ? 90 : 80;
  const sale = tw(f, [dur - 16, dur], [0, 1], ease.in);
  const filete = tw(f, [8, 34], [0, 1], ease.out);
  return (
    <AbsoluteFill style={{opacity: 1 - sale, filter: sale > 0 ? `blur(${sale * 10}px)` : undefined}}>
      {/* sombra suave detrás del texto: se lee aunque la toma sea clara (techos blancos) */}
      {sombra && <div style={{position: 'absolute', left: -60, right: -60, top: y - 150, height: 560, background: 'radial-gradient(ellipse at 50% 50%, rgba(12,9,6,0.62) 0%, rgba(12,9,6,0.38) 42%, rgba(12,9,6,0) 70%)', opacity: tw(f, [0, 14], [0, 1])}} />}
      <div style={{position: 'absolute', left: 90, right: 90, top: y, textAlign: 'center'}}>
        <div style={{width: 160 * filete, height: 2, background: ORO, margin: '0 auto 26px', boxShadow: sombra ? '0 0 8px rgba(0,0,0,0.4)' : undefined}} />
        <div style={{fontFamily: F.serif, fontWeight: 400, fontSize: tam, lineHeight: 1.12, color, textWrap: 'balance' as React.CSSProperties['textWrap'], textShadow: sombra ? '0 4px 24px rgba(0,0,0,0.55), 0 1px 3px rgba(0,0,0,0.5)' : undefined}}>
          {palabras.map((segs, i) => {
            const q = tw(f, [4 + i * 4, 24 + i * 4], [0, 1], ease.out);
            return (
              <span key={i} style={{display: 'inline-block', marginRight: tam * 0.25, opacity: q, transform: `translateY(${(1 - q) * 22}px)`, filter: q < 0.98 ? `blur(${(1 - q) * 9}px)` : undefined}}>
                {segs.map((sg, j) => (
                  <span key={j} style={{fontStyle: sg.it ? 'italic' : 'normal', color: sg.it && sombra ? '#FFF4DA' : undefined}}>
                    {sg.t}
                  </span>
                ))}
              </span>
            );
          })}
        </div>
      </div>
      {Array.from({length: 5}).map((_, i) => {
        const t0 = 26 + i * 8;
        const a = interpolate(f, [t0, t0 + 5, t0 + 20], [0, 1, 0], clamp);
        return <Destello key={i} x={150 + hh(i + 30) * 780} y={y - 20 + hh(i + 31) * 260} s={10 + hh(i + 32) * 8} a={a} />;
      })}
    </AbsoluteFill>
  );
};

/** cierre: fondo crema de la cortinilla, logo, "Thank you." y nieve con orilla azul */
const Cierre: React.FC = () => {
  const f = useCurrentFrame();
  const entra = tw(f, [0, 24], [0, 1], ease.inOut);
  const logo = tw(f, [14, 40], [0, 1], ease.out);
  const linea = tw(f, [70, 100], [0, 1], ease.out);
  const negro = tw(f, [CENA_FRAMES - T_CIERRE - 14, CENA_FRAMES - T_CIERRE], [0, 1]);
  const brillo = interpolate(f, [40, 90], [-0.4, 1.4], clamp);
  const m = `url(${staticFile('institute/35_Logotipo_Westhill_Institute.png')})`;
  return (
    <AbsoluteFill style={{opacity: entra}}>
      <Img src={staticFile('institute/fondo.jpg')} style={{position: 'absolute', left: (W - H * (1920 / 1080)) / 2, top: 0, width: H * (1920 / 1080), height: H}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(255,244,222,0.7) 0%, rgba(255,244,222,0) 60%)'}} />
      <div style={{position: 'absolute', left: (W - 640) / 2, top: 560, width: 640, height: 640 * (217 / 548), opacity: logo, transform: `translateY(${(1 - logo) * 24}px)`}}>
        <Img src={staticFile('institute/35_Logotipo_Westhill_Institute.png')} style={{width: '100%', height: '100%'}} />
        <div style={{position: 'absolute', inset: 0, WebkitMaskImage: m, maskImage: m, WebkitMaskSize: '100% 100%', maskSize: '100% 100%', background: `linear-gradient(110deg, rgba(255,255,255,0) ${brillo * 100 - 15}%, rgba(255,250,225,0.85) ${brillo * 100}%, rgba(255,255,255,0) ${brillo * 100 + 15}%)`, mixBlendMode: 'screen'}} />
      </div>
      <Sequence from={44} layout="none">
        <Frase texto="*Thank you.*" dur={400} y={900} color="#163852" sombra={false} />
      </Sequence>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1110, textAlign: 'center', opacity: linea}}>
        <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22}}>
          <div style={{width: 90 * linea, height: 2, background: '#B59A60'}} />
          <span style={{fontFamily: F.abierta, fontWeight: 600, fontSize: 34, letterSpacing: 3, color: '#284B5E'}}>END OF YEAR CELEBRATION</span>
          <div style={{width: 90 * linea, height: 2, background: '#B59A60'}} />
        </div>
      </div>
      <AbsoluteFill style={{background: '#000', opacity: negro}} />
    </AbsoluteFill>
  );
};

export const CenaInstitute: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {TOMAS.map((t, i) => (
        <Sequence key={t.n} from={T[i]} durationInFrames={t.dur + X}>
          <Clip t={t} />
        </Sequence>
      ))}
      {/* tono cálido y oscurecido abajo para que se lean las frases */}
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(20,12,6,0.25) 0%, rgba(20,12,6,0) 22%, rgba(20,12,6,0) 50%, rgba(20,12,6,0.62) 78%, rgba(20,12,6,0.4) 100%)'}} />
      <AbsoluteFill style={{background: 'rgba(255,190,120,0.06)', mixBlendMode: 'soft-light'}} />
      {/* logo blanco arriba al inicio */}
      <Img src={staticFile('institute/35_Logotipo_Westhill_Institute.png')} style={{position: 'absolute', left: (W - 380) / 2, top: 270, width: 380, filter: 'brightness(0) invert(1) drop-shadow(0 4px 16px rgba(0,0,0,0.5))', opacity: interpolate(f, [6, 26, 100, 118], [0, 0.95, 0.95, 0], clamp)}} />
      <Nieve n={40} alfa={0.7} />
      {FRASES.map(([a, b, t, y]) => (
        <Sequence key={t} from={a} durationInFrames={b - a}>
          <Frase texto={t} dur={b - a} y={y} />
        </Sequence>
      ))}
      <Sequence from={T_CIERRE} durationInFrames={CENA_FRAMES - T_CIERRE}>
        <Cierre />
      </Sequence>
      <Grain opacity={0.05} />
      <Audio src={staticFile('cenawi/musica.wav')} volume={(fr) => interpolate(fr, [0, 10, CENA_FRAMES - 24, CENA_FRAMES], [0, 0.9, 0.9, 0], clamp)} />
    </AbsoluteFill>
  );
};
