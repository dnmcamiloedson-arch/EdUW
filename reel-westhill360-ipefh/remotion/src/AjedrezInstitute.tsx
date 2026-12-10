import React from 'react';
import {AbsoluteFill, Audio, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Sfx} from './shots';
import {F, ease, tw} from './theme';

// ---------------------------------------------------------------------------
// Reel (9:16, ~61 s): Westhill Institute — torneo de ajedrez con niños de otras escuelas. Colorido (es para niños).
// Textos en inglés; la voz en off la graba el equipo de la escuela (aquí sólo va el guion como texto en pantalla
// y la música; cuando llegue la voz se ajustan las duraciones de SEGMENTOS a sus frases).
// Música original jazz-funk juguetona (sfx/generar_musica_funk.py) + efectos ref_* del video de referencia que pasó el equipo:
//   python3 sfx/generar_musica_funk.py remotion/public/ajedrez/musica.wav 61.4 58.1 5.5 9.5,24.5,38.2,47.2
// music={false} = versión sólo efectos.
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
  {id: 'ganadores', tomas: [{n: 'ganadores', desde: 0, dur: 270}]},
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
export const rebote = (t: number) => (t <= 0 ? 0 : 1 - Math.exp(-t / 5) * Math.cos(t / 3.2));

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
  if (t.n === 'ganadores' || t.n === 'equipo') {
    return (
      <AbsoluteFill style={{opacity: o}}>
        {t.n === 'ganadores' ? <Show fotos={SHOW_GANADORES} sello="WINNERS!" /> : <Show fotos={SHOW_EQUIPO} sello="GO TEAM!" />}
      </AbsoluteFill>
    );
  }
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
export const Confeti: React.FC<{at: number; n?: number}> = ({at, n = 60}) => {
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
export const Sticker: React.FC<{texto: string; at: number; hasta: number; size: number; color?: string; paso?: number; top: number}> = ({texto, at, hasta, size, color = AZUL, paso = 5, top}) => {
  const f = useCurrentFrame();
  const s = tw(f, [hasta - 8, hasta], [0, 1], ease.in);
  let k = 0;
  const nPal = texto.split(/[ |]/).filter(Boolean).length;
  return (
    <div style={{position: 'absolute', left: 50, right: 50, top, textAlign: 'center', opacity: 1 - s, transform: `scale(${1 - 0.1 * s})`}}>
      {/* un "tap" por cada palabra que rebota */}
      {Array.from({length: nPal}).map((_, i) => (
        <Sfx key={`s${i}`} at={at + i * paso + 2} name="ref_tap" volume={0.55} />
      ))}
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

/** destellos ✦ que titilan */
export const Destello: React.FC<{x: number; y: number; t: number; size?: number; color?: string}> = ({x, y, t, size = 40, color = '#fff'}) => {
  const k = Math.max(0, Math.sin(t / 5));
  return <div style={{position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, lineHeight: `${size}px`, textAlign: 'center', fontFamily: 'DejaVu Sans', fontSize: size, color, opacity: k, transform: `scale(${0.4 + 0.8 * k}) rotate(${t * 4}deg)`, textShadow: `0 0 12px ${color}`}}>✦</div>;
};

/** etiqueta tipo píldora: entra girando con rebote, letras que saltan una por una, flota, brillo que la cruza y destellos */
export const Pildora: React.FC<{texto: string; at: number; hasta: number; color: string; top: number; size?: number}> = ({texto, at, hasta, color, top, size = 44}) => {
  const f = useCurrentFrame();
  const l = f - at;
  if (l < 0 || f > hasta) return null;
  const q = Math.max(0, rebote(l));
  const s = tw(f, [hasta - 10, hasta], [0, 1], ease.in);
  const flota = Math.sin(l / 11) * 7;
  const giro = -3 + Math.sin(l / 17) * 2.5 - (1 - q) * 30 + s * 25;
  const ciclo = (l - 14) % 55;
  const brillo = l >= 14 && ciclo < 18 ? ciclo / 18 : -1;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top, textAlign: 'center', opacity: Math.min(1, q * 1.5) * (1 - s)}}>
      <Sfx at={at} name="ref_swoosh_short" volume={0.32} />
      <Sfx at={at + 4} name="ref_click_x2" volume={0.5} />
      <div style={{position: 'relative', display: 'inline-block', transform: `translateY(${flota}px) scale(${q * (1 + 0.03 * Math.sin(l / 8)) * (1 - 0.6 * s)}) rotate(${giro}deg)`}}>
        <div style={{position: 'relative', overflow: 'hidden', padding: `${size * 0.32}px ${size * 0.8}px`, borderRadius: 80, border: '5px solid #fff', background: `linear-gradient(180deg, rgba(255,255,255,0.38) 0%, rgba(255,255,255,0) 52%), ${color}`, boxShadow: `0 6px 0 ${MARINO}, 0 12px 0 rgba(20,35,60,0.55), 0 22px 30px rgba(0,0,0,0.35)`}}>
          {texto.split('').map((c, i) => {
            const r = Math.max(0, rebote(l - 5 - i * 1.3));
            const ola = Math.sin((l - i * 2.2) / 6) * 4 * q;
            return (
              <span key={i} style={{display: 'inline-block', fontFamily: F.wrap, fontWeight: 900, fontSize: size, letterSpacing: size * 0.06, color: '#fff', textShadow: `0 ${size * 0.08}px 0 rgba(20,35,60,0.45)`, opacity: Math.min(1, r * 1.5), transform: `translateY(${(1 - r) * 40 + ola}px) scale(${0.3 + 0.7 * r})`}}>
                {c === ' ' ? '\u00A0' : c}
              </span>
            );
          })}
          {brillo >= 0 && <div style={{position: 'absolute', top: -20, bottom: -20, left: `${-30 + brillo * 160}%`, width: '22%', background: 'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.75) 50%, rgba(255,255,255,0) 100%)', transform: 'skewX(-20deg)'}} />}
        </div>
        <Destello x={-6} y={-4} t={l} size={size * 0.9} color={AMARILLO} />
        <Destello x={-14 + 0} y={size * 1.7} t={l + 9} size={size * 0.55} />
        <div style={{position: 'absolute', right: -size * 0.3, top: -size * 0.3}}><Destello x={0} y={0} t={l + 16} size={size * 0.8} color="#fff" /></div>
        <div style={{position: 'absolute', right: -size * 0.5, bottom: -size * 0.2}}><Destello x={0} y={0} t={l + 4} size={size * 0.6} color={AMARILLO} /></div>
      </div>
    </div>
  );
};

/** fotos con entrada producida: cae/gira con rebote, aterriza con flash, sacudida, estallido de estrellas y sello dorado;
 *  rayos de luz girando detrás, brillo que cruza la foto y salida en barrido para dar paso a la siguiente */
type FotoShow = {n: string; pos: string; entra: 'cae' | 'gira'; at: number; sale?: number; ratio?: number};
const RATIO = 1.45;
const CW = 1000;
const CH = CW / RATIO;
const CY = 560;
const Sello: React.FC<{l: number; texto: string}> = ({l, texto}) => {
  if (l < 0) return null;
  const e = tw(l, [0, 6], [0, 1], ease.in);
  const z = 3 - 2 * e + (l > 6 ? 0.12 * Math.exp(-(l - 6) / 4) * Math.sin((l - 6) * 1.4) : 0);
  return (
    <div style={{position: 'absolute', right: 6, top: -110, width: 210, height: 210, borderRadius: '50%', opacity: e, transform: `scale(${z}) rotate(${-40 + 28 * e + Math.sin(l / 14) * 3}deg)`, background: 'radial-gradient(circle at 35% 30%, #FFF3B0 0%, #FFC83D 45%, #E09A12 100%)', boxShadow: `0 8px 0 #B8730A, 0 18px 30px rgba(0,0,0,0.4)`, border: '6px solid #fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
      <div style={{position: 'absolute', inset: 12, borderRadius: '50%', border: `4px dashed ${MARINO}`, opacity: 0.5}} />
      <div style={{fontFamily: 'DejaVu Sans', fontSize: 40, color: MARINO, lineHeight: 1}}>★ ★ ★</div>
      <div style={{fontFamily: F.wrap, fontWeight: 900, fontSize: texto.length > 7 ? 34 : 42, color: MARINO, letterSpacing: 1, lineHeight: 1.1, marginTop: 6}}>{texto}</div>
    </div>
  );
};
const Show: React.FC<{fotos: FotoShow[]; sello: string}> = ({fotos, sello}) => {
  const f = useCurrentFrame();
  // foto activa para el fondo
  let act = 0;
  fotos.forEach((p, i) => {
    if (f >= p.at - 4) act = i;
  });
  const cx = W / 2;
  const cy = CY + CH / 2;
  return (
    <AbsoluteFill style={{background: MARINO, overflow: 'hidden'}}>
      <Img src={staticFile(`ajedrez/${fotos[act].n}.jpg`)} style={{position: 'absolute', width: W, height: H, objectFit: 'cover', filter: 'blur(34px) saturate(1.4) brightness(0.7)', transform: 'scale(1.25)'}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 48%, rgba(255,200,61,0.0) 0%, rgba(20,35,60,0.55) 75%)'}} />
      {/* rayos de luz girando */}
      <div style={{position: 'absolute', left: cx - 1500, top: cy - 1500, width: 3000, height: 3000, borderRadius: '50%', background: `repeating-conic-gradient(rgba(255,214,90,0.30) 0deg 7deg, rgba(255,255,255,0) 7deg 15deg)`, transform: `rotate(${f * 0.5}deg)`, WebkitMaskImage: 'radial-gradient(circle, #000 0%, rgba(0,0,0,0.6) 25%, rgba(0,0,0,0) 55%)', maskImage: 'radial-gradient(circle, #000 0%, rgba(0,0,0,0.6) 25%, rgba(0,0,0,0) 55%)'}} />
      <div style={{position: 'absolute', left: cx - 700, top: cy - 700, width: 1400, height: 1400, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,236,170,0.55) 0%, rgba(255,236,170,0) 60%)', opacity: 0.75 + 0.25 * Math.sin(f / 9)}} />
      {fotos.map((p, i) => {
        const l = f - p.at;
        if (l < -2) return null;
        if (p.sale !== undefined && f > p.sale + 14) return null;
        const q = Math.max(0, rebote(l));
        const out = p.sale !== undefined ? tw(f, [p.sale, p.sale + 13], [0, 1], ease.in) : 0;
        const base = i % 2 ? 2.5 : -2.5;
        let tx = 0;
        let ty = 0;
        let rz = base + Math.sin(l / 20) * 1.2;
        let ry = 0;
        let sc = 1 + 0.015 * Math.sin(l / 13);
        if (p.entra === 'cae') {
          ty = (1 - q) * -1400;
          rz += (1 - q) * -35;
        } else {
          ry = (1 - q) * -110;
          sc *= 0.55 + 0.45 * q;
          tx = (1 - q) * 500;
        }
        tx += -1500 * out;
        rz += -40 * out;
        // aterrizaje
        const L = l - 5;
        const ch = CW / (p.ratio ?? RATIO);
        const top = CY + (CH - ch) / 2;
        const tiembla = L >= 0 && L < 16 ? 16 * Math.exp(-L / 4) : 0;
        tx += tiembla * Math.sin(L * 2.3);
        ty += tiembla * Math.cos(L * 3.1);
        const ciclo = (L - 14) % 75;
        const brillo = L >= 14 && ciclo < 22 ? ciclo / 22 : -1;
        return (
          <React.Fragment key={p.n}>
            {/* estallido de estrellas al aterrizar */}
            {L >= 0 && L < 26 && Array.from({length: 16}).map((_, k) => {
              const ang = (k / 16) * Math.PI * 2 + i;
              const d = 140 + tw(L, [0, 26], [0, 1], ease.out) * (420 + hh(k + i * 7) * 260);
              return <div key={k} style={{position: 'absolute', left: cx + Math.cos(ang) * d * 1.15 - 30, top: cy + Math.sin(ang) * d - 30, width: 60, height: 60, textAlign: 'center', lineHeight: '60px', fontFamily: 'DejaVu Sans', fontSize: 34 + hh(k) * 30, color: COLORES[k % COLORES.length], WebkitTextStroke: '3px #fff', paintOrder: 'stroke', opacity: interpolate(L, [0, 2, 18, 26], [0, 1, 1, 0], clamp), transform: `rotate(${L * 12}deg)`}}>★</div>;
            })}
            <div style={{position: 'absolute', left: (W - CW) / 2, top, width: CW, height: ch, perspective: 1600, transform: `translate(${tx}px, ${ty}px)`}}>
              <div style={{width: '100%', height: '100%', transform: `rotateY(${ry}deg) rotate(${rz}deg) scale(${sc})`, transformStyle: 'preserve-3d'}}>
                <div style={{position: 'absolute', inset: 0, border: '16px solid #fff', borderRadius: 22, boxShadow: `16px 16px 0 ${i % 2 ? AZUL : AMARILLO}, 0 40px 70px rgba(0,0,0,0.5)`, overflow: 'hidden', background: '#fff'}}>
                  <Img src={staticFile(`ajedrez/${p.n}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: p.pos, transform: `scale(${1.03 + 0.07 * Math.max(0, l) / 140})`, filter: 'saturate(1.2) contrast(1.05)'}} />
                  {brillo >= 0 && <div style={{position: 'absolute', top: -60, bottom: -60, left: `${-40 + brillo * 170}%`, width: '28%', background: 'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.55) 50%, rgba(255,255,255,0) 100%)', transform: 'skewX(-18deg)'}} />}
                </div>
                <Sello l={L - 8} texto={sello} />
              </div>
            </div>
            {/* destellos alrededor de la foto */}
            {L >= 0 && out < 1 && [[-10, 40], [CW + 20, ch * 0.6], [CW * 0.3, ch + 30], [CW * 0.8, -20], [-20, ch - 40], [CW * 0.55, ch + 40]].map(([x, y], k) => (
              <Destello key={k} x={(W - CW) / 2 + x + tx} y={top + y + ty} t={L + k * 11} size={44 + (k % 3) * 14} color={k % 2 ? AMARILLO : '#fff'} />
            ))}
            {/* flash del aterrizaje */}
            <AbsoluteFill style={{background: '#fff', opacity: interpolate(L, [0, 1, 9], [0, 0.6, 0], clamp)}} />
          </React.Fragment>
        );
      })}
    </AbsoluteFill>
  );
};
const SHOW_GANADORES: FotoShow[] = [
  {n: 'ganadores1', pos: '38% 50%', entra: 'cae', at: 20, sale: 140},
  {n: 'ganadores2', pos: '25% 50%', entra: 'gira', at: 148},
];
const SHOW_EQUIPO: FotoShow[] = [{n: 'equipo', pos: '50% 50%', entra: 'cae', at: 10, ratio: 2576 / 1450}];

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
              <Sfx at={a} name="ref_digital" volume={0.45} />
              <Sfx at={a + 2} name="ref_tap" volume={0.6} />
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
      <Pildora texto="CONGRATULATIONS!" at={4} hasta={268} color={VERDE} top={330} size={52} />
      <Sticker texto="And the|*winners* are..." at={24} hasta={128} size={92} color={NARANJA} top={1370} />
      <Sticker texto="Way to go,|*champions!*" at={152} hasta={266} size={96} color={MORADO} top={1370} />
      <Confeti at={17} />
      <Confeti at={145} />
    </>
  ),
  corazon: () => (
    <>
      {/* nuestros jugadores: el equipo de Westhill que compitió (paneo por todos) */}
      <Pildora texto="MEET OUR PLAYERS!" at={4} hasta={164} color={AZUL} top={250} />
      <Sticker texto="Win or lose, they|played with *heart*" at={12} hasta={164} size={86} color={ROJO} top={1340} />
      <Pildora texto="OUR WESTHILL TEAM" at={170} hasta={320} color={ROJO} top={330} />
      <Sticker texto="So *proud*|of you!" at={180} hasta={246} size={104} color={MORADO} top={1370} />
      <Sticker texto="We don't just play...|we *learn* *to* *think!*" at={250} hasta={320} size={80} color={VERDE} top={1370} />
      <Confeti at={175} n={40} />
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
      {/* efectos (los del video de referencia, sin música): tablero que se voltea en cada corte */}
      {cortes.map((c, i) =>
        SEG[i + 1].id === 'titulo' ? null : (
          <React.Fragment key={`w${i}`}>
            <Sfx at={c - 10} name={i % 2 ? 'ref_swoosh_x2' : 'ref_swoosh'} volume={0.4} />
            <Sfx at={c - 6} name="ref_tap_x4" volume={0.45} />
          </React.Fragment>
        ),
      )}
      {/* título: carga y destello cuando gira el tablero */}
      <Sfx at={INICIO.titulo - 30} name="ref_charge_swoosh" volume={0.5} />
      <Sfx at={INICIO.titulo + 6} name="ref_flash_flicker" volume={0.5} />
      {/* fotos (ganadores y equipo): caída, aterrizaje con disparo de cámara y flash, sello */}
      {[INICIO.ganadores - XF + 20, INICIO.ganadores - XF + 148, INICIO.corazon + 166 - XF + 10].map((a, k) => (
        <React.Fragment key={`f${k}`}>
          <Sfx at={a - 4} name={k === 1 ? 'ref_swoosh_x2' : 'ref_swoosh'} volume={0.45} />
          <Sfx at={a + 5} name="ref_shutter" volume={0.6} />
          <Sfx at={a + 6} name="ref_flash_flicker" volume={0.4} />
          <Sfx at={a + 13} name="ref_click_x2" volume={0.6} />
          <Sfx at={a + 14} name="ref_tap" volume={0.6} />
          <Sfx at={a + 16} name="ref_shutter_clicks" volume={0.3} />
        </React.Fragment>
      ))}
      <Sfx at={INICIO.ganadores - XF + 138} name="ref_swoosh_short" volume={0.4} />
      {/* paneo por nuestros jugadores */}
      <Sfx at={INICIO.corazon + 2} name="ref_swoosh" volume={0.25} />
      {/* cierre: el logo carga y aparece con destello */}
      <Sfx at={INICIO.cierre - 18} name="ref_charge_swoosh" volume={0.45} />
      <Sfx at={INICIO.cierre + 16} name="ref_flash_flicker" volume={0.5} />
      <Sfx at={INICIO.cierre + 18} name="ref_shutter_clicks" volume={0.35} />
      {music && <Audio src={staticFile('ajedrez/musica.wav')} volume={(fr) => interpolate(fr, [0, 8, AJEDREZ_FRAMES - 20, AJEDREZ_FRAMES], [0, 0.45, 0.45, 0], clamp)} />}
    </AbsoluteFill>
  );
};
