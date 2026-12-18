#!/usr/bin/env bash
# Novelinha da Manicure: gera áudio, legendas, vídeos, capa e prévia de um episódio.
# Uso: ./build.sh episodios/ep01
# Requisitos: Python 3 (kokoro-onnx, soundfile, scipy), Node 18+, ffmpeg (com rubberband e libx264).
# Modelos de voz em $KOKORO_DIR (padrão ~/models): kokoro-v1.0.onnx e voices-v1.0.bin
set -euo pipefail
LIB="$(cd "$(dirname "$0")" && pwd)"
EP="$(cd "${1:-episodios/ep01}" && pwd)"
NAME="$(basename "$EP")"
OUT="$EP/saida"
mkdir -p "$OUT"
VARIANTES=$(python3 -c "import json,sys;e=json.load(open('$EP/episodio.json'));print(' '.join(['principal']+list(e.get('variantes',{}))))")
for v in $VARIANTES; do
  echo "== áudio e legendas: $v"
  python3 "$LIB/engine/audio.py" "$EP" "$v"
  cp "$EP/build/$v/legendas.srt" "$OUT/${NAME}_${v}.srt"
  echo "== vídeo com legendas: $v"
  node "$LIB/engine/render.mjs" "$EP" "$v" video "$OUT/${NAME}_${v}_legendado.mp4"
  echo "== vídeo limpo: $v"
  node "$LIB/engine/render.mjs" "$EP" "$v" video "$OUT/${NAME}_${v}_limpo.mp4" --sem-legenda
done
node "$LIB/engine/render.mjs" "$EP" principal capa "$OUT/${NAME}_capa.png" 13.85
python3 "$LIB/engine/preview.py" "$EP" "$OUT/${NAME}_previa.html" $VARIANTES
echo "pronto -> $OUT"
