import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {AZUL, BolaDisco, Burbuja, CIELO, FUENTES, FuenteBanner, PESO, Serie, Tela} from './PopEstilo';

// Banner "Winter POP Fest" para poner encima de historias (PNG con fondo transparente), estilo del cartel de los alumnos.
export const BW = 1080;
export const BH = 690;
export type BannerProps = {fuente: FuenteBanner; tela: boolean};

export const PopBanner: React.FC<BannerProps> = ({fuente, tela}) => {
  const f = useCurrentFrame();
  const flota = (k: number) => 4 * Math.sin(f / 14 + k);
  return (
    <AbsoluteFill style={{background: 'transparent'}}>
      {tela && <Tela x={30} y={50} w={BW - 60} h={BH - 80} />}
      {/* series de foquitos y esferas, como en el cartel */}
      <Serie a={[50, 470]} b={[1030, 470]} caida={150} n={30} semilla={3} esferas />
      <Serie a={[40, 72]} b={[560, 94]} caida={58} n={17} semilla={1} />
      <Serie a={[520, 88]} b={[1040, 70]} caida={54} n={17} semilla={7} />
      <BolaDisco x={150} y={412} d={124} i={0} desde={88} />
      <BolaDisco x={BW - 150} y={412} d={124} i={1} desde={88} />
      {/* textos */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 128, textAlign: 'center', transform: `translateY(${flota(0)}px)`}}>
        <Burbuja size={50} fuente={fuente} rot={-4}>This was the</Burbuja>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 192, textAlign: 'center', transform: `translateY(${flota(1)}px)`}}>
        <Burbuja size={122} fuente={fuente} rot={-2}>Winter POP Fest</Burbuja>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 354, textAlign: 'center', transform: `translateY(${flota(2)}px)`}}>
        <Burbuja size={112} fuente={fuente} rot={-1}>90s - 2000</Burbuja>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 532, textAlign: 'center'}}>
        <span style={{display: 'inline-block', padding: '8px 26px 9px', borderRadius: 40, background: '#FFFFFF', color: AZUL, fontFamily: FUENTES[fuente], fontWeight: PESO[fuente], fontSize: 32, letterSpacing: 3, boxShadow: `0 0 0 5px ${CIELO}, 0 8px 16px rgba(8,20,70,0.45)`}}>MIDDLE & HIGH SCHOOL</span>
      </div>
    </AbsoluteFill>
  );
};
