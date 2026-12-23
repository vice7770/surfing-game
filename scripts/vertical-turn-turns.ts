/**
 * Dev only (step 3): who turns the stiff surfer's board at the top, and does the sum of the energy close? Rides plans of `scripts/vertical-turn-stiff.ts` again and books every substep of the board and its load (one body):
 *
 * - **the turning push**, N m s, about the deck's own upright, about its nose and about its left side: from the fins, from the water that is turned by the hollow wall (`curve`), from the rest of the water (the hull and the rails), and from the hand that stands for the feet: its roll (the
 *   weight across the board), its nod (the weight along it), its throw (about the upright, which only an outside hand can give) and, with `coil`, the push of the hips against the upper body. The water's part is what is left of the change of the turning after the hand's; the fins' part is
 *   their own push times its arm.
 * - **what the load takes of it** about the upright: the push the feet would have to hold to carry a body along that turns with the deck.
 * - **the energy**, J: the speed, the turning and the height of the pair, and the work of the water's pushes (the board's own books), of the weight and of the hand. What is left over says how well it closes.
 *
 *   env ADDRESS=<file> FROM=<jsonl of plans> OUT=<jsonl> node dist/scripts/vertical-turn-turns.mjs
 */
import './stability-location';
import { readAddress } from './stability-address';
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { surfZoneConfigFor } from '../src/game/PhysicalMode';
import { physicalSettingsFor } from '../src/game/SurfConditions';
import { createWaterSample } from '../src/physics/SurfWater';
import { RIDER_KEYS } from '../src/dev/faceRide';
import { StiffRide } from '../src/dev/stiffRide';
import { recordedWave } from './vertical-turn-wave';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const r = (x: number, d = 3): number => Math.round(x * 10 ** d) / 10 ** d, STEP = 1 / 60, G = 9.81, DEG = 180 / Math.PI;
const search = readAddress(process.env.ADDRESS!, process.env.EXTRA ?? '');
(globalThis as { location?: { search: string } }).location = { search };
const config = surfZoneConfigFor(physicalSettingsFor('canyon', { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' }), 1, false) as Any;
const options: Record<string, unknown> = {};
for (const key of RIDER_KEYS) if (config[key] !== undefined) options[key] = config[key];
const wave = await recordedWave(), OUT = process.env.OUT!;
writeFileSync(OUT, '');

readFileSync(process.env.FROM!, 'utf8').trim().split('\n').forEach((line, n) => {
  const o = JSON.parse(line) as Any; if (!o.spec) return;
  const run = new StiffRide(o.spec, options, wave), board = run.board as Any, own = run as Any, I = board.bodyInertia as number[], q = board.orientation, w = board.angularVelocity as Vector3, v = board.velocity as Vector3, c = board.centerOfMass as Vector3;
  const left = new Vector3(), up = new Vector3(), nose = new Vector3(), H = new Vector3(), was = new Vector3(), part = new Vector3(), arm = new Vector3(), push = new Vector3();
  const axes = (): void => { left.set(1, 0, 0).applyQuaternion(q); up.set(0, 1, 0).applyQuaternion(q); nose.set(0, 0, 1).applyQuaternion(q); };
  /** The pair's turning, N m s in the world, and its three energies, J. */
  const turning = (out: Vector3): Vector3 => { axes(); const a = w.dot(left), b = w.dot(up), d = w.dot(nose); return out.set(0, 0, 0).addScaledVector(left, I[0] * a + I[1] * b + I[2] * d).addScaledVector(up, I[3] * a + I[4] * b + I[5] * d).addScaledVector(nose, I[6] * a + I[7] * b + I[8] * d); };
  const spinning = (): number => 0.5 * w.dot(turning(H)), going = (): number => 0.5 * board.mass * v.lengthSq();
  // Sums from the start: the turning pushes about (left, up, nose), and the work.
  const by: Record<string, number[]> = { hand: [0, 0, 0], fins: [0, 0, 0], curve: [0, 0, 0], rest: [0, 0, 0], all: [0, 0, 0] }; let handWork = 0, curveWork = 0;
  const vWas = new Vector3(), wWas = new Vector3(), curve = new Vector3(), about = new Vector3(), nu = new Vector3();
  const book = (key: string, x: Vector3): void => { by[key][0] += x.dot(left); by[key][1] += x.dot(up); by[key][2] += x.dot(nose); };
  const hand = own.hand.bind(run); own.hand = (h: number): void => { turning(was); const e = spinning(); hand(h); handWork += spinning() - e; turning(part).sub(was); axes(); book('hand', part); book('all', part); wWas.copy(w); };
  const inner = board.substep, foils = board.foils as Any[], before = new Float64Array(foils.length * 3);
  board.substep = (h: number, water: unknown): void => {
    before.set(board.foilReaction); vWas.copy(v);
    // The hand works first, inside; what it changes is booked there.
    turning(was); const start = by.hand.slice(), from = was.clone(); inner(h, water); turning(part).sub(from); axes();
    const given = new Vector3().addScaledVector(left, by.hand[0] - start[0]).addScaledVector(up, by.hand[1] - start[1]).addScaledVector(nose, by.hand[2] - start[2]); part.sub(given); book('all', part);
    const fins = new Vector3(); foils.forEach((foil, k) => { if (foil.kind !== 'fin') return; push.set(board.foilReaction[k * 3] - before[k * 3], board.foilReaction[k * 3 + 1] - before[k * 3 + 1], board.foilReaction[k * 3 + 2] - before[k * 3 + 2]); arm.set(board.foilArm[k * 3], board.foilArm[k * 3 + 1], board.foilArm[k * 3 + 2]); fins.add(arm.cross(push)); });
    book('fins', fins); part.sub(fins);
    // The water that runs up a hollow wall is turned by it, and pushes the board outward (its own acceleration on the board's added mass). It is in the board's step, but the board's own books of the work leave it out.
    curve.set(0, 0, 0); about.set(0, 0, 0); const samples = board.samples as Any[];
    if (board.wallAny) for (let k = 0; k < samples.length; k += 1) { if (samples[k].flowAccelX === undefined || samples[k].wallWater) continue; const p = board.wallPush[k] as number; if (!p) continue; nu.set(board.surfaceNormal[k * 3], board.surfaceNormal[k * 3 + 1], board.surfaceNormal[k * 3 + 2]).multiplyScalar(p); curve.add(nu); arm.set(board.arm[k * 3], board.arm[k * 3 + 1], board.arm[k * 3 + 2]); about.add(arm.cross(nu)); }
    curveWork += 0.5 * (curve.dot(vWas) + curve.dot(v) + about.dot(wWas) + about.dot(w)); book('curve', about); part.sub(about); book('rest', part);
  };
  // Which way each fin goes through the water, deg from its own forward (left, right, middle; past about 18 it has lost its grip, past 90 it goes backward), and how much of the fin is in the water.
  const seen = createWaterSample(), root = new Vector3(), tip = new Vector3(), meets = new Vector3(), back = q.clone();
  const fins = (): number[][] => { back.copy(q).invert(); return foils.filter((foil) => foil.kind === 'fin').map((foil) => {
    root.set(foil.local.x, foil.local.y, foil.local.z).applyQuaternion(q).add(c); tip.set(0, -foil.height, 0).applyQuaternion(q).add(root); arm.copy(root).lerp(tip, 0.5); run.water.sampleAt(arm.x, arm.y, arm.z, seen);
    const low = Math.min(root.y, tip.y), tall = Math.abs(root.y - tip.y), wet = seen.wet ? (tall > 1e-9 ? Math.min(1, Math.max(0, (seen.surfaceY - low) / tall)) : seen.surfaceY > low ? 1 : 0) : 0;
    arm.sub(c); meets.crossVectors(w, arm).add(v); meets.set(meets.x - seen.flowX, meets.y - seen.flowY, meets.z - seen.flowZ).applyQuaternion(back); const toe = -foil.fin.side * foil.fin.toe;
    return [r(run.side * Math.atan2(meets.x * Math.cos(toe) - meets.z * Math.sin(toe), meets.x * Math.sin(toe) + meets.z * Math.cos(toe)) * DEG, 0), r(wet, 2)]; }); };
  const load = o.inertia ?? null, rows: Any[] = [], e0 = going() + spinning() + board.mass * G * c.y, sum = (): number => (Object.values(board.work) as number[]).reduce((a, x) => a + x, 0), w0 = sum(), g0 = board.work.gravity as number;
  const until = Math.min(o.lastT ?? 5, (o.best?.t ?? 3) + 1.2);
  for (let k = 0; k < until * 60; k += 1) {
    run.step(); axes();
    const at = board.position as Vector3, deck = board.velocityAt(at, push) as Vector3;
    rows.push({ t: r(run.time), nose: r(Math.asin(Math.max(-1, Math.min(1, nose.y))) * DEG, 1), head: r(run.turned, 1), roll: r(Math.asin(Math.max(-1, Math.min(1, -run.side * left.y))) * DEG, 1), high: r(run.high), s: r(run.along, 2), stage: run.stage, load: r(run.load, 2), across: r(run.across), place: r(run.place),
      // How fast it turns about its left side, its upright and its nose, deg/s; + turns the nose down, toward the board's left, and the deck to its right side.
      spin: [w.dot(left), w.dot(up), w.dot(nose)].map((x) => r(x * DEG, 0)), hand: by.hand.map((x) => r(x, 2)), fins: by.fins.map((x) => r(x, 2)), curve: by.curve.map((x) => r(x, 2)), rest: by.rest.map((x) => r(x, 2)), all: by.all.map((x) => r(x, 2)), throw: r(run.gave.throw, 2), fin3: fins(), feet: [r(run.gave.nod, 2), r(run.gave.roll, 2)],
      coil: r(run.coil, 0), hips: r(run.coilPush, 0), speed: r(deck.length(), 2), vy: r(deck.y, 2), y: r(at.y), go: r(going(), 1), spun: r(spinning(), 1), fall: r(board.mass * G * c.y, 1), water: r(sum() - w0 - (board.work.gravity - g0), 1), weight: r(board.work.gravity - g0, 1), handWork: r(handWork, 1), curveWork: r(curveWork, 1), open: r(going() + spinning() + board.mass * G * c.y - e0 - (sum() - w0 - (board.work.gravity - g0)) - handWork - curveWork, 1), fin: r(board.work.fins, 1), hull: r(board.work.pressure, 1) });
  }
  appendFileSync(OUT, `${JSON.stringify({ n, spec: o.spec, best: o.best, foot: o.foot, passes: o.passes, mass: board.mass, inertia: I.map((x) => r(x, 4)), load, rows })}\n`);
});
