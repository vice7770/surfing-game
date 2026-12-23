// Several surfers with their own arm and hands in one sea of the stability report (`arms-patch.ts`):
//   ./node_modules/.bin/rolldown docs/research/stability/low-landing/tools/arms.ts -o dist/scripts/arms.mjs --format esm --platform node
//   env MODE=organic SWELL=big SEED=1 HOLD=8 MARK=5 SCRIPTS=crouch:left:plain:off,crouch:left:plain:low,crouch:left:pump2i:low ADDRESS=docs/research/stability/wet-rail/address.txt EXTRA='&standRise=low' DETAIL=on OUT=<f> node dist/scripts/arms.mjs
import './arms-patch';
import '../../../../../scripts/stability-ride';
