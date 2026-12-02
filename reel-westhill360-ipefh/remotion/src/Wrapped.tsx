import React from 'react';
import {AbsoluteFill, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {F, ease, tw} from './theme';

// ---------------------------------------------------------------------------
// "Westhill 2026 Wrapped" — VERSIÓN PRELIMINAR. Carrusel de 6 diapositivas animadas 4:5 (1080×1350), con el
// formato del wrapped de referencia del cliente (portada con letra luminosa y ondas, top carreras como "álbumes",
// top estados, eventos en círculos, logros y números en un anillo), en colores Westhill: fondo marino con ondas
// de neón azul y dorado. Sin música: en Instagram se le pone la canción al carrusel.
// Los datos marcados con la etiqueta "DATO DE EJEMPLO" son de relleno hasta que el cliente mande los reales.
// Composiciones: Wrapped-1 … Wrapped-6 (una por diapositiva) y WrappedPreview (todas seguidas).
// ---------------------------------------------------------------------------
const W = 1080;
const H = 1350;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const FONDO = '#050B18';
const ORO = '#F5C443';
const ORO2 = '#FF9F1C';
const AZUL = '#3D8BD4';
const AZUL2 = '#1F4FA8';
const v = (s: string) => staticFile(`proxies/${s}.mp4`);

// ---------------------------------------------------------------------------
// Fondo: cintas de neón onduladas arriba y abajo
// ---------------------------------------------------------------------------
const Ondas: React.FC<{arriba?: boolean; abajo?: boolean; intensidad?: number}> = ({arriba = true, abajo = true, intensidad = 1}) => {
  const f = useCurrentFrame();
  const banda = (y0: number, dir: 1 | -1, k: number) => {
    const pts: string[] = [];
    const amp = 60 + k * 18;
    for (let i = 0; i <= 48; i++) {
      const x = (i / 48) * (W + 200) - 100;
      const y = y0 + dir * k * 34 + amp * Math.sin(x / (260 + k * 40) + f / (38 + k * 9) + k * 0.9) + 30 * Math.sin(x / 140 - f / 50);
      pts.push(`${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    const borde = dir === -1 ? -200 : H + 200;
    return `${pts.join(' ')} L${W + 100} ${borde} L-100 ${borde} Z`;
  };
  const colores = [ORO2, ORO, '#9B6BFF', AZUL, AZUL2];
  return (
    <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: intensidad}}>
      <defs>
        {colores.map((c, i) => (
          <linearGradient key={i} id={`g${i}`} x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor={c} stopOpacity={0.15} />
            <stop offset="0.5" stopColor={c} stopOpacity={0.95} />
            <stop offset="1" stopColor={c} stopOpacity={0.2} />
          </linearGradient>
        ))}
        <filter id="brillo" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="14" />
        </filter>
      </defs>
      {arriba &&
        colores.map((_, k) => (
          <g key={`a${k}`}>
            <path d={banda(150 - k * 10, -1, k)} fill="none" stroke={`url(#g${k})`} strokeWidth={16 - k * 2} filter="url(#brillo)" />
            <path d={banda(150 - k * 10, -1, k)} fill="none" stroke={`url(#g${k})`} strokeWidth={3} />
          </g>
        ))}
      {abajo &&
        colores.map((_, k) => (
          <g key={`b${k}`}>
            <path d={banda(H - 170 + k * 10, 1, k)} fill="none" stroke={`url(#g${k})`} strokeWidth={16 - k * 2} filter="url(#brillo)" />
            <path d={banda(H - 170 + k * 10, 1, k)} fill="none" stroke={`url(#g${k})`} strokeWidth={3} />
          </g>
        ))}
    </svg>
  );
};

const Base: React.FC<{children: React.ReactNode; ondas?: {arriba?: boolean; abajo?: boolean}}> = ({children, ondas}) => (
  <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 50%, #0C1A36 0%, ${FONDO} 70%)`, overflow: 'hidden'}}>
    <Ondas {...ondas} />
    {children}
  </AbsoluteFill>
);

const brilloTexto = `0 0 18px rgba(245,196,67,0.55), 0 0 42px rgba(255,159,28,0.35)`;
const Titulo: React.FC<{texto: string; size?: number; at?: number; style?: React.CSSProperties}> = ({texto, size = 92, at = 0, style}) => {
  const f = useCurrentFrame();
  const p = tw(f, [at, at + 16], [0, 1], ease.out);
  return (
    <div style={{fontFamily: F.clasica, fontWeight: 700, fontSize: size, lineHeight: 1.05, color: ORO, textShadow: brilloTexto, opacity: p, transform: `translateY(${(1 - p) * 24}px)`, filter: p < 0.98 ? `blur(${(1 - p) * 8}px)` : undefined, ...style}}>
      {texto}
    </div>
  );
};
const Sub: React.FC<{texto: string; at?: number; style?: React.CSSProperties}> = ({texto, at = 6, style}) => {
  const f = useCurrentFrame();
  const p = tw(f, [at, at + 16], [0, 1], ease.out);
  return <div style={{fontFamily: F.sans, fontWeight: 500, fontSize: 36, lineHeight: 1.3, letterSpacing: 2, color: 'rgba(255,255,255,0.75)', opacity: p, ...style}}>{texto}</div>;
};
/** Etiqueta de preliminar: estos datos son de relleno */
const Ejemplo: React.FC = () => (
  <div style={{position: 'absolute', left: 40, top: 40, padding: '8px 18px', borderRadius: 30, background: 'rgba(255,80,80,0.9)', fontFamily: F.sans, fontWeight: 800, fontSize: 22, letterSpacing: 2, color: '#fff'}}>DATO DE EJEMPLO</div>
);

/** Video dentro de un círculo con aro dorado */
const Circulo: React.FC<{src: string; desde: number; d: number; x: number; y: number; p: number; rate?: number}> = ({src, desde, d, x, y, p, rate = 1}) => (
  <div style={{position: 'absolute', left: x - d / 2, top: y - d / 2, width: d, height: d, borderRadius: '50%', overflow: 'hidden', border: `6px solid ${ORO}`, boxShadow: `0 0 40px rgba(245,196,67,0.45)`, clipPath: `circle(${p * 60}% at 50% 50%)`, transform: `scale(${0.85 + 0.15 * p})`}}>
    <OffthreadVideo src={v(src)} startFrom={Math.round(desde * 30)} playbackRate={rate} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
  </div>
);

// ---------------------------------------------------------------------------
// 1. Portada
// ---------------------------------------------------------------------------
const S1 = 180;
const Portada: React.FC = () => {
  const f = useCurrentFrame();
  const w = tw(f, [6, 30], [0, 1], ease.out);
  const t = tw(f, [30, 48], [0, 1], ease.out);
  const pulso = 0.85 + 0.15 * Math.sin(f / 9);
  return (
    <Base ondas={{arriba: false, abajo: false}}>
      {/* ondas concéntricas que salen de la letra */}
      {Array.from({length: 7}).map((_, i) => {
        const k = ((f / 60 + i / 7) % 1);
        const r = 180 + k * 620;
        return <div key={i} style={{position: 'absolute', left: W / 2 - r, top: 560 - r, width: 2 * r, height: 2 * r, borderRadius: '50%', border: `${10 * (1 - k) + 2}px solid`, borderColor: k < 0.5 ? ORO2 : AZUL, opacity: (1 - k) * 0.6 * w, filter: 'blur(3px)', clipPath: 'inset(0 0 52% 0)'}} />;
      })}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 42%, rgba(255,159,28,0.25) 0%, rgba(5,11,24,0) 45%)', opacity: w * pulso}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 300, textAlign: 'center', transform: `scale(${0.7 + 0.3 * w})`, opacity: w}}>
        <span style={{fontFamily: F.display, fontSize: 560, lineHeight: 1, backgroundImage: `linear-gradient(180deg, #FFE7A3 0%, ${ORO} 35%, ${ORO2} 65%, ${AZUL} 100%)`, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', filter: `drop-shadow(0 0 ${30 * pulso}px rgba(255,159,28,0.8)) drop-shadow(0 0 80px rgba(61,139,212,0.5))`}}>W</span>
      </div>
      <div style={{position: 'absolute', left: 60, right: 60, top: 1010, opacity: t, transform: `translateY(${(1 - t) * 30}px)`}}>
        <div style={{display: 'flex', alignItems: 'baseline', gap: 16}}>
          <span style={{fontFamily: F.sans, fontWeight: 900, fontSize: 64, color: '#fff', letterSpacing: 1}}>WESTHILL</span>
          <span style={{fontFamily: F.clasica, fontWeight: 700, fontSize: 52, color: ORO, textShadow: brilloTexto}}>2026 WRAPPED</span>
        </div>
        <div style={{marginTop: 8, fontFamily: F.sans, fontWeight: 600, fontSize: 40, color: 'rgba(255,255,255,0.85)'}}>¡Así vivimos nuestro año!</div>
        <div style={{marginTop: 30, fontFamily: F.sans, fontWeight: 800, fontSize: 54, color: ORO, transform: `translateX(${Math.sin(f / 8) * 14}px)`}}>⟶</div>
      </div>
      <Img src={staticFile('logos/logo_westhill_blanco_total.png')} style={{position: 'absolute', right: 60, top: 60, width: 220, opacity: t * 0.9}} />
    </Base>
  );
};

// ---------------------------------------------------------------------------
// 2. Top carreras (cuenta regresiva de "álbumes")
// ---------------------------------------------------------------------------
type Carrera = {n: number; nombre: string; area: string; src: string; desde: number};
const CARRERAS: Carrera[] = [
  {n: 5, nombre: 'ENFERMERÍA', area: 'Ciencias de la Salud', src: 'comaem/b16', desde: 0.3},
  {n: 4, nombre: 'RELACIONES INTERNACIONALES', area: 'Ciencias Sociales', src: 'gastro/IMG_4801', desde: 3.3},
  {n: 3, nombre: 'PSICOLOGÍA', area: 'Ciencias de la Salud', src: 'grad2/regina_psicologia', desde: 2.0},
  {n: 2, nombre: 'DERECHO', area: 'Ciencias Jurídicas', src: 'preguntas/a4', desde: 3.0},
  {n: 1, nombre: 'MÉDICO CIRUJANO', area: 'Facultad de Medicina', src: 'expw/IMG_4952', desde: 0.3},
];
const INTRO2 = 50;
const CARTA = 46;
const S2 = INTRO2 + CARRERAS.length * CARTA + 24;
const Album: React.FC<{c: Carrera; dur: number}> = ({c, dur}) => {
  const f = useCurrentFrame();
  const e = tw(f, [0, 12], [0, 1], ease.out);
  const s = c.n === 1 ? 0 : tw(f, [dur - 8, dur], [0, 1], ease.in);
  const largo = c.nombre.length > 16;
  return (
    <AbsoluteFill style={{opacity: 1 - s}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 170, textAlign: 'center', fontFamily: F.clasica, fontWeight: 700, fontSize: 76, color: ORO, textShadow: brilloTexto, opacity: e}}>#{c.n}</div>
      <div style={{position: 'absolute', left: 190, top: 290, width: 700, height: 820, transform: `translateY(${(1 - e) * 120}px) scale(${0.9 + 0.1 * e})`, opacity: e}}>
        {/* cuerpo del "álbum" */}
        <div style={{position: 'absolute', left: 0, top: 0, width: 580, height: 820, background: 'linear-gradient(180deg, #0A1428 0%, #050B18 100%)', borderRadius: '220px 0 0 0', boxShadow: `0 0 50px rgba(245,196,67,${c.n === 1 ? 0.5 : 0.25})`, border: '2px solid rgba(245,196,67,0.35)'}} />
        <div style={{position: 'absolute', left: 580, top: 0, width: 120, height: 820, background: `linear-gradient(180deg, ${ORO} 0%, ${ORO2} 100%)`}}>
          <div style={{margin: '20px auto 0', width: 76, height: 76, borderRadius: 38, background: '#0A1428', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.sans, fontWeight: 900, fontSize: 32, color: ORO}}>UW</div>
          <div style={{position: 'absolute', left: 60, top: 130, transform: 'rotate(90deg)', transformOrigin: '0 0', whiteSpace: 'nowrap', fontFamily: F.sans, fontWeight: 900, fontSize: 52, color: '#0A1428', letterSpacing: 1}}>2026 WRAPPED</div>
          <div style={{position: 'absolute', left: 46, top: 585, transform: 'rotate(90deg)', transformOrigin: '0 0', whiteSpace: 'nowrap', fontFamily: F.sans, fontWeight: 800, fontSize: 18, color: '#0A1428', letterSpacing: 2}}>TOP {c.n} CARRERA</div>
        </div>
        <Circulo src={c.src} desde={c.desde} d={400} x={290} y={300} p={tw(f, [4, 18], [0, 1], ease.out)} />
        <div style={{position: 'absolute', left: 30, width: 520, top: 545, height: 250, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center'}}>
          <div style={{fontFamily: F.clasica, fontWeight: 700, fontSize: largo ? 46 : 56, lineHeight: 1.1, color: ORO, textShadow: brilloTexto}}>{c.nombre}</div>
          <div style={{marginTop: 14, fontFamily: F.sans, fontWeight: 600, fontSize: 24, letterSpacing: 3, color: 'rgba(255,255,255,0.6)', textTransform: 'uppercase'}}>{c.area}</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
const TopCarreras: React.FC = () => {
  const f = useCurrentFrame();
  const intro = 1 - tw(f, [INTRO2 - 10, INTRO2], [0, 1]);
  return (
    <Base>
      <div style={{position: 'absolute', left: 0, right: 0, top: 560, textAlign: 'center', opacity: intro}}>
        <Titulo texto="TOP CARRERAS" />
        <Sub texto="MÁS POPULARES" at={8} style={{marginTop: 10}} />
      </div>
      {CARRERAS.map((c, i) => (
        <Sequence key={c.n} from={INTRO2 + i * CARTA} durationInFrames={i === CARRERAS.length - 1 ? CARTA + 24 : CARTA}>
          <Album c={c} dur={CARTA} />
        </Sequence>
      ))}
      <Ejemplo />
    </Base>
  );
};

// ---------------------------------------------------------------------------
// 3. Top estados
// ---------------------------------------------------------------------------
const ESTADOS = ['CIUDAD DE MÉXICO', 'ESTADO DE MÉXICO', 'HIDALGO', 'MORELOS', 'PUEBLA'];
const S3 = 210;
const TopEstados: React.FC = () => {
  const f = useCurrentFrame();
  const esfera = tw(f, [10, 50], [0, 1], ease.out);
  return (
    <Base ondas={{arriba: true, abajo: false}}>
      {/* esfera luminosa */}
      <div style={{position: 'absolute', left: 520 + (1 - esfera) * 300, top: 640, width: 900, height: 900, borderRadius: '50%', background: `radial-gradient(circle at 35% 30%, #142A55 0%, #0A1630 55%, #050B18 70%)`, boxShadow: `inset 30px 30px 80px rgba(245,196,67,0.55), 0 0 90px rgba(255,159,28,0.45), 0 0 160px rgba(61,139,212,0.35)`, transform: `rotate(${f * 0.2}deg)`}} />
      <div style={{position: 'absolute', left: 90, right: 90, top: 210, textAlign: 'center'}}>
        <Titulo texto="TOP ESTADOS" size={96} />
        <Sub texto="De dónde llegaron más nuevos caracales este año" at={8} style={{marginTop: 18, letterSpacing: 0, fontSize: 40, color: ORO2}} />
      </div>
      <div style={{position: 'absolute', left: 120, top: 560}}>
        {ESTADOS.map((e, i) => {
          const p = tw(f, [40 + i * 14, 56 + i * 14], [0, 1], ease.out);
          return (
            <div key={e} style={{display: 'flex', alignItems: 'baseline', gap: 26, marginBottom: 26, opacity: p, transform: `translateX(${(1 - p) * -60}px)`}}>
              <span style={{fontFamily: F.sans, fontWeight: 500, fontSize: 40, color: 'rgba(255,255,255,0.6)', width: 30}}>{i + 1}</span>
              <span style={{fontFamily: F.clasica, fontWeight: 700, fontSize: 54, color: ORO, textShadow: brilloTexto}}>{e}</span>
            </div>
          );
        })}
      </div>
      <Ejemplo />
    </Base>
  );
};

// ---------------------------------------------------------------------------
// 4. Eventos más grandes (fotos en círculos)
// ---------------------------------------------------------------------------
type Evento = {nombre: string; src: string; desde: number; rate?: number};
const PARES: [Evento, Evento][] = [
  [
    {nombre: 'DISTINCIÓN COMAEM', src: 'placa/11218', desde: 0.5},
    {nombre: 'GRADUACIÓN 2026', src: 'grad2/birretes_1118_1', desde: 0.3, rate: 0.6},
  ],
  [
    {nombre: 'CONGRESO DE DERECHO', src: 'preguntas/a1', desde: 1.0},
    {nombre: 'EXPERIENCIA WESTHILL', src: 'expw/IMG_4925', desde: 0.3},
  ],
];
const INTRO4 = 50;
const PAR = 80;
const S4 = INTRO4 + PARES.length * PAR + 10;
const ParEventos: React.FC<{par: [Evento, Evento]}> = ({par}) => {
  const f = useCurrentFrame();
  const a = tw(f, [0, 16], [0, 1], ease.out);
  const b = tw(f, [10, 26], [0, 1], ease.out);
  const s = tw(f, [PAR - 8, PAR], [0, 1], ease.in);
  const etiqueta = (t: string, p: number, st: React.CSSProperties) => (
    <div style={{position: 'absolute', fontFamily: F.clasica, fontWeight: 700, fontSize: 60, lineHeight: 1.05, color: '#fff', textShadow: '0 0 20px rgba(0,0,0,0.8), 0 0 30px rgba(245,196,67,0.4)', opacity: p, ...st}}>{t}</div>
  );
  return (
    <AbsoluteFill style={{opacity: 1 - s}}>
      <Circulo src={par[0].src} desde={par[0].desde} rate={par[0].rate} d={560} x={330} y={420} p={a} />
      {etiqueta(par[0].nombre, a, {left: 560, top: 360, width: 460, textAlign: 'left'})}
      <Circulo src={par[1].src} desde={par[1].desde} rate={par[1].rate} d={500} x={760} y={930} p={b} />
      {etiqueta(par[1].nombre, b, {left: 60, top: 880, width: 450, textAlign: 'right'})}
    </AbsoluteFill>
  );
};
const Eventos: React.FC = () => {
  const f = useCurrentFrame();
  const intro = 1 - tw(f, [INTRO4 - 10, INTRO4], [0, 1]);
  return (
    <Base>
      <div style={{position: 'absolute', left: 0, right: 0, top: 560, textAlign: 'center', opacity: intro}}>
        <Titulo texto="EVENTOS" />
        <Sub texto="MÁS GRANDES" at={8} style={{marginTop: 10}} />
      </div>
      {PARES.map((p, i) => (
        <Sequence key={i} from={INTRO4 + i * PAR} durationInFrames={PAR}>
          <ParEventos par={p} />
        </Sequence>
      ))}
    </Base>
  );
};

// ---------------------------------------------------------------------------
// 5. Logros del año (uno por uno)
// ---------------------------------------------------------------------------
const LOGROS: [string, string][] = [
  ['DISTINCIÓN DE EXCELENCIA', 'COMAEM: la primera universidad privada en recibirla'],
  ['WESTHILL EN LAS NOTICIAS', 'Excélsior · La Crónica · MVS · Reforma'],
  ['GENERACIÓN 2026', '¡Felicidades, graduados!'],
];
const INTRO5 = 45;
const LOGRO = 58;
const S5 = INTRO5 + LOGROS.length * LOGRO + 10;
const Logros: React.FC = () => {
  const f = useCurrentFrame();
  const intro = 1 - tw(f, [INTRO5 - 10, INTRO5], [0, 1]);
  return (
    <Base>
      <div style={{position: 'absolute', left: 0, right: 0, top: 590, textAlign: 'center', opacity: intro}}>
        <Titulo texto="LOGROS 2026" />
      </div>
      {LOGROS.map(([t, s], i) => (
        <Sequence key={t} from={INTRO5 + i * LOGRO} durationInFrames={LOGRO}>
          <Logro titulo={t} sub={s} />
        </Sequence>
      ))}
    </Base>
  );
};
const Logro: React.FC<{titulo: string; sub: string}> = ({titulo, sub}) => {
  const f = useCurrentFrame();
  const s = tw(f, [LOGRO - 8, LOGRO], [0, 1], ease.in);
  return (
    <div style={{position: 'absolute', left: 90, right: 90, top: 560, textAlign: 'center', opacity: 1 - s}}>
      <Sub texto="LOGRO" at={0} style={{letterSpacing: 8, fontSize: 30}} />
      <Titulo texto={titulo} size={74} at={4} style={{marginTop: 12, color: '#fff', textShadow: '0 0 24px rgba(245,196,67,0.45)'}} />
      <Sub texto={sub} at={14} style={{marginTop: 20, letterSpacing: 0, color: ORO, fontWeight: 700}} />
    </div>
  );
};

// ---------------------------------------------------------------------------
// 6. Números en el anillo luminoso
// ---------------------------------------------------------------------------
const NUMEROS: [number, string, string][] = [
  [1234, 'ALUMNOS', 'de nuevo ingreso 2026'],
  [18, 'AÑOS', 'edad promedio de ingreso'],
  [567, 'ASISTENTES', 'en las Experiencias Westhill'],
];
const NUM = 76;
const S6 = NUMEROS.length * NUM + 20;
const Anillo: React.FC = () => {
  const f = useCurrentFrame();
  const g = f * 1.4;
  return (
    <>
      <div style={{position: 'absolute', left: W / 2 - 390, top: 270, width: 780, height: 780, borderRadius: '50%', background: `conic-gradient(from ${g}deg, ${ORO2}, ${ORO}, #9B6BFF, ${AZUL}, ${AZUL2}, ${ORO2})`, filter: 'blur(34px)', opacity: 0.95}} />
      <div style={{position: 'absolute', left: W / 2 - 350, top: 310, width: 700, height: 700, borderRadius: '50%', background: `conic-gradient(from ${g}deg, ${ORO2}, ${ORO}, #9B6BFF, ${AZUL}, ${AZUL2}, ${ORO2})`}} />
      <div style={{position: 'absolute', left: W / 2 - 330, top: 330, width: 660, height: 660, borderRadius: '50%', background: 'radial-gradient(circle at 50% 50%, #02040A 0%, #02040A 78%, #0A1428 100%)', boxShadow: 'inset 0 0 50px rgba(255,159,28,0.45)'}} />
    </>
  );
};
const Numeros: React.FC = () => {
  const f = useCurrentFrame();
  const i = Math.min(NUMEROS.length - 1, Math.floor(f / NUM));
  const lf = f - i * NUM;
  const [n, unidad, texto] = NUMEROS[i];
  const c = interpolate(lf, [4, 34], [0, n], {...clamp, easing: ease.out});
  const p = tw(lf, [0, 14], [0, 1], ease.out);
  const s = i < NUMEROS.length - 1 ? tw(lf, [NUM - 8, NUM], [0, 1], ease.in) : 0;
  return (
    <Base ondas={{arriba: false, abajo: false}}>
      <Anillo />
      <div style={{position: 'absolute', left: 0, right: 0, top: 540, textAlign: 'center', opacity: p * (1 - s)}}>
        <div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 170, lineHeight: 1, color: '#fff', textShadow: '0 0 30px rgba(255,255,255,0.35)'}}>{Math.round(c).toLocaleString('en-US')}</div>
        <div style={{marginTop: 12, fontFamily: F.sans, fontWeight: 600, fontSize: 34, letterSpacing: 10, color: 'rgba(255,255,255,0.85)'}}>{unidad}</div>
      </div>
      <div style={{position: 'absolute', left: 120, right: 120, top: 1080, textAlign: 'center', fontFamily: F.sans, fontWeight: 600, fontSize: 36, lineHeight: 1.3, color: 'rgba(255,255,255,0.8)', opacity: tw(lf, [16, 30], [0, 1]) * (1 - s)}}>{texto}</div>
      <Ejemplo />
    </Base>
  );
};

// ---------------------------------------------------------------------------
export const DIAPOSITIVAS: {id: string; c: React.FC; dur: number}[] = [
  {id: 'Wrapped-1', c: Portada, dur: S1},
  {id: 'Wrapped-2', c: TopCarreras, dur: S2},
  {id: 'Wrapped-3', c: TopEstados, dur: S3},
  {id: 'Wrapped-4', c: Eventos, dur: S4},
  {id: 'Wrapped-5', c: Logros, dur: S5},
  {id: 'Wrapped-6', c: Numeros, dur: S6},
];
const DESLIZA = 12;
export const WRAPPED_PREVIEW_FRAMES = DIAPOSITIVAS.reduce((a, d) => a + d.dur, 0);
/** Todas seguidas, pasando como en el carrusel (deslizando a la izquierda) */
export const WrappedPreview: React.FC = () => {
  let t = 0;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {DIAPOSITIVAS.map((d, i) => {
        const from = t;
        t += d.dur;
        const C = d.c;
        return (
          <Sequence key={d.id} from={from} durationInFrames={d.dur + (i < DIAPOSITIVAS.length - 1 ? DESLIZA : 0)}>
            <Deslizar dur={d.dur} entra={i > 0} sale={i < DIAPOSITIVAS.length - 1}>
              <C />
            </Deslizar>
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
const Deslizar: React.FC<{dur: number; entra: boolean; sale: boolean; children: React.ReactNode}> = ({dur, entra, sale, children}) => {
  const f = useCurrentFrame();
  const e = entra ? tw(f, [0, DESLIZA], [0, 1], ease.inOut) : 1;
  const s = sale ? tw(f, [dur, dur + DESLIZA], [0, 1], ease.inOut) : 0;
  return <AbsoluteFill style={{transform: `translateX(${(1 - e) * W - s * W}px)`}}>{children}</AbsoluteFill>;
};
export const WRAPPED_W = W;
export const WRAPPED_H = H;
