#!/usr/bin/env bash
# Uso: scripts/render.sh shorts/NNN-nombre            -> vídeo final NNN-nombre.mp4
#      scripts/render.sh shorts/NNN-nombre 120 foto.png -> un fotograma para revisar
#      scripts/render.sh shorts/NNN-nombre portada       -> miniatura NNN-nombre.jpg
set -euo pipefail
cd "$(dirname "$0")/.."
D=${1%/}; N=$(basename "$D"); O=(--public-dir="$D/public" --log=error --timeout=120000)
# swangle solo hace falta con 3D; en dibujo plano multiplica por diez el tiempo
grep -qE "m3d|from 'three'" "$D/src/index.tsx" && O+=(--gl=swangle) || true
B=/opt/pw-browsers/headless_shell_as_downloaded/chrome-headless-shell
[ -x "$B" ] && O+=(--browser-executable="$B")
if [ "${2:-}" = portada ]; then npx remotion still "$D/src/index.tsx" Portada "$D/$N.jpg" --image-format=jpeg --jpeg-quality=88 "${O[@]}"; ls -l "$D/$N.jpg"; exit; fi
if [ $# -ge 3 ]; then npx remotion still "$D/src/index.tsx" Short "$3" --frame="$2" --scale=0.4 "${O[@]}"; exit; fi
npx remotion render "$D/src/index.tsx" Short "$D/$N.tmp.mp4" --concurrency=4 --crf=23 "${O[@]}"
ffmpeg -v error -y -i "$D/$N.tmp.mp4" -c:v copy -af loudnorm=I=-14:TP=-1.5 -ar 48000 -c:a aac -b:a 192k -movflags +faststart "$D/$N.mp4"
rm "$D/$N.tmp.mp4"
ffprobe -v error -show_entries stream=codec_name,width,height:format=duration,size -of compact "$D/$N.mp4"
