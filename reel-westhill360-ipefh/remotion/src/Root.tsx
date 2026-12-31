import React from 'react';
import {Composition} from 'remotion';
import {Intro, INTRO_FRAMES} from './Intro';
import {Reel, REEL_FRAMES} from './Reel';
import {ReelVisita2, REEL2_FRAMES} from './Visita2';
import {FlyOverStory, FLYOVER_FRAMES} from './FlyOver';
import {VotoMujer, VOTO_FRAMES} from './VotoMujer';
import {DiaMedico, MEDICO_FRAMES} from './DiaMedico';
import {Medico3Palabras, M3P_FRAMES} from './Medico3Palabras';
import {Titanic, TITANIC_FRAMES} from './Titanic';
import {OfrendasDebate, OFRENDAS_FRAMES} from './OfrendasDebate';
import {Tdah, TDAH_FRAMES} from './Tdah';
import {Vacunacion, VACUNA_FRAMES, VAC_H, VAC_W} from './Vacunacion';
import {DiaMuertos, MUERTOS_FRAMES} from './DiaMuertos';
import {VacunacionB, VACUNA_B_FRAMES} from './VacunacionB';
import {VacunacionYa, VACUNA_YA_FRAMES} from './VacunacionYa';
import {VacunacionUltimas, VACUNA_8_FRAMES} from './VacunacionUltimas';
import {MuseoChocolate, CHOCO_FRAMES} from './MuseoChocolate';
import {MuseoBanxico, BANXICO_FRAMES} from './MuseoBanxico';
import {Gastronomica, GASTRO_FRAMES} from './Gastronomica';
import {Mystika, MYSTIKA_FRAMES} from './Mystika';
import {DopamineLand, DOPAMINE_FRAMES} from './DopamineLand';
import {HistoriaExpW, HISTORIAS, historiaFrames} from './ExpWesthillHistorias';
import {ExpWesthillReel, EXPW_REEL_FRAMES} from './ExpWesthillReel';
import {ExpWesthillRecap, EXPW_RECAP_FRAMES} from './ExpWesthillRecap';
import {ExpWesthillReelDic, EXPW_DIC_FRAMES} from './ExpWesthillReelDic';
import {NavidadCaracal, NAVIDAD_FRAMES} from './NavidadCaracal';
import {RecapNoviembre, RECAP_NOV_FRAMES} from './RecapNoviembre';
import {DIAPOSITIVAS, WrappedPreview, WRAPPED_PREVIEW_FRAMES, WRAPPED_W, WRAPPED_H} from './Wrapped';
import {CortinillaInstitute, CORTINILLA_FRAMES} from './CortinillaInstitute';
import {AjedrezInstitute, AJEDREZ_FRAMES} from './AjedrezInstitute';
import {MURAL_F, MuralAnual} from './MuralAnual';
import {ANIO_F, ANIO_FPS, Anio2027} from './Anio2027';
import {FELIZ_UW_F, FelicitacionUW} from './FelicitacionUW';
import {UW_PERFIL_FRAMES, UWFotoPerfil} from './UWFotoPerfil';
import {WI_PERFIL_FRAMES, WIFotoPerfil} from './WIFotoPerfil';
import {ALIANZA_FRAMES, AlianzaWesthill} from './AlianzaWesthill';
import {SF_FRAMES, SF_REEL_FRAMES, SF_SHOW_FRAMES, SantaFeReel, SantaFeShow, SantaFeWF} from './SantaFeWF';
import {POP2_FRAMES, POP_FRAMES, WinterPopFest, WinterPopFest2} from './WinterPopFest';
import {CARRUSEL, CH, CW, WFSlide} from './WFCarrusel';
import {POPREEL_FRAMES, PopReel} from './PopReel';
import {CARRUSEL_CARTEL, PopSlideCartel} from './PopCarruselCartel';
import {MEDICINA_FRAMES, MedicinaBeca} from './MedicinaBeca';
import {CARRUSEL_H, CARRUSEL_W, CarruselNavidad, FELICITACION_F, FelicitacionNavidad, IntroMarco, MARCO_FRAMES, MARCO_H, MARCO_W, OUTRO_FRAMES, OutroMarco} from './IntroMarco';
import {INTRO_FRAMES as INTRONAV_FRAMES, INTRO_H as INTRONAV_H, INTRO_W as INTRONAV_W, IntroNavidad} from './IntroNavidad';
import {BannerProps, BH, BW, PopBanner} from './PopBanner';
import {CARRUSEL_POP, PH, PopSlide, PW} from './PopCarrusel';
import {WF_ANUNCIO_FRAMES, WF_ELENCO_FRAMES, WF_FINAL_FRAMES, WF_REEL_FRAMES, WF_SHOW_FRAMES, WFAnuncio, WFElenco, WFFinal, WFReel, WFShow} from './WinterFestival';
import {CortinillaUniversidad, CORTINILLA_UW_FRAMES} from './CortinillaUniversidad';
import {CenaInstitute, CENA_FRAMES} from './CenaInstitute';
import {DIAPOS_SP, WrappedSPPreview, WRAPPED_SP_FRAMES, WRAPPED_SP_W, WRAPPED_SP_H, WrappedTeaser, WTEASER_FRAMES, TEASER_H} from './WrappedSP';
import {PlacaComaem, PLACA_FRAMES} from './PlacaComaem';
import {PlacaComaemVoz, PLACA_VOZ_FRAMES} from './PlacaComaemVoz';
import {GrabacionNoticia, GRAB_FRAMES} from './GrabacionNoticia';
import {BusquedaGoogle, BUSQUEDA_FRAMES} from './BusquedaGoogle';
import {Comaem, COMAEM_FRAMES, COMAEM_H, COMAEM_W} from './Comaem';
import {CongresoDerecho, CONGRESO_FRAMES} from './CongresoDerecho';
import {OpinionCongreso, OPINION_FRAMES} from './OpinionCongreso';
import {RecapOctubre, RECAP_FRAMES, RecapTeaser, RecapTeaserB, TEASER_B_FRAMES, TEASER_FRAMES} from './RecapOctubre';
import {RecapPortada} from './RecapPortada';
import {Graduacion, GRAD_FRAMES, GRAD_H, GRAD_W} from './Graduacion';
import {GradTrailer, GradVertical, GRADV_FRAMES, GRADV_H, GRADV_TRAILER_FRAMES, GRADV_W, gradTrailerFrames, gradvFrames} from './GradVertical';
import {Chapter, chapterDur, CHAPTERS, CORNHOLE_FRAMES, CornholeStory} from './Stories';
import {FPS, H, W, loadFonts} from './theme';

loadFonts();

export const Root: React.FC = () => (
  <>
    <Composition id="Reel" component={Reel} durationInFrames={REEL_FRAMES} fps={FPS} width={W} height={H} defaultProps={{music: 'original' as const}} />
    <Composition id="ReelSinMusica" component={Reel} durationInFrames={REEL_FRAMES} fps={FPS} width={W} height={H} defaultProps={{music: 'ninguna' as const}} />
    <Composition id="ReelCancion" component={Reel} durationInFrames={REEL_FRAMES} fps={FPS} width={W} height={H} defaultProps={{music: 'cancion' as const}} />
    <Composition id="Visita2" component={ReelVisita2} durationInFrames={REEL2_FRAMES} fps={FPS} width={W} height={H} defaultProps={{music: 'fondo' as const}} />
    <Composition id="Visita2MusicaOriginal" component={ReelVisita2} durationInFrames={REEL2_FRAMES} fps={FPS} width={W} height={H} defaultProps={{music: 'original' as const}} />
    <Composition id="Visita2SinMusica" component={ReelVisita2} durationInFrames={REEL2_FRAMES} fps={FPS} width={W} height={H} defaultProps={{music: 'ninguna' as const}} />
    <Composition id="FlyOver" component={FlyOverStory} durationInFrames={FLYOVER_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="FlyOverSinMusica" component={FlyOverStory} durationInFrames={FLYOVER_FRAMES} fps={FPS} width={W} height={H} defaultProps={{music: false}} />
    <Composition id="VotoMujer" component={VotoMujer} durationInFrames={VOTO_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="VotoMujerSinMusica" component={VotoMujer} durationInFrames={VOTO_FRAMES} fps={FPS} width={W} height={H} defaultProps={{music: false}} />
    <Composition id="DiaMedico" component={DiaMedico} durationInFrames={MEDICO_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="DiaMedicoSinMusica" component={DiaMedico} durationInFrames={MEDICO_FRAMES} fps={FPS} width={W} height={H} defaultProps={{music: false}} />
    <Composition id="Medico3Palabras" component={Medico3Palabras} durationInFrames={M3P_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="Medico3PalabrasSinMusica" component={Medico3Palabras} durationInFrames={M3P_FRAMES} fps={FPS} width={W} height={H} defaultProps={{music: false}} />
    <Composition id="Titanic" component={Titanic} durationInFrames={TITANIC_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="TitanicSinMusica" component={Titanic} durationInFrames={TITANIC_FRAMES} fps={FPS} width={W} height={H} defaultProps={{music: false}} />
    <Composition id="OfrendasDebate" component={OfrendasDebate} durationInFrames={OFRENDAS_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="OfrendasDebateSinMusica" component={OfrendasDebate} durationInFrames={OFRENDAS_FRAMES} fps={FPS} width={W} height={H} defaultProps={{music: false}} />
    <Composition id="Tdah" component={Tdah} durationInFrames={TDAH_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="TdahSinMusica" component={Tdah} durationInFrames={TDAH_FRAMES} fps={FPS} width={W} height={H} defaultProps={{music: false}} />
    <Composition id="Vacunacion" component={Vacunacion} durationInFrames={VACUNA_FRAMES} fps={FPS} width={VAC_W} height={VAC_H} />
    <Composition id="VacunacionHistoria" component={Vacunacion} durationInFrames={VACUNA_FRAMES} fps={FPS} width={W} height={H} defaultProps={{music: true, historia: true}} />
    <Composition id="DiaMuertos" component={DiaMuertos} durationInFrames={MUERTOS_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="VacunacionB" component={VacunacionB} durationInFrames={VACUNA_B_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="VacunacionYa" component={VacunacionYa} durationInFrames={VACUNA_YA_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="VacunacionUltimas" component={VacunacionUltimas} durationInFrames={VACUNA_8_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="MuseoChocolate" component={MuseoChocolate} durationInFrames={CHOCO_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="CenaInstitute" component={CenaInstitute} durationInFrames={CENA_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="CortinillaInstitute" component={CortinillaInstitute} durationInFrames={CORTINILLA_FRAMES} fps={FPS} width={1920} height={1080} />
    <Composition id="AjedrezInstitute" component={AjedrezInstitute} durationInFrames={AJEDREZ_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="UWFotoPerfil" component={UWFotoPerfil} durationInFrames={UW_PERFIL_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="WIFotoPerfil" component={WIFotoPerfil} durationInFrames={WI_PERFIL_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="AlianzaWesthill" component={AlianzaWesthill} durationInFrames={ALIANZA_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="SantaFeWF" component={SantaFeWF} durationInFrames={SF_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="SantaFeShow" component={SantaFeShow} durationInFrames={SF_SHOW_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="SantaFeReel" component={SantaFeReel} durationInFrames={SF_REEL_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="WinterPopFest" component={WinterPopFest} durationInFrames={POP_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="WinterPopFest2" component={WinterPopFest2} durationInFrames={POP2_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="WFAnuncio" component={WFAnuncio} durationInFrames={WF_ANUNCIO_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="WFShow" component={WFShow} durationInFrames={WF_SHOW_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="WFElenco" component={WFElenco} durationInFrames={WF_ELENCO_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="WFFinal" component={WFFinal} durationInFrames={WF_FINAL_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="WFReel" component={WFReel} durationInFrames={WF_REEL_FRAMES} fps={FPS} width={1080} height={1920} />
      <Composition id="IntroMarco" component={IntroMarco} durationInFrames={MARCO_FRAMES} fps={24} width={MARCO_W} height={MARCO_H} />
      <Composition id="OutroMarco" component={OutroMarco} durationInFrames={OUTRO_FRAMES} fps={24} width={MARCO_W} height={MARCO_H} defaultProps={{video: 'navidad/mensaje_nieve_4k.mp4', videoDesde: 1175}} />
      <Composition id="OutroMarcoAlfa" component={OutroMarco} durationInFrames={OUTRO_FRAMES} fps={24} width={MARCO_W} height={MARCO_H} defaultProps={{alfa: true}} />
      <Composition id="IntroMarcoAlfa" component={IntroMarco} durationInFrames={MARCO_FRAMES} fps={24} width={MARCO_W} height={MARCO_H} defaultProps={{alfa: true}} />
      <Composition id="HappyHolidaysInstitute" component={FelicitacionNavidad} durationInFrames={FELICITACION_F} fps={30} width={1080} height={1920} defaultProps={{logo: "logos/logo_westhill_institute_blanco.png", ar: 639 / 1591, ancho: 820}} />
      <Composition id="MuralAnual" component={MuralAnual} durationInFrames={MURAL_F} fps={30} width={1920} height={1080} defaultProps={{}} />
      <Composition id="MuralAnualVertical" component={MuralAnual} durationInFrames={MURAL_F} fps={30} width={1080} height={1920} defaultProps={{}} />
      <Composition id="Anio2027" component={Anio2027} durationInFrames={ANIO_F} fps={ANIO_FPS} width={1080} height={1920} defaultProps={{}} />
      <Composition id="Anio2027Confeti" component={Anio2027} durationInFrames={ANIO_F} fps={ANIO_FPS} width={1080} height={1920} defaultProps={{confeti: true}} />
      <Composition id="HappyHolidaysUniversidad" component={FelicitacionUW} durationInFrames={FELIZ_UW_F} fps={30} width={1080} height={1920} defaultProps={{fondo: 'verde' as const}} />
      <Composition id="HappyHolidaysUniversidadAzul" component={FelicitacionUW} durationInFrames={FELIZ_UW_F} fps={30} width={1080} height={1920} defaultProps={{fondo: 'azul' as const}} />
      <Composition id="CarruselNavidad" component={CarruselNavidad} durationInFrames={1} fps={24} width={CARRUSEL_W} height={CARRUSEL_H} />
      <Composition id="CarruselNavidadVertical" component={CarruselNavidad} durationInFrames={1} fps={24} width={1080} height={1920} defaultProps={{w: 1080, h: 1920}} />
      <Composition id="CarruselNavidadHorizontal" component={CarruselNavidad} durationInFrames={1} fps={24} width={MARCO_W} height={MARCO_H} defaultProps={{w: MARCO_W, h: MARCO_H}} />
      <Composition id="IntroNavidadFuego" component={IntroNavidad} durationInFrames={INTRONAV_FRAMES} fps={FPS} width={INTRONAV_W} height={INTRONAV_H} defaultProps={{variante: 'fuego' as const}} />
      <Composition id="IntroNavidadLuces" component={IntroNavidad} durationInFrames={INTRONAV_FRAMES} fps={FPS} width={INTRONAV_W} height={INTRONAV_H} defaultProps={{variante: 'luces' as const}} />
      <Composition id="MedicinaBeca" component={MedicinaBeca} durationInFrames={MEDICINA_FRAMES} fps={FPS} width={1080} height={1920} />
      <Composition id="PopReel" component={PopReel} durationInFrames={POPREEL_FRAMES} fps={FPS} width={1080} height={1920} />
      <Composition id="PopBanner" component={PopBanner} durationInFrames={90} fps={FPS} width={BW} height={BH} defaultProps={{fuente: 'chewy', tela: true} as BannerProps} />
      {CARRUSEL_CARTEL.map((v, i) => (<Composition key={`cartel${i}`} id={`PopCartel0${i + 1}`} component={PopSlideCartel} durationInFrames={Math.round(v.seg * FPS)} fps={FPS} width={PW} height={PH} defaultProps={v} />))}
      {CARRUSEL_POP.map((v, i) => (
        <Composition key={`pop${i}`} id={`PopCar0${i + 1}`} component={PopSlide} durationInFrames={Math.round(v.seg * FPS)} fps={FPS} width={PW} height={PH} defaultProps={v} />
      ))}
      {CARRUSEL.map((v, i) => (
        <Composition key={`car${i}`} id={`WFCar0${i + 1}`} component={WFSlide} durationInFrames={Math.round(v.seg * FPS)} fps={FPS} width={CW} height={CH} defaultProps={v} />
      ))}
    <Composition id="CortinillaUniversidad" component={CortinillaUniversidad} durationInFrames={CORTINILLA_UW_FRAMES} fps={FPS} width={1920} height={1080} />
    <Composition id="WrappedTeaser" component={WrappedTeaser} durationInFrames={WTEASER_FRAMES} fps={FPS} width={WRAPPED_SP_W} height={TEASER_H} />
    <Composition id="WrappedSPPreview" component={WrappedSPPreview} durationInFrames={WRAPPED_SP_FRAMES} fps={FPS} width={WRAPPED_SP_W} height={WRAPPED_SP_H} />
    {DIAPOS_SP.map((d) => (
      <Composition key={d.id} id={d.id} component={d.c} durationInFrames={d.dur} fps={FPS} width={WRAPPED_SP_W} height={WRAPPED_SP_H} />
    ))}
    <Composition id="WrappedPreview" component={WrappedPreview} durationInFrames={WRAPPED_PREVIEW_FRAMES} fps={FPS} width={WRAPPED_W} height={WRAPPED_H} />
    {DIAPOSITIVAS.map((d) => (
      <Composition key={d.id} id={d.id} component={d.c} durationInFrames={d.dur} fps={FPS} width={WRAPPED_W} height={WRAPPED_H} />
    ))}
    <Composition id="RecapNoviembre" component={RecapNoviembre} durationInFrames={RECAP_NOV_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="NavidadCaracal" component={NavidadCaracal} durationInFrames={NAVIDAD_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="ExpWesthillRecap" component={ExpWesthillRecap} durationInFrames={EXPW_RECAP_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="ExpWesthillReelDic" component={ExpWesthillReelDic} durationInFrames={EXPW_DIC_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="ExpWesthillReelDicSinMusica" component={ExpWesthillReelDic} durationInFrames={EXPW_DIC_FRAMES} fps={FPS} width={W} height={H} defaultProps={{music: false}} />
    <Composition id="ExpWesthillReel" component={ExpWesthillReel} durationInFrames={EXPW_REEL_FRAMES} fps={FPS} width={W} height={H} />
    {Object.keys(HISTORIAS).map((id) => (
      <Composition key={id} id={`ExpW-${id}`} component={HistoriaExpW} durationInFrames={historiaFrames(id)} fps={FPS} width={W} height={H} defaultProps={{id, music: true}} />
    ))}
    <Composition id="Mystika" component={Mystika} durationInFrames={MYSTIKA_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="DopamineLand" component={DopamineLand} durationInFrames={DOPAMINE_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="Gastronomica" component={Gastronomica} durationInFrames={GASTRO_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="MuseoBanxico" component={MuseoBanxico} durationInFrames={BANXICO_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="PlacaComaem" component={PlacaComaem} durationInFrames={PLACA_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="PlacaComaemVoz" component={PlacaComaemVoz} durationInFrames={PLACA_VOZ_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="GrabacionNoticia" component={GrabacionNoticia} durationInFrames={GRAB_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="BusquedaGoogle" component={BusquedaGoogle} durationInFrames={BUSQUEDA_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="RecapOctubre" component={RecapOctubre} durationInFrames={RECAP_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="RecapOctubreSinMusica" component={RecapOctubre} durationInFrames={RECAP_FRAMES} fps={FPS} width={W} height={H} defaultProps={{music: false}} />
    <Composition id="RecapTeaser" component={RecapTeaser} durationInFrames={TEASER_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="RecapPortada" component={RecapPortada} durationInFrames={1} fps={FPS} width={W} height={H} />
    <Composition id="RecapTeaserB" component={RecapTeaserB} durationInFrames={TEASER_B_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="Graduacion" component={Graduacion} durationInFrames={GRAD_FRAMES} fps={FPS} width={GRAD_W} height={GRAD_H} />
    <Composition id="GradVertical" component={GradVertical} durationInFrames={GRADV_FRAMES} fps={FPS} width={GRADV_W} height={GRADV_H} />
    <Composition id="GradTrailer" component={GradTrailer} durationInFrames={GRADV_TRAILER_FRAMES} fps={FPS} width={GRADV_W} height={GRADV_H} />
    <Composition id="GradVertical2" component={GradVertical} durationInFrames={gradvFrames('v2')} fps={FPS} width={GRADV_W} height={GRADV_H} defaultProps={{pista: 'v2' as const}} />
    <Composition id="GradTrailer2" component={GradTrailer} durationInFrames={gradTrailerFrames('v2')} fps={FPS} width={GRADV_W} height={GRADV_H} defaultProps={{pista: 'v2' as const}} />
    <Composition id="Comaem" component={Comaem} durationInFrames={COMAEM_FRAMES} fps={FPS} width={COMAEM_W} height={COMAEM_H} />
    <Composition id="ComaemSub" component={Comaem} durationInFrames={COMAEM_FRAMES} fps={FPS} width={COMAEM_W} height={COMAEM_H} defaultProps={{subtitulos: true}} />
    <Composition id="CongresoDerecho" component={CongresoDerecho} durationInFrames={CONGRESO_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="OpinionCongreso" component={OpinionCongreso} durationInFrames={OPINION_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="Historia3-Cornhole" component={CornholeStory} durationInFrames={CORNHOLE_FRAMES} fps={FPS} width={W} height={H} />
    {CHAPTERS.map((c) => (
      <Composition
        key={c.id}
        id={c.id}
        component={Chapter}
        durationInFrames={chapterDur(c.sections)}
        fps={FPS}
        width={W}
        height={H}
        defaultProps={{title: c.title, sections: c.sections}}
      />
    ))}
    <Composition id="Intro" component={Intro} durationInFrames={INTRO_FRAMES} fps={FPS} width={W} height={H} />
  </>
);
