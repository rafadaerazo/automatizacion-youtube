#!/usr/bin/env bash
# Instala dependencias y la voz Kokoro. Se puede repetir sin problema.
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p .cache/kokoro .cache/piper .cache/super .cache/parakeet
U=https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0
npm install --no-audit --no-fund &
( [ -d .cache/venv ] || python3 -m venv .cache/venv; .cache/venv/bin/pip -q install kokoro-onnx soundfile numpy piper-tts sherpa-onnx "earshot @ git+https://github.com/Leonxlnx/earshot@613c86743cc912c1dbbbf7a8c54ac472184b5b05" ) &
for f in kokoro-v1.0.onnx voices-v1.0.bin; do
  [ -s ".cache/kokoro/$f" ] || { curl -fsSL -o ".cache/kokoro/$f.part" "$U/$f" && mv ".cache/kokoro/$f.part" ".cache/kokoro/$f"; } &
done
for v in davefx sharvard; do # voces de España: davefx CC0; sharvard CC BY 3.0 (citar)
  [ -s ".cache/piper/$v.onnx" ] || ( T=$(mktemp -d); curl -fsSL "https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/vits-piper-es_ES-$v-medium.tar.bz2" | tar xj -C "$T" --strip 1
    mv "$T"/*.onnx.json ".cache/piper/$v.onnx.json"; mv "$T"/*.onnx ".cache/piper/$v.onnx"; rm -r "$T" ) &
done
[ -s .cache/super/voice.bin ] || curl -fsSL https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/sherpa-onnx-supertonic-3-tts-int8-2026-05-11.tar.bz2 | tar xj -C .cache/super --strip 1 &
[ -s .cache/parakeet/tokens.txt ] || curl -fsSL https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/sherpa-onnx-nemo-parakeet-tdt-0.6b-v3-int8.tar.bz2 | tar xj -C .cache/parakeet --strip 1 & # transcriptor de cuadrar.py
for j in $(jobs -p); do wait "$j"; done
echo "Listo"
