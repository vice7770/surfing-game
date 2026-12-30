/**
 * Riding straight on level water, the stick never touched, the game's own balance: does the surfer stay up, on the old hull and the new (`?wallGlide=on`)? By stance and speed, the speed kept by a tow as in `turn-ceiling/free.ts`, or
 * left to fall by itself (TOW=0). RAMP=1: set down at 8 m/s and brought to the speed at 1 m/s a second, so that the way they are set down says nothing. Prints for each when the surfer fell, by which test, and how the board rolled and pitched before.
 *   env ADDRESS=<file> EXTRAS='["","wallGlide=on"]' node …/straight.mjs      SPEEDS=9,10.5  SECONDS=6
 */
import { PlaneWater } from '../../../../../src/physics/PlaneWater';
import { STEP, read, riderOptions, session, stanceInput, tow, type Any, type Stance } from '../../turn-ceiling/lab';

const SPEEDS = (process.env.SPEEDS ?? '7.3,9,10,10.5,11,12,13').split(',').map(Number), SECONDS = Number(process.env.SECONDS ?? 6), TOW = process.env.TOW !== '0', RAMP = process.env.RAMP === '1';
const EXTRAS = JSON.parse(process.env.EXTRAS ?? '["","wallGlide=on"]') as string[], water = new PlaneWater({ depth: 6 }), f = (x: number, n = 1): string => x.toFixed(n);
for (const extra of EXTRAS) {
  const options = riderOptions(process.env.ADDRESS ?? 'docs/research/stability/turn-ceiling/address.txt', extra);
  for (const stance of ['stand', 'crouch', 'compress'] as Stance[]) for (const speed of SPEEDS) {
    const s = session(options, RAMP ? Math.min(8, speed) : speed, water), input = { paddle: false, steer: 0, ...stanceInput(stance) };
    let up = 0, roll = 0, low = 1, sinks = 0; const pitches: number[] = [], heights: number[] = [];
    for (let i = 0; i < SECONDS * 60 && s.rider.attached; i += 1) {
      s.step(STEP, water, input); if (!s.rider.attached) break;
      const r = read(s); if (TOW) tow(s, RAMP ? Math.min(speed, 8 + i * STEP) : speed, STEP);
      up = (i + 1) * STEP; roll = Math.max(roll, Math.abs(r.rail)); if (!RAMP || i >= 30) low = Math.min(low, (s.rider as Any).balanceReserve ?? 1); sinks = Math.max(sinks, r.sink);
      if (i >= (RAMP ? (speed - 8) * 60 + 60 : 30)) { pitches.push(r.pitch); heights.push(-r.sink); }
    }
    const span = (x: number[]): number => (x.length ? Math.max(...x) - Math.min(...x) : 0);
    console.log(`${(extra || 'as given').padEnd(44)} ${stance.padEnd(8)} ${f(speed).padStart(4)} m/s | ${s.rider.attached ? 'up to the end ' : `DOWN at ${f(up, 2)} s, ${(s.rider as Any).fallTest}`} | after 0.5 s: nose up and down by ${f(span(pitches))} deg, board by ${f(100 * span(heights), 1)} cm | roll at most ${f(roll)} deg | reserve at least ${f(low, 2)}`);
  }
}
