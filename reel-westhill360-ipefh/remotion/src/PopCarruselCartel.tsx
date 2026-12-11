import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {CARRUSEL_POP, Medio, PH, PW, SlidePop, VH, VW, VX, VY} from './PopCarrusel';
import {BolaDisco, Burbuja, CIELO, ciclo, Nieve, Pastilla, Serie, Tela} from './PopEstilo';

// ---------------------------------------------------------------------------
// Carrusel Winter POP Fest con la línea visual del cartel de los alumnos (tela azul rey, foquitos, bolas
// disco, esferas, letras burbuja). Mismas tomas que el carrusel Y2K (montajes de 4 tomas + fotos 4K).
// ---------------------------------------------------------------------------
export type DecoCartel = 'discos' | 'esferas' | 'foquitos' | 'nieve' | 'todo';
export type PieCartel = 'burbuja' | 'pastilla';
export type SlideCartel = SlidePop & {seg: number; adorno: DecoCartel; pie: PieCartel};

const R = 34;

/** foquitos alrededor de la ventana (cuatro tramos con poca caída) */
const MarcoFoquitos: React.FC = () => (
  <>
    <Serie a={[VX - 4, VY + 4]} b={[VX + VW / 2, VY + 4]} caida={60} n={12} semilla={11} />
    <Serie a={[VX + VW / 2, VY + 4]} b={[VX + VW + 4, VY + 4]} caida={60} n={12} semilla={13} />
  </>
);

const Logo: React.FC = () => (
  <div style={{position: 'absolute', left: 0, right: 0, top: 46, textAlign: 'center'}}>
    <Img src={staticFile('institute/logo_institute_blanco.png')} style={{width: 330, filter: 'drop-shadow(0 3px 0 rgba(8,20,70,0.7))'}} />
  </div>
);

const Pie: React.FC<{tipo: PieCartel}> = ({tipo}) => {
  const f = useCurrentFrame();
  const bob = 3 * Math.sin(ciclo(f, 2));
  if (tipo === 'pastilla')
    return (
      <div style={{position: 'absolute', left: 0, right: 0, top: VY + VH + 34, textAlign: 'center', transform: `translateY(${bob}px) rotate(-2deg)`}}>
        <Pastilla size={50}>Winter POP Fest · 90s - 2000</Pastilla>
      </div>
    );
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: VY + VH + 6, textAlign: 'center', transform: `translateY(${bob}px)`}}>
      <Burbuja size={74} rot={-3}>Winter POP Fest</Burbuja>
      <Burbuja size={56} rot={-2} style={{marginLeft: -6}}>90s - 2000</Burbuja>
    </div>
  );
};

export const PopSlideCartel: React.FC<SlideCartel> = (p) => {
  const {adorno, pie} = p;
  const discos = adorno === 'discos' || adorno === 'todo';
  const esferas = adorno === 'esferas' || adorno === 'todo';
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <Tela x={0} y={0} w={PW} h={PH} r={0} marco={false} />
      <Nieve w={PW} h={PH} n={adorno === 'nieve' ? 70 : 34} a={adorno === 'nieve' ? 0.7 : 0.5} />
      {/* foquitos arriba */}
      <Serie a={[-30, 10]} b={[560, 26]} caida={48} n={14} semilla={1} />
      <Serie a={[520, 22]} b={[1110, 6]} caida={46} n={14} semilla={7} />
      <Logo />
      {/* ventana con filo blanco + azul cielo */}
      <div style={{position: 'absolute', left: VX, top: VY, width: VW, height: VH, borderRadius: R, overflow: 'hidden', background: '#172F86', zIndex: 2}}>
        <Medio {...p} />
      </div>
      <div style={{position: 'absolute', left: VX, top: VY, width: VW, height: VH, borderRadius: R, boxShadow: `0 0 0 8px #FFFFFF, 0 0 0 16px ${CIELO}, 0 24px 50px rgba(5,12,45,0.55)`, zIndex: 3}} />
      <div style={{position: 'absolute', inset: 0, zIndex: 4}}>
        {adorno === 'foquitos' && <MarcoFoquitos />}
        {esferas && <Serie a={[VX - 10, VY + 2]} b={[VX + VW + 10, VY + 2]} caida={90} n={26} semilla={3} esferas escala={1.25} />}
        {discos && (
          <>
            <BolaDisco x={VX + 64} y={VY + 120} d={118} i={0} desde={VY - 8} />
            <BolaDisco x={VX + VW - 64} y={VY + 180} d={118} i={1} desde={VY - 8} />
          </>
        )}
        {adorno === 'nieve' && (
          <>
            <BolaDisco x={VX + VW - 70} y={VY + 110} d={110} i={1} desde={VY - 8} />
          </>
        )}
      </div>
      <div style={{position: 'absolute', inset: 0, zIndex: 5}}>
        <Pie tipo={pie} />
      </div>
    </AbsoluteFill>
  );
};

const ADORNOS: [DecoCartel, PieCartel][] = [
  ['discos', 'burbuja'],
  ['esferas', 'pastilla'],
  ['foquitos', 'burbuja'],
  ['nieve', 'pastilla'],
  ['discos', 'pastilla'],
  ['foquitos', 'burbuja'],
  ['esferas', 'burbuja'],
  ['todo', 'pastilla'],
];
export const CARRUSEL_CARTEL: SlideCartel[] = CARRUSEL_POP.map((s, i) => ({...s, adorno: ADORNOS[i][0], pie: ADORNOS[i][1]}));
