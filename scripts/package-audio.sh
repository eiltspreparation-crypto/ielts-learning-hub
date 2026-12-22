#!/usr/bin/env bash
# Menyiapkan satu rekaman Listening paket mock test (butuh ffmpeg).
#   scripts/package-audio.sh <rekaman.mp3> <nomor paket> <part>
# Hasil: public/audio/packages/pNNN-<part>.mp3, mono 32 kbps.
# Part 4 dipotong sebelum pengumuman "ten minutes to transfer your answers" dan jeda ±10 menit
# sesudahnya, karena aplikasi memberi 2 menit cek jawaban seperti IELTS di komputer.
set -euo pipefail
src=$1; part=$3
out="$(dirname "$0")/../public/audio/packages/p$(printf %03d "$2")-$part.mp3"
limit=()
if [ "$part" = 4 ]; then
  # awal jeda terakhir sebelum hening pertama yang lebih dari 60 detik
  end=$(ffmpeg -hide_banner -nostdin -i "$src" -af silencedetect=n=-45dB:d=0.3 -f null - 2>&1 |
    grep -o 'silence_[se][a-z]*: [0-9.]*' |
    awk '/start/{prev=cur; cur=$2} /end/{if ($2 - cur > 60) {printf "%.2f", prev + 0.4; exit}}')
  if [ -n "$end" ]; then limit=(-t "$end"); fi
fi
ffmpeg -hide_banner -loglevel error -nostdin -y -i "$src" "${limit[@]}" -map_metadata -1 -c:a libmp3lame -b:a 32k -ac 1 -ar 24000 "$out"
echo "$out"
