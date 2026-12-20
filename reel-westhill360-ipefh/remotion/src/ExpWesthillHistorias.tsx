import React from 'react';
import {AbsoluteFill, Audio, interpolate, Sequence, staticFile} from 'remotion';
import {Grain} from './components';
import {CTA_F, Cta} from './ExpWesthillReel';
import {LlegadaText, S, Section, sectionDur, SectionsPlayer, TitleCard} from './Reel';
import {Banner, SectionLabel, Sfx} from './shots';
import {INTRO_HIST_F, IntroHistoria, InicioRecorrido, RECORRIDO_F} from './IntroHistoria';

// ---------------------------------------------------------------------------
// Experiencia Westhill (visita sin actividades: conferencia + recorrido): historias "en tiempo real".
// Cada historia (9:16, 10–15 s) usa la identidad del formato 360 (banderín UW, cinta azul con subtítulo
// manuscrito neón, entradas de toma tipo tarjeta/barrido/zoom, efectos) y música original sin derechos
// (python3 sfx/generar_musica.py remotion/public/expw/historias.wav 64 62 999 2), arrancando en su drop.
// Después, con los mismos clips (public/proxies/expw), se arma el video final.
// ---------------------------------------------------------------------------
const v = (n: string) => `expw/IMG_${n}`;
// diciembre 2026: clips en public/proxies/expwdic (media/expwdic/proxies)
const d = (n: string) => `expwdic/IMG_${n}`;

export const HISTORIAS: Record<string, Section[]> = {
  conferencia: [
    {name: 'bienvenida', items: [{dur: 54, el: <TitleCard small="¡Empezamos con la" big="Experiencia Westhill!" bg="blue" />}]},
    {
      name: 'conferencia',
      shade: true,
      overlay: <SectionLabel name="Conferencia" sub="Experiencia Westhill" />,
      items: [S(v('4908'), 1.8, 2.6, 'card'), S(v('4904'), 0.6, 2.4, 'whipL'), S(v('4907'), 0.8, 2.4, 'zoom'), S(v('4909'), 1.5, 2.6, 'whipR')],
    },
  ],
  masterclass: [
    {
      name: 'masterclass',
      shade: true,
      overlay: <SectionLabel name="Master Class" sub="Dr. Juan José Loera Pineda" />,
      items: [S(v('4914'), 0.8, 2.8, 'card'), S(v('4913'), 0.6, 2.4, 'whipL'), S(v('4915'), 1.2, 2.4, 'zoom'), S(v('4918'), 1.5, 2.6, 'whipR'), S(v('4921'), 2.1, 2.8, 'zoom')],
    },
  ],
  hospital: [
    {
      name: 'hospital',
      shade: true,
      overlay: <SectionLabel name="Hospital Westhill" sub="de simulación" />,
      items: [
        S(v('4925'), 0.3, 2.4, 'card'),
        S(v('4928'), 0.4, 2.6, 'whipL'),
        S(v('4931'), 0.6, 1.6, 'zoom'),
        S(v('4934'), 0.6, 1.6, 'whipR'),
        S(v('4951'), 0.1, 1.6, 'zoom'),
        S(v('4952'), 0.8, 2.8, 'whipL'),
      ],
    },
  ],
  suturas: [
    {
      name: 'suturas',
      shade: true,
      overlay: <SectionLabel name="Taller de suturas" sub="¡manos a la obra!" />,
      items: [
        S(v('4944'), 0.3, 2.2, 'card'),
        S(v('4941'), 0.6, 1.6, 'whipL'),
        S(v('4943'), 0.5, 1.6, 'zoom'),
        S(v('4957'), 0.8, 2.0, 'whipR'),
        S(v('4960'), 2.5, 2.2, 'zoom'),
        S(v('4958'), 2.2, 1.8, 'whipL'),
        S(v('4961'), 1.0, 2.0, 'zoom'),
      ],
    },
  ],
  laboratorios: [
    {
      name: 'laboratorios',
      shade: true,
      overlay: <SectionLabel name="Laboratorios" sub="Westhill" />,
      items: [
        S(v('4966'), 0.4, 2.4, 'card'),
        S(v('4970'), 0.2, 3.2, 'whipL'),
        S(v('4968'), 1.0, 2.6, 'zoom'),
        S(v('4971'), 0.8, 2.8, 'whipR'),
      ],
    },
  ],
  anatomia: [
    {
      name: 'anatomia',
      shade: true,
      overlay: <SectionLabel name="Laboratorio de Anatomía" sub="aprender de cerca" />,
      items: [
        S(v('4978'), 0.3, 2.4, 'card'),
        S(v('4983'), 1.0, 2.0, 'whipL'),
        S(v('4986'), 1.2, 2.2, 'zoom'),
        S(v('4985'), 1.8, 1.6, 'whipR'),
        S(v('4993'), 0.6, 2.0, 'zoom'),
        S(v('4995'), 1.2, 2.0, 'whipL'),
      ],
    },
  ],
  alberca: [
    {
      name: 'alberca',
      shade: true,
      overlay: <SectionLabel name="Alberca y Gimnasio" sub="deporte en Westhill" />,
      items: [
        S(v('4977'), 0.5, 2.6, 'card'),
        S(v('4974'), 0.4, 2.4, 'whipL'),
        S(v('4976'), 2.0, 2.0, 'zoom'),
        S(v('4973'), 1.6, 3.0, 'whipR'),
      ],
    },
  ],
  // ---- DICIEMBRE 2026 ----
  'dic-inicio': [
    // intro de franjas: la central (IMG_6315 desde 0.4 s) se abre a pantalla completa y sigue como primera toma
    {name: 'intro', items: [{dur: INTRO_HIST_F, el: <IntroHistoria izq={{clip: d('6313'), desde: 0.5}} centro={{clip: d('6315'), desde: 0.4}} der={{clip: d('6316'), desde: 0.5}} />}]},
    {
      name: 'conferencia',
      shade: true,
      overlay: <SectionLabel name="Conferencia" sub="Experiencia Westhill" />,
      items: [S(d('6315'), 0.4 + INTRO_HIST_F / 30, 2.4, 'none'), S(d('6313'), 1.0, 2.4, 'whipL'), S(d('6316'), 1.5, 2.4, 'zoom'), S(d('6317'), 0.6, 2.8, 'whipR')],
    },
  ],
  'dic-masterclass': [
    {
      name: 'masterclass',
      shade: true,
      overlay: <SectionLabel name="Master Class" sub="Dr. Armando Ávila" info="Director Técnico de la FMUW" />,
      items: [
        S(d('6323'), 0.5, 2.8, 'card'),
        S(d('C002'), 0.4, 2.6, 'whipL'),
        S(d('6318'), 0.6, 2.4, 'zoom'),
        S(d('7697'), 2.0, 2.6, 'whipR'),
        S(d('C002'), 3.4, 2.4, 'zoom'),
        S(d('6329'), 0.3, 2.6, 'whipL'), // lámina «¡Tu futuro comienza aquí!» con el QR
      ],
    },
  ],
  // separador entre la Master Class y las paradas del recorrido
  'dic-recorrido': [{name: 'recorrido', items: [{dur: RECORRIDO_F, el: <InicioRecorrido />}]}],
  'dic-suturas': [
    {
      name: 'suturas',
      shade: true,
      overlay: <SectionLabel name="Taller de suturas" sub="¡manos a la obra!" />,
      items: [
        S(d('7709'), 0.5, 2.2, 'card'), // entran al quirófano
        S(d('6343'), 0.3, 1.4, 'zoom'), // lámpara quirúrgica
        S(d('6341'), 0.3, 1.5, 'whipL'), // pad de sutura e instrumental
        S(d('6350'), 0.4, 1.8, 'whipR'), // instructores
        S(d('6349'), 3.0, 1.6, 'zoom'), // grupo con bata
        S(d('6368'), 0.5, 1.8, 'whipL'),
        S(d('6369'), 0.5, 1.8, 'zoom'),
        S(d('6371'), 2.0, 1.8, 'whipR'),
        S(d('6365'), 1.0, 1.8, 'zoom'),
        S(d('6367'), 0.8, 2.2, 'whipL'), // close-up de las manos suturando
      ],
    },
  ],
  'dic-anatomia': [
    {
      name: 'anatomia',
      shade: true,
      overlay: <SectionLabel name="Laboratorio de Anatomía" sub="aprender de cerca" />,
      items: [
        S(d('6339'), 0.3, 2.2, 'card'), // entran al anfiteatro
        S(d('6338'), 1.5, 2.2, 'whipL'), // explicación junto a las mesas
        S(d('6335'), 0.5, 2.2, 'zoom'),
        S(d('6336'), 2.0, 2.4, 'whipR'), // mesa con el modelo anatómico
        S(d('6337'), 0.3, 2.4, 'zoom'),
      ],
    },
  ],
  'dic-hospital': [
    {
      name: 'hospital',
      shade: true,
      overlay: <SectionLabel name="Hospital Westhill" sub="de simulación" />,
      items: [
        S(d('6352'), 0.2, 2.2, 'card'), // letrero WESTHILL HOSPITAL
        S(d('7719'), 8.0, 2.4, 'whipL'), // cruzan las puertas con bata
        S(d('7716'), 0.5, 2.2, 'zoom'), // sala con camas
        S(d('6356'), 0.5, 2.2, 'whipR'), // paciente simulado
        S(d('6354'), 0.3, 1.8, 'zoom'), // monitor de signos
        S(d('6362'), 0.5, 2.4, 'whipL'),
        S(d('7719'), 16.5, 2.4, 'zoom'), // alumnos con bata junto al paciente
      ],
    },
  ],
  'dic-laboratorios': [
    {
      name: 'laboratorios',
      shade: true,
      overlay: <SectionLabel name="Laboratorios" sub="Westhill" />,
      items: [
        S(d('6331'), 0.0, 1.8, 'card'), // letrero BIOQUÍMICA y entran
        S(d('6332'), 0.5, 1.8, 'whipL'), // pasillo con vitrinas
        S(d('6334'), 0.0, 2.4, 'zoom'), // letrero MICROBIOLOGÍA y entran
        S(d('6334'), 5.0, 2.4, 'whipR'),
        S(d('6330'), 0.5, 2.4, 'zoom'), // laboratorio completo
      ],
    },
  ],
  'dic-alberca': [
    {
      name: 'alberca',
      shade: true,
      overlay: <SectionLabel name="Alberca y Gimnasio" sub="deporte en Westhill" />,
      items: [
        S(d('6374'), 0.3, 2.0, 'card'), // entran a la alberca
        S(d('6375'), 0.5, 2.4, 'whipL'),
        S(d('6376'), 0.3, 2.2, 'zoom'),
        S(d('7739'), 1.5, 2.2, 'whipR'),
        S(d('7734'), 1.0, 2.2, 'zoom'), // gimnasio / cancha
        S(d('7735'), 3.5, 2.0, 'whipL'), // van a los costales
        S(d('7735'), 6.0, 2.8, 'zoom'), // ¡patada al costal!
      ],
    },
  ],
  // cierre de diciembre: el final de la visita (IMG_7742) con ráfaga de momentos, "¡Gracias!" y el CTA
  'dic-cierre': [
    {
      name: 'gracias',
      overlay: <LlegadaText title="¡Gracias!" script="por vivir la Experiencia" />,
      items: [S(d('7742'), 0.0, 1.0, 'zoom'), S(d('6315'), 0.5, 0.6, 'whipL'), S(d('6367'), 0.8, 0.6, 'whipR'), S(d('6356'), 0.5, 0.6, 'zoom'), S(d('7735'), 6.0, 0.6, 'whipL'), S(d('7742'), 3.0, 1.8, 'zoom')],
    },
    {
      name: 'cta',
      items: [
        {
          dur: CTA_F,
          el: (
            <>
              <Cta bg={d('6375')} bgDesde={1} />
              <Sfx at={8} name="whoosh" volume={0.3} />
              <Sfx at={64} name="pop" volume={0.35} />
              {Array.from({length: 9}).map((_, i) => (
                <Sfx key={i} at={82 + i * 3} name="click" volume={0.25} />
              ))}
              <Sfx at={118} name="click" volume={0.6} />
              <Sfx at={150} name="ding" volume={0.35} />
            </>
          ),
        },
      ],
    },
  ],
  // historia de cierre: ráfaga de momentos con "¡Gracias!" y el mismo CTA del reel (uw.edu.mx y redes)
  cierre: [
    {
      name: 'gracias',
      overlay: <LlegadaText title="¡Gracias!" script="por vivir la Experiencia" />,
      items: [S(v('4908'), 1.8, 0.6, 'zoom'), S(v('4915'), 2.0, 0.6, 'whipL'), S(v('4952'), 0.2, 0.6, 'whipR'), S(v('4960'), 2.5, 0.6, 'zoom'), S(v('4978'), 0.4, 0.6, 'whipL'), S(v('4977'), 0.6, 1.0, 'zoom')],
    },
    {
      name: 'cta',
      items: [
        {
          dur: CTA_F,
          el: (
            <>
              <Cta />
              <Sfx at={8} name="whoosh" volume={0.3} />
              <Sfx at={64} name="pop" volume={0.35} />
              {Array.from({length: 9}).map((_, i) => (
                <Sfx key={i} at={82 + i * 3} name="click" volume={0.25} />
              ))}
              <Sfx at={118} name="click" volume={0.6} />
              <Sfx at={150} name="ding" volume={0.35} />
            </>
          ),
        },
      ],
    },
  ],
};

export const historiaFrames = (id: string) => HISTORIAS[id].reduce((a, s) => a + sectionDur(s), 0);

const MUSICA = 'expw/historias.wav';
const DROP = 2.0;

export const HistoriaExpW: React.FC<{id: string; music?: boolean}> = ({id, music = true}) => {
  const total = historiaFrames(id);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <SectionsPlayer sections={HISTORIAS[id]} />
      <Sequence durationInFrames={id === 'cierre' || id === 'dic-cierre' ? sectionDur(HISTORIAS[id][0]) : undefined}>
        <Banner />
      </Sequence>
      <Grain opacity={0.05} />
      {music && (
        <Sequence>
          <Audio
            src={staticFile(MUSICA)}
            startFrom={Math.round((DROP - 0.1) * 30)}
            volume={(fr) => interpolate(fr, [0, 4, total - 24, total], [0, 0.6, 0.6, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}
          />
        </Sequence>
      )}
    </AbsoluteFill>
  );
};
