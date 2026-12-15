/**
 * Both buttons held: what Crouch (L2) and Compress (R2) do together in the owner's build, on flat water.
 *
 * Nothing here changes the game. The fixture is `src/physics/reverseDip.test.ts`'s: a standing surfer on flat water, settled
 * for 0.3 s, the stance from 0.2 s. The switches are the owner's address, read by the game's own functions. The pad's
 * triggers go straight to the rider, as `Controls.rideRequest` passes them. Flat water has no wave to feed the board, so this
 * shows what the buttons do and how the balance takes it, and nothing about speed. One ride a speed.
 *
 * Run from a checkout of `claude/ride-look-legs` at c885add4 (the address is `ADDRESS` below):
 *   npx rolldown docs/research/clip-43-goal/both-buttons.ts -o /tmp/both.mjs --format esm --platform node && node /tmp/both.mjs
 */
import '../../../scripts/stability-location';
import { Quaternion, Vector3 } from 'three';
import { surfZoneConfigFor } from '../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../src/game/SurfConditions';
import { AttachedRider } from '../../../src/physics/AttachedRider';
import { BoardBody } from '../../../src/physics/BoardBody';
import { PlaneWater } from '../../../src/physics/PlaneWater';

const STEP = 1 / 60, DEG = 180 / Math.PI;
/** The rider's switches in the owner's address (the rest draw the sea or the beach). */
const ADDRESS = '?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6&flows=three&legTwist=braced&deckHollow=dry&frontPump=legs&reverseDip=sink-pace-compress&climbUnder=on&fastRail=on';
const KEYS = ['rider', 'feltFrame', 'riderBody', 'stanceReach', 'deepen', 'plantFloor', 'flows', 'legTwist', 'deckHollow', 'frontPump', 'reverseDip', 'climbUnder', 'fastRail'];
const settings = physicalSettingsFor('canyon', { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' });
const optionsOf = (search: string): Record<string, unknown> => {
  (globalThis as { location?: { search: string } }).location = { search };
  const config = surfZoneConfigFor(settings, 5, false) as unknown as Record<string, unknown>;
  return Object.fromEntries(KEYS.filter((k) => config[k] !== undefined).map((k) => [k, config[k]]));
};
interface Row { t: number; leg: number; asked: number; heading: number; reserve: number }
type Pad = (t: number) => { steer: number; l2: number; r2: number };

function ride(options: Record<string, unknown>, speed: number, pad: Pad, seconds: number): Row[] {
  const board = new BoardBody();
  board.place(new Vector3(0, board.shape.centerOfMass.y, 0), new Quaternion(), new Vector3(0, 0, speed));
  const rider = new AttachedRider(board.shape, { phase: 'standing', ...options } as ConstructorParameters<typeof AttachedRider>[1]);
  board.attach(rider);
  const water = new PlaneWater(), nose = new Vector3(), rows: Row[] = [];
  for (let i = 0; i < 18; i += 1) board.step(STEP, water);
  for (let n = 0; n < Math.round(seconds / STEP) && rider.attached; n += 1) {
    const t = n * STEP, p = pad(t);
    Object.assign(rider, { steer: p.steer, compress: p.r2, crouch: p.l2, snap: 0 });
    board.step(STEP, water);
    nose.set(0, 0, 1).applyQuaternion(board.orientation);
    const inside = rider as unknown as { leg: { rest: number }; heldDepth: number; balanceReserve: number };
    rows.push({ t, leg: -inside.leg.rest, asked: inside.heldDepth, heading: Math.atan2(nose.x, nose.z) * DEG, reserve: inside.balanceReserve });
  }
  return rows;
}

const on = (t: number) => (t >= 0.2 ? 1 : 0);
/** R2 let go from 1.0 to 2.0 s, no stick. */
const pulse = (l2: number): Pad => (t) => ({ steer: 0, l2: l2 * on(t), r2: t >= 1 && t < 2 ? 0 : on(t) });
/** The stick full one way from 0.5 s and the other way from 1.0 to 1.5 s, R2 held. */
const thrown = (l2: number): Pad => (t) => ({ steer: t >= 0.5 && t < 1 ? 1 : t >= 1 && t < 1.5 ? -1 : 0, l2: l2 * on(t), r2: on(t) });
const at = (rows: Row[], t: number) => rows[Math.round(t / STEP)];
/** Seconds from `from` until the legs have done 90 % of the way to `to`. */
const ninety = (rows: Row[], from: number, to: number): string => {
  const start = at(rows, from).leg, row = rows.find((r) => r.t >= from - 1e-9 && Math.abs(r.leg - start) >= 0.9 * Math.abs(to - start));
  return row ? (row.t - from).toFixed(2) : '-';
};
const cm = (x: number) => (100 * x).toFixed(1);

const his = optionsOf(ADDRESS), without = optionsOf(ADDRESS.replace('&deepen=on', ''));
console.log('1. How deep the legs are asked to bend, cm, with L2 held all the time (10 m/s)');
for (const [name, options] of [['his address', his], ['without deepen=on', without]] as const) {
  const rows = ride(options, 10, pulse(1), 3.2);
  console.log(`   ${name.padEnd(18)} L2 + R2: ${cm(at(rows, 0.9).asked)}   R2 let go: ${cm(at(rows, 1.9).asked)}   R2 pressed again: ${cm(at(rows, 2.9).asked)}`);
}
console.log('\n2. R2 let go for a second, no stick, without deepen=on: up to standing (R2 alone) or up to Crouch (L2 held)');
console.log('   board m/s | up, s to 90 %: standing  Crouch | down again: standing  Crouch | least balance reserve in that second: standing  Crouch');
for (const speed of [10, 11, 12, 13]) {
  const tall = ride(without, speed, pulse(0), 3.2), crouch = ride(without, speed, pulse(1), 3.2);
  const least = (rows: Row[]) => Math.min(...rows.filter((r) => r.t >= 1 && r.t < 2).map((r) => r.reserve)).toFixed(2);
  console.log(`   ${String(speed).padStart(9)} | ${ninety(tall, 1, 0).padStart(25)}  ${ninety(crouch, 1, 0.195).padStart(6)} | ${ninety(tall, 2, 0.3).padStart(20)}  ${ninety(crouch, 2, 0.3).padStart(6)} | ${least(tall).padStart(46)}  ${least(crouch).padStart(6)}`);
}
console.log('\n3. The stick thrown over at 1.0 s in Compress, without deepen=on: the board\'s heading at 2.0 s, degrees (minus is the new way)');
console.log('   board m/s | R2 alone | L2 held too');
for (const speed of [10, 11, 12, 13]) {
  const alone = ride(without, speed, thrown(0), 2.5), both = ride(without, speed, thrown(1), 2.5);
  console.log(`   ${String(speed).padStart(9)} | ${at(alone, 2).heading.toFixed(1).padStart(8)} | ${at(both, 2).heading.toFixed(1).padStart(8)}`);
}
