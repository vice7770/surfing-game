#!/bin/sh
# sh swap.sh <commit> <seconds> <tag>: today's head beside that commit's and none, half a second each in one ride. Needs the dev server (PAGE) and python3 with numpy.
set -e
here=$(cd "$(dirname "$0")" && pwd); root="$here/../../../.."; form="$root/public/assets/foam-engine"; old="$root/src/scene/FoamHeadMeshOld.ts"
trap 'rm -f "$old" "$form/pushed.bin" "$form/pushed.json"' EXIT
git -C "$root" show "$1:src/scene/FoamHeadMesh.ts" > "$old"
git -C "$root" show "$1:public/assets/foam-engine/slice.bin" > "$form/pushed.bin"
git -C "$root" show "$1:public/assets/foam-engine/slice.json" > "$form/pushed.json"
node "$here/bench.mjs" B swap ride 1 "$2" "$3"
python3 "$here/swap.py" "$here/swap-$3-0.json"
