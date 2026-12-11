import React from 'react';
import {continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';

// ---------------------------------------------------------------------------
// Línea visual del cartel del Winter POP Fest (el que pintaron los alumnos): tela azul rey, letras burbuja
// blancas con contorno azul cielo, bolas disco de espejitos, series de foquitos de colores y esferas
// navideñas rojas/plateadas. Lo usan el banner, el reel y el carrusel "cartel".
// Todas las animaciones son periódicas en 240 frames (8 s) para que las láminas fijas hagan loop.
// ---------------------------------------------------------------------------
const ARCHIVOS = {chewy: 'chewy', cherry: 'cherrybombone', gluten: 'gluten', dyna: 'dynapuff', grand: 'grandstander'};
export const FUENTES = {chewy: 'BChewy', cherry: 'BCherry', gluten: 'BGluten', dyna: 'BDyna', grand: 'BGrand'};
export type FuenteBanner = keyof typeof FUENTES;
export const PESO: Record<FuenteBanner, number> = {chewy: 400, cherry: 400, gluten: 800, dyna: 700, grand: 900};
let cargadas = false;
const cargar = () => {
  if (cargadas || typeof document === 'undefined') return;
  cargadas = true;
  const h = delayRender('fuentes cartel');
  Promise.all(
    (Object.keys(ARCHIVOS) as FuenteBanner[]).map((k) => {
      const face = new FontFace(FUENTES[k], `url(${staticFile(`fonts/${ARCHIVOS[k]}.woff2`)})`, {weight: '100 900'});
      (document.fonts as unknown as {add: (f: FontFace) => void}).add(face);
      return face.load();
    }),
  ).then(() => continueRender(h));
};
cargar();

export const BUR = FUENTES.chewy; // tipografía burbuja principal
export const AZUL = '#2140A6';
export const AZUL_OSC = '#172F86';
export const CIELO = '#93D2F5';
export const CIELO_OSC = '#4E9BD8';
export const FOCOS = ['#FF3B3B', '#FFB020', '#FFE14D', '#41D36B', '#3FA9FF', '#B66BFF', '#FF6FB5'];
export const CICLO = 240;
export const ciclo = (f: number, n = 1) => (2 * Math.PI * n * f) / CICLO;
export const hh = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/** texto burbuja: relleno blanco + contorno azul cielo grueso + filo azul más oscuro + sombra */
export const Burbuja: React.FC<{children: string; size: number; fuente?: FuenteBanner; rot?: number; sombra?: number; style?: React.CSSProperties}> = ({children, size, fuente = 'chewy', rot = 0, sombra = 0.45, style}) => {
  const base: React.CSSProperties = {fontFamily: FUENTES[fuente], fontWeight: PESO[fuente], fontSize: size, lineHeight: 1, letterSpacing: size * 0.01, whiteSpace: 'nowrap', paintOrder: 'stroke fill'};
  const capa = (extra: React.CSSProperties) => <div style={{...base, position: 'absolute', inset: 0, ...extra}}>{children}</div>;
  return (
    <div style={{position: 'relative', display: 'inline-block', transform: `rotate(${rot}deg)`, ...style}}>
      <div style={{...base, visibility: 'hidden', padding: `${size * 0.1}px ${size * 0.14}px`}}>{children}</div>
      <div style={{position: 'absolute', inset: 0, padding: `${size * 0.1}px ${size * 0.14}px`}}>
        <div style={{position: 'relative', width: '100%', height: '100%'}}>
          {capa({color: CIELO_OSC, WebkitTextStroke: `${size * 0.3}px ${CIELO_OSC}`, transform: `translateY(${size * 0.05}px)`, filter: `drop-shadow(0 ${size * 0.05}px ${size * 0.06}px rgba(8,20,70,${sombra}))`})}
          {capa({color: CIELO, WebkitTextStroke: `${size * 0.3}px ${CIELO}`})}
          {capa({color: '#FFFFFF', WebkitTextStroke: `${size * 0.06}px #FFFFFF`})}
          {capa({color: 'transparent', background: 'linear-gradient(180deg, rgba(255,255,255,0) 55%, rgba(170,205,235,0.55) 100%)', WebkitBackgroundClip: 'text', backgroundClip: 'text'})}
        </div>
      </div>
    </div>
  );
};

/** pastilla blanca con texto azul y contorno azul cielo */
export const Pastilla: React.FC<{children: React.ReactNode; size?: number; style?: React.CSSProperties}> = ({children, size = 32, style}) => (
  <span style={{display: 'inline-block', padding: `${size * 0.25}px ${size * 0.8}px ${size * 0.28}px`, borderRadius: size * 1.4, background: '#FFFFFF', color: AZUL, fontFamily: BUR, fontSize: size, letterSpacing: size * 0.09, lineHeight: 1, whiteSpace: 'nowrap', boxShadow: `0 0 0 ${size * 0.16}px ${CIELO}, 0 ${size * 0.25}px ${size * 0.5}px rgba(8,20,70,0.45)`, ...style}}>
    {children}
  </span>
);

/** bola disco de espejitos (a cuadros grises como la del cartel); gira en loop de 240 frames */
export const BolaDisco: React.FC<{x: number; y: number; d: number; i: number; desde?: number}> = ({x, y, d, i, desde}) => {
  const f = useCurrentFrame();
  const k = 0.5 + 0.5 * Math.sin(ciclo(f, 4) + i * 2);
  const n = 9;
  const t = d / n;
  const P = 12; // columnas de textura: 12 pasos por ciclo = loop exacto
  const pos = (f % CICLO) * ((t * P) / CICLO);
  const s = Math.floor(pos / t);
  const giro = pos - s * t;
  const tonos = ['#F7F9FC', '#D7DCE4', '#AEB5C1', '#8A919E', '#E9EDF3', '#C2C8D2'];
  return (
    <div style={{position: 'absolute', left: x - d / 2, top: y - d / 2, width: d, height: d}}>
      {desde !== undefined && <div style={{position: 'absolute', left: d / 2 - 1.5, top: desde - (y - d / 2), width: 3, height: y - d / 2 - desde, background: 'rgba(230,235,245,0.9)'}} />}
      <div style={{position: 'absolute', inset: 0, borderRadius: '50%', border: `${d * 0.03}px solid #2B2E38`, overflow: 'hidden', background: '#3A3F4A', boxShadow: '0 8px 18px rgba(8,20,70,0.45)'}}>
        {Array.from({length: (n + 1) * n}).map((_, j) => {
          const c = j % (n + 1);
          const r = Math.floor(j / (n + 1));
          const col = tonos[Math.floor(hh((((c - s) % P) + P) % P + r * P + i * 131) * tonos.length)];
          return <div key={j} style={{position: 'absolute', left: (c - 1) * t + giro + 1, top: r * t + 1, width: t - 2, height: t - 2, background: col}} />;
        })}
        <div style={{position: 'absolute', inset: 0, borderRadius: '50%', background: 'radial-gradient(circle at 34% 28%, rgba(255,255,255,0.85) 0%, rgba(255,255,255,0) 30%, rgba(20,24,40,0) 55%, rgba(20,24,40,0.55) 100%)'}} />
      </div>
      <div style={{position: 'absolute', left: d * 0.1, top: -d * 0.02, fontFamily: 'DejaVu Sans', fontSize: d * 0.42, color: '#fff', opacity: k, transform: `scale(${0.6 + 0.5 * k})`, textShadow: `0 0 12px ${CIELO}`}}>✦</div>
    </div>
  );
};

/** serie de foquitos (o esferas) colgando entre dos puntos (curva cuadrática); `encendido` 0..1 los va prendiendo */
export const Serie: React.FC<{a: [number, number]; b: [number, number]; caida: number; n: number; semilla: number; esferas?: boolean; encendido?: number; escala?: number}> = ({a, b, caida, n, semilla, esferas, encendido = 1, escala = 1}) => {
  const f = useCurrentFrame();
  const c: [number, number] = [(a[0] + b[0]) / 2, Math.max(a[1], b[1]) + caida];
  const p = (t: number): [number, number] => [(1 - t) ** 2 * a[0] + 2 * (1 - t) * t * c[0] + t ** 2 * b[0], (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * c[1] + t ** 2 * b[1]];
  const x0 = Math.min(a[0], b[0]) - 20;
  const y0 = Math.min(a[1], b[1]) - 20;
  return (
    <>
      <svg style={{position: 'absolute', left: x0, top: y0, overflow: 'visible'}} width={Math.abs(b[0] - a[0]) + 40} height={caida + Math.abs(b[1] - a[1]) + 40}>
        <path d={`M ${a[0] - x0} ${a[1] - y0} Q ${c[0] - x0} ${c[1] - y0} ${b[0] - x0} ${b[1] - y0}`} fill="none" stroke={esferas ? 'rgba(235,240,250,0.9)' : '#2A3B2A'} strokeWidth={(esferas ? 2 : 3) * escala} />
      </svg>
      {Array.from({length: n}).map((_, i) => {
        const t = (i + 0.5) / n;
        const [x, y] = p(t);
        if (esferas) {
          const s = (16 + (i % 3) * 3) * escala;
          const roja = hh(i + semilla) > 0.4;
          return <div key={i} style={{position: 'absolute', left: x - s / 2, top: y, width: s, height: s, borderRadius: '50%', background: roja ? 'radial-gradient(circle at 35% 30%, #FFB3B3 0%, #E0192B 40%, #7A0610 100%)' : 'radial-gradient(circle at 35% 30%, #FFFFFF 0%, #C8CED8 40%, #6C7380 100%)', boxShadow: '0 3px 5px rgba(8,20,70,0.4)'}} />;
        }
        const col = FOCOS[Math.floor(hh(i * 3 + semilla) * FOCOS.length)];
        const prende = encendido >= 1 ? 1 : Math.max(0, Math.min(1, (encendido * n - i) * 2));
        const on = prende * (0.55 + 0.45 * Math.max(0, Math.sin(ciclo(f, 8) + i * 1.7 + semilla)));
        const w = 16 * escala;
        return (
          <div key={i} style={{position: 'absolute', left: x - w / 2, top: y - 2 * escala, width: w, height: 30 * escala, transformOrigin: `${w / 2}px ${2 * escala}px`, transform: `rotate(${(hh(i + semilla) - 0.5) * 34}deg)`}}>
            <div style={{position: 'absolute', left: 4 * escala, top: 0, width: 8 * escala, height: 8 * escala, borderRadius: 2, background: '#3D4A3D'}} />
            <div style={{position: 'absolute', left: 0, top: 6 * escala, width: w, height: 22 * escala, borderRadius: '50% 50% 50% 50% / 40% 40% 60% 60%', background: prende > 0 ? `radial-gradient(circle at 40% 35%, #FFFFFF 0%, ${col} 45%, ${col} 100%)` : 'radial-gradient(circle at 40% 35%, #9AA0AA 0%, #5A606A 100%)', opacity: 0.8 + 0.2 * on, boxShadow: on > 0 ? `0 0 ${(10 + 14 * on) * escala}px ${(2 + 4 * on) * escala}px ${col}` : 'none'}} />
          </div>
        );
      })}
    </>
  );
};

/** tela azul rey con pliegues suaves (rectángulo); `marco` agrega el filo blanco + azul cielo */
export const Tela: React.FC<{x: number; y: number; w: number; h: number; r?: number; marco?: boolean; style?: React.CSSProperties}> = ({x, y, w, h, r = 44, marco = true, style}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: r, overflow: 'hidden', background: `linear-gradient(180deg, ${AZUL} 0%, ${AZUL_OSC} 100%)`, boxShadow: marco ? `0 18px 40px rgba(5,12,45,0.55), inset 0 0 0 6px rgba(255,255,255,0.9), inset 0 0 0 14px ${CIELO}` : undefined, ...style}}>
    <div style={{position: 'absolute', inset: 0, background: 'repeating-linear-gradient(90deg, rgba(255,255,255,0) 0px, rgba(255,255,255,0.06) 60px, rgba(0,0,0,0.08) 130px, rgba(255,255,255,0) 190px)'}} />
    <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 45%, rgba(110,160,255,0.35) 0%, rgba(0,0,0,0) 65%)'}} />
  </div>
);

/** nieve fina periódica */
export const Nieve: React.FC<{w: number; h: number; n?: number; a?: number}> = ({w, h, n = 40, a = 0.6}) => {
  const f = useCurrentFrame();
  return (
    <>
      {Array.from({length: n}).map((_, i) => {
        const v = 1 + Math.floor(hh(i + 1) * 2);
        const y = ((hh(i + 2) + ((f % CICLO) / CICLO) * v) % 1) * (h + 40) - 20;
        const x = hh(i + 3) * w + 14 * Math.sin(ciclo(f, 2) + i);
        const s = 3 + hh(i) * 6;
        return <div key={i} style={{position: 'absolute', left: x, top: y, width: s, height: s, borderRadius: '50%', background: '#fff', opacity: a}} />;
      })}
    </>
  );
};
