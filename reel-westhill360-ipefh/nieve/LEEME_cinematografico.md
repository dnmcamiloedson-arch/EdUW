# Video cinematográfico con nieve detrás de la persona

1. Máscara de la persona (para 4K: MW=3840 MH=2160 y downsample 0.125; usar el ORIGINAL, no el que comprime la app) (RobustVideoMatting, ONNX: `rvm_mobilenetv3_fp32.onnx` de los releases de GitHub):
   `ffmpeg -noautorotate -i in.mp4 -vf fps=24 -f rawvideo -pix_fmt rgb24 - | python3 mascara_persona_rvm.py rvm_mobilenetv3_fp32.onnx 0.4 > alpha.raw`
   (el clip A001_..._C004 trae mal la rotación: usar `-noautorotate`, el video real es horizontal 1280x720)
2. Nieve + máscara fija (escritorio, laptop, hoja, orquídeas; polígonos en `nieve_detras_persona.py`):
   `ffmpeg -noautorotate -i in.mp4 -vf "fps=24,scale=1920:1080:flags=lanczos" -f rawvideo -pix_fmt rgb24 - | python3 nieve_detras_persona.py alpha.raw 1200 | ffmpeg -f rawvideo -pix_fmt rgb24 -s 1920x1080 -r 24 -i - -i aud.wav ...`
3. Look: `eq=contrast=1.07:saturation=0.9:gamma=0.98, colorbalance (sombras frías / altas cálidas), vignette, noise`,
   franjas 2.2:1 (104 px arriba/abajo) con la imagen bajada 30 px para no cortar el cabello.
   Audio: highpass 80 + afftdn + volumen (+23.5 dB) → ≈ -15 LUFS.
4. 4K: variables NW=3840 NH=2160 (la nieve escala sola); franjas 208 px, imagen bajada 60 px.

## Look "vivo" (aprobado tras feedback: el primero se veía apagado)
`eq=contrast=1.08:saturation=1.10:brightness=0.005,curves=all='0/0 0.25/0.225 0.75/0.775 1/1',colorbalance=rs=-0.02:bs=0.025:rm=-0.012:bm=0.006,vignette=angle=PI/7` + `noise=alls=2:allf=t`
