import React, {useLayoutEffect, useRef} from 'react';
import {AbsoluteFill, Audio, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Sfx} from './shots';
import {ease, F, tw} from './theme';

// ---------------------------------------------------------------------------
// Intro navideña "marco + barrido" (16:9) para el mensaje de Westhill Institute:
// fondo rojo con guirnalda de pino (esferas, foquitos, acebo) en el marco, logo al centro,
// y un barrido: una guirnalda vertical cruza la pantalla de derecha a izquierda y descubre el video.
// ---------------------------------------------------------------------------
export const MARCO_W = 1920;
export const MARCO_H = 1080;
export const MARCO_FRAMES = 129; // a 24 fps (igual que el video): termina cuando el barrido descubre el video (video en 1.0 s)
const ESC = 2; // resolución interna de los lienzos (nítido al renderizar a 4K con --scale=2)
const W = MARCO_W;
const H = MARCO_H;
const CX = 960;
const CY = 470;
const LOGO = 'logos/logo_westhill_institute_blanco.png';
const LOGO_W = 820;
const LOGO_AR = 639 / 1591;
const T_LOGO = 16;
const T_TEXTO = 46;
export const T_BARRIDO = 104; // empieza el barrido
const D_BARRIDO = 24;
const hh = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const VERDES = ['#0C3520', '#124A2B', '#1A5E37', '#246F42', '#2F8150'];
const ESFERAS = [
  ['#F4D27A', '#B8861F'], // dorada
  ['#F2F4F7', '#9AA3AE'], // plateada
  ['#3E8A5C', '#14432A'], // verde
  ['#FFFFFF', '#C9CED6'], // blanca
];

type Pt = [number, number];

/** guirnalda de pino a lo largo de una polilínea (agujas en capas, deterministas por semilla) */
const pino = (ctx: CanvasRenderingContext2D, pts: Pt[], grosor: number, semilla: number, f: number) => {
  // longitud acumulada
  const seg: {a: Pt; b: Pt; L: number}[] = [];
  let tot = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const L = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
    seg.push({a: pts[i], b: pts[i + 1], L});
    tot += L;
  }
  const punto = (d: number): [number, number, number] => {
    for (const s of seg) {
      if (d <= s.L) {
        const k = d / s.L;
        return [s.a[0] + (s.b[0] - s.a[0]) * k, s.a[1] + (s.b[1] - s.a[1]) * k, Math.atan2(s.b[1] - s.a[1], s.b[0] - s.a[0])];
      }
      d -= s.L;
    }
    const s = seg[seg.length - 1];
    return [s.b[0], s.b[1], Math.atan2(s.b[1] - s.a[1], s.b[0] - s.a[0])];
  };
  ctx.lineCap = 'round';
  for (let capa = 0; capa < 3; capa++) {
    const paso = 5;
    for (let d = 0, k = 0; d < tot; d += paso, k++) {
      const [x, y, ang] = punto(d);
      const n = 4;
      for (let j = 0; j < n; j++) {
        const s = semilla * 977 + k * 13 + j * 3 + capa * 7919;
        const off = (hh(s) - 0.5) * grosor * (1 - capa * 0.22);
        const px = x - Math.sin(ang) * off;
        const py = y + Math.cos(ang) * off;
        const dir = ang + (hh(s * 1.7) - 0.5) * 2.6 + (hh(s * 2.3) < 0.5 ? 0 : Math.PI);
        const len = (14 + hh(s * 3.1) * 22) * (1 - capa * 0.15);
        const vaiven = 0.04 * Math.sin(f / 18 + k * 0.3);
        ctx.strokeStyle = VERDES[Math.min(VERDES.length - 1, capa + Math.floor(hh(s * 5.3) * 3))];
        ctx.globalAlpha = 0.95;
        ctx.lineWidth = 2.4 - capa * 0.4;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px + Math.cos(dir + vaiven) * len, py + Math.sin(dir + vaiven) * len);
        ctx.stroke();
      }
    }
  }
  ctx.globalAlpha = 1;
  return {tot, punto};
};

const esfera = (ctx: CanvasRenderingContext2D, x: number, y: number, r: number, col: string[]) => {
  ctx.fillStyle = 'rgba(30,0,0,0.35)';
  ctx.beginPath();
  ctx.arc(x + r * 0.18, y + r * 0.25, r, 0, Math.PI * 2);
  ctx.fill();
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
  g.addColorStop(0, col[0]);
  g.addColorStop(1, col[1]);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath();
  ctx.ellipse(x - r * 0.38, y - r * 0.42, r * 0.22, r * 0.13, -0.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#C9A04A';
  ctx.fillRect(x - r * 0.28, y - r - r * 0.22, r * 0.56, r * 0.3);
};

const foco = (ctx: CanvasRenderingContext2D, x: number, y: number, a: number) => {
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, 0, x, y, 30);
  g.addColorStop(0, `rgba(255,248,225,${a})`);
  g.addColorStop(0.18, `rgba(255,214,140,${0.75 * a})`);
  g.addColorStop(1, 'rgba(255,190,110,0)');
  ctx.fillStyle = g;
  ctx.fillRect(x - 30, y - 30, 60, 60);
  ctx.globalCompositeOperation = 'source-over';
};

const acebo = (ctx: CanvasRenderingContext2D, x: number, y: number, rot: number, esc: number) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(esc, esc);
  [-1, 1].forEach((sd) => {
    ctx.save();
    ctx.rotate(sd * 0.55);
    ctx.fillStyle = sd < 0 ? '#1F6B3C' : '#185A32';
    ctx.beginPath();
    // hoja de acebo con picos
    ctx.moveTo(0, 0);
    for (let i = 0; i <= 6; i++) {
      const t = i / 6;
      ctx.lineTo(sd * 70 * t, -14 * Math.sin(Math.PI * t) - (i % 2 ? 8 : 0));
    }
    for (let i = 6; i >= 0; i--) {
      const t = i / 6;
      ctx.lineTo(sd * 70 * t, 14 * Math.sin(Math.PI * t) + (i % 2 ? 8 : 0));
    }
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(160,220,170,0.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(sd * 66, 0);
    ctx.stroke();
    ctx.restore();
  });
  [[-9, -6], [8, -8], [0, 7]].forEach(([bx, by]) => {
    const g = ctx.createRadialGradient(bx - 3, by - 3, 1, bx, by, 11);
    g.addColorStop(0, '#FF6B6B');
    g.addColorStop(1, '#8E0A12');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(bx, by, 10, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
};

/** decora una guirnalda: esferas colgando y foquitos */
const adornos = (ctx: CanvasRenderingContext2D, g: ReturnType<typeof pino>, semilla: number, f: number, cada: number, haciaDentro: Pt | null) => {
  for (let d = cada / 2, i = 0; d < g.tot; d += cada, i++) {
    const [x, y] = g.punto(d);
    const s = semilla * 31 + i;
    let ox = (hh(s) - 0.5) * 20;
    let oy = (hh(s * 1.3) - 0.5) * 20;
    if (haciaDentro) {
      ox += haciaDentro[0] * 14;
      oy += haciaDentro[1] * 14;
    }
    esfera(ctx, x + ox, y + oy, 13 + hh(s * 2.1) * 9, ESFERAS[Math.floor(hh(s * 4.7) * ESFERAS.length)]);
  }
  for (let d = 18, i = 0; d < g.tot; d += 46, i++) {
    const [x, y] = g.punto(d);
    const s = semilla * 53 + i;
    foco(ctx, x + (hh(s) - 0.5) * 28, y + (hh(s * 1.9) - 0.5) * 28, 0.7 + 0.3 * Math.sin(f * 0.2 + i * 1.9));
  }
};

const Marco: React.FC<{listo?: boolean; w?: number; h?: number}> = ({listo = false, w: W = MARCO_W, h: H = MARCO_H}) => {
  const f = useCurrentFrame();
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const ctx = ref.current?.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, W * ESC, H * ESC);
    ctx.setTransform(ESC, 0, 0, ESC, 0, 0);
    // las cuatro guirnaldas entran desde fuera del cuadro
    const p = listo ? 1 : tw(f, [0, 22], [0, 1], ease.out);
    const m = 26; // margen del marco
    const fuera = (1 - p) * 140;
    const lados: {pts: Pt[]; dentro: Pt}[] = [
      {pts: [[-60, m - fuera], [W + 60, m - fuera]], dentro: [0, 1]},
      {pts: [[-60, H - m + fuera], [W + 60, H - m + fuera]], dentro: [0, -1]},
      {pts: [[m - fuera, -60], [m - fuera, H + 60]], dentro: [1, 0]},
      {pts: [[W - m + fuera, -60], [W - m + fuera, H + 60]], dentro: [-1, 0]},
    ];
    lados.forEach((l, i) => {
      const g = pino(ctx, l.pts, 54, i + 1, f);
      adornos(ctx, g, i + 1, f, 150, l.dentro);
    });
    // acebo en las esquinas
    const ap = listo ? 1 : tw(f, [10, 28], [0, 1], ease.back);
    if (ap > 0) {
      acebo(ctx, 70, 70, 0.8, ap);
      acebo(ctx, W - 70, 70, 2.35, ap);
      acebo(ctx, 70, H - 70, -0.8, ap);
      acebo(ctx, W - 70, H - 70, -2.35, ap);
    }
  }, [f, listo, W, H]);
  return <canvas ref={ref} width={W * ESC} height={H * ESC} style={{position: 'absolute', inset: 0, width: W, height: H}} />;
};

/** fondo: rojo terciopelo con bokeh y nieve */
const Fondo: React.FC<{w?: number; h?: number}> = ({w: W = MARCO_W, h: H = MARCO_H}) => {
  const f = useCurrentFrame();
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const ctx = ref.current?.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, W * ESC, H * ESC);
    ctx.setTransform(ESC, 0, 0, ESC, 0, 0);
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 24; i++) {
      const r = 30 + hh(i * 3.1) * 100;
      const x = hh(i * 1.7) * W;
      const y = ((hh(i * 2.3) * (H + 300) - f * (0.4 + hh(i) * 0.8)) % (H + 300) + H + 300) % (H + 300) - 150;
      const a = 0.05 + hh(i * 5.5) * 0.09;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(255,214,150,${a})`);
      g.addColorStop(1, 'rgba(255,214,150,0)');
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
    ctx.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 90; i++) {
      const r = 1.6 + hh(i * 9.1) * 3.2;
      const y = ((hh(i * 2.2) * (H + 40) + ((40 + r * 18) * f) / 30) % (H + 40)) - 20;
      const x = (hh(i * 4.4) * W + 22 * Math.sin((f / 30) * (0.6 + hh(i)) + i)) % W;
      ctx.fillStyle = `rgba(255,255,255,${0.35 + 0.5 * hh(i * 3.7)})`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }, [f, W, H]);
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 75% 70% at 50% 46%, #C8102E 0%, #A10C22 38%, #6B0716 74%, #3E030C 100%)'}}>
      <AbsoluteFill style={{background: 'linear-gradient(120deg, rgba(255,255,255,0) 30%, rgba(255,190,190,0.07) 48%, rgba(255,255,255,0) 66%)'}} />
      <canvas ref={ref} width={W * ESC} height={H * ESC} style={{position: 'absolute', inset: 0, width: W, height: H}} />
    </AbsoluteFill>
  );
};

const Logo: React.FC<{t0?: number; cy?: number; cx?: number; ancho?: number; src?: string; ar?: number}> = ({t0 = T_LOGO, cy = CY, cx = CX, ancho = LOGO_W, src = LOGO, ar = LOGO_AR}) => {
  const f = useCurrentFrame();
  const p = tw(f, [t0, t0 + 22], [0, 1], ease.out);
  const brillo = interpolate(f, [t0 + 26, t0 + 56], [-0.3, 1.3], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const lh = ancho * ar;
  return (
    <div style={{position: 'absolute', left: cx - ancho / 2, top: cy - lh / 2, width: ancho, height: lh, opacity: p, transform: `scale(${0.88 + 0.12 * p})`, filter: `blur(${(1 - p) * 16}px) drop-shadow(0 0 26px rgba(255,210,140,0.5))`}}>
      <Img src={staticFile(src)} style={{width: '100%'}} />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          WebkitMaskImage: `url(${staticFile(src)})`,
          WebkitMaskSize: '100% 100%',
          background: `linear-gradient(110deg, transparent ${brillo * 100 - 18}%, rgba(255,226,160,0.95) ${brillo * 100}%, transparent ${brillo * 100 + 18}%)`,
        }}
      />
    </div>
  );
};

const Texto: React.FC<{t0?: number; top?: number; size?: number}> = ({t0 = T_TEXTO, top = 735, size = 112}) => {
  const f = useCurrentFrame();
  const p = tw(f, [t0, t0 + 20], [0, 1], ease.out);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top, textAlign: 'center', opacity: p, transform: `translateY(${(1 - p) * 24}px)`, filter: `blur(${(1 - p) * 8}px)`}}>
      <span style={{fontFamily: F.script, fontSize: size, color: '#FFE2A8', textShadow: '0 0 24px rgba(255,200,120,0.55), 0 4px 10px rgba(60,0,0,0.5)'}}>Happy Holidays</span>
    </div>
  );
};

/** guirnalda vertical que hace el barrido (borde que avanza de derecha a izquierda) */
const BordeBarrido: React.FC<{x: number}> = ({x}) => {
  const f = useCurrentFrame();
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const ctx = ref.current?.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, W * ESC, H * ESC);
    ctx.setTransform(ESC, 0, 0, ESC, 0, 0);
    const pts: Pt[] = [];
    for (let k = 0; k <= 12; k++) {
      const y = -60 + (k / 12) * (H + 120);
      pts.push([x + 16 * Math.sin(k * 0.9 + f * 0.15), y]);
    }
    const g = pino(ctx, pts, 76, 9, f);
    adornos(ctx, g, 9, f, 120, null);
    acebo(ctx, x, 150, 1.57, 1);
    acebo(ctx, x, H - 170, -1.57, 1);
  }, [f, x]);
  return <canvas ref={ref} width={W * ESC} height={H * ESC} style={{position: 'absolute', inset: 0, width: W, height: H}} />;
};

/** alfa=true: sin video debajo y con fondo transparente (ProRes 4444) para encimarla en Premiere sobre el inicio del video */
export const IntroMarco: React.FC<{video?: string; imagen?: string; texto?: boolean; alfa?: boolean}> = ({video = 'navidad/mensaje_nieve_4k.mp4', imagen = 'navidad/mensaje_f0.jpg', texto = true, alfa = false}) => {
  const f = useCurrentFrame();
  const b = tw(f, [T_BARRIDO, T_BARRIDO + D_BARRIDO], [0, 1], ease.inOut);
  const bx = W + 120 - b * (W + 300); // posición del borde
  return (
    <AbsoluteFill style={{background: alfa ? 'transparent' : '#000'}}>
      {/* debajo: el video (o su primer cuadro en las pruebas) */}
      {alfa ? null : video ? (
        <Sequence from={T_BARRIDO}>
          <OffthreadVideo src={staticFile(video)} style={{width: W, height: H}} />
        </Sequence>
      ) : (
        f >= T_BARRIDO - 2 && <Img src={staticFile(imagen)} style={{width: W, height: H}} />
      )}
      {/* intro recortada a la izquierda del borde */}
      <AbsoluteFill style={{clipPath: `inset(0 ${Math.max(0, W - bx)}px 0 0)`}}>
        <Fondo />
        <Logo />
        {texto && <Texto />}
        <Marco />
      </AbsoluteFill>
      {f >= T_BARRIDO && f <= T_BARRIDO + D_BARRIDO + 2 && <BordeBarrido x={bx} />}
      <Sfx at={T_LOGO - 2} name="cx_chime" volume={0.35} />
      <Sfx at={T_BARRIDO - 4} name="ref_swoosh" volume={0.4} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// OUTRO: la guirnalda barre de izquierda a derecha sobre el final del video y deja el marco rojo
// solo con el logo (sin texto); termina en negro.
// alfa=true → transparente a la derecha del barrido (encimar en Premiere sobre el último segundo del video).
// ---------------------------------------------------------------------------
export const OUTRO_FRAMES = 150; // 24 fps
const O_BARRIDO = 24;
const O_LOGO = 20;
const O_NEGRO = 124;

export const OutroMarco: React.FC<{video?: string; videoDesde?: number; alfa?: boolean}> = ({video, videoDesde = 0, alfa = false}) => {
  const f = useCurrentFrame();
  const b = tw(f, [0, O_BARRIDO], [0, 1], ease.inOut);
  const bx = -180 + b * (W + 300); // el borde avanza de izquierda a derecha
  const negro = tw(f, [O_NEGRO, OUTRO_FRAMES - 1], [0, 1], ease.inOut);
  return (
    <AbsoluteFill style={{background: alfa ? 'transparent' : '#000'}}>
      {!alfa && video && f <= O_BARRIDO + 2 && <OffthreadVideo src={staticFile(video)} startFrom={videoDesde} style={{width: W, height: H}} />}
      {/* outro recortada a la izquierda del borde */}
      <AbsoluteFill style={{clipPath: `inset(0 ${Math.max(0, W - bx)}px 0 0)`}}>
        <Fondo />
        <Logo t0={O_LOGO} cy={H / 2} />
        <Marco listo />
      </AbsoluteFill>
      {f <= O_BARRIDO + 2 && <BordeBarrido x={bx} />}
      <AbsoluteFill style={{background: '#000', opacity: negro}} />
      <Sfx at={0} name="ref_swoosh" volume={0.4} />
      <Sfx at={O_LOGO - 2} name="cx_chime" volume={0.35} />
    </AbsoluteFill>
  );
};


// ---------------------------------------------------------------------------
// Imagen fija para el carrusel de IG (4:5, 1080×1350): mismo fondo rojo, marco de guirnalda,
// logo de Westhill Institute y «Happy Holidays». Se exporta con `remotion still` (frame 0).
// ---------------------------------------------------------------------------
export const CARRUSEL_W = 1080;
export const CARRUSEL_H = 1350;
export const CarruselNavidad: React.FC<{w?: number; h?: number}> = ({w = CARRUSEL_W, h = CARRUSEL_H}) => {
  const horizontal = w > h; // 16:9 → misma composición que la intro (logo en CY, texto en 735)
  const k = h / CARRUSEL_H; // reacomoda logo y texto según el alto (4:5 o 9:16)
  const cy = horizontal ? CY : h / 2 - 115 * Math.min(1.25, k);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Fondo w={w} h={h} />
      <Logo t0={-200} cx={w / 2} cy={cy} ancho={horizontal ? LOGO_W : 760} />
      <Texto t0={-200} top={horizontal ? 735 : cy + 230} size={horizontal ? 112 : 124} />
      <Marco listo w={w} h={h} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// Felicitación "Happy Holidays" (9:16, 7 s a 30 fps) de Westhill Institute: el mismo marco de guirnalda y fondo rojo,
// con detalles: moño con cascabeles, esferas colgando, filo dorado, nieve en el pino y filete con copo.
// La de Universidad es otro diseño: FelicitacionUW.tsx.
// Música original: python3 sfx/generar_musica_navidad.py remotion/public/navidad/felicitacion.wav 7.5 0.4 1.5 5.8
// ---------------------------------------------------------------------------
export const FELICITACION_F = 210;
const FW = 1080;
const FH = 1920;
const ORO_G = ['#FFF0BE', '#E8BE5C', '#A8761E'];

/** moño dorado con cascabeles; (0,0) = nudo */
const Mono: React.FC<{f: number}> = ({f}) => (
  <g>
    <defs>
      <linearGradient id="monoOro" x1="0" y1="0" x2="0" y2="1">{ORO_G.map((c, i) => <stop key={i} offset={i / 2} stopColor={c} />)}</linearGradient>
      <linearGradient id="monoDentro" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8A5C14" /><stop offset="1" stopColor="#C6922F" /></linearGradient>
    </defs>
    {[-1, 1].map((d) => (
      <g key={d} transform={`scale(${d},1) rotate(${1.6 * Math.sin(f / 20 + d)})`}>
        <path d="M4,6 C26,54 44,92 86,142 L62,140 L52,164 C22,112 2,62 -4,10 Z" fill="url(#monoOro)" stroke="#8A5C14" strokeWidth={1.5} />
        <path d="M0,0 C34,-62 108,-76 134,-44 C152,-18 138,40 108,46 C70,52 30,26 0,0 Z" fill="url(#monoOro)" stroke="#8A5C14" strokeWidth={1.5} />
        <path d="M26,-4 C54,-36 96,-46 112,-28 C122,-12 112,22 94,24 C68,26 46,12 26,-4 Z" fill="url(#monoDentro)" />
        <path d="M14,-14 C44,-54 96,-66 122,-46" fill="none" stroke="#FFF9E2" strokeWidth={4} strokeLinecap="round" opacity={0.75} />
      </g>
    ))}
    <rect x={-20} y={-21} width={40} height={42} rx={13} fill="url(#monoOro)" stroke="#8A5C14" strokeWidth={1.5} />
    {[-1, 1].map((d) => (
      <g key={d} transform={`translate(${d * 24},40) rotate(${d * -9 + 7 * Math.sin(f / 9 + d)})`}>
        <path d="M0,-22 L0,4" stroke="#A8761E" strokeWidth={4} />
        <circle cy={22} r={21} fill="url(#monoOro)" stroke="#8A5C14" strokeWidth={1.5} />
        <path d="M-14,24 L14,24 M0,24 L0,36" stroke="#6E470C" strokeWidth={4} strokeLinecap="round" />
        <ellipse cx={-7} cy={13} rx={5} ry={3.4} fill="#fff" opacity={0.85} />
      </g>
    ))}
  </g>
);

/** esfera grande colgada de un hilo dorado, con grabado y vaivén */
const Colgante: React.FC<{x: number; largo: number; r: number; tipo: number; t0: number; f: number}> = ({x, largo, r, tipo, t0, f}) => {
  const p = tw(f, [t0, t0 + 26], [0, 1], ease.back);
  const col = [['#FFE9A8', '#D9A63C', '#7E5510'], ['#FFFFFF', '#CDD5DD', '#7F8A96'], ['#FF8A8A', '#C9142C', '#5E0412']][tipo];
  const giro = 3 * Math.sin(f / 21 + x) + 9 * Math.exp(-Math.max(0, f - t0) / 24) * Math.sin((f - t0) / 6);
  const id = `col${x}`;
  return (
    <g transform={`translate(${x},${30 - (1 - p) * (largo + 120)}) rotate(${giro})`}>
      <defs><radialGradient id={id} cx="0.35" cy="0.3" r="0.8">{col.map((c, i) => <stop key={i} offset={i * 0.5} stopColor={c} />)}</radialGradient></defs>
      <path d={`M0,0 L0,${largo}`} stroke="#E8BE5C" strokeWidth={2.5} />
      <g transform={`translate(0,${largo + r})`}>
        <circle cx={6} cy={10} r={r} fill="rgba(30,0,0,0.3)" style={{filter: 'blur(6px)'}} />
        <rect x={-r * 0.2} y={-r - 11} width={r * 0.4} height={15} rx={3} fill="#D9A63C" stroke="#7E5510" />
        <circle r={r} fill={`url(#${id})`} />
        <g stroke={tipo === 1 ? '#A10C22' : '#FFF6DA'} strokeWidth={r * 0.055} strokeLinecap="round" opacity={0.85}>
          {[0, 60, 120, 180, 240, 300].map((a) => <path key={a} transform={`rotate(${a})`} d={`M0,0 L0,${-r * 0.56} M0,${-r * 0.32} L${r * 0.15},${-r * 0.46} M0,${-r * 0.32} L${-r * 0.15},${-r * 0.46}`} fill="none" />)}
        </g>
        <ellipse cx={-r * 0.42} cy={-r * 0.46} rx={r * 0.2} ry={r * 0.11} transform={`rotate(-40 ${-r * 0.42} ${-r * 0.46})`} fill="#fff" opacity={0.85} />
      </g>
    </g>
  );
};

/** nieve posada en la guirnalda */
const NieveMarco: React.FC<{f: number}> = ({f}) => {
  const a = tw(f, [18, 60], [0, 1]);
  return (
    <g opacity={a}>
      {Array.from({length: 180}).map((_, i) => {
        const lado = i % 6;
        const u = hh(i * 3.3);
        const o = (hh(i * 5.1) - 0.5) * 34;
        const [x, y] = lado < 2 ? [26 + o, u * FH] : lado < 4 ? [FW - 26 + o, u * FH] : [u * FW, (lado === 4 ? 20 : FH - 28) + o * 0.7];
        const w = 5 + hh(i * 7.7) * 9;
        return <ellipse key={i} cx={x} cy={y} rx={w} ry={w * 0.45} fill="#fff" opacity={0.55 + 0.4 * hh(i * 2.9)} transform={`rotate(${(hh(i) - 0.5) * 40} ${x} ${y})`} />;
      })}
    </g>
  );
};

/** adorno dorado: línea con copo al centro que se dibuja hacia los lados */
const Filete: React.FC<{y: number; t0: number; f: number}> = ({y, t0, f}) => {
  const p = tw(f, [t0, t0 + 24], [0, 1], ease.inOut);
  return (
    <g transform={`translate(${FW / 2},${y})`} stroke="#F3CF7E" fill="none" strokeLinecap="round" style={{filter: 'drop-shadow(0 0 8px rgba(255,205,120,0.6))'}}>
      {[-1, 1].map((d) => (
        <g key={d} transform={`scale(${d},1)`}>
          <path d={`M44,0 L${44 + 250 * p},0`} strokeWidth={3} />
          <path d="M60,0 C84,-26 118,-24 120,-6 C120,6 104,6 104,-4 M60,0 C84,26 118,24 120,6" strokeWidth={2.5} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
          <circle cx={44 + 262 * p} r={4.5} fill="#F3CF7E" opacity={p} />
        </g>
      ))}
      <g transform={`rotate(${f * 0.5}) scale(${p})`} strokeWidth={3.5}>
        {[0, 60, 120, 180, 240, 300].map((a) => <path key={a} transform={`rotate(${a})`} d="M0,0 L0,-27 M0,-14 L7,-21 M0,-14 L-7,-21" />)}
      </g>
    </g>
  );
};

const Destellos: React.FC<{f: number}> = ({f}) => (
  <g>
    {[[190, 640], [890, 610], [150, 980], [935, 1010], [250, 1370], [830, 1400], [540, 1500], [700, 560], [380, 1560], [660, 1650], [180, 1700], [900, 1660]].map(([x, y], i) => {
      const v = Math.pow(Math.max(0, Math.sin(f / 13 + i * 2.1)), 3) * tw(f, [20, 40], [0, 1]);
      const s = (14 + hh(i * 6.1) * 18) * v;
      return <path key={i} transform={`translate(${x},${y}) scale(${s})`} d="M0,-1 C0.08,-0.15 0.15,-0.08 1,0 C0.15,0.08 0.08,0.15 0,1 C-0.08,0.15 -0.15,0.08 -1,0 C-0.15,-0.08 -0.08,-0.15 0,-1 Z" fill="#FFE9B0" style={{filter: 'drop-shadow(0 0 0.5px #FFD27A)'}} />;
    })}
  </g>
);
export const FelicitacionNavidad: React.FC<{logo: string; ar: number; ancho: number; music?: boolean}> = ({logo, ar, ancho, music = true}) => {
  const f = useCurrentFrame();
  const sale = tw(f, [FELICITACION_F - 14, FELICITACION_F - 1], [0, 1], ease.in);
  const mono = tw(f, [18, 38], [0, 1], ease.back);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Fondo w={FW} h={FH} />
      <svg width={FW} height={FH} style={{position: 'absolute', inset: 0}}>
        {/* filo dorado por dentro de la guirnalda */}
        <rect x={84} y={84} width={FW - 168} height={FH - 168} rx={26} fill="none" stroke="#E8BE5C" strokeWidth={3} opacity={0.75} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - tw(f, [14, 60], [0, 1], ease.inOut)} />
        <Destellos f={f} />
        <Filete y={1078} t0={36} f={f} />
        <Colgante x={176} largo={250} r={50} tipo={0} t0={10} f={f} />
        <Colgante x={302} largo={130} r={38} tipo={1} t0={16} f={f} />
        <Colgante x={778} largo={130} r={38} tipo={1} t0={18} f={f} />
        <Colgante x={904} largo={250} r={50} tipo={0} t0={13} f={f} />
        <Colgante x={404} largo={260} r={30} tipo={2} t0={22} f={f} />
        <Colgante x={676} largo={260} r={30} tipo={2} t0={24} f={f} />
      </svg>
      <Logo t0={14} cx={FW / 2} cy={830} ancho={ancho} src={logo} ar={ar} />
      <Texto t0={44} top={1120} size={136} />
      <Marco w={FW} h={FH} />
      <svg width={FW} height={FH} style={{position: 'absolute', inset: 0}}>
        <NieveMarco f={f} />
        <g transform={`translate(${FW / 2},72) scale(${1.15 * mono})`} style={{filter: 'drop-shadow(0 8px 10px rgba(40,0,0,0.45))'}}><Mono f={f} /></g>
      </svg>
      <AbsoluteFill style={{background: '#000', opacity: sale}} />
      <Sfx at={12} name="cx_chime" volume={0.35} />
      {music && <Audio src={staticFile('navidad/felicitacion.wav')} volume={(fr) => interpolate(fr, [0, 6, FELICITACION_F - 14, FELICITACION_F], [0, 0.7, 0.7, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} />}
    </AbsoluteFill>
  );
};
