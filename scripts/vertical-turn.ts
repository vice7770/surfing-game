/**
 * Dev only: the owner's question of 2026-12-23 on the processor. A surfer is put standing in front of a wave with a face as steep as asked (`src/wave/pool/SteepFace.ts`), turns up it, and turns back near the
 * top. `docs/research/stability/vertical-turn/README.md` says what is ridden and what is counted.
 *
 *   ./node_modules/.bin/rolldown scripts/vertical-turn.ts -o dist/scripts/vertical-turn.mjs --format esm --platform node
 *   env ADDRESS=<file> PLAN=<json file> PART=0/3 OUT=<f> node dist/scripts/vertical-turn.mjs
 *
 * The plan: `{ tops, speeds, headings, aheads, heights, stances, buttons, ups, starts, contacts, seconds, rows }`, each a list but the last two; every mix of them is a ride.
 * Headings are degrees from straight in: 0 the nose at the beach, 90 along the wave, 180 up it. The stick's + turns it up. `rows: true` keeps every frame.
 */
import './stability-location';
import { readAddress } from './stability-address';
import { readFileSync, writeFileSync, appendFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { surfZoneConfigFor } from '../src/game/PhysicalMode';
import { physicalSettingsFor } from '../src/game/SurfConditions';
import { createWaterSample } from '../src/physics/SurfWater';
import { SteepFace } from '../src/wave/pool/SteepFace';
import type { FaceDrive } from '../src/dev/faceDrive';
import { FaceRide, RIDER_KEYS, FACE_STEP as STEP, type FaceSpec as Spec } from '../src/dev/faceRide';
import { recordedWave } from './vertical-turn-wave';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const DEG = 180 / Math.PI;
const r = (x: number, d = 2): number | null => (Number.isFinite(x) ? Math.round(x * 10 ** d) / 10 ** d : null);
const search = process.env.SEARCH ?? readAddress(process.env.ADDRESS ?? 'docs/research/stability/address.txt', process.env.EXTRA ?? '');
(globalThis as { location?: { search: string } }).location = { search };
const config = surfZoneConfigFor(physicalSettingsFor('canyon', { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' }), 1, false) as Any;
const options: Record<string, unknown> = {};
for (const key of RIDER_KEYS) if (config[key] !== undefined) options[key] = config[key];

/** `WAVE=<module>,<file>` (`vertical-turn-wave.ts`): a recorded wave in the strip's place. */
const wave = await recordedWave();
const nose = new Vector3(), deckUp = new Vector3(), left = new Vector3(), near = new Vector3(), sample = createWaterSample(), second = createWaterSample();

export function ride(spec: Spec, seconds: number, keep: boolean): Any {
  const run = new FaceRide(spec, options, wave), { face, water, session, drive } = run;
  const rows: Any[] = [];
  const steps = Math.round(seconds / STEP);
  let end = 'time';
  const board = session.board as Any, rd = session.rider as Any;
  // How deep the body's own middle is in the wave, m, square to the surface.
  const under = (p: Any): number => { const q = water.sampleAt(p.x, p.y, p.z, second); return (q.surfaceY - p.y) / Math.max(0.05, q.normalY); };
  for (let n = 1; n <= steps; n += 1) {
    run.step();
    const t = run.time, at = board.centerOfMass;
    const d = wave ? run.ahead : at.z - face.crestAt(t);
    nose.set(0, 0, 1).applyQuaternion(board.orientation);
    deckUp.set(0, 1, 0).applyQuaternion(board.orientation); left.set(1, 0, 0).applyQuaternion(board.orientation);
    const w = water.sampleAt(at.x, at.y, at.z, sample);
    const v = board.velocity;
    const f = rd.contact?.force;
    rows.push({
      t, x: run.side * at.x, y: wave ? run.highOf(at.x, at.y) * face.height : at.y, d, s: run.along, on: w.surfaceY, pitch: Math.asin(Math.max(-1, Math.min(1, nose.y))) * DEG, head: drive.turned, n: [nose.x, nose.y, nose.z], u: [deckUp.x, deckUp.y, deckUp.z],
      vg: Math.hypot(v.x, v.z), v3: Math.hypot(v.x, v.y, v.z), vw: Math.hypot(v.x - w.flowX, v.y - w.flowY, v.z - w.flowZ), slope: Math.acos(Math.max(-1, Math.min(1, w.normalY))) * DEG * (w.normalZ >= 0 ? 1 : -1), N: [w.normalX, w.normalY, w.normalZ], stage: drive.stage, steer: run.steer, under: under(rd.position),
      res: rd.attached ? rd.balanceReserve : 0, bank: rd.bank.angle * DEG, load: f ? Math.hypot(f.x, f.y, f.z) / (rd.mass * 9.81) : 0, clear: (at.y - w.surfaceY) / Math.max(0.05, w.normalY), wet: board.wettedArea, on1: rd.attached ? 1 : 0,
      lim: rd.attached && session.phase === 'standing' ? rd.balanceLimits.limit : '', cop: rd.contact?.centreOfPressure?.x ?? 0, soles: ((rd.contact?.centreOfPressure?.x ?? 0) + (rd.copRelief ?? 0)) * run.side, coz: rd.contact?.centreOfPressure?.z ?? 0, bz: board.toLocal(rd.position, near).z, by: near.y, fold: -(rd.leg?.rest ?? 0), tw: (rd.twistBody?.angle ?? 0) * DEG * run.side, up: (rd.twistBody?.upper ?? 0) * DEG * run.side, act: (rd.twistBody?.active ?? 0) * run.side, yaw: (board.angularVelocity.x * deckUp.x + board.angularVelocity.y * deckUp.y + board.angularVelocity.z * deckUp.z) * DEG * run.side,
      // How steeply the bottom meets the water, deg.
      trim: Math.asin(Math.max(-1, Math.min(1, -((v.x - w.flowX) * deckUp.x + (v.y - w.flowY) * deckUp.y + (v.z - w.flowZ) * deckUp.z) / Math.max(0.1, Math.hypot(v.x - w.flowX, v.y - w.flowY, v.z - w.flowZ))))) * DEG,
      slip: Math.atan2(run.side * ((v.x - w.flowX) * left.x + (v.y - w.flowY) * left.y + (v.z - w.flowZ) * left.z), (v.x - w.flowX) * nose.x + (v.y - w.flowY) * nose.y + (v.z - w.flowZ) * nose.z) * DEG, sh: rd.waterBalance?.share ?? 0, asked: rd.leanAsked * DEG, off: rd.postureError ?? 0,
      // Which way the feet push the body, from the body's own line, deg: across the board (+ to the side the nose turns from on the way back) and along it (+ toward the nose); and how fast the body's line tips, deg/s.
      px: f ? Math.atan2(run.side * (f.x * left.x + f.y * left.y + f.z * left.z), f.x * rd.up.x + f.y * rd.up.y + f.z * rd.up.z) * DEG - Math.atan2(run.side * (rd.up.x * left.x + rd.up.y * left.y + rd.up.z * left.z), 1) * DEG : 0,
      pz: f ? Math.atan2(f.x * nose.x + f.y * nose.y + f.z * nose.z, f.x * rd.up.x + f.y * rd.up.y + f.z * rd.up.z) * DEG - Math.atan2(rd.up.x * nose.x + rd.up.y * nose.y + rd.up.z * nose.z, 1) * DEG : 0, lim2: rd.fallTest ?? '', sw: (rd.swing?.angle ?? 0) * DEG * run.side, ca: (rd.human?.state?.across ?? 0) * run.side, cl: rd.human?.state?.along ?? 0, cb: rd.human?.state?.margin ?? 0, to: rd.human?.state?.toward ?? '', bu: [rd.up.x, rd.up.y, rd.up.z],
      // How far the body and the deck stand from square to the water under the board, deg; and the sideways and along speeds the balance reads (level parts alone).
      body: Math.acos(Math.max(-1, Math.min(1, rd.up.x * w.normalX + rd.up.y * w.normalY + rd.up.z * w.normalZ))) * DEG, deck: Math.acos(Math.max(-1, Math.min(1, deckUp.x * w.normalX + deckUp.y * w.normalY + deckUp.z * w.normalZ))) * DEG,
    });
    if (!rd.attached) { end = `${rd.separation}${rd.fallTest ? `/${rd.fallTest}` : ''}`; break; }
    if (d < -4) { end = 'over the back'; break; }
    if (wave && (face as { over?: boolean }).over) { end = 'the recording ends'; break; }
  }
  return { spec, end, ...counts(rows, face, drive), ...(keep ? { rows: rows.map((o) => ({ ...o, t: r(o.t, 3), x: r(o.x, 3), y: r(o.y, 3), d: r(o.d, 3), on: r(o.on, 3), pitch: r(o.pitch, 1), head: r(o.head, 1), n: o.n.map((q: number) => r(q, 4)), u: o.u.map((q: number) => r(q, 4)), vg: r(o.vg), v3: r(o.v3), vw: r(o.vw), slope: r(o.slope, 1), res: r(o.res), bank: r(o.bank, 1), load: r(o.load), clear: r(o.clear, 3), wet: r(o.wet, 3), cop: r(o.cop, 3), soles: r(o.soles, 3), coz: r(o.coz, 3), bz: r(o.bz, 3), by: r(o.by, 3), fold: r(o.fold, 3), sh: r(o.sh), asked: r(o.asked, 1), off: r(o.off, 3), s: r(o.s), under: r(o.under), body: r(o.body, 0), deck: r(o.deck, 0) })) } : {}) };
}

/** What a ride did. "Nose" is the angle of the nose from level in the world, + up. Everything is read while the surfer still stands. */
function counts(rows: Any[], face: FaceRide['face'], drive: FaceDrive): Any {
  const stood = rows.filter((o) => o.on1), H = face.height;
  if (stood.length === 0) return { nose: 0, near: 0, noseFlat: 0, thrown: false, highest: 0, turn: null, quick: 0, swung: 0, up1: null, up2: null, stage: drive.stage, lastT: 0 };
  // The board stands on the face while it is wet, below the crest, its deck lies within 37 deg of the water under it and its nose within 45 deg of straight up the face; a board thrown over the top or by its nose points at the sky as well, and is counted apart.
  // The board's middle may be 15 cm under the water at most, square to the surface: a slow board pointed at the wave is swallowed by the face with its nose up. The surfer has to be with it too: the legs still bent and the weight over the board, or the board only flies up under them.
  const withIt = (o: Any): boolean => o.clear > -0.15 && Math.abs(o.cop) <= 0.2 && o.fold > 0.02 && o.off < 0.3;
  const dot = (a: number[], b: number[]): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  // Beside the foam only: in it (`s` under 0) the test has no wave to speak of.
  const flat = (o: Any): boolean => (o.s ?? 1) >= 0 && o.wet > 0.02 && o.y < H && o.d > 0 && dot(o.u, o.N) >= 0.8 && withIt(o);
  const stands = (o: Any): boolean => flat(o) && (o.n[1] - dot(o.n, o.N) * o.N[1]) / Math.max(1e-6, Math.sqrt(1 - o.N[1] ** 2)) >= Math.SQRT1_2;
  let hi = 0; stood.forEach((o, i) => { if ((stands(o) ? o.pitch : -90) > (stands(stood[hi]) ? stood[hi].pitch : -90)) hi = i; });
  const top = stood[hi], last = rows[rows.length - 1];
  const angle = (a: number[], b: number[]): number => Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]))) * DEG;
  // The turn back: from its first tick (the stick over). The quickest tenth of a second is the nose's own swing in space.
  const from = stood.findIndex((o) => o.stage >= 3);
  let swung = 0, swungFront = 0, quickFront = 0, quick = 0, down = Number.NaN, swing = Number.NaN, low = 90;
  for (let i = Math.max(0, from); from >= 0 && i < stood.length; i += 1) {
    if (i + 6 < stood.length) { const q = angle(stood[i].n, stood[i + 6].n) / 0.1; quick = Math.max(quick, q); if (stood[i + 6].d > 0) quickFront = Math.max(quickFront, q); }
    low = Math.min(low, stood[i].pitch); swung = Math.max(swung, angle(stood[from].n, stood[i].n)); if (stood[i].d > 0) swungFront = Math.max(swungFront, angle(stood[from].n, stood[i].n));
  }
  for (let i = hi; i < stood.length; i += 1) {
    if (!Number.isFinite(down) && stood[i].pitch <= -60) down = stood[i].t - top.t;
    if (!Number.isFinite(swing) && angle(top.n, stood[i].n) >= 90) swing = stood[i].t - top.t;
  }
  let on: Any; for (const o of stood) if (flat(o) && o.pitch > (on?.pitch ?? 0)) on = o;
  const most = { noseFlat: on ? r(on.pitch, 1) : 0, flatHead: on ? r(on.head, 0) : null, flatHigh: on ? r(on.y / H) : null, flatT: on ? r(on.t) : null, flatS: on && on.s !== undefined ? r(on.s, 1) : null, flatLoad: on ? r(on.load) : null, flatVg: on ? r(on.vg) : null, flatVw: on ? r(on.vw) : null, swallowed: stood.some((o) => o.clear < -0.25), into: stood.some((o) => o.d > 0 && o.y < H && o.under > 0) };
  // From there round: the nose's swing in half a second, the time until it points down the face, and how much of the second after that the board is still ridden on the front of the wave.
  let half = 0, came = Number.NaN, rode = 0;
  if (on) for (const o of stood) {
    if (o.t < on.t) continue;
    if (o.t <= on.t + 0.5001) half = Math.max(half, angle(on.n, o.n));
    if (!Number.isFinite(came) && o.pitch < 0 && o.d > 0) came = o.t - on.t;
    if (Number.isFinite(came) && o.t > on.t + came && o.t <= on.t + came + 1 && flat(o)) rode += STEP;
  }
  const later = on ? stood.filter((o) => o.t >= on.t) : [], steep = later.find((o) => o.pitch <= -60), lit = later.find((o) => o.load < 0.3) ?? stood.find((o) => on && o.t > on.t - 0.3 && o.load < 0.3);
  Object.assign(most, { half: r(half, 0), came: Number.isFinite(came) ? r(came) : null, rode: r(rode), steep: steep ? r(steep.t - on.t) : null, lit: lit ? r(lit.t) : null, slid: later.length ? r(Math.max(...later.filter((o) => o.vw > 1).map((o) => Math.min(180, Math.abs(o.slip)))), 0) : null,
    // The way to the highest nose, every tenth of a second from 0.6 s before it to 0.3 s after: the room left before the fall rule (0: at the edge), how far the point the body falls to lies off the feet's middle across (+ up the wave, seen at the start of the climb) and along, speed through the water, load, the push off the body's line, the nose.
    path: on ? [-0.6, -0.5, -0.4, -0.3, -0.2, -0.1, 0, 0.1, 0.2, 0.3].map((dt) => { const o = stood[Math.round((on.t + dt) * 60) - 1]; return o ? [r(o.cb), r(o.ca), r(o.cl), r(o.vw, 1), r(o.load), r(Math.hypot(o.px, o.pz), 0), r(o.pitch, 0), r(o.fold)] : null; }) : null,
    // How far the board comes down again within 1.5 s, with the board on the face below the crest and the surfer standing on it, m; and how long that lasts.
    drop: on ? r(Math.max(0, ...later.filter((o) => o.t <= on.t + 1.5 && flat(o)).map((o) => on.y - o.y))) : null,
    // How long the board stays on the face after its highest nose, s; and the lowest nose within 1.5 s with the board in front of the crest and ahead of the foam, with its heading then.
    held: on ? r(later.filter(flat).length * STEP) : null,
    ...((): Any => { const low = later.filter((o) => o.t <= on.t + 1.5 && o.d > 0 && (o.s ?? 1) >= 0).sort((a, b) => a.pitch - b.pitch)[0]; return { deep: low ? r(low.pitch, 1) : null, deepHead: low ? r(low.head, 0) : null, deepT: low ? r(low.t - on.t) : null }; })(),
    fronts: on ? r(later.filter((o) => flat(o)).length * STEP) : null, stays: on ? r(stood[stood.length - 1].t - on.t) : null,
    // Beside the foam, in the two seconds after the highest nose, s: how long the surfer rides on, on the front of the wave (`frontFor`), how long the whole board stays on unbroken wall, its middle 0.9 m or more from the foam
    // (`clearFor`), and when the foam's line passes its middle and where the nose is then (`passes`, `nosePass`).
    ...((): Any => {
      let frontFor = 0, clearFor = 0, clean = true, passes: Any = null;
      for (const o of later) { const t = o.t - on.t; if (t <= 0) continue; if (t > 2.0001 || o.d <= -0.1 || dot(o.u, o.N) <= 0.2) break; frontFor = t; if (o.s !== undefined && o.s < 0.9) clean = false; if (clean) clearFor = t; if (!passes && o.s !== undefined && o.s <= 0) passes = [t, o]; }
      return on ? { frontFor: r(frontFor), clearFor: r(clearFor), passes: passes ? r(passes[0]) : null, nosePass: passes ? r(passes[1].pitch, 0) : null } : {};
    })() });
  // The turn at the foot: the lowest place after the stick first goes over and before the wave is steep; and the first moment the water under the board stands at 40 degrees or more after it.
  const first = stood.findIndex((o) => o.stage >= 1);
  let foot: Any, wall: Any;
  if (first >= 0) for (let i = first; i < stood.length; i += 1) { if (!foot || stood[i].y < foot.y) foot = stood[i]; else if (stood[i].y > foot.y + 0.4) break; }
  if (foot) wall = stood.find((o) => o.t > foot.t && o.slope >= 40 && o.d > 0);
  const brief = (o: Any): Any => (o ? { t: r(o.t), head: r(o.head, 0), high: r(o.y / H), s: r(o.s, 1), vg: r(o.vg), vw: r(o.vw), bank: r(o.bank, 0), nose: r(o.pitch, 0), load: r(o.load) } : null);
  const near = Math.max(0, ...stood.map((o) => (flat(o) ? (Math.max(0, o.pitch) / (face instanceof SteepFace ? face.top * DEG : 78)) * Math.min(1, o.y / H / 0.75) : 0)));
  const highest = Math.max(...stood.map((o) => o.y / H)), turnAt = from >= 0 ? stood[from] : undefined;
  return {
    nose: stands(top) ? r(top.pitch, 1) : 0, thrown: stood.some((o) => o.pitch > 45 && !stands(o)), noseAny: r(Math.max(...stood.map((o) => o.pitch)), 0), noseHead: r(top.head, 0), noseHigh: r(top.y / H), noseT: r(top.t), noseVg: r(top.vg), noseVw: r(top.vw), noseSlope: r(top.slope, 0), highest: r(highest), near: r(near, 3), ...most, foot: brief(foot), wall: brief(wall), maxHead: r(Math.max(...stood.map((o) => o.head)), 0),
    turn: turnAt ? { t: r(turnAt.t), head: r(turnAt.head, 0), nose: r(turnAt.pitch, 0), high: r(turnAt.y / H), vg: r(turnAt.vg), vw: r(turnAt.vw), res: r(turnAt.res) } : null, quick: r(quick, 0), swung: r(swung, 0), swungFront: r(swungFront, 0), quickFront: r(quickFront, 0), front1: turnAt ? stood.some((o) => Math.abs(o.t - turnAt.t - 1) < 1e-4 && o.d > 0) : null, front2: turnAt ? stood.some((o) => Math.abs(o.t - turnAt.t - 2) < 1e-4 && o.d > 0) : null, inFront: r(rows.filter((o) => o.on1 && o.d > 0).length * STEP), down60: r(down), swing90: r(swing), low: from >= 0 ? r(low, 0) : null,
    minHead: from >= 0 ? r(Math.min(...stood.slice(from).map((o) => o.head)), 0) : null,
    up1: turnAt ? last.t >= turnAt.t + 1 - 1e-6 : null, up2: turnAt ? last.t >= turnAt.t + 2 - 1e-6 : null, stage: drive.stage, lastT: r(last.t), lastHigh: r(last.y / H), lastHead: r(last.head, 0),
  };
}

/** How near a ride comes to the owner's picture: the nose up the face as far as the face allows, high on it, round again after the stick goes back, and still up. 5 at most. */
function score(o: Any, top: number): number {
  const turn = o.turn;
  return 2 * Math.min(1, o.near) + (o.nose > 0 ? 0.5 * Math.min(1, o.nose / (top || 78)) : 0) + (turn && turn.high >= 0.5 ? o.near * (Math.min(1, (o.swung ?? 0) / 120) + Math.min(2, o.lastT - turn.t)) : 0)
    + (o.near > 0.5 && o.half !== undefined ? o.near * (Math.min(1, o.half / 120) + (o.came !== null ? Math.max(0, 1 - o.came / 1.5) + o.rode : 0)) : 0);
}

/** `search: { sets: [{ shape, top, contact }], first, rounds, each, keep, … ranges as in `random` }`: draws plans, keeps the best and tries small changes of them. One process per set. */
function find(R: Any, seconds: number, part: number, of: number, OUT: string): void {
  R.sets.forEach((set: Any, n: number) => {
    if (n % of !== part) return;
    let state = (R.seed ?? 1) + 7919 * n >>> 0;
    const next = (): number => { state = (Math.imul(state, 1664525) + 1013904223) >>> 0; return state / 4294967296; };
    const pick = (list: Any[]): Any => list[Math.floor(next() * list.length)];
    const names = ['speed', 'heading', 'ahead', ...(R.along ? ['along'] : [])], hands = ['at', 'push', 'turn', 'rest', 'high', 'back'];
    const make = (from?: Any): Any => {
      const value = ([a, b]: [number, number], old?: number): number => Math.round(Math.max(a, Math.min(b, old === undefined ? a + (b - a) * next() : next() < 0.5 ? old : old + (b - a) * 0.15 * (next() + next() - 1))) * 1000) / 1000;
      const one: Any = { start: 0.3, up: 180, high: 0, stance: from && next() < 0.9 ? from.stance : pick(R.stances), button: from && next() < 0.85 ? from.button : pick(R.buttons), two: {} };
      for (const k of names) one[k] = value(R[k], from?.[k]);
      for (const k of hands) one.two[k] = value(R.two[k], from?.two[k]);
      return one;
    };
    // `from: [files]`: the best plans of earlier searches on this shape and side, ridden again under this set's rules, to begin with.
    let best: Any[] = (R.from ?? []).flatMap((f: string) => readFileSync(f, 'utf8').trim().split('\n').slice(1).map((l) => JSON.parse(l))).filter((o: Any) => o.score && o.spec.shape === set.shape && o.spec.side === set.side).sort((a: Any, b: Any) => b.score - a.score).slice(0, R.take ?? 40)
      .map((old: Any) => { const o = ride({ ...old.spec, ...set }, seconds, false); o.round = -1; o.score = r(score(o, set.top), 3); appendFileSync(OUT, `${JSON.stringify(o)}\n`); return o; }).sort((a: Any, b: Any) => b.score - a.score).slice(0, R.keep);
    for (let round = 0; round <= R.rounds; round += 1) for (let i = 0; i < (round ? R.each : R.first); i += 1) {
      const o = ride({ ...make(round ? pick(best).spec : undefined), ...set }, seconds, false);
      o.round = round; o.score = r(score(o, set.top), 3);
      appendFileSync(OUT, `${JSON.stringify(o)}\n`);
      best.push(o); best.sort((a, b) => b.score - a.score); best = best.slice(0, R.keep);
    }
  });
}

/** When the feet go light near the top in this ride without anything done about it, s; or, if the surfer falls before that, just before the fall. */
function lightOf(spec: Spec, seconds: number): number {
  const run = new FaceRide(spec, options, wave), rd = run.session.rider as Any;
  while (run.time < seconds) {
    run.step();
    if (!rd.attached) return run.time - 0.1;
    const f = rd.contact?.force, load = f ? Math.hypot(f.x, f.y, f.z) / (rd.mass * 9.81) : 0;
    if (run.drive.stage >= 2 && load < 0.3 && run.session.board.centerOfMass.y > 0.4 * run.face.height) return run.time;
  }
  return Number.NaN;
}
/** How far a ride of the trial came: past 60 degrees high up, round, down the front, still riding, still up. */
function trialScore(o: Any): number {
  const good = o.noseFlat >= 60 && o.flatHigh >= 0.5, base = Math.min(1, o.near) + (o.noseFlat ? 0.5 * Math.min(1, o.noseFlat / 60) : 0);
  // How fast the board still runs through the water at the highest nose: the tail has to hold there.
  if (!good) return base + 0.3 * Math.min(1, (o.flatVw ?? 0) / 4) * base;
  return base + 1 + 1.5 * Math.min(1, o.flatVw / 4) + Math.min(1, o.half / 107) + (o.came === null ? 0 : Math.max(0, 1.5 - o.came) + 2 * o.rode) + 0.5 * Math.min(2, o.lastT - o.flatT);
}
/**
 * `trial: { cells: [{ most, for, lead }], from: [files of rides], take, rounds, each, keep, seed, wall }`: the shoulders' throw, one search for each cell, all from the same rides and the same draws. `lead` is how long before the light moment
 * the throw begins, s; the light moment is read off the same ride without a throw or a plan for the lip. The search moves the start, the stick (on the way and about the lip), the stance and the fold.
 */
function trial(R: Any, seconds: number, part: number, of: number, OUT: string): void {
  // `fast`: only the rides that still ran fastest there.
  let old = (R.from as string[]).flatMap((f) => readFileSync(f, 'utf8').trim().split('\n').slice(1).map((l) => JSON.parse(l) as Any)).filter((o) => o.noseFlat >= 60 && o.flatHigh >= 0.5);
  if (R.fast) old = old.sort((a, b) => b.flatVw - a.flatVw).slice(0, R.fast);
  // `good`: the best of them as they were, by speed at the top, swing and time still up, half on each side of the wave.
  if (R.good) { const worth = (o: Any): number => 1.5 * Math.min(1, o.flatVw / 4) + Math.min(1, o.half / 107) + 0.5 * (o.lastT - o.flatT) + (o.path ? 0.6 * [4, 5, 6, 7, 8].reduce((s, i) => s + (o.path[i]?.[0] ?? 0), 0) : 0) + (typeof o.came === 'number' ? 1 : 0); old = [1, -1].flatMap((side) => old.filter((o) => o.spec.side === side).sort((a, b) => worth(b) - worth(a)).slice(0, R.good / 2)); }
  const mirror = new Map<string, number>(), light = (spec: Spec): number => { const key = JSON.stringify(spec); let t = mirror.get(key); if (t === undefined) mirror.set(key, (t = lightOf(spec, seconds))); return t; };
  R.cells.forEach((cell: Any, n: number) => {
    if (n % of !== part) return;
    let state = (R.seed ?? 1) >>> 0;
    const next = (): number => { state = (Math.imul(state, 1664525) + 1013904223) >>> 0; return state / 4294967296; }, pick = (list: Any[]): Any => list[Math.floor(next() * list.length)];
    const value = (a: number, b: number, was?: number): number => Math.round(Math.max(a, Math.min(b, was === undefined ? a + (b - a) * next() : next() < 0.5 ? was : was + (b - a) * 0.15 * (next() + next() - 1))) * 1000) / 1000;
    const hands: Record<string, [number, number]> = R.two, lips = (was?: Any): Any => {
      if (next() < (R.plain ?? 0)) return undefined;
      const free = !was || next() < 0.15 ? undefined : was;
      return { sticks: free && next() < 0.8 ? free.sticks : [pick([-1, -0.5, 0, 0, 0.5, 1]), pick([-1, -1, -0.5, 0, 0.5, 1]), pick([-1, 0, 0, 1])], at: [value(-0.6, 0.1, free?.at[0]), value(0.05, 0.6, free?.at[1]), value(0.1, 0.8, free?.at[2])], fold: free && next() < 0.85 ? free.fold : next() < 0.5, folds: value(-0.4, 0.2, free?.folds), opens: value(0.1, 0.8, free?.opens) };
    };
    const go = (gene: Any, round: number): Any => {
      const { lip, hurl: _hurl, ...plain } = gene as Any, t = light(plain as Spec);
      const spec: Any = { ...plain, ...(Number.isFinite(t) && lip ? { lip: { light: Math.round(t * 1e4) / 1e4, stick: [[lip.at[0], lip.sticks[0]], [lip.at[0] + lip.at[1], lip.sticks[1]], [lip.at[0] + lip.at[1] + lip.at[2], lip.sticks[2]]], ...(lip.fold ? { fold: lip.folds, open: lip.folds + lip.opens } : {}) } } : {}),
        trials: { ...plain.trials, ...(gene.hurl && Number.isFinite(t) ? { throw: { from: Math.round((t + gene.hurl.at) * 1e4) / 1e4, for: gene.hurl.for, most: gene.hurl.most } } : cell.most > 0 && Number.isFinite(t) ? { throw: { from: Math.round((t - cell.lead) * 1e4) / 1e4, for: cell.for, most: cell.most } } : {}) } };
      const o = ride(spec, seconds, false);
      o.gene = gene; o.cell = cell; o.round = round; // `line`: standing in line with the push counts as well: the room left on the feet from 0.2 s before the highest nose to 0.2 s after it.
      const room = R.line && o.noseFlat >= 45 && o.path ? [4, 5, 6, 7, 8].reduce((s, i) => s + (o.path[i]?.[0] ?? 0), 0) / 5 : 0;
      o.score = r(trialScore(o) + 3 * room + (R.down && o.half >= 40 ? 3 * Math.min(1, (o.drop ?? 0) / 1.2) + (o.came !== null ? 1 : 0) : 0) + (R.low && o.noseFlat >= 60 ? 3 * Math.min(1, (o.held ?? 0) / 0.8) + 2 * Math.min(1, Math.max(0, 60 - (o.deep ?? 60)) / 120) + 1.5 * Math.min(1, Math.max(0, 0.9 - o.flatHigh) / 0.3) : 0), 3); appendFileSync(OUT, `${JSON.stringify(o)}\n`); return o;
    };
    const seen = new Set<string>(), seeds: Any[] = [];
    // The same rides for every cell: spread over the files, no two from the same start.
    for (let i = 0; seeds.length < R.take && i < 4 * old.length; i += 1) { const o = pick(old), key = `${o.spec.speed}${o.spec.heading}${o.spec.ahead}`; if (!seen.has(key) || i > 2 * old.length) { seen.add(key); seeds.push(o); } }
    let best: Any[] = [];
    const keep = (o: Any): void => { best.push(o); best.sort((a, b) => b.score - a.score); best = best.slice(0, R.keep); };
    for (const o of seeds) {
      const { lip: _, trials, ...plain } = o.spec, lip = R.keepLip && o.gene?.lip ? o.gene.lip : lips(), hurl = R.hurls ? { hurl: o.gene?.hurl ?? (o.cell?.most > 0 ? { at: -o.cell.lead, for: o.cell.for, most: o.cell.most } : { at: value(R.hurls.at[0], R.hurls.at[1]), for: value(R.hurls.for[0], R.hurls.for[1]), most: value(R.hurls.most[0], R.hurls.most[1]) }) } : {}; void _;
      for (const climb of R.climbs as string[]) keep(go({ ...plain, climb, ...hurl, trials: { ...trials, throw: undefined, ...(R.wall ? { wall: R.wall } : {}) }, lip }, 0));
    }
    for (let round = 1; round <= R.rounds; round += 1) for (let i = 0; i < R.each; i += 1) {
      const was = pick(best).gene, one: Any = { ...was, two: { ...was.two } };
      if (next() < 0.6) { for (const [k, [a, b]] of Object.entries(hands)) one.two[k] = value(a, b, was.two[k]); for (const k of ['speed', 'heading', 'ahead', 'along']) one[k] = value(R[k][0], R[k][1], was[k]); }
      if (next() < 0.15) one.climb = pick(R.climbs);
      if (next() < 0.12) one.button = pick(['none', 'foot']);
      one.lip = lips(was.lip);
      // `hurls`: when, how long and how hard the shoulders are thrown is looked for too, by the same clock.
      if (R.hurls) one.hurl = { at: value(R.hurls.at[0], R.hurls.at[1], was.hurl?.at), for: value(R.hurls.for[0], R.hurls.for[1], was.hurl?.for), most: value(R.hurls.most[0], R.hurls.most[1], was.hurl?.most) };
      // `sees`: how far ahead the surfer looks at the wall, and how much of it they stand by, are looked for too.
      if (R.sees && next() < 0.5) one.trials = { ...was.trials, wall: { ...was.trials.wall, ahead: value(R.sees.ahead[0], R.sees.ahead[1], was.trials.wall.ahead), share: value(R.sees.share[0], R.sees.share[1], was.trials.wall.share ?? 1) } };
      keep(go(one, round));
    }
  });
}

if (process.env.PLAN) {
  const plan = JSON.parse(readFileSync(process.env.PLAN, 'utf8')) as Any;
  const [part, of] = (process.env.PART ?? '0/1').split('/').map(Number);
  const OUT = process.env.OUT!;
  writeFileSync(OUT, `${JSON.stringify({ search, options, plan })}\n`);
  let k = 0;
  const wall = Date.now();
  // `one: <a ride's spec>`: that ride with every frame. `again: [files]`: the same rides once more, counted by today's rules.
  if (plan.one) appendFileSync(OUT, `${JSON.stringify(ride(plan.one, plan.seconds ?? 6, true))}\n`);
  else if (plan.again) { for (const file of plan.again as string[]) for (const line of readFileSync(file, 'utf8').split('\n').slice(1).filter((_, i) => i % (plan.every ?? 1) === 0)) if (line && k++ % of === part) { const old = JSON.parse(line) as Any; appendFileSync(OUT, `${JSON.stringify({ round: old.round, ...ride({ ...old.spec, ...(plan.trials ? { trials: plan.trials } : {}) }, plan.seconds ?? 6, false) })}\n`); } }
  else
  if (plan.trial) trial(plan.trial, plan.seconds ?? 6, part, of, OUT);
  else if (plan.search) find(plan.search, plan.seconds ?? 7, part, of, OUT);
  else if (plan.random) {
    // `random: { count, seed, tops, contacts, stances, buttons, speed: [from, to], … }`: plans drawn evenly from ranges, the same ones for every steepness and contact.
    const R = plan.random;
    let state = (R.seed ?? 1) >>> 0;
    const next = (): number => { state = (Math.imul(state, 1664525) + 1013904223) >>> 0; return state / 4294967296; };
    const draw = ([a, b]: [number, number]): number => Math.round((a + (b - a) * next()) * 1000) / 1000, pick = (list: Any[]): Any => list[Math.floor(next() * list.length)];
    for (let i = 0; i < R.count; i += 1) {
      const one = { speed: draw(R.speed), heading: draw(R.heading), ahead: draw(R.ahead), start: draw(R.start), up: draw(R.up), push: draw(R.push), high: draw(R.high), stance: pick(R.stances), button: pick(R.buttons), ...(R.two ? { two: { at: draw(R.two.at), push: R.two.push ? draw(R.two.push) : 1, turn: draw(R.two.turn), rest: draw(R.two.rest), high: draw(R.two.high), back: draw(R.two.back) } } : {}) };
      for (const contact of R.contacts) for (const shape of R.shapes ?? ['bend']) for (const top of R.tops) if (k++ % of === part) appendFileSync(OUT, `${JSON.stringify({ i, ...ride({ ...one, shape, top, contact }, plan.seconds ?? 6, plan.rows === true) })}\n`);
    }
  } else
  for (const contact of plan.contacts ?? ['game']) for (const shape of plan.shapes ?? ['bend']) for (const top of plan.tops) for (const speed of plan.speeds) for (const heading of plan.headings) for (const ahead of plan.aheads) for (const start of plan.starts ?? [0.3]) for (const up of plan.ups ?? [180]) for (const push of plan.pushes ?? [1]) for (const two of plan.twos ?? [undefined])
    for (const stance of plan.stances) for (const high of plan.heights) for (const button of plan.buttons) {
      if (k++ % of !== part) continue;
      appendFileSync(OUT, `${JSON.stringify(ride({ ...(two ? { two } : {}), shape, top, speed, heading, ahead, start, up, push, stance, high, button, contact }, plan.seconds ?? 5, plan.rows === true))}\n`);
    }
  console.log(`part ${part}: ${k} rides in all, ${((Date.now() - wall) / 1000).toFixed(0)} s`);
}
