import React from 'react';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {F, ease, tw} from './theme';

// ---------------------------------------------------------------------------
// Cortinilla "End of Year Celebration" — Westhill Institute (cena de fin de año), 1920×1080.
// Se anima el diseño del cliente a partir de sus capas (public/institute, recortadas de las capas 4K por
// scripts/prep_cortinilla_institute.py) y se cambia sólo el texto: portada + 10 frases (12 s cada una).
// Todo el movimiento ambiental es periódico dentro de la duración total, así el video hace loop sin brincos.
// Extras: nieve en 3 profundidades, foquitos que titilan, bokeh cálido, brillos en la nieve, neblina a ras
// de piso, brillo que recorre el logo y los regalos, y el caracal saluda con la pata en cada frase.
// ---------------------------------------------------------------------------
const W = 1920;
const H = 1080;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const T_FRASE = 360;
/** *texto* = cursiva (como "End of Year" en el diseño) */
export const FRASES = [
  null, // portada: "End of Year Celebration" con las capas originales
  '*Thank you* for a year full of learning.',
  '*Thank you* to our teachers for leaving a mark.',
  'Everything we achieved this year, *we achieved together.*',
  '*Thank you* for making this year unforgettable.',
  '*The best* is yet to come.',
  'Every effort this year *was worth it.*',
  '*Dreaming big* starts here.',
  "Here's to a *2027* full of new goals.",
  "Celebrating who we were *and who we'll become.*",
  '*Proud* of this year. *Ready* for the next one.',
];
export const CORTINILLA_FRAMES = FRASES.length * T_FRASE; // 3960 = 132 s
const TOTAL = CORTINILLA_FRAMES;

const CAPAS = {
  "02_Paisaje_suelo_y_lomas_de_nieve": [0.0, 897.5, 1920, 182],
  "03_Bosque_nevado_lado_derecho": [1302.5, 622.0, 618, 400],
  "04_Bosque_nevado_lado_izquierdo": [0.0, 687.5, 476, 366],
  "05_Rama_superior_derecha_pino": [1443.5, 0.0, 476, 141],
  "06_Rama_superior_izquierda_pino_y_follaje": [0.0, 0.0, 504, 388],
  "07_Luces_calidas_rama_derecha": [1509.0, 35.5, 394, 90],
  "07_Luces_calidas_rama_derecha_puntos": [[1887.5, 45.2], [1517.8, 40.8], [1513.8, 55.8], [1589.5, 76.2], [1772.5, 78.8], [1601.5, 88.2], [1673.8, 117.8]],
  "08_Luces_calidas_rama_izquierda": [247.0, 14.0, 184, 82],
  "08_Luces_calidas_rama_izquierda_puntos": [[252.5, 22.2], [306.5, 31.5], [415.2, 44.2], [411.8, 60.8], [354.8, 76.5], [370.5, 84.2]],
  "09_Acebo_frutos_sobre_la_rama": [246.0, 27.5, 90, 66],
  "10_Acebo_frutos_superiores": [46.0, 33.5, 92, 46],
  "11_Acebo_frutos_inferiores": [32.0, 189.5, 67, 60],
  "12_Acebo_hojas_y_frutos_laterales": [206.5, 136.5, 113, 134],
  "13_Pina_izquierda": [95.5, 259.5, 88, 116],
  "14_Pina_derecha": [138.0, 213.5, 95, 115],
  "15_Mono_de_terciopelo_rojo": [0.0, 2.5, 256, 388],
  "16_Estrella_dorada_colgante": [1753.5, 63.0, 96, 156],
  "16_Estrella_dorada_colgante_pivote": [1801.8, 64.5],
  "17_Esfera_dorada_hilo_y_ornamento": [1743.5, 209.0, 95, 209],
  "17_Esfera_dorada_hilo_y_ornamento_pivote": [1790.8, 209.0],
  "18_Esfera_vino_hilo_y_ornamento": [1614.5, 92.0, 145, 290],
  "18_Esfera_vino_hilo_y_ornamento_pivote": [1747.2, 92.0],
  "19_Copo_8_azul": [1840.0, 573.0, 36, 40],
  "20_Copo_7_dorado": [1809.0, 463.5, 84, 85],
  "21_Copo_6_azul": [1850.0, 341.0, 40, 39],
  "22_Copo_5_azul": [1828.5, 247.0, 58, 57],
  "23_Copo_4_azul": [39.0, 593.5, 38, 44],
  "24_Copo_3_dorado": [31.0, 476.5, 76, 88],
  "25_Copo_2_azul": [80.5, 414.5, 41, 42],
  "26_Copo_1_azul": [40.0, 354.5, 50, 52],
  "27_Regalo_caja_marfil_con_lazo_rojo": [134.5, 897.5, 152, 136],
  "28_Regalo_caja_roja_con_lazo_dorado": [236.5, 940.0, 116, 100],
  "29_Filete_dorado_derecho": [1213.0, 555.0, 114, 2],
  "30_Filete_dorado_izquierdo": [592.5, 555.0, 114, 2],
  "31_Nombre_Westhill_Institute": [743.0, 537.5, 432, 37],
  "32_Titulo_Celebration": [971.0, 366.0, 700, 100],
  "33_Titulo_End_of_Year": [242.5, 365.0, 690, 130],
  "caracal_mano": [1008.5, 692.5, 60, 62],
  "caracal_cuerpo": [824.5, 619.0, 304, 419],
  "caracal_pivote_mano": [1033.0, 747.0],
  "caracal_pies": [976.0, 1035.0],
  "35_Logotipo_Westhill_Institute": [686.0, 51.0, 548, 216],
  "color_titulo": "#163852",
  "color_nombre": "#284B5E",
  "color_filete": "#B59A60",
} as const;

type Clave = keyof typeof CAPAS;
const src = (n: string) => staticFile(`institute/${n}.png`);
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
const Barrido: React.FC<{n: Clave; p: number; fuerza?: number}> = ({n, p, fuerza = 0.75}) => {
  const [x, y, w, h] = CAPAS[n] as readonly number[];
  if (p <= 0 || p >= 1) return null;
  const m = `url(${src(n)})`;
  const c = -30 + p * 160;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, WebkitMaskImage: m, maskImage: m, WebkitMaskSize: '100% 100%', maskSize: '100% 100%', background: `linear-gradient(110deg, rgba(255,250,230,0) ${c - 14}%, rgba(255,246,214,${fuerza}) ${c}%, rgba(255,250,230,0) ${c + 14}%)`, mixBlendMode: 'screen'}} />
  );
};

/** nieve en 3 profundidades; cada copo tarda un periodo que divide a TOTAL en cruzar la pantalla */
const Nieve: React.FC<{n: number; tam: [number, number]; periodos: number[]; desenfoque: number; alfa: number; semilla: number; cristales?: number}> = ({n, tam, periodos, desenfoque, alfa, semilla, cristales = 0}) => {
  const f = useCurrentFrame();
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
        // sobre el fondo crema el copo blanco no se ve (y menos en proyector): núcleo blanco con orilla azul
        // hielo y sombra azul marino suave; algunos son cristales de 6 puntas en el azul de los copos del diseño
        if (cristales && hh(k + 5) < cristales) {
          const s = r * 2.6;
          return (
            <svg key={i} width={s * 2} height={s * 2} viewBox="-12 -12 24 24" style={{position: 'absolute', left: x - s, top: y - s, opacity: a, transform: `rotate(${(f * 360) / P + hh(k) * 360}deg)`, filter: 'drop-shadow(0 1px 1.5px rgba(22,56,82,0.45))'}}>
              {[0, 60, 120].map((g) => (
                <g key={g} transform={`rotate(${g})`} stroke="#5E8FC2" strokeWidth={1.7} strokeLinecap="round">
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
        return <div key={i} style={{position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: '50%', background: 'radial-gradient(circle at 40% 38%, #FFFFFF 0%, #FFFFFF 38%, #CFE1F3 62%, #8FB2D6 100%)', opacity: a, boxShadow: '0 0 0 1px rgba(94,143,194,0.55), 0 2px 4px rgba(22,56,82,0.35)'}} />;
      })}
    </AbsoluteFill>
  );
};

/** bokeh cálido muy suave flotando en el fondo */
const Bokeh: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{mixBlendMode: 'multiply'}}>
      {Array.from({length: 14}).map((_, i) => {
        const x = hh(i + 40) * W + 60 * onda(f, 1320, i);
        const y = 120 + hh(i + 50) * 700 + 40 * onda(f, 990, i * 2);
        const r = 40 + hh(i + 60) * 90;
        const a = 0.1 + 0.08 * onda(f, 360, i);
        return <div key={i} style={{position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: '50%', background: `radial-gradient(circle, rgba(232,196,128,${a}) 0%, rgba(232,196,128,0) 70%)`}} />;
      })}
    </AbsoluteFill>
  );
};

/** foquitos: un resplandor que titila sobre cada luz de las ramas */
const Foquitos: React.FC<{puntos: readonly (readonly number[])[]; semilla: number}> = ({puntos, semilla}) => {
  const f = useCurrentFrame();
  return (
    <>
      {puntos.map(([x, y], i) => {
        const P = PERIODOS[(i + semilla) % 4];
        const v = 0.5 + 0.5 * onda(f, P, hh(i + semilla) * 6.28);
        const r = 10 + 6 * v;
        return <div key={i} style={{position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: '50%', background: `radial-gradient(circle, rgba(255,248,214,${0.55 + 0.45 * v}) 0%, rgba(255,214,120,${0.35 * v}) 35%, rgba(255,200,90,0) 70%)`, mixBlendMode: 'screen'}} />;
      })}
    </>
  );
};

/** destellos de 4 puntas (brillitos en la nieve y alrededor del texto) */
const Destello: React.FC<{x: number; y: number; s: number; a: number; color?: string}> = ({x, y, s, a, color = '#FFFFFF'}) =>
  a <= 0.01 ? null : (
    <svg width={s * 2} height={s * 2} viewBox="-10 -10 20 20" style={{position: 'absolute', left: x - s, top: y - s, opacity: a, filter: `drop-shadow(0 0 ${s / 3}px ${color})`}}>
      <path d="M0 -10 L1.6 -1.6 L10 0 L1.6 1.6 L0 10 L-1.6 1.6 L-10 0 L-1.6 -1.6 Z" fill={color} />
    </svg>
  );
const BrillosNieve: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      {Array.from({length: 34}).map((_, i) => {
        const P = PERIODOS[i % 5];
        const v = Math.max(0, onda(f, P, hh(i + 80) * 6.28));
        const x = 40 + hh(i + 81) * (W - 80);
        const y = 985 + hh(i + 82) * 85;
        return <Destello key={i} x={x} y={y} s={5 + hh(i + 83) * 7} a={v ** 6} />;
      })}
    </>
  );
};
/** neblina de nieve que corre a ras de piso */
const Neblina: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      {[0, 1, 2].map((i) => {
        const x = (((hh(i + 90) + f / 1980) % 1) * (W + 900)) - 600;
        return <div key={i} style={{position: 'absolute', left: x, top: 950 + i * 22, width: 760, height: 120, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0) 70%)', filter: 'blur(10px)', opacity: 0.7}} />;
      })}
    </>
  );
};

/** frase con palabras que entran una por una (desenfoque + subida) y salen juntas */
const Frase: React.FC<{texto: string; lf: number}> = ({texto, lf}) => {
  const trozos = texto.split('*');
  const palabras: {p: string; it: boolean}[] = [];
  trozos.forEach((t, i) => t.split(' ').filter(Boolean).forEach((p) => palabras.push({p, it: i % 2 === 1})));
  const largo = texto.replace(/\*/g, '').length;
  const tam = largo <= 26 ? 110 : 84;
  const sale = tw(lf, [T_FRASE - 30, T_FRASE - 6], [0, 1], ease.in);
  return (
    <div style={{position: 'absolute', left: 300, right: 300, top: 320, height: 214, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 1 - sale, filter: sale > 0 ? `blur(${sale * 12}px)` : undefined, transform: `translateY(${-sale * 14}px)`}}>
      <div style={{fontFamily: F.serif, fontWeight: 400, fontSize: tam, lineHeight: 1.08, color: CAPAS.color_titulo, textAlign: 'center', textWrap: 'balance' as React.CSSProperties['textWrap']}}>
        {palabras.map(({p, it}, i) => {
          const q = tw(lf, [14 + i * 4, 34 + i * 4], [0, 1], ease.out);
          return (
            <span key={i} style={{display: 'inline-block', fontStyle: it ? 'italic' : 'normal', marginRight: tam * 0.26, opacity: q, transform: `translateY(${(1 - q) * 22}px)`, filter: q < 0.98 ? `blur(${(1 - q) * 9}px)` : undefined}}>
              {p}
            </span>
          );
        })}
      </div>
    </div>
  );
};
/** portada: las capas originales del título, reveladas con un barrido suave */
const TituloOriginal: React.FC<{lf: number}> = ({lf}) => {
  const a = tw(lf, [10, 52], [0, 1], ease.inOut);
  const b = tw(lf, [26, 68], [0, 1], ease.inOut);
  const sale = tw(lf, [T_FRASE - 30, T_FRASE - 6], [0, 1], ease.in);
  const mascara = (p: number) => `linear-gradient(90deg, #000 ${p * 120 - 20}%, transparent ${p * 120}%)`;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: 1 - sale, filter: sale > 0 ? `blur(${sale * 12}px)` : undefined, transform: `translateY(${-sale * 14}px)`}}>
      <Capa n="33_Titulo_End_of_Year" style={{WebkitMaskImage: mascara(a), maskImage: mascara(a), filter: a < 0.98 ? `blur(${(1 - a) * 6}px)` : undefined}} />
      <Capa n="32_Titulo_Celebration" style={{WebkitMaskImage: mascara(b), maskImage: mascara(b), filter: b < 0.98 ? `blur(${(1 - b) * 6}px)` : undefined}} />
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
      const y = 300 + (i % 2 ? 210 : 0) + hh(i + 121) * 30;
      return <Destello key={i} x={x} y={y} s={9 + hh(i + 122) * 8} a={a * 0.9} color="#E4C27A" />;
    })}
  </>
);

export const CortinillaInstitute: React.FC = () => {
  const f = useCurrentFrame() % TOTAL;
  const idx = Math.floor(f / T_FRASE);
  const lf = f % T_FRASE;
  const frase = FRASES[idx];
  // ramas de arriba: se mecen desde su esquina
  const izq = 0.55 * onda(f, 440);
  const der = 0.55 * onda(f, 440, 1.7);
  const piv = (n: string) => CAPAS[(n + '_pivote') as Clave] as readonly number[];
  const pendulo = (n: string, P: number, fase: number, amp: number) => {
    const [px, py] = piv(n);
    return {transformOrigin: `${px}px ${py}px`, transform: `rotate(${amp * onda(f, P, fase)}deg)`};
  };
  // caracal: respira y se balancea; la pata saluda al inicio de cada frase
  const [pieX, pieY] = CAPAS.caracal_pies as readonly number[];
  const [manoX, manoY] = CAPAS.caracal_pivote_mano as readonly number[];
  const env = lf >= 24 && lf <= 120 ? Math.sin((Math.PI * (lf - 24)) / 96) : 0;
  const saludo = 4 * onda(f, 120) + env * 15 * Math.sin((2 * Math.PI * (lf - 24)) / 32);
  const logoBrillo = tw(lf, [40, 95], [0, 1], ease.inOut);
  const regalo = tw(lf, [150, 200], [0, 1], ease.inOut);
  return (
    <AbsoluteFill style={{background: '#F6EBDD', overflow: 'hidden'}}>
      <Img src={staticFile('institute/fondo.jpg')} style={{position: 'absolute', inset: 0, width: W, height: H}} />
      <Bokeh />
      {/* luz cálida que respira al centro */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 42%, rgba(255,240,205,0.55) 0%, rgba(255,240,205,0) 55%)', opacity: 0.6 + 0.4 * onda(f, 360)}} />
      <Nieve n={45} tam={[3, 5]} periodos={[660, 792, 990]} desenfoque={1} alfa={0.8} semilla={1} />
      <Capa n="02_Paisaje_suelo_y_lomas_de_nieve" />
      {/* bosques: se mecen desde la base */}
      <div style={{position: 'absolute', inset: 0, transformOrigin: '1600px 1020px', transform: `skewX(${0.7 * onda(f, 396, 0.5)}deg)`}}>
        <Capa n="03_Bosque_nevado_lado_derecho" />
      </div>
      <div style={{position: 'absolute', inset: 0, transformOrigin: '240px 1050px', transform: `skewX(${0.7 * onda(f, 396, 2.2)}deg)`}}>
        <Capa n="04_Bosque_nevado_lado_izquierdo" />
      </div>
      <Neblina />
      <Capa n="27_Regalo_caja_marfil_con_lazo_rojo" />
      <Capa n="28_Regalo_caja_roja_con_lazo_dorado" />
      <Barrido n="27_Regalo_caja_marfil_con_lazo_rojo" p={regalo} fuerza={0.6} />
      <Barrido n="28_Regalo_caja_roja_con_lazo_dorado" p={regalo - 0.15} fuerza={0.6} />
      {/* caracal */}
      <div style={{position: 'absolute', inset: 0, transformOrigin: `${pieX}px ${pieY}px`, transform: `rotate(${0.9 * onda(f, 180)}deg) scaleY(${1 + 0.008 * onda(f, 90)})`}}>
        <div style={{position: 'absolute', inset: 0, transformOrigin: `${manoX}px ${manoY}px`, transform: `rotate(${saludo}deg)`}}>
          <Capa n="caracal_mano" />
        </div>
        <Capa n="caracal_cuerpo" />
      </div>
      <BrillosNieve />
      {/* esquina izquierda: rama, acebo, piñas, moño y foquitos */}
      <div style={{position: 'absolute', inset: 0, transformOrigin: '0px 0px', transform: `rotate(${izq}deg)`}}>
        <Capa n="06_Rama_superior_izquierda_pino_y_follaje" />
        <Capa n="08_Luces_calidas_rama_izquierda" />
        <Foquitos puntos={CAPAS['08_Luces_calidas_rama_izquierda_puntos'] as unknown as number[][]} semilla={3} />
        <Capa n="13_Pina_izquierda" />
        <Capa n="14_Pina_derecha" />
        <Capa n="12_Acebo_hojas_y_frutos_laterales" />
        <Capa n="09_Acebo_frutos_sobre_la_rama" />
        <Capa n="10_Acebo_frutos_superiores" />
        <Capa n="11_Acebo_frutos_inferiores" />
        <div style={{position: 'absolute', inset: 0, transformOrigin: '150px 120px', transform: `rotate(${0.8 * onda(f, 220, 1)}deg)`}}>
          <Capa n="15_Mono_de_terciopelo_rojo" />
        </div>
      </div>
      {/* esquina derecha: rama, foquitos y esferas que se balancean */}
      <div style={{position: 'absolute', inset: 0, transformOrigin: `${W}px 0px`, transform: `rotate(${der}deg)`}}>
        <Capa n="05_Rama_superior_derecha_pino" />
        <Capa n="07_Luces_calidas_rama_derecha" />
        <Foquitos puntos={CAPAS['07_Luces_calidas_rama_derecha_puntos'] as unknown as number[][]} semilla={1} />
        <div style={{position: 'absolute', inset: 0, ...pendulo('18_Esfera_vino_hilo_y_ornamento', 180, 0, 2.6)}}>
          <Capa n="18_Esfera_vino_hilo_y_ornamento" />
          <Barrido n="18_Esfera_vino_hilo_y_ornamento" p={tw(lf, [110, 160], [0, 1], ease.inOut)} fuerza={0.55} />
        </div>
        <div style={{position: 'absolute', inset: 0, ...pendulo('16_Estrella_dorada_colgante', 220, 1.3, 3.2)}}>
          <Capa n="16_Estrella_dorada_colgante" />
          <Barrido n="16_Estrella_dorada_colgante" p={tw(lf, [70, 110], [0, 1], ease.inOut)} fuerza={0.9} />
          <div style={{position: 'absolute', inset: 0, ...pendulo('17_Esfera_dorada_hilo_y_ornamento', 180, 2.4, 3)}}>
            <Capa n="17_Esfera_dorada_hilo_y_ornamento" />
            <Barrido n="17_Esfera_dorada_hilo_y_ornamento" p={tw(lf, [125, 170], [0, 1], ease.inOut)} fuerza={0.7} />
          </div>
        </div>
        {(() => {
          // destello en la punta de la estrella
          const [sx, sy] = piv('16_Estrella_dorada_colgante');
          const a = interpolate(lf, [86, 94, 116], [0, 1, 0], clamp);
          return <Destello x={sx} y={sy + 50} s={30} a={a} color="#FFF3C4" />;
        })()}
      </div>
      {/* copos dibujados: giran despacio y titilan */}
      {(['19_Copo_8_azul', '20_Copo_7_dorado', '21_Copo_6_azul', '22_Copo_5_azul', '23_Copo_4_azul', '24_Copo_3_dorado', '25_Copo_2_azul', '26_Copo_1_azul'] as Clave[]).map((n, i) => {
        const [x, y, w, h] = CAPAS[n] as readonly number[];
        const giro = ((f * 360) / TOTAL) * (i % 2 ? -2 : 2);
        const v = 0.5 + 0.5 * onda(f, PERIODOS[i % 5], i);
        return (
          <div key={n} style={{position: 'absolute', inset: 0, transformOrigin: `${x + w / 2}px ${y + h / 2}px`, transform: `rotate(${giro}deg) scale(${0.94 + 0.1 * v})`, opacity: 0.75 + 0.25 * v}}>
            <Capa n={n} />
          </div>
        );
      })}
      {/* logo con brillo que lo recorre */}
      <Capa n="35_Logotipo_Westhill_Institute" />
      <Barrido n="35_Logotipo_Westhill_Institute" p={logoBrillo} fuerza={0.8} />
      {/* texto */}
      {frase === null ? <TituloOriginal lf={lf} /> : <Frase texto={frase} lf={lf} />}
      <BrillosTexto lf={lf} />
      {/* nombre y filetes bajan un poco para dar aire a las frases de dos líneas */}
      <div style={{position: 'absolute', inset: 0, transform: 'translateY(24px)'}}>
      <Capa n="31_Nombre_Westhill_Institute" />
      <Capa n="30_Filete_dorado_izquierdo" style={{transformOrigin: '100% 50%', transform: `scaleX(${0.75 + 0.25 * tw(lf, [16, 46], [0, 1], ease.out)})`}} />
      <Capa n="29_Filete_dorado_derecho" style={{transformOrigin: '0% 50%', transform: `scaleX(${0.75 + 0.25 * tw(lf, [16, 46], [0, 1], ease.out)})`}} />
      </div>
      {/* nieve del frente */}
      <Nieve n={60} tam={[4, 7]} periodos={[440, 495, 660]} desenfoque={0} alfa={1} semilla={200} cristales={0.3} />
      <Nieve n={14} tam={[9, 14]} periodos={[330, 360, 396]} desenfoque={2.5} alfa={0.85} semilla={500} />
      {/* viñeta cálida */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 62%, rgba(110,70,30,0.16) 100%)', pointerEvents: 'none'}} />
    </AbsoluteFill>
  );
};
