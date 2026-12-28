/**
 * The owner's pump at its top, on flat water: does it matter whether R2 (Compress) goes down just before or just after the stick
 * is thrown over? L2 (Crouch) is held throughout, as in his pump.
 *
 * Nothing here changes the game. The fixture is `both-buttons.ts`'s: a standing surfer on flat water, settled for 0.3 s, the
 * stance from 0.2 s, his address's switches read by the game's own functions. The stick is full one way from 0.5 s and full the
 * other way from 1.0 to 1.6 s. R2 is let go at 0.6 s and pressed again around the stick's change of side. No wave, one ride a
 * speed, so it says nothing about speed gained.
 *
 * Run from a checkout that has `?bothHeld` (`claude/both-held`, or the ride build with it):
 *   npx rolldown docs/research/clip-43-goal/press-order.ts -o /tmp/order.mjs --format esm --platform node && node /tmp/order.mjs
 */
import '../../../scripts/stability-location';
import { Quaternion, Vector3 } from 'three';
import { surfZoneConfigFor } from '../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../src/game/SurfConditions';
import { AttachedRider } from '../../../src/physics/AttachedRider';
import { BoardBody } from '../../../src/physics/BoardBody';
import { PlaneWater } from '../../../src/physics/PlaneWater';

const STEP = 1 / 60, DEG = 180 / Math.PI, EPS = 1e-9;
/** The rider's switches in the owner's address since 2026-12-15 (the rest draw the sea or the beach). */
const ADDRESS = '?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&cueLater=on&plantFloor=6&flows=three&legTwist=braced&deckHollow=dry&frontPump=legs&reverseDip=sink-pace-compress&climbUnder=on&fastRail=on&bothHeld=deeper';
const KEYS = ['rider', 'feltFrame', 'riderBody', 'stanceReach', 'plantFloor', 'flows', 'legTwist', 'deckHollow', 'frontPump', 'reverseDip', 'climbUnder', 'fastRail', 'bothHeld'];
(globalThis as { location?: { search: string } }).location = { search: ADDRESS };
const settings = physicalSettingsFor('canyon', { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' });
const config = surfZoneConfigFor(settings, 5, false) as unknown as Record<string, unknown>;
const options = Object.fromEntries(KEYS.map((k) => [k, config[k]]));
for (const k of KEYS) if (options[k] === undefined) throw new Error(`this checkout does not read ${k}`);

function ride(speed: number, late: number): { ran: boolean; heading: (t: number) => string; reserve: number } {
  const board = new BoardBody();
  board.place(new Vector3(0, board.shape.centerOfMass.y, 0), new Quaternion(), new Vector3(0, 0, speed));
  const rider = new AttachedRider(board.shape, { phase: 'standing', ...options } as ConstructorParameters<typeof AttachedRider>[1]);
  board.attach(rider);
  const water = new PlaneWater(), nose = new Vector3(), headings: number[] = [], reserves: number[] = [];
  for (let i = 0; i < 18; i += 1) board.step(STEP, water);
  let ran = false;
  for (let n = 0; n < Math.round(2.2 / STEP) && rider.attached; n += 1) {
    const t = n * STEP, held = t >= 0.2;
    const steer = t >= 0.5 && t < 1 - EPS ? 1 : t >= 1 - EPS && t < 1.6 ? -1 : 0;
    Object.assign(rider, { steer, crouch: held ? 1 : 0, compress: held && !(t >= 0.6 && t < 1 + late - EPS) ? 1 : 0, snap: 0 });
    board.step(STEP, water);
    nose.set(0, 0, 1).applyQuaternion(board.orientation);
    headings.push(Math.atan2(nose.x, nose.z) * DEG);
    reserves.push((rider as unknown as { balanceReserve: number }).balanceReserve);
    if (rider.reverseDipProbe.sh > 0) ran = true;
  }
  const heading = (t: number) => { const row = headings[Math.round(t / STEP)]; return row === undefined ? 'fell' : row.toFixed(1); };
  return { ran, heading, reserve: Math.min(...reserves.slice(60, 120)) };
}

console.log('L2 held. The stick thrown over at 1.0 s, R2 pressed that many seconds later (minus: before the stick).');
console.log('board m/s | R2 late by, s | the quick turn back ran | heading 0.5 s and 1.0 s after the stick, degrees (minus is the new way) | least balance reserve');
for (const speed of [10, 11, 12, 13]) {
  for (const late of [-0.1, -0.05, 0, 0.05, 0.1, 0.2]) {
    const r = ride(speed, late);
    console.log(`${String(speed).padStart(9)} | ${late.toFixed(2).padStart(13)} | ${(r.ran ? 'yes' : 'no').padStart(23)} | ${r.heading(1.5).padStart(6)}  ${r.heading(2).padStart(6)} | ${r.reserve.toFixed(2)}`);
  }
}
