/**
 * Round 3.9p: 3.9o's bench wrapper (`front-pump/pump-ride.ts`) on this round's probe copy: W1b's read-only tap
 * (`hold-tap.ts`, unchanged) loaded first, then `legs-probe.ts` (3.9o's `pump-probe.ts` with the legs' read-out). Run it as
 * 3.9o's, with the probe's environment plus `OUT=<job dir>/<group>_s<seed>.jsonl`.
 *
 *   rolldown docs/research/stability/front-pump-legs/legs-ride.ts -o <scratch>/39p/bin/legs-ride.mjs --format esm --platform node
 */
import '../../canyon-bar-break/hold/hold-tap';
import './legs-probe';
