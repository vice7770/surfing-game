/**
 * Round 3.9o: 3.9l's bench wrapper (`hip-lead/turn-ride.ts`) on the round's probe copy: W1b's read-only tap
 * (`hold-tap.ts`, unchanged) loaded first, then `pump-probe.ts` (3.9l's `hip-probe.ts` with `frontPump`, the front-pump
 * drives, the `fp` read-out and the step timer). Run it as 3.9l's, with the probe's environment plus
 * `OUT=<job dir>/<group>_s<seed>.jsonl`.
 *
 *   rolldown docs/research/stability/front-pump/pump-ride.ts -o <scratch>/bin/pump-ride.mjs --format esm --platform node
 */
import '../../canyon-bar-break/hold/hold-tap';
import './pump-probe';
