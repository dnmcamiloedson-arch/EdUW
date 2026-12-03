import React, {useLayoutEffect, useRef} from 'react';
import {AbsoluteFill, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {F, ease, tw} from './theme';

// ---------------------------------------------------------------------------
// Westhill 2026 Wrapped — MUESTRA DE ESTILO al estilo del Wrapped original de Spotify, en carrusel 4:5
// (1080×1350). Fondos "térmicos" iridiscentes generados como mapa de calor (campo de intensidad → paleta),
// arcos concéntricos arriba y abajo, cintas diagonales, tipografía gruesa en tonos pastel, números que cuentan,
// lista de top 5 y un corazón iridiscente 2.5D (provisional: el cliente pasará los objetos 3D).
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
  [0.0, hex('#121212')],
  [0.12, hex('#24124F')],
  [0.3, hex('#4B3BE8')],
  [0.48, hex('#3E9BF2')],
  [0.66, hex('#35D49A')],
  [0.82, hex('#B9EE62')],
  [1.0, hex('#FFF2A6')],
];
const FUEGO: Paleta = [
  [0.0, hex('#121212')],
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

type Modo = {arcos?: 'arriba' | 'abajo' | 'ambos'; diagonal?: 'arriba' | 'abajo' | 'ambas'; paleta?: 'termica' | 'fuego'; fuerza?: number};
const ESC = 4; // el campo se calcula a 1/4 y se escala (el desenfoque es parte del look)

/** Fondo térmico: arcos concéntricos que salen del borde y/o cintas diagonales, como mapa de calor */
const Termico: React.FC<Modo> = ({arcos, diagonal, paleta = 'termica', fuerza = 1}) => {
  const f = useCurrentFrame();
  const ref = useRef<HTMLCanvasElement>(null);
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
              const base = L === 0 ? 120 + x * 0.42 : H - 80 - (W - x) * 0.55;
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
  }, [f, arcos, diagonal, paleta, fuerza]);
  return <canvas ref={ref} width={W / ESC} height={H / ESC} style={{position: 'absolute', inset: 0, width: W, height: H, filter: 'blur(5px) saturate(1.15)'}} />;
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
// 1. Portada: arcos arriba y abajo, círculo iridiscente con UW y "Prepárate, Caracal"
// ---------------------------------------------------------------------------
const P1 = 165;
const Portada: React.FC = () => {
  const f = useCurrentFrame();
  const logo = tw(f, [6, 26], [0, 1], ease.back);
  const sale = tw(f, [62, 76], [0, 1], ease.in);
  const giro = f * 2;
  return (
    <AbsoluteFill style={{background: NEGRO}}>
      <Termico arcos="ambos" fuerza={interpolate(f, [0, 20], [0.4, 1], clamp)} />
      <div style={{position: 'absolute', left: W / 2 - 150, top: H / 2 - 150, width: 300, height: 300, borderRadius: '50%', background: `conic-gradient(from ${giro}deg, #35D49A, #B9EE62, #FFF2A6, #3E9BF2, #4B3BE8, #35D49A)`, boxShadow: '0 0 60px rgba(185,238,98,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${logo * (1 - sale)})`, opacity: 1 - sale}}>
        <div style={{width: 250, height: 250, borderRadius: '50%', background: 'radial-gradient(circle at 35% 30%, rgba(255,255,255,0.35), rgba(0,0,0,0) 45%), #0B0B0B', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.sans, fontWeight: 900, fontSize: 120, letterSpacing: -4, backgroundClip: 'padding-box'}}>
          <span style={{backgroundImage: 'linear-gradient(160deg, #FFF2A6, #B9EE62 35%, #35D49A 55%, #3E9BF2 80%, #A99BFF)', WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent'}}>UW</span>
        </div>
      </div>
      <div style={{position: 'absolute', left: 80, right: 80, top: 600}}>
        <Txt at={78} style={{...gordo, fontSize: 70, color: LILA}}>Prepárate, Caracal</Txt>
        <Txt at={92} style={{...fino, marginTop: 16}}>Así vivimos el 2026 en Westhill</Txt>
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 2. Globo con contador
// ---------------------------------------------------------------------------
const P2 = 165;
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
const Contador: React.FC = () => {
  const f = useCurrentFrame();
  const g = tw(f, [0, 20], [0, 1], ease.out);
  const n = interpolate(f, [24, 90], [1100, 1234], {...clamp, easing: ease.out});
  return (
    <AbsoluteFill style={{background: NEGRO}}>
      <Termico arcos="ambos" fuerza={0.75} />
      <Globo p={g * (1 - 0.6 * tw(f, [24, 40], [0, 1]))} />
      <div style={{position: 'absolute', left: 60, right: 60, top: 560}}>
        <Txt at={22} style={{...gordo, fontSize: 150, color: LILA}}>{Math.round(n).toLocaleString('en-US')}</Txt>
        <Txt at={40} style={{...fino, marginTop: 10}}>personas vivieron Westhill este año</Txt>
        <Txt at={70} style={{...fino, marginTop: 30, color: '#fff', fontWeight: 700}}>Es tu turno.</Txt>
      </div>
      <Ejemplo />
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
  const n = Math.round(interpolate(f, [76, 130], [1, 25], {...clamp, easing: ease.out}));
  return (
    <AbsoluteFill style={{background: NEGRO}}>
      {fase2 ? <Termico arcos="ambos" /> : <Termico diagonal="abajo" paleta="fuego" fuerza={0.9} />}
      {!fase2 && (
        <div style={{position: 'absolute', left: 90, right: 90, top: 540}}>
          <Txt at={8} hasta={70} style={{...gordo, fontSize: 76, color: LILA}}>¿Qué edad tiene Westhill realmente?</Txt>
          <Txt at={24} hasta={70} style={{...fino, marginTop: 18}}>Nos referimos a su experiencia formando profesionistas</Txt>
        </div>
      )}
      {fase2 && (
        <div style={{position: 'absolute', left: 60, right: 60, top: 420}}>
          <Txt at={72} style={{...fino, fontSize: 34}}>Años formando profesionistas</Txt>
          <div style={{...gordo, fontSize: 420, lineHeight: 1, color: LILA, marginTop: -10, transform: `scale(${1 + 0.05 * Math.max(0, 1 - Math.abs(f - 132) / 12)})`}}>{n}</div>
          <Txt at={130} style={{...fino, marginTop: 6}}>Porque la experiencia también se nota en cada egresado.</Txt>
        </div>
      )}
      <Ejemplo />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 4. Top 5 en lista
// ---------------------------------------------------------------------------
const P4 = 180;
const TOP: [string, string, number][] = [
  ['Médico Cirujano', 'expw/IMG_4952', 0.3],
  ['Derecho', 'preguntas/a4', 3.0],
  ['Psicología', 'grad2/regina_psicologia', 2.0],
  ['Relaciones Internacionales', 'gastro/IMG_4801', 3.3],
  ['Enfermería', 'comaem/b16', 0.3],
];
const Mini: React.FC<{src: string; desde: number; d: number}> = ({src, desde, d}) => (
  <div style={{width: d, height: d, borderRadius: 6, overflow: 'hidden', flexShrink: 0, boxShadow: '0 6px 18px rgba(0,0,0,0.5)'}}>
    <OffthreadVideo src={staticFile(`proxies/${src}.mp4`)} startFrom={Math.round(desde * 30)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
  </div>
);
/** "2026" gigante relleno con el degradado térmico en movimiento */
const Anio: React.FC<{size: number}> = ({size}) => {
  const f = useCurrentFrame();
  return (
    <div style={{fontFamily: F.sans, fontWeight: 900, fontStyle: 'italic', fontSize: size, lineHeight: 0.9, letterSpacing: -6, textAlign: 'center', backgroundImage: `linear-gradient(${110 + Math.sin(f / 30) * 20}deg, #FF5A6E 0%, #FF9A3D 18%, #3FD3F0 38%, #4B3BE8 55%, #121212 62%, #3E9BF2 74%, #35D49A 88%, #CDF56E 100%)`, backgroundSize: '200% 100%', backgroundPosition: `${(f * 1.5) % 200}% 0`, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', filter: 'drop-shadow(0 0 20px rgba(63,211,240,0.35))'}}>2026</div>
  );
};
const Top: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: NEGRO}}>
      <Termico diagonal="ambas" paleta="fuego" fuerza={0.95} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(18,18,18,0) 15%, rgba(18,18,18,0.92) 30%, rgba(18,18,18,0.92) 80%, rgba(18,18,18,0) 92%)'}} />
      <div style={{position: 'absolute', left: 80, right: 80, top: 200}}>
        <Txt at={4} style={{...gordo, fontSize: 52, color: SALMON, textAlign: 'center'}}>Tus top carreras</Txt>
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
                  {i === 0 && <div style={{fontFamily: F.sans, fontWeight: 500, fontSize: 24, color: 'rgba(255,255,255,0.6)', marginTop: 4}}>La más elegida por los nuevos caracales</div>}
                </div>
                <span style={{fontFamily: F.sans, fontWeight: 900, fontSize: 30, color: i === 0 ? '#fff' : SALMON}}>▸</span>
              </div>
            );
          })}
        </div>
      </div>
      <Ejemplo />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 4b. Cuadrícula de momentos que se apaga y deja uno: "Tu evento del año"
// ---------------------------------------------------------------------------
const P6 = 200;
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
      <div style={{position: 'absolute', left: 80, right: 80, top: 840, opacity: t}}>
        <div style={{...fino, fontSize: 32}}>Tu evento del año</div>
        <div style={{...gordo, fontSize: 76, color: SALMON, marginTop: 6}}>Distinción COMAEM</div>
        <div style={{...fino, marginTop: 14}}>La primera universidad privada en recibirla.</div>
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 5. "Química" con corazón iridiscente 2.5D (provisional hasta tener el 3D)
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
export const DIAPOS_SP: {id: string; c: React.FC; dur: number}[] = [
  {id: 'WrappedSP-1', c: Portada, dur: P1},
  {id: 'WrappedSP-2', c: Contador, dur: P2},
  {id: 'WrappedSP-3', c: Edad, dur: P3},
  {id: 'WrappedSP-4', c: Top, dur: P4},
  {id: 'WrappedSP-6', c: Cuadricula, dur: P6},
  {id: 'WrappedSP-5', c: Quimica, dur: P5},
];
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
