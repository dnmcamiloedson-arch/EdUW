import React from 'react';
import {AbsoluteFill, Audio, Freeze, Img, interpolate, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Sfx} from './shots';
import {ease, F, tw} from './theme';

// ---------------------------------------------------------------------------
// Anuncio Meta · Beca Medicina (Universidad Westhill), 9:16. Réplica del diseño de la referencia
// (anuncio tipo "Educación Continua"): barridos de bloques, degradado azul sobre la imagen, textos que entran
// con barrido horizontal desenfocado, panel blanco con curvas grises suaves y botón CTA tipo pastilla.
// Colores de la marca Westhill (azul del logo #1B5B8F). La voz es la del Director (audio de sus clips).
// Clips en public/medicina (no se suben a git).
// ---------------------------------------------------------------------------
const W = 1080;
const H = 1920;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const AZUL = '#1B5B8F';
const AZUL_CLARO = '#2F86D6';
const AZUL_OSC = '#173E7A';
const GRAD = `linear-gradient(180deg, ${AZUL_CLARO} 0%, ${AZUL} 45%, ${AZUL_OSC} 100%)`;
const GRIS = '#5E6672';

// duraciones (frames a 30 fps)
const A_DUR = 118; // Director: "Tenemos una beca especial..."
const MID_DUR = 280; // Director: "Como médico..." (panel blanco) / "Y me encantaría..." (acercamiento)
const D_DUR = 140; // Director: "Escríbenos y haz válida tu beca" + CTA
const A0 = 0;
const M0 = A_DUR;
const D0 = A_DUR + MID_DUR;
export const MEDICINA_FRAMES = D0 + D_DUR;

/** texto que entra con barrido horizontal desenfocado (como la referencia) */
const Linea: React.FC<{at: number; children: React.ReactNode; style?: React.CSSProperties; desde?: number}> = ({at, children, style, desde = -60}) => {
  const f = useCurrentFrame();
  const p = tw(f, [at, at + 12], [0, 1], ease.out);
  return (
    <div style={{opacity: Math.min(1, p * 1.6), transform: `translateX(${(1 - p) * desde}px) scaleX(${1 + 0.18 * (1 - p)})`, filter: `blur(${(1 - p) * 10}px)`, transformOrigin: '0% 50%', ...style}}>
      {children}
    </div>
  );
};

/** barrido suave: una capa azul con bordes difuminados sube de abajo hacia arriba y tapa el corte a la mitad */
const Barrido: React.FC<{at: number; dur?: number}> = ({at, dur = 22}) => {
  const f = useCurrentFrame() - at;
  if (f < 0 || f > dur) return null;
  const p = interpolate(f, [0, dur], [0, 1], clamp);
  const e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; // easeInOutCubic
  const PL = 340; // pluma (borde difuminado)
  const S = H + 2 * PL + 160;
  const top = H - e * (H + S);
  const vel = Math.sin(Math.PI * p); // más rápido a la mitad → más desenfoque
  return (
    <AbsoluteFill style={{pointerEvents: 'none', overflow: 'hidden'}}>
      <div
        style={{
          position: 'absolute',
          left: -40,
          right: -40,
          top,
          height: S,
          background: `linear-gradient(180deg, ${AZUL_CLARO}00 0px, ${AZUL_CLARO}E0 ${PL * 0.55}px, ${AZUL_CLARO} ${PL}px, ${AZUL} ${S / 2}px, ${AZUL_OSC} ${S - PL}px, ${AZUL_OSC}E0 ${S - PL * 0.55}px, ${AZUL_OSC}00 ${S}px)`,
          filter: `blur(${6 + 18 * vel}px)`,
        }}
      />
      {/* brillo fino en el borde de entrada */}
      <div style={{position: 'absolute', left: 0, right: 0, top: top + PL * 0.35, height: 140, background: 'linear-gradient(180deg, rgba(255,255,255,0), rgba(255,255,255,0.22), rgba(255,255,255,0))', filter: 'blur(20px)', opacity: vel}} />
    </AbsoluteFill>
  );
};

const Logo: React.FC<{at: number; top?: number; ancho?: number}> = ({at, top = 120, ancho = 420}) => {
  const f = useCurrentFrame();
  const p = tw(f, [at, at + 12], [0, 1], ease.out);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top, textAlign: 'center', opacity: p, transform: `translateY(${(1 - p) * -16}px)`}}>
      <Img src={staticFile('logos/logo_westhill_blanco_total.png')} style={{width: ancho}} />
    </div>
  );
};

/** clip del Director con leve acercamiento */
const Director: React.FC<{src: string; desde: number; dur: number; congelaDespues?: number; vol?: number}> = ({src, desde, dur, congelaDespues, vol = 1}) => {
  const f = useCurrentFrame();
  const z = 1.0 + 0.05 * (f / dur);
  const vid = <OffthreadVideo src={staticFile(`medicina/${src}`)} startFrom={Math.round(desde * 30)} volume={vol} style={{width: W, height: H, objectFit: 'cover', transform: `scale(${z})`}} />;
  if (congelaDespues !== undefined && f > congelaDespues) return <Freeze frame={congelaDespues}>{vid}</Freeze>;
  return vid;
};

// ----------------------------------------------------------------- A · apertura con la beca
const Badge: React.FC<{at: number; pct: string; txt: string}> = ({at, pct, txt}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const r = spring({frame: f - at, fps, config: {damping: 9, stiffness: 150, mass: 0.9}}); // rebote
  const a = tw(f, [at, at + 6], [0, 1], ease.out);
  return (
    <div style={{width: 430, padding: '26px 30px 28px', borderRadius: 28, background: '#FFFFFF', textAlign: 'center', boxShadow: '0 18px 40px rgba(8,30,70,0.35)', opacity: a, transform: `translateY(${(1 - r) * 320}px)`}}>
      <div style={{fontFamily: F.wrap, fontWeight: 900, fontSize: 128, lineHeight: 1, color: AZUL, letterSpacing: -2}}>{pct}</div>
      <div style={{fontFamily: F.sans, fontWeight: 700, fontSize: 36, color: GRIS, marginTop: 8}}>{txt}</div>
    </div>
  );
};

const Apertura: React.FC = () => (
  <AbsoluteFill>
    <Director src="director_inicio.mp4" desde={0.75} dur={A_DUR} />
    <AbsoluteFill style={{background: `linear-gradient(180deg, ${AZUL_CLARO}F2 0%, ${AZUL}D9 22%, ${AZUL}00 42%, ${AZUL}00 58%, ${AZUL_OSC}CC 78%, ${AZUL_OSC}F2 100%)`}} />
    <Logo at={6} />
    <div style={{position: 'absolute', left: 80, right: 80, top: 300, textAlign: 'center', fontFamily: F.wrap, fontWeight: 800, fontSize: 84, lineHeight: 1.08, color: '#fff', letterSpacing: -1}}>
      <Linea at={10}>Beca especial</Linea>
      <Linea at={15}>para estudiar Medicina</Linea>
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 1390, display: 'flex', justifyContent: 'center', gap: 40}}>
      <Badge at={44} pct="25%" txt="en inscripción" />
      <Badge at={66} pct="20%" txt="en colegiatura" />
    </div>
  </AbsoluteFill>
);

// ----------------------------------------------------------------- D · cierre con CTA
const Boton: React.FC<{at: number}> = ({at}) => {
  const f = useCurrentFrame();
  const p = tw(f, [at, at + 12], [0, 1], ease.out);
  const late = f > at + 14 ? 1 + 0.03 * Math.sin((f - at) / 5) : 1;
  return (
    <div style={{display: 'inline-flex', alignItems: 'center', gap: 18, padding: '26px 46px', borderRadius: 80, background: '#FFFFFF', color: AZUL, textShadow: 'none', fontFamily: F.wrap, fontWeight: 800, fontSize: 46, boxShadow: '0 16px 36px rgba(5,20,55,0.45)', opacity: p, transform: `scale(${(0.85 + 0.15 * p) * late})`, filter: `blur(${(1 - p) * 6}px)`}}>
      {/* globo de chat */}
      <svg width="50" height="50" viewBox="0 0 24 24">
        <path d="M12 2.5C6.8 2.5 2.6 6.3 2.6 11c0 2.1.8 4 2.2 5.5L4 21.5l5.1-1.7c.9.3 1.9.4 2.9.4 5.2 0 9.4-3.8 9.4-8.6S17.2 2.5 12 2.5z" fill={AZUL} />
        <circle cx="8" cy="11.2" r="1.3" fill="#fff" />
        <circle cx="12" cy="11.2" r="1.3" fill="#fff" />
        <circle cx="16" cy="11.2" r="1.3" fill="#fff" />
      </svg>
      Escríbenos por WhatsApp
      <span style={{fontSize: 44}}>↓</span>
    </div>
  );
};

const Cierre: React.FC = () => {
  const f = useCurrentFrame();
  const cubre = tw(f, [62, 76], [0, 1], ease.inOut); // al terminar de hablar, el degradado cubre todo
  return (
    <AbsoluteFill>
      <Director src="director_final.mp4" desde={1.0} dur={D_DUR} congelaDespues={98} vol={0.72} />
      <AbsoluteFill style={{background: `linear-gradient(180deg, ${AZUL_CLARO}F2 0%, ${AZUL}D0 14%, ${AZUL}8C 24%, ${AZUL}33 32%, ${AZUL}00 38%, ${AZUL}00 60%, ${AZUL}8C 70%, ${AZUL}DD 80%, ${AZUL_OSC}FA 100%)`}} />
      <AbsoluteFill style={{background: GRAD, opacity: 0.88 * cubre}} />
      <Logo at={4} />
      <div style={{position: 'absolute', left: 60, right: 60, top: 1390 - 770 * cubre, textAlign: 'center', color: '#fff', textShadow: `0 4px 24px rgba(10,30,70,${0.55 * (1 - cubre)})`}}>
        <Linea at={10} style={{fontFamily: F.sans, fontWeight: 500, fontSize: 50}}>
          Estudia la Licenciatura en
        </Linea>
        <Linea at={15} style={{fontFamily: F.wrap, fontWeight: 900, fontSize: 132, lineHeight: 1.05, letterSpacing: -2}}>
          Medicina
        </Linea>
        <Linea at={22} style={{fontFamily: F.sans, fontWeight: 500, fontSize: 44, marginTop: 14}}>
          Ingreso <b style={{fontWeight: 800}}>febrero 2027</b>
        </Linea>
        <div style={{marginTop: 56}}>
          <Boton at={34} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ----------------------------------------------------------------- M · medio: panel blanco + acercamiento
// clip director_medio.mp4 (desde 0.6 s): habla 0.82–6.22 s ("Como médico...") y 6.94–9.58 s ("Y me encantaría...").
// El Director está encuadrado a la derecha (x ≈ 540–980), así que el panel blanco vive a la izquierda.
const M_DESDE = 0.6;
const M_CAMBIO = 170; // pausa entre las dos frases → el panel sale y la cámara se acerca

const Panel: React.FC = () => {
  const f = useCurrentFrame();
  const abre = tw(f, [4, 22], [0, 1], ease.out); // entra cubriendo todo y se retira a la izquierda
  const sale = tw(f, [M_CAMBIO, M_CAMBIO + 18], [0, 1], ease.inOut);
  const dx = 640 * (1 - abre) - 620 * sale;
  const borde = `M0,0 L${500 + dx},0 C${430 + dx},640 ${560 + dx},1240 ${470 + dx},1920 L0,1920 Z`;
  // curvas grises suaves dentro del panel (como la referencia)
  const g = f / 30;
  return (
    <AbsoluteFill>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0, filter: 'drop-shadow(18px 0 40px rgba(20,40,80,0.22))'}}>
        <defs>
          <clipPath id="panelMed">
            <path d={borde} />
          </clipPath>
          <linearGradient id="panelGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#FFFFFF" />
            <stop offset="1" stopColor="#EEF1F5" />
          </linearGradient>
        </defs>
        <path d={borde} fill="url(#panelGrad)" />
        <g clipPath="url(#panelMed)" fill="none">
          <ellipse cx={-120 + dx + 30 * Math.sin(g * 0.5)} cy={420} rx={620} ry={900} stroke="#E3E7ED" strokeWidth={70} opacity={0.55} />
          <ellipse cx={-260 + dx} cy={1500 + 40 * Math.sin(g * 0.4)} rx={700} ry={620} stroke="#E8ECF1" strokeWidth={110} opacity={0.6} />
          <ellipse cx={180 + dx + 20 * Math.cos(g * 0.6)} cy={2150} rx={520} ry={520} stroke="#E1E5EB" strokeWidth={60} opacity={0.45} />
        </g>
      </svg>
      <div style={{position: 'absolute', left: 56 + dx, width: 420, top: 560, opacity: 1 - sale}}>
        <div style={{fontFamily: F.wrap, fontWeight: 900, fontSize: 70, lineHeight: 1.04, color: AZUL, letterSpacing: -1.5}}>
          <Linea at={14}>Elige bien</Linea>
          <Linea at={19}>dónde das</Linea>
          <Linea at={24}>tus primeros</Linea>
          <Linea at={29}>pasos</Linea>
        </div>
        <Linea at={108} style={{fontFamily: F.sans, fontWeight: 500, fontSize: 50, lineHeight: 1.15, color: GRIS, marginTop: 16}}>
          en la Medicina.
        </Linea>
        <div style={{marginTop: 46, width: 120 * tw(f, [36, 56], [0, 1], ease.out), height: 10, borderRadius: 6, background: AZUL_CLARO}} />
      </div>
    </AbsoluteFill>
  );
};

const Medio: React.FC = () => {
  const f = useCurrentFrame();
  const acerca = tw(f, [M_CAMBIO, M_CAMBIO + 24], [0, 1], ease.inOut);
  const z = 1.02 + 0.03 * (f / MID_DUR) + 0.3 * acerca; // acercamiento al Director en la segunda frase
  const tx = -118 * acerca; // acerca al Director hacia el centro sin descubrir el borde derecho
  const fin = tw(f, [M_CAMBIO + 6, M_CAMBIO + 30], [0, 1], ease.out);
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `translateX(${tx}px) scale(${z})`, transformOrigin: '730px 1000px'}}>
        <OffthreadVideo src={staticFile('medicina/director_medio.mp4')} startFrom={Math.round(M_DESDE * 30)} style={{width: W, height: H, objectFit: 'cover'}} />
      </AbsoluteFill>
      {/* degradado azul abajo para la segunda frase */}
      <AbsoluteFill style={{background: `linear-gradient(180deg, ${AZUL}00 52%, ${AZUL}C0 72%, ${AZUL_OSC}F5 100%)`, opacity: 0.6 + 0.4 * fin}} />
      <Panel />
      <div style={{position: 'absolute', left: 60, right: 60, top: 1400, textAlign: 'center', color: '#fff'}}>
        <Linea at={M_CAMBIO + 22} style={{fontFamily: F.wrap, fontWeight: 900, fontSize: 84, lineHeight: 1.05, letterSpacing: -1.5}}>
          Tu lugar es aquí
        </Linea>
        <Linea at={M_CAMBIO + 40} style={{fontFamily: F.sans, fontWeight: 500, fontSize: 54, marginTop: 10}}>
          Medicina en Westhill.
        </Linea>
      </div>
    </AbsoluteFill>
  );
};

export const MedicinaBeca: React.FC = () => (
  <AbsoluteFill style={{background: AZUL_OSC}}>
    <Sequence from={A0} durationInFrames={A_DUR}>
      <Apertura />
    </Sequence>
    <Sequence from={M0} durationInFrames={MID_DUR}>
      <Medio />
    </Sequence>
    <Sequence from={D0} durationInFrames={D_DUR}>
      <Cierre />
    </Sequence>
    {/* barridos suaves en cada cambio */}
    <Barrido at={-11} />
    <Barrido at={M0 - 11} />
    <Barrido at={D0 - 11} />
    {/* canción (de la grabación de pantalla del usuario): cama baja bajo la voz, sube en la tarjeta final */}
    <Audio src={staticFile('medicina/cancion.m4a')} volume={(f) => {
      const t = f / 30;
      const bajo = 0.112; // ≈ -19 dB bajo la voz
      const alto = 0.56; // ≈ -5 dB en el cierre sin voz
      const sube = interpolate(t, [15.45, 15.95], [bajo, alto], clamp);
      const entra = interpolate(t, [0, 0.15], [0, 1], clamp);
      const sale = interpolate(t, [MEDICINA_FRAMES / 30 - 0.8, MEDICINA_FRAMES / 30], [1, 0], clamp);
      return sube * entra * sale;
    }} />
    <Sfx at={0} name="ref_swoosh_short" volume={0.25} />
    <Sfx at={M0 - 6} name="ref_swoosh_short" volume={0.25} />
    <Sfx at={D0 - 6} name="ref_swoosh_short" volume={0.25} />
    <Sfx at={D0 + 34} name="ref_tap" volume={0.3} />
  </AbsoluteFill>
);
