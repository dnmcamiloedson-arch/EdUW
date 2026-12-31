import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {F} from './theme';
import MURAL from './mural.json';

// ---------------------------------------------------------------------------
// Mural de fotos del año (réplica de la edición del reel de referencia, 12.5 s a 30 fps):
// la cámara avanza a velocidad constante; fondo (campus) y «2026» están lejos y crecen despacio; las fotos nacen
// cerca del centro con un destello blanco, crecen y salen por las orillas. Al final queda el título y aparece el gracias.
// Medidas de la referencia: ancho de foto = A/(T−t), nace 1 cada 1/6 s con 8% del ancho y llegaría a la cámara en
// 5.2 s; el título pasa de 5.8% a 13% del ancho; última foto a los 6.6 s; cámara se detiene a los 10.3 s;
// Cierre propio (a pedido): «gracias» entra suave, el título se disuelve en el logo y todo (imagen y música) se funde a negro.
// Fotos y fondo: python3 scripts/mural_fotos.py <carpeta> <fondo>. Canción: public/mural/cancion_larga.wav (scripts/mural_cancion_larga.py).
// ---------------------------------------------------------------------------
export const MURAL_F = 510; // 17 s
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const hh = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

const VIDA = 5.2; // s desde que nace hasta la cámara
const CADA = 1 / 6; // s entre fotos
const T_ULTIMA = 5.9; // la referencia llega a 6.6; un poco antes para que todas salgan antes del gracias
const T_FRENA = 9.5;
const T_ALTO = 10.4;
const T_GRACIAS = 10.6; // entrada suave del gracias (1.2 s)
const T_LOGO = 13.1; // el título se va y entra el logo
const T_FUERA = 15.7; // fundido final, hasta el último cuadro
const suave = {...clamp, easing: Easing.inOut(Easing.cubic)};
const llega = {...clamp, easing: Easing.out(Easing.cubic)};
const LOGO_AR = 1591 / 639;

/** avance de la cámara (en segundos a velocidad 1): constante y frena suave al final */
const avance = (t: number) => {
  if (t <= T_FRENA) return t;
  const d = T_ALTO - T_FRENA;
  const u = Math.min(1, (t - T_FRENA) / d);
  return T_FRENA + d * (u - (u * u) / 2);
};
const S_FIN = avance(99);

type Puesto = {nace: number; x: number; y: number; foto: number; tam: number};
/** posiciones al nacer, en fracciones del cuadro respecto al título; en anillo, alternando lados para no encimarse */
const PUESTOS: Puesto[] = [];
{
  const n0 = Math.ceil((VIDA - 0.9) / CADA); // las que ya venían volando en el primer cuadro
  const total = n0 + Math.floor(T_ULTIMA / CADA);
  for (let i = 0; i < total; i++) {
    const ang = i * 2.39996 + (hh(i + 5) - 0.5) * 0.5;
    const r = 0.8 + 0.42 * hh(i + 77);
    PUESTOS.push({nace: (i - n0) * CADA, x: Math.cos(ang) * r, y: Math.sin(ang) * r, foto: i, tam: 0.88 + 0.3 * hh(i + 31)});
  }
}

export type MuralProps = {anio?: string; gracias?: string; fondo?: string; oscuro?: number; logo?: string; foco?: [number, number]; music?: boolean};
export const MuralAnual: React.FC<MuralProps> = ({anio = '2026', gracias = 'THANK YOU', fondo = 'mural/fondo.jpg', oscuro = 0.36, logo = 'logos/logo_westhill_institute_blanco.png', foco = [0.505, 0.4], music = true}) => {
  const f = useCurrentFrame();
  const {fps, width: W, height: H} = useVideoConfig();
  const vertical = H > W;
  const t = f / fps;
  const s = avance(t);
  const fin = MURAL_F / fps;
  const fuera = interpolate(t, [T_FUERA, fin - 0.1], [1, 0], suave);
  const gr = interpolate(t, [T_GRACIAS, T_GRACIAS + 1.2], [0, 1], suave);
  const tituloFuera = interpolate(t, [T_LOGO, T_LOGO + 0.7], [1, 0], suave);
  const lg = interpolate(t, [T_LOGO + 0.4, T_LOGO + 1.5], [0, 1], suave);
  const lgEsc = interpolate(t, [T_LOGO + 0.4, fin], [0.94, 1.02], llega);
  const deriva = 1 + 0.035 * interpolate(t, [T_ALTO - 0.5, fin], [0, 1], {...clamp, easing: Easing.inOut(Easing.quad)}); // el campus no se queda congelado
  const cx = W / 2;
  const cy = H * 0.463;
  // fondo y título: misma profundidad, 8.31 s más allá de donde se detiene la cámara
  const lejos = 8.31 / (S_FIN + 8.31 - s); // 1 al final, ~0.45 al inicio
  const lejos0 = 8.31 / (S_FIN + 8.31);
  const bgEsc = 1 + (lejos / lejos0 - 1) * (vertical ? 0.5 : 1); // cubre el cuadro al inicio y crece desde ahí (en vertical menos, para no perder las columnas)
  // el punto «foco» de la imagen queda detrás del título (hasta donde deja sin descubrir orillas)
  const bw = Math.max(W, H * MURAL.fondo);
  const bh = bw / MURAL.fondo;
  const bx = Math.min(0, Math.max(W - bw, cx - foco[0] * bw));
  const by = Math.min(0, Math.max(H - bh, cy - foco[1] * bh));
  const anchoTitulo = (vertical ? 0.36 : 0.13) * W;
  const anchoLogo = (vertical ? 0.62 : 0.3) * W;
  // foto al nacer y radio del anillo
  const w0 = (vertical ? 0.19 : 0.083) * W;
  const rx = (vertical ? 0.27 : 0.155) * W;
  const ry = (vertical ? 0.19 : 0.17) * H;
  const N = MURAL.fotos.length;
  const visibles = PUESTOS.map((p, i) => ({...p, i}))
    .filter((p) => t >= p.nace && p.nace + VIDA - t > 0.35)
    .map((p) => {
      const k = VIDA / (p.nace + VIDA - t); // las fotos no frenan: salen todas
      const foto = MURAL.fotos[p.foto % N];
      const ar = Math.max(0.72, Math.min(1.78, foto.ar));
      const w = w0 * p.tam * Math.sqrt(ar / 1.6) * k;
      const h = w / ar;
      return {...p, foto, k, w, h, x: cx + p.x * rx * k, y: cy + p.y * ry * k};
    })
    .filter((p) => p.x + p.w / 2 > -10 && p.x - p.w / 2 < W + 10 && p.y + p.h / 2 > -10 && p.y - p.h / 2 < H + 10)
    .sort((a, b) => a.k - b.k);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={{overflow: 'hidden', opacity: fuera}}>
<Img src={staticFile(fondo)} style={{position: 'absolute', left: bx, top: by, width: bw, height: bh, maxWidth: 'none', transformOrigin: `${cx - bx}px ${cy - by}px`, transform: `scale(${bgEsc * deriva})`}} />
        <AbsoluteFill style={{background: `rgba(10,12,20,${oscuro + 0.16 * lg})`}} />
        {/* título, detrás de las fotos (igual que en la referencia) */}
        <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, transformOrigin: `${cx}px ${cy}px`, transform: `scale(${lejos})`, opacity: tituloFuera, color: '#fff', textAlign: 'center', filter: 'drop-shadow(0 4px 14px rgba(0,0,0,0.35))'}}>
          <div style={{position: 'absolute', left: 0, right: 0, top: cy, transform: 'translateY(-50%)', fontFamily: F.recta, fontWeight: 800, fontSize: anchoTitulo * 0.44, letterSpacing: '-0.035em', lineHeight: 1}}>{anio}</div>
          {gr > 0 && <div style={{opacity: gr, transform: `translateY(${(1 - gr) * anchoTitulo * 0.07}px)`, position: 'absolute', left: 0, right: 0, top: cy + anchoTitulo * 0.2, fontFamily: F.display, fontSize: anchoTitulo * 0.262, letterSpacing: '-0.01em', lineHeight: 1.15}}>{gracias}</div>}
        </div>
        {lg > 0 && (
          <Img
            src={staticFile(logo)}
            style={{position: 'absolute', width: anchoLogo, height: anchoLogo / LOGO_AR, left: cx - anchoLogo / 2, top: cy - anchoLogo / LOGO_AR / 2, opacity: lg, transform: `scale(${lgEsc})`, filter: 'drop-shadow(0 6px 22px rgba(0,0,0,0.4))'}}
          />
        )}
        {visibles.map((p) => {
          const l = t - p.nace;
          const blanco = p.nace <= 0 ? 0 : interpolate(l, [0.06, 0.4], [1, 0], clamp);
          return (
            <div key={p.i} style={{position: 'absolute', left: 0, top: 0, width: p.w, height: p.h, transform: `translate(${p.x - p.w / 2}px, ${p.y - p.h / 2}px)`, overflow: 'hidden'}}>
              <Img src={staticFile(`mural/${p.foto.f}`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
              {blanco > 0 && <AbsoluteFill style={{background: '#fff', opacity: blanco}} />}
            </div>
          );
        })}
      </AbsoluteFill>
      {music && <Audio src={staticFile('mural/cancion_larga.wav')} volume={(k) => interpolate(k / fps, [T_FUERA - 0.6, fin - 0.1], [1, 0], suave)} />}
    </AbsoluteFill>
  );
};
