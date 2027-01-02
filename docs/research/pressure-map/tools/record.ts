/**
 * Dev only: rides a stored ride of the surf film (`<name>.ride.json` and the sea beside it) again in node and writes down, step by
 * step, everything the page hands to the drawn surfer (`PhysicalMode`: the rider's snapshot, the board, the ride's status, what the
 * player holds), and what the feet carry: the force on the surfer, where it presses and the front foot's share. After
 * `draw-top-2026-12-30/tools/record.ts`, with the feet's numbers; `loads.ts` draws the surfer from it and works out the loads.
 * SHIFT=<from>,<to>,<m> (s after the stand; + toward the nose): the surfer goes that far along the board on purpose in that time, on the road the
 * Snap uses toward the tail (`StandingBody.goPlace`, with its spring of 9 a second): what would the water do if they asked? Nothing in the game
 * asks for a place toward the nose. NAME: a name of its own for such a ride.
 * Env: RIDE (a ride file), OUT (a folder), SEAS (where its sea lies; beside the ride unless said).
 */
import '../../../../scripts/stability-location';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { SurfHand } from '../../../../src/dev/surfHand';
import { StandingBody } from '../../../../src/physics/standingBody';
import { SurfZoneRunner } from '../../../../src/wave/SurfZoneRunner';
import { decodeSurfZoneState } from '../../../../src/wave/surfZoneState';

const { RIDE, OUT, SEAS } = process.env as Record<string, string>, STEP = 1 / 60;
const ride = JSON.parse(readFileSync(RIDE, 'utf8')), address: string = ride.address ?? readFileSync(process.env.ADDRESS!, 'utf8').trim();
(globalThis as any).location = { search: address };
const runner = new SurfZoneRunner({ ...ride.config, compute: 'cpu' }, { rider: true, stance: 'regular', seesWhite: true } as any);
runner.simulation.importState(decodeSurfZoneState(new Uint8Array(Buffer.from(JSON.parse(readFileSync(`${SEAS ?? dirname(RIDE)}/${ride.sea}`, 'utf8')).sea, 'base64'))));
const IDLE = { paddle: false, popUp: false, steer: 0, retry: false }, tick = () => Math.round(runner.simulation.solver.time / STEP), place = Math.round(ride.placed / STEP);
while (tick() < place - 1) runner.advance(1, IDLE as any);
const hand = new SurfHand(runner, { placed: ride.placed, start: ride.start, hand: ride.hand }), buffers = runner.createBuffers();
// The Snap's button is the sixth number of a key; the films' hand knows five.
const decide = (hand as any).decide;
(hand as any).decide = function snapped(...told: unknown[]) {
  const input = decide.apply(this, told), since = this.standAt === undefined ? -1 : this.time - this.standAt, key = ride.hand.keys?.filter((k: number[]) => since >= k[0] - 1e-9).at(-1);
  if (key?.[5] && (runner as any).session.phase === 'standing') input.snap = key[5];
  return input;
};
const frames: unknown[] = [], n = (x: unknown) => (typeof x === 'number' && Number.isFinite(x) ? x : null);
let apart = 0, at = 0, asks = 0;
const [shiftFrom, shiftTo, shift] = (process.env.SHIFT ?? '0,0,0').split(',').map(Number), name: string = process.env.NAME ?? ride.name;
let since = -1;
if (shift) {
  const body = StandingBody.prototype as any, prepare = body.prepare; let goes = 0, pace = 0;
  body.prepare = function asked(h: number, ...rest: unknown[]) {
    pace += (81 * ((since >= shiftFrom && since < shiftTo ? shift : 0) - goes) - 18 * pace) * h; goes += pace * h;
    const [place, was] = [this.goPlace, this.goPace]; this.goPlace += goes; this.goPace += pace;
    prepare.call(this, h, ...rest);
    asks = this.goPlace; this.goPlace = place; this.goPace = was;
  };
}
for (let i = 0; i < ride.rows.length; i += 1) {
  // `standAt` is counted from the moment the surfer is placed.
  since = hand.standAt === undefined ? -1 : runner.simulation.solver.time - ride.placed - hand.standAt;
  runner.advance(1, { ...IDLE, ...(i === 0 ? { place: hand.placement } : {}) } as any);
  runner.fill(buffers as any);
  const status: any = runner.status(), session = (runner as any).session, { rider } = session, row = hand.rows[i], his = ride.rows[i], held: any = hand.last;
  const off = Math.hypot(row[2] - his[2], row[3] - his[3], row[4] - his[4]);
  if (off > apart) { apart = off; at = i; }
  const r = status.ride;
  frames.push({
    t: status.seaTime, rider: [...(buffers as any).rider].map(n), board: [...(buffers as any).board].map(n), held: [held.steer ?? 0, held.crouch ?? 0, held.compress ?? 0, held.snap ?? 0], asked: Boolean(held.paddle),
    look: n(r.look), touch: r.touch, pump: n(r.pumpSwing), phase: r.phase, began: n(r.phaseBegan), own: r.ownRise ?? null, stroke: r.stroke ?? null, white: r.white ? { time: n(r.white.time), from: r.white.from } : null, sep: r.separation ?? null,
    load: rider.attached ? rider.contact.load : 0, cop: rider.attached ? rider.contact.centreOfPressure.toArray() : null, reserve: row[23], apart: off,
    force: rider.attached ? rider.contact.force.toArray() : null, share: rider.attached ? rider.contact.frontShare : null, mass: rider.mass, com: rider.position.toArray(), go: rider.velocity.toArray(), water: rider.waterForce.toArray(), feet: rider.feet ?? null,
    // What holds the weight along the board (`StandingBody`): the place asked for, m from the feet's middle; the lean it stands to and the one it has, rad; the ankle's turning force, N m; the trim held.
    plan: rider.attached ? { place: n(rider.copTarget?.z), go: n(shift ? asks : rider.standingBody.goPlace), lean: n(rider.standingBody.reference), has: n(rider.standingBody.deckPitch + rider.standingBody.pitch.angle), deck: n(rider.standingBody.deckPitch), torque: n(rider.standingBody.torque), rest: n(rider.standingBody.rest), angle: n(rider.standingBody.pitch.angle), trim: n(rider.trim), leg: n(rider.legLength) } : null,
  });
}
hand.release();
writeFileSync(`${OUT}/${name}.states.json`, JSON.stringify({ name, address, stand: hand.standAt, fell: hand.fellAt, cause: hand.cause, config: { standRise: ride.config.standRise, trunk: ride.config.trunk, rider: ride.config.rider, flows: ride.config.flows, lying: ride.config.lying }, frames }));
console.log(`${name}: stand ${hand.standAt?.toFixed(3)} (${ride.stand?.toFixed(3)}), fell ${hand.fellAt?.toFixed(3)} (${ride.fell?.toFixed(3)}) ${hand.cause ?? ''}, ${frames.length} steps, farthest from the stored ride ${(apart * 1000).toFixed(1)} mm at ${(at * STEP - (hand.standAt ?? 0)).toFixed(2)} s after the stand`);
