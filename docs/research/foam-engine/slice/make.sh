#!/bin/sh
# Makes the foam engine's stand-in head again, from nothing: sh make.sh <folder for the big cache>
# Needs only a C compiler (macOS: clang, for its dispatch queues); about 5 minutes on four threads, 250 MB of cache.
set -e
here=$(cd "$(dirname "$0")" && pwd); cache=$1; to="$here/../../../../public/assets/foam-engine"
[ -d "$cache" ] || { echo "give a folder for the cache"; exit 1; }
cc -O3 -ffast-math "$here/tank.c" -o "$cache/tank"
cc -O3 -ffast-math "$here/fit.c" -o "$cache/fit"
"$cache/tank" "$cache/slice.bin"
"$cache/fit" "$cache/slice.bin" "$to/slice"
