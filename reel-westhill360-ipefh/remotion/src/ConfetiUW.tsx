import React from 'react';
import {random, useVideoConfig} from 'remotion';

// ---------------------------------------------------------------------------
// Estallido de confeti, líneas y serpentinas en verde, amarillo y azul Westhill, que nace del centro (del año).
// `f` = cuadros desde el estallido. `capa`: 'atras' va detrás del texto; 'frente' son pocos papelitos, siempre a los lados.
// ---------------------------------------------------------------------------
const TONOS = [
  ['#2BAE66', '#1C7F49'], // verde
  ['#F2C230', '#B98D12'], // amarillo
  ['#55AEFF', '#2B7CCB'], // azul
];
const K = 3; // freno del aire
const r = (s: string, a = 0, b = 1) => a + (b - a) * random(`uw27-${s}`);
const vuelo = (v: number, t: number) => (v / K) * (1 - Math.exp(-K * t));
const cae = (g: number, t: number) => g * (t - (1 - Math.exp(-K * t)) / K);

export const ConfetiUW: React.FC<{f: number; capa: 'atras' | 'frente'}> = ({f, capa}) => {
  const {fps, width: W, height: H} = useVideoConfig();
  if (f < 0) return null;
  const t = f / fps;
  const cx = W / 2, cy = H / 2;
  const piezas: React.ReactNode[] = [];

  const papel = (id: string, x: number, y: number, esc: number, c: number, borde = 0) => {
    const w = r(id + 'w', 13, 24) * esc, h = r(id + 'h', 20, 36) * esc;
    const giro = r(id + 'a', 0, 360) + t * r(id + 'va', -260, 260);
    const vuelta = Math.cos(r(id + 'q', 0, 6.28) + t * r(id + 'vq', 6, 13));
    const color = TONOS[c][vuelta > 0 ? 0 : 1];
    const forma = r(id + 'f');
    return (
      <g key={id} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${giro.toFixed(1)}) scale(1 ${Math.max(0.12, Math.abs(vuelta)).toFixed(3)})`} opacity={borde || undefined}>
        {forma < 0.24 ? <circle r={w * 0.55} fill={color} /> : <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={1.5} fill={color} />}
      </g>
    );
  };

  if (capa === 'atras') {
    // líneas: rayos que salen disparados del año
    const n = 30;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + r(`l${i}a`, -0.06, 0.06);
      const p = Math.min(1, Math.max(0, (t - r(`l${i}d`, 0, 0.06)) / r(`l${i}t`, 0.55, 0.8)));
      if (p <= 0 || p >= 1) continue;
      const e = (u: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, u)), 3);
      const largo = r(`l${i}r`, 330, 640);
      const base = 1 / Math.hypot(Math.cos(a) / 250, Math.sin(a) / 165); // óvalo alrededor del texto
      const d0 = base + largo * e(p * 1.25 - 0.25), d1 = base + largo * e(p * 1.7);
      piezas.push(<line key={`l${i}`} x1={cx + Math.cos(a) * d0} y1={cy + Math.sin(a) * d0} x2={cx + Math.cos(a) * d1} y2={cy + Math.sin(a) * d1} stroke={TONOS[i % 3][0]} strokeWidth={r(`l${i}g`, 6, 11) * (1 - p * 0.5)} strokeLinecap="round" />);
    }
    // serpentinas: cintas onduladas que se estiran y luego caen
    const m = 15;
    for (let i = 0; i < m; i++) {
      const s = `s${i}`;
      const a = (i / m) * Math.PI * 2 + r(s + 'a', -0.16, 0.16) - Math.PI / 2;
      const v = r(s + 'v', 1700, 3300), g = r(s + 'g', 300, 480);
      const amp = r(s + 'm', 16, 32), ondas = r(s + 'o', 3, 5), cola = r(s + 'c', 0.42, 0.62);
      const N = 56;
      const pts: string[] = [];
      for (let j = 0; j <= N; j++) {
        const u = j / N;
        const vel = v * (1 - cola * (1 - u));
        const tj = Math.max(0, t - (1 - u) * 0.1);
        const o = amp * Math.min(1, t * 2.4) * (0.45 + 0.55 * (1 - u)) * Math.sin(u * ondas * Math.PI * 2 - t * 5 + i);
        const x = cx + vuelo(Math.cos(a) * vel, tj) - Math.sin(a) * o + Math.sin(t * 1.6 + i + u * 2) * 22 * t;
        const y = cy + vuelo(Math.sin(a) * vel * 1.15, tj) + Math.cos(a) * o + cae(g * (1 + 0.25 * u), tj);
        pts.push(`${j ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`);
      }
      piezas.push(<path key={s} d={pts.join('')} fill="none" stroke={TONOS[i % 3][0]} strokeWidth={r(s + 'w', 7, 11)} strokeLinecap="round" strokeLinejoin="round" />);
    }
    // confeti del estallido
    for (let i = 0; i < 170; i++) {
      const id = `c${i}`;
      const a = r(id + 'an', 0, Math.PI * 2), v = 900 + 4100 * Math.sqrt(r(id + 'v'));
      const x = cx + vuelo(Math.cos(a) * v * 0.72, t) + Math.sin(t * r(id + 's', 1.5, 3.2) + i) * 26 * Math.min(1, t);
      const y = cy + vuelo(Math.sin(a) * v - 500, t) + cae(r(id + 'g', 240, 520), t);
      piezas.push(papel(id, x, y, Math.min(1, 0.4 + t * 4), i % 3));
    }
    // lluvia que sigue cayendo desde arriba
    for (let i = 0; i < 70; i++) {
      const id = `n${i}`;
      const tn = t - r(id + 'd', 0.5, 3);
      if (tn < 0) continue;
      piezas.push(papel(id, r(id + 'x', -20, W + 20) + Math.sin(tn * 2 + i) * 30, -40 + tn * r(id + 'g', 420, 720), 0.95, i % 3));
    }
  } else {
    for (let i = 0; i < 14; i++) {
      const id = `f${i}`;
      const lado = i % 2 ? 1 : -1;
      const x = cx + lado * vuelo(r(id + 'v', 1050, 1750), t) + Math.sin(t * 2 + i) * 20;
      const y = cy + vuelo(r(id + 'u', -3600, 700), t) + cae(r(id + 'g', 420, 760), t);
      if (Math.abs(x - cx) < 290 && t < 0.4) continue;
      piezas.push(papel(id, x, y, r(id + 'e', 1.9, 2.8), i % 3, 0.95));
    }
  }
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0, filter: capa === 'frente' ? 'blur(3px)' : undefined}}>
      {piezas}
    </svg>
  );
};
