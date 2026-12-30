/**
 * A surfer held at a speed on a still slope (after `../../pitch-ledger/glide.ts`): does the board porpoise? Put down at 8 m/s, a tilt of the water's plane under the board brings the speed slowly to 13 m/s (0.5 m/s a second) and holds it:
 * per arm and stance the board's trim against the surface, the length wet, the tail under and how far the trim swings (its standard deviation in that second), at every speed on the way; and when the surfer fell, if they did.
 * (The header of `flat.ts`, whose surfer this is:)
 * A surfer standing on still, flat water (no wave): what a hull law does to plain riding. From 6 to 13 m/s, stick in the middle, Crouch, Low or tall: the board's trim, the length wet, the tail under, the speed after 1 and 3 s,
 * and with the stick over (0.8, in Low) the way turned after 1 and 2 s and the speed kept. Real boards: trim 5 to 7.5 degrees at 9 m/s, 9 to 12 at 6 (`../../pitch-ledger/README.md`), and the length wet 0.55 to 0.70 (clips, at the foot of the wall).
 *   node_modules/.bin/rolldown docs/research/stability/wall-glide/tools/flat.ts -o <out>/flat.mjs --format esm --platform node && ARMS='["","wallGlide=on"]' node <out>/flat.mjs
 */
import '../../../../../scripts/stability-location';
import { readFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { surfZoneConfigFor } from '../../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../../src/game/SurfConditions';
import { BoardBody } from '../../../../../src/physics/BoardBody';
import type { SurfWater, WaterSample } from '../../../../../src/physics/SurfWater';
import { RideSession, type RideSessionOptions } from '../../../../../src/physics/RideSession';
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const D = 180 / Math.PI, ADDRESS = readFileSync(process.env.ADDRESS!, 'utf8').trim().replace(/^.*\?/, ''), ARMS = JSON.parse(process.env.ARMS ?? '["","wallGlide=on"]') as string[];
const KEYS = ['rider', 'feltFrame', 'riderBody', 'stanceReach', 'cueLater', 'plantFloor', 'flows', 'legTwist', 'deckHollow', 'frontPump', 'reverseDip', 'climbUnder', 'fastRail', 'bothHeld', 'waterPicture', 'legPace', 'standRise', 'balanceKnees', 'comeUp', 'leanIn', 'slowBoard', 'quickHands', 'turnForce', 'snapMove', 'wallGlide'];
function options(extra: string): RideSessionOptions {
  (globalThis as Any).location = { search: `?${ADDRESS}${extra ? `&${extra}` : ''}` };
  const config = surfZoneConfigFor(physicalSettingsFor('canyon', { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' }), 1, true) as Any;
  return Object.fromEntries(KEYS.filter((key) => config[key] !== undefined).map((key) => [key, config[key]])) as RideSessionOptions;
}
const f = (x: number, n = 1): string => x.toFixed(n);
BoardBody.pitchLedger = true;
/** Still water under a plane that falls toward +z, pivoted under the board each frame. */
class Slope implements SurfWater {
  level = 0; slope = 0; rate = 0; pivot = 0;
  surfaceAt(_x: number, z: number): number { return this.level + this.slope * z; }
  sampleAt(_x: number, _y: number, z: number, out: WaterSample): WaterSample {
    const norm = Math.hypot(this.slope, 1), surfaceY = this.level + this.slope * z;
    Object.assign(out, { surfaceY, stillDepth: 3, waterDepth: 3, bedY: surfaceY - 3, wet: true, outsideDomain: false, slopeX: 0, slopeZ: this.slope, normalX: 0, normalY: 1 / norm, normalZ: -this.slope / norm,
      flowX: 0, flowY: this.rate * (z - this.pivot), flowZ: 0, regime: 'profile', breaking: 0, voidFraction: 0, bedNormalX: 0, bedNormalY: 1 / norm, bedNormalZ: -this.slope / norm, bedMaterial: 'sand' });
    return out;
  }
  addReaction(): void {}
  tilt(slope: number, z: number, dt: number): void { const y = this.level + this.slope * z; this.rate = (slope - this.slope) / dt; this.pivot = z; this.slope = slope; this.level = y - slope * z; }
}
const nose = new Vector3(), up = new Vector3(), STEP = 1 / 60, TOP = Number(process.env.TOP ?? 13);
for (const hand of ['tall', 'crouch', 'compress'] as const) for (const arm of ARMS) {
  const water = new Slope(), session = new RideSession(options(arm)), board = session.board as Any; session.place({ x: 0, z: 0, heading: 0, speed: 8, phase: 'standing' }, water);
  let sum = 0, theta = 0.08, fell = 0; const said: string[] = []; let bin: { v: number; trim: number; wet: number; tail: number }[] = [], mark = 5;
  for (let i = 0; i < 60 * 22; i += 1) {
    const t = i * STEP; session.step(STEP, water, { paddle: false, popUp: false, steer: 0, ...(i >= 12 && hand !== 'tall' ? { [hand]: 1 } : {}) } as Any);
    if (!session.rider.attached) { fell = t; break; }
    const v = board.velocity.length(), aim = Math.min(TOP, 8 + Math.max(0, t - 3) * 0.5), error = aim - v; sum += error * STEP;
    const want = Math.max(0, Math.min(0.45, 0.08 + 0.05 * error + 0.012 * sum)), next = theta + Math.max(-0.02 * STEP * 3, Math.min(0.02 * STEP * 3, want - theta));
    theta = next; water.tilt(-Math.tan(theta * Math.min(1, t / 1)), board.centerOfMass.z, STEP);
    nose.set(0, 0, 1).applyQuaternion(board.orientation); up.set(0, 1, -water.slope).normalize();
    if (t > 4) bin.push({ v, trim: Math.asin(nose.dot(up)) * D, wet: board.pitchCentres.wetFore / 1.778, tail: board.tailDepth() });
    if (t >= mark && bin.length > 30) {
      const m = (k: 'v' | 'trim' | 'wet' | 'tail'): number => bin.reduce((a, b) => a + b[k], 0) / bin.length, mt = m('trim');
      said.push(`${f(m('v'))}: ${f(mt)} (${f(Math.sqrt(bin.reduce((a, b) => a + (b.trim - mt) ** 2, 0) / bin.length))}) ${f(m('wet'), 2)} ${f(100 * m('tail'), 0)}`); bin = []; mark += 2;
    }
  }
  console.log(`${hand.padEnd(8)} ${arm.replace(/.*wallGlide=/, '').slice(0, 26).padEnd(26)} m/s: trim (swing) wet tail | ${said.join(' | ')}${fell ? ` | FELL at ${f(fell)} s, ${f(board.velocity.length())} m/s` : ''}`);
}
