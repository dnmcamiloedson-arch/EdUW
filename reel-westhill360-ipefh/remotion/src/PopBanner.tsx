import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {continueRender, delayRender, staticFile} from 'remotion';

// ---------------------------------------------------------------------------
// Banner "Winter POP Fest" para poner encima de historias (fondo transparente).
// Misma esencia que el cartel que hicieron los alumnos: tela azul rey, letras burbuja blancas con contorno
// azul cielo, bolas disco a cuadros, series de foquitos de colores y esferas navideñas rojas/plateadas.
// ---------------------------------------------------------------------------
const ARCHIVOS = {chewy: 'chewy', cherry: 'cherrybombone', gluten: 'gluten', dyna: 'dynapuff', grand: 'grandstander'};
const FUENTES = {chewy: 'BChewy', cherry: 'BCherry', gluten: 'BGluten', dyna: 'BDyna', grand: 'BGrand'};
let cargadas = false;
const cargar = () => {
  if (cargadas || typeof document === 'undefined') return;
  cargadas = true;
  const h = delayRender('fuentes banner');
  Promise.all(
    (Object.keys(ARCHIVOS) as (keyof typeof ARCHIVOS)[]).map((k) => {
      const face = new FontFace(FUENTES[k], `url(${staticFile(`fonts/${ARCHIVOS[k]}.woff2`)})`, {weight: '100 900'});
      (document.fonts as unknown as {add: (f: FontFace) => void}).add(face);
      return face.load();
    }),
  ).then(() => continueRender(h));
};
cargar();
export type FuenteBanner = keyof typeof FUENTES;
const PESO: Record<FuenteBanner, number> = {chewy: 400, cherry: 400, gluten: 800, dyna: 700, grand: 900};

export const BW = 1080;
export const BH = 690;
const AZUL = '#2140A6';
const AZUL_OSC = '#172F86';
const CIELO = '#93D2F5';
const CIELO_OSC = '#4E9BD8';
const FOCOS = ['#FF3B3B', '#FFB020', '#FFE14D', '#41D36B', '#3FA9FF', '#B66BFF', '#FF6FB5'];
const hh = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/** texto burbuja: relleno blanco + contorno azul cielo grueso + filo azul más oscuro + sombra */
const Burbuja: React.FC<{children: string; size: number; fuente: FuenteBanner; rot?: number; style?: React.CSSProperties}> = ({children, size, fuente, rot = 0, style}) => {
  const base: React.CSSProperties = {fontFamily: FUENTES[fuente], fontWeight: PESO[fuente], fontSize: size, lineHeight: 1, letterSpacing: size * 0.01, whiteSpace: 'nowrap', paintOrder: 'stroke fill'};
  const capa = (extra: React.CSSProperties) => <div style={{...base, position: 'absolute', inset: 0, ...extra}}>{children}</div>;
  return (
    <div style={{position: 'relative', display: 'inline-block', transform: `rotate(${rot}deg)`, ...style}}>
      <div style={{...base, visibility: 'hidden', padding: `0 ${size * 0.12}px`}}>{children}</div>
      <div style={{position: 'absolute', inset: 0, padding: `0 ${size * 0.12}px`}}>
        <div style={{position: 'relative', width: '100%', height: '100%'}}>
          {capa({color: CIELO_OSC, WebkitTextStroke: `${size * 0.3}px ${CIELO_OSC}`, transform: `translateY(${size * 0.05}px)`, filter: 'drop-shadow(0 6px 6px rgba(8,20,70,0.45))'})}
          {capa({color: CIELO, WebkitTextStroke: `${size * 0.3}px ${CIELO}`})}
          {capa({color: '#FFFFFF', WebkitTextStroke: `${size * 0.06}px #FFFFFF`})}
          {capa({color: 'transparent', background: 'linear-gradient(180deg, rgba(255,255,255,0) 55%, rgba(170,205,235,0.55) 100%)', WebkitBackgroundClip: 'text', backgroundClip: 'text'})}
        </div>
      </div>
    </div>
  );
};

/** bola disco de espejitos (como la del cartel, a cuadros grises) */
const BolaDisco: React.FC<{x: number; y: number; d: number; i: number; desde?: number}> = ({x, y, d, i, desde = 88}) => {
  const f = useCurrentFrame();
  const k = 0.5 + 0.5 * Math.sin(f / 7 + i * 2);
  const n = 9;
  const t = d / n;
  const giro = (f * 0.35) % t;
  const tonos = ['#F7F9FC', '#D7DCE4', '#AEB5C1', '#8A919E', '#E9EDF3', '#C2C8D2'];
  return (
    <div style={{position: 'absolute', left: x - d / 2, top: y - d / 2, width: d, height: d}}>
      <div style={{position: 'absolute', left: d / 2 - 1.5, top: desde - (y - d / 2), width: 3, height: y - d / 2 - desde, background: 'rgba(230,235,245,0.9)'}} />
      <div style={{position: 'absolute', inset: 0, borderRadius: '50%', border: `${d * 0.03}px solid #2B2E38`, overflow: 'hidden', background: '#3A3F4A', boxShadow: '0 8px 18px rgba(8,20,70,0.45)'}}>
        {Array.from({length: (n + 1) * n}).map((_, j) => {
          const c = j % (n + 1);
          const r = Math.floor(j / (n + 1));
          const col = tonos[Math.floor(hh(j * 7 + i * 31 + Math.floor((f * 0.35) / t) * (n + 1)) * tonos.length)];
          return <div key={j} style={{position: 'absolute', left: (c - 1) * t + giro + 1, top: r * t + 1, width: t - 2, height: t - 2, background: col}} />;
        })}
        <div style={{position: 'absolute', inset: 0, borderRadius: '50%', background: 'radial-gradient(circle at 34% 28%, rgba(255,255,255,0.85) 0%, rgba(255,255,255,0) 30%, rgba(20,24,40,0) 55%, rgba(20,24,40,0.55) 100%)'}} />
      </div>
      <div style={{position: 'absolute', left: d * 0.1, top: -d * 0.02, fontFamily: 'DejaVu Sans', fontSize: d * 0.42, color: '#fff', opacity: k, transform: `scale(${0.6 + 0.5 * k})`, textShadow: `0 0 12px ${CIELO}`}}>✦</div>
    </div>
  );
};

/** serie de foquitos colgando entre dos puntos (curva cuadrática) */
const Serie: React.FC<{a: [number, number]; b: [number, number]; caida: number; n: number; semilla: number; esferas?: boolean}> = ({a, b, caida, n, semilla, esferas}) => {
  const f = useCurrentFrame();
  const c: [number, number] = [(a[0] + b[0]) / 2, Math.max(a[1], b[1]) + caida];
  const p = (t: number): [number, number] => [(1 - t) ** 2 * a[0] + 2 * (1 - t) * t * c[0] + t ** 2 * b[0], (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * c[1] + t ** 2 * b[1]];
  return (
    <>
      <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={BW} height={BH}>
        <path d={`M ${a[0]} ${a[1]} Q ${c[0]} ${c[1]} ${b[0]} ${b[1]}`} fill="none" stroke={esferas ? 'rgba(235,240,250,0.9)' : '#2A3B2A'} strokeWidth={esferas ? 2 : 3} />
      </svg>
      {Array.from({length: n}).map((_, i) => {
        const t = (i + 0.5) / n;
        const [x, y] = p(t);
        if (esferas) {
          const s = 16 + (i % 3) * 3;
          const roja = hh(i + semilla) > 0.4;
          return <div key={i} style={{position: 'absolute', left: x - s / 2, top: y, width: s, height: s, borderRadius: '50%', background: roja ? 'radial-gradient(circle at 35% 30%, #FFB3B3 0%, #E0192B 40%, #7A0610 100%)' : 'radial-gradient(circle at 35% 30%, #FFFFFF 0%, #C8CED8 40%, #6C7380 100%)', boxShadow: '0 3px 5px rgba(8,20,70,0.4)'}} />;
        }
        const col = FOCOS[Math.floor(hh(i * 3 + semilla) * FOCOS.length)];
        const on = 0.55 + 0.45 * Math.max(0, Math.sin(f / 5 + i * 1.7 + semilla));
        const ang = Math.atan2(c[1] - a[1], c[0] - a[0]) * (1 - t) + Math.atan2(b[1] - c[1], b[0] - c[0]) * t;
        return (
          <div key={i} style={{position: 'absolute', left: x - 8, top: y - 2, width: 16, height: 30, transformOrigin: '8px 2px', transform: `rotate(${(ang * 180) / Math.PI * 0.3 + (hh(i + semilla) - 0.5) * 30}deg)`}}>
            <div style={{position: 'absolute', left: 4, top: 0, width: 8, height: 8, borderRadius: 2, background: '#3D4A3D'}} />
            <div style={{position: 'absolute', left: 0, top: 6, width: 16, height: 22, borderRadius: '50% 50% 50% 50% / 40% 40% 60% 60%', background: `radial-gradient(circle at 40% 35%, #FFFFFF 0%, ${col} 45%, ${col} 100%)`, opacity: 0.75 + 0.25 * on, boxShadow: `0 0 ${10 + 14 * on}px ${2 + 4 * on}px ${col}`}} />
          </div>
        );
      })}
    </>
  );
};

/** tela azul rey con pliegues suaves */
const Tela: React.FC = () => (
  <div style={{position: 'absolute', left: 30, top: 50, width: BW - 60, height: BH - 80, borderRadius: 44, overflow: 'hidden', background: `linear-gradient(180deg, ${AZUL} 0%, ${AZUL_OSC} 100%)`, boxShadow: '0 18px 40px rgba(5,12,45,0.55), inset 0 0 0 6px rgba(255,255,255,0.9), inset 0 0 0 14px ' + CIELO}}>
    <div style={{position: 'absolute', inset: 0, background: 'repeating-linear-gradient(90deg, rgba(255,255,255,0) 0px, rgba(255,255,255,0.06) 60px, rgba(0,0,0,0.08) 130px, rgba(255,255,255,0) 190px)'}} />
    <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 45%, rgba(110,160,255,0.35) 0%, rgba(0,0,0,0) 65%)'}} />
  </div>
);

export type BannerProps = {fuente: FuenteBanner; tela: boolean};

export const PopBanner: React.FC<BannerProps> = ({fuente, tela}) => {
  const f = useCurrentFrame();
  const flota = (k: number) => 4 * Math.sin(f / 14 + k);
  return (
    <AbsoluteFill style={{background: 'transparent'}}>
      {tela && <Tela />}
      {/* series de foquitos y esferas, como en el cartel */}
      <Serie a={[50, 470]} b={[1030, 470]} caida={150} n={30} semilla={3} esferas />
      <Serie a={[40, 72]} b={[560, 94]} caida={58} n={17} semilla={1} />
      <Serie a={[520, 88]} b={[1040, 70]} caida={54} n={17} semilla={7} />
      <BolaDisco x={150} y={412} d={124} i={0} />
      <BolaDisco x={BW - 150} y={412} d={124} i={1} />
      {/* textos */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 128, textAlign: 'center', transform: `translateY(${flota(0)}px)`}}>
        <Burbuja size={50} fuente={fuente} rot={-4}>This was the</Burbuja>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 192, textAlign: 'center', transform: `translateY(${flota(1)}px)`}}>
        <Burbuja size={122} fuente={fuente} rot={-2}>Winter POP Fest</Burbuja>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 354, textAlign: 'center', transform: `translateY(${flota(2)}px)`}}>
        <Burbuja size={112} fuente={fuente} rot={-1}>90s - 2000</Burbuja>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 532, textAlign: 'center'}}>
        <span style={{display: 'inline-block', padding: '8px 26px 9px', borderRadius: 40, background: '#FFFFFF', color: AZUL, fontFamily: FUENTES[fuente], fontWeight: PESO[fuente], fontSize: 32, letterSpacing: 3, boxShadow: `0 0 0 5px ${CIELO}, 0 8px 16px rgba(8,20,70,0.45)`}}>MIDDLE & HIGH SCHOOL</span>
      </div>
    </AbsoluteFill>
  );
};
