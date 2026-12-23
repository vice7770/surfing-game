// The ride of the stability report with the switch on for a part of the ride (`half-patch.ts`):
//   ./node_modules/.bin/rolldown docs/research/stability/wet-rail/tools/half.ts -o dist/scripts/half.mjs --format esm --platform node
//   env HALF=in MODE=organic SWELL=big SEED=1 SCRIPTS=none:left ADDRESS=docs/research/stability/wet-rail/address.txt EXTRA='&railWet=on' DETAIL=on OUT=<f> node dist/scripts/half.mjs
import './half-patch';
import '../../../../../scripts/stability-ride';
