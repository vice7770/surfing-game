/**
 * Dev only: the board alone on the steep strip, with a surfer who can't fall (`src/dev/stiffRide.ts`). A search as in `scripts/vertical-turn.ts`: draws plans, keeps the best, tries small changes.
 *   env ADDRESS=<file> PLAN=<json file> PART=0/3 OUT=<f> node dist/scripts/vertical-turn-stiff.mjs
 * With `WAVE=<module>,<file>` (`vertical-turn-wave.ts`) on a recorded wave; `moment` is then where in the recording a ride begins, s.
 */
import './stability-location';
import { readAddress } from './stability-address';
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { surfZoneConfigFor } from '../src/game/PhysicalMode';
import { physicalSettingsFor } from '../src/game/SurfConditions';
import { createWaterSample } from '../src/physics/SurfWater';
import { RIDER_KEYS } from '../src/dev/faceRide';
import { StiffRide, type StiffSpec } from '../src/dev/stiffRide';
import { recordedWave } from './vertical-turn-wave';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const DEG = 180 / Math.PI, STEP = 1 / 60, r = (x: number, d = 2): number => Math.round(x * 10 ** d) / 10 ** d;
const search = readAddress(process.env.ADDRESS!, process.env.EXTRA ?? '');
(globalThis as { location?: { search: string } }).location = { search };
const config = surfZoneConfigFor(physicalSettingsFor('canyon', { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' }), 1, false) as Any;
const options: Record<string, unknown> = {};
for (const key of RIDER_KEYS) if (config[key] !== undefined) options[key] = config[key];
const nose = new Vector3(), up = new Vector3(), middle = new Vector3(), w = createWaterSample();
const wave = await recordedWave();

export function ride(spec: StiffSpec, seconds: number, keep: boolean): Any {
  const run = new StiffRide(spec, options, wave), { board, face, water } = run, rows: Any[] = [];
  let end = 'time';
  for (let n = 0; n < seconds * 60; n += 1) {
    run.step();
    const c = board.position, v = board.velocityAt(c, middle).clone();
    water.sampleAt(c.x, c.y, c.z, w);
    nose.set(0, 0, 1).applyQuaternion(board.orientation); up.set(0, 1, 0).applyQuaternion(board.orientation);
    const N = Math.max(0.05, w.normalY), deep = (w.surfaceY - c.y) / N;
    const row = { t: run.time, d: run.ahead, s: run.along, y: c.y, high: run.high, pitch: Math.asin(Math.max(-1, Math.min(1, nose.y))) * DEG, head: run.turned, n: [nose.x, nose.y, nose.z], slope: Math.acos(Math.min(1, w.normalY)) * DEG, vg: Math.hypot(v.x, v.z), vy: v.y,
      vw: Math.hypot(v.x - w.flowX, v.y - w.flowY, v.z - w.flowZ), roll: run.roll, asked: run.asked, square: up.x * w.normalX + up.y * w.normalY + up.z * w.normalZ, deep, wet: board.wettedArea, load: run.load, lean: run.lean, room: run.room, across: run.across, place: run.place, stage: run.stage, under: 0, tall: face.highAt?.(c.x) ?? face.height };
    middle.copy(run.body); water.sampleAt(middle.x, middle.y, middle.z, w); row.under = (w.surfaceY - middle.y) / Math.max(0.05, w.normalY);
    rows.push(row);
    if (row.d < -3) { end = 'over the back'; break; }
    if (row.deep > 0.8) { end = 'swallowed'; break; }
    if (row.square < 0.17) { end = 'turned over'; break; }
    if (row.high > 1 + 1.5 / face.height) { end = 'thrown'; break; }
    if (row.s < -1.5) { end = 'in the foam'; break; }
    if (face.over) { end = 'the recording ends'; break; }
  }
  const angle = (a: number[], b: number[]): number => Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]))) * DEG;
  const good = (o: Any): boolean => o.d > -0.1 && o.deep < 0.15 && o.deep > -0.35 && o.square >= 0.5 && o.under < 0, brief = (o: Any): Any => (o ? { t: r(o.t), s: r(o.s, 1), high: r(o.high), nose: r(o.pitch, 0), head: r(o.head, 0), vg: r(o.vg, 1), vy: r(o.vy, 1), vw: r(o.vw, 1), slope: r(o.slope, 0), load: r(o.load), across: r(o.across), place: r(o.place), ...(wave ? { tall: r(o.tall) } : {}) } : null);
  let best: Any, near = 0;
  for (const o of rows) if (good(o)) { const p = Math.min(1, Math.max(0, o.pitch) / 78) * Math.min(1, o.high / 0.75); if (p > near) { near = p; best = o; } }
  const at = rows.indexOf(best), from = rows.findIndex((o) => o.stage >= 3);
  let quick = 0, half = 0, down = Number.NaN, after = 0;
  if (at >= 0) for (let i = at; i < rows.length; i += 1) {
    if (i + 6 < rows.length) quick = Math.max(quick, angle(rows[i].n, rows[i + 6].n) / 0.1);
    if (rows[i].t - best.t <= 0.5001) half = Math.max(half, angle(best.n, rows[i].n));
    // The nose at the beach and down the face again.
    if (!Number.isFinite(down) && rows[i].pitch < 0 && Math.abs(rows[i].head) <= 60) down = rows[i].t - best.t;
  }
  if (Number.isFinite(down)) for (const o of rows) if (o.t > best.t + down && o.t <= best.t + down + 1 && good(o)) after += STEP;
  const foot = rows.slice(0, at >= 0 ? at : rows.length).reduce((a: Any, o) => (o.t > spec.two.at && (!a || o.high < a.high) ? o : a), undefined);
  // How far off the board's middle line the push would have to work, m, from the climb's start to the nose down again: the share of that time past the feet's edge, and the most, both while the deck carries a third of a body weight.
  const span = foot && at >= 0 ? rows.filter((o) => o.t >= foot.t && o.t <= best.t + (Number.isFinite(down) ? down : 0.5) && o.load > 0.33) : [];
  const past = span.length ? span.filter((o) => Math.abs(o.across) > 0.135).length / span.length : 0, most = span.reduce((m, o) => Math.max(m, Math.abs(o.across)), 0);
  // The least the deck pushes back from the highest nose to a second after the nose is down, body weights: under nothing, the hand holds the board to the feet, which feet can't.
  const low = at >= 0 ? rows.filter((o) => o.t >= best.t && o.t <= best.t + (Number.isFinite(down) ? down + 1 : 0.5)).reduce((m, o) => Math.min(m, o.load), 9) : 0;
  const score = 2 * near + (low < -0.1 ? 0.5 : 1) * (near > 0.5 ? near * (Math.min(1, half / 120) + (Number.isFinite(down) ? Math.max(0, 1 - down / 1.5) + after : 0)) : 0);
  return { spec, ...(wave ? { height: r(face.height), way: run.side } : {}), end, lastT: r(rows[rows.length - 1].t), near: r(near, 3), score: r(score, 3), foot: brief(foot), best: brief(best), back: from >= 0 ? brief(rows[from]) : null, quick: r(quick, 0), half: r(half, 0), down: Number.isFinite(down) ? r(down) : null, after: r(after), past: r(past), most: r(most), low: r(low),
    ...(keep ? { rows } : {}) };
}

if (process.env.PLAN) {
  const plan = JSON.parse(readFileSync(process.env.PLAN, 'utf8')) as Any, [part, of] = (process.env.PART ?? '0/1').split('/').map(Number), OUT = process.env.OUT!, R = plan.search;
  writeFileSync(OUT, `${JSON.stringify({ plan })}\n`);
  if (plan.one) appendFileSync(OUT, `${JSON.stringify(ride(plan.one, plan.seconds, true))}\n`);
  else R.sets.forEach((set: Any, n: number) => {
    if (n % of !== part) return;
    let state = (R.seed + 7919 * n) >>> 0;
    const next = (): number => { state = (Math.imul(state, 1664525) + 1013904223) >>> 0; return state / 4294967296; };
    const value = ([a, b]: [number, number], old?: number): number => r(Math.max(a, Math.min(b, old === undefined ? a + (b - a) * next() : next() < 0.5 ? old : old + (b - a) * 0.15 * (next() + next() - 1))), 3);
    // `from: [files]`: the best plans of earlier searches on the same shape and side, ridden again under this set's rules.
    let best: Any[] = (R.from ?? []).flatMap((f: string) => readFileSync(f, 'utf8').trim().split('\n').slice(1).map((l) => JSON.parse(l))).filter((o: Any) => o.spec.shape === set.shape && o.spec.side === set.side).sort((a: Any, b: Any) => b.score - a.score).slice(0, R.take ?? 40)
      .map((o: Any) => ({ round: -1, ...ride({ ...o.spec, ...set }, plan.seconds, false) }));
    for (const o of best) appendFileSync(OUT, `${JSON.stringify(o)}\n`);
    best.sort((a, b) => b.score - a.score); best = best.slice(0, R.keep);
    const wall = Date.now();
    for (let round = 0; round <= R.rounds; round += 1) for (let i = 0; i < (round ? R.each : R.first); i += 1) {
      const from = round ? best[Math.floor(next() * best.length)].spec : undefined, two: Any = {}, one: Any = { ...set };
      for (const k of ['speed', 'heading', 'ahead', 'along', ...(R.moment ? ['moment'] : [])]) one[k] = value(R[k], from?.[k]);
      for (const k of Object.keys(R.two)) two[k] = value(R.two[k], from?.two[k]);
      const o = { round, ...ride({ ...one, two }, plan.seconds, false) };
      appendFileSync(OUT, `${JSON.stringify(o)}\n`);
      best.push(o); best.sort((a, b) => b.score - a.score); best = best.slice(0, R.keep);
    }
    console.log(JSON.stringify(set), best[0].score, ((Date.now() - wall) / 1000).toFixed(0), 's');
  });
}
