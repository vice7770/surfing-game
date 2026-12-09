/**
 * Round 3.9n: 3.9l's bench probe wrapper (`hip-lead/turn-ride.ts`) on the round's probe copy: W1b's read-only tap
 * (`hold-tap.ts`, unchanged) loaded first, then `k-probe.ts` (3.9l's `hip-probe.ts` with the hand-over, `&kFrom`).
 * Run it as 3.9l's, with the probe's environment plus `OUT=<job dir>/<group>_s<seed>.jsonl`.
 *
 *   rolldown docs/research/stability/turn-on-k/turn-ride.ts -o <scratch>/bin/turn-ride.mjs --format esm --platform node
 */
import '../../canyon-bar-break/hold/hold-tap';
import './k-probe';
