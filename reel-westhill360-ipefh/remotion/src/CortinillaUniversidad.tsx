import React from 'react';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {F, ease, tw} from './theme';

// ---------------------------------------------------------------------------
// Cortinilla "Comida de fin de año" — Universidad Westhill, 1920×1080 (misma idea que CortinillaInstitute).
// Se anima el diseño del cliente a partir de sus capas 4K (public/universidad, preparadas con
// scripts/prep_cortinilla_universidad.py) y se cambia sólo el texto: portada + 10 frases en español (12 s c/u).
// Todo el movimiento ambiental es periódico dentro de la duración total, así el video hace loop sin brincos.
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
export const CORTINILLA_UW_FRAMES = FRASES_UW.length * T_FRASE_UW; // 3960 = 132 s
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

/** seno periódico: `periodo` divide a TOTAL (3960 = 2³·3²·5·11) para que el loop cierre perfecto */
const onda = (f: number, periodo: number, fase = 0) => Math.sin((2 * Math.PI * f) / periodo + fase);
const hh = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const PERIODOS = [90, 120, 180, 220, 360];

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
        const x = ((hh(i + 90) + f / 1980) % 1) * (W + 900) - 600;
        return <div key={i} style={{position: 'absolute', left: x, top: 880 + i * 30, width: 760, height: 120, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(255,255,255,0.6) 0%, rgba(255,255,255,0) 70%)', filter: 'blur(10px)', opacity: 0.7}} />;
      })}
    </>
  );
};

/** frase con palabras que entran una por una (desenfoque + subida) y salen juntas */
const Frase: React.FC<{texto: string; lf: number}> = ({texto, lf}) => {
  const palabras: {p: string; it: boolean}[] = [];
  let it = false;
  let actual = '';
  let actualIt = false;
  // se parte letra por letra para que la puntuación quede pegada a su palabra aunque cambie la cursiva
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
  const largo = texto.replace(/\*/g, '').length;
  const tam = largo <= 26 ? 112 : largo <= 40 ? 96 : 86;
  const sale = tw(lf, [T_FRASE_UW - 30, T_FRASE_UW - 6], [0, 1], ease.in);
  return (
    <div style={{position: 'absolute', left: 280, right: 280, top: 300, height: 290, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 1 - sale, filter: sale > 0 ? `blur(${sale * 12}px)` : undefined, transform: `translateY(${-sale * 14}px)`}}>
      <div style={{fontFamily: F.serif, fontWeight: 400, fontSize: tam, lineHeight: 1.1, color: AZUL, textAlign: 'center', textWrap: 'balance' as React.CSSProperties['textWrap']}}>
        {palabras.map(({p, it: cur}, i) => {
          const q = tw(lf, [14 + i * 4, 34 + i * 4], [0, 1], ease.out);
          return (
            <span key={i} style={{display: 'inline-block', fontStyle: cur ? 'italic' : 'normal', marginRight: tam * 0.26, opacity: q, transform: `translateY(${(1 - q) * 22}px)`, filter: q < 0.98 ? `blur(${(1 - q) * 9}px)` : undefined}}>
              {p}
            </span>
          );
        })}
      </div>
    </div>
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
      <Capa n="13_Agradecimiento_primera_linea" style={sube(c)} />
      <Capa n="12_Agradecimiento_segunda_linea" style={sube(d)} />
    </div>
  );
};
/** brillitos dorados alrededor del texto cuando termina de entrar */
const BrillosTexto: React.FC<{lf: number}> = ({lf}) => (
  <>
    {Array.from({length: 7}).map((_, i) => {
      const t0 = 46 + i * 9;
      const a = interpolate(lf, [t0, t0 + 6, t0 + 22], [0, 1, 0], clamp);
      const x = 300 + hh(i + 120) * 1320;
      const y = 300 + (i % 2 ? 260 : 0) + hh(i + 121) * 30;
      return <Destello key={i} x={x} y={y} s={9 + hh(i + 122) * 8} a={a * 0.9} color="#E4C27A" />;
    })}
  </>
);

export const CortinillaUniversidad: React.FC = () => {
  const f = useCurrentFrame() % TOTAL;
  const idx = Math.floor(f / T_FRASE_UW);
  const lf = f % T_FRASE_UW;
  const frase = FRASES_UW[idx];
  // West: respira y se balancea; la pata saluda al inicio de cada frase
  const [pieX, pieY] = CAPAS.caracal_pies as readonly number[];
  const [manoX, manoY] = CAPAS.caracal_pivote_mano as readonly number[];
  const env = lf >= 24 && lf <= 120 ? Math.sin((Math.PI * (lf - 24)) / 96) : 0;
  const saludo = 4 * onda(f, 120) + env * 15 * Math.sin((2 * Math.PI * (lf - 24)) / 32);
  const logoBrillo = tw(lf, [40, 95], [0, 1], ease.inOut);
  const [ex, ey, ew, eh] = CAPAS['09_Estrella_de_Navidad'] as readonly number[];
  const estrella = 0.5 + 0.5 * onda(f, 180);
  return (
    <AbsoluteFill style={{background: '#F7F3EF', overflow: 'hidden'}}>
      <Img src={staticFile('universidad/fondo.jpg')} style={{position: 'absolute', inset: 0, width: W, height: H}} />
      {/* acuarela del cielo: respira muy despacio desde su esquina */}
      <div style={{position: 'absolute', inset: 0, transformOrigin: '0px 0px', transform: `scale(${1.015 + 0.015 * onda(f, 660)}) translateX(${6 * onda(f, 990, 1)}px)`}}>
        <Capa n="02_Acuarela_azul_cielo_superior" />
      </div>
      {/* luz suave que respira al centro */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 40%, rgba(255,250,240,0.55) 0%, rgba(255,250,240,0) 55%)', opacity: 0.6 + 0.4 * onda(f, 360)}} />
      <Nieve n={45} tam={[3, 5]} periodos={[660, 792, 990]} desenfoque={1} alfa={0.8} semilla={1} />
      {/* sierras: paralaje lento */}
      <div style={{position: 'absolute', inset: 0, transform: `translateX(${10 * onda(f, 1320)}px) scale(1.012)`, transformOrigin: '50% 100%'}}>
        <Capa n="03_Sierras_y_valle_en_acuarela" />
      </div>
      <Capa n="04_Nieve_primer_plano" />
      <Neblina />
      {/* pinos: se mecen desde la base */}
      <div style={{position: 'absolute', inset: 0, transformOrigin: '1720px 900px', transform: `skewX(${0.8 * onda(f, 396, 0.5)}deg)`}}>
        <Capa n="05_Pinares_nevados_derecha" />
      </div>
      <div style={{position: 'absolute', inset: 0, transformOrigin: '220px 935px', transform: `skewX(${0.8 * onda(f, 396, 2.2)}deg)`}}>
        <Capa n="06_Pinares_nevados_izquierda" />
      </div>
      {/* trazos dorados: brillo que los recorre y sus destellos titilan */}
      <Capa n="07_Trazos_y_destellos_dorados_nieve" />
      <Barrido n="07_Trazos_y_destellos_dorados_nieve" p={tw(lf, [150, 230], [0, 1], ease.inOut)} fuerza={0.95} ancho={8} />
      <Chispas puntos={CAPAS['07_Trazos_y_destellos_dorados_nieve_puntos'] as unknown as number[][]} semilla={1} />
      <Capa n="08_Trazos_y_destellos_dorados_cielo" />
      <Barrido n="08_Trazos_y_destellos_dorados_cielo" p={tw(lf, [100, 180], [0, 1], ease.inOut)} fuerza={0.95} ancho={8} />
      <Chispas puntos={CAPAS['08_Trazos_y_destellos_dorados_cielo_puntos'] as unknown as number[][]} semilla={7} />
      {/* estrella: late, gira apenas y destella en cada frase */}
      <div style={{position: 'absolute', inset: 0, transformOrigin: `${ex + ew * 0.5}px ${ey + eh * 0.49}px`, transform: `scale(${0.95 + 0.08 * estrella}) rotate(${2 * onda(f, 440)}deg)`}}>
        <div style={{position: 'absolute', left: ex + ew * 0.5 - 90, top: ey + eh * 0.49 - 90, width: 180, height: 180, borderRadius: '50%', background: `radial-gradient(circle, rgba(255,226,140,${0.35 + 0.3 * estrella}) 0%, rgba(255,214,110,0) 65%)`}} />
        <Capa n="09_Estrella_de_Navidad" />
        <Barrido n="09_Estrella_de_Navidad" p={tw(lf, [70, 110], [0, 1], ease.inOut)} fuerza={0.9} />
      </div>
      <Destello x={ex + ew * 0.5} y={ey + eh * 0.49} s={46} a={interpolate(lf, [86, 94, 118], [0, 1, 0], clamp)} color="#FFF3C4" />
      {/* West */}
      <div style={{position: 'absolute', inset: 0, transformOrigin: `${pieX}px ${pieY}px`, transform: `rotate(${0.9 * onda(f, 180)}deg) scaleY(${1 + 0.008 * onda(f, 90)})`}}>
        <div style={{position: 'absolute', inset: 0, transformOrigin: `${manoX}px ${manoY}px`, transform: `rotate(${saludo}deg)`}}>
          <Capa n="caracal_mano" />
        </div>
        <Capa n="caracal_cuerpo" />
      </div>
      <BrillosNieve />
      {/* logo con brillo que lo recorre */}
      <Capa n="18_Logo_de_Universidad_Westhill" />
      <Barrido n="18_Logo_de_Universidad_Westhill" p={logoBrillo} fuerza={0.8} />
      {/* texto */}
      {frase === null ? <TituloOriginal lf={lf} /> : <Frase texto={frase} lf={lf} />}
      <BrillosTexto lf={lf} />
      <Capa n="14_Firma_Universidad_Westhill" />
      <Capa n="11_Filete_dorado_izquierdo" style={{transformOrigin: '100% 50%', transform: `scaleX(${0.75 + 0.25 * tw(lf, [16, 46], [0, 1], ease.out)})`}} />
      <Capa n="10_Filete_dorado_derecho" style={{transformOrigin: '0% 50%', transform: `scaleX(${0.75 + 0.25 * tw(lf, [16, 46], [0, 1], ease.out)})`}} />
      {/* nieve del frente */}
      <Nieve n={60} tam={[4, 7]} periodos={[440, 495, 660]} desenfoque={0} alfa={1} semilla={200} cristales={0.3} />
      <Nieve n={14} tam={[9, 14]} periodos={[330, 360, 396]} desenfoque={2.5} alfa={0.85} semilla={500} />
      {/* viñeta fría muy suave */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 62%, rgba(30,60,100,0.14) 100%)', pointerEvents: 'none'}} />
    </AbsoluteFill>
  );
};
