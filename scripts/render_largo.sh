#!/usr/bin/env bash
# Uso: scripts/render_largo.sh largos/NNN-nombre [ESCALA] [SALIDA.mp4]. Renderiza en partes de 40 s y las une con el sonido.
# Si se corta, al repetirlo sigue por donde iba; para empezar de cero, borra .cache/partes/NNN-nombre.
set -euo pipefail
cd "$(dirname "$0")/.."
D=${1%/}; N=$(basename "$D"); E=${2:-1}; OUT=${3:-$D/$N.mp4}; P=.cache/partes/$N; B=/opt/pw-browsers/headless_shell_as_downloaded/chrome-headless-shell
O=(--log=error --gl=swangle --muted --concurrency=4 --scale="$E" --crf="${CRF:-25}"); [ -x "$B" ] && O+=(--browser-executable="$B")
# Las partes solo valen para el mismo código, tiempos y escala
H=$( (cat "$D/src/"* "$D/guion.json" lib/m3d.tsx; echo "$E ${CRF:-25}") | sha1sum | cut -c1-12); [ "$(cat "$P/huella" 2>/dev/null)" = "$H" ] || { rm -rf "$P"; mkdir -p "$P"; }
[ -f "$P/huella" ] || { npx remotion bundle "$D/src/index.tsx" --public-dir="$D/public" --out-dir="$PWD/$P/paq" --log=error >/dev/null; echo "$H" > "$P/huella"; }
T=$(python3 -c "import json,math;print(math.ceil((json.load(open('$D/src/tiempos.json'))[-1][1]+1.2)*30))"); : > "$P/lista"
for ((a = 0, i = 100; a < T; a += 1200, i++)); do
  f=$P/$i.mp4; z=$((a + 1199 < T ? a + 1199 : T - 1)); echo "file '$PWD/$f'" >> "$P/lista"
  [ -s "$f" ] || { npx remotion render "$P/paq" Short "$P/tmp.mp4" --frames=$a-$z "${O[@]}" >/dev/null; mv "$P/tmp.mp4" "$f"; echo "$(date +%T) $z/$T"; }
done
ffmpeg -v error -y -f concat -safe 0 -i "$P/lista" -i "$D/public/voz.wav" -i "$D/public/fondo.wav" -filter_complex "[1]aresample=48000,acompressor=threshold=-24dB:ratio=2.5:attack=5:release=150:makeup=2,apad[v];[2]aresample=48000,volume=0.35[f];[v][f]amix=2:duration=longest:normalize=0,loudnorm=I=-14:TP=-1.5,volume=1.5dB,alimiter=limit=0.84:level=false[a]" \
  -map 0:v -map "[a]" -c:v copy -ar 48000 -c:a aac -b:a 192k -t "$(python3 -c "print($T/30)")" -movflags +faststart "$OUT"
ffprobe -v error -show_entries stream=codec_name,width,height:format=duration,size -of compact "$OUT"
