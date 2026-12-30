/**
 * The hands of the turn at the top on the test wave of 23 December (`strip/SteepStrip.ts`, `claude/vertical-turn` 38ff3ddfc: cut after clip 51, 80 degrees steep at the foam and gentler further along, running along the crest):
 * the surfer of any address is set down on it and rides `hand.ts`'s plans. The wave takes no push from the board and has no lip and no foam: a surfer at less than 0 m from the foam's line counts as in the white.
 * Env: ADDRESS, KEYS, ARMS as `ride.ts`; SPEC (json: { starts: [{ s, h | foot, round, speed }], plans }): `s` m from the foam, `h` the share of the height to start at or `foot` m in front of where the face begins there, or `ahead` m in front of the crest,
 * `round` the nose from along the wave (- toward the beach), `speed` along it through the water); OUT; STRIP (json: `StripOptions`: points, height, peel, shape); ROWS (`all`, `good`: rides that come to 20 below, `high`: those and the climbs with the nose 30 up as seen, in the upper half, at 4 m/s or more, `none`); PART (`0/2`: every second start).
 * Writes `ride.ts`'s files (`wave`: the start's number), and in every line `m`, what is read of the ride here.
 */
import { appendFileSync, closeSync, openSync, readFileSync, writeFileSync, writeSync } from 'node:fs';
import { forkOf } from '../../../../../scripts/rider-copy';
import { withExtra } from '../../../../../scripts/stability-address';
import { DEG, noseNext, noseRound, wrap, type Row } from '../../../../../scripts/timing-moments';
import { RideSession } from '../../../../../src/physics/RideSession';
import { Player, type Eyes, type Plan } from './hand';
import { createWaterSample } from '../../../../../src/physics/SurfWater';
import { STEP, optionsOf, type Any } from './sea';
import { COLUMNS as BASE, rowOf } from './rows';
import { r3, reader } from './topread';
import { bodies, settle, world } from './settings';
import { SteepStrip, SteepStripWater } from './strip/SteepStrip';

const E = process.env, OUT = E.OUT!, WAY = -1, COLUMNS = [...BASE, 'foam'], W = COLUMNS.length, spec = JSON.parse(readFileSync(E.SPEC!, 'utf8')) as { starts: Any[]; plans: Plan[]; bodies?: Record<string, Any> }, address = readFileSync(E.ADDRESS!, 'utf8').trim(), began = Date.now();
const arms = JSON.parse(E.ARMS ?? '{"today":""}') as Record<string, string>, options = Object.fromEntries(Object.entries(arms).map(([k, extra]) => [k, optionsOf(withExtra(address, extra), 'big', 2, E.KEYS)])) as Record<string, Any>;
const strip = new SteepStrip({ shape: 'bend', ...JSON.parse(E.STRIP ?? '{}') }), water = new SteepStripWater(strip), [part, parts] = (E.PART ?? '0/1').split('/').map(Number), keep = E.ROWS ?? 'good';
strip.side = -1; Object.assign(bodies, spec.bodies);
const c = (k: string): number => { const i = COLUMNS.indexOf(k); if (i < 0) throw new Error(k); return i; };
const C = Object.fromEntries(['t', 'qx', 'qy', 'qz', 'qw', 'stick', 'snap', 'face', 'ahead', 'load', 'through', 'slopeX', 'slopeZ', 'foam', 'reserve', 'legRate', 'by', 'twist'].map((k) => [k, c(k)]));
writeFileSync(`${OUT}.jsonl`, `${JSON.stringify({ kind: 'sea', spot: 'strip', address, arms, strip: { height: strip.height, speed: strip.speed, peel: strip.peel, points: JSON.parse(E.STRIP ?? '{}').points ?? 'clip 51' }, columns: COLUMNS, way: WAY, starts: spec.starts })}\n`);
const file = openSync(`${OUT}.f32`, 'w'); let written = 0, count = 0;
interface Ride { plan: Plan; session: Any; hand: Player; seen: number | null; round: number; rows: number[][]; deep: number[]; n: number; fell?: number; cause?: string; test?: string; held?: Any; before?: Any }

const eye = createWaterSample();
/** The water's normal at (x, z) in `s` seconds. */
const lookAt = (x: number, z: number, s: number): Any => { const now = strip.time; strip.time = now + s; const q = water.sampleAt(x, water.surfaceAt(x, z), z, eye) as Any, n = { x: q.normalX, y: q.normalY, z: q.normalZ }; strip.time = now; return n; };
world.look = lookAt;
/** Where the start lies in front of the crest, m. */
function placeOf(s: Any): number {
  const at = (d: number): number => strip.above(d, s.s) / strip.height; let d = 0;
  if (s.ahead !== undefined) return s.ahead;
  if (s.foot !== undefined) { d = strip.foot; while (d > 0 && at(d) < 0.02) d -= 0.02; return d + s.foot; }
  while (d < strip.foot && at(d) > s.h) d += 0.01; return d;
}
function put(s: Any, arm: string, plan: Plan): Ride {
  const session = new RideSession(options[arm]) as Any, a = s.round / DEG; strip.time = 0; strip.foam = s.s; water.setSampleTime(0);
  session.place({ x: 0, z: placeOf(s), heading: Math.atan2(WAY * Math.cos(a), -Math.sin(a)), speed: s.speed, phase: 'standing', followSurface: true }, water);
  return { plan, session, hand: new Player(plan), seen: null, round: Number.NaN, rows: [], deep: [], n: 0, before: settle(session, plan.set) };
}
function step(r: Ride): void {
  const { session } = r, { board } = session, t = r.n * STEP, at = board.centerOfMass; strip.time = t; water.setSampleTime(0);
  const f = { valid: true, aheadOfCrest: at.z - strip.crestAt(t), faceFraction: strip.above(at.z - strip.crestAt(t), strip.along(at.x, t)) / strip.height, faceHeight: strip.height, crestSpeed: strip.speed };
  const q = board.orientation, lie = [q.x, q.y, q.z, q.w] as const, above = noseRound([{ lie }] as unknown as Row[], WAY)[0], k = session.rider.contact.force; r.seen = noseNext(r.seen, lie, WAY); r.round = Number.isFinite(r.round) ? r.round + wrap(above - r.round) : above;
  const eyes: Eyes = { seen: r.seen ?? 0, round: r.round, face: f.faceFraction, ahead: Math.abs(f.aheadOfCrest), load: Math.hypot(k.x, k.y, k.z) / (session.rider.mass * 9.81) }, held = r.held = r.hand.hold(t, eyes);
  r.before?.(session, t, held); r.n += 1; strip.time = r.n * STEP;
  session.step(STEP, water, { paddle: false, sprint: false, popUp: false, steer: WAY * held.stick, ...(held.l2 > 0 ? { crouch: held.l2 } : {}), ...(held.r2 > 0 ? { compress: held.r2 } : {}), ...(held.trim ? { trim: held.trim } : {}), ...(held.snap > 0 ? { snap: held.snap } : {}), ...(held.back > 0 ? { backFoot: true } : {}) } as Any);
  water.setSampleTime(0); r.rows.push([...rowOf(session, water, r.n * STEP, f, held), strip.along(board.centerOfMass.x, r.n * STEP)]); { const p = session.rider.position; r.deep.push(water.surfaceAt(p.x, p.z) - p.y); }
  if (!session.rider.attached) { r.fell = r.n * STEP; r.cause = session.separation ?? '?'; r.test = session.rider.fallTest ?? '?'; }
}
const over = (r: Ride): boolean => r.fell !== undefined || r.n * STEP >= r.plan.ends - 1e-9 || (r.rows.length > 0 && (r.rows[r.rows.length - 1][C.ahead] < -4 || r.rows[r.rows.length - 1][C.foam] < -1.5));
const read = reader(COLUMNS, WAY);
function write(r: Ride, arm: string, w: number): void {
  const look = (r.plan as Any).look as number | undefined, m = read(look === undefined ? r : { ...r, look }), high = m.sTop !== undefined && m.sTop.nose >= 30 && m.sTop.face >= 0.5 && m.sTop.v >= 4 && m.sTop.foam >= 0, rows = keep === 'all' || (keep === 'high' && (high || m.c45 !== undefined)) || (keep === 'good' && ((m.c20 !== undefined && m.top.nose >= 10) || m.s20 !== undefined)); let at = 0;
  if (rows) { const flat = new Float32Array(r.rows.length * W); r.rows.forEach((x, i) => flat.set(x, i * W)); const bytes = new Uint8Array(flat.buffer); for (let left = bytes.length, p = 0; left > 0;) { const k = writeSync(file, bytes, p, left); p += k; left -= k; } at = written; written += r.rows.length; }
  count += 1; const end = r.rows[r.rows.length - 1];
  appendFileSync(`${OUT}.jsonl`, `${JSON.stringify({ kind: 'ride', wave: w, arm, name: r.plan.name, placed: 0, stand: 0, begins: r.hand.begins, ...(r.hand.gaveUp ? { gaveUp: true } : {}), fell: r.fell === undefined ? null : r3(r.fell), cause: r.cause ?? null, test: r.test ?? null, ends: r3(r.n * STEP), foam: r3(end[C.foam]), at, count: rows ? r.rows.length : 0, m })}\n`);
}
if (E.SAY) for (const [k, o] of Object.entries(options)) { const s = new RideSession(o) as Any; console.log(k, Object.keys(o).length, 'switches handed on; read back:', JSON.stringify({ snapMove: s.rider.snapMove ?? null, turnForce: !!s.rider.turnForce, comeUp: s.rider.comeUp ?? o.comeUp ?? null, wallGlide: s.board.wallGlide ?? s.board.glide ?? o.wallGlide ?? null })); }
spec.starts.forEach((s, i) => {
  if (i % parts !== part) return;
  for (const arm of Object.keys(arms)) for (const plan of spec.plans.filter((p) => !p.from && (!p.arms || p.arms.includes(arm)) && (!(p as Any).at || (p as Any).at.includes(i + 1)))) {
    const trunk = put(s, arm, plan), kids = spec.plans.filter((p) => p.from?.of === plan.name && (!p.arms || p.arms.includes(arm)));
    for (;;) {
      step(trunk); if (over(trunk)) break;
      if (kids.length && !trunk.hand.gaveUp && trunk.hand.step >= kids[0].from!.step) {
        const shared = [water, strip, trunk.session.board.shape] as object[], t = (trunk.n - 1) * STEP;
        for (const kid of kids) { const session = forkOf(trunk.session, shared) as Any, r: Ride = { ...trunk, plan: kid, session, hand: new Player(kid, trunk.held, plan.steps[trunk.hand.step], t), rows: trunk.rows.slice(), deep: trunk.deep.slice(), before: settle(session, kid.set) }; strip.foam = s.s; while (!over(r)) step(r); write(r, arm, i + 1); }
        break;
      }
    }
    if (!kids.length || over(trunk)) write(trunk, arm, i + 1);
  }
});
closeSync(file); appendFileSync(`${OUT}.jsonl`, `${JSON.stringify({ kind: 'done', seconds: (Date.now() - began) / 1000, rides: count })}\n`);
console.log(`${count} rides, ${((Date.now() - began) / 1000).toFixed(0)} s, wave ${strip.speed.toFixed(2)} m/s, foot at most ${strip.foot.toFixed(1)} m in front`);
