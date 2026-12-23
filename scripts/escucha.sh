#!/usr/bin/env bash
# Análisis del sonido con modelos (earshot). La primera vez instala unos 7 GB en .cache y ~/.cache/earshot.
# Uso: scripts/escucha.sh timeline video.mp4 | match sonido.wav "a church bell" | describe sonido.wav
set -euo pipefail
V="$(cd "$(dirname "$0")/.." && pwd)/.cache/ear"
if [ ! -f "$V/listo" ]; then
  E=$(grep -o 'git+https://github.com/Leonxlnx/earshot@[0-9a-f]*' "$(dirname "$0")/preparar.sh")
  python3 -m venv "$V"; "$V/bin/pip" -q install "earshot[listen] @ $E"
  HF_HUB_DISABLE_XET=1 "$V/bin/earshot" doctor --fetch | grep -q '^problems: \[\]' || { echo "Faltan los modelos de escucha" >&2; exit 1; }
  touch "$V/listo"
fi
exec "$V/bin/earshot" "$@"
