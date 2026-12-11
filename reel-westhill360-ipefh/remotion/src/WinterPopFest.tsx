import React from 'react';
import {AbsoluteFill, Freeze, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Sfx} from './shots';
import {ease, F, tw} from './theme';

// ---------------------------------------------------------------------------
// Winter Pop Fest (90s – 2000s) — Westhill Institute, Middle & High School. Reel/historia 9:16, inglés.
// Más maduro que los Winter Festival de primaria: estética Y2K (cromo, holográfico, estrella cromada, destellos ✦),
// cada momento es un "TRACK" con barra de "now playing", entradas con zoom + glitch y congelados tipo foto
// con palabra cromada (ICONIC. / LEGEND. / OMG. / MIC DROP.).
// Sin música (sólo efectos; sfx/generar_sfx_popfest.py hace pf_scratch, pf_glitch, pf_cd, pf_play).
// Videos: public/popfest
// ---------------------------------------------------------------------------
const W = 1080;
const H = 1920;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const NEGRO = '#08070F';
const ROSA = '#FF3EA5';
const AZUL = '#2B5BFF';
const HOLO = 'linear-gradient(100deg, #FF8AD8 0%, #B69CFF 25%, #7FE7FF 50%, #C9FFE5 70%, #FF8AD8 100%)';
const CROMO = 'linear-gradient(180deg, #FFFFFF 0%, #E4E8F0 38%, #7D8597 50%, #F4F6FA 62%, #B4BCCB 100%)';
const hh = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const textoGrad = (bg: string, pos = '0% 50%'): React.CSSProperties => ({background: bg, backgroundSize: '200% 100%', backgroundPosition: pos, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent'});

/** destellos ✦ de cuatro puntas (y nieve fina) */
const Destellos: React.FC<{n?: number; a?: number}> = ({n = 16, a = 1}) => {
  const f = useCurrentFrame();
  return (
    <>
      {Array.from({length: 40}).map((_, i) => {
        const v = 0.8 + hh(i + 1) * 1.4;
        const y = ((hh(i + 2) * (H + 40) + f * v) % (H + 40)) - 20;
        const x = hh(i + 3) * W + Math.sin(f / 30 + i) * 18;
        const s = 3 + hh(i) * 5;
        return <div key={`n${i}`} style={{position: 'absolute', left: x, top: y, width: s, height: s, borderRadius: '50%', background: '#fff', opacity: 0.5 * a}} />;
      })}
      {Array.from({length: n}).map((_, i) => {
        const k = Math.max(0, Math.sin(f / 7 + i * 2.3));
        const s = 26 + hh(i + 9) * 40;
        return (
          <div key={`d${i}`} style={{position: 'absolute', left: hh(i + 10) * (W - 60), top: hh(i + 11) * (H - 60), fontFamily: 'DejaVu Sans', fontSize: s, color: '#fff', opacity: k * a, transform: `scale(${0.4 + 0.7 * k}) rotate(${f * 2 + i * 20}deg)`, textShadow: '0 0 14px #B69CFF, 0 0 26px #7FE7FF'}}>
            ✦
          </div>
        );
      })}
    </>
  );
};

/** estrella ✦ holográfica/cromada gigante que gira (sustituye al CD) */
const Estrella: React.FC<{size: number; giro: number; style?: React.CSSProperties}> = ({size, giro, style}) => {
  const pts = Array.from({length: 8})
    .map((_, i) => {
      const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
      const r = i % 2 === 0 ? 50 : 13;
      return `${50 + r * Math.cos(a)}% ${50 + r * Math.sin(a)}%`;
    })
    .join(', ');
  return (
    <div style={{position: 'absolute', width: size, height: size, transform: `rotate(${giro}deg)`, filter: `drop-shadow(0 0 ${size * 0.06}px rgba(182,156,255,0.8))`, ...style}}>
      <div style={{position: 'absolute', inset: 0, clipPath: `polygon(${pts})`, background: 'conic-gradient(from 0deg, #E8ECF4, #FF9AD9, #C2A8FF, #8FF0FF, #D6FFE9, #FFE9A8, #E8ECF4)'}} />
    </div>
  );
};

/** fondo oscuro con manchas holográficas y rejilla Y2K */
const FondoY2K: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: NEGRO, overflow: 'hidden'}}>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{position: 'absolute', left: [-200, 380, -100][i] + 80 * Math.sin(f / (50 + i * 11)), top: [150, 700, 1300][i], width: 900, height: 700, borderRadius: '50%', background: [`rgba(255,62,165,0.35)`, `rgba(43,91,255,0.4)`, `rgba(127,231,255,0.25)`][i], filter: 'blur(110px)'}} />
      ))}
      {/* rejilla en perspectiva */}
      <div style={{position: 'absolute', left: -540, right: -540, top: 1250, height: 900, transform: 'perspective(500px) rotateX(62deg)', transformOrigin: '50% 0', backgroundImage: 'linear-gradient(rgba(182,156,255,0.45) 2px, transparent 2px), linear-gradient(90deg, rgba(182,156,255,0.45) 2px, transparent 2px)', backgroundSize: '90px 90px', backgroundPosition: `0 ${(f * 3) % 90}px`, WebkitMaskImage: 'linear-gradient(180deg, rgba(0,0,0,0), #000 40%)', maskImage: 'linear-gradient(180deg, rgba(0,0,0,0), #000 40%)'}} />
      <Destellos />
    </AbsoluteFill>
  );
};

/** título cromado: WINTER / POP FEST / 90s · 2000s */
const Titulo: React.FC<{at: number; k?: number; top: number}> = ({at, k = 1, top}) => {
  const f = useCurrentFrame();
  const l = f - at;
  const p1 = tw(l, [0, 12], [0, 1], ease.out);
  const p2 = tw(l, [6, 18], [0, 1], ease.out);
  const p3 = tw(l, [16, 28], [0, 1], ease.out);
  const brillo = `${100 - ((l * 2) % 200)}% 50%`;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top, textAlign: 'center'}}>
      <div style={{fontFamily: F.display, fontSize: 250 * k, lineHeight: 0.92, letterSpacing: 6 * k, ...textoGrad(CROMO), WebkitTextStroke: `${4 * k}px #1C1A33`, paintOrder: 'stroke', filter: 'drop-shadow(0 8px 0 #1C1A33) drop-shadow(0 0 24px rgba(182,156,255,0.6))', opacity: p1, transform: `translateX(${(1 - p1) * -300}px) skewX(${(1 - p1) * 20}deg)`}}>WINTER</div>
      <div style={{fontFamily: F.sans, fontWeight: 900, fontStyle: 'italic', fontSize: 150 * k, lineHeight: 1, letterSpacing: -2 * k, display: 'inline-block', padding: `0 ${30 * k}px`, ...textoGrad(HOLO, brillo), WebkitTextStroke: `${3 * k}px #1C1A33`, paintOrder: 'stroke', filter: 'drop-shadow(0 6px 0 rgba(43,91,255,0.9))', opacity: p2, transform: `translateX(${(1 - p2) * 300}px) skewX(${(1 - p2) * -20}deg)`}}>POP FEST</div>
      <div />
      <div style={{display: 'inline-block', marginTop: 22 * k, padding: `${8 * k}px ${34 * k}px`, borderRadius: 60, border: `${4 * k}px solid #E4E8F0`, fontFamily: F.sans, fontWeight: 800, fontSize: 46 * k, letterSpacing: 8 * k, color: '#fff', boxShadow: '0 0 20px rgba(127,231,255,0.5), inset 0 0 14px rgba(127,231,255,0.35)', opacity: p3, transform: `scale(${0.6 + 0.4 * p3})`}}>90s · 2000s</div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// Escenas: cada "track" tiene título; las escenas sin título siguen el track anterior.
// ---------------------------------------------------------------------------
type Toma = {src: string; desde: number; dur: number; track?: string; congela?: string}; // congela: palabra del congelado final (30 frames)
const CONG = 32;
const INTRO = 105;
const CIERRE = 115;
const GL = 7; // frames de glitch al entrar cada toma
const TOMAS_VOL1: Toma[] = [
  {src: 'IMG_5914.mp4', desde: 0.3, dur: 105, track: 'Let the show begin'},
  {src: 'IMG_5916.mp4', desde: 0.2, dur: 115, track: 'Back to the 2000s'},
  {src: 'IMG_5919.mp4', desde: 0, dur: 75, track: 'The crowd went wild'},
  {src: 'IMG_5920.mp4', desde: 1.0, dur: 135},
  {src: 'IMG_5922.mp4', desde: 3.0, dur: 120, track: 'Pure 90s energy'},
  {src: 'IMG_5926.mp4', desde: 0.3, dur: 140, congela: 'ICONIC.'},
  {src: 'IMG_5927.mp4', desde: 0, dur: 130, track: 'That solo, though', congela: 'LEGEND.'},
  {src: 'IMG_5928.mp4', desde: 0.2, dur: 150, track: 'Christmas, pop-star style'},
  {src: 'IMG_5929.mp4', desde: 1.3, dur: 120},
  {src: 'IMG_5930.mp4', desde: 0.5, dur: 130, track: 'Nobody saw this coming'},
  {src: 'IMG_5931.mp4', desde: 0, dur: 150, congela: 'OMG.'},
  {src: 'IMG_5932.mp4', desde: 0, dur: 125, track: 'Main character energy', congela: 'MIC DROP.'},
];
// Vol. 2 (segunda parte del show); los tracks siguen la numeración (09, 10, ...)
const TOMAS_VOL2: Toma[] = [
  {src: 'IMG_5933.mp4', desde: 0, dur: 120, track: 'A true showstopper'},
  {src: 'IMG_5936.mp4', desde: 0.3, dur: 165, congela: 'ROCKSTAR.'},
  {src: 'IMG_5939.mp4', desde: 0, dur: 85, track: 'Pop girl era'},
  {src: 'IMG_5940.mp4', desde: 0, dur: 95, congela: 'SLAY.'},
  {src: 'IMG_5946.mp4', desde: 0.5, dur: 150, track: 'Boy band season', congela: 'IN SYNC.'},
  {src: 'IMG_5947.mp4', desde: 0, dur: 110},
  {src: 'IMG_5950.mp4', desde: 0.5, dur: 150, track: 'Goosebumps.'},
  {src: 'IMG_5960.mp4', desde: 0.5, dur: 140, track: 'Unplugged'},
  {src: 'IMG_5967.mp4', desde: 1.0, dur: 150, track: 'Turn it up'},
  {src: 'IMG_5954.mp4', desde: 0.3, dur: 120, track: 'What a crowd'},
  {src: 'IMG_5957.mp4', desde: 0, dur: 130, track: 'All together now'},
  {src: 'IMG_5955.mp4', desde: 0, dur: 150, congela: 'ENCORE!'},
];
const inicios = (tomas: Toma[]) => tomas.reduce<number[]>((a, t, i) => [...a, i ? a[i - 1] + tomas[i - 1].dur : INTRO], []);
const finTomas = (tomas: Toma[]) => INTRO + tomas.reduce((a, t) => a + t.dur, 0);
export const POP_FRAMES = finTomas(TOMAS_VOL1) + CIERRE;
export const POP2_FRAMES = finTomas(TOMAS_VOL2) + CIERRE;

/** video con entrada de glitch: franjas desplazadas con color corrido durante GL frames */
const Clip: React.FC<{t: Toma}> = ({t}) => {
  const f = useCurrentFrame();
  const z = 1.02 + 0.06 * (f / t.dur) + 0.14 * Math.exp(-f / 4);
  const src = staticFile(`popfest/${t.src}`);
  const vid = (extra?: React.CSSProperties) => <OffthreadVideo src={src} startFrom={Math.round(t.desde * 30)} muted style={{position: 'absolute', width: W, height: H, objectFit: 'cover', transform: `scale(${z})`, filter: 'saturate(1.1) contrast(1.06)', ...extra}} />;
  if (f >= GL) return <AbsoluteFill style={{overflow: 'hidden'}}>{vid()}</AbsoluteFill>;
  const k = 1 - f / GL;
  const bandas = 6;
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: NEGRO}}>
      {Array.from({length: bandas}).map((_, i) => {
        const y0 = (i / bandas) * 100;
        const dx = (hh(i + f * 3) - 0.5) * 260 * k;
        return (
          <AbsoluteFill key={i} style={{clipPath: `inset(${y0}% 0 ${100 - y0 - 100 / bandas}% 0)`, transform: `translateX(${dx}px)`}}>
            {vid({filter: i % 2 ? `hue-rotate(${35 * k}deg) saturate(1.3)` : 'saturate(1.1) contrast(1.06)'})}
          </AbsoluteFill>
        );
      })}
      <AbsoluteFill style={{background: HOLO, mixBlendMode: 'screen', opacity: 0.25 * k}} />
    </AbsoluteFill>
  );
};

/** congelado tipo foto: la imagen se detiene, se vuelve tarjeta inclinada con borde holo y azota una palabra cromada */
const Congelado: React.FC<{t: Toma}> = ({t}) => {
  const f = useCurrentFrame();
  const fz = t.dur - CONG;
  const l = f - fz;
  if (l < 0) return null;
  const p = tw(l, [0, 8], [0, 1], ease.out);
  const q = tw(l, [4, 12], [0, 1], ease.out);
  const sq = l > 12 ? 0.08 * Math.exp(-(l - 12) / 4) * Math.cos((l - 12) / 1.6) : 0;
  return (
    <AbsoluteFill>
      <Freeze frame={fz}>
        <AbsoluteFill style={{filter: 'blur(24px) brightness(0.45) saturate(1.3)', transform: 'scale(1.1)'}}>
          <Clip t={t} />
        </AbsoluteFill>
      </Freeze>
      <div style={{position: 'absolute', left: 90, top: 330, width: W - 180, height: 1180, transform: `rotate(${-4 * p}deg) scale(${1 - 0.1 * p})`, borderRadius: 26, padding: 12, background: HOLO, boxShadow: '0 30px 60px rgba(0,0,0,0.55)'}}>
        <div style={{position: 'relative', width: '100%', height: '100%', borderRadius: 18, overflow: 'hidden'}}>
          <Freeze frame={fz}>
            <div style={{position: 'absolute', left: -(W - (W - 204)) / 2, top: -(H - 1156) / 2, width: W, height: H}}>
              <Clip t={t} />
            </div>
          </Freeze>
        </div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1240, textAlign: 'center', opacity: q, transform: `scale(${(2.2 - 1.2 * q) * (1 + sq)}) rotate(${-6}deg)`}}>
        <span style={{display: 'inline-block', padding: '0 30px', fontFamily: F.display, fontSize: 210, letterSpacing: 4, lineHeight: 1, ...textoGrad(CROMO), WebkitTextStroke: '5px #1C1A33', paintOrder: 'stroke', filter: 'drop-shadow(0 10px 0 #FF3EA5) drop-shadow(0 0 30px rgba(127,231,255,0.7))'}}>{t.congela}</span>
      </div>
      <AbsoluteFill style={{background: '#fff', opacity: interpolate(l, [0, 1, 7], [0, 0.85, 0], clamp)}} />
    </AbsoluteFill>
  );
};

/** marco holográfico fino alrededor del video */
const Marco: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <div style={{position: 'absolute', left: 26, top: 26, right: 26, bottom: 26, borderRadius: 44, padding: 5, background: HOLO, backgroundSize: '300% 100%', backgroundPosition: `${(f * 1.5) % 300}% 50%`, WebkitMask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)', WebkitMaskComposite: 'xor', maskComposite: 'exclude', opacity: 0.9}} />
  );
};

/** etiqueta de arriba */
const Etiqueta: React.FC = () => {
  const f = useCurrentFrame();
  const p = tw(f, [0, 12], [0, 1], ease.out);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 110, textAlign: 'center', opacity: p, transform: `translateY(${(1 - p) * -30}px)`}}>
      <span style={{display: 'inline-flex', alignItems: 'center', gap: 16, padding: '12px 30px', borderRadius: 60, background: 'rgba(8,7,15,0.55)', border: '3px solid rgba(228,232,240,0.85)', boxShadow: '0 0 18px rgba(182,156,255,0.5)'}}>
        <span style={{fontFamily: F.display, fontSize: 46, letterSpacing: 3, ...textoGrad(CROMO)}}>WINTER</span>
        <span style={{fontFamily: F.sans, fontWeight: 900, fontStyle: 'italic', fontSize: 40, paddingRight: 8, ...textoGrad(HOLO)}}>POP FEST</span>
        <span style={{fontFamily: F.sans, fontWeight: 800, fontSize: 26, letterSpacing: 4, color: '#E4E8F0'}}>90s·2000s</span>
      </span>
    </div>
  );
};

/** barra "now playing" con número de track, título y progreso */
const AhoraSuena: React.FC<{n: number; titulo: string; dur: number}> = ({n, titulo, dur}) => {
  const f = useCurrentFrame();
  const p = tw(f, [0, 12], [0, 1], ease.out);
  const sale = tw(f, [dur - 8, dur], [0, 1], ease.in);
  const letras = Math.floor(tw(f, [8, 8 + titulo.length * 1.2], [0, titulo.length]));
  const prog = f / dur;
  const seg = Math.floor(f / 30);
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: 1500, height: 250, opacity: p * (1 - sale), transform: `translateY(${(1 - p) * 80 + sale * 40}px)`}}>
      <div style={{position: 'absolute', inset: 0, borderRadius: 34, background: 'linear-gradient(135deg, rgba(20,18,40,0.82), rgba(8,7,15,0.7))', border: '3px solid rgba(228,232,240,0.6)', boxShadow: '0 20px 40px rgba(0,0,0,0.45), 0 0 24px rgba(127,231,255,0.25)'}} />
      <div style={{position: 'absolute', left: 44, right: 44, top: 38}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 14}}>
          <span style={{fontFamily: F.sans, fontWeight: 800, fontSize: 28, letterSpacing: 6, ...textoGrad(HOLO)}}>TRACK {String(n).padStart(2, '0')}</span>
          {/* ecualizador */}
          <span style={{display: 'inline-flex', alignItems: 'flex-end', gap: 4, height: 26}}>
            {[0, 1, 2, 3, 4].map((i) => (
              <span key={i} style={{width: 6, height: 6 + 20 * Math.abs(Math.sin(f / 3 + i * 1.3)), background: i % 2 ? '#7FE7FF' : '#FF8AD8', borderRadius: 2}} />
            ))}
          </span>
        </div>
        <div style={{fontFamily: F.sans, fontWeight: 900, fontStyle: 'italic', fontSize: titulo.length > 18 ? 56 : 70, color: '#fff', lineHeight: 1.05, marginTop: 8, whiteSpace: 'nowrap', textShadow: `3px 3px 0 ${AZUL}, -2px -2px 0 rgba(255,62,165,0.6)`}}>
          {titulo.slice(0, letras)}
          {letras < titulo.length && <span style={{opacity: f % 6 < 3 ? 1 : 0}}>▍</span>}
        </div>
        <div style={{position: 'relative', height: 8, borderRadius: 4, background: 'rgba(255,255,255,0.2)', marginTop: 22}}>
          <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: `${prog * 100}%`, borderRadius: 4, background: HOLO}} />
          <div style={{position: 'absolute', left: `calc(${prog * 100}% - 10px)`, top: -6, width: 20, height: 20, borderRadius: '50%', background: '#fff', boxShadow: '0 0 10px #7FE7FF'}} />
        </div>
        <div style={{display: 'flex', justifyContent: 'space-between', marginTop: 8, fontFamily: F.sans, fontWeight: 700, fontSize: 22, color: 'rgba(228,232,240,0.85)'}}>
          <span>0:{String(seg).padStart(2, '0')}</span>
          <span>▶ NOW PLAYING</span>
        </div>
      </div>
    </div>
  );
};

const Intro: React.FC<{vol?: string}> = ({vol}) => {
  const f = useCurrentFrame();
  const cdIn = tw(f, [0, 22], [0, 1], ease.out);
  const boton = Math.max(0, tw(f, [64, 74], [0, 1], ease.out));
  const pulsa = f >= 92 ? 0.88 : 1 + 0.04 * Math.sin(f / 4);
  return (
    <AbsoluteFill>
      <FondoY2K />
      <Estrella size={900 * cdIn} giro={f * 0.8 + (1 - cdIn) * 90} style={{left: 540 - 450 * cdIn, top: 760 - 450 * cdIn, opacity: 0.35}} />
      <Titulo at={10} top={560} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 1150, textAlign: 'center', fontFamily: F.sans, fontWeight: 800, fontSize: 38, letterSpacing: 12, color: '#E4E8F0', opacity: tw(f, [36, 48], [0, 1])}}>MIDDLE & HIGH SCHOOL</div>
      {vol && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 440, textAlign: 'center', opacity: tw(f, [4, 14], [0, 1])}}>
          <span style={{display: 'inline-block', padding: '8px 30px', borderRadius: 40, background: HOLO, fontFamily: F.sans, fontWeight: 900, fontSize: 40, letterSpacing: 8, color: NEGRO, transform: `rotate(-4deg) scale(${0.7 + 0.3 * tw(f, [4, 14], [0, 1], ease.out)})`}}>{vol}</span>
        </div>
      )}
      <div style={{position: 'absolute', left: 0, right: 0, top: 1290, textAlign: 'center', opacity: boton}}>
        <span style={{display: 'inline-flex', alignItems: 'center', gap: 18, padding: '20px 54px', borderRadius: 80, background: HOLO, fontFamily: F.sans, fontWeight: 900, fontSize: 48, letterSpacing: 6, color: NEGRO, boxShadow: '0 0 40px rgba(182,156,255,0.7)', transform: `scale(${(0.6 + 0.4 * boton) * pulsa})`}}>▶ PRESS PLAY</span>
      </div>
    </AbsoluteFill>
  );
};

const Cierre: React.FC = () => {
  const f = useCurrentFrame();
  const p = tw(f, [30, 44], [0, 1], ease.out);
  return (
    <AbsoluteFill>
      <FondoY2K />
      <Estrella size={720} giro={f * 0.8} style={{left: 180, top: 290, opacity: 0.32}} />
      <Titulo at={6} top={420} k={0.8} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 940, textAlign: 'center', fontFamily: F.sans, fontWeight: 800, fontSize: 34, letterSpacing: 12, color: '#E4E8F0', opacity: tw(f, [24, 36], [0, 1])}}>MIDDLE & HIGH SCHOOL</div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1130, textAlign: 'center', opacity: p}}>
        <Img src={staticFile('institute/logo_institute_blanco.png')} style={{width: 520, transform: `scale(${0.8 + 0.2 * p})`, filter: 'drop-shadow(0 0 18px rgba(182,156,255,0.6))'}} />
      </div>
    </AbsoluteFill>
  );
};

const PopStory: React.FC<{tomas: Toma[]; primer: number; vol?: string}> = ({tomas, primer, vol}) => {
  const f = useCurrentFrame();
  const TOMAS = tomas;
  const INI = inicios(tomas);
  const FIN_TOMAS = finTomas(tomas);
  const POP_FRAMES = FIN_TOMAS + CIERRE;
  const TRACKS = TOMAS.map((t, i) => i).filter((i) => TOMAS[i].track);
  const finTrack = (i: number) => {
    const sig = TRACKS.find((j) => j > i);
    return sig === undefined ? FIN_TOMAS : INI[sig];
  };
  return (
    <AbsoluteFill style={{background: NEGRO}}>
      <Sequence durationInFrames={INTRO}>
        <Intro vol={vol} />
      </Sequence>
      {TOMAS.map((t, i) => (
        <Sequence key={i} from={INI[i]} durationInFrames={t.dur}>
          <Clip t={t} />
        </Sequence>
      ))}
      {TOMAS.map((t, i) =>
        t.congela ? (
          <Sequence key={`c${i}`} from={INI[i]} durationInFrames={t.dur}>
            <Congelado t={t} />
          </Sequence>
        ) : null,
      )}
      <Sequence from={INTRO} durationInFrames={FIN_TOMAS - INTRO}>
        <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(8,7,15,0.55) 0%, rgba(8,7,15,0) 18%, rgba(8,7,15,0) 70%, rgba(8,7,15,0.55) 100%)'}} />
        <Destellos n={8} a={0.8} />
        <Marco />
        <Etiqueta />
      </Sequence>
      {TRACKS.map((i, n) => (
        <Sequence key={`t${i}`} from={INI[i]} durationInFrames={finTrack(i) - INI[i]}>
          <AhoraSuena n={n + primer} titulo={TOMAS[i].track ?? ''} dur={finTrack(i) - INI[i]} />
        </Sequence>
      ))}
      <Sequence from={FIN_TOMAS}>
        <Cierre />
      </Sequence>
      {/* destello al cortar a cada toma y al cierre */}
      <AbsoluteFill style={{background: '#fff', pointerEvents: 'none', opacity: [...INI, FIN_TOMAS].reduce((a, t) => a + interpolate(f, [t, t + 1, t + 5], [0, 0.35, 0], clamp), 0)}} />
      <AbsoluteFill style={{background: '#000', opacity: interpolate(f, [POP_FRAMES - 12, POP_FRAMES], [0, 1], clamp)}} />
      {/* efectos */}
      <Sfx at={0} name="whoosh_largo" volume={0.45} />
      <Sfx at={10} name="ref_swoosh" volume={0.35} />
      <Sfx at={16} name="ref_swoosh_x2" volume={0.3} />
      <Sfx at={26} name="ref_flash_flicker" volume={0.3} />
      <Sfx at={92} name="pf_play" volume={0.55} />
      {INI.map((t, i) => (
        <Sfx key={`g${i}`} at={t} name={i === 0 ? 'pf_scratch' : 'pf_glitch'} volume={i === 0 ? 0.5 : 0.32} />
      ))}
      {TRACKS.map((i) => (
        <Sfx key={`d${i}`} at={INI[i] + 8} name="ref_digital" volume={0.22} />
      ))}
      {TOMAS.map((t, i) =>
        t.congela ? (
          <React.Fragment key={`cs${i}`}>
            <Sfx at={INI[i] + t.dur - CONG} name="ref_shutter" volume={0.5} />
            <Sfx at={INI[i] + t.dur - CONG + 6} name="cx_slam" volume={0.45} />
          </React.Fragment>
        ) : null,
      )}
      <Sfx at={FIN_TOMAS} name="pf_scratch" volume={0.45} />
      <Sfx at={FIN_TOMAS + 30} name="ref_click_x2" volume={0.4} />
    </AbsoluteFill>
  );
};

export const WinterPopFest: React.FC = () => <PopStory tomas={TOMAS_VOL1} primer={1} />;
export const WinterPopFest2: React.FC = () => <PopStory tomas={TOMAS_VOL2} primer={9} vol="VOL. 2" />;
