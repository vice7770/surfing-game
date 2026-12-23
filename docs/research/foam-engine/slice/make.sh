#!/bin/sh
# Makes the foam engine's shapes again, from nothing: sh make.sh <folder for the big caches> [slice] [weak] [heavy]
# Needs only a C compiler (macOS: clang, for its dispatch queues). On four threads slice takes 4 minutes (250 MB of cache),
# weak and heavy 6 to 8 each (0.6 GB). How weak and heavy were set: strengths.ts and ../FORMS.md.
set -e
here=$(cd "$(dirname "$0")" && pwd); cache=$1; to="$here/../../../../public/assets/foam-engine"
[ -d "$cache" ] || { echo "give a folder for the caches"; exit 1; }
shift; [ $# -gt 0 ] || set -- weak heavy
cc -O3 -ffast-math "$here/tank.c" -o "$cache/tank"
cc -O3 -ffast-math "$here/outline.c" -o "$cache/outline"
for shape in "$@"; do case $shape in
slice) # Byte for byte only with the tank of 5011b90b9: the same water computed by other machine code soon rolls another way.
  git -C "$here" show 5011b90b9:docs/research/foam-engine/slice/tank.c > "$cache/tank-slice.c"; cc -O3 -ffast-math "$cache/tank-slice.c" -o "$cache/tank-slice"
  "$cache/tank-slice" "$cache/slice.bin"; "$cache/outline" "$cache/slice.bin" "$to/slice";;
weak) # the Canyon's lowest tenth: 0.74 kW a metre given to the top of a wave that goes on standing
  "$cache/tank" "$cache/weak.bin" white=1 dx=.03 deep=1.13 pace=4.69 push=740 overrun=1 high=2.4 long=6 toe=3.4 chop=.04 settle=4 keep=3.1
  "$cache/outline" "$cache/weak.bin" "$to/weak" tuck=1 loop=2.4 over=.6 reach=1.8;;
heavy) # the Canyon's highest tenth: 6.1 kW a metre
  "$cache/tank" "$cache/heavy.bin" white=1 dx=.04 deep=1.64 pace=5.88 high=3.6 long=8 toe=5 chop=.08 settle=4 keep=3.7
  "$cache/outline" "$cache/heavy.bin" "$to/heavy" tuck=1 loop=3 over=.6 reach=3.4;;
*) echo "no shape $shape"; exit 1;; esac; done
