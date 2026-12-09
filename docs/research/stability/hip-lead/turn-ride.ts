/**
 * Round 3.9l: 3.9j's bench probe wrapper (`turn-round/turn-ride.ts`) on the round's probe copy: W1b's read-only tap
 * (`hold-tap.ts`, unchanged) loaded first, then `hip-probe.ts` (3.9e's `exit-probe.ts` with `hipLead` and the `hl` read-out).
 * Run it as 3.9j's, with the probe's environment plus `OUT=<job dir>/<group>_s<seed>.jsonl`.
 *
 *   rolldown docs/research/stability/hip-lead/turn-ride.ts -o <scratch>/bin/turn-ride.mjs --format esm --platform node
 */
import '../../canyon-bar-break/hold/hold-tap';
import './hip-probe';
