import React from 'react';
import {AbsoluteFill, Audio, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Sfx} from './shots';
import {F, ease, tw} from './theme';

// ---------------------------------------------------------------------------
// Reel (9:16, ~61 s): Westhill Institute — torneo de ajedrez con niños de otras escuelas. Colorido (es para niños).
// Textos en inglés; la voz en off la graba el equipo de la escuela (aquí sólo va el guion como texto en pantalla
// y la música; cuando llegue la voz se ajustan las duraciones de SEGMENTOS a sus frases).
// Música original jazz-funk juguetona (sfx/generar_musica_funk.py):
//   python3 sfx/generar_musica_funk.py remotion/public/ajedrez/musica.wav 61.4 58.1 5.5 9.5,24.5,38.2,47.2
// Transición entre bloques: un tablero de colores que se voltea casilla por casilla.
// El nombre "Wildcats Chess Tournament" sale de la sudadera oficial (ASOMEX · Westhill Institute): POR CONFIRMAR.
// Clips en public/ajedrez (a01 = apretón de manos, IMG_54xx reescalados a 1080x1920), equipo.jpg = foto del equipo.
// ---------------------------------------------------------------------------
const W = 1080;
const H = 1920;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ROJO = '#FF4B5C';
const AMARILLO = '#FFC83D';
const AZUL = '#2F80ED';
const VERDE = '#27C46B';
const MORADO = '#8E5CF7';
const NARANJA = '#FF8A2B';
const MARINO = '#14233C';
const COLORES = [ROJO, AMARILLO, AZUL, VERDE, MORADO, NARANJA];
const XF = 8;

type Toma = {n: string; desde: number; dur: number; rate?: number; foto?: boolean; pan?: boolean};
const SEG: {id: string; tomas: Toma[]}[] = [
  {id: 'saludo', tomas: [{n: 'a01', desde: 0, dur: 165}]},
  {id: 'titulo', tomas: [{n: 'IMG_5478', desde: 0, dur: 120}]},
  {id: 'bienvenida', tomas: [{n: 'mural', desde: 0, dur: 135}, {n: 'IMG_5459', desde: 0.5, dur: 75}]},
  {id: 'escuelas', tomas: [{n: 'IMG_5491', desde: 0, dur: 90}, {n: 'IMG_5486', desde: 0.3, dur: 75}, {n: 'IMG_5492', desde: 1.0, dur: 75}]},
  {id: 'tablero', tomas: [{n: 'IMG_5474', desde: 0, dur: 66}, {n: 'IMG_5483', desde: 0.5, dur: 60}, {n: 'IMG_5512', desde: 1.0, dur: 66}]},
  {id: 'valores', tomas: [{n: 'IMG_5511', desde: 0, dur: 45}, {n: 'IMG_5513', desde: 0.5, dur: 45}, {n: 'IMG_5514', desde: 0.3, dur: 45}]},
  {id: 'leccion', tomas: [{n: 'IMG_5488', desde: 3.8, dur: 84}]},
  {id: 'ganadores', tomas: [{n: 'ganadores1', desde: 0, dur: 135, foto: true}, {n: 'ganadores2', desde: 0, dur: 135, foto: true}]},
  // 5455 es horizontal (salen todos): paneo de izquierda a derecha en cámara lenta para ver a cada jugador
  {id: 'corazon', tomas: [{n: 'IMG_5455_ancho', desde: 0, dur: 166, rate: 0.6, pan: true}, {n: 'equipo', desde: 0, dur: 156, foto: true}]},
  {id: 'cierre', tomas: []},
];
const T_CIERRE = 96;
const INICIO: Record<string, number> = {};
const TOMAS: (Toma & {from: number})[] = [];
let acc = 0;
for (const s of SEG) {
  INICIO[s.id] = acc;
  for (const t of s.tomas) {
    TOMAS.push({...t, from: acc});
    acc += t.dur;
  }
}
INICIO.fin = acc + T_CIERRE;
export const AJEDREZ_FRAMES = acc + T_CIERRE;
const DUR = (id: string) => {
  const i = SEG.findIndex((s) => s.id === id);
  return (i < SEG.length - 1 ? INICIO[SEG[i + 1].id] : AJEDREZ_FRAMES) - INICIO[id];
};

const hh = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
/** salto con rebote (0 → 1 pasando un poco) */
const rebote = (t: number) => (t <= 0 ? 0 : 1 - Math.exp(-t / 5) * Math.cos(t / 3.2));

// ---------------------------------------------------------------------------
// Piezas visuales
// ---------------------------------------------------------------------------
const Clip: React.FC<{t: Toma; entra: boolean}> = ({t, entra}) => {
  const f = useCurrentFrame();
  const total = t.dur + (entra ? XF : 0);
  const z = 1.02 + 0.08 * (f / total);
  const o = entra ? tw(f, [0, XF], [0, 1], ease.inOut) : 1;
  const estilo: React.CSSProperties = {width: W, height: H, objectFit: 'cover', transform: `scale(${z})`, filter: 'saturate(1.25) contrast(1.06) brightness(1.03)'};
  const giro = t.n === 'ganadores2' ? 2 : -2;
  if (t.pan) {
    // video 16:9 a lo alto del reel (1920 → 3413 de ancho) y se recorre de izquierda a derecha
    const ancho = (H * 16) / 9;
    const x = -(ancho - W) * tw(f, [6, total - 6], [0, 1], ease.inOut);
    return (
      <AbsoluteFill style={{opacity: o, overflow: 'hidden'}}>
        <OffthreadVideo src={staticFile(`ajedrez/${t.n}.mp4`)} startFrom={Math.round(t.desde * 30)} playbackRate={t.rate ?? 1} muted style={{position: 'absolute', top: 0, left: x, width: ancho, height: H, filter: estilo.filter}} />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{opacity: o, overflow: 'hidden'}}>
      {t.foto ? (
        <AbsoluteFill style={{background: MARINO}}>
          {/* foto horizontal: fondo desenfocado y la foto completa al centro */}
          <Img src={staticFile(`ajedrez/${t.n}.jpg`)} style={{...estilo, filter: 'blur(30px) saturate(1.3) brightness(0.8)', transform: 'scale(1.2)'}} />
          <div style={{position: 'absolute', left: 30, right: 30, top: 640, transform: `scale(${1 + 0.06 * (f / total)}) rotate(${giro * (1 - tw(f, [0, 30], [0, 1], ease.out))}deg)`}}>
            <div style={{border: '14px solid #fff', borderRadius: 18, boxShadow: `14px 14px 0 ${AMARILLO}, 0 30px 60px rgba(0,0,0,0.4)`, overflow: 'hidden'}}>
              <Img src={staticFile(`ajedrez/${t.n}.jpg`)} style={{width: '100%', display: 'block'}} />
            </div>
          </div>
        </AbsoluteFill>
      ) : (
        <OffthreadVideo src={staticFile(`ajedrez/${t.n}.mp4`)} startFrom={Math.round(t.desde * 30)} playbackRate={t.rate ?? 1} muted style={estilo} />
      )}
    </AbsoluteFill>
  );
};

/** transición: tablero de colores que se voltea casilla por casilla (cubre a la mitad y descubre la nueva toma) */
const Tablero: React.FC<{semilla: number}> = ({semilla}) => {
  const f = useCurrentFrame();
  const C = 6;
  const R = 11;
  const s = W / C;
  return (
    <AbsoluteFill>
      {Array.from({length: C * R}).map((_, i) => {
        const c = i % C;
        const r = Math.floor(i / C);
        const d = (c + r) * 0.9; // diagonal
        const p = interpolate(f, [d, d + 7, d + 12, d + 19], [0, 1, 1, 0], clamp);
        if (p <= 0) return null;
        const oscura = (c + r) % 2 === 0;
        const col = oscura ? COLORES[(semilla + Math.floor((c + r) / 2)) % COLORES.length] : '#FFFFFF';
        return <div key={i} style={{position: 'absolute', left: c * s, top: r * s, width: s + 1, height: s + 1, background: col, transform: `scale(${p}) rotate(${(1 - p) * 90}deg)`}} />;
      })}
    </AbsoluteFill>
  );
};

/** piezas de ajedrez que flotan en las orillas */
const PIEZAS = ['♞', '♛', '♜', '♝', '♚', '♟'];
const Flotantes: React.FC<{a?: number}> = ({a = 1}) => {
  const f = useCurrentFrame();
  return (
    <>
      {Array.from({length: 8}).map((_, i) => {
        const izq = i % 2 === 0;
        const x = izq ? 30 + hh(i) * 120 : W - 150 + hh(i) * 110;
        const y = 280 + ((hh(i + 3) * 1300 - f * (0.6 + hh(i + 5) * 0.8)) % 1300 + 1300) % 1300;
        const col = COLORES[i % COLORES.length];
        return (
          <div key={i} style={{position: 'absolute', left: x, top: y, fontFamily: 'DejaVu Sans', fontSize: 70 + hh(i + 9) * 40, color: col, opacity: 0.85 * a, transform: `rotate(${18 * Math.sin(f / 20 + i)}deg)`, textShadow: '0 4px 0 rgba(0,0,0,0.25)', WebkitTextStroke: '3px #fff', paintOrder: 'stroke'}}>
            {PIEZAS[i % PIEZAS.length]}
          </div>
        );
      })}
    </>
  );
};

/** confeti de colores */
const Confeti: React.FC<{at: number; n?: number}> = ({at, n = 60}) => {
  const f = useCurrentFrame() - at;
  if (f < 0 || f > 110) return null;
  return (
    <>
      {Array.from({length: n}).map((_, i) => {
        const ang = -Math.PI / 2 + (hh(i + 40) - 0.5) * 2.2;
        const v = 22 + hh(i + 41) * 26;
        const x = W / 2 + Math.cos(ang) * v * f * 0.9;
        const y = 1150 + Math.sin(ang) * v * f + 0.55 * f * f;
        const a = interpolate(f, [0, 3, 80, 110], [0, 1, 1, 0], clamp);
        return <div key={i} style={{position: 'absolute', left: x, top: y, width: 18, height: i % 3 === 0 ? 18 : 30, borderRadius: i % 3 === 0 ? '50%' : 4, background: COLORES[i % COLORES.length], opacity: a, transform: `rotate(${f * (8 + hh(i) * 14)}deg)`}} />;
      })}
    </>
  );
};

/** texto estilo calcomanía: letras blancas gruesas con orilla de color y sombra 3D; cada palabra rebota.
 *  *palabra* = resaltada en amarillo. "|" = salto de línea */
const Sticker: React.FC<{texto: string; at: number; hasta: number; size: number; color?: string; paso?: number; top: number}> = ({texto, at, hasta, size, color = AZUL, paso = 5, top}) => {
  const f = useCurrentFrame();
  const s = tw(f, [hasta - 8, hasta], [0, 1], ease.in);
  let k = 0;
  return (
    <div style={{position: 'absolute', left: 50, right: 50, top, textAlign: 'center', opacity: 1 - s, transform: `scale(${1 - 0.1 * s})`}}>
      {texto.split('|').map((linea, li) => (
        <div key={li} style={{lineHeight: 1.05}}>
          {linea.split(' ').map((p, i) => {
            const marca = p.includes('*');
            const q = rebote(f - at - (k++) * paso);
            const c = marca ? AMARILLO : '#FFFFFF';
            const borde = marca ? MARINO : color;
            return (
              <span key={i} style={{display: 'inline-block', margin: `0 ${size * 0.11}px`, fontFamily: F.wrap, fontWeight: 900, fontSize: size, color: c, WebkitTextStroke: `${size * 0.09}px ${borde}`, paintOrder: 'stroke', textShadow: `0 ${size * 0.08}px 0 ${borde}, 0 ${size * 0.16}px ${size * 0.2}px rgba(0,0,0,0.35)`, opacity: Math.min(1, Math.max(0, q) * 1.5), transform: `translateY(${(1 - q) * 70}px) scale(${0.5 + 0.5 * Math.max(0, q)}) rotate(${(1 - Math.max(0, q)) * (i % 2 ? 10 : -10)}deg)`}}>
                {p.replace(/\*/g, '')}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

/** etiqueta tipo píldora de color */
const Pildora: React.FC<{texto: string; at: number; hasta: number; color: string; top: number}> = ({texto, at, hasta, color, top}) => {
  const f = useCurrentFrame();
  const q = rebote(f - at);
  const s = tw(f, [hasta - 8, hasta], [0, 1], ease.in);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top, textAlign: 'center', opacity: Math.min(1, Math.max(0, q) * 1.5) * (1 - s)}}>
      <span style={{display: 'inline-block', padding: '14px 34px', borderRadius: 60, background: color, color: '#fff', fontFamily: F.wrap, fontWeight: 900, fontSize: 40, letterSpacing: 3, boxShadow: `0 8px 0 ${MARINO}`, transform: `scale(${Math.max(0, q)}) rotate(-3deg)`}}>{texto}</span>
    </div>
  );
};

// ---------------------------------------------------------------------------
// Textos por bloque (guion de la voz en off)
// ---------------------------------------------------------------------------
const TEXTOS: Record<string, React.FC> = {
  saludo: () => (
    <>
      <Sticker texto="Every great game|begins with a|*handshake*" at={18} hasta={160} size={96} color={ROJO} top={1180} />
    </>
  ),
  titulo: () => {
    const f = useCurrentFrame();
    const tab = rebote(f - 4);
    return (
      <>
        <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(20,35,60,0.25) 0%, rgba(20,35,60,0.65) 100%)'}} />
        <div style={{position: 'absolute', left: W / 2 - 110, top: 420, width: 220, height: 220, transform: `scale(${Math.max(0, tab)}) rotate(${(1 - Math.max(0, tab)) * 180}deg)`}}>
          {Array.from({length: 16}).map((_, i) => (
            <div key={i} style={{position: 'absolute', left: (i % 4) * 55, top: Math.floor(i / 4) * 55, width: 55, height: 55, background: (i + Math.floor(i / 4)) % 2 ? '#fff' : COLORES[i % COLORES.length]}} />
          ))}
          <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'DejaVu Sans', fontSize: 170, color: MARINO, WebkitTextStroke: '6px #fff', paintOrder: 'stroke'}}>♞</div>
        </div>
        <Sticker texto="WILDCATS" at={14} hasta={118} size={150} color={ROJO} top={700} paso={4} />
        <Sticker texto="CHESS|TOURNAMENT" at={24} hasta={118} size={118} color={AZUL} top={870} paso={4} />
        <Pildora texto="WESTHILL INSTITUTE" at={44} hasta={118} color={VERDE} top={1170} />
      </>
    );
  },
  bienvenida: () => (
    <>
      <Pildora texto="WELCOME!" at={6} hasta={206} color={NARANJA} top={330} />
      <Sticker texto="Today, Westhill|welcomed *young*|*players*" at={70} hasta={206} size={92} color={MORADO} top={1180} />
    </>
  ),
  escuelas: () => (
    <>
      <Sticker texto="from *other*|*schools*" at={10} hasta={160} size={108} color={AZUL} top={1220} />
      <Sticker texto="Ready for|the *challenge!*" at={168} hasta={236} size={108} color={ROJO} top={1220} />
    </>
  ),
  tablero: () => (
    <>
      <Sticker texto="One board." at={6} hasta={62} size={120} color={ROJO} top={1250} />
      <Sticker texto="*64* squares." at={66} hasta={124} size={120} color={VERDE} top={1250} />
      <Sticker texto="Endless|*ideas*" at={130} hasta={190} size={120} color={MORADO} top={1200} />
    </>
  ),
  valores: () => {
    const f = useCurrentFrame();
    const palabras: [string, string][] = [['FOCUS', ROJO], ['PATIENCE', AZUL], ['COURAGE', VERDE]];
    return (
      <>
        {/* una palabra por toma: FOCUS / PATIENCE / COURAGE */}
        {palabras.map(([p, c], i) => {
          const a = 4 + i * 45;
          const q = rebote(f - a);
          const s = tw(f, [a + 34, a + 41], [0, 1], ease.in);
          if (f < a || f > a + 41) return null;
          return (
            <div key={p} style={{position: 'absolute', left: 0, right: 0, top: 1200, textAlign: 'center', opacity: Math.min(1, Math.max(0, q) * 1.5) * (1 - s)}}>
              <span style={{display: 'inline-block', padding: '8px 44px', borderRadius: 30, background: c, fontFamily: F.wrap, fontWeight: 900, fontSize: 130, color: '#fff', boxShadow: `0 12px 0 ${MARINO}`, transform: `scale(${Math.max(0, q) * (1 + 0.6 * s)}) rotate(${(i - 1) * 4}deg)`}}>{p}</span>
            </div>
          );
        })}
      </>
    );
  },
  leccion: () => (
    <>
      <Sticker texto="Every move|is a *lesson*" at={8} hasta={82} size={106} color={NARANJA} top={1220} />
    </>
  ),
  ganadores: () => (
    <>
      {/* ganadores del torneo (de varias escuelas) */}
      <Pildora texto="CONGRATULATIONS!" at={6} hasta={266} color={VERDE} top={400} />
      <Sticker texto="And the|*winners* are..." at={14} hasta={128} size={100} color={NARANJA} top={1300} />
      <Sticker texto="Way to go,|*champions!*" at={146} hasta={266} size={104} color={MORADO} top={1300} />
      <Confeti at={8} />
      <Confeti at={140} />
    </>
  ),
  corazon: () => (
    <>
      {/* nuestros jugadores: el equipo de Westhill que compitió (paneo por todos) */}
      <Pildora texto="MEET OUR PLAYERS!" at={4} hasta={164} color={AZUL} top={250} />
      <Sticker texto="Win or lose, they|played with *heart*" at={12} hasta={164} size={86} color={ROJO} top={1340} />
      <Pildora texto="OUR WESTHILL TEAM" at={170} hasta={320} color={ROJO} top={330} />
      <Sticker texto="So *proud*|of you!" at={178} hasta={246} size={108} color={MORADO} top={1250} />
      <Sticker texto="We don't just play...|we *learn* *to* *think!*" at={250} hasta={320} size={84} color={VERDE} top={1250} />
    </>
  ),
  cierre: () => {
    const f = useCurrentFrame();
    const fondo = tw(f, [0, 16], [0, 1], ease.out);
    const logo = rebote(f - 14);
    const negro = tw(f, [T_CIERRE - 12, T_CIERRE], [0, 1]);
    return (
      <>
        <AbsoluteFill style={{background: '#FFF8EC', opacity: fondo}} />
        {/* tablero de colores de fondo */}
        <AbsoluteFill style={{opacity: 0.18 * fondo}}>
          {Array.from({length: 6 * 11}).map((_, i) => {
            const c = i % 6;
            const r = Math.floor(i / 6);
            return (c + r) % 2 === 0 ? <div key={i} style={{position: 'absolute', left: c * 180, top: r * 180, width: 180, height: 180, background: COLORES[(c + r) % COLORES.length]}} /> : null;
          })}
        </AbsoluteFill>
        <Flotantes a={fondo} />
        <div style={{position: 'absolute', left: 140, right: 140, top: 760, transform: `scale(${Math.max(0, logo)})`, opacity: Math.min(1, Math.max(0, logo) * 1.5)}}>
          <Img src={staticFile('institute/35_Logotipo_Westhill_Institute.png')} style={{width: '100%'}} />
        </div>
        <Pildora texto="WILDCATS CHESS TOURNAMENT" at={34} hasta={T_CIERRE + 10} color={ROJO} top={1100} />
        <Confeti at={16} />
        <AbsoluteFill style={{background: '#000', opacity: negro}} />
      </>
    );
  },
};

// ---------------------------------------------------------------------------
// Composición
// ---------------------------------------------------------------------------
export const AjedrezInstitute: React.FC<{music?: boolean}> = ({music = true}) => {
  const cortes = SEG.slice(1).map((s) => INICIO[s.id]);
  return (
    <AbsoluteFill style={{background: MARINO}}>
      {TOMAS.map((t, i) => {
        const entra = i > 0;
        const from = entra ? t.from - XF : t.from;
        return (
          <Sequence key={`${t.n}-${i}`} from={from} durationInFrames={t.dur + (entra ? XF : 0) + (i === TOMAS.length - 1 ? T_CIERRE : 0)}>
            <Clip t={t} entra={entra} />
          </Sequence>
        );
      })}
      {/* gradación: sombra abajo para los textos y un borde de color */}
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(20,35,60,0.3) 0%, rgba(20,35,60,0) 20%, rgba(20,35,60,0) 52%, rgba(20,35,60,0.6) 100%)'}} />
      <Flotantes a={0.5} />
      {SEG.map((s) => {
        const T = TEXTOS[s.id];
        return (
          <Sequence key={s.id} from={INICIO[s.id]} durationInFrames={DUR(s.id)}>
            <T />
          </Sequence>
        );
      })}
      {/* marco de colores */}
      <AbsoluteFill style={{border: '12px solid transparent', borderImage: `linear-gradient(135deg, ${ROJO}, ${AMARILLO}, ${VERDE}, ${AZUL}, ${MORADO}) 1`, pointerEvents: 'none'}} />
      {cortes.map((c, i) => (
        <Sequence key={`t${i}`} from={c - 10} durationInFrames={32}>
          <Tablero semilla={i} />
        </Sequence>
      ))}
      {cortes.map((c, i) => (
        <Sfx key={`w${i}`} at={c - 10} name="whoosh" volume={0.22} />
      ))}
      <Sfx at={INICIO.titulo + 14} name="pop" volume={0.4} />
      <Sfx at={INICIO.ganadores + 8} name="ding" volume={0.45} />
      <Sfx at={INICIO.ganadores + 140} name="ding" volume={0.45} />
      <Sfx at={INICIO.cierre + 16} name="impact" volume={0.35} />
      {music && <Audio src={staticFile('ajedrez/musica.wav')} volume={(fr) => interpolate(fr, [0, 8, AJEDREZ_FRAMES - 20, AJEDREZ_FRAMES], [0, 0.5, 0.5, 0], clamp)} />}
    </AbsoluteFill>
  );
};
