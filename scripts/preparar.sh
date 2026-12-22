#!/usr/bin/env bash
# Instala dependencias y la voz Kokoro. Se puede repetir sin problema.
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p .cache/kokoro
U=https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0
npm install --no-audit --no-fund &
( [ -d .cache/venv ] || python3 -m venv .cache/venv; .cache/venv/bin/pip -q install kokoro-onnx soundfile numpy ) &
for f in kokoro-v1.0.onnx voices-v1.0.bin; do
  [ -s ".cache/kokoro/$f" ] || { curl -fsSL -o ".cache/kokoro/$f.part" "$U/$f" && mv ".cache/kokoro/$f.part" ".cache/kokoro/$f"; } &
done
for j in $(jobs -p); do wait "$j"; done
echo "Listo"
