import React, {useLayoutEffect, useRef} from 'react';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {ease, F, tw} from './theme';

// ---------------------------------------------------------------------------
// Intro navideña (16:9) para el mensaje con nieve: fondo rojo, logo Westhill Institute.
// Dos propuestas: 'fuego' (cohete + fuego artificial dorado que revela el logo, como en graduados)
//                 'luces' (aro de lucecitas que se encienden una a una alrededor del logo)
// ---------------------------------------------------------------------------
export const INTRO_W = 1920;
export const INTRO_H = 1080;
export const INTRO_FRAMES = 150;
const W = INTRO_W;
const H = INTRO_H;
const CX = 960;
const CY = 500;
const LOGO_W = 860;
const LOGO = 'logos/logo_westhill_institute_blanco.png'; // Westhill Institute (blanco, transparente)
const LOGO_AR = 639 / 1591;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const hh = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const c01 = (x: number) => Math.max(0, Math.min(1, x));
const ORO = '255,208,128';
const BLA = '255,248,232';
const CHA = '255,228,170';

type Variante = 'fuego' | 'luces';
const T = {
  fuego: {logo: 36, texto: 88},
  luces: {logo: 62, texto: 92},
};

/** puntos del aro de luces: elipse con leve festón (como una guirnalda) */
const N_FOCOS = 58;
const aro = (u: number): [number, number] => {
  const a = -Math.PI / 2 + u * Math.PI * 2;
  const fest = 1 + 0.035 * Math.cos(u * Math.PI * 2 * 12);
  return [CX + Math.cos(a) * 700 * fest, CY - 10 + Math.sin(a) * 300 * fest];
};

const Lienzo: React.FC<{v: Variante}> = ({v}) => {
  const f = useCurrentFrame();
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const ctx = ref.current?.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, W, H);

    // bokeh cálido de fondo (sube despacio)
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 30; i++) {
      const r = 30 + hh(i * 3.1) * 110;
      const x = hh(i * 1.7) * W;
      const y = ((hh(i * 2.3) * (H + 300) - f * (0.4 + hh(i) * 0.8)) % (H + 300) + H + 300) % (H + 300) - 150;
      const a = (0.05 + hh(i * 5.5) * 0.1) * tw(f, [0, 20], [0, 1]);
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(${i % 3 ? ORO : CHA},${a})`);
      g.addColorStop(0.7, `rgba(${ORO},${a * 0.6})`);
      g.addColorStop(1, `rgba(${ORO},0)`);
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }

    if (v === 'fuego') {
      const tb = 30; // explosión
      if (f < tb) {
        // cohete subiendo con estela
        const pos = (k: number): [number, number] => {
          const c = 1 - Math.pow(1 - c01(k), 2.2);
          return [CX + 50 * Math.pow(1 - c, 1.5), H + 40 + (CY - H - 40) * c];
        };
        const k = f / tb;
        const [hx, hy] = pos(k);
        const [cx, cy] = pos(k - 0.22);
        const g = ctx.createLinearGradient(cx, cy, hx, hy);
        g.addColorStop(0, 'rgba(255,190,110,0)');
        g.addColorStop(1, 'rgba(255,248,228,1)');
        ctx.strokeStyle = g;
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(hx, hy);
        ctx.stroke();
        const halo = ctx.createRadialGradient(hx, hy, 0, hx, hy, 70);
        halo.addColorStop(0, 'rgba(255,244,214,0.8)');
        halo.addColorStop(1, 'rgba(255,200,120,0)');
        ctx.fillStyle = halo;
        ctx.fillRect(hx - 70, hy - 70, 140, 140);
        for (let j = 0; j < 40; j++) {
          const kk = k - j * 0.012;
          if (kk < 0) break;
          const [sx, sy] = pos(kk);
          ctx.fillStyle = `rgba(255,214,150,${0.7 * (1 - j / 40)})`;
          ctx.beginPath();
          ctx.arc(sx + (hh(j * 2.1 + f * 1.3) - 0.5) * (6 + j * 0.7), sy + j * 1.4 * hh(j + f), 1.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      // explosión principal + dos secundarias
      const estallidos = [
        {t0: tb, x: CX, y: CY, n: 520, vel: 820, esc: 1},
        {t0: 70, x: 360, y: 250, n: 160, vel: 320, esc: 0.55},
        {t0: 82, x: 1580, y: 230, n: 160, vel: 320, esc: 0.55},
      ];
      estallidos.forEach((e, ie) => {
        const t = f - e.t0;
        if (t < 0) return;
        if (t < 12) {
          const fl = ctx.createRadialGradient(e.x, e.y, 0, e.x, e.y, 260 * e.esc);
          fl.addColorStop(0, `rgba(255,245,220,${0.85 * (1 - t / 12)})`);
          fl.addColorStop(1, 'rgba(255,200,120,0)');
          ctx.fillStyle = fl;
          ctx.fillRect(e.x - 300, e.y - 300, 600, 600);
        }
        for (let i = 0; i < e.n; i++) {
          const s = i + ie * 1000;
          const vida = 70 + hh(s * 1.9) * 45;
          if (t > vida) continue;
          const ang = hh(s * 3.3) * Math.PI * 2;
          const vel = e.vel * (0.35 + 0.65 * Math.sqrt(hh(s * 7.7)));
          const pos = (tt: number): [number, number] => {
            const d = (1 - Math.exp(-4.2 * c01(tt / 55))) / (1 - Math.exp(-4.2));
            const uu = tt / 110;
            return [e.x + Math.cos(ang) * vel * d * 0.85, e.y + Math.sin(ang) * vel * d * 0.85 + 260 * e.esc * uu * uu];
          };
          const u = t / vida;
          const parpadeo = t > 26 && hh(s * 2.7 + f * 0.53) < 0.35 ? 0.15 : 1;
          const a = (u < 0.45 ? 1 : 1 - (u - 0.45) / 0.55) * parpadeo * 0.85;
          if (a < 0.03) continue;
          const [hx, hy] = pos(t);
          const [qx, qy] = pos(Math.max(0, t - (t < 24 ? 5 : 2)));
          ctx.strokeStyle = `rgba(${i % 5 === 0 ? BLA : i % 5 === 1 ? CHA : ORO},${a})`;
          ctx.lineWidth = 1.6 * (e.esc + 0.3);
          ctx.beginPath();
          ctx.moveTo(qx, qy);
          ctx.lineTo(hx, hy);
          ctx.stroke();
        }
      });
    } else {
      // aro de lucecitas: el cable se dibuja y los focos se encienden en secuencia
      const dib = tw(f, [4, 56], [0, 1], ease.inOut);
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = 'rgba(48,8,10,0.55)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let k = 0; k <= 240 * dib; k++) {
        const [x, y] = aro(k / 240);
        if (k === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < N_FOCOS; i++) {
        const u = i / N_FOCOS;
        if (u > dib) continue;
        const on = f - (4 + u * 52);
        const pop = on < 6 ? 1 + 0.8 * (1 - on / 6) : 1;
        const tw2 = 0.78 + 0.22 * Math.sin(f * 0.18 + i * 1.7);
        const [x, y] = aro(u);
        const col = i % 4 === 3 ? ORO : CHA;
        const r = 46 * pop;
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, `rgba(${BLA},${0.95 * tw2})`);
        g.addColorStop(0.12, `rgba(${col},${0.8 * tw2})`);
        g.addColorStop(0.4, `rgba(${col},${0.18 * tw2})`);
        g.addColorStop(1, `rgba(${col},0)`);
        ctx.fillStyle = g;
        ctx.fillRect(x - r, y - r, r * 2, r * 2);
      }
    }

    // destellos alrededor del logo cuando ya está
    ctx.globalCompositeOperation = 'lighter';
    const tl = T[v].logo;
    for (let i = 0; i < 26; i++) {
      const t0 = tl + 14 + hh(i * 4.1) * 70;
      const t = (f - t0) % 46;
      if (f < t0 || t > 22) continue;
      const a = Math.sin((t / 22) * Math.PI);
      const x = CX + (hh(i * 1.3) - 0.5) * 1000;
      const y = CY + (hh(i * 2.9) - 0.5) * 420;
      const L = 10 + 14 * hh(i * 6.1);
      ctx.strokeStyle = `rgba(${BLA},${0.85 * a})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(x - L * a, y);
      ctx.lineTo(x + L * a, y);
      ctx.moveTo(x, y - L * a);
      ctx.lineTo(x, y + L * a);
      ctx.stroke();
    }

    // nieve suave (conecta con el video)
    ctx.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 110; i++) {
      const r = 1.6 + hh(i * 9.1) * 3.4;
      const vy = 40 + r * 18;
      const y = ((hh(i * 2.2) * (H + 40) + (vy * f) / 30) % (H + 40)) - 20;
      const x = (hh(i * 4.4) * W + 22 * Math.sin(f / 30 * (0.6 + hh(i)) + i)) % W;
      ctx.fillStyle = `rgba(255,255,255,${0.35 + 0.5 * hh(i * 3.7)})`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }, [f, v]);
  return <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0}} />;
};

const Logo: React.FC<{v: Variante}> = ({v}) => {
  const f = useCurrentFrame();
  const t0 = T[v].logo;
  const p = tw(f, [t0, t0 + 22], [0, 1], ease.out);
  const brillo = interpolate(f, [t0 + 24, t0 + 54], [-0.3, 1.3], clamp);
  const lh = LOGO_W * LOGO_AR;
  return (
    <div style={{position: 'absolute', left: CX - LOGO_W / 2, top: CY - lh / 2, width: LOGO_W, height: lh, opacity: p, transform: `scale(${0.86 + 0.14 * p})`, filter: `blur(${(1 - p) * 18}px) drop-shadow(0 0 ${26 + 20 * (1 - p)}px rgba(255,210,140,0.55))`}}>
      <Img src={staticFile(LOGO)} style={{width: '100%'}} />
      {/* barrido de brillo sobre el logo */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          WebkitMaskImage: `url(${staticFile(LOGO)})`,
          WebkitMaskSize: '100% 100%',
          background: `linear-gradient(110deg, transparent ${brillo * 100 - 18}%, rgba(255,226,160,0.95) ${brillo * 100}%, transparent ${brillo * 100 + 18}%)`,
        }}
      />
    </div>
  );
};

const Texto: React.FC<{v: Variante}> = ({v}) => {
  const f = useCurrentFrame();
  const t0 = T[v].texto;
  const p = tw(f, [t0, t0 + 20], [0, 1], ease.out);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: v === 'luces' ? 828 : 790, textAlign: 'center', opacity: p, transform: `translateY(${(1 - p) * 24}px)`, filter: `blur(${(1 - p) * 8}px)`}}>
      <span style={{fontFamily: F.script, fontSize: 118, color: '#FFE2A8', textShadow: '0 0 24px rgba(255,200,120,0.55), 0 4px 10px rgba(60,0,0,0.5)'}}>Felices fiestas</span>
    </div>
  );
};

export const IntroNavidad: React.FC<{variante: Variante; texto?: boolean}> = ({variante, texto = true}) => (
  <AbsoluteFill style={{background: 'radial-gradient(ellipse 75% 70% at 50% 46%, #C8102E 0%, #A10C22 38%, #6B0716 74%, #3E030C 100%)'}}>
    {/* brillo diagonal tipo terciopelo */}
    <AbsoluteFill style={{background: 'linear-gradient(120deg, rgba(255,255,255,0) 30%, rgba(255,190,190,0.07) 48%, rgba(255,255,255,0) 66%)'}} />
    <Lienzo v={variante} />
    <Logo v={variante} />
    {texto && <Texto v={variante} />}
  </AbsoluteFill>
);
