import React from 'react';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {F, ease, tw} from './theme';

// ---------------------------------------------------------------------------
// Cortinilla "Comida de fin de año" — Universidad Westhill, 1920×1080 (misma idea que CortinillaInstitute).
// Se anima el diseño del cliente a partir de sus capas 4K (public/universidad, preparadas con
// scripts/prep_cortinilla_universidad.py) y se cambia sólo el texto: portada + 10 frases en español (12 s c/u).
// Todo el movimiento ambiental es periódico dentro de la duración total, así el video hace loop sin brincos.
// Intro (12 s): el logo se enciende al centro con rayos, estalla en chispas, sube a su lugar y la escena se arma
// pieza por pieza; al final del loop la escena se desarma para volver a la intro sin brinco.
// Extras: nieve en 3 profundidades (con orilla azul para que se vea en proyector), destellos dorados que
// titilan sobre los trazos, brillo que recorre los trazos dorados y el logo, estrella que late, sierras con
// paralaje suave, pinos que se mecen, neblina a ras de piso y West saluda con la pata en cada frase.
// ---------------------------------------------------------------------------
const W = 1920;
const H = 1080;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const AZUL = '#163852';
export const T_FRASE_UW = 360;
/** *texto* = cursiva (como "de fin de año" en el diseño) */
export const FRASES_UW = [
  null, // portada: el diseño original
  '*Gracias* por cada clase, cada consejo y cada día.',
  'Detrás de cada logro estudiantil *hay un gran equipo.*',
  '*Su compromiso* hace la diferencia.',
  'Lo que logramos este año, *lo logramos juntos.*',
  '*Gracias* por dejar huella en nuestros estudiantes.',
  'Cada esfuerzo de este año *valió la pena.*',
  '*Enseñar* es sembrar futuro.',
  'Hoy celebramos *todo lo que construimos.*',
  'Por un *2027* lleno de nuevas metas.',
  '*Vestigia Nulla Retrorsum:* siempre hacia adelante.',
];
/** intro de 12 s (logo al centro y la escena se arma) antes de la portada */
export const T_INTRO_UW = 360;
export const CORTINILLA_UW_FRAMES = T_INTRO_UW + FRASES_UW.length * T_FRASE_UW; // 4320 = 144 s
const TOTAL = CORTINILLA_UW_FRAMES;

const CAPAS = {
  '02_Acuarela_azul_cielo_superior': [0.0,0.0,1920,482],
  '03_Sierras_y_valle_en_acuarela': [0.0,579.0,1920,501],
  '04_Nieve_primer_plano': [0.0,833.5,1920,246],
  '05_Pinares_nevados_derecha': [1361.5,432.0,558,478],
  '06_Pinares_nevados_izquierda': [0.0,709.5,542,233],
  '07_Trazos_y_destellos_dorados_nieve': [0.0,845.0,1920,235],
  '07_Trazos_y_destellos_dorados_nieve_puntos': [[1755.8,920.0,3.0],[1793.2,921.9,3.0],[1738.7,931.5,4.0],[1774.1,932.9,5.0],[1713.1,934.3,3.0],[1683.1,946.1,3.0],[1034.8,960.0,3.0],[591.6,963.5,1.5],[947.3,967.4,3.0],[1526.6,970.6,5.5],[564.6,969.5,2.5],[1201.5,969.0,1.5],[1564.5,972.1,1.5],[1258.7,974.2,2.0],[1307.5,974.4,1.5],[519.5,976.8,1.5],[535.7,978.5,4.5],[1506.0,978.4,3.0],[1675.1,978.2,3.0],[1251.0,977.8,2.5],[1475.5,983.2,5.0],[1421.9,984.3,6.0],[1234.0,985.0,2.5],[1389.2,987.5,2.0],[1564.8,988.3,2.0],[1342.5,990.4,3.5],[1370.6,990.5,2.5],[503.1,991.7,3.0],[1278.0,991.8,3.5],[527.9,992.4,1.5],[238.0,995.4,4.0],[677.2,998.0,4.5],[482.2,998.2,2.0],[1457.4,999.4,5.5],[1426.2,999.9,2.0],[1352.6,1007.0,5.0],[635.2,1007.4,3.0],[471.5,1011.1,9.5],[654.8,1009.1,3.0],[440.2,1013.9,4.0],[1469.4,1013.5,2.5],[68.7,1016.4,1.5],[613.2,1017.8,3.0],[586.3,1020.1,5.0],[364.7,1021.8,7.0],[258.4,1022.8,3.5],[627.5,1026.5,2.5],[547.8,1027.1,3.5],[282.2,1032.0,8.0],[430.0,1030.0,3.5],[674.0,1028.8,1.5],[335.9,1030.4,3.5],[399.4,1032.1,3.0],[243.9,1032.8,2.5],[1373.2,1037.1,5.0],[205.6,1039.4,4.0],[523.2,1042.0,4.0],[368.3,1043.4,5.5],[601.3,1042.7,4.0],[311.0,1047.2,3.5],[336.4,1050.1,3.5],[315.9,1053.7,4.0],[481.5,1056.2,3.5],[517.0,1057.0,1.5],[391.4,1060.4,3.5],[426.5,1071.0,2.5]],
  '08_Trazos_y_destellos_dorados_cielo': [0.0,0.0,1906,330],
  '08_Trazos_y_destellos_dorados_cielo_puntos': [[849.8,22.1,3.0],[908.6,21.5,2.5],[259.9,23.6,2.0],[871.8,23.5,2.0],[916.2,24.6,4.0],[840.1,34.8,3.5],[888.7,36.1,5.5],[829.8,52.9,4.0],[1514.9,56.6,3.5],[797.2,57.1,3.5],[776.2,64.8,3.0],[752.5,73.8,1.5],[1609.9,74.9,3.5],[1646.8,78.0,2.5],[803.7,79.5,3.5],[414.4,86.3,1.5],[385.4,87.8,2.5],[1459.5,89.9,5.0],[1547.9,95.5,6.5],[353.3,95.4,1.5],[1600.3,104.0,5.0],[336.8,106.8,2.0],[508.0,108.0,2.5],[558.1,108.4,2.5],[483.9,108.8,2.0],[458.6,114.2,1.5],[491.3,116.7,3.5],[234.7,120.4,1.5],[539.5,122.7,3.0],[449.8,123.9,2.0],[302.7,127.8,2.0],[432.0,128.5,2.5],[1633.2,130.8,3.0],[1610.9,136.1,2.0],[432.2,137.0,1.5],[1888.6,139.2,4.0],[419.0,141.6,2.0],[475.7,145.0,3.5],[189.2,147.4,2.5],[320.1,148.0,7.0],[1632.6,149.2,3.5],[1587.5,153.5,4.5],[220.6,157.0,1.5],[137.5,177.0,1.5],[342.7,177.7,2.0],[324.9,180.9,4.0],[284.0,188.3,3.5],[310.2,190.4,3.0],[339.0,197.0,2.5],[280.9,199.5,3.5],[88.0,199.0,1.5],[238.7,201.3,2.0],[1894.9,212.0,2.5],[1835.8,213.7,3.5],[176.5,215.1,7.0],[261.8,213.5,2.0],[1820.5,217.8,2.0],[246.5,220.0,6.5],[206.1,223.1,3.0],[1886.7,226.8,3.0],[1817.8,229.4,2.5],[1775.9,233.2,5.0],[148.7,233.3,3.0],[131.9,236.8,2.0],[1854.7,240.3,3.5],[1871.2,239.8,2.0],[104.4,245.4,3.5],[1857.3,259.2,8.5],[1883.5,258.2,2.0],[115.9,266.6,5.5],[1792.3,270.5,5.0],[66.1,280.9,2.5],[105.8,282.3,3.0],[1831.3,282.5,3.5],[1869.1,285.3,5.0],[1859.7,298.6,2.5],[62.2,300.4,3.5],[1854.9,309.6,2.5],[1826.8,311.6,2.0]],
  '09_Estrella_de_Navidad': [1655.5,12.5,222,194],
  '10_Filete_dorado_derecho': [1178.5,641.0,96,2],
  '11_Filete_dorado_izquierdo': [645.0,641.0,96,2],
  '12_Agradecimiento_segunda_linea': [476.0,527.0,966,46],
  '13_Agradecimiento_primera_linea': [415.0,466.5,1092,47],
  '14_Firma_Universidad_Westhill': [772.0,626.5,376,28],
  '15_Titulo_de_fin_de_ano': [843.5,316.0,704,124],
  '16_Titulo_Comida': [375.5,317.0,432,94],
  'caracal_mano': [998.0,760.5,50,54],
  'caracal_cuerpo': [849.0,701.0,249,343],
  'caracal_pivote_mano': [1021.44,812.16],
  'caracal_pies': [960.0,1036.8],
  '18_Logo_de_Universidad_Westhill': [704.0,49.5,512,206],
} as const;
type Clave = keyof typeof CAPAS;
const src = (n: string) => staticFile(`universidad/${n}.png`);

/** seno periódico: `periodo` divide a TOTAL (4320 = 2⁵·3³·5) para que el loop cierre perfecto */
const onda = (f: number, periodo: number, fase = 0) => Math.sin((2 * Math.PI * f) / periodo + fase);
const hh = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const PERIODOS = [90, 120, 180, 216, 360];

const Capa: React.FC<{n: Clave; style?: React.CSSProperties}> = ({n, style}) => {
  const [x, y, w, h] = CAPAS[n] as readonly number[];
  return <Img src={src(n)} style={{position: 'absolute', left: x, top: y, width: w, height: h, ...style}} />;
};
/** brillo diagonal que recorre la forma de una capa (máscara = la misma imagen) */
const Barrido: React.FC<{n: Clave; p: number; fuerza?: number; ancho?: number}> = ({n, p, fuerza = 0.75, ancho = 14}) => {
  const [x, y, w, h] = CAPAS[n] as readonly number[];
  if (p <= 0 || p >= 1) return null;
  const m = `url(${src(n)})`;
  const c = -30 + p * 160;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, WebkitMaskImage: m, maskImage: m, WebkitMaskSize: '100% 100%', maskSize: '100% 100%', background: `linear-gradient(110deg, rgba(255,250,230,0) ${c - ancho}%, rgba(255,246,214,${fuerza}) ${c}%, rgba(255,250,230,0) ${c + ancho}%)`, mixBlendMode: 'screen'}} />
  );
};

/** nieve en 3 profundidades; núcleo blanco con orilla azul hielo para que se vea sobre el papel claro */
const Nieve: React.FC<{n: number; tam: [number, number]; periodos: number[]; desenfoque: number; alfa: number; semilla: number; cristales?: number}> = ({n, tam, periodos, desenfoque, alfa, semilla, cristales = 0}) => {
  const f = useCurrentFrame() % TOTAL;
  return (
    <AbsoluteFill style={{filter: desenfoque ? `blur(${desenfoque}px)` : undefined}}>
      {Array.from({length: n}).map((_, i) => {
        const k = semilla + i * 7;
        const P = periodos[i % periodos.length];
        const t = (hh(k) + f / P) % 1;
        const y = t * (H + 60) - 30;
        const x = hh(k + 1) * W + 30 * onda(f, P / 2, hh(k + 2) * 6) + 12 * onda(f, P / 6, k);
        const r = tam[0] + hh(k + 3) * (tam[1] - tam[0]);
        const a = alfa * (0.75 + 0.25 * hh(k + 4));
        if (cristales && hh(k + 5) < cristales) {
          const s = r * 2.6;
          return (
            <svg key={i} width={s * 2} height={s * 2} viewBox="-12 -12 24 24" style={{position: 'absolute', left: x - s, top: y - s, opacity: a, transform: `rotate(${(f * 360) / P + hh(k) * 360}deg)`, filter: 'drop-shadow(0 1px 1.5px rgba(22,56,82,0.45))'}}>
              {[0, 60, 120].map((g) => (
                <g key={g} transform={`rotate(${g})`} stroke="#4F86C6" strokeWidth={1.7} strokeLinecap="round">
                  <line x1={0} y1={-10} x2={0} y2={10} />
                  <line x1={0} y1={-6} x2={-3} y2={-9} />
                  <line x1={0} y1={-6} x2={3} y2={-9} />
                  <line x1={0} y1={6} x2={-3} y2={9} />
                  <line x1={0} y1={6} x2={3} y2={9} />
                </g>
              ))}
              <circle r={1.8} fill="#FFFFFF" />
            </svg>
          );
        }
        return <div key={i} style={{position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: '50%', background: 'radial-gradient(circle at 40% 38%, #FFFFFF 0%, #FFFFFF 38%, #CFE1F3 62%, #8FB2D6 100%)', opacity: a, boxShadow: '0 0 0 1px rgba(79,134,198,0.55), 0 2px 4px rgba(22,56,82,0.35)'}} />;
      })}
    </AbsoluteFill>
  );
};

/** destellos de 4 puntas */
const Destello: React.FC<{x: number; y: number; s: number; a: number; color?: string}> = ({x, y, s, a, color = '#FFFFFF'}) =>
  a <= 0.01 ? null : (
    <svg width={s * 2} height={s * 2} viewBox="-10 -10 20 20" style={{position: 'absolute', left: x - s, top: y - s, opacity: a, filter: `drop-shadow(0 0 ${s / 3}px ${color})`}}>
      <path d="M0 -10 L1.6 -1.6 L10 0 L1.6 1.6 L0 10 L-1.6 1.6 L-10 0 L-1.6 -1.6 Z" fill={color} />
    </svg>
  );

/** los puntitos dorados del diseño titilan: un resplandor y, de vez en cuando, una estrellita */
const Chispas: React.FC<{puntos: readonly (readonly number[])[]; semilla: number}> = ({puntos, semilla}) => {
  const f = useCurrentFrame() % TOTAL;
  return (
    <>
      {puntos.map(([x, y, s], i) => {
        const P = PERIODOS[(i + semilla) % 5];
        const v = Math.max(0, onda(f, P, hh(i + semilla) * 6.28));
        const r = 4 + s * 1.6 * v;
        const estrella = hh(i + semilla + 3) < 0.35;
        return (
          <React.Fragment key={i}>
            <div style={{position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: '50%', background: `radial-gradient(circle, rgba(255,236,170,${0.8 * v}) 0%, rgba(226,180,80,${0.35 * v}) 40%, rgba(226,180,80,0) 72%)`}} />
            {estrella && <Destello x={x} y={y} s={6 + s} a={v ** 5} color="#E9B949" />}
          </React.Fragment>
        );
      })}
    </>
  );
};

const BrillosNieve: React.FC = () => {
  const f = useCurrentFrame() % TOTAL;
  return (
    <>
      {Array.from({length: 34}).map((_, i) => {
        const P = PERIODOS[i % 5];
        const v = Math.max(0, onda(f, P, hh(i + 80) * 6.28));
        const x = 40 + hh(i + 81) * (W - 80);
        const y = 930 + hh(i + 82) * 130;
        return <Destello key={i} x={x} y={y} s={5 + hh(i + 83) * 7} a={v ** 6} color="#FFFFFF" />;
      })}
    </>
  );
};
/** neblina de nieve que corre a ras de piso */
const Neblina: React.FC = () => {
  const f = useCurrentFrame() % TOTAL;
  return (
    <>
      {[0, 1, 2].map((i) => {
        const x = ((hh(i + 90) + f / 2160) % 1) * (W + 900) - 600;
        return <div key={i} style={{position: 'absolute', left: x, top: 880 + i * 30, width: 760, height: 120, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(255,255,255,0.6) 0%, rgba(255,255,255,0) 70%)', filter: 'blur(10px)', opacity: 0.7}} />;
      })}
    </>
  );
};

/** parte la frase en palabras; *texto* = cursiva. Letra por letra para que la puntuación quede pegada a su palabra */
const partir = (texto: string) => {
  const palabras: {p: string; it: boolean}[] = [];
  let it = false;
  let actual = '';
  let actualIt = false;
  for (const ch of texto) {
    if (ch === '*') {
      it = !it;
      continue;
    }
    if (ch === ' ') {
      if (actual) palabras.push({p: actual, it: actualIt});
      actual = '';
      continue;
    }
    if (!actual) actualIt = it;
    actual += ch;
  }
  if (actual) palabras.push({p: actual, it: actualIt});
  return palabras;
};

/** frase con palabras que entran una por una (desenfoque + subida) y salen juntas; luego un brillo dorado la recorre */
const Frase: React.FC<{texto: string; lf: number}> = ({texto, lf}) => {
  const palabras = partir(texto);
  const largo = texto.replace(/\*/g, '').length;
  const tam = largo <= 26 ? 112 : largo <= 40 ? 96 : 86;
  const sale = tw(lf, [T_FRASE_UW - 30, T_FRASE_UW - 6], [0, 1], ease.in);
  const caja: React.CSSProperties = {position: 'absolute', left: 280, right: 280, top: 300, height: 290, display: 'flex', alignItems: 'center', justifyContent: 'center'};
  const letra: React.CSSProperties = {fontFamily: F.serif, fontWeight: 400, fontSize: tam, lineHeight: 1.1, textAlign: 'center', textWrap: 'balance' as React.CSSProperties['textWrap']};
  const b = tw(lf, [120, 190], [0, 1], ease.inOut);
  const c = -20 + b * 140;
  const mascara = `linear-gradient(105deg, transparent ${c - 12}%, #000 ${c}%, transparent ${c + 12}%)`;
  const envoltura: React.CSSProperties = {...caja, opacity: 1 - sale, filter: sale > 0 ? `blur(${sale * 12}px)` : undefined, transform: `translateY(${-sale * 14}px)`};
  return (
    <>
      <div style={envoltura}>
        <div style={{...letra, color: AZUL}}>
          {palabras.map(({p, it}, i) => {
            const q = tw(lf, [14 + i * 4, 34 + i * 4], [0, 1], ease.out);
            return (
              <span key={i} style={{display: 'inline-block', fontStyle: it ? 'italic' : 'normal', marginRight: tam * 0.26, opacity: q, transform: `translateY(${(1 - q) * 22}px) scale(${0.96 + 0.04 * q})`, filter: q < 0.98 ? `blur(${(1 - q) * 9}px)` : undefined}}>
                {p}
              </span>
            );
          })}
        </div>
      </div>
      {b > 0 && b < 1 && (
        // copia dorada de la frase, visible sólo donde pasa el brillo
        <div style={{...envoltura, WebkitMaskImage: mascara, maskImage: mascara}}>
          <div style={{...letra, color: '#D8A94A', textShadow: '0 0 14px rgba(255,214,120,0.8)'}}>
            {palabras.map(({p, it}, i) => (
              <span key={i} style={{display: 'inline-block', fontStyle: it ? 'italic' : 'normal', marginRight: tam * 0.26}}>
                {p}
              </span>
            ))}
          </div>
        </div>
      )}
    </>
  );
};
/** portada: las capas originales del título y el agradecimiento, reveladas con un barrido suave */
const TituloOriginal: React.FC<{lf: number}> = ({lf}) => {
  const a = tw(lf, [10, 52], [0, 1], ease.inOut);
  const b = tw(lf, [26, 68], [0, 1], ease.inOut);
  const c = tw(lf, [56, 90], [0, 1], ease.out);
  const d = tw(lf, [66, 100], [0, 1], ease.out);
  const sale = tw(lf, [T_FRASE_UW - 30, T_FRASE_UW - 6], [0, 1], ease.in);
  const mascara = (p: number) => `linear-gradient(90deg, #000 ${p * 120 - 20}%, transparent ${p * 120}%)`;
  const sube = (p: number): React.CSSProperties => ({opacity: p, transform: `translateY(${(1 - p) * 16}px)`, filter: p < 0.98 ? `blur(${(1 - p) * 6}px)` : undefined});
  return (
    <div style={{position: 'absolute', inset: 0, opacity: 1 - sale, filter: sale > 0 ? `blur(${sale * 12}px)` : undefined, transform: `translateY(${-sale * 14}px)`}}>
      <Capa n="16_Titulo_Comida" style={{WebkitMaskImage: mascara(a), maskImage: mascara(a), filter: a < 0.98 ? `blur(${(1 - a) * 6}px)` : undefined}} />
      <Capa n="15_Titulo_de_fin_de_ano" style={{WebkitMaskImage: mascara(b), maskImage: mascara(b), filter: b < 0.98 ? `blur(${(1 - b) * 6}px)` : undefined}} />
      <Barrido n="16_Titulo_Comida" p={tw(lf, [110, 170], [0, 1], ease.inOut)} fuerza={0.9} />
      <Barrido n="15_Titulo_de_fin_de_ano" p={tw(lf, [125, 190], [0, 1], ease.inOut)} fuerza={0.9} />
      <Capa n="13_Agradecimiento_primera_linea" style={sube(c)} />
      <Capa n="12_Agradecimiento_segunda_linea" style={sube(d)} />
    </div>
  );
};
/** brillitos dorados alrededor del texto cuando termina de entrar */
const BrillosTexto: React.FC<{lf: number}> = ({lf}) => (
  <>
    {Array.from({length: 9}).map((_, i) => {
      const t0 = 46 + i * 8;
      const a = interpolate(lf, [t0, t0 + 6, t0 + 22], [0, 1, 0], clamp);
      const x = 300 + hh(i + 120) * 1320;
      const y = 300 + (i % 2 ? 260 : 0) + hh(i + 121) * 30;
      return <Destello key={i} x={x} y={y} s={10 + hh(i + 122) * 10} a={a * 0.95} color="#E4C27A" />;
    })}
  </>
);

/** ráfaga de luz horizontal que cruza la zona del texto al entrar cada frase */
const Rafaga: React.FC<{lf: number}> = ({lf}) => {
  const p = tw(lf, [6, 40], [0, 1], ease.inOut);
  if (p <= 0 || p >= 1) return null;
  const x = -500 + p * (W + 1000);
  const a = Math.sin(Math.PI * p);
  return (
    <>
      <div style={{position: 'absolute', left: x - 450, top: 438, width: 900, height: 14, borderRadius: 7, background: 'linear-gradient(90deg, rgba(255,226,150,0), rgba(255,236,180,0.95), rgba(255,226,150,0))', filter: 'blur(3px)', opacity: a}} />
      <div style={{position: 'absolute', left: x - 260, top: 330, width: 520, height: 230, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(255,240,200,0.55) 0%, rgba(255,240,200,0) 70%)', opacity: a, mixBlendMode: 'screen'}} />
    </>
  );
};

/** chispas que salen disparadas desde un punto (explosión dorada) */
const Estallido: React.FC<{t: number; cx: number; cy: number; n: number; fuerza: number; semilla: number}> = ({t, cx, cy, n, fuerza, semilla}) => {
  if (t <= 0 || t > 90) return null;
  return (
    <>
      {Array.from({length: n}).map((_, i) => {
        const k = semilla + i * 3;
        const ang = hh(k) * Math.PI * 2;
        const vel = fuerza * (0.35 + 0.65 * hh(k + 1));
        const d = vel * (1 - Math.exp(-t / 16));
        const x = cx + Math.cos(ang) * d * 1.6;
        const y = cy + Math.sin(ang) * d + 0.02 * t * t * 0.4;
        const a = interpolate(t, [0, 4, 50 + 30 * hh(k + 2), 90], [0, 1, 0.6, 0], clamp);
        const s = 4 + hh(k + 3) * 9;
        return hh(k + 4) < 0.45 ? (
          <Destello key={i} x={x} y={y} s={s * 1.6} a={a} color="#F2C95E" />
        ) : (
          <div key={i} style={{position: 'absolute', left: x - s / 2, top: y - s / 2, width: s, height: s, borderRadius: '50%', background: 'radial-gradient(circle, #FFF6D8 0%, #E9B949 55%, rgba(233,185,73,0) 75%)', opacity: a}} />
        );
      })}
    </>
  );
};

/** polvo dorado que flota (bokeh pequeño) */
const Polvo: React.FC = () => {
  const f = useCurrentFrame() % TOTAL;
  return (
    <>
      {Array.from({length: 36}).map((_, i) => {
        const P = [1080, 1440, 2160][i % 3];
        const t = (hh(i + 300) + f / P) % 1;
        const y = H + 40 - t * (H + 80);
        const x = hh(i + 301) * W + 40 * onda(f, P / 4, i);
        const r = 2 + hh(i + 302) * 5;
        const a = (0.35 + 0.45 * (0.5 + 0.5 * onda(f, PERIODOS[i % 5], i))) * Math.sin(Math.PI * t);
        return <div key={i} style={{position: 'absolute', left: x - r * 2, top: y - r * 2, width: r * 4, height: r * 4, borderRadius: '50%', background: `radial-gradient(circle, rgba(242,201,94,${a}) 0%, rgba(242,201,94,${a * 0.4}) 30%, rgba(242,201,94,0) 70%)`}} />;
      })}
    </>
  );
};

/** rayos de luz que salen de la estrella y giran despacio */
const Rayos: React.FC<{cx: number; cy: number; a: number; r: number}> = ({cx, cy, a, r}) => {
  const f = useCurrentFrame() % TOTAL;
  if (a <= 0.01) return null;
  const giro = (f * 360) / TOTAL;
  const m = 'radial-gradient(circle, #000 0%, rgba(0,0,0,0.6) 30%, transparent 70%)';
  return (
    <div style={{position: 'absolute', left: cx - r, top: cy - r, width: r * 2, height: r * 2, borderRadius: '50%', opacity: a, transform: `rotate(${giro}deg)`, WebkitMaskImage: m, maskImage: m, background: 'repeating-conic-gradient(from 0deg, rgba(255,224,140,0.55) 0deg 4deg, rgba(255,224,140,0) 4deg 18deg)', mixBlendMode: 'screen'}} />
  );
};

/** estrella fugaz: cruza el cielo desde la estrella hacia la izquierda */
const Fugaz: React.FC<{t: number}> = ({t}) => {
  if (t <= 0 || t >= 36) return null;
  const p = t / 36;
  const x0 = 1600;
  const y0 = 90;
  const x = x0 - p * 1050;
  const y = y0 + p * 170;
  const a = Math.sin(Math.PI * p);
  const ang = (Math.atan2(170, -1050) * 180) / Math.PI;
  return (
    <>
      <div style={{position: 'absolute', left: x, top: y - 2, width: 260, height: 4, transformOrigin: '0 50%', transform: `rotate(${ang + 180}deg)`, background: 'linear-gradient(90deg, rgba(255,246,214,1), rgba(242,201,94,0.6) 30%, rgba(242,201,94,0))', borderRadius: 2, opacity: a, filter: 'drop-shadow(0 0 6px rgba(255,220,130,0.9))'}} />
      <Destello x={x} y={y} s={14} a={a} color="#FFF3C4" />
    </>
  );
};

// ---------------------------------------------------------------------------
// Intro: el logo se enciende al centro, estalla en chispas, sube a su lugar y la escena se arma
// ---------------------------------------------------------------------------
const LOGO_HD = staticFile('universidad/logo_hd.png');
const LogoIntro: React.FC<{f: number}> = ({f}) => {
  const [lx, ly, lw, lh] = CAPAS['18_Logo_de_Universidad_Westhill'] as readonly number[];
  const s0 = 1.75;
  const mueve = tw(f, [196, 252], [0, 1], ease.inOut);
  const w = lw * (s0 + (1 - s0) * mueve);
  const h = (w * lh) / lw;
  const cx = W / 2;
  const cy = 500 + (ly + lh / 2 - 500) * mueve;
  const icono = tw(f, [30, 86], [0, 1], ease.out);
  const texto = tw(f, [70, 112], [0, 1], ease.inOut);
  const lema = tw(f, [100, 128], [0, 1], ease.out);
  const corte = (a: number, b: number): React.CSSProperties => ({position: 'absolute', inset: 0, clipPath: `inset(${a}% 0 ${100 - b}% 0)`});
  const borde = (p: number) => `linear-gradient(90deg, #000 ${p * 120 - 14}%, transparent ${p * 120}%)`;
  const bordeV = (p: number) => `linear-gradient(0deg, #000 ${p * 120 - 18}%, transparent ${p * 120}%)`;
  const barrido = tw(f, [128, 176], [0, 1], ease.inOut);
  const c = -30 + barrido * 160;
  const m = `url(${LOGO_HD})`;
  return (
    <div style={{position: 'absolute', left: cx - w / 2, top: cy - h / 2, width: w, height: h}}>
      <div style={corte(0, 61)}>
        <Img src={LOGO_HD} style={{width: '100%', height: '100%', WebkitMaskImage: bordeV(icono), maskImage: bordeV(icono), filter: icono < 0.98 ? `blur(${(1 - icono) * 8}px)` : undefined}} />
      </div>
      <div style={corte(61, 81.3)}>
        <Img src={LOGO_HD} style={{width: '100%', height: '100%', WebkitMaskImage: borde(texto), maskImage: borde(texto)}} />
      </div>
      <div style={{...corte(81.3, 100), opacity: lema, transform: `translateY(${(1 - lema) * 10}px)`}}>
        <Img src={LOGO_HD} style={{width: '100%', height: '100%'}} />
      </div>
      {/* línea de luz en el borde del texto que se escribe */}
      {texto > 0 && texto < 1 && <div style={{position: 'absolute', left: `${texto * 120 - 14}%`, top: '58%', width: 6, height: '26%', borderRadius: 3, background: '#FFF1C8', boxShadow: '0 0 18px 6px rgba(255,214,120,0.9)'}} />}
      {barrido > 0 && barrido < 1 && (
        <div style={{position: 'absolute', inset: 0, WebkitMaskImage: m, maskImage: m, WebkitMaskSize: '100% 100%', maskSize: '100% 100%', background: `linear-gradient(110deg, rgba(255,250,230,0) ${c - 14}%, rgba(255,246,214,0.95) ${c}%, rgba(255,250,230,0) ${c + 14}%)`, mixBlendMode: 'screen'}} />
      )}
    </div>
  );
};

/** qué tanto se ha armado cada parte de la escena (1 = en su lugar). Se desarma al final para cerrar el loop */
const armado = (f: number, a: number, b: number) => {
  if (f >= T_INTRO_UW) return 1 - tw(f, [TOTAL - 54, TOTAL - 8], [0, 1], ease.inOut);
  return tw(f, [a, b], [0, 1], ease.out);
};
/** salto con rebote (0 → 1 pasando un poco) */
const rebote = (p: number) => (p <= 0 ? 0 : p >= 1 ? 1 : 1 - Math.exp(-6 * p) * Math.cos(9 * p));

export const CortinillaUniversidad: React.FC = () => {
  const f = useCurrentFrame() % TOTAL;
  const enIntro = f < T_INTRO_UW;
  const g = f - T_INTRO_UW;
  const idx = enIntro ? -1 : Math.floor(g / T_FRASE_UW);
  const lf = enIntro ? -1 : g % T_FRASE_UW;
  const frase = idx >= 0 ? FRASES_UW[idx] : undefined;
  // cámara: acercamiento suave en cada frase con profundidad (vuelve a 1 entre frases)
  const z = enIntro ? 0 : 0.028 * Math.sin((Math.PI * lf) / T_FRASE_UW) ** 2;
  const capa = (k: number): React.CSSProperties => ({position: 'absolute', inset: 0, transformOrigin: '960px 560px', transform: `scale(${1 + z * k})`});
  // West: entra brincando en la intro, respira y se balancea; la pata saluda al inicio de cada frase
  const [pieX, pieY] = CAPAS.caracal_pies as readonly number[];
  const [manoX, manoY] = CAPAS.caracal_pivote_mano as readonly number[];
  const sl = enIntro ? f - 300 : lf;
  const env = sl >= 24 && sl <= 120 ? Math.sin((Math.PI * (sl - 24)) / 96) : 0;
  const saludo = 4 * onda(f, 120) + env * 15 * Math.sin((2 * Math.PI * (sl - 24)) / 32);
  const logoBrillo = enIntro ? 0 : tw(lf, [40, 95], [0, 1], ease.inOut);
  const [ex, ey, ew, eh] = CAPAS['09_Estrella_de_Navidad'] as readonly number[];
  const ecx = ex + ew * 0.5;
  const ecy = ey + eh * 0.49;
  const estrella = 0.5 + 0.5 * onda(f, 180);
  // armado de la escena
  const cielo = armado(f, 206, 262);
  const sierras = armado(f, 214, 270);
  const nieveFrente = sierras; // suben juntas: la nieve tapa la parte baja de las sierras
  const pinoIzq = armado(f, 238, 286);
  const pinoDer = armado(f, 250, 298);
  const trazosCielo = armado(f, 236, 300);
  const trazosNieve = armado(f, 250, 312);
  const llegaEstrella = armado(f, 262, 304);
  const west = enIntro ? tw(f, [270, 316], [0, 1]) : armado(f, 0, 1);
  const firma = armado(f, 290, 330);
  const escena = armado(f, 200, 260); // brillos, chispas, rayos
  const logoFijo = !enIntro && f < TOTAL - 54;
  const logoSale = 1 - tw(f, [TOTAL - 54, TOTAL - 14], [0, 1], ease.inOut);
  const mascaraDiag = (p: number) => `linear-gradient(120deg, #000 ${p * 130 - 30}%, transparent ${p * 130}%)`;
  const mascaraX = (p: number) => `linear-gradient(90deg, #000 ${p * 115 - 15}%, transparent ${p * 115}%)`;
  const yWest = enIntro ? (1 - rebote(west)) * 420 : (1 - west) * 420;
  const brilloIntro = interpolate(f, [8, 40, 120, 150, 250], [0, 0.6, 0.9, 0.5, 0], clamp);
  const flash = interpolate(f, [122, 128, 160], [0, 1, 0], clamp);
  return (
    <AbsoluteFill style={{background: '#F7F3EF', overflow: 'hidden'}}>
      <div style={capa(0.4)}>
        <Img src={staticFile('universidad/fondo.jpg')} style={{position: 'absolute', inset: 0, width: W, height: H}} />
        {/* acuarela del cielo: entra como mancha desde la esquina y luego respira */}
        <div style={{position: 'absolute', inset: 0, transformOrigin: '0px 0px', transform: `scale(${1.015 + 0.015 * onda(f, 720)}) translateX(${6 * onda(f, 1080, 1)}px)`, opacity: Math.min(1, cielo * 1.4), WebkitMaskImage: mascaraDiag(cielo), maskImage: mascaraDiag(cielo)}}>
          <Capa n="02_Acuarela_azul_cielo_superior" />
        </div>
        <Rayos cx={ecx} cy={ecy} a={0.55 * llegaEstrella * (0.7 + 0.3 * estrella)} r={560} />
      </div>
      {/* luz suave que respira al centro (más fuerte en la intro, detrás del logo) */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 40%, rgba(255,250,240,0.55) 0%, rgba(255,250,240,0) 55%)', opacity: 0.6 + 0.4 * onda(f, 360)}} />
      <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 46%, rgba(255,228,160,0.85) 0%, rgba(255,236,190,0.35) 22%, rgba(255,240,210,0) 48%)', opacity: brilloIntro}} />
      {enIntro && <Rayos cx={W / 2} cy={500} a={interpolate(f, [30, 90, 190, 240], [0, 0.8, 0.8, 0], clamp)} r={760} />}
      <Nieve n={45} tam={[3, 5]} periodos={[720, 864, 1080]} desenfoque={1} alfa={0.8} semilla={1} />
      <Polvo />
      {/* sierras: suben en la intro; luego paralaje lento */}
      <div style={capa(0.7)}>
        <div style={{position: 'absolute', inset: 0, transform: `translateX(${10 * onda(f, 1440)}px) translateY(${(1 - sierras) * 160}px) scale(1.012)`, transformOrigin: '50% 100%', opacity: sierras}}>
          <Capa n="03_Sierras_y_valle_en_acuarela" />
        </div>
      </div>
      <div style={capa(1)}>
        <div style={{position: 'absolute', inset: 0, transform: `translateY(${(1 - nieveFrente) * 160}px)`, opacity: Math.min(1, nieveFrente * 1.5)}}>
          <Capa n="04_Nieve_primer_plano" />
        </div>
        <Neblina />
        {/* pinos: crecen desde su base en la intro y se mecen */}
        <div style={{position: 'absolute', inset: 0, transformOrigin: '1720px 900px', transform: `skewX(${0.8 * onda(f, 432, 0.5)}deg) scale(${rebote(pinoDer)})`}}>
          <Capa n="05_Pinares_nevados_derecha" />
        </div>
        <div style={{position: 'absolute', inset: 0, transformOrigin: '220px 935px', transform: `skewX(${0.8 * onda(f, 432, 2.2)}deg) scale(${rebote(pinoIzq)})`}}>
          <Capa n="06_Pinares_nevados_izquierda" />
        </div>
        {/* trazos dorados: se dibujan en la intro; brillo que los recorre y sus destellos titilan */}
        <div style={{position: 'absolute', inset: 0, WebkitMaskImage: mascaraX(trazosNieve), maskImage: mascaraX(trazosNieve)}}>
          <Capa n="07_Trazos_y_destellos_dorados_nieve" />
          <Barrido n="07_Trazos_y_destellos_dorados_nieve" p={enIntro ? tw(f, [300, 356], [0, 1]) : tw(lf, [150, 230], [0, 1], ease.inOut)} fuerza={0.95} ancho={8} />
          <Chispas puntos={CAPAS['07_Trazos_y_destellos_dorados_nieve_puntos'] as unknown as number[][]} semilla={1} />
        </div>
      </div>
      <div style={capa(0.5)}>
        <div style={{position: 'absolute', inset: 0, WebkitMaskImage: mascaraX(trazosCielo), maskImage: mascaraX(trazosCielo)}}>
          <Capa n="08_Trazos_y_destellos_dorados_cielo" />
          <Barrido n="08_Trazos_y_destellos_dorados_cielo" p={enIntro ? tw(f, [290, 350], [0, 1]) : tw(lf, [100, 180], [0, 1], ease.inOut)} fuerza={0.95} ancho={8} />
          <Chispas puntos={CAPAS['08_Trazos_y_destellos_dorados_cielo_puntos'] as unknown as number[][]} semilla={7} />
        </div>
        {/* estrella: llega girando en la intro; late, gira apenas y destella en cada frase */}
        <div style={{position: 'absolute', inset: 0, transformOrigin: `${ecx}px ${ecy}px`, transform: `translate(${(1 - llegaEstrella) * 260}px, ${-(1 - llegaEstrella) * 180}px) scale(${(0.95 + 0.08 * estrella) * (0.3 + 0.7 * llegaEstrella)}) rotate(${2 * onda(f, 432) + (1 - llegaEstrella) * 300}deg)`, opacity: Math.min(1, llegaEstrella * 2)}}>
          <div style={{position: 'absolute', left: ecx - 90, top: ecy - 90, width: 180, height: 180, borderRadius: '50%', background: `radial-gradient(circle, rgba(255,226,140,${0.35 + 0.3 * estrella}) 0%, rgba(255,214,110,0) 65%)`}} />
          <Capa n="09_Estrella_de_Navidad" />
          <Barrido n="09_Estrella_de_Navidad" p={enIntro ? 0 : tw(lf, [70, 110], [0, 1], ease.inOut)} fuerza={0.9} />
        </div>
        <Destello x={ecx} y={ecy} s={56} a={enIntro ? interpolate(f, [298, 306, 330], [0, 1, 0], clamp) : interpolate(lf, [86, 94, 118], [0, 1, 0], clamp)} color="#FFF3C4" />
        {!enIntro && <Fugaz t={lf - 200} />}
      </div>
      {/* West */}
      <div style={capa(1.1)}>
        <div style={{position: 'absolute', inset: 0, transform: `translateY(${yWest}px)`, opacity: west > 0 ? 1 : 0}}>
          <div style={{position: 'absolute', inset: 0, transformOrigin: `${pieX}px ${pieY}px`, transform: `rotate(${0.9 * onda(f, 180)}deg) scaleY(${1 + 0.008 * onda(f, 90)})`}}>
            <div style={{position: 'absolute', inset: 0, transformOrigin: `${manoX}px ${manoY}px`, transform: `rotate(${saludo}deg)`}}>
              <Capa n="caracal_mano" />
            </div>
            <Capa n="caracal_cuerpo" />
          </div>
        </div>
        <div style={{opacity: escena}}>
          <BrillosNieve />
        </div>
      </div>
      {/* logo: intro al centro o fijo arriba con brillo que lo recorre */}
      {enIntro ? (
        <LogoIntro f={f} />
      ) : (
        <div style={{position: 'absolute', inset: 0, opacity: logoFijo ? 1 : logoSale, transform: `translateY(${(1 - logoSale) * -20}px)`}}>
          <Capa n="18_Logo_de_Universidad_Westhill" />
          <Barrido n="18_Logo_de_Universidad_Westhill" p={logoBrillo} fuerza={0.8} />
        </div>
      )}
      <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 46%, rgba(255,248,225,0.95) 0%, rgba(255,240,200,0.5) 25%, rgba(255,240,200,0) 55%)', opacity: flash}} />
      {enIntro && <Estallido t={f - 124} cx={W / 2} cy={500} n={70} fuerza={420} semilla={11} />}
      {enIntro && <Estallido t={f - 304} cx={ecx} cy={ecy} n={26} fuerza={140} semilla={77} />}
      {/* texto */}
      {frase === null && <TituloOriginal lf={lf} />}
      {typeof frase === 'string' && <Frase texto={frase} lf={lf} />}
      {!enIntro && <Rafaga lf={lf} />}
      {!enIntro && <BrillosTexto lf={lf} />}
      {!enIntro && frase !== null && <Estallido t={lf - 40} cx={W / 2} cy={445} n={22} fuerza={260} semilla={idx * 31} />}
      <div style={{position: 'absolute', inset: 0, opacity: firma, transform: `translateY(${(1 - firma) * 14}px)`}}>
        <Capa n="14_Firma_Universidad_Westhill" />
        <Capa n="11_Filete_dorado_izquierdo" style={{transformOrigin: '100% 50%', transform: `scaleX(${enIntro ? firma : 0.75 + 0.25 * tw(lf, [16, 46], [0, 1], ease.out)})`}} />
        <Capa n="10_Filete_dorado_derecho" style={{transformOrigin: '0% 50%', transform: `scaleX(${enIntro ? firma : 0.75 + 0.25 * tw(lf, [16, 46], [0, 1], ease.out)})`}} />
      </div>
      {/* nieve del frente */}
      <Nieve n={60} tam={[4, 7]} periodos={[432, 480, 540]} desenfoque={0} alfa={1} semilla={200} cristales={0.3} />
      <Nieve n={14} tam={[9, 14]} periodos={[288, 360, 432]} desenfoque={2.5} alfa={0.85} semilla={500} />
      {/* viñeta fría muy suave */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 62%, rgba(30,60,100,0.14) 100%)', pointerEvents: 'none'}} />
    </AbsoluteFill>
  );
};
