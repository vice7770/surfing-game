// What a player does on a slow board after the turn, with the law and without it in one sea (`act-patch.ts`):
//   ./node_modules/.bin/rolldown docs/research/stability/slow-square/tools/act.ts -o dist/scripts/act.mjs --format esm --platform node
//   env MODE=organic SWELL=medium SEED=1 HOLD=8 SCRIPTS=none:left:pump:off,none:left:pump:sq ADDRESS=docs/research/stability/wet-rail/address.txt EXTRA='&backFoot=press&slowBoard=square' DETAIL=on OUT=<f> node dist/scripts/act.mjs
import './act-patch';
import '../../../../../scripts/stability-ride';
