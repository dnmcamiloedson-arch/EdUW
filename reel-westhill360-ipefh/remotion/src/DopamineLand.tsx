import React from 'react';
import {AbsoluteFill, Audio, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Sfx} from './shots';
import {F, SAFE_X, ease, tw} from './theme';

// ---------------------------------------------------------------------------
// Historia (9:16, 37 s): Coordinación de Inclusión — cierre de cuatrimestre de Aprendizaje en Comunidad en
// Dopamine Land. Textos tomados del copy que mandó la coordinación (luces, colores, sonidos; coordinación motriz,
// orientación espacial, conciencia corporal; guerrita de almohadas; aprendiendo en movimiento y riéndonos juntos).
// Música original pop/house 120 BPM (1 compás = 60 cuadros), drop al terminar la intro y mini-break justo antes
// de la guerrita de almohadas:
//   python3 sfx/generar_musica.py remotion/public/dopamine/musica.wav 37.6 30 20 6
//  1. Intro (3 compases): la entrada — "Así cerramos el cuatrimestre · APRENDIZAJE EN COMUNIDAD · en DOPAMINE LAND".
//  2. Sentidos (4): "Despertamos la curiosidad con" + LUCES / COLORES / SONIDOS (una palabra por toma).
//  3. Movimiento (4): "Aprendimos en movimiento" + ORIENTACIÓN ESPACIAL / CONCIENCIA CORPORAL / COORDINACIÓN MOTRIZ.
//  4. Almohadas (4): "¡Y hasta una GUERRITA DE ALMOHADAS!" con golpes "¡PUM!".
//  5. Cierre (3.5): "Aprendiendo en movimiento y RIÉNDONOS JUNTOS", logo y Coordinación de Inclusión.
// Clips de WhatsApp (478x850) reescalados a 1080x1920 en public/dopamine/d1..d7.mp4 (d7 = guerrita, 38 s;
// después del segundo 18 la cámara va de lado y no se usa).
// ---------------------------------------------------------------------------
const W = 1080;
const H = 1920;
const XF = 12; // fundido entre tomas
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ROSA = '#FF4FB3';
const CIAN = '#45E3FF';
const VIOLETA = '#A97BFF';
const AMARILLO = '#FFE14F';
const VERDE = '#6CFF9E';
const NEON = [ROSA, CIAN, AMARILLO, VIOLETA, VERDE];
const LOGO = staticFile('logos/logo_westhill_blanco_total.png');
const d = (n: number) => staticFile(`dopamine/d${n}.mp4`);

type Toma = {n: number; desde: number; dur: number; rate?: number; z0?: number; z1?: number};
const SEGMENTOS: {id: string; tomas: Toma[]}[] = [
  {id: 'intro', tomas: [{n: 1, desde: 1.5, dur: 180, z0: 1.12, z1: 1.02}]},
  {id: 'sentidos', tomas: [{n: 6, desde: 0.2, dur: 80}, {n: 2, desde: 0.5, dur: 80}, {n: 5, desde: 0.0, dur: 80}]},
  {id: 'movimiento', tomas: [{n: 3, desde: 0.2, dur: 80}, {n: 4, desde: 0.0, dur: 80}, {n: 5, desde: 3.4, dur: 80}]},
  {id: 'almohadas', tomas: [{n: 7, desde: 0.0, dur: 120}, {n: 7, desde: 6.5, dur: 120}]},
  {id: 'cierre', tomas: [{n: 2, desde: 3.5, dur: 210, rate: 0.95, z0: 1.12, z1: 1.0}]},
];
const INICIO: Record<string, number> = {};
let acum = 0;
const TOMAS_ABS: (Toma & {from: number})[] = [];
for (const s of SEGMENTOS) {
  INICIO[s.id] = acum;
  for (const t of s.tomas) {
    TOMAS_ABS.push({...t, from: acum});
    acum += t.dur;
  }
}
export const DOPAMINE_FRAMES = acum; // 1110

const hh = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

// ---------------------------------------------------------------------------
// Piezas
// ---------------------------------------------------------------------------
const Clip: React.FC<{t: Toma; entra: boolean}> = ({t, entra}) => {
  const f = useCurrentFrame();
  const total = t.dur + (entra ? XF : 0);
  const z0 = t.z0 ?? 1.02;
  const z1 = t.z1 ?? 1.1;
  const z = z0 + (z1 - z0) * (f / total);
  const o = entra ? tw(f, [0, XF], [0, 1], ease.inOut) : 1;
  return (
    <AbsoluteFill style={{opacity: o, overflow: 'hidden'}}>
      <OffthreadVideo src={d(t.n)} startFrom={Math.round(t.desde * 30)} playbackRate={t.rate ?? 1} muted style={{width: W, height: H, objectFit: 'cover', transform: `scale(${z})`, filter: 'saturate(1.2) contrast(1.08)'}} />
    </AbsoluteFill>
  );
};

/** Destello de color en cada cambio de toma (rosa → cian) */
const Destello: React.FC<{i: number}> = ({i}) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [0, XF / 2, XF], [0, 1, 0], clamp);
  const a = NEON[i % NEON.length];
  const b = NEON[(i + 2) % NEON.length];
  return <AbsoluteFill style={{background: `linear-gradient(${120 + i * 40}deg, ${a} 0%, rgba(0,0,0,0) 55%, ${b} 100%)`, opacity: 0.4 * p, mixBlendMode: 'screen'}} />;
};

/** Burbujas de luz de colores que suben (como los globos neón del lugar) */
const Burbujas: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {Array.from({length: 34}).map((_, i) => {
        const x = hh(i) * W + Math.sin(f / (36 + hh(i + 3) * 40) + i) * 34;
        const y = ((hh(i + 7) * H - f * (0.8 + hh(i + 11) * 1.8)) % (H + 80) + H + 80) % (H + 80) - 40;
        const r = 3 + hh(i + 5) * 7;
        const c = NEON[i % NEON.length];
        const a = 0.3 + 0.45 * (0.5 + 0.5 * Math.sin(f / 10 + i * 1.7));
        return <div key={i} style={{position: 'absolute', left: x, top: y, width: r * 2, height: r * 2, borderRadius: '50%', background: `radial-gradient(circle at 35% 35%, #fff 0%, ${c} 45%, rgba(0,0,0,0) 72%)`, opacity: a, boxShadow: `0 0 ${r * 3}px ${r * 0.8}px ${c}`}} />;
      })}
    </AbsoluteFill>
  );
};

const Banderin: React.FC = () => {
  const f = useCurrentFrame();
  const p = tw(f, [0, 20], [0, 1]);
  const sale = tw(f, [DOPAMINE_FRAMES - 20, DOPAMINE_FRAMES - 6], [0, 1]);
  return (
    <div style={{position: 'absolute', right: SAFE_X, top: 130, width: 150, opacity: p * (1 - sale), transform: `translateY(${(1 - p) * -30}px)`, filter: 'drop-shadow(0 8px 14px rgba(0,0,0,0.35))'}}>
      <Img src={staticFile('logos/banderin_uw.png')} style={{width: '100%', display: 'block'}} />
    </div>
  );
};

const sombra = '0 4px 22px rgba(0,0,0,0.85)';
const neon = (c: string) => `0 0 10px ${c}, 0 0 28px ${c}, 0 0 54px ${c}, 0 6px 26px rgba(0,0,0,0.6)`;

const Bloque: React.FC<{top: number; children: React.ReactNode}> = ({top, children}) => (
  <div style={{position: 'absolute', left: 60, right: 60, top, textAlign: 'center', color: '#fff'}}>{children}</div>
);

/** Frase que entra palabra por palabra; las palabras con * van en rosa neón */
const Frase: React.FC<{texto: string; at: number; hasta: number; estilo: React.CSSProperties; paso?: number; color?: string}> = ({texto, at, hasta, estilo, paso = 4, color = ROSA}) => {
  const f = useCurrentFrame();
  const s = tw(f, [hasta - 10, hasta], [0, 1], ease.in);
  return (
    <div style={estilo}>
      {texto.split(' ').map((p, i) => {
        const q = tw(f, [at + i * paso, at + i * paso + 14], [0, 1], ease.out);
        const marca = p.includes('*');
        return (
          <span key={i} style={{display: 'inline-block', marginRight: '0.26em', opacity: q * (1 - s), transform: `translateY(${(1 - q) * 20}px)`, filter: q < 0.98 ? `blur(${(1 - q) * 8}px)` : undefined, color: marca ? color : undefined, textShadow: marca ? neon(color) : undefined}}>
            {p.replace(/\*/g, '')}
          </span>
        );
      })}
    </div>
  );
};

/** Rebote tipo resorte (0 → 1 pasando un poco de 1) */
const rebote = (f: number, at: number) => {
  const t = Math.max(0, f - at);
  if (t <= 0) return 0;
  return 1 - Math.exp(-t / 5) * Math.cos(t / 3.2);
};

/** Palabra grande en neón (Figtree Black). multicolor: cada letra de un color. Líneas con "|" */
const Grande: React.FC<{texto: string; at: number; hasta: number; color?: string; max?: number; multicolor?: boolean; parpadeo?: boolean}> = ({texto, at, hasta, color = CIAN, max = 150, multicolor, parpadeo}) => {
  const f = useCurrentFrame();
  const lineas = texto.split('|');
  const largo = Math.max(...lineas.map((l) => l.length));
  const size = Math.min(max, 960 / (largo * 0.74));
  const s = tw(f, [hasta - 10, hasta], [0, 1], ease.in);
  // encendido de letrero: dos parpadeos rápidos al entrar
  const enc = parpadeo ? (f < at ? 0 : f < at + 3 ? 1 : f < at + 5 ? 0.25 : f < at + 8 ? 1 : f < at + 9 ? 0.4 : 1) : 1;
  let k = 0;
  return (
    <div style={{fontFamily: F.wrap, fontWeight: 900, fontSize: size, lineHeight: 0.98, letterSpacing: size * 0.01, opacity: 1 - s}}>
      {lineas.map((l, li) => (
        <div key={li}>
          {l.split('').map((ch, i) => {
            const q = Math.max(0, rebote(f, at + (k++) * 1.6 + li * 4));
            const c = multicolor ? NEON[(i + li) % NEON.length] : color;
            return (
              <span key={i} style={{display: 'inline-block', minWidth: ch === ' ' ? '0.28em' : undefined, color: '#fff', WebkitTextStroke: `${size * 0.012}px ${c}`, textShadow: neon(c), opacity: Math.min(1, q * 1.4) * enc, transform: `translateY(${(1 - q) * 60}px) scale(${0.6 + 0.4 * q})`}}>
                {ch}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

const SERIF: React.CSSProperties = {fontFamily: F.serif, fontStyle: 'italic', fontWeight: 600, fontSize: 62, lineHeight: 1.2, textShadow: sombra};
const SANS_SM: React.CSSProperties = {fontFamily: F.sans, fontWeight: 800, fontSize: 38, letterSpacing: 7, textShadow: sombra};

/** Barras de ecualizador que saltan (para SONIDOS) */
const Ecualizador: React.FC<{at: number; hasta: number}> = ({at, hasta}) => {
  const f = useCurrentFrame();
  const a = tw(f, [at, at + 12], [0, 1], ease.out) * (1 - tw(f, [hasta - 10, hasta], [0, 1]));
  return (
    <div style={{display: 'flex', justifyContent: 'center', alignItems: 'flex-end', gap: 12, height: 110, marginTop: 22, opacity: a}}>
      {Array.from({length: 13}).map((_, i) => {
        const v = 0.25 + 0.75 * Math.abs(Math.sin(f / (3 + hh(i) * 3) + i * 1.3)) * (1 - Math.abs(i - 6) / 9);
        const c = NEON[i % NEON.length];
        return <div key={i} style={{width: 22, height: 110 * v * a, borderRadius: 11, background: c, boxShadow: `0 0 16px ${c}`}} />;
      })}
    </div>
  );
};

/** Estrellita de cómic "¡PUM!" para los almohadazos */
const Pum: React.FC<{at: number; x: number; y: number; color: string; texto?: string; giro?: number}> = ({at, x, y, color, texto = '¡PUM!', giro = -10}) => {
  const f = useCurrentFrame();
  const q = Math.max(0, rebote(f, at));
  const s = tw(f, [at + 26, at + 34], [0, 1], ease.in);
  if (f < at) return null;
  const pts = Array.from({length: 24}).map((_, i) => {
    const r = i % 2 === 0 ? 50 : 34;
    const a = (i / 24) * Math.PI * 2;
    return `${50 + r * Math.cos(a)},${50 + r * Math.sin(a)}`;
  });
  return (
    <div style={{position: 'absolute', left: x - 170, top: y - 170, width: 340, height: 340, transform: `scale(${q}) rotate(${giro}deg)`, opacity: 1 - s}}>
      <svg viewBox="0 0 100 100" style={{position: 'absolute', inset: 0, filter: `drop-shadow(0 0 18px ${color})`}}>
        <polygon points={pts.join(' ')} fill={color} stroke="#fff" strokeWidth={2.2} strokeLinejoin="round" />
      </svg>
      <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.wrap, fontWeight: 900, fontSize: 70, color: '#fff', WebkitTextStroke: '3px #1A0B33', paintOrder: 'stroke', textShadow: '0 5px 0 #1A0B33'}}>{texto}</div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// Textos por segmento
// ---------------------------------------------------------------------------
const TextoIntro: React.FC = () => (
  <>
    <Bloque top={300}>
      <Frase texto="Así cerramos el cuatrimestre" at={8} hasta={178} estilo={SERIF} paso={3} />
      <Frase texto="APRENDIZAJE EN COMUNIDAD" at={30} hasta={178} estilo={{...SANS_SM, marginTop: 12}} paso={5} />
    </Bloque>
    <Bloque top={1180}>
      <Frase texto="en" at={70} hasta={178} estilo={SERIF} />
      <Grande texto="DOPAMINE|LAND" at={80} hasta={178} color={ROSA} max={180} parpadeo />
    </Bloque>
  </>
);

const PALABRAS_SENTIDOS: {p: string; c: string; multi?: boolean}[] = [
  {p: 'LUCES', c: AMARILLO},
  {p: 'COLORES', c: ROSA, multi: true},
  {p: 'SONIDOS', c: CIAN},
];
const TextoSentidos: React.FC = () => (
  <>
    <Bloque top={320}>
      <Frase texto="Despertamos la *curiosidad* con" at={6} hasta={236} estilo={SERIF} paso={3} color={CIAN} />
    </Bloque>
    {PALABRAS_SENTIDOS.map(({p, c, multi}, i) => (
      <Bloque key={p} top={1240}>
        <Grande texto={p} at={i * 80 + 8} hasta={i * 80 + 80} color={c} multicolor={multi} max={190} parpadeo={i === 0} />
        {p === 'SONIDOS' && <Ecualizador at={i * 80 + 14} hasta={i * 80 + 80} />}
      </Bloque>
    ))}
  </>
);

const HABILIDADES: [string, string][] = [
  ['ORIENTACIÓN|ESPACIAL', CIAN],
  ['CONCIENCIA|CORPORAL', VIOLETA],
  ['COORDINACIÓN|MOTRIZ', VERDE],
];
const TextoMovimiento: React.FC = () => (
  <>
    <Bloque top={320}>
      <Frase texto="Y pusimos en juego la" at={6} hasta={236} estilo={SERIF} paso={3} />
    </Bloque>
    {HABILIDADES.map(([p, c], i) => (
      <Bloque key={p} top={1220}>
        <Grande texto={p} at={i * 80 + 8} hasta={i * 80 + 80} color={c} max={130} />
      </Bloque>
    ))}
  </>
);

const TextoAlmohadas: React.FC = () => (
  <>
    <Bloque top={290}>
      <Frase texto="¡Y hasta una" at={2} hasta={118} estilo={SERIF} />
      <Grande texto="GUERRITA DE|ALMOHADAS!" at={8} hasta={118} color={ROSA} max={140} />
    </Bloque>
    <Pum at={34} x={230} y={1320} color={AMARILLO} />
    <Pum at={70} x={840} y={1180} color={CIAN} texto="¡ZAS!" giro={12} />
    <Bloque top={1330}>
      <Frase texto="Entre *risas* y almohadas *volando*" at={128} hasta={238} estilo={SERIF} paso={3} color={AMARILLO} />
    </Bloque>
    <Pum at={150} x={820} y={560} color={VERDE} giro={8} />
    <Pum at={190} x={250} y={700} color={ROSA} texto="¡PAF!" giro={-14} />
  </>
);

const Cierre: React.FC = () => {
  const f = useCurrentFrame();
  const oscuro = tw(f, [0, 30], [0, 1]);
  const logo = tw(f, [100, 120], [0, 1], ease.out);
  const coord = tw(f, [112, 132], [0, 1], ease.out);
  const negro = tw(f, [196, 210], [0, 1]);
  return (
    <>
      <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 50%, rgba(20,6,40,${0.35 * oscuro}) 0%, rgba(10,4,26,${0.78 * oscuro}) 80%)`}} />
      <Bloque top={420}>
        <Frase texto="Aprendiendo en *movimiento*" at={10} hasta={230} estilo={SERIF} paso={4} color={CIAN} />
        <Frase texto="y" at={30} hasta={230} estilo={{...SERIF, marginTop: 6}} />
        <Grande texto="RIÉNDONOS|JUNTOS" at={38} hasta={230} color={ROSA} max={160} multicolor />
      </Bloque>
      <Img src={LOGO} style={{position: 'absolute', left: W / 2 - 210, top: 1260, width: 420, opacity: logo, transform: `translateY(${(1 - logo) * 24}px)`, filter: 'drop-shadow(0 8px 24px rgba(0,0,0,0.6))'}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 1470, textAlign: 'center', opacity: coord, transform: `translateY(${(1 - coord) * 16}px)`}}>
        <div style={{display: 'inline-block', width: 140, height: 4, borderRadius: 2, background: `linear-gradient(90deg, ${ROSA}, ${CIAN})`, marginBottom: 18, boxShadow: `0 0 12px ${ROSA}`}} />
        <div style={{fontFamily: F.serif, fontStyle: 'italic', fontWeight: 600, fontSize: 56, color: '#fff', textShadow: sombra}}>Coordinación de Inclusión</div>
      </div>
      <AbsoluteFill style={{background: '#000', opacity: negro}} />
    </>
  );
};

const TEXTOS: Record<string, React.FC> = {intro: TextoIntro, sentidos: TextoSentidos, movimiento: TextoMovimiento, almohadas: TextoAlmohadas, cierre: Cierre};

// ---------------------------------------------------------------------------
// Composición
// ---------------------------------------------------------------------------
export const DopamineLand: React.FC<{music?: boolean}> = ({music = true}) => {
  const A = INICIO.almohadas;
  return (
    <AbsoluteFill style={{background: '#0A0418'}}>
      {TOMAS_ABS.map((t, i) => {
        const entra = i > 0;
        const from = entra ? t.from - XF : t.from;
        return (
          <Sequence key={`${t.n}-${i}`} from={from} durationInFrames={t.dur + (entra ? XF : 0)}>
            <Clip t={t} entra={entra} />
          </Sequence>
        );
      })}
      {/* gradación: viñeta, sombra arriba y abajo para los textos y un grano ligero (los clips son de baja resolución) */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 50%, rgba(10,4,26,0.5) 100%)'}} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(10,4,26,0.55) 0%, rgba(10,4,26,0) 30%, rgba(10,4,26,0) 52%, rgba(10,4,26,0.7) 100%)'}} />
      {TOMAS_ABS.slice(1).map((t, i) => (
        <Sequence key={`d${i}`} from={t.from - XF} durationInFrames={XF}>
          <Destello i={i} />
        </Sequence>
      ))}
      <Burbujas />
      {SEGMENTOS.map((s) => {
        const T = TEXTOS[s.id];
        const dur = s.tomas.reduce((a, t) => a + t.dur, 0);
        return (
          <Sequence key={s.id} from={INICIO[s.id]} durationInFrames={dur}>
            <T />
          </Sequence>
        );
      })}
      <Banderin />

      {/* efectos */}
      {['sentidos', 'movimiento', 'cierre'].map((id) => (
        <Sfx key={id} at={INICIO[id] - 10} name="whoosh" volume={0.18} />
      ))}
      {[0, 1, 2].map((i) => (
        <Sfx key={`s${i}`} at={INICIO.sentidos + i * 80 + 8} name="pop" volume={0.3} />
      ))}
      {[0, 1, 2].map((i) => (
        <Sfx key={`m${i}`} at={INICIO.movimiento + i * 80 + 8} name="pop" volume={0.3} />
      ))}
      <Sfx at={A} name="impact" volume={0.3} />
      {[34, 70, 150, 190].map((t) => (
        <Sfx key={`p${t}`} at={A + t} name="pop" volume={0.4} />
      ))}
      {music && <Audio src={staticFile('dopamine/musica.wav')} volume={(fr) => interpolate(fr, [0, 6, DOPAMINE_FRAMES - 24, DOPAMINE_FRAMES], [0, 0.55, 0.55, 0], clamp)} />}
    </AbsoluteFill>
  );
};
