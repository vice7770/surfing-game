#!/bin/zsh
# bundle.sh <name> <out folder>: bundles <name>.ts of this folder and makes three of the game's constants changeable from outside IN THE BUNDLE (nothing in src is touched):
# globalThis.__turnRules(bite deg, cap deg): RAIL_BITE, and the most lean the balance is asked (`plannedLeanLimit`; 0 = the game's own).
set -e
cd ${0:A:h}/../../../..
node_modules/.bin/rolldown docs/research/stability/turn-ceiling/$1.ts -o $2/$1.mjs --format esm --platform node > /dev/null 2>&1
/usr/bin/python3 - $2/$1.mjs <<'P'
import re, sys
p = sys.argv[1]; s = open(p).read()
bite = 'const RAIL_BITE = 48 * Math.PI / 180;'
assert s.count(bite) == 1
s = s.replace(bite, 'let RAIL_BITE = 48 * Math.PI / 180; let __cap = 0; globalThis.__turnRules = (bite, cap) => { RAIL_BITE = bite * Math.PI / 180; __cap = cap * Math.PI / 180; };')
m = re.findall(r'function plannedLeanLimit\(speed, depth\) \{\n', s); assert len(m) == 1
s = s.replace(m[0], m[0] + '\tif (__cap > 0) return __cap;\n')
open(p, 'w').write(s)
P
echo $2/$1.mjs
