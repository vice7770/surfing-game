/** What the follower costs a step with the line and without it, ms: both on the same recorded sea, one right after the other, in turn. Env: REC. */
import { SteepFaceTracker } from '../../../../src/wave/SteepFaceTracker';
import { RecordedSea } from './sea';

const sea = new RecordedSea(process.env.REC!), both = [false, true].map((line) => { const tracker = new SteepFaceTracker(-1, { from: 40, reef: 67, to: -70 }); tracker.line = line; return tracker; });
const took: number[][] = [[], []];
let last = Number.NaN;
for (let n = 0; n < sea.count; n += 1) {
  sea.load(n);
  const dt = n ? sea.time - last : 1 / 60; last = sea.time;
  for (const k of n % 2 ? [0, 1] : [1, 0]) { const from = performance.now(); both[k].update(sea, sea.time, dt); took[k].push(performance.now() - from); }
}
const at = (list: number[], share: number): string => [...list].sort((a, b) => a - b)[Math.floor(share * (list.length - 1))].toFixed(3);
took.forEach((list, k) => { const warm = list.slice(600); console.log(`${process.env.REC!.split('/').pop()} ${k ? 'line ' : 'today'}: middle ${at(warm, 0.5)}, 95 of 100 ${at(warm, 0.95)}, mean ${(warm.reduce((a, b) => a + b, 0) / warm.length).toFixed(3)} ms a step`); });
