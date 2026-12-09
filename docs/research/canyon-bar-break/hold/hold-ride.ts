/**
 * Round W1b, part 3: the stability report's ride process (`scripts/stability-ride.ts`, imported unchanged) with the
 * read-only tap of `hold-tap.ts` loaded first. Run it with the report's own environment for a job (MODE, SWELL, SEED,
 * PERIODS, SCRIPTS, EXTRA, HOLD, TURN_AT, TURN_FOR, OUT); it writes the report's rows to OUT and the tap's to
 * `<OUT>.tap.jsonl`.
 *
 *   npx rolldown docs/research/canyon-bar-break/hold/hold-ride.ts -o <scratch>/hold-ride.mjs --format esm --platform node
 */
import './hold-tap';
import '../../../../scripts/stability-ride';
