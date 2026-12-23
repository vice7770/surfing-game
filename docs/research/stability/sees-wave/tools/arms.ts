// Several surfers with their own arm and hands in one sea of the stability report, with a second sea 0.3 s ahead for the trial to read (`arms-patch.ts`):
//   ./node_modules/.bin/rolldown docs/research/stability/sees-wave/tools/arms.ts -o dist/scripts/sees-arms.mjs --format esm --platform node
//   env MODE=organic SWELL=big SEED=1 PERIODS=12 HOLD=8 MARK=5 DETAIL=on SCRIPTS=compress:left:plain:off,compress:left:plain:quick ADDRESS=docs/research/stability/sees-wave/address.txt OUT=<f> node --max-old-space-size=3200 dist/scripts/sees-arms.mjs
//   env MODE=tw TW=catch SCRIPT=compress:left ARM=quick HOLD=8 MARK=5 DETAIL=on ADDRESS=docs/research/stability/sees-wave/address.txt OUT=<f> node --max-old-space-size=3200 dist/scripts/sees-arms.mjs
import './arms-patch';
import '../../../../../scripts/stability-ride';
