#!/bin/bash
# Versión para TikTok: mete la miniatura en los últimos 6 fotogramas y dice qué milisegundo señalar como portada.
# La cuenta es personal y TikTok ignora la imagen de portada (`videoThumbnailUrl`); un fotograma del vídeo sí lo acepta.
# Uso: scripts/tiktok.sh shorts/NNN-nombre  ->  NNN-nombre-tiktok.mp4 y "videoCoverMilliseconds N"
set -euo pipefail
n=$(basename "$1"); v="$1/$n.mp4"; sal="$1/$n-tiktok.mp4"
f=$(ffprobe -v error -select_streams v -count_packets -show_entries stream=nb_read_packets -of csv=p=0 "$v" | tr -d ,)
t=$(python3 -c "print(($f-6)/30)")
ffmpeg -v error -y -i "$v" -i "$1/$n.jpg" -filter_complex \
 "[1:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,setsar=1[m];[0:v][m]overlay=enable='gte(n,$f-6)':eof_action=repeat,format=yuv420p[o]" \
 -map '[o]' -map 0:a -c:v libx264 -preset medium -crf 17 -r 30 -force_key_frames "$t" -c:a copy -movflags +faststart "$sal"
g=$(ffprobe -v error -select_streams v -count_packets -show_entries stream=nb_read_packets -of csv=p=0 "$sal" | tr -d ,)
[ "$f" = "$g" ] || { echo "ERROR: $f fotogramas antes y $g después"; exit 1; }
echo "videoCoverMilliseconds $(( (f-3)*1000/30 ))"
