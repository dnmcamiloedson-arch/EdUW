#!/bin/bash
# Historias de la Experiencia Westhill en HD (1080×1920, H.264 alta calidad ~10–15 Mbps) → media/out/expw_dic/
# Uso: scripts/historias_hd.sh <Composición> <NombreSalida>   p. ej. ExpW-dic-inicio Historia1_Empezo_Experiencia_Westhill
# Los proxies de media/expwdic/proxies se hacen con crf 10 (lanczos) para no perder nitidez antes del render.
cd "$(dirname "$0")/../remotion"
OUT=../media/out/expw_dic
mkdir -p $OUT
npx remotion render src/index.ts "$1" "$OUT/$2_HD.mp4" --concurrency=4 --crf=12 --x264-preset=slow --audio-bitrate=320k --log=error && echo "OK $OUT/$2_HD.mp4"
