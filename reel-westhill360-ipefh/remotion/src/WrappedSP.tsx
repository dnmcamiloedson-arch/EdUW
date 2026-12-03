import React, {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {F, ease, tw} from './theme';
import {Grain} from './components';
import {Sfx} from './shots';

// ---------------------------------------------------------------------------
// Westhill 2026 Wrapped — MUESTRA DE ESTILO al estilo del Wrapped original de Spotify, en carrusel 4:5
// (1080×1350). Fondos "térmicos" iridiscentes generados como mapa de calor (campo de intensidad → paleta),
// arcos concéntricos arriba y abajo, cintas diagonales, tipografía gruesa en tonos pastel, números que cuentan,
// paquete de tarjetas coleccionables con las top carreras y los objetos 3D iridiscentes del cliente (public/wrapped3d).
// Los datos con la etiqueta "DATO DE EJEMPLO" son de relleno.
// Composiciones: WrappedSP-1 … WrappedSP-5 y WrappedSPPreview.
// ---------------------------------------------------------------------------
const W = 1080;
const H = 1350;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const NEGRO = '#121212';
const LILA = '#A99BFF';
const MENTA = '#9BF0C8';
const SALMON = '#FF8F7A';
const LIMA = '#CDF56E';

// --- paletas del mapa de calor (intensidad 0…1 → color) ---
type Paleta = [number, [number, number, number]][];
const hex = (h: string): [number, number, number] => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const TERMICA: Paleta = [
  [0.0, hex('#000000')], // negro puro: con 'screen' no agrisa el fondo
  [0.12, hex('#24124F')],
  [0.3, hex('#4B3BE8')],
  [0.48, hex('#3E9BF2')],
  [0.66, hex('#35D49A')],
  [0.82, hex('#B9EE62')],
  [1.0, hex('#FFF2A6')],
];
const FUEGO: Paleta = [
  [0.0, hex('#000000')], // negro puro: con 'screen' no agrisa el fondo
  [0.14, hex('#2A1470')],
  [0.32, hex('#D62E6B')],
  [0.48, hex('#FF7A45')],
  [0.64, hex('#3FD3F0')],
  [0.8, hex('#6FF2A0')],
  [1.0, hex('#F1FFC4')],
];
const color = (p: Paleta, v: number): [number, number, number] => {
  const x = Math.max(0, Math.min(1, v));
  for (let i = 1; i < p.length; i++) {
    if (x <= p[i][0]) {
      const [a, ca] = p[i - 1];
      const [b, cb] = p[i];
      const t = (x - a) / (b - a);
      return [ca[0] + (cb[0] - ca[0]) * t, ca[1] + (cb[1] - ca[1]) * t, ca[2] + (cb[2] - ca[2]) * t];
    }
  }
  return p[p.length - 1][1];
};
// tabla para no interpolar en cada píxel
const tabla = (p: Paleta) => {
  const t = new Uint8ClampedArray(256 * 3);
  for (let i = 0; i < 256; i++) {
    const c = color(p, i / 255);
    t.set([c[0], c[1], c[2]], i * 3);
  }
  return t;
};
const T_TERMICA = tabla(TERMICA);
const T_FUEGO = tabla(FUEGO);

type Modo = {arcos?: 'arriba' | 'abajo' | 'ambos'; diagonal?: 'arriba' | 'abajo' | 'ambas'; paleta?: 'termica' | 'fuego'; fuerza?: number; bajar?: number};
const ESC = 4; // el campo se calcula a 1/4 y se escala (el desenfoque es parte del look)

/** Fondo térmico: arcos concéntricos que salen del borde y/o cintas diagonales, como mapa de calor */
const Termico: React.FC<Modo> = ({arcos, diagonal, paleta = 'termica', fuerza = 1, bajar = 0}) => {
  const f = useCurrentFrame();
  const ref = useRef<HTMLCanvasElement>(null);
  const aura = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext('2d')!;
    const w = W / ESC;
    const h = H / ESC;
    const img = ctx.createImageData(w, h);
    const T = paleta === 'fuego' ? T_FUEGO : T_TERMICA;
    const fase = (f / 70) % 1;
    const centros: number[] = [];
    if (arcos === 'arriba' || arcos === 'ambos') centros.push(-40);
    if (arcos === 'abajo' || arcos === 'ambos') centros.push(H + 40);
    for (let j = 0; j < h; j++) {
      const y = j * ESC;
      for (let i = 0; i < w; i++) {
        const x = i * ESC;
        let v = 0;
        for (const cy of centros) {
          // anillos elípticos que se alejan del borde
          const dx = (x - W / 2) / 1.25;
          const dy = (y - cy) / 0.5;
          const d = Math.sqrt(dx * dx + dy * dy);
          for (let k = 0; k < 6; k++) {
            const r = 120 + (k + fase) * 150;
            const peso = Math.max(0, 1 - (k + fase) / 6) ** 1.3;
            const z = (d - r) / (34 + k * 6);
            v += peso * Math.exp(-z * z);
          }
        }
        if (diagonal) {
          const lineas: number[] = [];
          if (diagonal === 'arriba' || diagonal === 'ambas') lineas.push(0);
          if (diagonal === 'abajo' || diagonal === 'ambas') lineas.push(1);
          for (const L of lineas) {
            for (let k = 0; k < 3; k++) {
              // cinta curva que cruza en diagonal; ondula con el tiempo
              const base = L === 0 ? 120 + x * 0.42 : H - 80 - (W - x) * 0.55 + bajar;
              const yc = base + (k - 1) * 70 + 40 * Math.sin(x / 210 + f / 30 + k);
              const z = (y - yc) / (26 + 6 * k);
              v += (1 - k * 0.22) * Math.exp(-z * z);
            }
          }
        }
        const idx = Math.max(0, Math.min(255, Math.round(v * fuerza * 1.3 * 255)));
        const o = (j * w + i) * 4;
        img.data[o] = T[idx * 3];
        img.data[o + 1] = T[idx * 3 + 1];
        img.data[o + 2] = T[idx * 3 + 2];
        img.data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    const a = aura.current;
    if (a) {
      const actx = a.getContext('2d')!;
      actx.clearRect(0, 0, a.width, a.height);
      actx.drawImage(c, 0, 0);
    }
  }, [f, arcos, diagonal, paleta, fuerza, bajar]);
  return (
    <>
      {/* aura: la misma onda muy desenfocada, ilumina el fondo negro alrededor */}
      <canvas ref={aura} width={W / ESC} height={H / ESC} style={{position: 'absolute', inset: 0, width: W, height: H, filter: 'blur(70px) saturate(1.3) brightness(0.8) contrast(1.4)', opacity: 0.6, transform: 'scale(1.08)', mixBlendMode: 'screen'}} />
      <canvas ref={ref} width={W / ESC} height={H / ESC} style={{position: 'absolute', inset: 0, width: W, height: H, filter: 'blur(5px) saturate(1.15)', mixBlendMode: 'screen'}} />
    </>
  );
};

/**
 * Texto relleno con mapa de calor de verdad (mismo campo → paleta térmica que los fondos), animado, y opcionalmente
 * curveado en arco. `dibuja` pinta el texto en blanco (coordenadas CSS); eso es la máscara del calor.
 */
const KT = 2; // resolución del canvas (2x para que se vea nítido al escalar)
const TextoTermico: React.FC<{w: number; h: number; dibuja: (ctx: CanvasRenderingContext2D) => void; curva?: number; brillo?: string; style?: React.CSSProperties}> = ({w, h, dibuja, curva = 0, brillo = 'drop-shadow(0 0 14px rgba(63,211,240,0.5)) drop-shadow(0 0 40px rgba(75,59,232,0.35))', style}) => {
  const f = useCurrentFrame();
  const ref = useRef<HTMLCanvasElement>(null);
  const plano = useRef<HTMLCanvasElement | null>(null);
  const calor = useRef<HTMLCanvasElement | null>(null);
  const [lista, setLista] = useState(false);
  const [espera] = useState(() => delayRender('fuente Figtree'));
  useEffect(() => {
    document.fonts.load(`900 100px ${F.wrap}`).then(() => {
      setLista(true);
      continueRender(espera);
    });
  }, [espera]);
  useLayoutEffect(() => {
    const c = ref.current;
    if (!c || !lista) return;
    const cw = w * KT;
    const ch = h * KT;
    if (!plano.current) {
      plano.current = document.createElement('canvas');
      plano.current.width = cw;
      plano.current.height = ch;
    }
    const pl = plano.current;
    const pctx = pl.getContext('2d')!;
    pctx.setTransform(1, 0, 0, 1, 0, 0);
    pctx.clearRect(0, 0, cw, ch);
    pctx.setTransform(KT, 0, 0, KT, 0, 0);
    dibuja(pctx);
    pctx.setTransform(1, 0, 0, 1, 0, 0);
    // campo de calor a baja resolución (1 celda = 4 px CSS): anillos que viajan desde un foco que se mueve + flujo ondulado
    const sw = Math.ceil(w / 4);
    const sh = Math.ceil(h / 4);
    if (!calor.current) {
      calor.current = document.createElement('canvas');
      calor.current.width = sw;
      calor.current.height = sh;
    }
    const hc = calor.current;
    const hctx = hc.getContext('2d')!;
    const img = hctx.createImageData(sw, sh);
    const fx = w * (0.5 + 0.32 * Math.sin(f / 55));
    const fy = h * (0.5 + 0.35 * Math.cos(f / 41));
    for (let j = 0; j < sh; j++) {
      const y = j * 4;
      for (let i = 0; i < sw; i++) {
        const x = i * 4;
        const d = Math.hypot(x - fx, (y - fy) * 1.7);
        const anillos = 0.5 + 0.5 * Math.cos(d / 30 - f / 5);
        const flujo = 0.5 + 0.5 * Math.sin(x / 85 - f / 11 + 1.6 * Math.sin(y / 60 + f / 27));
        const v = 0.3 + 0.7 * (0.6 * anillos + 0.4 * flujo);
        const idx = Math.max(0, Math.min(255, Math.round(v * 255)));
        const o = (j * sw + i) * 4;
        img.data[o] = T_TERMICA[idx * 3];
        img.data[o + 1] = T_TERMICA[idx * 3 + 1];
        img.data[o + 2] = T_TERMICA[idx * 3 + 2];
        img.data[o + 3] = 255;
      }
    }
    hctx.putImageData(img, 0, 0);
    const ctx = c.getContext('2d')!;
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, cw, ch);
    if (curva) {
      // arco: el centro sube y las orillas bajan, con una ondulación lenta
      for (let x = 0; x < cw; x++) {
        const u = (2 * x) / cw - 1;
        const dy = curva * KT * (0.5 - (1 - u * u)) + curva * KT * 0.07 * Math.sin(u * 2.4 + f / 26);
        ctx.drawImage(pl, x, 0, 1, ch, x, dy, 1, ch);
      }
    } else ctx.drawImage(pl, 0, 0);
    ctx.globalCompositeOperation = 'source-in';
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(hc, 0, 0, sw, sh, 0, 0, cw, ch);
    ctx.globalCompositeOperation = 'source-over';
  });
  return <canvas ref={ref} width={w * KT} height={h * KT} style={{width: w, height: h, filter: brillo, ...style}} />;
};
const espaciado = (ctx: CanvasRenderingContext2D, px: number) => {
  (ctx as unknown as {letterSpacing: string}).letterSpacing = `${px}px`;
};

/** Indicación "Doble tap…" con un corazón que late dos veces (como el like de Instagram) */
const DobleTap: React.FC<{texto: string}> = ({texto}) => {
  const f = useCurrentFrame();
  const t = f % 45;
  const golpe = Math.max(interpolate(t, [0, 4, 10], [0, 1, 0], clamp), interpolate(t, [8, 12, 20], [0, 1, 0], clamp));
  return (
    <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12}}>
      <svg width={30} height={28} viewBox="0 0 24 22" style={{transform: `scale(${1 + 0.35 * golpe})`, filter: `drop-shadow(0 0 ${4 + 10 * golpe}px rgba(255,90,110,${0.4 + 0.5 * golpe}))`}}>
        <path d="M12 21s-7.5-4.6-10-9.2C0.3 8.6 1.6 4.4 5.3 3.4 7.9 2.7 10.4 4 12 6.2 13.6 4 16.1 2.7 18.7 3.4c3.7 1 5 5.2 3.3 8.4C19.5 16.4 12 21 12 21z" fill={golpe > 0.05 ? '#FF4D6D' : '#fff'} />
      </svg>
      <span style={{...fino, fontSize: 26, color: 'rgba(255,255,255,0.85)'}}>{texto}</span>
    </div>
  );
};

const Ejemplo: React.FC = () => (
  <div style={{position: 'absolute', left: 40, top: 40, padding: '8px 18px', borderRadius: 30, background: 'rgba(255,80,80,0.9)', fontFamily: F.sans, fontWeight: 800, fontSize: 22, letterSpacing: 2, color: '#fff', zIndex: 5}}>DATO DE EJEMPLO</div>
);
/** Texto que entra subiendo con desenfoque */
const Txt: React.FC<{children: React.ReactNode; at: number; hasta?: number; style: React.CSSProperties}> = ({children, at, hasta = 1e9, style}) => {
  const f = useCurrentFrame();
  const p = tw(f, [at, at + 14], [0, 1], ease.out);
  const s = tw(f, [hasta - 10, hasta], [0, 1], ease.in);
  return <div style={{opacity: p * (1 - s), transform: `translateY(${(1 - p) * 26}px)`, filter: p < 0.98 ? `blur(${(1 - p) * 10}px)` : undefined, ...style}}>{children}</div>;
};
const gordo: React.CSSProperties = {fontFamily: F.sans, fontWeight: 900, letterSpacing: -1.5, lineHeight: 1.05, textAlign: 'center'};
const fino: React.CSSProperties = {fontFamily: F.sans, fontWeight: 500, fontSize: 30, lineHeight: 1.35, textAlign: 'center', color: 'rgba(255,255,255,0.72)'};

// ---------------------------------------------------------------------------
// 1. Portada: negro → "UW" centrado → se recorre a la izquierda y "Wrapped" sale de dentro del UW → ondas térmicas
// ---------------------------------------------------------------------------
const P1 = 200;
// anchos medidos de Figtree 900 (en em, ya con el tracking de -0.04em por letra)
const LS = -0.04;
const EM_UW = 1.708 + 2 * LS;
const EM_WR = 4.361 + 7 * LS;
const EM_GAP = 0.24;
const S_LOGO = 150; // tamaño final: "UW Wrapped" ocupa ~890 px
/** "UW Wrapped" térmico y curveado. entra: UW se enfoca; sale: Wrapped sale de dentro del UW; curva: 0…1 */
const PAD_L = 40;
const LogoUW: React.FC<{entra: number; sale: number; curva: number; velo?: number}> = ({entra, sale, curva, velo = 0}) => {
  const wU = EM_UW * S_LOGO;
  const wW = EM_WR * S_LOGO;
  const gap = EM_GAP * S_LOGO;
  const A = S_LOGO * 0.42 * curva; // altura del arco
  const cw = wU + gap + wW + PAD_L * 2;
  const ch = S_LOGO * 1.4 + S_LOGO * 0.42 * 1.6;
  const y0 = ch / 2 + S_LOGO * 0.35;
  return (
    <TextoTermico
      w={cw}
      h={ch}
      curva={A}
      style={{position: 'absolute', left: -PAD_L, top: S_LOGO / 2 - ch / 2}}
      dibuja={(ctx) => {
        ctx.font = `900 ${S_LOGO}px ${F.wrap}`;
        espaciado(ctx, LS * S_LOGO);
        ctx.textBaseline = 'alphabetic';
        ctx.fillStyle = '#fff';
        ctx.globalAlpha = entra;
        ctx.filter = entra < 0.99 ? `blur(${(1 - entra) * 26}px)` : 'none';
        ctx.fillText('UW', PAD_L, y0);
        if (sale > 0) {
          ctx.save();
          ctx.beginPath();
          ctx.rect(PAD_L + wU, 0, cw, ch);
          ctx.clip();
          ctx.globalAlpha = 1 - 0.5 * velo;
          ctx.filter = sale < 0.99 || velo > 0.01 ? `blur(${(1 - sale) * 10 + velo * 30}px)` : 'none';
          ctx.fillText('Wrapped', PAD_L + wU + gap + (sale - 1) * (wW + gap), y0);
          ctx.restore();
        }
        ctx.filter = 'none';
        ctx.globalAlpha = 1;
      }}
    />
  );
};
const Portada: React.FC = () => {
  const f = useCurrentFrame();
  const wU = EM_UW * S_LOGO;
  const wW = EM_WR * S_LOGO;
  const gap = EM_GAP * S_LOGO;
  const total = wU + gap + wW;
  // 1) UW aparece centrado y grande, enfocándose
  const entra = tw(f, [12, 34], [0, 1], ease.out);
  // 2) se encoge y se recorre a la izquierda
  const mueve = tw(f, [42, 66], [0, 1], ease.inOut);
  // 3) "Wrapped" sale del UW de izquierda a derecha
  const sale = tw(f, [56, 84], [0, 1], ease.out);
  // 4) destello y ondas térmicas
  const destello = interpolate(f, [76, 81, 100], [0, 1, 0], clamp);
  const flor = tw(f, [78, 110], [0, 1], ease.out);
  // 5) el logo sube un poco para dejar lugar al texto
  const sube = tw(f, [118, 140], [0, 1], ease.inOut);
  const escU = interpolate(mueve, [0, 1], [1.8, 1]) * (1.08 - 0.08 * entra);
  const xFinal = (W - total) / 2; // borde izquierdo del UW al final
  const xIni = (W - wU) / 2; // UW centrado
  const dx = interpolate(mueve, [0, 1], [xIni - xFinal, 0]);
  const yBase = H / 2 - S_LOGO * 0.55 - 90 * sube;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={{transform: `scale(${1.25 - 0.25 * flor})`, opacity: flor}}>
        <Termico arcos="ambos" fuerza={0.3 + 0.7 * flor} />
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 46%, rgba(255,255,255,0.9) 0%, rgba(241,255,196,0.6) 14%, rgba(53,212,154,0.3) 30%, rgba(0,0,0,0) 58%)', opacity: destello, mixBlendMode: 'screen'}} />
      {/* grupo "UW Wrapped" en su lugar final; al inicio se agranda y se corre para que el UW quede centrado */}
      <div style={{position: 'absolute', left: xFinal, top: yBase, width: total, height: S_LOGO, transformOrigin: `${wU / 2}px 50%`, transform: `translateX(${dx}px) scale(${escU})`}}>
        <LogoUW entra={entra} sale={sale} curva={tw(f, [60, 96], [0, 1], ease.inOut)} />
        {/* chispa en la costura mientras sale */}
        <div style={{position: 'absolute', left: wU - 2, top: S_LOGO * 0.12, width: 6, height: S_LOGO * 0.76, borderRadius: 3, background: '#F1FFC4', opacity: interpolate(sale, [0, 0.12, 0.5, 0.8], [0, 0.9, 0.3, 0], clamp), filter: 'blur(5px)', boxShadow: '0 0 30px 8px rgba(241,255,196,0.7)'}} />
      </div>
      <div style={{position: 'absolute', left: 80, right: 80, top: H / 2 + 40}}>
        <Txt at={130} style={{...gordo, fontSize: 70, color: LILA}}>Prepárate</Txt>
        <Txt at={144} style={{...fino, marginTop: 16}}>Así vivimos el 2026 en Westhill</Txt>
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 2. Globo con contador
// ---------------------------------------------------------------------------
const P2 = 275;
const Globo: React.FC<{p: number}> = ({p}) => {
  const f = useCurrentFrame();
  const r = 230;
  return (
    <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: p}}>
      <defs>
        <radialGradient id="glob" cx="38%" cy="32%" r="75%">
          <stop offset="0" stopColor="#3E9BF2" stopOpacity={0.55} />
          <stop offset="0.55" stopColor="#24124F" stopOpacity={0.6} />
          <stop offset="1" stopColor="#121212" stopOpacity={0.2} />
        </radialGradient>
        <filter id="gl">
          <feGaussianBlur stdDeviation="3" />
        </filter>
      </defs>
      <circle cx={W / 2} cy={H / 2 - 20} r={r} fill="url(#glob)" stroke="#35D49A" strokeWidth={3} style={{filter: 'drop-shadow(0 0 24px rgba(53,212,154,0.6))'}} />
      {Array.from({length: 7}).map((_, i) => {
        const k = ((i / 7 + f / 240) % 1) * Math.PI;
        return <ellipse key={`m${i}`} cx={W / 2} cy={H / 2 - 20} rx={Math.abs(Math.cos(k)) * r} ry={r} fill="none" stroke="#B9EE62" strokeOpacity={0.35} strokeWidth={2} filter="url(#gl)" />;
      })}
      {[-0.6, -0.3, 0, 0.3, 0.6].map((t) => (
        <ellipse key={`p${t}`} cx={W / 2} cy={H / 2 - 20 + t * r} rx={Math.sqrt(1 - t * t) * r} ry={Math.sqrt(1 - t * t) * r * 0.18} fill="none" stroke="#3E9BF2" strokeOpacity={0.4} strokeWidth={2} />
      ))}
    </svg>
  );
};
/** Globo de puntos en 3D (canvas): esfera de puntos que gira, color térmico por latitud, atmósfera, arcos con luz */
const GLOBO_PUNTOS = (() => {
  const n = 1400;
  const pts: [number, number, number][] = [];
  const g = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const t = g * i;
    pts.push([Math.cos(t) * r, y, Math.sin(t) * r]);
  }
  return pts;
})();
const ARCOS: [number, number][] = [[120, 900], [300, 1100], [520, 760], [80, 640], [990, 1300], [410, 1220], [700, 200]];
const GloboPro: React.FC<{p: number; atenua: number}> = ({p, atenua}) => {
  const f = useCurrentFrame();
  const ref = useRef<HTMLCanvasElement>(null);
  const R = 330;
  const cx = W / 2;
  const cy = H / 2 - 30;
  useLayoutEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext('2d')!;
    ctx.clearRect(0, 0, W, H);
    const rot = f / 70;
    const tilt = -0.35;
    const proj = (q: [number, number, number]) => {
      const [x0, y0, z0] = q;
      const x1 = x0 * Math.cos(rot) + z0 * Math.sin(rot);
      const z1 = -x0 * Math.sin(rot) + z0 * Math.cos(rot);
      const y2 = y0 * Math.cos(tilt) - z1 * Math.sin(tilt);
      const z2 = y0 * Math.sin(tilt) + z1 * Math.cos(tilt);
      return [cx + x1 * R, cy - y2 * R, z2] as const;
    };
    // puntos (atrás primero)
    const proyectados = GLOBO_PUNTOS.map((q, i) => ({i, q, p: proj(q)})).sort((a, b) => a.p[2] - b.p[2]);
    for (const {q, p: [x, y, z]} of proyectados) {
      const lat = (q[1] + 1) / 2;
      const v = (lat * 0.7 + 0.3 * (0.5 + 0.5 * Math.sin(f / 20 + q[0] * 4))) * 0.9 + 0.1;
      const col = color(TERMICA, 0.25 + v * 0.75);
      const front = (z + 1) / 2;
      ctx.globalAlpha = (0.12 + 0.88 * front ** 1.6) * p;
      ctx.fillStyle = `rgb(${col[0] | 0},${col[1] | 0},${col[2] | 0})`;
      const s = 1.2 + 2.6 * front;
      ctx.beginPath();
      ctx.arc(x, y, s, 0, Math.PI * 2);
      ctx.fill();
    }
    // arcos con un destello que viaja
    ctx.lineCap = 'round';
    ARCOS.forEach(([a, b], k) => {
      const A = GLOBO_PUNTOS[a];
      const B = GLOBO_PUNTOS[b];
      const pts: (readonly [number, number, number])[] = [];
      for (let s = 0; s <= 40; s++) {
        const t = s / 40;
        let m: [number, number, number] = [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t];
        const L = Math.hypot(...m) || 1;
        const alto = 1 + 0.28 * Math.sin(Math.PI * t);
        m = [(m[0] / L) * alto, (m[1] / L) * alto, (m[2] / L) * alto];
        pts.push(proj(m));
      }
      const visible = pts.filter((q) => q[2] > -0.15).length / pts.length;
      if (visible < 0.6) return;
      const cab = ((f / 50 + k * 0.37) % 1) * pts.length;
      for (let s = 1; s < pts.length; s++) {
        const d = cab - s;
        const brillo = d >= 0 && d < 14 ? 1 - d / 14 : 0;
        ctx.globalAlpha = (0.18 + 0.82 * brillo) * p;
        ctx.strokeStyle = brillo > 0.05 ? '#F1FFC4' : '#3FD3F0';
        ctx.lineWidth = 1.5 + 3 * brillo;
        ctx.beginPath();
        ctx.moveTo(pts[s - 1][0], pts[s - 1][1]);
        ctx.lineTo(pts[s][0], pts[s][1]);
        ctx.stroke();
      }
    });
    ctx.globalAlpha = 1;
  }, [f, p]);
  return (
    <AbsoluteFill style={{opacity: 1 - 0.55 * atenua}}>
      {/* atmósfera */}
      <div style={{position: 'absolute', left: cx - R * 1.45, top: cy - R * 1.45, width: R * 2.9, height: R * 2.9, borderRadius: '50%', background: 'radial-gradient(circle, rgba(18,18,18,0) 48%, rgba(62,155,242,0.35) 52%, rgba(53,212,154,0.18) 60%, rgba(18,18,18,0) 70%)', opacity: p, filter: 'blur(6px)'}} />
      <div style={{position: 'absolute', left: cx - R, top: cy - R, width: R * 2, height: R * 2, borderRadius: '50%', background: 'radial-gradient(circle at 35% 30%, rgba(62,155,242,0.28), rgba(36,18,79,0.35) 55%, rgba(0,0,0,0.6) 100%)', opacity: p}} />
      <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0, width: W, height: H, filter: 'drop-shadow(0 0 6px rgba(185,238,98,0.45))'}} />
      {/* anillo orbital con un punto de luz */}
      <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: p}}>
        <ellipse cx={cx} cy={cy} rx={R * 1.32} ry={R * 0.34} fill="none" stroke="rgba(169,155,255,0.45)" strokeWidth={2} transform={`rotate(-18 ${cx} ${cy})`} />
        {(() => {
          const a = f / 24;
          const x = cx + Math.cos(a) * R * 1.32;
          const y = cy + Math.sin(a) * R * 0.34;
          const rx = cx + (x - cx) * Math.cos(-0.314) - (y - cy) * Math.sin(-0.314);
          const ry = cy + (x - cx) * Math.sin(-0.314) + (y - cy) * Math.cos(-0.314);
          return <circle cx={rx} cy={ry} r={7} fill="#F1FFC4" style={{filter: 'drop-shadow(0 0 10px #F1FFC4)'}} />;
        })()}
      </svg>
    </AbsoluteFill>
  );
};
const DIAS = 337; // del 1 de enero al 3 de diciembre de 2026
const MINUTOS = DIAS * 24 * 60;
const Contador: React.FC = () => {
  const f = useCurrentFrame();
  const g = tw(f, [0, 20], [0, 1], ease.out);
  const fase = f < 110 ? 0 : f < 205 ? 1 : 2;
  const dias = Math.round(interpolate(f, [24, 86], [1, DIAS], {...clamp, easing: ease.out}));
  const mins = Math.round(interpolate(f, [116, 176], [DIAS, MINUTOS], {...clamp, easing: ease.out}));
  return (
    <AbsoluteFill style={{background: NEGRO}}>
      <Termico arcos="ambos" fuerza={0.6} />
      <GloboPro p={g} atenua={tw(f, [24, 40], [0, 1])} />
      <div style={{position: 'absolute', left: 60, right: 60, top: 500}}>
        {fase === 0 && (
          <>
            <Txt at={14} hasta={110} style={{...fino, fontSize: 36}}>Has pasado</Txt>
            <Txt at={22} hasta={110} style={{...gordo, fontSize: 190, color: LILA, textShadow: '0 0 40px rgba(18,18,18,0.9)'}}>{dias}</Txt>
            <Txt at={40} hasta={110} style={{...fino, fontSize: 36, marginTop: 6}}>días en Westhill este año</Txt>
          </>
        )}
        {fase === 1 && (
          <>
            <Txt at={110} hasta={205} style={{...fino, fontSize: 36}}>Eso es</Txt>
            <Txt at={114} hasta={205} style={{...gordo, fontSize: 150, color: MENTA, textShadow: '0 0 40px rgba(18,18,18,0.9)'}}>{mins.toLocaleString('en-US')}</Txt>
            <Txt at={124} hasta={205} style={{...fino, fontSize: 36, marginTop: 6}}>minutos</Txt>
          </>
        )}
        {fase === 2 && (
          <>
            <Txt at={205} style={{...gordo, fontSize: 92, color: LIMA, textShadow: '0 0 40px rgba(18,18,18,0.9)'}}>¡Wow!</Txt>
            <Txt at={214} style={{...gordo, fontSize: 56, color: '#fff', marginTop: 10, textShadow: '0 0 30px rgba(18,18,18,0.9)'}}>Sí que es mucho tiempo, ¿no?</Txt>
          </>
        )}
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 3. Pregunta → número gigante que cuenta
// ---------------------------------------------------------------------------
const P3 = 195;
const Edad: React.FC = () => {
  const f = useCurrentFrame();
  const fase2 = f >= 70;
  const n = Math.round(interpolate(f, [76, 130], [1, 28], {...clamp, easing: ease.out}));
  return (
    <AbsoluteFill style={{background: NEGRO}}>
      {fase2 ? <Termico arcos="ambos" /> : <Termico diagonal="abajo" paleta="fuego" fuerza={0.9} bajar={340} />}
      {!fase2 && (
        <div style={{position: 'absolute', left: 90, right: 90, top: 540}}>
          <Txt at={8} hasta={70} style={{...gordo, fontSize: 76, color: LILA}}>¿Qué edad tiene Westhill realmente?</Txt>
          <Txt at={24} hasta={70} style={{...fino, marginTop: 18}}>Nos referimos a su experiencia formando licenciados</Txt>
        </div>
      )}
      {fase2 && (
        <div style={{position: 'absolute', left: 60, right: 60, top: 420}}>
          <Txt at={72} style={{...fino, fontSize: 34}}>Años formando licenciados</Txt>
          <div style={{...gordo, fontSize: 420, lineHeight: 1, color: LILA, marginTop: -10, transform: `scale(${1 + 0.05 * Math.max(0, 1 - Math.abs(f - 132) / 12)})`}}>{n}</div>
          <Txt at={130} style={{...fino, marginTop: 6}}>Porque la experiencia también se nota en cada egresado.</Txt>
        </div>
      )}
      
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// Objetos 3D iridiscentes del cliente (public/wrapped3d)
// ---------------------------------------------------------------------------
const obj = (n: string) => staticFile(`wrapped3d/${n}.png`);
/** Objeto 3D que flota (sube, baja y se inclina un poco) */
const Flota: React.FC<{n: string; x: number; y: number; w: number; p?: number; rot?: number; fase?: number}> = ({n, x, y, w, p = 1, rot = 0, fase = 0}) => {
  const f = useCurrentFrame();
  const dy = Math.sin(f / 22 + fase) * 14;
  const r = rot + Math.sin(f / 35 + fase) * 5;
  return <Img src={obj(n)} style={{position: 'absolute', left: x - w / 2, top: y - w / 2 + dy, width: w, opacity: p, transform: `scale(${0.6 + 0.4 * p}) rotate(${r}deg)`, filter: 'drop-shadow(0 20px 40px rgba(0,0,0,0.55))'}} />;
};

// ---------------------------------------------------------------------------
// 4. Paquete de tarjetas coleccionables: "Tus lugares favoritos" (los del campus que eligieron los estudiantes)
//    El sobre holográfico entra, se abre y salen las tarjetas del #5 al #1; cada una muestra su frente y se
//    voltea para enseñar sus datos. La #1 entra con los objetos 3D flotando. Cierra con el resumen.
// ---------------------------------------------------------------------------
// src: video del lugar para el círculo; si es null se muestra "video pendiente" (falta material del cliente)
type Tarjeta = {n: number; lugar: string; src: string | null; desde: number; foto?: string; enfoque?: string; color: [string, string]; hora: string; ideal: string; plan: string; frase: string};
const TARJETAS: Tarjeta[] = [
  {n: 5, lugar: 'Cafetería', src: null, desde: 0, foto: 'lugar_cafeteria', enfoque: '50% 55%', color: ['#F2B35E', '#E07A2B'], hora: '8:30 am', ideal: 'Recargar energía', plan: 'Café antes del examen', frase: 'Primero el café, luego todo lo demás.'},
  {n: 4, lugar: 'Áreas verdes', src: null, desde: 0, foto: 'lugar_areas_verdes', enfoque: '55% 62%', color: ['#B9EE62', '#35D49A'], hora: '1:00 pm', ideal: 'Desconectarte', plan: 'Estudiar al aire libre', frase: 'El mejor salón no tiene paredes.'},
  {n: 3, lugar: 'Alberca', src: 'expw/IMG_4977', desde: 0.5, color: ['#7FD3FF', '#3E6BF2'], hora: '7:00 am', ideal: 'Entrenar', plan: 'Nadar antes de clases', frase: 'Aquí se empieza el día con todo.'},
  {n: 2, lugar: 'Biblioteca', src: null, desde: 0, foto: 'lugar_biblioteca', enfoque: '40% 45%', color: ['#9B8CFF', '#5B4BE0'], hora: '11:00 am', ideal: 'Concentrarte', plan: 'Maratón de estudio', frase: 'Silencio: aquí se estudia en serio.'},
  {n: 1, lugar: 'Sillones', src: null, desde: 0, foto: 'lugar_sillones', enfoque: '50% 48%', color: ['#FF8F7A', '#D62E6B'], hora: 'Todo el día', ideal: 'Convivir', plan: 'La siesta entre clases', frase: 'Donde pasan las mejores pláticas.'},
];
/** Contenido del círculo: el video del lugar, o un aviso si todavía falta */
const Foto: React.FC<{t: Tarjeta; d: number}> = ({t, d}) =>
  t.foto ? (
    <Img src={staticFile(`wrapped3d/${t.foto}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: t.enfoque ?? '50% 50%'}} />
  ) : t.src ? (
    <OffthreadVideo src={staticFile(`proxies/${t.src}.mp4`)} startFrom={Math.round(t.desde * 30)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
  ) : (
    <div style={{width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: `radial-gradient(circle at 40% 35%, ${t.color[0]}AA, ${t.color[1]}55 45%, #1B1B22 75%)`, fontFamily: F.sans, fontWeight: 800, fontSize: d * 0.07, letterSpacing: 2, color: 'rgba(255,255,255,0.85)', textAlign: 'center'}}>
      VIDEO
      <br />
      PENDIENTE
    </div>
  );
const CW = 620;
const CH = 860;
const CX = (W - CW) / 2;
const CY = 300;
const LOMO = 96;

/** Cuerpo de la tarjeta (frente o reverso), sin la animación de volteo */
const CaraTarjeta: React.FC<{t: Tarjeta; reverso: boolean}> = ({t, reverso}) => {
  const [c1, c2] = t.color;
  const largo = t.lugar.length > 10;
  const lomo = (
    <div style={{position: 'absolute', top: 0, bottom: 60, [reverso ? 'left' : 'right']: 0, width: LOMO, borderRadius: reverso ? '22px 0 0 22px' : '0 22px 22px 0', background: `linear-gradient(180deg, ${c1}, ${c2})`}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 30, display: 'flex', justifyContent: 'center', writingMode: 'vertical-rl', whiteSpace: 'nowrap', fontFamily: F.display, fontSize: 58, lineHeight: 1, color: '#111'}}>WRAPPED 2026</div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 470, display: 'flex', justifyContent: 'center', writingMode: 'vertical-rl', whiteSpace: 'nowrap', fontFamily: F.sans, fontWeight: 700, fontSize: 20, color: '#111'}}>Lugar favorito {t.n}</div>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 20, textAlign: 'center', fontFamily: F.sans, fontWeight: 800, fontSize: 20, color: '#111', transform: 'rotate(90deg)'}}>2026</div>
    </div>
  );
  const dato = (titulo: string, valor: string) => (
    <div>
      <div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 15, letterSpacing: 1, color: 'rgba(255,255,255,0.75)', textTransform: 'uppercase'}}>{titulo}</div>
      <div style={{fontFamily: F.display, fontSize: valor.length > 12 ? 30 : valor.length > 8 ? 36 : 44, lineHeight: 1.05, color: c1, marginTop: 2}}>{valor}</div>
    </div>
  );
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <div style={{position: 'absolute', top: 0, bottom: 0, [reverso ? 'right' : 'left']: 0, width: CW - LOMO + 24, background: '#0E0E10', borderRadius: reverso ? '22px 22px 22px 22px' : '230px 22px 22px 22px', boxShadow: '0 30px 80px rgba(0,0,0,0.6)'}} />
      {lomo}
      {!reverso ? (
        <div style={{position: 'absolute', left: 0, top: 0, width: CW - LOMO, height: CH}}>
          <div style={{position: 'absolute', left: 60, top: 70, width: 400, height: 400, borderRadius: '50%', background: `radial-gradient(circle at 50% 45%, ${c1}55 0%, #1B1B22 60%)`, border: `5px solid ${c1}`, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <Foto t={t} d={400} />
          </div>
          <div style={{position: 'absolute', left: 44, right: 20, top: 520, fontFamily: F.display, fontSize: largo ? 78 : 96, lineHeight: 0.95, color: c1}}>{t.lugar}</div>
          <div style={{position: 'absolute', left: 44, right: 30, top: 700, borderTop: `2px solid ${c1}66`, paddingTop: 18, display: 'flex', gap: 50}}>
            {dato('Hora pico', t.hora)}
            {dato('Ideal para', t.ideal)}
          </div>
        </div>
      ) : (
        <div style={{position: 'absolute', left: LOMO, top: 0, width: CW - LOMO, height: CH}}>
          <div style={{position: 'absolute', left: 40, right: 20, top: 70, fontFamily: F.display, fontSize: largo ? 70 : 86, lineHeight: 0.95, color: c1}}>{t.lugar}</div>
          <div style={{position: 'absolute', left: 40, right: 30, top: 300, borderTop: `2px solid ${c1}66`, paddingTop: 22, display: 'grid', gridTemplateColumns: '1fr 1fr', rowGap: 34}}>
            {dato('Hora pico', t.hora)}
            {dato('Ideal para', t.ideal)}
            {dato('Plan favorito', t.plan)}
            {dato('Ranking', `#${t.n} de 5`)}
          </div>
          <div style={{position: 'absolute', left: 40, right: 30, top: 680, display: 'flex', alignItems: 'center', gap: 18}}>
            <div style={{width: 110, height: 110, borderRadius: 6, overflow: 'hidden', flexShrink: 0}}>
              <Foto t={t} d={110} />
            </div>
            <div>
              <div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 15, letterSpacing: 1, color: 'rgba(255,255,255,0.75)'}}>LO QUE SE DICE</div>
              <div style={{fontFamily: F.display, fontSize: 32, lineHeight: 1.1, color: '#fff', marginTop: 4}}>“{t.frase}”</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/** Tarjeta con el mazo detrás (bordes de colores) y el volteo en Y */
const TarjetaVolteo: React.FC<{t: Tarjeta; giro: number; quedan: number; x?: number; y?: number; r?: number; s?: number}> = ({t, giro, quedan, x = 0, y = 0, r = 0, s = 1}) => {
  const reverso = giro > 90;
  const sx = Math.abs(Math.cos((giro * Math.PI) / 180));
  return (
    <div style={{position: 'absolute', left: CX, top: CY, width: CW, height: CH, transform: `translate(${x}px, ${y}px) rotate(${r}deg) scale(${s})`}}>
      {/* el mazo: bordes de las tarjetas que quedan detrás */}
      {Array.from({length: quedan}).map((_, i) => (
        <div key={i} style={{position: 'absolute', inset: 0, transform: `translate(${(i + 1) * 12}px, ${(i + 1) * 12}px)`, borderRadius: '230px 22px 22px 22px', background: TARJETAS[Math.max(0, TARJETAS.length - 1 - i)].color[0], opacity: 0.9 - i * 0.12, zIndex: -1 - i}} />
      ))}
      <div style={{position: 'absolute', inset: 0, transform: `scaleX(${Math.max(0.02, sx)})`}}>
        <CaraTarjeta t={t} reverso={reverso} />
      </div>
    </div>
  );
};

/** Sobre holográfico */
const Sobre: React.FC<{abre: number; y: number; s: number}> = ({abre, y, s}) => {
  const f = useCurrentFrame();
  const holo = `linear-gradient(${120 + Math.sin(f / 20) * 25}deg, #F4C9FF 0%, #BFF3FF 18%, #FFFFFF 30%, #C7FFD9 45%, #F0B9FF 60%, #A9D8FF 75%, #FFF3C4 90%, #F4C9FF 100%)`;
  const corte = 110;
  return (
    <div style={{position: 'absolute', left: CX - 20, top: 220 + y, width: CW + 40, height: CH + 60, transform: `scale(${s})`}}>
      {/* tira de arriba que se arranca */}
      <div style={{position: 'absolute', left: 0, top: 0, width: '100%', height: corte, backgroundImage: holo, backgroundSize: '200% 200%', backgroundPosition: `${(f * 2) % 200}% 0`, transform: `translate(${abre * 180}px, ${-abre * 260}px) rotate(${abre * 14}deg)`, opacity: 1 - Math.max(0, abre - 0.7) / 0.3, boxShadow: '0 10px 30px rgba(0,0,0,0.3)'}} />
      <div style={{position: 'absolute', left: 0, top: corte, width: '100%', bottom: 0, backgroundImage: holo, backgroundSize: '200% 200%', backgroundPosition: `${(f * 2) % 200}% 0`, boxShadow: '0 30px 80px rgba(0,0,0,0.6)'}}>
        <div style={{position: 'absolute', left: 44, top: 60, fontFamily: F.display, fontSize: 138, lineHeight: 0.92, color: '#0E0E10'}}>
          Tus
          <br />
          lugares
          <br />
          favoritos
        </div>
        <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
          <Brillo f={f} />
        </div>
        <div style={{position: 'absolute', right: 26, top: 40, writingMode: 'vertical-rl', whiteSpace: 'nowrap', fontFamily: F.display, fontSize: 84, lineHeight: 1, color: '#0E0E10'}}>WRAPPED 2026</div>
        <div style={{position: 'absolute', left: 44, bottom: 46, fontFamily: F.sans, fontWeight: 900, fontSize: 28, lineHeight: 1.1, color: '#0E0E10'}}>
          PAQUETE DE TARJETAS
          <br />
          COLECCIONABLES
        </div>
        <div style={{position: 'absolute', right: 40, bottom: 46, fontFamily: F.sans, fontWeight: 900, fontSize: 24, color: '#0E0E10'}}>#1-5</div>
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// Objetos 3D "hook" que viajan entre diapositivas (girando en 360°)
// ---------------------------------------------------------------------------
const VIAJEROS = ['estetoscopio', 'mazo', 'cerebro', 'diente', 'compas', 'laptop'];
/** Un objeto girando sobre su eje vertical (rotateY real con perspectiva) */
const Gira: React.FC<{n: string; x: number; y: number; w: number; ang: number; op?: number; blur?: number; s?: number}> = ({n, x, y, w, ang, op = 1, blur = 0, s = 1}) => {
  // solo una inclinación suave (los PNG son 2D: no se voltean)
  const incl = Math.sin((ang * Math.PI) / 180) * 10;
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - w / 2, width: w, height: w, opacity: op}}>
      <Img src={obj(n)} style={{width: '100%', height: '100%', objectFit: 'contain', transform: `rotate(${incl}deg) scale(${s})`, filter: `drop-shadow(0 18px 30px rgba(0,0,0,0.5))${blur > 0.5 ? ` blur(${blur}px)` : ''}`}} />
    </div>
  );
};
/** Lista de carreras: los objetos orbitan discretos alrededor y al final salen disparados a la derecha */
const OrbitaLista: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const POS: [number, number][] = [[170, 120], [540, 95], [910, 120], [170, 1215], [540, 1240], [910, 1215]];
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {VIAJEROS.map((n, i) => {
        const [x0, y0] = POS[i];
        const entra = tw(f, [8 + i * 4, 30 + i * 4], [0, 1], ease.back);
        const sale = tw(f, [dur - 30 + i * 3, dur - 12 + i * 3], [0, 1], ease.in);
        const x = x0 + Math.sin(f / 40 + i) * 12 + sale * 1500;
        const y = y0 + Math.sin(f / 22 + i * 1.7) * 14 + (1 - entra) * (i < 3 ? -200 : 200);
        return <Gira key={n} n={n} x={x} y={y} w={150 + 40 * sale} ang={Math.sin(f / 30 + i) * 40} op={entra} blur={sale * 6} />;
      })}
    </AbsoluteFill>
  );
};
/** Inicio de la diapositiva de tarjetas: entran desde la izquierda, giran en círculo, se forman en fila y salen */
const PRELUDIO = 120;
const OrbitaEntrada: React.FC = () => {
  const f = useCurrentFrame();
  if (f > PRELUDIO + 4) return null;
  const llega = tw(f, [0, 26], [0, 1], ease.out);
  const fila = tw(f, [64, 86], [0, 1], ease.inOut);
  const cx = W / 2;
  const cy = 640;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {/* destello central mientras giran */}
      <AbsoluteFill style={{background: `radial-gradient(circle at 50% 47%, rgba(185,238,98,${0.22 * llega * (1 - fila)}) 0%, rgba(75,59,232,${0.25 * llega * (1 - fila)}) 30%, rgba(0,0,0,0) 60%)`}} />
      {VIAJEROS.map((n, i) => {
        const ang = (i / VIAJEROS.length) * Math.PI * 2 + (f / 30) * (1 - 0.6 * fila);
        const r = 320;
        const xc = cx + Math.cos(ang) * r;
        const yc = cy + Math.sin(ang) * r * 0.75;
        const xf = 130 + i * ((W - 260) / (VIAJEROS.length - 1));
        const yf = cy;
        const xi = -260 - i * 60;
        let x = xi + (xc - xi) * llega;
        let y = cy + (yc - cy) * llega;
        x = x + (xf - x) * fila;
        y = y + (yf - y) * fila;
        const sale = tw(f, [90 + i * 3, 108 + i * 3], [0, 1], ease.in);
        x += sale * 1400;
        const giro = f * 9 + i * 60;
        return <Gira key={n} n={n} x={x} y={y} w={240 - 60 * fila} ang={fila > 0.95 ? giro * 0.4 : giro} op={llega} blur={sale * 8} s={1 + 0.15 * Math.sin(f / 8 + i)} />;
      })}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// Efectos de luz: resplandor del sobre y revelación del #1
// ---------------------------------------------------------------------------
/** Rayos de luz giratorios (cónico enmascarado en círculo) */
const Rayos: React.FC<{x: number; y: number; r: number; op: number; color?: string}> = ({x, y, r, op, color = '255,255,255'}) => {
  const f = useCurrentFrame();
  const rayos = Array.from({length: 18}).map((_, i) => `rgba(${color},${i % 2 ? 0 : 0.55}) ${i * 20}deg ${i * 20 + 9}deg`).join(', ');
  return (
    <div style={{position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', opacity: op, background: `conic-gradient(from ${f * 0.8}deg, ${rayos})`, WebkitMaskImage: 'radial-gradient(circle, #000 0%, rgba(0,0,0,0.6) 35%, transparent 70%)', maskImage: 'radial-gradient(circle, #000 0%, rgba(0,0,0,0.6) 35%, transparent 70%)', filter: 'blur(6px)', mixBlendMode: 'screen'}} />
  );
};
/** Chispas que salen disparadas desde un punto */
const Chispas: React.FC<{x: number; y: number; at: number; n?: number; arriba?: boolean}> = ({x, y, at, n = 40, arriba}) => {
  const f = useCurrentFrame();
  const lf = f - at;
  if (lf < 0 || lf > 70) return null;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {Array.from({length: n}).map((_, i) => {
        const h = (k: number) => {
          const s = Math.sin(i * 91.7 + k * 13.1) * 43758.5;
          return s - Math.floor(s);
        };
        const ang = arriba ? -Math.PI / 2 + (h(1) - 0.5) * 2.2 : h(1) * Math.PI * 2;
        const v = 8 + h(2) * 18;
        const t = lf;
        const px = x + Math.cos(ang) * v * t * (1 - t / 140);
        const py = y + Math.sin(ang) * v * t * (1 - t / 140) + 0.12 * t * t;
        const s = 3 + h(3) * 7;
        const op = Math.max(0, 1 - t / (40 + h(4) * 30));
        const col = ['#FFFFFF', '#FFF2A6', '#B9EE62', '#9BF0FF', '#E5B8FF'][i % 5];
        return <div key={i} style={{position: 'absolute', left: px, top: py, width: s, height: s, borderRadius: '50%', background: col, opacity: op, boxShadow: `0 0 ${s * 3}px ${s}px ${col}`}} />;
      })}
    </AbsoluteFill>
  );
};
/** Resplandor al abrir el sobre: luz que sale de la ranura y llena la pantalla */
const Resplandor: React.FC<{y: number; p: number}> = ({y, p}) => {
  const fl = Math.sin(Math.min(1, p) * Math.PI);
  return (
    <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'screen'}}>
      <div style={{position: 'absolute', left: W / 2 - 700, top: y - 260, width: 1400, height: 520, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(255,255,255,0.95) 0%, rgba(255,240,200,0.7) 18%, rgba(185,238,98,0.45) 35%, rgba(123,91,255,0.35) 55%, rgba(0,0,0,0) 72%)', opacity: fl, transform: `scale(${0.4 + 1.4 * p}, ${0.3 + 1.2 * p})`}} />
      <Rayos x={W / 2} y={y} r={900} op={fl * 0.9} />
      <AbsoluteFill style={{background: '#fff', opacity: Math.max(0, fl - 0.55) * 1.2}} />
    </AbsoluteFill>
  );
};
/** Revelación del #1: haz de luz que sube desde abajo, rayos detrás y destello */
const Revelacion: React.FC<{lf: number}> = ({lf}) => {
  const haz = tw(lf, [0, 60], [0, 1], ease.out);
  const flash = interpolate(lf, [70, 76, 96], [0, 1, 0], clamp);
  const rayos = tw(lf, [72, 92], [0, 1], ease.out) * (1 - tw(lf, [150, 170], [0, 0.6]));
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {/* haz desde abajo */}
      <div style={{position: 'absolute', left: W / 2 - 360, bottom: 0, width: 720, height: H * haz, background: 'linear-gradient(0deg, rgba(185,160,255,0.95) 0%, rgba(123,91,255,0.55) 35%, rgba(75,59,232,0.18) 70%, rgba(0,0,0,0) 100%)', filter: 'blur(40px)', mixBlendMode: 'screen'}} />
      <div style={{position: 'absolute', left: W / 2 - 1100, bottom: -500, width: 2200, height: 1000, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(214,190,255,0.9) 0%, rgba(123,91,255,0.5) 30%, rgba(0,0,0,0) 65%)', opacity: haz, mixBlendMode: 'screen'}} />
      <Rayos x={W / 2} y={700} r={760} op={rayos * 0.8} color="230,215,255" />
      <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 55%, rgba(255,255,255,1) 0%, rgba(230,215,255,0.8) 30%, rgba(123,91,255,0) 70%)', opacity: flash, mixBlendMode: 'screen'}} />
    </AbsoluteFill>
  );
};
/** Brillo especular que barre el sobre */
const Brillo: React.FC<{f: number}> = ({f}) => {
  const x = ((f * 9) % 1800) - 400;
  return <div style={{position: 'absolute', top: 0, bottom: 0, left: x, width: 160, background: 'linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.75), rgba(255,255,255,0))', transform: 'skewX(-18deg)', mixBlendMode: 'overlay'}} />;
};

const FONDO_CARTAS = `radial-gradient(ellipse at 50% 85%, #5A3FD8 0%, #2A1B72 35%, ${NEGRO} 75%)`;
const T_INTRO = 140;
const T_SOBRE = 80;
const T_ABRE = 30;
const T_CARTA = 118; // frente 46 · volteo 14 · reverso 44 · sale 14
const T_UNO = 230;
const T_RESUMEN = 140;
const P_CARTAS = PRELUDIO + T_INTRO + T_SOBRE + T_ABRE + 4 * T_CARTA + T_UNO + T_RESUMEN;

const Cartas: React.FC = () => (
  <AbsoluteFill style={{background: FONDO_CARTAS, overflow: 'hidden'}}>
    <Sequence from={PRELUDIO - 4}>
      <CartasCuerpo />
    </Sequence>
    <OrbitaEntrada />
  </AbsoluteFill>
);
const CartasCuerpo: React.FC = () => {
  const f = useCurrentFrame();
  const t1 = T_INTRO;
  const t2 = t1 + T_SOBRE;
  const t3 = t2 + T_ABRE;
  const tUno = t3 + 4 * T_CARTA;
  const tRes = tUno + T_UNO;
  // sobre: sube desde abajo durante la intro, se centra, se abre y cae
  const subeSobre = tw(f, [104, t1 + 30], [0, 1], ease.out);
  const abre = tw(f, [t2, t2 + 18], [0, 1], ease.inOut);
  const cae = tw(f, [t2 + 14, t3 + 6], [0, 1], ease.in);
  const sobreY = (1 - subeSobre) * 1100 + cae * 1300;
  const sobreS = interpolate(subeSobre, [0, 1], [0.9, 1]);
  const elementos: React.ReactNode[] = [];
  // tarjetas #5 a #2
  for (let i = 0; i < 4; i++) {
    const t = TARJETAS[i];
    const a = t3 + i * T_CARTA;
    const lf = f - a;
    if (f < a - 14 || f > a + T_CARTA + 2) continue;
    const entra = i === 0 ? tw(f, [t2 + 18, t3 + 4], [0, 1], ease.out) : 1;
    const giro = interpolate(lf, [46, 60], [0, 180], {...clamp, easing: ease.inOut});
    const sale = tw(lf, [T_CARTA - 14, T_CARTA], [0, 1], ease.in);
    elementos.push(
      <AbsoluteFill key={t.n} style={{zIndex: 10 - i}}>
        <div style={{position: 'absolute', left: 0, right: 0, top: 200, textAlign: 'center', fontFamily: F.sans, fontWeight: 900, fontSize: 48, color: LILA, opacity: tw(lf, [0, 10], [0, 1]) * (1 - sale)}}>N.º {t.n}</div>
        <TarjetaVolteo t={t} giro={giro} quedan={Math.min(3, 4 - i)} y={(1 - entra) * 900} x={sale * 1100} r={sale * 18} />
        <div style={{position: 'absolute', left: 0, right: 0, top: 1196, opacity: (1 - sale) * 0.85}}>
          <DobleTap texto="Doble tap para ver la siguiente" />
        </div>
      </AbsoluteFill>,
    );
  }
  // tarjeta #1: entra oscura, los objetos 3D aparecen alrededor
  if (f >= tUno - 4 && f < tRes + 10) {
    const lf = f - tUno;
    const t = TARJETAS[4];
    // como el original: la tarjeta sube en negro, da tres vueltas y al detenerse se ilumina con el destello
    const giros = interpolate(lf, [6, 74], [0, 1080], {...clamp, easing: ease.out});
    const luz = tw(lf, [72, 84], [0, 1], ease.out);
    const giro = interpolate(lf, [140, 154], [0, 180], {...clamp, easing: ease.inOut});
    const objs = tw(lf, [84, 104], [0, 1], ease.back);
    const sale = tw(lf, [T_UNO - 10, T_UNO + 6], [0, 1], ease.in);
    elementos.push(
      <AbsoluteFill key="uno" style={{opacity: 1 - sale}}>
        <div style={{position: 'absolute', left: 90, right: 90, top: 70, textAlign: 'center'}}>
          <Txt at={tUno + 80} style={{...gordo, fontSize: 56, color: LIMA}}>Tu lugar favorito</Txt>
          <Txt at={tUno + 88} style={{...fino, fontSize: 26, marginTop: 8}}>El rincón donde más tiempo pasaste este año.</Txt>
        </div>
        <Revelacion lf={lf} />
        <div style={{transform: `scaleX(${Math.cos((giros * Math.PI) / 180)})`, filter: `brightness(${0.06 + 0.94 * luz}) drop-shadow(0 0 ${18 + 30 * luz}px rgba(200,180,255,${0.5 + 0.3 * luz}))`}}>
          <TarjetaVolteo t={t} giro={giro} quedan={0} y={40 + (1 - tw(lf, [0, 30], [0, 1], ease.out)) * 900} s={0.92} />
        </div>
        <Chispas x={W / 2} y={760} at={tUno + 74} n={80} />
        <Flota n="laptop" x={150} y={420} w={240} p={objs} rot={-14} fase={0} />
        <Flota n="cerebro" x={930} y={330} w={170} p={objs} rot={12} fase={1.4} />
        <Flota n="compas" x={960} y={1050} w={160} p={objs} rot={-8} fase={2.2} />
        <Flota n="banderin" x={120} y={1100} w={150} p={objs} rot={10} fase={3.1} />
      </AbsoluteFill>,
    );
  }
  // resumen
  if (f >= tRes) {
    const lf = f - tRes;
    elementos.push(
      <AbsoluteFill key="res">
        <div style={{position: 'absolute', left: 120, right: 120, top: 150, bottom: 150, borderRadius: 30, background: 'linear-gradient(180deg, #4B3BE8, #2A1B72)', opacity: tw(lf, [0, 14], [0, 1]), transform: `scale(${0.9 + 0.1 * tw(lf, [0, 14], [0, 1], ease.out)})`}} />
        <div style={{position: 'absolute', left: 0, right: 0, top: 200, textAlign: 'center'}}>
          <Txt at={tRes + 8} style={{...gordo, fontSize: 52, color: LILA}}>Tus lugares favoritos</Txt>
        </div>
        {[...TARJETAS].reverse().map((t, i) => {
          const pos = [[540, 470, 250], [330, 680, 200], [750, 680, 200], [400, 470, 0], [0, 0, 0]][i];
          const grid: [number, number, number][] = [[400, 450, 230], [690, 440, 190], [330, 680, 170], [560, 700, 160], [780, 660, 150]];
          const [x, y, d] = grid[i];
          void pos;
          const p = tw(lf, [10 + i * 5, 24 + i * 5], [0, 1], ease.back);
          return (
            <div key={t.n} style={{position: 'absolute', left: x - d / 2, top: y - d / 2, width: d, height: d, borderRadius: '50%', background: '#1B1B22', border: `4px solid ${t.color[0]}`, overflow: 'hidden', transform: `scale(${p})`}}>
              <Foto t={t} d={d} />
            </div>
          );
        })}
        <div style={{position: 'absolute', left: 0, right: 0, top: 830, textAlign: 'center'}}>
          {[...TARJETAS].reverse().map((t, i) => (
            <Txt key={t.n} at={tRes + 30 + i * 5} style={{fontFamily: F.sans, fontWeight: 900, fontSize: 36, lineHeight: 1.45, color: LILA}}>
              <span style={{fontWeight: 500, color: 'rgba(255,255,255,0.7)', marginRight: 14}}>{i + 1}</span>
              {t.lugar}
            </Txt>
          ))}
        </div>
      </AbsoluteFill>,
    );
  }
  return (
    <AbsoluteFill style={{background: FONDO_CARTAS, overflow: 'hidden'}}>
      {/* intro */}
      <div style={{position: 'absolute', left: 90, right: 90, top: 380, textAlign: 'center', opacity: 1 - tw(f, [100, 116], [0, 1])}}>
        <Txt at={4} style={{...gordo, fontSize: 64, color: LILA}}>Este año hiciste del campus tu casa</Txt>
        <Txt at={16} style={{...fino, marginTop: 14}}>Tus cinco lugares favoritos están sellados adentro.</Txt>
      </div>
      {f < t3 + 8 && <Sobre abre={abre} y={sobreY} s={sobreS} />}
      {f >= t2 && f < t3 + 30 && <Resplandor y={220 + sobreY + 110} p={tw(f, [t2, t3 + 24], [0, 1], ease.out)} />}
      <Chispas x={W / 2} y={340} at={t2 + 4} n={60} arriba />
      {f >= t1 + 20 && f < t2 + 4 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 1232}}>
          <DobleTap texto="Doble tap para abrir" />
        </div>
      )}
      {elementos}
      
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 4. Top 5 en lista
// ---------------------------------------------------------------------------
const P4 = 180;
// licenciaturas top (dato real del cliente). Miniatura: video si hay material; si no, el objeto 3D de la carrera.
const TOP: [string, string, number][] = [
  ['Medicina', 'foto:top_medicina', 0],
  ['Derecho UNAM', 'foto:top_derecho', 0],
  ['Psicología', 'foto:top_psicologia', 0],
  ['Arquitectura', 'foto:top_arquitectura', 0],
  ['Cirujano Dentista', 'foto:top_dentista', 0],
];
const Mini: React.FC<{src: string; desde: number; d: number}> = ({src, desde, d}) => (
  <div style={{width: d, height: d, borderRadius: 6, overflow: 'hidden', flexShrink: 0, boxShadow: '0 6px 18px rgba(0,0,0,0.5)', background: src.startsWith('3d:') ? 'radial-gradient(circle at 40% 35%, #3A2A8A, #16121F 75%)' : undefined, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
    {src.startsWith('3d:') ? (
      <Img src={staticFile(`wrapped3d/${src.slice(3)}.png`)} style={{width: '82%', height: '82%', objectFit: 'contain'}} />
    ) : src.startsWith('foto:') ? (
      <Img src={staticFile(`wrapped3d/${src.slice(5)}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
    ) : (
      <OffthreadVideo src={staticFile(`proxies/${src}.mp4`)} startFrom={Math.round(desde * 30)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
    )}
  </div>
);
/** "2026" gigante relleno con el degradado térmico en movimiento */
const EM_2026 = 2.442 + 4 * LS;
const Anio: React.FC<{size: number}> = ({size}) => {
  const w = EM_2026 * size + 60;
  const h = size * 1.3;
  return (
    <div style={{display: 'flex', justifyContent: 'center'}}>
      <TextoTermico
        w={w}
        h={h}
        dibuja={(ctx) => {
          ctx.font = `900 ${size}px ${F.wrap}`;
          espaciado(ctx, LS * size);
          ctx.textBaseline = 'alphabetic';
          ctx.fillStyle = '#fff';
          ctx.fillText('2026', 30, h / 2 + size * 0.35);
        }}
      />
    </div>
  );
};
const Top: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: NEGRO}}>
      <Termico diagonal="ambas" paleta="fuego" fuerza={0.95} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(18,18,18,0) 15%, rgba(18,18,18,0.92) 30%, rgba(18,18,18,0.92) 80%, rgba(18,18,18,0) 92%)'}} />
      <div style={{position: 'absolute', left: 80, right: 80, top: 200}}>
        <Txt at={4} style={{...gordo, fontSize: 52, color: SALMON, textAlign: 'center'}}>Top carreras en Westhill</Txt>
        <Txt at={8} style={{marginTop: -6}}><Anio size={150} /></Txt>
        <div style={{marginTop: 34, borderTop: '1px solid rgba(255,255,255,0.2)'}}>
          {TOP.map((t, i) => {
            const p = tw(f, [20 + i * 10, 34 + i * 10], [0, 1], ease.out);
            return (
              <div key={t[0]} style={{display: 'flex', alignItems: 'center', gap: 24, padding: i === 0 ? '18px 0' : '12px 0', borderBottom: '1px solid rgba(255,255,255,0.2)', opacity: p, transform: `translateX(${(1 - p) * -50}px)`}}>
                <span style={{fontFamily: F.sans, fontWeight: 600, fontSize: 30, color: 'rgba(255,255,255,0.6)', width: 26}}>{i + 1}</span>
                <Mini src={t[1]} desde={t[2]} d={i === 0 ? 110 : 86} />
                <div style={{flex: 1}}>
                  <div style={{fontFamily: F.sans, fontWeight: 900, fontSize: i === 0 ? 50 : t[0].length > 16 ? 34 : 42, letterSpacing: -1, color: i === 0 ? '#fff' : SALMON}}>{t[0]}</div>
                </div>
                <span style={{fontFamily: F.sans, fontWeight: 900, fontSize: 30, color: i === 0 ? '#fff' : SALMON}}>▸</span>
              </div>
            );
          })}
        </div>
      </div>
      <OrbitaLista dur={P4} />
      
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 4b. Cuadrícula de momentos que se apaga y deja uno: "Tu evento del año"
// ---------------------------------------------------------------------------
const P6 = 230;
const MOMENTOS: [string, number][] = [
  ['grad2/birretes_1118_1', 0.5], ['preguntas/a1', 1.0], ['gastro/IMG_4801', 3.0], ['expw/IMG_4925', 0.3],
  ['mystika/m10', 1.0], ['banxico/wa5', 3.0], ['recapnov/choco10', 3.0], ['expw/IMG_4960', 2.5],
  ['placa/11218', 0.5], ['grad2/IMG_4251', 1.0], ['preguntas/e2', 14.0], ['gastro/IMG_4784', 3.0],
];
const ELEGIDO = 8; // Distinción COMAEM
const Cuadricula: React.FC = () => {
  const f = useCurrentFrame();
  const junta = tw(f, [30, 70], [0, 1], ease.inOut);
  const grande = tw(f, [70, 100], [0, 1], ease.out);
  const t = tw(f, [100, 116], [0, 1], ease.out);
  const cols = 4;
  const cel = 190;
  return (
    <AbsoluteFill style={{background: NEGRO}}>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 40%, rgba(214,46,107,0.25) 0%, rgba(18,18,18,0) 60%)'}} />
      {MOMENTOS.map(([src, d], i) => {
        const col = i % cols;
        const fila = Math.floor(i / cols);
        const x0 = W / 2 + (col - 1.5) * (cel + 24 + 36 * (1 - junta));
        const y0 = 500 + (fila - 1) * (cel + 24 + 36 * (1 - junta));
        const es = i === ELEGIDO;
        const aparece = tw(f, [i * 2, i * 2 + 14], [0, 1], ease.out);
        const x = es ? x0 + (W / 2 - x0) * grande : x0;
        const y = es ? y0 + (520 - y0) * grande : y0;
        const lado = es ? cel + (560 - cel) * grande : cel * (1 - 0.3 * grande);
        const op = es ? 1 : aparece * (1 - grande) * (0.55 + 0.45 * (1 - junta));
        return (
          <div key={i} style={{position: 'absolute', left: x - lado / 2, top: y - lado / 2, width: lado, height: lado, opacity: es ? aparece : op, zIndex: es ? 2 : 1, boxShadow: es ? `0 20px 60px rgba(0,0,0,0.6), 0 0 ${40 * grande}px rgba(255,90,110,0.45)` : undefined}}>
            <OffthreadVideo src={staticFile(`proxies/${src}.mp4`)} startFrom={Math.round(d * 30)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
          </div>
        );
      })}
      <div style={{position: 'absolute', left: 60, right: 60, top: 820, opacity: t}}>
        <div style={{...fino, fontSize: 32}}>Tus eventos del año</div>
        <div style={{...gordo, fontSize: 76, color: SALMON, marginTop: 6}}>Distinción COMAEM</div>
        <div style={{...fino, marginTop: 10}}>La primera universidad privada en recibirla.</div>
        <div style={{marginTop: 30, display: 'flex', justifyContent: 'center', gap: 50}}>
          {['Congreso de Derecho', 'Las ofrendas'].map((e, i) => {
            const q = tw(f, [124 + i * 10, 140 + i * 10], [0, 1], ease.out);
            return (
              <div key={e} style={{opacity: q, transform: `translateY(${(1 - q) * 20}px)`, fontFamily: F.sans, fontWeight: 900, fontSize: 40, letterSpacing: -1, color: '#fff'}}>
                <span style={{color: 'rgba(255,255,255,0.55)', fontWeight: 600, marginRight: 12}}>{i + 2}</span>
                {e}
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 5. "Química" con corazón iridiscente (aprobado así por el cliente)
// ---------------------------------------------------------------------------
const P5 = 210;
const CORAZON = 'M0,-60 C0,-110 -70,-130 -100,-90 C-140,-40 -100,20 0,100 C100,20 140,-40 100,-90 C70,-130 0,-110 0,-60 Z';
const Corazon: React.FC<{p: number}> = ({p}) => {
  const f = useCurrentFrame();
  const flota = Math.sin(f / 18) * 14;
  const gira = Math.sin(f / 40) * 18;
  const g = f * 3;
  return (
    <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: p}}>
      <defs>
        <linearGradient id="iri" gradientTransform={`rotate(${g % 360} 0.5 0.5)`}>
          <stop offset="0" stopColor="#35D49A" />
          <stop offset="0.3" stopColor="#3E9BF2" />
          <stop offset="0.55" stopColor="#7B5BFF" />
          <stop offset="0.8" stopColor="#FF5A6E" />
          <stop offset="1" stopColor="#FF9A3D" />
        </linearGradient>
        <linearGradient id="lado" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#FF5A6E" />
          <stop offset="0.5" stopColor="#B53A2A" />
          <stop offset="1" stopColor="#3A1A6B" />
        </linearGradient>
        <radialGradient id="brillo" cx="35%" cy="25%" r="40%">
          <stop offset="0" stopColor="#fff" stopOpacity={0.75} />
          <stop offset="1" stopColor="#fff" stopOpacity={0} />
        </radialGradient>
      </defs>
      <g transform={`translate(${W / 2} ${H / 2 - 40 + flota}) scale(${2.6 * (0.8 + 0.2 * p)} ${2.6 * (0.8 + 0.2 * p) * Math.cos((gira * Math.PI) / 180) ** 0.3}) rotate(${gira * 0.3})`}>
        {/* grosor: capas desplazadas hacia abajo */}
        {Array.from({length: 14}).map((_, i) => (
          <path key={i} d={CORAZON} transform={`translate(0 ${14 - i})`} fill="url(#lado)" opacity={0.9} />
        ))}
        {[0, 4, 8].map((k) => (
          <path key={`l${k}`} d={CORAZON} transform={`translate(0 ${k})`} fill="none" stroke="#FF8A5A" strokeOpacity={0.5} strokeWidth={1.2} />
        ))}
        <path d={CORAZON} fill="url(#iri)" style={{filter: 'drop-shadow(0 0 18px rgba(123,91,255,0.6))'}} />
        <path d={CORAZON} fill="url(#brillo)" />
      </g>
    </svg>
  );
};
const Quimica: React.FC = () => {
  const f = useCurrentFrame();
  const c = tw(f, [70, 96], [0, 1], ease.back);
  return (
    <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 45%, #4A2FB8 0%, #241462 40%, ${NEGRO} 80%)`}}>
      <div style={{position: 'absolute', left: 80, right: 80, top: 560}}>
        <Txt at={6} hasta={66} style={{...gordo, fontSize: 74, color: MENTA}}>Tú y Westhill tuvieron química</Txt>
        <Txt at={20} hasta={66} style={{...fino, marginTop: 16}}>Entonces, ¿cuál es tu estatus?</Txt>
      </div>
      <Corazon p={c} />
      <div style={{position: 'absolute', left: 80, right: 80, top: 160}}>
        <Txt at={96} style={{...fino, fontSize: 30}}>Tu estatus universitario</Txt>
        <Txt at={104} style={{...gordo, fontSize: 92, color: LIMA, marginTop: 6}}>Comprometido</Txt>
      </div>
      <div style={{position: 'absolute', left: 110, right: 110, top: 1060}}>
        <Txt at={120} style={{...fino}}>con tu futuro, desde el primer día de clases hasta el último examen.</Txt>
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------

// ---------------------------------------------------------------------------
// 6. Tu año en números (cifras redondeadas "más de…": confirmar con el cliente)
// ---------------------------------------------------------------------------
// [encabezado, número, texto, color, prefijo, remate con humor (opcional)]
const CIFRAS: [string, number, string, string, string, string?][] = [
  ['Bien hecho', 300, 'trabajos entregados', LILA, '+'],
  ['Buen trabajo', 400, 'horas de clase', MENTA, '+'],
  ['Sin miedo', 40, 'exámenes presentados', LIMA, '+'],
  ['Tomaste', 800, 'fotos del pizarrón', SALMON, '+', '…y nunca copiaste ninguna.'],
  ['Estudiaste', 10, 'minutos antes de cada examen', LILA, '', '(y no venía nada de lo que estudiaste)'],
  ['Y además', 15, 'eventos vividos en el campus', MENTA, '+'],
];
const CIFRA = 96;
const P_CIFRAS = 50 + CIFRAS.length * CIFRA + 10;
const Cifras: React.FC = () => {
  const f = useCurrentFrame();
  const intro = 1 - tw(f, [40, 50], [0, 1]);
  const i = Math.max(0, Math.min(CIFRAS.length - 1, Math.floor((f - 50) / CIFRA)));
  const lf = f - 50 - i * CIFRA;
  const [enc, n, txt, col, pre, remate] = CIFRAS[i];
  const c = Math.round(interpolate(lf, [4, 40], [0, n], {...clamp, easing: ease.out}));
  const sale = i < CIFRAS.length - 1 ? tw(lf, [CIFRA - 8, CIFRA], [0, 1], ease.in) : 0;
  const golpe = 1 + 0.06 * Math.max(0, 1 - Math.abs(lf - 42) / 10);
  return (
    <AbsoluteFill style={{background: NEGRO}}>
      <Termico diagonal="abajo" paleta="fuego" fuerza={0.9} bajar={340} />
      <div style={{position: 'absolute', left: 80, right: 80, top: 520, opacity: intro}}>
        <Txt at={4} style={{...gordo, fontSize: 76, color: LILA}}>Tu año en números</Txt>
        <Txt at={14} style={{...fino, marginTop: 14}}>Lo que hiciste en 2026 cuenta.</Txt>
      </div>
      {f >= 50 && (
        <div style={{position: 'absolute', left: 60, right: 60, top: 400, textAlign: 'center', opacity: tw(lf, [0, 10], [0, 1]) * (1 - sale)}}>
          <div style={{...fino, fontSize: 34}}>{enc}</div>
          {/* el número entra desenfocado, se enfoca y queda con resplandor de su color */}
          <div style={{...gordo, fontSize: 230, lineHeight: 1, color: col, marginTop: 10, transform: `scale(${golpe})`, filter: `blur(${(1 - tw(lf, [0, 16], [0, 1], ease.out)) * 14}px)`, textShadow: `0 0 24px ${col}AA, 0 0 70px ${col}66, 0 0 140px ${col}33`}}>{pre}{c}</div>
          <div style={{...gordo, fontSize: 52, color: '#fff', marginTop: 16, opacity: tw(lf, [18, 30], [0, 1]), filter: `blur(${(1 - tw(lf, [18, 30], [0, 1])) * 8}px)`, textShadow: '0 0 20px rgba(255,255,255,0.35)'}}>{txt}</div>
          {remate && <div style={{...fino, fontSize: 36, marginTop: 22, color: 'rgba(255,255,255,0.8)', fontStyle: 'italic', opacity: tw(lf, [46, 58], [0, 1]), transform: `translateY(${(1 - tw(lf, [46, 58], [0, 1], ease.out)) * 16}px)`}}>{remate}</div>}
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 9. Final (como el del original): arcos que florecen + banderín y "2026" que entran desenfocados y se enfocan,
//    "Uf, qué año / Ahora disfruta de tu momento de gloria." y la tarjeta resumen "Tu 2026 en Westhill".
// ---------------------------------------------------------------------------
const P_FINAL = 330;
const Final: React.FC = () => {
  const f = useCurrentFrame();
  const arcos = tw(f, [0, 30], [0, 1], ease.out);
  const enfoque = tw(f, [8, 30], [0, 1], ease.out);
  const salLogo = tw(f, [78, 92], [0, 1], ease.in);
  const uf = f >= 92 && f < 182;
  const salUf = tw(f, [170, 182], [0, 1], ease.in);
  const card = tw(f, [184, 210], [0, 1], ease.out);
  const fila = (n: number, t: string) => (
    <div key={t} style={{fontFamily: F.sans, fontWeight: 700, fontSize: 20, lineHeight: 1.35, color: '#fff', whiteSpace: 'nowrap'}}>
      <span style={{color: 'rgba(255,255,255,0.6)', marginRight: 8}}>{n}</span>
      {t}
    </div>
  );
  const col = (titulo: string, items: string[]) => (
    <div style={{flex: 1}}>
      <div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 18, color: 'rgba(255,255,255,0.7)', marginBottom: 6}}>{titulo}</div>
      {items.map((t, i) => fila(i + 1, t))}
    </div>
  );
  return (
    <AbsoluteFill style={{background: NEGRO}}>
      <AbsoluteFill style={{opacity: arcos * (1 - 0.65 * card), transform: `scale(${1.2 - 0.2 * arcos})`}}>
        <Termico arcos="ambos" />
      </AbsoluteFill>
      {/* logo "UW Wrapped" (como la portada) + 2026, entran desenfocados y se enfocan */}
      {f < 94 && (
        <AbsoluteFill style={{opacity: enfoque * (1 - salLogo), filter: `blur(${(1 - enfoque) * 22 + salLogo * 24}px)`, transform: `scale(${0.92 + 0.08 * enfoque + 0.06 * salLogo})`}}>
          <div style={{position: 'absolute', left: (W - (EM_UW + EM_GAP + EM_WR) * S_LOGO) / 2, top: 470, width: (EM_UW + EM_GAP + EM_WR) * S_LOGO, height: S_LOGO}}>
            <LogoUW entra={1} sale={1} curva={1} />
          </div>
          <div style={{position: 'absolute', left: 0, right: 0, top: 640}}>
            <Anio size={200} />
          </div>
        </AbsoluteFill>
      )}
      {uf && (
        <div style={{position: 'absolute', left: 80, right: 80, top: 600, opacity: 1 - salUf}}>
          <Txt at={96} style={{...gordo, fontSize: 70, color: LILA}}>Uf, qué año</Txt>
          <Txt at={112} style={{...fino, marginTop: 14}}>Ahora disfruta de tu momento de gloria.</Txt>
        </div>
      )}
      {/* tarjeta resumen */}
      {f >= 184 && (
        <>
          <div style={{position: 'absolute', left: 0, right: 0, top: 120, textAlign: 'center', ...fino, fontSize: 30, opacity: card}}>Tu 2026 en Westhill</div>
          <div style={{position: 'absolute', left: 170, width: 740, top: 180, height: 1000, borderRadius: 18, background: '#121212', boxShadow: '0 30px 80px rgba(0,0,0,0.7), 0 0 0 2px rgba(255,255,255,0.06)', overflow: 'hidden', opacity: card, transform: `translateY(${(1 - card) * 120}px) scale(${0.94 + 0.06 * card})`}}>
            {/* foto con marco térmico */}
            <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 470, overflow: 'hidden'}}>
              <div style={{position: 'absolute', inset: 0, background: 'conic-gradient(from 200deg at 50% 60%, #FF5A6E, #FF9A3D, #CDF56E, #35D49A, #3FD3F0, #4B3BE8, #A99BFF, #FF5A6E)', filter: 'blur(18px)'}} />
              <div style={{position: 'absolute', left: 150, right: 150, top: 50, bottom: 30, borderRadius: 6, overflow: 'hidden', boxShadow: '0 10px 30px rgba(0,0,0,0.5)'}}>
                <Img src={staticFile('wrapped3d/final_grad.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 40%'}} />
              </div>
            </div>
            <div style={{position: 'absolute', left: 50, right: 40, top: 510, display: 'flex', gap: 24}}>
              {col('Top carreras', ['Medicina', 'Derecho UNAM', 'Psicología', 'Arquitectura', 'Cirujano Dentista'])}
              {col('Lugares favoritos', ['Sillones', 'Biblioteca', 'Alberca', 'Áreas verdes', 'Cafetería'])}
            </div>
            <div style={{position: 'absolute', left: 50, right: 40, top: 740, display: 'flex', gap: 24}}>
              <div style={{flex: 1}}>
                <div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 18, color: 'rgba(255,255,255,0.7)'}}>Días en Westhill</div>
                <div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 64, letterSpacing: -2, color: SALMON}}>{DIAS}</div>
              </div>
              <div style={{flex: 1}}>
                <div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 18, color: 'rgba(255,255,255,0.7)'}}>Evento del año</div>
                <div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 38, lineHeight: 1.05, letterSpacing: -1, color: SALMON, marginTop: 6}}>Distinción COMAEM</div>
              </div>
            </div>
            <div style={{position: 'absolute', left: 40, right: 40, bottom: 34, display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
              <Img src={obj('banderin')} style={{width: 60}} />
              <div style={{fontFamily: F.sans, fontWeight: 800, fontSize: 22, letterSpacing: 2, color: '#fff'}}>UW.EDU.MX</div>
            </div>
          </div>
          <div style={{position: 'absolute', left: 0, right: 0, top: 1215, textAlign: 'center', fontFamily: F.sans, fontWeight: 800, fontSize: 30, letterSpacing: 6, color: LILA, opacity: tw(f, [214, 230], [0, 1])}}>#SOMOSWESTHILL</div>
        </>
      )}
    </AbsoluteFill>
  );
};

const conGrano = (C: React.FC): React.FC => {
  const G: React.FC = () => (
    <AbsoluteFill>
      <C />
      <Grain opacity={0.1} />
    </AbsoluteFill>
  );
  return G;
};
// en el orden del carrusel
const DIAPOS_BASE: {id: string; c: React.FC; dur: number}[] = [
  {id: 'Wrapped-01-Portada', c: Portada, dur: P1},
  {id: 'Wrapped-02-Dias', c: Contador, dur: P2},
  {id: 'Wrapped-03-Edad', c: Edad, dur: P3},
  {id: 'Wrapped-04-TopCarreras', c: Top, dur: P4},
  {id: 'Wrapped-05-Lugares', c: Cartas, dur: P_CARTAS},
  {id: 'Wrapped-06-Numeros', c: Cifras, dur: P_CIFRAS},
  {id: 'Wrapped-07-Eventos', c: Cuadricula, dur: P6},
  {id: 'Wrapped-08-Quimica', c: Quimica, dur: P5},
  {id: 'Wrapped-09-Final', c: Final, dur: P_FINAL},
];
export const DIAPOS_SP = DIAPOS_BASE.map((d) => ({...d, c: conGrano(d.c)}));
const DESLIZA = 12;
export const WRAPPED_SP_FRAMES = DIAPOS_SP.reduce((a, d) => a + d.dur, 0);
const Deslizar: React.FC<{dur: number; entra: boolean; sale: boolean; children: React.ReactNode}> = ({dur, entra, sale, children}) => {
  const f = useCurrentFrame();
  const e = entra ? tw(f, [0, DESLIZA], [0, 1], ease.inOut) : 1;
  const s = sale ? tw(f, [dur, dur + DESLIZA], [0, 1], ease.inOut) : 0;
  return <AbsoluteFill style={{transform: `translateX(${(1 - e) * W - s * W}px)`}}>{children}</AbsoluteFill>;
};
export const WrappedSPPreview: React.FC = () => {
  let t = 0;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {DIAPOS_SP.map((d, i) => {
        const from = t;
        t += d.dur;
        const C = d.c;
        return (
          <Sequence key={d.id} from={from} durationInFrames={d.dur + (i < DIAPOS_SP.length - 1 ? DESLIZA : 0)}>
            <Deslizar dur={d.dur} entra={i > 0} sale={i < DIAPOS_SP.length - 1}>
              <C />
            </Deslizar>
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
export const WRAPPED_SP_W = W;
export const WRAPPED_SP_H = H;
// (el logo de la universidad se agregará en la portada final)
export const _logo = () => <Img src={staticFile('logos/logo_westhill_blanco_total.png')} />;

// ---------------------------------------------------------------------------
// Teaser para historias (9:16): suspenso, "algo se está preparando". El UW se asoma, el Wrapped sale borroso y se
// apaga con una falla; al final "Muy pronto" térmico. Mismo lenguaje que la portada del carrusel.
// ---------------------------------------------------------------------------
const HS = 1920;
export const WTEASER_FRAMES = 390;
const azar = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
/** parpadeos de las ondas, como si algo intentara encenderse */
const PARPADEOS: [number, number, number][] = [[8, 13, 0.35], [52, 55, 0.22], [128, 133, 0.3], [178, 182, 0.45], [238, 246, 0.6]];
const fallaEn = (f: number) => {
  // ventanas de falla (glitch)
  const v: [number, number][] = [[52, 58], [128, 134], [226, 250]];
  return v.some(([a, b]) => f >= a && f < b) ? 1 : 0;
};
const Falla: React.FC<{children: React.ReactNode}> = ({children}) => {
  const f = useCurrentFrame();
  const g = fallaEn(f);
  const dx = g ? (azar(f) - 0.5) * 40 : 0;
  return (
    <div style={{position: 'absolute', inset: 0, transform: `translateX(${dx}px)`, filter: g ? `drop-shadow(${6 + azar(f + 3) * 8}px 0 0 rgba(255,60,110,0.8)) drop-shadow(${-6 - azar(f + 7) * 8}px 0 0 rgba(63,211,240,0.8))` : undefined}}>
      {children}
      {g ? <div style={{position: 'absolute', left: 0, right: 0, top: 300 + azar(f + 1) * 1300, height: 14 + azar(f + 2) * 60, background: 'rgba(255,255,255,0.08)', backdropFilter: 'invert(0.15)'}} /> : null}
    </div>
  );
};
export const WrappedTeaser: React.FC = () => {
  const f = useCurrentFrame();
  // ondas térmicas: parpadeos y al final florecen
  const parpadeo = PARPADEOS.reduce((m, [a, b, o]) => Math.max(m, interpolate(f, [a, a + 1, b - 1, b], [0, o, o * 0.6, 0], clamp)), 0);
  const flor = tw(f, [262, 300], [0, 1], ease.out);
  const ondas = Math.max(parpadeo, flor);
  // latido de luz al centro
  const latido = (t: number) => interpolate(f, [t, t + 3, t + 16], [0, 1, 0], clamp);
  const pulso = Math.max(latido(0), latido(26), latido(100), latido(118));
  // logo: UW se asoma (196–212), se recorre y el Wrapped sale borroso; se apaga con falla
  const entra = tw(f, [194, 212], [0, 1], ease.out);
  const mueve = tw(f, [214, 234], [0, 1], ease.inOut);
  const sale = tw(f, [220, 244], [0, 1], ease.out);
  const apaga = tw(f, [244, 252], [0, 1], ease.in);
  const wU = EM_UW * S_LOGO;
  const total = (EM_UW + EM_GAP + EM_WR) * S_LOGO;
  const xFinal = (W - total) / 2;
  const dx = interpolate(mueve, [0, 1], [(W - wU) / 2 - xFinal, 0]);
  const escU = interpolate(mueve, [0, 1], [1.8, 1]) * (1.08 - 0.08 * entra);
  const destello = interpolate(f, [258, 263, 285], [0, 1, 0], clamp);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {/* el fondo térmico es de 1080×1350: se escala para cubrir el 9:16 */}
      <div style={{position: 'absolute', left: 0, top: (HS - H) / 2, width: W, height: H, transform: `scale(${(HS / H) * (1.15 - 0.15 * flor)})`, opacity: ondas}}>
        <Termico arcos="ambos" fuerza={0.35 + 0.65 * Math.max(flor, parpadeo)} />
      </div>
      <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 50%, rgba(75,59,232,0.55) 0%, rgba(53,212,154,0.18) 22%, rgba(0,0,0,0) 45%)', opacity: pulso * 0.8 * (1 - flor)}} />
      <Falla>
        {/* 1. Algo se está preparando… */}
        <div style={{position: 'absolute', left: 90, right: 90, top: 820}}>
          <Txt at={16} hasta={74} style={{...gordo, fontSize: 72, color: '#fff'}}>Algo se está</Txt>
          <Txt at={24} hasta={74} style={{...gordo, fontSize: 72, color: LILA}}>preparando…</Txt>
        </div>
        {/* 2. Llevamos todo el año tomando nota */}
        <div style={{position: 'absolute', left: 90, right: 90, top: 820}}>
          <Txt at={80} hasta={136} style={{...fino, fontSize: 40, color: 'rgba(255,255,255,0.8)'}}>Llevamos todo el año</Txt>
          <Txt at={88} hasta={136} style={{...gordo, fontSize: 80, color: MENTA, marginTop: 6}}>tomando nota.</Txt>
        </div>
        {/* 3. Tus clases. Tus lugares. Tus momentos. */}
        <div style={{position: 'absolute', left: 90, right: 90, top: 760}}>
          <Txt at={142} hasta={188} style={{...gordo, fontSize: 64, color: '#fff'}}>Tus clases.</Txt>
          <Txt at={152} hasta={188} style={{...gordo, fontSize: 64, color: SALMON, marginTop: 8}}>Tus lugares.</Txt>
          <Txt at={162} hasta={188} style={{...gordo, fontSize: 64, color: LIMA, marginTop: 8}}>Tus momentos.</Txt>
        </div>
        {/* 4. el logo se asoma: Wrapped sale pero no se deja ver */}
        {f >= 190 && f < 254 && (
          <div style={{position: 'absolute', left: xFinal, top: HS / 2 - S_LOGO / 2, width: total, height: S_LOGO, transformOrigin: `${wU / 2}px 50%`, transform: `translateX(${dx}px) scale(${escU * (1 + 0.08 * apaga)})`, opacity: 1 - apaga, filter: apaga > 0 ? `blur(${apaga * 20}px)` : undefined}}>
            <LogoUW entra={entra} sale={sale} curva={tw(f, [226, 250], [0, 1], ease.inOut)} velo={1} />
          </div>
        )}
      </Falla>
      <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 50%, rgba(255,255,255,0.9) 0%, rgba(241,255,196,0.6) 14%, rgba(53,212,154,0.3) 30%, rgba(0,0,0,0) 58%)', opacity: destello, mixBlendMode: 'screen'}} />
      {/* 5. Muy pronto */}
      {f >= 262 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 760}}>
          <Txt at={266} style={{...fino, fontSize: 36, color: 'rgba(255,255,255,0.85)'}}>Tu año en Westhill</Txt>
          <Txt at={272} style={{display: 'flex', justifyContent: 'center', marginTop: 10}}>
            <TextoTermico
              w={1000}
              h={230}
              curva={70}
              dibuja={(ctx) => {
                ctx.font = `900 150px ${F.wrap}`;
                espaciado(ctx, LS * 150);
                ctx.textAlign = 'center';
                ctx.textBaseline = 'alphabetic';
                ctx.fillStyle = '#fff';
                ctx.fillText('Muy pronto', 500, 115 + 52);
              }}
            />
          </Txt>
          <Txt at={296} style={{...gordo, fontSize: 48, color: LILA, marginTop: 30}}>¿Listo para verlo?</Txt>
        </div>
      )}
      <Txt at={320} style={{position: 'absolute', left: 0, right: 0, top: 1290, ...fino, fontSize: 28, letterSpacing: 4, color: "rgba(255,255,255,0.7)"}}>MANTENTE ATENTO</Txt>
      <Grain opacity={0.12} />
      {/* sonido: latidos, parpadeos, subida y golpe */}
      <Sfx at={0} name="latido" volume={0.7} />
      <Sfx at={100} name="latido" volume={0.6} />
      <Sfx at={8} name="ref_flicker" volume={0.35} />
      <Sfx at={52} name="ref_flicker_b" volume={0.35} />
      <Sfx at={128} name="ref_flicker_v2" volume={0.35} />
      <Sfx at={178} name="ref_flicker_v3" volume={0.4} />
      <Sfx at={192} name="riser" volume={0.45} />
      <Sfx at={220} name="whoosh" volume={0.35} />
      <Sfx at={238} name="ref_digital" volume={0.4} />
      <Sfx at={258} name="impact" volume={0.6} />
      <Sfx at={262} name="down_bass" volume={0.5} />
    </AbsoluteFill>
  );
};
export const TEASER_H = HS;
