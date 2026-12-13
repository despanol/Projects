#!/bin/bash
# Saca de la grabación de pantalla los tres tramos que usa el reel, como cuadros JPG.
#   bash clips.sh ruta/a/la-grabacion.mp4
# Recorta la barra de estado del celular y la barra inferior del navegador,
# y tapa la opción "Admin" del menú (solo existe en la cuenta de administrador).
set -e
cd "$(dirname "$0")"
V=$1; [ -f "$V" ] || { echo "Falta la grabación"; exit 1; }
rm -rf clips && mkdir -p clips/campus clips/lecciones clips/curso
CROP="crop=1080:1990:0:120"
# campus: menú con cambio de color y saludo (11,6 s a 14,6 s)
ffmpeg -y -loglevel error -ss 11.6 -t 3.0 -i "$V" -filter_complex \
 "[0:v]fps=30,$CROP,split[a][b];[b]crop=640:66:70:1470,scale=640:112[m];[a][m]overlay=70:1360:enable='lt(t,2.08)',scale=720:-2" \
 -q:v 3 clips/campus/f%03d.jpg
# lecciones de Inicios de Claude con "Te llevás" (17,5 s a 19,2 s)
ffmpeg -y -loglevel error -ss 17.5 -t 1.7 -i "$V" -vf "fps=30,$CROP,scale=720:-2" -q:v 3 clips/lecciones/f%03d.jpg
# página del curso: "Lo que vas a tener armado al final" (29,3 s a 30,7 s, antes de que aparezca el precio)
ffmpeg -y -loglevel error -ss 29.3 -t 1.4 -i "$V" -vf "fps=30,$CROP,scale=720:-2" -q:v 3 clips/curso/f%03d.jpg
for d in campus lecciones curso; do echo "$d $(ls clips/$d | wc -l)"; done
