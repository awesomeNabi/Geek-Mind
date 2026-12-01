#!/usr/bin/env bash
set -euo pipefail

source_dir=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)
destination=${1:?Usage: bash render.sh OUTPUT_DIRECTORY}
work_dir=$(mktemp -d)
trap 'rm -rf -- "$work_dir"' EXIT
mkdir -p -- "$destination"

read -r width height fps duration < <(node "$source_dir/film.mjs" --info)
read -r -a svg_flags <<< "$(pkg-config --cflags --libs librsvg-2.0 cairo)"
"${CC:-cc}" -O2 -Wall -Wextra "$source_dir/svg-stream.c" -o "$work_dir/svg-stream" "${svg_flags[@]}"

node "$source_dir/film.mjs" --poster > "$work_dir/poster.svg"
node "$source_dir/score.mjs" "$work_dir/score.wav" "$duration"

jobs=${RENDER_JOBS:-4}
if [[ ! $jobs =~ ^([1-9]|1[0-6])$ ]]; then
  printf '%s\n' 'RENDER_JOBS must be an integer from 1 to 16.' >&2
  exit 2
fi
frame_count=$((fps * duration))
segment=$(((frame_count + jobs - 1) / jobs))
pids=()
for ((first = 0; first < frame_count; first += segment)); do
  end=$((first + segment))
  if ((end > frame_count)); then end=$frame_count; fi
  name=part-$first.mp4
  printf "file '%s'\n" "$name" >> "$work_dir/parts.txt"
  (
    node "$source_dir/film.mjs" --frames "$first" "$end" |
      "$work_dir/svg-stream" "$width" "$height" |
      "${FFMPEG:-ffmpeg}" -hide_banner -loglevel error -nostdin -y -f rawvideo -pixel_format bgr0 \
        -video_size "${width}x${height}" -framerate "$fps" -i - \
        -c:v libx264 -threads 2 -preset medium -crf 19 -pix_fmt yuv420p "$work_dir/$name"
  ) &
  pids+=("$!")
done

failed=0
for pid in "${pids[@]}"; do
  if ! wait "$pid"; then failed=1; fi
done
if ((failed)); then exit 1; fi

"${FFMPEG:-ffmpeg}" -hide_banner -loglevel error -y -f concat -safe 1 -i "$work_dir/parts.txt" \
  -i "$work_dir/score.wav" -c:v copy -c:a aac -b:a 128k -movflags +faststart "$work_dir/film.mp4"

mv -- "$work_dir/poster.svg" "$destination/geek-mind-architecture-flow.svg"
mv -- "$work_dir/film.mp4" "$destination/geek-mind-architecture-flow.mp4"
