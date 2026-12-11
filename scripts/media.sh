#!/usr/bin/env bash
# Encode a project preview into public/media/projects/<slug>/ at 1280x800 (16:10).
#
#   scripts/media.sh <slug> <video> [start=0] [duration=12] [poster_at=start+2]
#       -> preview.webm, preview.mp4, poster.jpg (cover-cropped to 16:10, silent loop)
#
#   scripts/media.sh <slug> --stage <img1> [img2] [img3]
#       -> poster.jpg: portrait phone screens side by side on a 1280x800 stage (for mobile apps)
#
# Then set media.video / media.poster in src/content/projects/<slug>.md.
set -euo pipefail

slug=${1:?slug}; shift
out="public/media/projects/$slug"
mkdir -p "$out"
W=1280 H=800
cover="scale=$W:$H:force_original_aspect_ratio=increase,crop=$W:$H,setsar=1"

if [[ ${1:-} == --stage ]]; then
  shift
  (( $# >= 1 && $# <= 3 )) || { echo "give 1-3 images" >&2; exit 1; }
  n=$#; sh=680; inputs=(); chain=""; i=0
  for img in "$@"; do inputs+=(-i "$img"); chain+="[$((i+1)):v]scale=-2:$sh,pad=iw+8:ih+8:4:4:color=0x1e2126[s$i];"; i=$((i+1)); done
  # background stage, then overlay each screen evenly spaced
  chain="[0:v]null[b0];$chain"; prev=b0
  for ((i=0; i<n; i++)); do
    chain+="[$prev][s$i]overlay=x='(W/$n)*$i+(W/$n-w)/2':y=(H-h)/2[b$((i+1))];"; prev=b$((i+1))
  done
  ffmpeg -v error -y -f lavfi -i "color=c=0xefede7:s=${W}x${H}" "${inputs[@]}" \
    -filter_complex "${chain%;}" -map "[$prev]" -frames:v 1 -q:v 3 "$out/poster.jpg"
  echo "wrote $out/poster.jpg"; exit 0
fi

src=${1:?video}; start=${2:-0}; dur=${3:-12}
poster_at=${4:-$(awk "BEGIN{print $start+2}")}

ffmpeg -v error -y -ss "$start" -t "$dur" -i "$src" -an -vf "$cover,fps=30" \
  -c:v libvpx-vp9 -b:v 0 -crf 38 -row-mt 1 -deadline good "$out/preview.webm"
ffmpeg -v error -y -ss "$start" -t "$dur" -i "$src" -an -vf "$cover,fps=30" \
  -c:v libx264 -crf 26 -preset slow -pix_fmt yuv420p -movflags +faststart "$out/preview.mp4"
ffmpeg -v error -y -ss "$poster_at" -i "$src" -frames:v 1 -vf "$cover" -q:v 3 "$out/poster.jpg"
ls -la "$out"
