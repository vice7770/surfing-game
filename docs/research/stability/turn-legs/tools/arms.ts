// Several surfers with their own arm and hands in one sea of the stability report (`arms-patch.ts`):
//   ./node_modules/.bin/rolldown docs/research/stability/turn-legs/tools/arms.ts -o dist/scripts/turn-arms.mjs --format esm --platform node
//   env MODE=organic SWELL=big SEED=1 PERIODS=12 HOLD=8 MARK=5 SCRIPTS=crouch:left:pump3i:off,crouch:left:pump3i:turn,crouch:left:to16:grow ADDRESS=docs/research/stability/wet-rail/address.txt EXTRA='&standRise=low&legPace=turn' DETAIL=on OUT=<f> node dist/scripts/turn-arms.mjs
import './arms-patch';
import '../../../../../scripts/stability-ride';
