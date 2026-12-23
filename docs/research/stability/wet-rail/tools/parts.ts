// The ride of the stability report with the switch on for a part of the ride, several surfers in one sea (`parts-patch.ts`):
//   ./node_modules/.bin/rolldown docs/research/stability/wet-rail/tools/parts.ts -o dist/scripts/parts.mjs --format esm --platform node
//   env MODE=organic SWELL=big SEED=1 SCRIPTS=none:left:off,none:left:in,none:left:after,none:left:on ADDRESS=docs/research/stability/wet-rail/address.txt EXTRA='&railWet=on' DETAIL=on OUT=<f> node dist/scripts/parts.mjs
import './parts-patch';
import '../../../../../scripts/stability-ride';
