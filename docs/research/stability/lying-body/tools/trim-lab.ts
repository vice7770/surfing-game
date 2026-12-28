/**
 * **What sets the lying board's trim** (flat water): today's stiff body with its masses, its place, its height and the board's volume varied one by one.
 * READ ONLY: the changes are made on the running objects of this probe; the game's source is untouched.
 */
import '../../../../../scripts/stability-location';
import { readAddress } from '../../../../../scripts/stability-address';
import { surfZoneConfigFor } from '../../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../../src/game/SurfConditions';
import { AttachedRider } from '../../../../../src/physics/AttachedRider';
import { REFERENCE_BOARD } from '../../../../../src/physics/boardReference';
import { PlaneWater } from '../../../../../src/physics/PlaneWater';
import { RideSession } from '../../../../../src/physics/RideSession';
import { deckHeight, postureCenter } from '../../../../../src/physics/riderPosture';
import { RIDER_KEYS } from './rider-keys';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const DEG = 180 / Math.PI;
interface Lab { masses?: number[]; forward: number; lower: number; litres: number; wide: number; armsWet: boolean; legsForward: number; ducks?: boolean }
let lab: Lab = { forward: 0, lower: 0, litres: 25.75, wide: 0, armsWet: false, legsForward: 0 };
const R = REFERENCE_BOARD as unknown as { volume: number; width: number; thickness: number };
const original = AttachedRider.prototype as Any;
const update = original.updatePosture;
original.updatePosture = function (this: Any) {
  update.call(this);
  if (this.phase !== 'prone' || this.phaseDuration > 0) return;
  for (let i = 0; i < 7; i += 1) {
    const z = this.parts[i * 3 + 2];
    const next = z + lab.forward + (i >= 5 ? lab.legsForward : 0);
    this.parts[i * 3 + 1] += deckHeight(this.shape, next) - deckHeight(this.shape, z) - (i < 3 ? lab.lower : 0);
    this.parts[i * 3 + 2] = next;
    // Arms at rest hanging in the water beside the rails.
    if ((i === 3 || i === 4) && lab.armsWet && !this.paddle) { this.parts[i * 3] = (i === 3 ? 1 : -1) * 0.36; this.parts[i * 3 + 1] = deckHeight(this.shape, next) - 0.12; }
  }
  const c = postureCenter(this.parts, this.partMasses);
  this.localCenter.set(c.x, c.y, c.z);
};
// The arm in the water is beside the board, not over its deck: the deck's cut would take its buoyancy.
const search = readAddress(process.env.ADDRESS!, '');
(globalThis as { location?: { search: string } }).location = { search };
const config = surfZoneConfigFor(physicalSettingsFor('canyon', { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' }), 1, true) as unknown as Record<string, unknown>;
const opts: Record<string, unknown> = {};
for (const key of RIDER_KEYS) if (config[key] !== undefined) opts[key] = config[key];
const TODAY = [20, 23, 5, 5, 5, 7.5, 7.5];
/** De Leva 1996 (men): head and neck 6.9 %, trunk 43.5 % (lower part 11.2, the rest 32.3), arm 4.9 %, leg 19.9 % (thigh 14.2, shank 4.3, foot 1.4). The hip end of the thighs lies on the tail with the pelvis: a third of the thigh is counted there. */
const LEVA = [11.2 + (2 * 14.2) / 3, 32.3, 6.9, 4.9, 4.9, 19.9 - 14.2 / 3, 19.9 - 14.2 / 3].map((p) => (p * 73) / 100);
function run(name: string, change: Partial<Lab>): void {
  lab = { forward: 0, lower: 0, litres: 25.75, wide: 0, armsWet: false, legsForward: 0, ...change };
  const r = lab.litres / 25.75;
  R.volume = lab.litres / 1000; R.width = 0.464 * r ** lab.wide; R.thickness = 0.0667 * r ** (1 - lab.wide);
  const water = new PlaneWater();
  const session = new RideSession(opts as ConstructorParameters<typeof RideSession>[0]);
  const rd = session.rider as Any;
  const masses = lab.masses ?? TODAY;
  masses.forEach((m, i) => { rd.partMasses[i] = m; rd.partVolumes[i] = m / 950; });
  session.place({ x: 0, z: 0, heading: 0, speed: 0, phase: 'prone' }, water);
  const out: string[] = [];
  for (const [seconds, paddle, sprint] of [[12, false, false], [14, true, false], [10, true, true]] as [number, boolean, boolean][]) {
    let n = 0, pitch = 0, nose = 0, tail = 0, speed = 0, lowNose = Infinity;
    const steps = Math.round(seconds * 60), from = Math.round(steps * 0.5);
    for (let k = 0; k < steps; k += 1) {
      session.step(1 / 60, water, { paddle, sprint, popUp: false, steer: 0 });
      if (!session.rider.attached) break;
      if (k < from) continue;
      const { board } = session;
      const half = board.shape.length / 2;
      const f = { x: 0, y: 0, z: 1 };
      const at = board.toWorld(f, rd.scratch).clone(), zero = board.toWorld({ x: 0, y: 0, z: 0 }, rd.scratch2).clone();
      pitch += Math.asin(at.y - zero.y) * DEG;
      const tip = board.toWorld({ x: 0, y: board.shape.curves.rocker(1), z: half }, rd.scratch).y;
      nose += tip; lowNose = Math.min(lowNose, tip);
      tail += board.toWorld({ x: 0, y: board.shape.curves.rocker(0), z: -half }, rd.scratch).y;
      speed += Math.hypot(board.velocity.x, board.velocity.z);
      n += 1;
    }
    out.push(n ? `${(pitch / n).toFixed(1)}° nose ${((nose / n) * 100).toFixed(1)} tail ${((tail / n) * 100).toFixed(0)} ${((speed / n) * 3.6).toFixed(1)} km/h` : 'fell');
  }
  console.log(`| ${name} | ${out.join(' | ')} |`);
}
console.log('| body and board | lying still | cruising | sprinting |\n| - | - | - | - |');
type Change = Partial<Lab> & { leva?: boolean };
const list = JSON.parse(process.env.RUNS ?? '[["today",{}]]') as [string, Change][];
for (const [name, { leva, ...change }] of list) run(name, { ...change, ...(leva ? { masses: LEVA } : {}) });
