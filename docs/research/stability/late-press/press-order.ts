/**
 * Flat water: does `?lateDip=on` turn the board further when R2 (Compress) comes after the stick? A copy of
 * `docs/research/clip-43-goal/press-order.ts` (`claude/ride-everything` 2314e4ca), the orchestration's, with: the switch off
 * and on; L2 held and R2 alone; 9 to 13 m/s; the stick thrown over both ways (headings in the new side's sign, plus is the
 * new way); and, beside, a trigger pulled over 0.1 s (a straight ramp) instead of at once. Nothing here changes the game.
 *
 *   npx rolldown docs/research/stability/late-press/press-order.ts -o <tmp>/order.mjs --format esm --platform node && node <tmp>/order.mjs
 */
import '../../../../scripts/stability-location';
import { Quaternion, Vector3 } from 'three';
import { surfZoneConfigFor } from '../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../src/game/SurfConditions';
import { AttachedRider } from '../../../../src/physics/AttachedRider';
import { BoardBody } from '../../../../src/physics/BoardBody';
import { PlaneWater } from '../../../../src/physics/PlaneWater';

const STEP = 1 / 60, DEG = 180 / Math.PI, EPS = 1e-9;
/** The rider's switches in the owner's address since 2026-12-15 (the rest draw the sea or the beach). */
const ADDRESS = '?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&cueLater=on&plantFloor=6&flows=three&legTwist=braced&deckHollow=dry&frontPump=legs&reverseDip=sink-pace-compress&climbUnder=on&fastRail=on&bothHeld=deeper';
const KEYS = ['rider', 'feltFrame', 'riderBody', 'stanceReach', 'plantFloor', 'flows', 'legTwist', 'deckHollow', 'frontPump', 'reverseDip', 'climbUnder', 'fastRail', 'bothHeld'];
(globalThis as { location?: { search: string } }).location = { search: ADDRESS };
const settings = physicalSettingsFor('canyon', { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' });
const config = surfZoneConfigFor(settings, 5, false) as unknown as Record<string, unknown>;
const options = Object.fromEntries(KEYS.map((k) => [k, config[k]]));
for (const k of KEYS) if (options[k] === undefined) throw new Error(`this checkout does not read ${k}`);

function ride(speed: number, late: number, first: number, l2: boolean, on: boolean, pull = 0) {
  const board = new BoardBody();
  board.place(new Vector3(0, board.shape.centerOfMass.y, 0), new Quaternion(), new Vector3(0, 0, speed));
  const rider = new AttachedRider(board.shape, { phase: 'standing', ...options, ...(on ? { lateDip: 'on' } : {}) } as ConstructorParameters<typeof AttachedRider>[1]);
  board.attach(rider);
  const water = new PlaneWater(), nose = new Vector3(), headings: number[] = [], reserves: number[] = [];
  for (let i = 0; i < 18; i += 1) board.step(STEP, water);
  let ran = -1, low = 0;
  for (let n = 0; n < Math.round(2.2 / STEP) && rider.attached; n += 1) {
    const t = n * STEP, held = t >= 0.2;
    const steer = t >= 0.5 && t < 1 - EPS ? first : t >= 1 - EPS && t < 1.6 ? -first : 0;
    const since = t - (1 + late) + EPS;
    const compress = !held ? 0 : t < 0.6 ? 1 : since < 0 ? 0 : pull > 0 ? Math.min(1, (since + STEP) / pull) : 1;
    Object.assign(rider, { steer, crouch: held && l2 ? 1 : 0, compress, snap: 0 });
    board.step(STEP, water);
    nose.set(0, 0, 1).applyQuaternion(board.orientation);
    headings.push(Math.atan2(nose.x, nose.z) * DEG);
    reserves.push((rider as unknown as { balanceReserve: number }).balanceReserve);
    if (rider.reverseDipProbe.sh > 0) { if (ran < 0) ran = t - 1; low = rider.reverseDipProbe.low || low; }
  }
  const heading = (at: number): number => -first * headings[Math.round(at / STEP)];
  return { ran, low, fell: rider.attached ? null : headings.length * STEP - 1, half: heading(1.5), one: heading(2), reserve: Math.min(...reserves.slice(60, 120)) };
}

const mean = (xs: number[]): number => xs.reduce((a, b) => a + b, 0) / xs.length;
const LATES = [-0.1, -0.05, 0, 0.05, 0.1, 0.2, 0.25];
function table(pull: number, speeds: number[]): void {
  console.log('held    | m/s | R2 after the stick, s | starts at (off, on), s | heading 1.0 s after the stick, the new way + (f: fell, that many seconds after the stick), left first / right first: off | on | on - off, mean | least reserve off | on');
  for (const l2 of [true, false]) for (const speed of speeds) for (const late of LATES) {
    const [off, on] = [false, true].map((sw) => [1, -1].map((first) => ride(speed, late, first, l2, sw, pull)));
    const at = (r: typeof off) => (r[0].ran < -0.5 ? 'no' : r[0].ran.toFixed(3));
    const h = (r: typeof off) => r.map((x) => `${Number.isFinite(x.one) ? x.one.toFixed(1) : '-'}${x.fell === null ? '' : ` f${x.fell.toFixed(2)}`}`.padStart(11)).join(' /');
    const res = (r: typeof off) => Math.min(...r.map((x) => x.reserve)).toFixed(2);
    console.log(`${l2 ? 'L2 + R2' : 'R2     '} | ${String(speed).padStart(3)} | ${late.toFixed(2).padStart(5)} | ${at(off).padStart(6)} ${at(on).padStart(6)} | ${h(off)} | ${h(on)} | ${(mean(on.map((x) => x.one)) - mean(off.map((x) => x.one))).toFixed(1).padStart(6)} | ${res(off)} | ${res(on)}${pull ? ` | lowest point asked ${on[0].low.toFixed(3)} m` : ''}`);
  }
}
console.log(`lateDip built: ${(() => { (globalThis as { location?: { search: string } }).location = { search: `${ADDRESS}&lateDip=on` }; return String((surfZoneConfigFor(settings, 5, false) as unknown as Record<string, unknown>).lateDip); })()}; off: ${String(config.lateDip)}`);
console.log('\n1. R2 pressed at once');
table(0, [9, 10, 11, 12, 13]);
console.log('\n2. Beside: R2 pulled over 0.1 s, a straight ramp, its first travel at the time given');
table(0.1, [10, 12]);
