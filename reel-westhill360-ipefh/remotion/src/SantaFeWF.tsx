import React from 'react';
import {AbsoluteFill, Audio, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Confeti, Destello, Pildora, rebote, Sticker} from './AjedrezInstitute';
import {Sfx} from './shots';
import {ease, tw} from './theme';

// ---------------------------------------------------------------------------
// Santa Fe Winter Festival 2026 — Westhill Institute (campus Santa Fe). Historia/reel 9:16, inglés.
// Mensaje: "¡ya empezó!" (sin decir "en vivo"). Misma línea que Cárpatos (letras sticker, píldoras, nieve)
// pero con identidad propia: noche cósmica (como los planetas del escenario), series de luces, letrero de
// foquitos y transiciones en círculo con aro dorado.
// Música original: python3 sfx/generar_musica_fiesta.py remotion/public/winterfest_sf/musica.wav 2 4 17
// Videos: public/winterfest_sf (guardianes.mp4 venía de cabeza: se giró 180°).
// ---------------------------------------------------------------------------
const W = 1080;
const H = 1920;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const NOCHE = '#120A3D';
const TEAL = '#14B8A6';
const ORO = '#FFC845';
const MAGENTA = '#E8408F';
const ROJO = '#E8394B';
const COSMO = '#5B3FD6';
const FOCOS = [ROJO, ORO, TEAL, MAGENTA, '#7CFF6B'];
const hh = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/** cielo cósmico de invierno: nebulosas, estrellas, luna con cráteres, planeta con anillo y estrellas fugaces */
const Cosmos: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: `radial-gradient(circle at 50% 38%, #3A1F8F 0%, #22125E 38%, ${NOCHE} 70%, #07041C 100%)`, overflow: 'hidden'}}>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{position: 'absolute', left: [-260, 420, -120][i], top: [180, 760, 1300][i], width: 1100, height: 520, borderRadius: '50%', background: [`rgba(20,184,166,0.28)`, `rgba(232,64,143,0.26)`, `rgba(91,63,214,0.35)`][i], filter: 'blur(80px)', transform: `rotate(${-18 + i * 20 + 5 * Math.sin(f / (60 + i * 15))}deg)`}} />
      ))}
      {Array.from({length: 70}).map((_, i) => (
        <div key={i} style={{position: 'absolute', left: hh(i + 3) * W, top: hh(i + 4) * H, width: 3 + hh(i) * 4, height: 3 + hh(i) * 4, borderRadius: '50%', background: '#fff', opacity: 0.25 + 0.7 * Math.max(0, Math.sin(f / 8 + i * 2.1))}} />
      ))}
      {/* luna amarilla */}
      <div style={{position: 'absolute', left: 90, top: 300 + 10 * Math.sin(f / 40), width: 170, height: 170, borderRadius: '50%', background: 'radial-gradient(circle at 35% 35%, #FFF3B0 0%, #FFD23F 55%, #E0A800 100%)', boxShadow: '0 0 60px rgba(255,210,63,0.55)'}}>
        {[[40, 50, 26], [100, 90, 20], [60, 115, 14]].map(([x, y, s], i) => (
          <div key={i} style={{position: 'absolute', left: x, top: y, width: s, height: s, borderRadius: '50%', background: 'rgba(200,140,0,0.35)'}} />
        ))}
      </div>
      {/* planeta con anillo */}
      <div style={{position: 'absolute', left: 800, top: 1460 + 12 * Math.sin(f / 50 + 1), width: 200, height: 200}}>
        <div style={{position: 'absolute', inset: 0, borderRadius: '50%', background: `radial-gradient(circle at 35% 30%, #FF9AC8 0%, ${MAGENTA} 50%, #7A1350 100%)`, boxShadow: `0 0 50px rgba(232,64,143,0.5)`}} />
        <div style={{position: 'absolute', left: -70, top: 80, width: 340, height: 50, borderRadius: '50%', border: `8px solid ${ORO}`, transform: 'rotate(-18deg)', opacity: 0.9}} />
      </div>
      {/* espiral tipo galaxia (como la del escenario) */}
      <div style={{position: 'absolute', left: 760, top: 240, width: 220, height: 220, borderRadius: '50%', background: `repeating-conic-gradient(from 0deg, rgba(190,160,255,0.55) 0deg 12deg, rgba(190,160,255,0) 12deg 40deg)`, WebkitMaskImage: 'radial-gradient(circle, #000 25%, rgba(0,0,0,0) 70%)', maskImage: 'radial-gradient(circle, #000 25%, rgba(0,0,0,0) 70%)', transform: `rotate(${f * 1.2}deg)`}} />
      {/* estrellas fugaces */}
      {[0, 1, 2].map((i) => {
        const per = 90;
        const l = (f + i * 37) % per;
        if (l > 22) return null;
        const p = l / 22;
        const x0 = 150 + hh(i + Math.floor((f + i * 37) / per) * 3) * 700;
        return <div key={i} style={{position: 'absolute', left: x0 + p * 420, top: 160 + i * 380 + p * 220, width: 180, height: 4, borderRadius: 4, background: 'linear-gradient(90deg, rgba(255,255,255,0), #fff)', transform: 'rotate(28deg)', opacity: Math.sin(Math.PI * p)}} />;
      })}
    </AbsoluteFill>
  );
};

/** nieve: puntitos + copos ❄ en turquesa, dorado y blanco */
const Nieve: React.FC<{a?: number; n?: number}> = ({a = 1, n = 18}) => {
  const f = useCurrentFrame();
  return (
    <>
      {Array.from({length: 55}).map((_, i) => {
        const v = 1.3 + hh(i + 1) * 2.2;
        const y = ((hh(i + 2) * (H + 80) + f * v) % (H + 80)) - 40;
        const x = hh(i + 5) * W + Math.sin(f / 28 + i) * 22;
        const s = 5 + hh(i) * 9;
        return <div key={`p${i}`} style={{position: 'absolute', left: x, top: y, width: s, height: s, borderRadius: '50%', background: '#fff', opacity: 0.55 * a}} />;
      })}
      {Array.from({length: n}).map((_, i) => {
        const v = 1 + hh(i + 21) * 1.6;
        const y = ((hh(i + 22) * (H + 200) + f * v) % (H + 200)) - 100;
        const x = hh(i + 23) * W + Math.sin(f / 36 + i * 2) * 36;
        const s = 30 + hh(i + 24) * 40;
        const c = ['#FFFFFF', '#7FF5E6', '#FFE29A'][i % 3];
        return <div key={`c${i}`} style={{position: 'absolute', left: x, top: y, fontFamily: 'DejaVu Sans', fontSize: s, color: c, opacity: 0.85 * a, transform: `rotate(${f * (1 + hh(i) * 2) * (i % 2 ? 1 : -1)}deg)`, textShadow: `0 0 12px ${c}`}}>❄</div>;
      })}
    </>
  );
};

/** serie de luces colgando arriba (como las del escenario), con vaivén y parpadeo */
const Serie: React.FC<{y?: number; a?: number}> = ({y = 40, a = 1}) => {
  const f = useCurrentFrame();
  const sag = 95 + 10 * Math.sin(f / 22);
  const pt = (t: number) => ({x: -30 + t * (W + 60), y: y + sag * 4 * t * (1 - t)});
  const n = 15;
  const d = Array.from({length: 41}).map((_, i) => {
    const p = pt(i / 40);
    return `${i ? 'L' : 'M'}${p.x},${p.y}`;
  });
  return (
    <div style={{position: 'absolute', inset: 0, opacity: a}}>
      <svg width={W} height={300} style={{position: 'absolute', left: 0, top: 0}}>
        <path d={d.join(' ')} stroke="#1B4332" strokeWidth={5} fill="none" />
      </svg>
      {Array.from({length: n}).map((_, i) => {
        const p = pt((i + 0.5) / n);
        const c = FOCOS[i % FOCOS.length];
        const on = 0.55 + 0.45 * Math.max(0, Math.sin(f / 6 + i * 1.9));
        const giro = 8 * Math.sin(f / 18 + i);
        return (
          <div key={i} style={{position: 'absolute', left: p.x - 14, top: p.y, width: 28, height: 50, transformOrigin: '50% 0', transform: `rotate(${giro}deg)`}}>
            <div style={{position: 'absolute', left: 8, top: 0, width: 12, height: 12, borderRadius: 3, background: '#2D6A4F'}} />
            <div style={{position: 'absolute', left: 3, top: 10, width: 22, height: 34, borderRadius: '50% 50% 50% 50% / 40% 40% 60% 60%', background: `radial-gradient(circle at 40% 35%, #fff 0%, ${c} 45%)`, opacity: on, boxShadow: `0 0 ${18 * on}px ${8 * on}px ${c}`}} />
          </div>
        );
      })}
    </div>
  );
};

/** letrero de foquitos (marquesina) con el nombre del festival */
const Letrero: React.FC<{at?: number; top?: number; k?: number}> = ({at = 4, top = 210, k = 1}) => {
  const f = useCurrentFrame();
  const q = Math.max(0, rebote(f - at));
  const ancho = 640 * k;
  const alto = 220 * k;
  const paso = 40 * k;
  const nx = Math.round(ancho / paso);
  const ny = Math.round(alto / paso);
  const focos: [number, number][] = [];
  for (let i = 0; i < nx; i++) focos.push([(i + 0.5) * (ancho / nx), 0]);
  for (let i = 0; i < ny; i++) focos.push([ancho, (i + 0.5) * (alto / ny)]);
  for (let i = nx - 1; i >= 0; i--) focos.push([(i + 0.5) * (ancho / nx), alto]);
  for (let i = ny - 1; i >= 0; i--) focos.push([0, (i + 0.5) * (alto / ny)]);
  return (
    <div style={{position: 'absolute', left: W / 2 - ancho / 2, top, width: ancho, height: alto, opacity: Math.min(1, q * 1.5), transform: `scale(${q}) rotate(${-2 + 1.5 * Math.sin(f / 18)}deg)`}}>
      <div style={{position: 'absolute', inset: 0, borderRadius: 28 * k, background: `linear-gradient(160deg, rgba(91,63,214,0.95), rgba(18,10,61,0.95))`, border: `${6 * k}px solid ${ORO}`, boxShadow: `0 ${10 * k}px 0 #7A5A00, 0 ${20 * k}px ${36 * k}px rgba(0,0,0,0.45)`}} />
      {focos.map(([x, y], i) => {
        const on = (Math.floor(f / 4) + i) % 3 === 0 ? 1 : 0.35;
        return <div key={i} style={{position: 'absolute', left: x - 8 * k, top: y - 8 * k, width: 16 * k, height: 16 * k, borderRadius: '50%', background: on > 0.5 ? '#FFF6D0' : '#C89B2C', boxShadow: on > 0.5 ? `0 0 ${14 * k}px ${5 * k}px rgba(255,214,90,0.85)` : 'none'}} />;
      })}
      <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center'}}>
        <div style={{fontFamily: 'Figtree', fontWeight: 900, fontSize: 32 * k, letterSpacing: 8 * k, color: '#7FF5E6'}}>✦ SANTA FE ✦</div>
        <div style={{fontFamily: 'Figtree', fontWeight: 900, fontSize: 64 * k, color: '#fff', lineHeight: 1.02, textShadow: `0 ${4 * k}px 0 ${MAGENTA}`}}>WINTER FESTIVAL</div>
        <div style={{fontFamily: 'Figtree', fontWeight: 900, fontSize: 30 * k, letterSpacing: 4 * k, color: ORO}}>THE WINTER ODYSSEY</div>
      </div>
    </div>
  );
};

/** salto al hiperespacio: rayas de estrellas desde el centro */
const Warp: React.FC<{hasta: number}> = ({hasta}) => {
  const f = useCurrentFrame();
  if (f > hasta) return null;
  const v = interpolate(f, [0, hasta * 0.5, hasta], [0.2, 1, 0], clamp);
  return (
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      {Array.from({length: 90}).map((_, i) => {
        const ang = hh(i + 50) * Math.PI * 2;
        const r0 = 60 + ((hh(i + 51) * 900 + f * 55) % 1100);
        const r1 = r0 + 40 + 420 * v;
        const c = ['#fff', '#7FF5E6', '#FFE29A', '#FF9AC8'][i % 4];
        return <line key={i} x1={W / 2 + Math.cos(ang) * r0} y1={H * 0.42 + Math.sin(ang) * r0} x2={W / 2 + Math.cos(ang) * r1} y2={H * 0.42 + Math.sin(ang) * r1} stroke={c} strokeWidth={3 + hh(i) * 4} strokeLinecap="round" opacity={0.85 * Math.min(1, v * 2)} />;
      })}
    </svg>
  );
};

/** título de la intro: SANTA FE / WINTER / FESTIVAL (título) / THE WINTER ODYSSEY (subtítulo; temática Guardianes de la Galaxia) con un planeta-copo detrás */
const Titulo: React.FC<{at: number}> = ({at}) => {
  const f = useCurrentFrame();
  const l = f - at;
  const q = Math.max(0, rebote(l - 2));
  const sello = Math.max(0, rebote(l - 30));
  return (
    <>
      <div style={{position: 'absolute', left: W / 2 - 330, top: 470, width: 660, height: 660, borderRadius: '50%', border: `10px solid rgba(255,200,69,0.5)`, boxShadow: '0 0 80px rgba(20,184,166,0.45), inset 0 0 80px rgba(232,64,143,0.35)', transform: `scale(${q}) rotate(${l * 0.6}deg)`}}>
        {Array.from({length: 8}).map((_, i) => (
          <div key={i} style={{position: 'absolute', left: 330 - 9 + 330 * Math.cos((i / 8) * Math.PI * 2) - 5, top: 330 - 9 + 330 * Math.sin((i / 8) * Math.PI * 2) - 5, width: 18, height: 18, borderRadius: '50%', background: FOCOS[i % 5], boxShadow: `0 0 16px ${FOCOS[i % 5]}`}} />
        ))}
      </div>
      <Pildora texto="SANTA FE" at={at} hasta={100000} color={TEAL} top={560} size={50} />
      <Sticker texto="WINTER" at={at + 6} hasta={100000} size={190} color={MAGENTA} top={650} paso={3} />
      <Sticker texto="*FESTIVAL*" at={at + 14} hasta={100000} size={140} color={COSMO} top={850} paso={3} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 1030, textAlign: 'center', opacity: Math.min(1, sello * 1.5)}}>
        <span style={{display: 'inline-block', padding: '12px 44px', borderRadius: 60, background: `linear-gradient(180deg, #FFE9A8, ${ORO})`, border: '6px solid #fff', boxShadow: '0 8px 0 #9A6B00, 0 18px 30px rgba(0,0,0,0.3)', fontFamily: 'Figtree', fontWeight: 900, fontSize: 60, color: '#fff', letterSpacing: 3, textShadow: '0 4px 0 rgba(140,90,0,0.7)', transform: `scale(${sello}) rotate(${4 - 3 * Math.sin(l / 14)}deg)`}}>THE WINTER ODYSSEY</span>
      </div>
      {l >= 30 && [[220, 690], [860, 700], [200, 1010], [890, 1000], [540, 500]].map(([x, y], i) => <Destello key={i} x={x} y={y} t={l + i * 11} size={44 + (i % 2) * 18} color={i % 2 ? '#FFE29A' : '#7FF5E6'} />)}
    </>
  );
};

// ---------------------------------------------------------------------------
// Escenas
// ---------------------------------------------------------------------------
// textos narrativos (cuentan cómo se vivió, no describen lo que ya se ve). Una escena sin texto deja seguir el de la anterior.
type EscenaSF = {src: string; desde: number; dur: number; c: [number, number]; pill?: string; texto?: string; color?: string; abajo?: boolean};
const CON_MUSICA = false;
const XF = 10; // duración de la transición en círculo
const INTRO = 120;
const inicios = (esc: EscenaSF[]) => esc.reduce<number[]>((a, e, i) => [...a, i ? a[i - 1] + esc[i - 1].dur : INTRO], []);
const finEscenas = (esc: EscenaSF[]) => INTRO + esc.reduce((a, e) => a + e.dur, 0);
const framesSF = (esc: EscenaSF[]) => finEscenas(esc) + 105;

// Historia 1: la inauguración
const ESC_INAUGURACION: EscenaSF[] = [
  {src: 'IMG_5827.mp4', desde: 0.15, dur: 150, c: [540, 960], pill: "IT'S OFFICIAL!", texto: 'The *Winter Odyssey*|has begun', color: MAGENTA},
  {src: 'IMG_5828.mp4', desde: 0.05, dur: 120, c: [220, 700], pill: 'FULL HOUSE!', texto: 'Everyone came|to *celebrate*', color: COSMO},
  {src: 'IMG_5837.mp4', desde: 0.1, dur: 120, c: [860, 1300], pill: 'LIGHTS ON', texto: 'And then...|*the show began!*', color: MAGENTA},
  {src: 'humo_verde.mp4', desde: 0.4, dur: 165, c: [540, 600], pill: 'THE ODYSSEY', texto: 'A trip|*across the galaxy*', color: TEAL, abajo: true},
  {src: 'guardianes.mp4', desde: 0.6, dur: 165, c: [200, 1500], pill: 'SO PROUD!', texto: 'All their effort|on *one stage*', color: COSMO},
  {src: 'paneo_final.mp4', desde: 0, dur: 135, c: [880, 800], pill: 'THE ODYSSEY CONTINUES', texto: 'Stay with us|for *more!*', color: MAGENTA},
];
export const SF_FRAMES = framesSF(ESC_INAUGURACION);

// Historia 2: el show (interpretaron a los Guardianes de la Galaxia con Thor y Thanos; sólo nombres, sin logos). (dur + XF)/30 + desde no debe pasar la duración del clip.
const ESC_SHOW: EscenaSF[] = [
  {src: 'IMG_5845.mp4', desde: 0.1, dur: 150, c: [540, 960], pill: 'ON WITH THE SHOW', texto: 'The *Guardians*|took the stage', color: MAGENTA},
  {src: 'IMG_5851.mp4', desde: 0, dur: 62, c: [200, 1300]},
  {src: 'IMG_5852.mp4', desde: 0, dur: 78, c: [880, 700], pill: 'MIC CHECK', texto: 'Voices that|*rocked the stage*', color: COSMO},
  {src: 'IMG_5862.mp4', desde: 0, dur: 92, c: [540, 1500], pill: 'SHOWTIME!', texto: 'Guardians|*on the move!*', color: MAGENTA},
  {src: 'IMG_5863.mp4', desde: 0, dur: 95, c: [180, 800]},
  {src: 'IMG_5864.mp4', desde: 0, dur: 92, c: [900, 1200]},
  {src: 'IMG_5869.mp4', desde: 0, dur: 125, c: [540, 900], pill: 'OUR HEROES', texto: 'Gamora, Thor|*and the whole crew!*', color: TEAL},
  {src: 'IMG_5870.mp4', desde: 0, dur: 95, c: [300, 1400], pill: 'PLOT TWIST!', texto: 'Even *Thanos*|showed up!', color: COSMO, abajo: true},
];
export const SF_SHOW_FRAMES = framesSF(ESC_SHOW);

// REEL completo: inauguración + show + gran final (sin repetir tomas de más). Sin música, sólo efectos.
const ESC_REEL: EscenaSF[] = [
  {src: 'IMG_5827.mp4', desde: 0.15, dur: 120, c: [540, 960], pill: "IT'S OFFICIAL!", texto: 'The *Winter Odyssey*|has begun', color: MAGENTA},
  {src: 'IMG_5828.mp4', desde: 0.05, dur: 90, c: [220, 700], pill: 'FULL HOUSE!', texto: 'Everyone came|to *celebrate*', color: COSMO},
  {src: 'IMG_5845.mp4', desde: 0.1, dur: 120, c: [860, 1300], pill: 'ON WITH THE SHOW', texto: 'The *Guardians*|took the stage', color: MAGENTA},
  {src: 'humo_verde.mp4', desde: 0.4, dur: 120, c: [540, 600], pill: 'THE ODYSSEY', texto: 'A trip|*across the galaxy*', color: TEAL, abajo: true},
  {src: 'IMG_5852.mp4', desde: 0, dur: 75, c: [200, 1500], pill: 'MIC CHECK', texto: 'Voices that|*rocked the stage*', color: COSMO},
  {src: 'IMG_5862.mp4', desde: 0, dur: 80, c: [880, 800], pill: 'SHOWTIME!', texto: 'Guardians|*on the move!*', color: MAGENTA},
  {src: 'IMG_5863.mp4', desde: 0, dur: 80, c: [180, 1200]},
  {src: 'guardianes.mp4', desde: 0.6, dur: 120, c: [540, 1500], pill: 'SO PROUD!', texto: 'All their effort|on *one stage*', color: COSMO},
  {src: 'IMG_5869.mp4', desde: 0, dur: 110, c: [900, 900], pill: 'OUR HEROES', texto: 'Gamora, Thor|*and the whole crew!*', color: TEAL, abajo: true},
  {src: 'IMG_5870.mp4', desde: 0, dur: 95, c: [300, 1400], pill: 'PLOT TWIST!', texto: 'Even *Thanos*|showed up!', color: COSMO, abajo: true},
  {src: 'IMG_5882.mp4', desde: 1.8, dur: 120, c: [540, 900], pill: 'SURPRISE GUEST!', texto: 'Even the *tree*|came to party!', color: MAGENTA},
  {src: 'IMG_5886.mp4', desde: 0, dur: 95, c: [860, 1400], pill: 'WHAT A CROWD!', texto: 'Cheers from|*every seat*', color: COSMO},
  {src: 'IMG_5890.mp4', desde: 0, dur: 60, c: [200, 800], pill: 'THE PARTY GOES ON', texto: 'Nobody|*stopped dancing*', color: TEAL},
  {src: 'IMG_5884.mp4', desde: 0, dur: 90, c: [540, 1300], pill: 'TAKE A BOW!', texto: 'Bravo,|*Guardians!*', color: MAGENTA},
  {src: 'IMG_5893.mp4', desde: 0, dur: 150, c: [880, 700], pill: 'ALL TOGETHER', texto: 'One galaxy,|*one community*', color: COSMO},
  {src: 'IMG_5898.mp4', desde: 0, dur: 95, c: [200, 1300], pill: 'THANK YOU!', texto: 'An odyssey|*to remember!*', color: MAGENTA},
];
export const SF_REEL_FRAMES = framesSF(ESC_REEL);

/** contenido que entra con un círculo que se abre desde c, con aro dorado y destellos en la orilla */
const Iris: React.FC<{c: [number, number]; children: React.ReactNode}> = ({c, children}) => {
  const f = useCurrentFrame();
  const p = tw(f, [0, XF], [0, 1], ease.inOut);
  const r = 2300 * p;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{clipPath: p < 1 ? `circle(${r}px at ${c[0]}px ${c[1]}px)` : undefined}}>{children}</AbsoluteFill>
      {p > 0 && p < 1 && (
        <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
          <circle cx={c[0]} cy={c[1]} r={r} fill="none" stroke={ORO} strokeWidth={22} opacity={0.95} style={{filter: 'drop-shadow(0 0 14px #FFC845)'}} />
          <circle cx={c[0]} cy={c[1]} r={Math.max(0, r - 26)} fill="none" stroke="#fff" strokeWidth={6} opacity={0.8} />
        </svg>
      )}
    </AbsoluteFill>
  );
};

const Video: React.FC<{e: EscenaSF}> = ({e}) => {
  const f = useCurrentFrame();
  const z = 1.03 + 0.07 * (f / (e.dur + XF));
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: NOCHE}}>
      <OffthreadVideo src={staticFile(`winterfest_sf/${e.src}`)} startFrom={Math.round(e.desde * 30)} muted style={{position: 'absolute', width: W, height: H, objectFit: 'cover', transform: `scale(${z})`, filter: 'saturate(1.15) contrast(1.04)'}} />
    </AbsoluteFill>
  );
};

const Cierre: React.FC = () => {
  const f = useCurrentFrame();
  const q = Math.max(0, rebote(f - 30));
  return (
    <AbsoluteFill>
      <Cosmos />
      <Nieve />
      <Letrero at={14} top={560} k={1.15} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 1000, textAlign: 'center', opacity: Math.min(1, q * 1.5)}}>
        <Img src={staticFile('institute/logo_institute_blanco.png')} style={{width: 560, transform: `scale(${q}) translateY(${5 * Math.sin(f / 15)}px)`, filter: 'drop-shadow(0 0 18px rgba(127,245,230,0.6)) drop-shadow(0 8px 16px rgba(0,0,0,0.4))'}} />
      </div>
      <Confeti at={30} n={50} />
    </AbsoluteFill>
  );
};

const SFStory: React.FC<{escenas: EscenaSF[]; frase: string}> = ({escenas, frase}) => {
  const f = useCurrentFrame();
  const INICIOS = inicios(escenas);
  const T_CIERRE = finEscenas(escenas);
  const total = framesSF(escenas);
  // cada texto dura hasta que entra el siguiente texto
  const conTexto = escenas.map((e, i) => i).filter((i) => escenas[i].texto);
  const hastaTexto = (i: number) => {
    const sig = conTexto.find((j) => j > i);
    return (sig === undefined ? T_CIERRE : INICIOS[sig]) - INICIOS[i];
  };
  // la intro: el título se encoge y sube para dejar ver el mensaje
  const sube = tw(f, [58, 78], [0, 1], ease.inOut);
  return (
    <AbsoluteFill style={{background: NOCHE}}>
      {/* INTRO */}
      <Sequence durationInFrames={INTRO + XF}>
        <Cosmos />
        <Nieve a={tw(f, [10, 30], [0, 1])} />
        <Warp hasta={22} />
        <AbsoluteFill style={{transformOrigin: `${W / 2}px 560px`, transform: `translateY(${-300 * sube}px) scale(${1 - 0.45 * sube})`}}>
          <Titulo at={14} />
        </AbsoluteFill>
        <Sticker texto={frase} at={80} hasta={100000} size={124} color={MAGENTA} top={800} paso={4} />
        <Confeti at={84} />
      </Sequence>
      {/* ESCENAS (cada una entra en círculo sobre la anterior) */}
      {escenas.map((e, i) => (
        <Sequence key={i} from={INICIOS[i] - XF} durationInFrames={e.dur + XF}>
          <Iris c={e.c}>
            <Video e={e} />
          </Iris>
        </Sequence>
      ))}
      {/* adornos fijos sobre los videos */}
      <Sequence from={INTRO - XF} durationInFrames={T_CIERRE - INTRO + XF}>
        <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(18,10,61,0.6) 0%, rgba(18,10,61,0) 24%, rgba(18,10,61,0) 62%, rgba(18,10,61,0.55) 100%)'}} />
        <Nieve n={10} a={0.75} />
        <Serie y={-10} />
        <Letrero at={XF + 2} top={150} k={0.78} />
      </Sequence>
      {conTexto.map((i) => {
        const e = escenas[i];
        const d = hastaTexto(i);
        return (
          <Sequence key={`t${i}`} from={INICIOS[i]} durationInFrames={d}>
            {e.pill && <Pildora texto={e.pill} at={6} hasta={d - 2} color={e.color === TEAL ? MAGENTA : TEAL} top={e.abajo ? 1360 : 500} size={42} />}
            <Sticker texto={e.texto ?? ''} at={12} hasta={d - 2} size={96} color={e.color ?? MAGENTA} top={e.abajo ? 1450 : 590} paso={4} />
          </Sequence>
        );
      })}
      {/* CIERRE */}
      <Sequence from={T_CIERRE - XF}>
        <Iris c={[540, 960]}>
          <Cierre />
        </Iris>
      </Sequence>
      <AbsoluteFill style={{background: '#000', opacity: interpolate(f, [total - 12, total], [0, 1], clamp)}} />
      {/* efectos */}
      <Sfx at={0} name="whoosh_largo" volume={0.45} />
      <Sfx at={14} name="ref_flash_flicker" volume={0.35} />
      <Sfx at={56} name="ref_swoosh" volume={0.3} />
      <Sfx at={84} name="ref_shutter_clicks" volume={0.3} />
      {[...INICIOS, T_CIERRE].map((t, i) => (
        <Sfx key={`w${i}`} at={t - XF - 2} name={i % 2 ? 'ref_swoosh_x2' : 'ref_swoosh'} volume={0.35} />
      ))}
      <Sfx at={T_CIERRE + 26} name="ref_click_x2" volume={0.5} />
      {/* sin música (la pone el equipo en Instagram); sólo efectos */}
      {CON_MUSICA && <Audio src={staticFile('winterfest_sf/musica.wav')} volume={(fr) => interpolate(fr, [0, 6, total - 24, total], [0, 0.5, 0.5, 0], clamp)} />}
    </AbsoluteFill>
  );
};

export const SantaFeWF: React.FC = () => <SFStory escenas={ESC_INAUGURACION} frase={"This is how|*today's opening*|went!"} />;
export const SantaFeShow: React.FC = () => <SFStory escenas={ESC_SHOW} frase={'Next stop:|*the show!*'} />;
export const SantaFeReel: React.FC = () => <SFStory escenas={ESC_REEL} frase={'This is how|*the Winter Odyssey*|went!'} />;
