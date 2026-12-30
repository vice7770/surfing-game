/**
 * The hands of the turn at the top on the test wave of 23 December (`strip/SteepStrip.ts`, `claude/vertical-turn` 38ff3ddfc: cut after clip 51, 80 degrees steep at the foam and gentler further along, running along the crest):
 * the surfer of any address is set down on it and rides `hand.ts`'s plans. The wave takes no push from the board and has no lip and no foam: a surfer at less than 0 m from the foam's line counts as in the white.
 * Env: ADDRESS, KEYS, ARMS as `ride.ts`; SPEC (json: { starts: [{ s, h | foot, round, speed }], plans }): `s` m from the foam, `h` the share of the height to start at or `foot` m in front of where the face begins there,
 * `round` the nose from along the wave (- toward the beach), `speed` along it through the water); OUT; STRIP (json: `StripOptions`: points, height, peel, shape); ROWS (`all`, `good`: rides that come to 20 below, `high`: those and the climbs with the nose 30 up as seen, in the upper half, at 4 m/s or more, `none`); PART (`0/2`: every second start).
 * Writes `ride.ts`'s files (`wave`: the start's number), and in every line `m`, what is read of the ride here.
 */
import { appendFileSync, closeSync, openSync, readFileSync, writeFileSync, writeSync } from 'node:fs';
import { forkOf } from '../../../../../scripts/rider-copy';
import { withExtra } from '../../../../../scripts/stability-address';
import { DEG, noseNext, noseRound, wrap, type Row } from '../../../../../scripts/timing-moments';
import { RideSession } from '../../../../../src/physics/RideSession';
import { Player, type Eyes, type Plan } from './hand';
import { STEP, optionsOf, type Any } from './sea';
import { COLUMNS as BASE, rowOf } from './rows';
import { settle } from './settings';
import { SteepStrip, SteepStripWater } from './strip/SteepStrip';

const E = process.env, OUT = E.OUT!, WAY = -1, COLUMNS = [...BASE, 'foam'], W = COLUMNS.length, spec = JSON.parse(readFileSync(E.SPEC!, 'utf8')) as { starts: Any[]; plans: Plan[] }, address = readFileSync(E.ADDRESS!, 'utf8').trim(), began = Date.now();
const arms = JSON.parse(E.ARMS ?? '{"today":""}') as Record<string, string>, options = Object.fromEntries(Object.entries(arms).map(([k, extra]) => [k, optionsOf(withExtra(address, extra), 'big', 2, E.KEYS)])) as Record<string, Any>;
const strip = new SteepStrip({ shape: 'bend', ...JSON.parse(E.STRIP ?? '{}') }), water = new SteepStripWater(strip), [part, parts] = (E.PART ?? '0/1').split('/').map(Number), keep = E.ROWS ?? 'good';
strip.side = -1;
const c = (k: string): number => { const i = COLUMNS.indexOf(k); if (i < 0) throw new Error(k); return i; };
const C = Object.fromEntries(['t', 'qx', 'qy', 'qz', 'qw', 'stick', 'snap', 'face', 'ahead', 'load', 'through', 'slopeX', 'slopeZ', 'foam', 'reserve'].map((k) => [k, c(k)]));
writeFileSync(`${OUT}.jsonl`, `${JSON.stringify({ kind: 'sea', spot: 'strip', address, arms, strip: { height: strip.height, speed: strip.speed, peel: strip.peel, points: JSON.parse(E.STRIP ?? '{}').points ?? 'clip 51' }, columns: COLUMNS, way: WAY, starts: spec.starts })}\n`);
const file = openSync(`${OUT}.f32`, 'w'); let written = 0, count = 0;
interface Ride { plan: Plan; session: Any; hand: Player; seen: number | null; round: number; rows: number[][]; n: number; fell?: number; cause?: string; test?: string; held?: Any; before?: Any }

/** Where the start lies in front of the crest, m. */
function placeOf(s: Any): number {
  const at = (d: number): number => strip.above(d, s.s) / strip.height; let d = 0;
  if (s.foot !== undefined) { d = strip.foot; while (d > 0 && at(d) < 0.02) d -= 0.02; return d + s.foot; }
  while (d < strip.foot && at(d) > s.h) d += 0.01; return d;
}
function put(s: Any, arm: string, plan: Plan): Ride {
  const session = new RideSession(options[arm]) as Any, a = s.round / DEG; strip.time = 0; strip.foam = s.s; water.setSampleTime(0);
  session.place({ x: 0, z: placeOf(s), heading: Math.atan2(WAY * Math.cos(a), -Math.sin(a)), speed: s.speed, phase: 'standing', followSurface: true }, water);
  return { plan, session, hand: new Player(plan), seen: null, round: Number.NaN, rows: [], n: 0, before: settle(session, plan.set) };
}
function step(r: Ride): void {
  const { session } = r, { board } = session, t = r.n * STEP, at = board.centerOfMass; strip.time = t; water.setSampleTime(0);
  const f = { valid: true, aheadOfCrest: at.z - strip.crestAt(t), faceFraction: strip.above(at.z - strip.crestAt(t), strip.along(at.x, t)) / strip.height, faceHeight: strip.height, crestSpeed: strip.speed };
  const q = board.orientation, lie = [q.x, q.y, q.z, q.w] as const, above = noseRound([{ lie }] as unknown as Row[], WAY)[0], k = session.rider.contact.force; r.seen = noseNext(r.seen, lie, WAY); r.round = Number.isFinite(r.round) ? r.round + wrap(above - r.round) : above;
  const eyes: Eyes = { seen: r.seen ?? 0, round: r.round, face: f.faceFraction, ahead: Math.abs(f.aheadOfCrest), load: Math.hypot(k.x, k.y, k.z) / (session.rider.mass * 9.81) }, held = r.held = r.hand.hold(t, eyes);
  r.before?.(session, t, held); r.n += 1; strip.time = r.n * STEP;
  session.step(STEP, water, { paddle: false, sprint: false, popUp: false, steer: WAY * held.stick, ...(held.l2 > 0 ? { crouch: held.l2 } : {}), ...(held.r2 > 0 ? { compress: held.r2 } : {}), ...(held.trim ? { trim: held.trim } : {}), ...(held.snap > 0 ? { snap: held.snap } : {}), ...(held.back > 0 ? { backFoot: true } : {}) } as Any);
  water.setSampleTime(0); r.rows.push([...rowOf(session, water, r.n * STEP, f, held), strip.along(board.centerOfMass.x, r.n * STEP)]);
  if (!session.rider.attached) { r.fell = r.n * STEP; r.cause = session.separation ?? '?'; r.test = session.rider.fallTest ?? '?'; }
}
const over = (r: Ride): boolean => r.fell !== undefined || r.n * STEP >= r.plan.ends - 1e-9 || (r.rows.length > 0 && (r.rows[r.rows.length - 1][C.ahead] < -4 || r.rows[r.rows.length - 1][C.foam] < -1.5));
const r3 = (x: number | null | undefined): number | null => (x === undefined || x === null || !Number.isFinite(x) ? null : Math.round(x * 1000) / 1000);
/** What the ride is asked: the speed at the foot, and the turn at the top as the count on the Canyon reads it (`kicks.py`), from above and as the beach sees it. */
function read(r: Ride): Any {
  const R = r.rows, n = r.fell === undefined ? R.length : R.length - 1, slope = R.map((x) => Math.atan(Math.hypot(x[C.slopeX], x[C.slopeZ])) * DEG), round: number[] = [], seen: number[] = []; let last = Number.NaN;
  for (const x of R) {
    const [a, b, e, w] = [x[C.qx], x[C.qy], x[C.qz], x[C.qw]], nx = 2 * (a * e + w * b), ny = 2 * (b * e - w * a), nz = 1 - 2 * (a * a + b * b), up = Math.atan2(-nz, WAY * nx) * DEG;
    last = Number.isFinite(last) ? last + wrap(up - last) : up; round.push(last); seen.push(Math.hypot(nx, ny) < 0.35 ? Number.NaN : Math.atan2(ny, WAY * nx) * DEG);
  }
  const out: Any = {}; let low = false;
  for (let i = 0; i < n; i += 1) { if (slope[i] < 8) low = true; if (low && slope[i] >= 10) { out.foot = r3(i * STEP); out.v = [-18, 0, 18, 30].map((k) => (i + k >= 0 && i + k < n ? r3(R[i + k][C.through]) : null)); out.slopes = [18, 30].map((k) => (i + k < n ? r3(slope[i + k]) : null)); out.footFoam = r3(R[i][C.foam]); break; } }
  const o = R.findIndex((x) => x[C.stick] < -0.05), b = R.findIndex((x) => x[C.snap] > 0.5); if (b >= 0) out.button = { t: r3((b + 1) * STEP), slope: r3(slope[b]), face: r3(R[b][C.face]), v: r3(R[b][C.through]) };
  if (o < 0 || o >= n) return out;
  let h = o; for (let i = o; i < Math.min(n, o + 90); i += 1) if (round[i] > round[h]) h = i;
  const at = (i: number): Any => ({ face: r3(R[i][C.face]), slope: r3(slope[i]), v: r3(R[i][C.through]), foam: r3(R[i][C.foam]), load: r3(R[i][C.load]), reserve: r3(R[i][C.reserve]) }), base = 360 * Math.round(round[o] / 360);
  out.throw = { t: r3((o + 1) * STEP), ...at(o) }; out.top = { t: r3((h + 1) * STEP), nose: r3(round[h] - base), ...at(h) };
  for (const a of [20, 45]) for (let i = h; i < n; i += 1) if (round[i] - base <= -a && R[i][C.load] > 0.2) { out[`c${a}`] = r3((i - h) * STEP); if (a === 45) out.at45 = at(i); break; }
  let k = -1; for (let i = o; i < Math.min(n, o + 90); i += 1) if (Number.isFinite(seen[i]) && (k < 0 || seen[i] > seen[k])) k = i;
  if (k >= 0) { out.sTop = { nose: r3(seen[k]), ...at(k) }; for (let i = k; i < n && Number.isFinite(seen[i]); i += 1) for (const a of [0, 20, 45]) if (seen[i] <= -a) out[`s${a}`] ??= r3((i - k) * STEP); }
  out.after = r3((n - o) * STEP); return out;
}
function write(r: Ride, arm: string, w: number): void {
  const m = read(r), high = m.sTop !== undefined && m.sTop.nose >= 30 && m.sTop.face >= 0.5 && m.sTop.v >= 4 && m.sTop.foam >= 0, rows = keep === 'all' || (keep === 'high' && (high || m.c45 !== undefined)) || (keep === 'good' && ((m.c20 !== undefined && m.top.nose >= 10) || m.s20 !== undefined)); let at = 0;
  if (rows) { const flat = new Float32Array(r.rows.length * W); r.rows.forEach((x, i) => flat.set(x, i * W)); const bytes = new Uint8Array(flat.buffer); for (let left = bytes.length, p = 0; left > 0;) { const k = writeSync(file, bytes, p, left); p += k; left -= k; } at = written; written += r.rows.length; }
  count += 1; const end = r.rows[r.rows.length - 1];
  appendFileSync(`${OUT}.jsonl`, `${JSON.stringify({ kind: 'ride', wave: w, arm, name: r.plan.name, placed: 0, stand: 0, begins: r.hand.begins, ...(r.hand.gaveUp ? { gaveUp: true } : {}), fell: r.fell === undefined ? null : r3(r.fell), cause: r.cause ?? null, test: r.test ?? null, ends: r3(r.n * STEP), foam: r3(end[C.foam]), at, count: rows ? r.rows.length : 0, m })}\n`);
}
if (E.SAY) for (const [k, o] of Object.entries(options)) { const s = new RideSession(o) as Any; console.log(k, Object.keys(o).length, 'switches handed on; read back:', JSON.stringify({ snapMove: s.rider.snapMove ?? null, turnForce: !!s.rider.turnForce, comeUp: s.rider.comeUp ?? o.comeUp ?? null, wallGlide: s.board.wallGlide ?? s.board.glide ?? o.wallGlide ?? null })); }
spec.starts.forEach((s, i) => {
  if (i % parts !== part) return;
  for (const arm of Object.keys(arms)) for (const plan of spec.plans.filter((p) => !p.from && (!p.arms || p.arms.includes(arm)))) {
    const trunk = put(s, arm, plan), kids = spec.plans.filter((p) => p.from?.of === plan.name && (!p.arms || p.arms.includes(arm)));
    for (;;) {
      step(trunk); if (over(trunk)) break;
      if (kids.length && !trunk.hand.gaveUp && trunk.hand.step >= kids[0].from!.step) {
        const shared = [water, strip, trunk.session.board.shape] as object[], t = (trunk.n - 1) * STEP;
        for (const kid of kids) { const session = forkOf(trunk.session, shared) as Any, r: Ride = { ...trunk, plan: kid, session, hand: new Player(kid, trunk.held, plan.steps[trunk.hand.step], t), rows: trunk.rows.slice(), before: settle(session, kid.set) }; strip.foam = s.s; while (!over(r)) step(r); write(r, arm, i + 1); }
        break;
      }
    }
    if (!kids.length || over(trunk)) write(trunk, arm, i + 1);
  }
});
closeSync(file); appendFileSync(`${OUT}.jsonl`, `${JSON.stringify({ kind: 'done', seconds: (Date.now() - began) / 1000, rides: count })}\n`);
console.log(`${count} rides, ${((Date.now() - began) / 1000).toFixed(0)} s, wave ${strip.speed.toFixed(2)} m/s, foot at most ${strip.foot.toFixed(1)} m in front`);
