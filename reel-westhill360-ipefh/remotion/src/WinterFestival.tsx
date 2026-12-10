import React from 'react';
import {AbsoluteFill, Audio, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Confeti, Destello, Pildora, rebote, Sticker} from './AjedrezInstitute';
import {Sfx} from './shots';
import {ease, tw} from './theme';

// ---------------------------------------------------------------------------
// Historias (9:16) del Carpatos Winter Festival 2026 — Westhill Institute (campus Carpatos, Chapultepec).
// Inglés, estilo invernal y colorido para niños (misma letra/etiquetas que el reel de ajedrez).
// - WFAnuncio: "ya empezó" sin fotos (sólo gráficos).
// - WFStory: plantilla con fotos/videos (public/winterfest) + texto; cada historia es una lista de ESCENAS. Cierra sólo con el logo.
// Música: python3 sfx/generar_musica_navidad.py remotion/public/winterfest/musica.wav 12.2 1.0 5.3 10.0
// Efectos: los ref_* del video de referencia.
// ---------------------------------------------------------------------------
const W = 1080;
const H = 1920;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const HIELO = '#4FB7FF';
export const AZUL_WF = '#2F6BEA';
export const MORADO_WF = '#8E5CF7';
export const ROSA_WF = '#FF5FA2';
export const ORO_WF = '#F2A71B';
const COLS = ['#FFFFFF', '#BFE6FF', HIELO, '#D9C8FF', '#FFE29A'];
const hh = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/** cielo de invierno con aurora, estrellas y lomas nevadas (capas de la cortinilla de Institute) */

/** pino nevado vectorial (completo, sin recortes) */
export const Pino: React.FC<{x: number; base: number; h: number; tono: string; sombra: string; i: number}> = ({x, base, h, tono, sombra, i}) => {
  const f = useCurrentFrame();
  const tiers = [0, 1, 2, 3];
  return (
    <g style={{transformOrigin: `${x}px ${base}px`, transform: `rotate(${0.7 * Math.sin(f / 38 + i * 1.3)}deg)`}}>
      <rect x={x - h * 0.03} y={base - h * 0.14} width={h * 0.06} height={h * 0.14} rx={h * 0.01} fill="#5B3A29" />
      {tiers.map((k) => {
        const d = h * 0.34;
        const yt = base - h + k * h * 0.2;
        const yb = yt + d;
        const hw = h * (0.15 + 0.075 * k);
        const ly = yt + d * 0.5;
        return (
          <g key={k}>
            <path d={`M${x},${yt} L${x - hw},${yb} Q${x},${yb + d * 0.12} ${x + hw},${yb} Z`} fill={tono} />
            <path d={`M${x},${yt} L${x + hw},${yb} Q${x + hw * 0.4},${yb + d * 0.08} ${x},${yb + d * 0.06} Z`} fill={sombra} opacity={0.55} />
            <path d={`M${x},${yt - 2} L${x - hw * 0.52},${ly} Q${x - hw * 0.36},${ly + d * 0.12} ${x - hw * 0.18},${ly - d * 0.02} Q${x},${ly + d * 0.14} ${x + hw * 0.2},${ly - d * 0.01} Q${x + hw * 0.38},${ly + d * 0.1} ${x + hw * 0.52},${ly} Z`} fill="#F6FBFF" />
            <path d={`M${x - hw},${yb} Q${x},${yb + d * 0.12} ${x + hw},${yb}`} stroke="#F6FBFF" strokeWidth={h * 0.022} strokeLinecap="round" fill="none" />
          </g>
        );
      })}
    </g>
  );
};

/** bosque nevado: lomas al fondo, pinos a los lados y suelo de nieve a todo lo ancho */
export const BosqueWF: React.FC = () => {
  const atras = (x: number, base: number, h: number, i: number) => <Pino key={`a${i}`} x={x} base={base} h={h} tono="#4E86A8" sombra="#3A6E90" i={i} />;
  const frente = (x: number, base: number, h: number, i: number) => <Pino key={`f${i}`} x={x} base={base} h={h} tono="#1E5868" sombra="#143F4C" i={i} />;
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
      <defs>
        <linearGradient id="nieveA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#E3F2FF" /><stop offset="1" stopColor="#B9DCF6" /></linearGradient>
        <linearGradient id="nieveB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFFFFF" /><stop offset="1" stopColor="#D6EBFA" /></linearGradient>
      </defs>
      {/* lomas del fondo */}
      <path d={`M0,1600 Q200,1520 420,1585 Q640,1650 860,1560 Q980,1515 ${W},1555 L${W},${H} L0,${H} Z`} fill="url(#nieveA)" />
      {[atras(40, 1620, 230, 1), atras(170, 1600, 190, 2), atras(330, 1625, 150, 3), atras(760, 1620, 160, 4), atras(905, 1585, 210, 5), atras(1045, 1600, 240, 6)]}
      {/* suelo */}
      <path d={`M0,1700 Q260,1640 520,1705 Q800,1770 ${W},1690 L${W},${H} L0,${H} Z`} fill="url(#nieveB)" />
      {[frente(95, 1745, 430, 7), frente(255, 1760, 300, 8), frente(830, 1765, 320, 9), frente(985, 1745, 460, 10)]}
      {/* nieve al pie y brillo */}
      <path d={`M0,1790 Q300,1740 560,1800 Q820,1855 ${W},1780 L${W},${H} L0,${H} Z`} fill="#FBFDFF" />
      <path d={`M0,1792 Q300,1742 560,1802 Q820,1857 ${W},1782`} stroke="#CFE6F7" strokeWidth={4} fill="none" opacity={0.7} />
    </svg>
  );
};

export const FondoInvierno: React.FC<{suelo?: boolean}> = ({suelo = true}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #0B1F5C 0%, #1E4FB8 45%, #4FA6F0 78%, #A9DEFF 100%)'}}>
      {/* aurora */}
      {[0, 1, 2].map((i) => (
        <div key={i} style={{position: 'absolute', left: -300 + i * 200, top: 120 + i * 180, width: 1700, height: 360, borderRadius: '50%', background: [`rgba(142,92,247,0.35)`, `rgba(79,183,255,0.32)`, `rgba(255,95,162,0.22)`][i], filter: 'blur(70px)', transform: `rotate(${-14 + i * 9 + 4 * Math.sin(f / (50 + i * 13))}deg) translateX(${60 * Math.sin(f / (70 + i * 20) + i)}px)`}} />
      ))}
      {/* estrellitas */}
      {Array.from({length: 40}).map((_, i) => (
        <div key={i} style={{position: 'absolute', left: hh(i + 70) * W, top: hh(i + 71) * 1100, width: 5, height: 5, borderRadius: '50%', background: '#fff', opacity: 0.3 + 0.6 * Math.max(0, Math.sin(f / 9 + i * 1.7))}} />
      ))}
      {suelo && <BosqueWF />}
    </AbsoluteFill>
  );
};

/** copos ❄ de colores que caen girando + puntitos de nieve */
export const CoposWF: React.FC<{a?: number; n?: number}> = ({a = 1, n = 26}) => {
  const f = useCurrentFrame();
  return (
    <>
      {Array.from({length: 60}).map((_, i) => {
        const v = 1.4 + hh(i + 1) * 2.4;
        const y = ((hh(i + 2) * (H + 80) + f * v) % (H + 80)) - 40;
        const x = hh(i + 3) * W + Math.sin(f / 30 + i) * 24;
        const s = 5 + hh(i) * 10;
        return <div key={`p${i}`} style={{position: 'absolute', left: x, top: y, width: s, height: s, borderRadius: '50%', background: '#fff', opacity: 0.55 * a}} />;
      })}
      {Array.from({length: n}).map((_, i) => {
        const v = 1.1 + hh(i + 11) * 1.8;
        const y = ((hh(i + 12) * (H + 200) + f * v) % (H + 200)) - 100;
        const x = hh(i + 13) * W + Math.sin(f / 40 + i * 2) * 40;
        const s = 34 + hh(i + 14) * 46;
        const c = COLS[i % COLS.length];
        return (
          <div key={`c${i}`} style={{position: 'absolute', left: x, top: y, fontFamily: 'DejaVu Sans', fontSize: s, color: c, opacity: 0.85 * a, transform: `rotate(${f * (1 + hh(i) * 2) * (i % 2 ? 1 : -1)}deg)`, textShadow: `0 0 12px ${c}`}}>
            ❄
          </div>
        );
      })}
    </>
  );
};

/** título: CARPATOS / WINTER / FESTIVAL / 2026 con copo gigante girando detrás */
export const TituloWF: React.FC<{at: number}> = ({at}) => {
  const f = useCurrentFrame();
  const l = f - at;
  const q = Math.max(0, rebote(l - 4));
  const sello = Math.max(0, rebote(l - 40));
  return (
    <>
      <div style={{position: 'absolute', left: W / 2 - 300, top: 560, width: 600, height: 600, textAlign: 'center', lineHeight: '600px', fontFamily: 'DejaVu Sans', fontSize: 560, color: 'rgba(191,230,255,0.28)', transform: `scale(${q}) rotate(${l * 0.8 + (1 - q) * -120}deg)`}}>❄</div>
      <Pildora texto="CARPATOS" at={at} hasta={100000} color={MORADO_WF} top={560} size={50} />
      <Sticker texto="WINTER" at={at + 8} hasta={100000} size={190} color={AZUL_WF} top={650} paso={3} />
      <Sticker texto="*FESTIVAL*" at={at + 18} hasta={100000} size={140} color={ROSA_WF} top={850} paso={3} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 1030, textAlign: 'center', opacity: Math.min(1, sello * 1.5)}}>
        <span style={{display: 'inline-block', padding: '10px 46px', borderRadius: 60, background: `linear-gradient(180deg, #FFE29A, ${ORO_WF})`, border: '6px solid #fff', boxShadow: '0 8px 0 #B8730A, 0 18px 30px rgba(0,0,0,0.3)', fontFamily: 'Figtree', fontWeight: 900, fontSize: 74, color: '#fff', letterSpacing: 6, textShadow: '0 4px 0 rgba(150,90,0,0.6)', transform: `scale(${sello}) rotate(${-4 + 3 * Math.sin(l / 14)}deg)`}}>2026</span>
      </div>
      {l >= 40 && [[230, 700], [850, 690], [190, 1000], [900, 1010], [540, 520]].map(([x, y], i) => <Destello key={i} x={x} y={y} t={l + i * 11} size={44 + (i % 2) * 18} color={i % 2 ? '#FFE29A' : '#fff'} />)}
    </>
  );
};

/** logo de Westhill Institute en tarjeta blanca */
export const LogoWF: React.FC<{at: number; top?: number; ancho?: number}> = ({at, top = 1400, ancho = 480}) => {
  const f = useCurrentFrame();
  const q = Math.max(0, rebote(f - at));
  if (f < at) return null;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top, textAlign: 'center', opacity: Math.min(1, q * 1.5)}}>
      <div style={{display: 'inline-block', padding: '22px 34px', borderRadius: 32, background: 'rgba(255,255,255,0.96)', boxShadow: `0 10px 0 ${HIELO}, 0 24px 40px rgba(0,0,0,0.3)`, transform: `scale(${q}) translateY(${4 * Math.sin((f - at) / 15)}px)`}}>
        <Img src={staticFile('institute/35_Logotipo_Westhill_Institute.png')} style={{width: ancho, display: 'block'}} />
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// Historia 1: ¡ya empezó! (sin fotos)
// ---------------------------------------------------------------------------
export const WF_ANUNCIO_FRAMES = 360;
export const WFAnuncio: React.FC = () => {
  const f = useCurrentFrame();
  const entra = tw(f, [0, 12], [0, 1]);
  // el título se encoge y sube para dejar lugar a los mensajes
  const sube = tw(f, [138, 166], [0, 1], ease.inOut);
  const s = 1 - 0.48 * sube;
  const ty = -330 * sube;
  return (
    <AbsoluteFill style={{background: '#0B1F5C'}}>
      <AbsoluteFill style={{opacity: entra}}>
        <FondoInvierno />
      </AbsoluteFill>
      <CoposWF a={entra} />
      <AbsoluteFill style={{transformOrigin: `${W / 2}px 560px`, transform: `translateY(${ty}px) scale(${s})`}}>
        <TituloWF at={6} />
      </AbsoluteFill>
      <Sticker texto="It has|*begun!*" at={170} hasta={262} size={150} color={MORADO_WF} top={820} paso={4} />
      <Confeti at={176} />
      <Sticker texto="Our students are|*ready* *to* *shine!*" at={268} hasta={100000} size={96} color={AZUL_WF} top={850} paso={4} />
      <LogoWF at={290} top={1300} />
      {/* efectos (los del video de referencia) */}
      <Sfx at={2} name="ref_charge_swoosh" volume={0.35} />
      <Sfx at={46} name="ref_flash_flicker" volume={0.4} />
      <Sfx at={136} name="ref_swoosh" volume={0.35} />
      <Sfx at={168} name="ref_flash_flicker" volume={0.4} />
      <Sfx at={176} name="ref_shutter_clicks" volume={0.3} />
      <Sfx at={264} name="ref_swoosh_short" volume={0.35} />
      <Sfx at={290} name="ref_click_x2" volume={0.5} />
      <Audio src={staticFile('winterfest/musica.wav')} volume={(fr) => interpolate(fr, [0, 6, WF_ANUNCIO_FRAMES - 20, WF_ANUNCIO_FRAMES], [0, 0.45, 0.45, 0], clamp)} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// Plantilla con fotos/videos: título chico arriba, el material a pantalla completa y un texto por escena
// ---------------------------------------------------------------------------
export type EscenaWF = {src: string; foto?: boolean; desde?: number; dur: number; pill?: string; texto?: string; color?: string; arriba?: boolean};
const XF = 8;
export const framesWF = (esc: EscenaWF[]) => esc.reduce((a, e) => a + e.dur, 0) + 75;

/** foto horizontal: fondo desenfocado y la foto completa en una tarjeta que cae con rebote, con brillo que la cruza */
const Tarjeta: React.FC<{e: EscenaWF; f: number}> = ({e, f}) => {
  const q = Math.max(0, rebote(f - XF - 4));
  const l = f - XF - 9;
  const ciclo = l % 70;
  const brillo = l >= 10 && ciclo < 22 ? ciclo / 22 : -1;
  const src = staticFile(`winterfest/${e.src}`);
  return (
    <AbsoluteFill style={{background: '#0B1F5C'}}>
      <Img src={src} style={{position: 'absolute', width: W, height: H, objectFit: 'cover', filter: 'blur(32px) saturate(1.3) brightness(0.7)', transform: 'scale(1.2)'}} />
      <div style={{position: 'absolute', left: 30, right: 30, top: 560, transform: `translateY(${(1 - q) * -1300}px) rotate(${-2 + (1 - q) * -30 + Math.sin(f / 22) * 0.8}deg)`}}>
        <div style={{position: 'relative', border: '14px solid #fff', borderRadius: 20, overflow: 'hidden', boxShadow: `14px 14px 0 ${HIELO}, 0 36px 60px rgba(0,0,0,0.45)`}}>
          <Img src={src} style={{width: '100%', display: 'block', transform: `scale(${1.02 + 0.05 * (f / (e.dur + XF))})`}} />
          {brillo >= 0 && <div style={{position: 'absolute', top: -60, bottom: -60, left: `${-40 + brillo * 170}%`, width: '26%', background: 'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.5) 50%, rgba(255,255,255,0) 100%)', transform: 'skewX(-18deg)'}} />}
        </div>
      </div>
      <AbsoluteFill style={{background: '#fff', opacity: interpolate(l, [0, 1, 9], [0, 0.5, 0], clamp)}} />
    </AbsoluteFill>
  );
};

const Medio: React.FC<{e: EscenaWF; entra: boolean}> = ({e, entra}) => {
  const f = useCurrentFrame();
  const total = e.dur + XF;
  const z = 1.03 + 0.08 * (f / total);
  const o = entra ? tw(f, [0, XF], [0, 1], ease.inOut) : 1;
  const estilo: React.CSSProperties = {position: 'absolute', width: W, height: H, objectFit: 'cover', transform: `scale(${z})`, filter: 'saturate(1.15) contrast(1.04)'};
  return (
    <AbsoluteFill style={{opacity: o, overflow: 'hidden'}}>
      {e.foto ? <Tarjeta e={e} f={f} /> : <OffthreadVideo src={staticFile(`winterfest/${e.src}`)} startFrom={Math.round((e.desde ?? 0) * 30)} muted style={estilo} />}
    </AbsoluteFill>
  );
};

/** título compacto para las historias con material */
const Cabecera: React.FC = () => {
  const f = useCurrentFrame();
  const q = Math.max(0, rebote(f - 4));
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 250, textAlign: 'center', opacity: Math.min(1, q * 1.5)}}>
      <div style={{display: 'inline-block', padding: '16px 36px', borderRadius: 40, background: 'linear-gradient(135deg, rgba(47,107,234,0.92), rgba(142,92,247,0.92))', border: '5px solid #fff', boxShadow: '0 8px 0 rgba(11,31,92,0.8), 0 16px 30px rgba(0,0,0,0.35)', transform: `scale(${q}) rotate(${-2 + 1.5 * Math.sin(f / 16)}deg)`}}>
        <div style={{fontFamily: 'Figtree', fontWeight: 900, fontSize: 30, letterSpacing: 6, color: '#BFE6FF'}}>❄ CARPATOS ❄</div>
        <div style={{fontFamily: 'Figtree', fontWeight: 900, fontSize: 58, color: '#fff', lineHeight: 1.05}}>WINTER FESTIVAL</div>
        <div style={{fontFamily: 'Figtree', fontWeight: 900, fontSize: 34, color: '#FFE29A', letterSpacing: 8}}>2026</div>
      </div>
    </div>
  );
};

export const WFStory: React.FC<{escenas: EscenaWF[]; musica?: string | null}> = ({escenas, musica = 'musica.wav'}) => {
  const total = framesWF(escenas);
  let acc = 0;
  const desde = escenas.map((e) => {
    const a = acc;
    acc += e.dur;
    return a;
  });
  const fin = acc;
  return (
    <AbsoluteFill style={{background: '#0B1F5C'}}>
      {escenas.map((e, i) => (
        <Sequence key={i} from={i ? desde[i] - XF : 0} durationInFrames={e.dur + (i ? XF : 0) + (i === escenas.length - 1 ? 0 : 0)}>
          <Medio e={e} entra={i > 0} />
        </Sequence>
      ))}
      {/* cierre: cielo de invierno con el logo */}
      <Sequence from={fin - XF}>
        <Cierre />
      </Sequence>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(11,31,92,0.55) 0%, rgba(11,31,92,0) 26%, rgba(11,31,92,0) 55%, rgba(11,31,92,0.6) 100%)'}} />
      <CoposWF n={14} a={0.8} />
      <Cabecera />
      {escenas.map((e, i) => (
        <Sequence key={`t${i}`} from={desde[i]} durationInFrames={e.dur}>
          {/* arriba = sobre el cielo/edificio, para no tapar a los niños en el escenario */}
          {e.pill && <Pildora texto={e.pill} at={6} hasta={e.dur - 2} color={ROSA_WF} top={e.arriba ? 540 : 1180} size={42} />}
          {e.texto && <Sticker texto={e.texto} at={12} hasta={e.dur - 2} size={96} color={e.color ?? AZUL_WF} top={e.arriba ? 640 : 1270} paso={4} />}
        </Sequence>
      ))}
      {desde.slice(1).map((d, i) => (
        <Sfx key={`w${i}`} at={d - XF - 2} name={i % 2 ? 'ref_swoosh_x2' : 'ref_swoosh'} volume={0.35} />
      ))}
      <Sfx at={fin - XF} name="ref_charge_swoosh" volume={0.35} />
      {musica && <Audio src={staticFile(`winterfest/${musica}`)} volume={(fr) => interpolate(fr, [0, 6, total - 20, total], [0, 0.45, 0.45, 0], clamp)} />}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// Historia 2: el show en vivo (IMG_5622 gradas llenas, IMG_5628 baile con tutús, IMG_5623 niños en escena)
//   python3 sfx/generar_musica_navidad.py remotion/public/winterfest/musica2.wav 15.6 1.0 4.6 12.8
// ---------------------------------------------------------------------------
const ESC_SHOW: EscenaWF[] = [
  {src: 'IMG_5622.mp4', desde: 0.4, dur: 140, pill: 'LIVE NOW!', texto: 'A full house|for our *students!*', color: AZUL_WF, arriba: true},
  {src: 'IMG_5628.mp4', desde: 0.5, dur: 130, pill: 'SHOWTIME!', texto: "Let's *dance!*", color: MORADO_WF, arriba: true},
  {src: 'IMG_5623.mp4', desde: 0.5, dur: 115, pill: 'ON STAGE', texto: 'Our little|*stars* shine!', color: AZUL_WF, arriba: true},
];
export const WF_SHOW_FRAMES = framesWF(ESC_SHOW);
export const WFShow: React.FC = () => <WFStory escenas={ESC_SHOW} musica="musica2.wav" />;

// ---------------------------------------------------------------------------
// Historia 3 (resumen, "así se vivió"): el público y todo el elenco (vista desde las gradas, gradas con disfraces, niños formados, todos en el escenario)
//   python3 sfx/generar_musica_navidad.py remotion/public/winterfest/musica3.wav 16.4 1.0 4.0 13.4
// ---------------------------------------------------------------------------
const ESC_ELENCO: EscenaWF[] = [
  {src: 'vo1_video.mp4', desde: 1.0, dur: 115, pill: "THAT'S A WRAP!", texto: 'This is how|we *celebrated!*', color: AZUL_WF, arriba: true},
  {src: 'IMG_5632.mp4', desde: 0, dur: 100, pill: 'WHAT A CROWD!', texto: 'Costumes, smiles|and *holiday spirit*', color: MORADO_WF, arriba: true},
  {src: 'IMG_5625.mp4', desde: 2.0, dur: 100, pill: 'ON STAGE', texto: 'Every costume|told a *story*', color: AZUL_WF, arriba: true},
  {src: 'IMG_5633.mp4', desde: 0, dur: 90, pill: 'ALL TOGETHER', texto: 'A festival|to *remember!*', color: MORADO_WF, arriba: true},
];
export const WF_ELENCO_FRAMES = framesWF(ESC_ELENCO);
export const WFElenco: React.FC = () => <WFStory escenas={ESC_ELENCO} musica="musica3.wav" />;

// ---------------------------------------------------------------------------
// Historia 4 (final del evento): todo el elenco en el escenario, paneo por los niños y la foto grupal
//   python3 sfx/generar_musica_navidad.py remotion/public/winterfest/musica4.wav 16.6 1.0 4.6 13.6
// ---------------------------------------------------------------------------
const ESC_FINAL: EscenaWF[] = [
  {src: 'final_v2.mp4', desde: 0.3, dur: 140, pill: 'THE GRAND FINALE', texto: 'Everyone|on *stage!*', color: AZUL_WF, arriba: true},
  {src: 'final_v1.mp4', desde: 1.0, dur: 150, pill: 'THANK YOU, STUDENTS!', texto: 'You were|*amazing!*', color: MORADO_WF, arriba: true},
  {src: 'final_foto.jpg', foto: true, dur: 120, pill: 'THANK YOU!', texto: 'An unforgettable|*Winter Festival!*', color: AZUL_WF},
];
export const WF_FINAL_FRAMES = framesWF(ESC_FINAL);
export const WFFinal: React.FC = () => <WFStory escenas={ESC_FINAL} musica="musica4.wav" />;

// ---------------------------------------------------------------------------
// REEL (9:16): resumen de todo el festival. Intro con el título y luego todas las tomas (+ fotos de los chicos).
//   python3 sfx/generar_musica.py remotion/public/winterfest/musica_reel.wav 47.8 44.9 31.3 4.73
// ---------------------------------------------------------------------------
const INTRO_REEL = 150;
const ESC_REEL: EscenaWF[] = [
  {src: 'IMG_5622.mp4', desde: 0.4, dur: 110, pill: 'A FULL HOUSE!', texto: 'Everyone came|to *celebrate!*', color: AZUL_WF, arriba: true},
  {src: 'IMG_5628.mp4', desde: 0.5, dur: 105, pill: 'SHOWTIME!', texto: 'Dancing into|the *holidays*', color: MORADO_WF, arriba: true},
  {src: 'IMG_5623.mp4', desde: 0.5, dur: 90, pill: 'ON STAGE', texto: 'Our little|*stars* shined', color: AZUL_WF, arriba: true},
  {src: 'IMG_5625.mp4', desde: 2.0, dur: 95, pill: 'IN COSTUME', texto: 'Every costume|told a *story*', color: MORADO_WF, arriba: true},
  {src: 'vo1_video.mp4', desde: 6.0, dur: 90, pill: 'ALL EYES ON STAGE', texto: 'What a|*magical* day!', color: AZUL_WF, arriba: true},
  {src: 'IMG_5632.mp4', desde: 0, dur: 95, pill: 'SO MUCH TALENT', texto: 'Costumes, smiles|and *holiday spirit*', color: MORADO_WF, arriba: true},
  {src: 'foto_r1.jpg', foto: true, dur: 95, pill: 'SPARKLE TIME!', texto: 'Sequins, tutus|and *big smiles*', color: AZUL_WF},
  {src: 'foto_r2.jpg', foto: true, dur: 95, pill: 'LIGHTS, MICS, ACTION!', texto: 'A Christmas story|in the *big city*', color: MORADO_WF},
  {src: 'foto_r3.jpg', foto: true, dur: 90, pill: 'BEHIND THE SCENES', texto: 'Ready for|their *big moment*', color: AZUL_WF},
  {src: 'final_v2.mp4', desde: 0.3, dur: 110, pill: 'THE GRAND FINALE', texto: 'Everyone|on *stage!*', color: AZUL_WF, arriba: true},
  {src: 'final_v1.mp4', desde: 1.0, dur: 120, pill: 'THANK YOU, STUDENTS!', texto: 'You were|*amazing!*', color: MORADO_WF, arriba: true},
  {src: 'final_foto.jpg', foto: true, dur: 120, pill: 'THANK YOU!', texto: 'An unforgettable|*Winter Festival!*', color: AZUL_WF},
];
export const WF_REEL_FRAMES = INTRO_REEL + framesWF(ESC_REEL) - XF;
export const WFReel: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: '#0B1F5C'}}>
      <Sequence durationInFrames={INTRO_REEL}>
        <FondoInvierno />
        <CoposWF />
        <TituloWF at={6} />
        <Sticker texto="Here's how|it *went!*" at={92} hasta={INTRO_REEL} size={78} color={MORADO_WF} top={1210} paso={4} />
      </Sequence>
      <Sequence from={INTRO_REEL - XF}>
        <WFStory escenas={ESC_REEL} musica={null} />
      </Sequence>
      {/* destello al pasar de la intro a las tomas */}
      <AbsoluteFill style={{background: '#fff', opacity: interpolate(f, [INTRO_REEL - XF - 2, INTRO_REEL - XF + 2, INTRO_REEL + 8], [0, 0.85, 0], clamp), pointerEvents: 'none'}} />
      <Sfx at={2} name="ref_charge_swoosh" volume={0.35} />
      <Sfx at={46} name="ref_flash_flicker" volume={0.4} />
      <Sfx at={INTRO_REEL - XF - 2} name="ref_flash_flicker" volume={0.45} />
      <Audio src={staticFile('winterfest/musica_reel.wav')} volume={(fr) => interpolate(fr, [0, 6, WF_REEL_FRAMES - 24, WF_REEL_FRAMES], [0, 0.5, 0.5, 0], clamp)} />
    </AbsoluteFill>
  );
};

const Cierre: React.FC = () => {
  const f = useCurrentFrame();
  const o = tw(f, [0, XF], [0, 1]);
  return (
    <AbsoluteFill style={{opacity: o}}>
      <FondoInvierno />
      {/* cierre sólo con el logo (el festival ya terminó: sin "Stay tuned") */}
      <LogoWF at={14} top={860} ancho={560} />
      <Confeti at={10} n={40} />
    </AbsoluteFill>
  );
};
