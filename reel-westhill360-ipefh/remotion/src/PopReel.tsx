import React from 'react';
import {AbsoluteFill, Freeze, Img, interpolate, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame} from 'remotion';
import {Sfx} from './shots';
import {ease, tw} from './theme';
import {BolaDisco, Burbuja, CIELO, Nieve, Pastilla, Serie, Tela} from './PopEstilo';

// ---------------------------------------------------------------------------
// Winter POP Fest — REEL completo (Middle & High School), 9:16, en inglés, sólo efectos (sin música).
// Con la línea visual del cartel que hicieron los alumnos (ver PopEstilo.tsx): telón de tela azul que se abre,
// foquitos que se prenden, bolas disco, letras burbuja, "TRACK nn" en pastilla blanca y congelados como foto
// sobre la tela azul con palabra burbuja (ICONIC. / LEGEND. / OMG. ...). Junta lo mejor del Vol. 1 y Vol. 2.
// ---------------------------------------------------------------------------
const W = 1080;
const H = 1920;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const INTRO = 110;
const TELON = 18; // frames que tarda en abrirse / cerrarse el telón
const CIERRE = 135;
const CONG = 34;

type Toma = {src: string; desde: number; dur: number; track?: string; congela?: string};
const TOMAS: Toma[] = [
  {src: 'IMG_5914.mp4', desde: 0.3, dur: 80, track: 'Let the|show begin'},
  {src: 'IMG_5916.mp4', desde: 0.2, dur: 90, track: 'Back to|the 2000s'},
  {src: 'IMG_5919.mp4', desde: 0, dur: 75, track: 'The crowd|went wild'},
  {src: 'IMG_5922.mp4', desde: 3.0, dur: 95, track: 'Pure 90s|energy'},
  {src: 'IMG_5926.mp4', desde: 0.3, dur: 130, congela: 'ICONIC.'},
  {src: 'IMG_5983.mp4', desde: 0, dur: 100},
  {src: 'IMG_5927.mp4', desde: 0, dur: 110, track: 'That solo,|though', congela: 'LEGEND.'},
  {src: 'IMG_5928.mp4', desde: 0.2, dur: 105, track: 'Christmas,|pop-star style'},
  {src: 'IMG_5930.mp4', desde: 0.5, dur: 95, track: 'Nobody saw|this coming'},
  {src: 'IMG_5931.mp4', desde: 0, dur: 130, congela: 'OMG.'},
  {src: 'IMG_5932.mp4', desde: 0, dur: 90, track: 'Main character|energy'},
  {src: 'IMG_5936.mp4', desde: 0.3, dur: 140, track: 'A true|showstopper', congela: 'ROCKSTAR.'},
  {src: 'IMG_5940.mp4', desde: 0, dur: 90, track: 'Pop girl era', congela: 'SLAY.'},
  {src: 'IMG_5946.mp4', desde: 0.5, dur: 120, track: 'Boy band|season', congela: 'IN SYNC.'},
  {src: 'IMG_5950.mp4', desde: 0.5, dur: 105, track: 'Goosebumps.'},
  {src: 'IMG_5960.mp4', desde: 0.5, dur: 100, track: 'Unplugged'},
  {src: 'IMG_5967.mp4', desde: 1.0, dur: 105, track: 'Turn it up'},
  {src: 'IMG_5954.mp4', desde: 0.3, dur: 90, track: 'What a crowd'},
  {src: 'IMG_5986.mp4', desde: 3.5, dur: 110, track: 'All together|now'},
  {src: 'IMG_5987.mp4', desde: 5.0, dur: 105},
  {src: 'IMG_5955.mp4', desde: 0, dur: 140, congela: 'ENCORE!'},
];
const INI = TOMAS.reduce<number[]>((a, t, i) => [...a, i ? a[i - 1] + TOMAS[i - 1].dur : INTRO], []);
const FIN = INTRO + TOMAS.reduce((a, t) => a + t.dur, 0);
export const POPREEL_FRAMES = FIN + CIERRE;
const TRACKS = TOMAS.map((_, i) => i).filter((i) => TOMAS[i].track);
const finTrack = (i: number) => {
  const sig = TRACKS.find((j) => j > i);
  return sig === undefined ? FIN : INI[sig];
};
/** el rótulo se va antes del primer congelado de su track */
const finRotulo = (i: number) => {
  const fin = finTrack(i);
  for (let j = i; j < TOMAS.length && INI[j] < fin; j++) if (TOMAS[j].congela) return INI[j] + TOMAS[j].dur - CONG;
  return fin;
};

// ----------------------------------------------------------------- piezas
const Clip: React.FC<{t: Toma}> = ({t}) => {
  const f = useCurrentFrame();
  const z = 1.02 + 0.05 * (f / t.dur) + 0.12 * Math.exp(-f / 4);
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: '#000'}}>
      <OffthreadVideo src={staticFile(`popfest/${t.src}`)} startFrom={Math.round(t.desde * 30)} muted style={{position: 'absolute', width: W, height: H, objectFit: 'cover', transform: `scale(${z})`, filter: 'saturate(1.08) contrast(1.05)'}} />
    </AbsoluteFill>
  );
};

/** foquitos arriba (dos tramos) */
const Foquitos: React.FC<{encendido?: number; y?: number}> = ({encendido = 1, y = 0}) => (
  <>
    <Serie a={[-30, 38 + y]} b={[560, 66 + y]} caida={70} n={13} semilla={1} escala={1.35} encendido={encendido} />
    <Serie a={[520, 60 + y]} b={[1110, 32 + y]} caida={66} n={13} semilla={7} escala={1.35} encendido={encendido} />
  </>
);

/** capa fija sobre los videos: degradados, foquitos, marco blanco/azul cielo y el nombre del evento */
const Capa: React.FC = () => (
  <AbsoluteFill>
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(23,47,134,0.7) 0%, rgba(23,47,134,0) 17%, rgba(23,47,134,0) 66%, rgba(23,47,134,0.65) 100%)'}} />
    <div style={{position: 'absolute', left: 22, top: 22, right: 22, bottom: 22, borderRadius: 46, boxShadow: `inset 0 0 0 6px rgba(255,255,255,0.95), inset 0 0 0 13px ${CIELO}`}} />
    <Foquitos />
    <div style={{position: 'absolute', left: 0, right: 0, top: 150, textAlign: 'center'}}>
      <Burbuja size={62} rot={-2}>Winter POP Fest</Burbuja>
    </div>
  </AbsoluteFill>
);

/** rótulo de cada track: pastilla "TRACK nn" + frase en letras burbuja que entran palabra por palabra */
const Rotulo: React.FC<{n: number; texto: string; dur: number}> = ({n, texto, dur}) => {
  const f = useCurrentFrame();
  const lineas = texto.split('|');
  const largo = Math.max(...lineas.map((l) => l.length));
  const size = largo > 12 ? 104 : 120;
  const sale = tw(f, [dur - 9, dur], [0, 1], ease.in);
  const pp = spring({frame: f, fps: 30, config: {damping: 11, stiffness: 180}});
  let k = 0;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 1390, textAlign: 'center', opacity: 1 - sale, transform: `scale(${1 - 0.25 * sale}) translateY(${-6 * Math.sin(f / 12)}px)`}}>
      <div style={{transform: `scale(${pp}) rotate(-3deg)`, marginBottom: 10}}>
        <Pastilla size={30}>♪ TRACK {String(n).padStart(2, '0')}</Pastilla>
      </div>
      {lineas.map((l, li) => (
        <div key={li} style={{marginTop: li ? -size * 0.22 : 0}}>
          {l.split(' ').map((w, wi) => {
            const d = 5 + 3 * k++;
            const s = spring({frame: f - d, fps: 30, config: {damping: 9, stiffness: 200}});
            return (
              <span key={wi} style={{display: 'inline-block', transform: `scale(${s}) rotate(${(1 - s) * -12 - 2}deg)`, margin: `0 ${-size * 0.015}px`}}>
                <Burbuja size={size}>{w}</Burbuja>
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

/** congelado: la imagen se detiene y se vuelve foto sobre la tela azul, con palabra burbuja */
const Congelado: React.FC<{t: Toma}> = ({t}) => {
  const f = useCurrentFrame();
  const fz = t.dur - CONG;
  const l = f - fz;
  if (l < 0) return null;
  const p = tw(l, [0, 8], [0, 1], ease.out);
  const q = spring({frame: l - 6, fps: 30, config: {damping: 8, stiffness: 220}});
  const cw = 820;
  const ch = 1120;
  return (
    <AbsoluteFill>
      <Tela x={0} y={0} w={W} h={H} r={0} marco={false} />
      <Nieve w={W} h={H} n={36} a={0.5} />
      <Serie a={[60, 1560]} b={[1020, 1560]} caida={150} n={24} semilla={3} esferas escala={1.4} />
      <BolaDisco x={150} y={1740 + 30 * (1 - p)} d={140} i={0} desde={1600} />
      <BolaDisco x={W - 150} y={1740 + 30 * (1 - p)} d={140} i={1} desde={1600} />
      <div style={{position: 'absolute', left: (W - cw) / 2, top: 250, width: cw, height: ch, transform: `rotate(${-4 * p}deg) scale(${1.22 - 0.22 * p})`, borderRadius: 30, padding: 20, background: '#fff', boxShadow: `0 0 0 9px ${CIELO}, 0 30px 60px rgba(5,12,45,0.55)`}}>
        <div style={{position: 'relative', width: '100%', height: '100%', borderRadius: 16, overflow: 'hidden'}}>
          <Freeze frame={fz}>
            <div style={{position: 'absolute', left: -(W - (cw - 40)) / 2, top: -(H - (ch - 40)) / 2, width: W, height: H}}>
              <Clip t={t} />
            </div>
          </Freeze>
        </div>
      </div>
      <Foquitos />
      <div style={{position: 'absolute', left: 0, right: 0, top: 1300, textAlign: 'center', opacity: Math.min(1, q * 2), transform: `scale(${0.3 + 0.7 * q}) rotate(-6deg)`}}>
        <Burbuja size={200}>{t.congela ?? ''}</Burbuja>
      </div>
      <AbsoluteFill style={{background: '#fff', opacity: interpolate(l, [0, 1, 7], [0, 0.9, 0], clamp)}} />
    </AbsoluteFill>
  );
};

/** portada: telón azul, se prenden los foquitos, bajan las bolas disco y saltan las letras */
const Portada: React.FC = () => {
  const f = useCurrentFrame();
  const baja = (d: number) => spring({frame: f - d, fps: 30, config: {damping: 10, stiffness: 90}});
  const salta = (d: number) => spring({frame: f - d, fps: 30, config: {damping: 9, stiffness: 200}});
  const pal = (txt: string, d: number, size: number, rot = 0) => {
    const s = salta(d);
    return (
      <span style={{display: 'inline-block', transform: `scale(${s}) rotate(${(1 - s) * -14 + rot}deg)`, margin: `0 ${-size * 0.03}px`}}>
        <Burbuja size={size}>{txt}</Burbuja>
      </span>
    );
  };
  return (
    <AbsoluteFill>
      <Tela x={0} y={0} w={W} h={H} r={0} marco={false} />
      <Nieve w={W} h={H} n={44} a={0.55} />
      <Foquitos encendido={tw(f, [2, 30], [0, 1], ease.inOut)} />
      <Serie a={[40, 300]} b={[1040, 300]} caida={170} n={26} semilla={5} esferas escala={1.4} />
      <Serie a={[40, 1640]} b={[1040, 1640]} caida={150} n={26} semilla={9} esferas escala={1.4} />
      <BolaDisco x={190} y={-200 + 1630 * baja(10)} d={170} i={0} desde={0} />
      <BolaDisco x={W - 190} y={-200 + 1630 * baja(14)} d={170} i={1} desde={0} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 470, textAlign: 'center'}}>{pal('This was the', 26, 76, -4)}</div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 570, textAlign: 'center'}}>
        {pal('Winter', 32, 170, -3)}
        <br />
        {pal('POP', 37, 190, -2)} {pal('Fest', 41, 190, -2)}
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1000, textAlign: 'center'}}>{pal('90s - 2000', 50, 150, -1)}</div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1230, textAlign: 'center', transform: `scale(${salta(62)})`}}>
        <Pastilla size={40}>MIDDLE & HIGH SCHOOL</Pastilla>
      </div>
    </AbsoluteFill>
  );
};

/** cierre: telón cerrado, "That's a wrap!" y logo */
const Final: React.FC = () => {
  const f = useCurrentFrame();
  const salta = (d: number) => spring({frame: f - d, fps: 30, config: {damping: 9, stiffness: 200}});
  const logo = tw(f, [58, 72], [0, 1], ease.out);
  return (
    <AbsoluteFill>
      <Tela x={0} y={0} w={W} h={H} r={0} marco={false} />
      <Nieve w={W} h={H} n={44} a={0.55} />
      <Foquitos />
      <Serie a={[40, 300]} b={[1040, 300]} caida={170} n={26} semilla={5} esferas escala={1.4} />
      <BolaDisco x={170} y={800} d={180} i={0} desde={0} />
      <BolaDisco x={W - 170} y={800} d={180} i={1} desde={0} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 520, textAlign: 'center', transform: `scale(${salta(14)}) rotate(-4deg)`}}>
        <Burbuja size={150}>That's a</Burbuja>
        <br />
        <Burbuja size={190}>wrap!</Burbuja>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1010, textAlign: 'center', transform: `scale(${salta(34)})`}}>
        <Burbuja size={96} rot={-2}>Winter POP Fest</Burbuja>
        <br />
        <Burbuja size={80} rot={-1}>90s - 2000</Burbuja>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1420, textAlign: 'center', opacity: logo}}>
        <Img src={staticFile('institute/logo_institute_blanco.png')} style={{width: 520, transform: `scale(${0.85 + 0.15 * logo})`, filter: 'drop-shadow(0 4px 0 rgba(8,20,70,0.6))'}} />
      </div>
    </AbsoluteFill>
  );
};

/** telón: dos mitades de una escena que se abren (abre=true) o se cierran */
const Telon: React.FC<{abre: boolean; children: React.ReactNode}> = ({abre, children}) => {
  const f = useCurrentFrame();
  const p = tw(f, [0, TELON], [0, 1], ease.inOut);
  const dx = (abre ? p : 1 - p) * (W / 2 + 40);
  const mitad = (izq: boolean) => (
    <AbsoluteFill style={{clipPath: izq ? 'inset(0 50% 0 0)' : 'inset(0 0 0 50%)', transform: `translateX(${izq ? -dx : dx}px)`}}>
      {children}
      <div style={{position: 'absolute', top: 0, bottom: 0, width: 14, left: izq ? W / 2 - 14 : W / 2, background: CIELO, boxShadow: '0 0 0 4px #fff'}} />
    </AbsoluteFill>
  );
  return (
    <AbsoluteFill>
      {mitad(true)}
      {mitad(false)}
    </AbsoluteFill>
  );
};

export const PopReel: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: '#172F86'}}>
      {TOMAS.map((t, i) => (
        <Sequence key={i} from={INI[i]} durationInFrames={t.dur}>
          <Clip t={t} />
        </Sequence>
      ))}
      <Sequence from={INTRO} durationInFrames={FIN - INTRO}>
        <Capa />
      </Sequence>
      {TOMAS.map((t, i) =>
        t.congela ? (
          <Sequence key={`c${i}`} from={INI[i]} durationInFrames={t.dur}>
            <Congelado t={t} />
          </Sequence>
        ) : null,
      )}
      {TRACKS.map((i, n) => (
        <Sequence key={`t${i}`} from={INI[i]} durationInFrames={finRotulo(i) - INI[i]}>
          <Rotulo n={n + 1} texto={TOMAS[i].track ?? ''} dur={finRotulo(i) - INI[i]} />
        </Sequence>
      ))}
      {/* portada y telón que se abre */}
      <Sequence durationInFrames={INTRO}>
        <Portada />
      </Sequence>
      <Sequence from={INTRO} durationInFrames={TELON}>
        <Telon abre>
          <Freeze frame={INTRO - 1}>
            <Portada />
          </Freeze>
        </Telon>
      </Sequence>
      {/* telón que se cierra (sobre el último congelado detenido) y final */}
      <Sequence from={FIN} durationInFrames={TELON}>
        <Freeze frame={TOMAS[TOMAS.length - 1].dur - 1}>
          <Congelado t={TOMAS[TOMAS.length - 1]} />
        </Freeze>
      </Sequence>
      <Sequence from={FIN} durationInFrames={TELON}>
        <Telon abre={false}>
          <Freeze frame={0}>
            <Final />
          </Freeze>
        </Telon>
      </Sequence>
      <Sequence from={FIN + TELON}>
        <Final />
      </Sequence>
      {/* destello al cortar */}
      <AbsoluteFill style={{background: '#fff', pointerEvents: 'none', opacity: INI.slice(1).reduce((a, t) => a + interpolate(f, [t, t + 1, t + 5], [0, 0.3, 0], clamp), 0)}} />
      <AbsoluteFill style={{background: '#000', opacity: interpolate(f, [POPREEL_FRAMES - 12, POPREEL_FRAMES], [0, 1], clamp)}} />
      {/* efectos */}
      <Sfx at={2} name="ref_charge_taps" volume={0.35} />
      <Sfx at={10} name="cx_chime" volume={0.35} />
      <Sfx at={20} name="cx_boing" volume={0.3} />
      <Sfx at={26} name="pop" volume={0.45} />
      <Sfx at={32} name="pop" volume={0.5} />
      <Sfx at={37} name="pop" volume={0.5} />
      <Sfx at={41} name="pop" volume={0.5} />
      <Sfx at={50} name="cx_hop" volume={0.45} />
      <Sfx at={62} name="ref_tap" volume={0.45} />
      <Sfx at={INTRO - 4} name="whoosh_largo" volume={0.45} />
      <Sfx at={INTRO + 2} name="pf_scratch" volume={0.45} />
      {INI.slice(1).map((t, i) => (
        <Sfx key={`s${i}`} at={t} name="ref_swoosh_short" volume={0.3} />
      ))}
      {TRACKS.map((i) => (
        <React.Fragment key={`d${i}`}>
          <Sfx at={INI[i] + 1} name="pop" volume={0.35} />
          <Sfx at={INI[i] + 6} name="cx_hop" volume={0.25} />
        </React.Fragment>
      ))}
      {TOMAS.map((t, i) =>
        t.congela ? (
          <React.Fragment key={`cs${i}`}>
            <Sfx at={INI[i] + t.dur - CONG} name="ref_shutter" volume={0.5} />
            <Sfx at={INI[i] + t.dur - CONG + 6} name="cx_slam" volume={0.42} />
            <Sfx at={INI[i] + t.dur - CONG + 10} name="cx_chime" volume={0.22} />
          </React.Fragment>
        ) : null,
      )}
      <Sfx at={FIN - 2} name="whoosh_largo" volume={0.45} />
      <Sfx at={FIN + TELON + 12} name="pop" volume={0.5} />
      <Sfx at={FIN + TELON + 32} name="cx_hop" volume={0.4} />
      <Sfx at={FIN + TELON + 58} name="cx_chime" volume={0.4} />
    </AbsoluteFill>
  );
};
