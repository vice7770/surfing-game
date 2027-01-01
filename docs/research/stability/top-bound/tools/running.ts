/**
 * The found turns in the game's own running sea (`SurfZoneRunner`, no picture): the sea is run and not recorded, and the surfer pushes it. `SurfHand` paddles and stands up by the game's cue; from then on the low turn's hand, the button, the throw and the body's numbers over time, as `top.ts` rides them on a recorded sea.
 * One paddle for each start. 0.6 s before the button a copy of sea and surfer goes on with the low turn alone: it tells when the crest is 4.5 m behind the body here (the clock of the search). Then one copy for each shift of button and throw.
 * Env: ADDRESS (the game's address), TURN (a file of `../found/turns/`), OUT (`.jsonl`, `.f32`, as the bench writes them), SEAS (a folder for the kept moment of the sea), SHIFTS (ticks of 1/60 s, '0,-2,2'), OFFS ('[[0,0],[0.03,0]]': m further along the wave and nearer to the beach), CLOCK ('crest', as the search, or 'stand': the bench's own moments after the stand). HOLD: a file { x, free, found, y } of `hold.ts` in place of the turn's own plan (the found ride as the bench left it, the search's numbers); SHIFTS are then the hand's miss at button and throw; several files of one found turn, with commas between, are ridden from the same paddles one after another (a clocked one with its moments moved to the crest's here). SKILL: a file { plan, y } of `skills.py`, the one body for many low turns, in place of the turn's own plan; HANDS then the player's hands ('[[-0.05,0.35]]': the button, s after the wave's moment, and the throw, s after the button; a third number presses with the crest so many m behind, the first then s after that, for a plan whose press waits). TOLD=1 writes what the body is told at every step beside each ride (s after the stand, shoulders, trunk, feet, along, legs, hip, first, over, share, after), for `film.py`.
 */
import '../../../../../scripts/stability-location';
import { appendFileSync, closeSync, existsSync, openSync, readFileSync, writeFileSync, writeSync } from 'node:fs';
import { Vector3 } from 'three';
import { forkOf } from '../../../../../scripts/rider-copy';
import { noseNext, noseRound, wrap, type Row } from '../../../../../scripts/timing-moments';
import { SurfHand } from '../../../../../src/dev/surfHand';
import { surfZoneConfigFor } from '../../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../../src/game/SurfConditions';
import { createWaterSample } from '../../../../../src/physics/SurfWater';
import { rideLineupAlong, rideLineupOffset } from '../../../../../src/wave/SurfZoneSimulation';
import { SurfZoneRunner } from '../../../../../src/wave/SurfZoneRunner';
import { decodeSurfZoneState, encodeSurfZoneState } from '../../../../../src/wave/surfZoneState';
import { Player, type Eyes } from '../../top-turn/tools/hand';
import { COLUMNS, rowOf } from '../../top-turn/tools/rows';
import type { Any } from '../../top-turn/tools/sea';
import { settle } from '../../top-turn/tools/settings';
import { bodyOf, handOf, wants } from './forms';
import { COUNT, Holds, type Found } from './hold';
import { judge, type Tick } from './judge';
import { COUNT as NUMBERS7, Skill, standing, type Plan } from './skill';

const E = process.env, STEP = 1 / 60, WAY = -1, DEG = 180 / Math.PI, Bytes = (globalThis as Any).Buffer, turn = JSON.parse(readFileSync(E.TURN!, 'utf8')) as Any, { swell, seed, placed } = turn, began = Date.now(), say = (s: string): void => console.log(`${((Date.now() - began) / 1000).toFixed(0)} s: ${s}`);
const address = [readFileSync(E.ADDRESS!, 'utf8').trim(), ...['turnForce=on', 'turnHold=free', 'snapMove=wall', 'wallGlide=on'].filter((s) => !readFileSync(E.ADDRESS!, 'utf8').includes(s.split('=')[0] + '='))].join('&');
(globalThis as Any).location = { search: address };
const settings = physicalSettingsFor('canyon', { swell, tide: 'mid', wind: 'calm', time: 'midday' } as Any, { stage: 2, compute: 'auto' } as Any), config: Any = { ...surfZoneConfigFor(settings as Any, seed, true), compute: 'cpu' };
const IDLE = { paddle: false, popUp: false, steer: 0, retry: false }, NOTHING = { stick: 0, l2: 0, r2: 0, snap: 0, trim: 0, back: 0 }, build = (): Any => new SurfZoneRunner(config, { rider: true, stance: 'regular' } as Any), tick = (x: Any): number => Math.round(x.simulation.solver.time / STEP);
const arms = (E.HOLD ?? '').split(',').filter(Boolean).map((f) => ({ name: f.split('/').pop()!.replace('.json', ''), ...(JSON.parse(readFileSync(f, 'utf8')) as { x: number[]; free: boolean; found: Found; y?: number[] }) })), skill = E.SKILL ? (JSON.parse(readFileSync(E.SKILL, 'utf8')) as Any) : undefined, form = skill ? bodyOf(skill.plan.x, skill.plan.free) : arms.length ? bodyOf(arms[0].x, arms[0].free) : bodyOf(turn.x, turn.free), shifts = (E.SHIFTS ?? '0').split(',').map(Number), offs = JSON.parse(E.OFFS ?? '[[0,0]]') as [number, number][], FROM = 0.35, CUT = 0.6;
interface Ride { runner: Any; hand: Any; player: Player; button: number; thrown: number; seen: number | null; round: number; rows: number[][]; ticks: Tick[]; behind: number[]; held: Any; ends: number; body: boolean; holds?: Holds; skill?: Skill; more: number[][]; told?: number[][]; fell?: number; cause?: string; test?: string }
const u = createWaterSample(), n0 = createWaterSample(), p0 = new Vector3(), p1 = new Vector3();
/** The board and the body as `top.ts` writes a tick. */
function tickOf(session: Any, water: Any, f: Any, last: Tick | undefined, t: number): Tick {
  const { board, rider } = session, q = board.orientation, v = board.velocity, c = board.centerOfMass, hips = session.renderPoint(0, p0), nx = 2 * (q.x * q.z + q.w * q.y), ny = 2 * (q.y * q.z - q.w * q.x), nz = 1 - 2 * (q.x * q.x + q.y * q.y), above = Math.atan2(-nz, -nx) * DEG, F = rider.contact.force;
  const deep = (o: Vector3): number => { const y = water.surfaceAt(o.x, o.z), w = water.sampleAt(o.x, y, o.z, n0); return (y - o.y) * (w.normalY > 0 ? w.normalY : 1); };
  water.sampleAt(board.position.x, board.position.y, board.position.z, u); const wet = u.outsideDomain ? 0 : 1, body = Math.atan2(hips.z - c.z, hips.y - c.y) * DEG, dHips = deep(hips), dChest = deep(session.renderPoint(1, p1)); p1.set(0, 0, -0.889).applyQuaternion(q).add(board.position);
  return { t, nose: Math.atan2(ny, -nx) * DEG, above: last ? last.above + wrap(above - last.above) : above, seen: Math.hypot(nx, ny), load: rider.attached ? Math.hypot(F.x, F.y, F.z) / (rider.mass * 9.81) : NaN, face: f.valid ? f.faceFraction : NaN, ahead: f.valid ? f.aheadOfCrest : NaN, pace: Math.hypot(v.x - wet * u.flowX, v.y - wet * u.flowY, v.z - wet * u.flowZ), body, hips: dHips, chest: dChest, tail: deep(p1) };
}
/** The turn's hand and body go into the hand that paddled. */
function take(r: Ride): void {
  const { hand, runner } = r, own = hand.decide.bind(hand), { session } = runner;
  hand.decide = (s: Any, water: Any) => {
    const input = own(s, water); r.held = NOTHING; if (s.phase !== 'standing' || !s.rider.attached) return input;
    const f = hand.frame, q = s.board.orientation, lie = [q.x, q.y, q.z, q.w] as const, above = noseRound([{ lie }] as unknown as Row[], WAY)[0], since = hand.standAt === undefined ? 0 : hand.time - hand.standAt, F = s.rider.contact.force;
    r.seen = noseNext(r.seen, lie, WAY); r.round = Number.isFinite(r.round) ? r.round + wrap(above - r.round) : above;
    const k = r.skill, its7 = k?.look(since, r.ticks, r.more); if (its7) { (r.player as Any).plan.steps = its7; r.button = k!.button; r.thrown = k!.thrown; r.ends = k!.decided === 2 ? r.thrown + 1.8 : r.ends; }
    const steps = r.holds?.look(since, r.ticks, r.behind); if (steps) { (r.player as Any).plan.steps = steps; r.button = r.holds!.button; r.thrown = r.holds!.thrown; r.ends = r.holds!.decided === 2 ? r.thrown + 1.8 : r.ends; }
    const held = r.player.hold(Math.max(0, since), { seen: r.seen ?? 0, round: r.round, face: f.valid ? f.faceFraction : null, ahead: f.valid ? Math.abs(f.aheadOfCrest) : null, load: Math.hypot(F.x, F.y, F.z) / (s.rider.mass * 9.81) } as Eyes); r.held = held;
    const now = k ? k.body(since, r.ticks, r.more)?.told : r.holds ? r.holds.body(since, r.ticks, r.behind) : r.body && since - r.button >= -1e-6 ? wants(form.body!, since - r.button, since >= r.thrown - 1e-6) : undefined;
    if (now && E.TOLD && now.shoulders) r.told?.push([since, now.shoulders[1], now.trunk[1], now.feet[1], now.along[1], now.legs[1], now.hip ?? 0, ...['first', 'over', 'share', 'after'].map((n) => (now[n] ?? (form.its as Any)[n]) * (n === 'first' || n === 'over' ? DEG : 1))].map((x) => Math.round(x * 1e4) / 1e4));
    if (now) { const { hip, ...its } = now; s.rider.wallTurn.its = { ...s.rider.wallTurn.its, ...its }; s.rider.standingBody.hipAsk = hip ?? 0; }
    return { paddle: false, popUp: false, steer: WAY * held.stick, ...(held.l2 > 0 ? { crouch: held.l2 } : {}), ...(held.r2 > 0 ? { compress: held.r2 } : {}), ...(input.trim ? { trim: input.trim } : {}), ...(held.snap > 0 ? { snap: held.snap } : {}) };
  };
  const note = hand.note.bind(hand);
  hand.note = (s: Any, input: Any) => {
    note(s, input); if (hand.standAt === undefined) return;
    const t = hand.time - hand.standAt, f = hand.frame; r.rows.push(rowOf(s, runner.water, t, f, { ...r.held, trim: Number(input.trim ?? 0) })); r.ticks.push(tickOf(s, runner.water, f, r.ticks[r.ticks.length - 1], t)); r.behind.push(f.valid ? f.aheadOfCrest + s.renderPoint(0, p0).z - s.board.centerOfMass.z : NaN); if (skill) r.more.push([r.behind[r.behind.length - 1], 0, 0, 0, 0, 0, standing(runner.water, f, s.board.centerOfMass, n0)]);
    if (hand.fellAt !== undefined && r.fell === undefined) { r.fell = r.rows.length - 1; r.cause = hand.cause; r.test = session.rider.fallTest ?? '?'; }
  };
}
const free = (r: Ride): void => { r.hand.release(); delete r.runner.session.step; }, step = (r: Ride, first = false): void => { r.runner.advance(1, { ...IDLE, ...(first ? { place: r.hand.placement } : {}) }); };
const over = (r: Ride): boolean => (r.fell !== undefined && r.rows.length > r.fell + 3) || r.hand.time - r.hand.standAt >= r.ends;
let spare: Any;
/** A copy of sea and surfer, with the steep face's lanes, which the sea's own state leaves out; with `told` the turn, without it the low turn alone. */
function branch(r: Ride, bytes: Uint8Array, told?: { button: number; thrown: number; steps: Any[]; holds?: Holds; skill?: Skill }): Ride {
  const runner = (spare ??= build()); runner.simulation.importState(decodeSurfZoneState(bytes)); const old = r.runner, shared = [old.water, old.simulation, old.simulation.solver, old.config, old.session.board.shape] as object[];
  runner.session = forkOf(old.session, shared); runner.wave = old.wave; runner.lastSteer = old.lastSteer; runner.water.steepCell = old.water.steepCell;
  const was = old.simulation.steep, now0 = runner.simulation.steep as Any;
  if (was) { const own = forkOf(was, []) as Any; for (const k of Object.keys(was)) { if (k === 'map') continue; if (k !== 'earlier' && ArrayBuffer.isView(now0[k])) (now0[k] as Any).set(own[k]); else now0[k] = own[k]; } if (was.earlier === was.before) now0.earlier = now0.before; }
  const hand = new SurfHand(runner, r.hand.plan) as Any; for (const k of ['seen', 'sprinting', 'trimmed', 'pressed', 'standAt', 'popAt', 'frame'] as const) hand[k] = r.hand[k]; hand.gauge = forkOf(r.hand.gauge, shared);
  const player = forkOf(r.player) as Any; if (told) player.plan = { name: turn.name, steps: told.steps };
  const now: Ride = { ...r, runner, hand, player, button: told?.button ?? Infinity, thrown: told?.thrown ?? Infinity, body: !!told, holds: told?.holds, skill: told?.skill, more: r.more.slice(), told: [], ends: told?.holds || told?.skill ? turn.t45 + 1.6 : told ? told.thrown + 1.8 : turn.t45 + 1, rows: r.rows.slice(), ticks: r.ticks.slice(), behind: r.behind.slice() };
  if (told) settle(runner.session, { turn: { its: form.its } }); take(now); return now;
}
const file = openSync(`${E.OUT}.f32`, 'w'); let written = 0;
writeFileSync(`${E.OUT}.jsonl`, `${JSON.stringify({ kind: 'sea', swell, seed, address, arms: { live: 'the running sea' }, columns: COLUMNS, way: WAY })}\n`);
const r3 = (x: Any): Any => (typeof x === 'number' ? Math.round(x * 1000) / 1000 : x);
function write(r: Ride, name: string, more: Any): string {
  const b = Math.max(0, r.ticks.findIndex((x) => x.t >= r.button - 1e-6)), v = judge(r.ticks, b, r.fell ?? r.ticks.length), short = Object.fromEntries(Object.entries({ nose: v.nose, high: v.high, at: v.at, above: v.above, to45: v.to45, both45: v.both45, least: v.least, up: v.up, whole: v.whole, good: v.good, pass: v.pass, dry: v.dry }).map(([k, x]) => [k, r3(x)]));
  // The hand as the film tool takes it: [s after the stand, stick, L2, R2, snap], each held to the next.
  const at = COLUMNS.indexOf('stick'), sn = COLUMNS.indexOf('snap'), keys: number[][] = []; for (const x of r.rows) { const k = [x[at], x[at + 1], x[at + 2], x[sn]].map((y) => Math.round(y * 1e4) / 1e4); if (!keys.length || k.some((y, i) => y !== keys[keys.length - 1][i + 1])) keys.push([Math.round(Math.max(0, x[0] - 0.002) * 1e4) / 1e4, ...k]); }
  writeSync(file, new Uint8Array(new Float32Array(r.rows.flat()).buffer)); appendFileSync(`${E.OUT}.jsonl`, `${JSON.stringify({ kind: 'ride', wave: turn.wave, arm: 'live', name, placed, start: r.hand.plan.start, stand: r.hand.standAt ?? null, fell: r.fell === undefined ? null : r3(r.ticks[r.fell].t), cause: r.cause ?? null, test: r.test ?? null, button: r3(r.button), thrown: r3(r.thrown), ...more, v: short, keys, ...(E.TOLD ? { told: r.told } : {}), at: written, count: r.rows.length })}\n`); written += r.rows.length;
  return `nose ${v.nose.toFixed(1)} at ${v.high.toFixed(2)} of the height, 45 below ${v.to45?.toFixed(2) ?? '-'} s, in both views ${v.both45?.toFixed(2) ?? '-'}, least load ${v.least.toFixed(2)}, up ${v.up.toFixed(2)} s after it${v.whole ? ', WHOLE' : ''}${v.good ? ', GOOD' : ''}${v.pass ? ', PASS' : ''}, ${r.fell === undefined ? 'still up' : `ends ${r.cause} ${r.test}`}`;
}
// The kept moment 4 s before the surfer is put in, as the film tool and the page have it.
const at = Math.round(placed / STEP), from = at - 240, kept = `${E.SEAS}/sea${swell}${seed}at${from}.sea.json`; let bytes: Uint8Array;
if (existsSync(kept)) bytes = new Uint8Array(Bytes.from(JSON.parse(readFileSync(kept, 'utf8')).sea, 'base64')); else { const sea = build(); while (tick(sea) < from) sea.advance(1, IDLE); bytes = encodeSurfZoneState(sea.simulation.exportState()); writeFileSync(kept, JSON.stringify({ sea: Bytes.from(bytes).toString('base64') })); }
say(`${turn.name}: the sea is there, 4 s before ${placed.toFixed(2)}`);
for (const [along, further] of offs) {
  const runner = build(); runner.simulation.importState(decodeSurfZoneState(bytes)); while (tick(runner) < at - 1) runner.advance(1, IDLE);
  const start = { x: runner.focus.x + rideLineupAlong(config) + WAY * (turn.place[0] + along), z: runner.focus.z - rideLineupOffset(config) + turn.place[1] + further }, hand = new SurfHand(runner, { placed, start, hand: { keys: [] } }) as Any;
  if (turn.trims === false) hand.trimmed = true;
  const trunk: Ride = { runner, hand, player: new Player({ name: turn.name, steps: turn.low } as Any), button: Infinity, thrown: Infinity, body: false, seen: null, round: Number.NaN, rows: [], ticks: [], behind: [], more: [], held: NOTHING, ends: 99 }; take(trunk); step(trunk, true);
  const cut = Math.min(turn.button, turn.t45 - FROM) - CUT; let out = false;
  while (hand.standAt === undefined || hand.time - hand.standAt < cut) { step(trunk); if (hand.fellAt !== undefined || (hand.standAt === undefined && hand.time > 26)) { out = true; break; } }
  say(`start ${along} ${further}: stood ${hand.standAt?.toFixed(3)} s after it was put in (bench ${turn.stand.toFixed(3)})${out ? ', lost before the turn' : ''}`);
  if (out) { write(trunk, `${turn.name}|${along} ${further}|before`, { off: [along, further], shift: null }); free(trunk); continue; }
  const now = encodeSurfZoneState(runner.simulation.exportState()); free(trunk);
  // The low turn alone: when the crest is 4.5 m behind the body, as `top.ts` finds it.
  const alone = branch(trunk, now); while (!over(alone)) step(alone); free(alone);
  const k = 6, m = alone.behind, e = alone.fell ?? m.length; let t45 = NaN; for (let i = k; i < e - k; i += 1) if (m[i - 1] > 4.5 && m[i] <= 4.5 && -(m[i + k] - m[i - k]) / (2 * k * STEP) > 0.3) t45 = alone.ticks[i].t;
  const begins = (alone.player as Any).begins as number[], clock = E.CLOCK === 'stand' || !Number.isFinite(t45) ? turn.t45 : t45; write(alone, `${turn.name}|${along} ${further}|the low turn alone`, { off: [along, further], shift: null, t45: r3(t45) });
  say(`  the crest is 4.5 m behind the body at ${t45.toFixed(3)} s after the stand (bench ${turn.t45.toFixed(3)})`);
  if (skill) for (const [off, gap, press] of JSON.parse(E.HANDS ?? '[[-0.05,0.35]]') as [number, number, number?][]) {
    const k = new Skill({ ...skill.plan, form } as Plan, skill.y ?? new Array<number>(NUMBERS7).fill(0), { off, gap, ...(press ? { press } : {}) }, turn.low, begins, clock - FROM, clock + 0.8), b = branch(trunk, now, { button: k.button, thrown: k.thrown, steps: k.steps, skill: k });
    while (!over(b)) step(b); free(b); say(`  the button ${off} s after the wave, the throw ${gap} s after it (held back ${k.waited.toFixed(2)} s): ${write(b, `${turn.name}|${along} ${further}|${off} ${gap}${press ? ` ${press}` : ''}`, { off: [along, further], hand: [off, gap, ...(press ? [press] : [])], held: r3(k.waited), tb: r3(k.tb ?? null), tt: r3(k.tt ?? null), t45: r3(t45) })}`);
  } else for (const arm of arms.length ? arms : [undefined]) for (const shift of shifts) {
    const button = Math.max(clock - FROM + 2 * STEP, clock + form.button + shift * STEP), thrown = Math.max(button + 0.05, clock + form.button + form.gap + shift * STEP), later = arm?.found.rule.button === 'clock' ? clock - turn.t45 : 0;
    const holds = arm ? new Holds({ ...arm.found, form, button: arm.found.button + later, thrown: arm.found.thrown + later }, arm.y ?? new Array<number>(COUNT).fill(0), { eb: shift, et: shift }, turn.low, begins, clock - FROM) : undefined, b = branch(trunk, now, holds ? { button: holds.button, thrown: holds.thrown, steps: holds.steps, holds } : { button, thrown, steps: handOf(turn.low, begins, clock - FROM, button, thrown) });
    while (!over(b)) step(b); free(b); say(`  ${arm ? `${arm.name}, ` : ''}button and throw ${shift} ticks: ${write(b, `${turn.name}|${along} ${further}|${arm ? `${arm.name} ` : ''}${shift}`, { off: [along, further], shift, ...(arm ? { hold: arm.name } : {}), t45: r3(t45) })}`);
  }
}
closeSync(file); appendFileSync(`${E.OUT}.jsonl`, `${JSON.stringify({ kind: 'done', seconds: (Date.now() - began) / 1000 })}\n`);
