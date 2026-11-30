#!/bin/bash
# Arma la pista de efectos de un corto y la monta sobre el video.
#   bash audio/mezcla.sh crm|tienda [-vertical] [nombre-de-salida]
# Lee los tiempos de audio/efectos-<video>.txt (una línea por efecto: archivo volumen_dB segundos...).
# Los efectos de audio/sfx son los mismos del video de posicionamiento (librería @remotion/sfx, remotion.media).
set -e
cd "$(dirname "$0")/.."
VIDEO=$1; SUF=$2; NOMBRE=${3:-corto-$VIDEO}
S=audio/sfx; IN=(); F=""; MIX=""; N=0
while read -r f v ts; do
  [[ -z "$f" || "$f" == \#* ]] && continue
  for t in $ts; do
    IN+=(-i "$S/$f.wav"); F+="[$N:a]aresample=48000,volume=${v}dB,adelay=$(awk "BEGIN{printf \"%d\", $t*1000}"):all=1[s$N];"; MIX+="[s$N]"; N=$((N+1))
  done
done < "audio/efectos-$VIDEO.txt"
SRC=out/sin-audio-$VIDEO$SUF.mp4
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$SRC")
ffmpeg -y -loglevel error "${IN[@]}" -filter_complex "${F}${MIX}amix=inputs=${N}:normalize=0,alimiter=limit=0.89,apad[out]" \
  -map "[out]" -t "$DUR" -ac 2 -c:a pcm_s16le "out/efectos-$VIDEO$SUF.wav"
ffmpeg -y -loglevel error -i "$SRC" -i "out/efectos-$VIDEO$SUF.wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -movflags +faststart "out/$NOMBRE$SUF.mp4"
rm -f "out/efectos-$VIDEO$SUF.wav"
echo "Listo: out/$NOMBRE$SUF.mp4"
