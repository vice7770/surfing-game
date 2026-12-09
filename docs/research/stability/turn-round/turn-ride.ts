/**
 * Round 3.9j: the bench probe with W1b's read-only tap loaded first (REGISTRATION.md §2), as `hold-ride.ts` wraps the
 * report's ride process. `hold-tap.ts` and `exit-probe.ts` are imported unchanged. Run it with the probe's environment
 * (MODE=organic, VARIANTS, SCRIPTS, OUT_DIR, ...) plus `OUT=<job dir>/<group>_s<seed>.jsonl`; the tap writes
 * `<job dir>/<group>_s<seed>.tap.jsonl` (the probe writes nothing to OUT in organic mode). `REVERSE` stays unset.
 *
 *   rolldown docs/research/stability/turn-round/turn-ride.ts -o <scratch>/bin/turn-ride.mjs --format esm --platform node
 */
import '../../canyon-bar-break/hold/hold-tap';
import '../exit-early/exit-probe';
