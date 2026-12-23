#!/bin/sh
# Makes the foam engine's stand-in head again, from nothing: sh make.sh <folder for the big cache>
# Needs only a C compiler (macOS: clang, for its dispatch queues) and node; about 5 minutes on four threads, 250 MB of cache.
set -e
here=$(cd "$(dirname "$0")" && pwd); cache=$1; to="$here/../../../../public/assets/foam-engine"
[ -d "$cache" ] || { echo "give a folder for the cache"; exit 1; }
cc -O3 -ffast-math "$here/tank.c" -o "$cache/tank"
cc -O3 -ffast-math "$here/outline.c" -o "$cache/outline"
"$cache/tank" "$cache/slice.bin"
# The outline as it was read, then its toe evened and its shade kept to long hollows. A shape that plays once: toe=0.
"$cache/outline" "$cache/slice.bin" "$cache/read"
sed 's/"name": "[^"]*"/"name": "slice"/' "$cache/read.json" > "$to/slice.json"
node "$here/settle.mjs" "$cache/read.bin" "$to/slice.json" "$to/slice.bin"
