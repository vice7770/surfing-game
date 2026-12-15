/**
 * Rides on the film's sea (Practice, seed 1, 64 components, the processor's water), many surfers at once on one sea, none of them
 * pushing the water: which ride is worth filming, and how long a surfer stands on the steep pocket. `SEARCH` is the page's address,
 * `OUT` the rows. `PLACE=<t>@<crest z>,...` puts standing surfers `D` m ahead of the foam, at `F` of the face, `A` degrees along the
 * wave, `SPEED` m/s through the water, one for each of `PDRIVES`; `ORGANIC=<m>,...` lays surfers that far along the line-up before
 * every wave, who paddle in and stand by the game's cue, one for each of `ODRIVES`. README.md has the runs.
 */
import '../../../../scripts/stability-location';
import { appendFileSync, writeFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { surfZoneConfigFor } from '../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../src/game/SurfConditions';
import { PhysicalSurfWater } from '../../../../src/physics/PhysicalSurfWater';
import { RideSession } from '../../../../src/physics/RideSession';
import { createWaterSample } from '../../../../src/physics/SurfWater';
import { inTakeOffWindow, playerCue, speedThroughWater } from '../../../../src/physics/takeOffCue';
import { WaveFrameGauge } from '../../../../src/physics/waveFrame';
import { SurfZoneSimulation, rideLineupAlong, rideLineupOffset, type SurfZoneConfig } from '../../../../src/wave/SurfZoneSimulation';
type Any = any;
const E = process.env, STEP = 1 / 60, DEG = 180 / Math.PI, OUT = E.OUT!;
(globalThis as { location?: { search: string } }).location = { search: E.SEARCH! };
const settings = physicalSettingsFor('canyon', { swell: 'practice', tide: 'mid', wind: 'calm', time: 'midday' } as Any, { stage: 2, compute: 'auto' } as Any);
const config = { ...surfZoneConfigFor(settings as Any, 1, true), compute: 'cpu' } as SurfZoneConfig & Record<string, unknown>;
const KEYS = ['stroke','swim','extension','rider','feltFrame','stanceReach','deepen','riderBody','plantFloor','deckHollow','flows','legTwist','reverseDip','frontPump','climbUnder','bothHeld','fastRail','hull','snap'];
const opts: Record<string, unknown> = {}; for (const k of KEYS) if ((config as Any)[k] !== undefined) opts[k] = (config as Any)[k];
const sim = new SurfZoneSimulation(config), solver = sim.solver as Any, spilling = (sim as Any).spilling;
const water = PhysicalSurfWater.forSimulation(sim, undefined, 1) as Any;
const focus = sim.breakPoint(), startX = focus.x + rideLineupAlong(config), startZ = focus.z - rideLineupOffset(config);
const cueSample = createWaterSample(), trimSample = createWaterSample(), CUE = (config as Any).cueLater === 'on';
const r = (v: number | undefined, n = 3) => (typeof v === 'number' && Number.isFinite(v) ? Math.round(v * 10 ** n) / 10 ** n : null);
const direction = ((config as Any).directionDegrees * Math.PI) / 180;
writeFileSync(OUT, `${JSON.stringify({ kind: 'config', opts, t0: solver.time, startX, startZ, focus, seed: (config as Any).seed, components: (config as Any).componentCount })}\n`);
const felt = (x: number, z: number) => water.surfaceAt(x, z);
/** The leading moving foam of the start peak's right on the crest nearest `z`. */
const lastFront = new Map<number, { x: number; t: number }>();
function lead(z: number): { x: number; z: number; way: number } | undefined {
  let best: { x: number; z: number; way: number } | undefined;
  for (const w of spilling.waves as Any[]) {
    if (w.group !== 1 || !Number.isFinite(w.frontX)) continue;
    const col = solver.cellIndex(w.frontX, solver.zCenters[0]) % solver.nx; let cz = NaN;
    for (let k = 0; k < 12 && !(cz === cz); k += 1) cz = spilling.crestAt(spilling.waves.indexOf(w), col - w.direction * k);
    if (!(Math.abs(cz - z) < 12) || (best && (w.frontX - best.x) * w.direction <= 0)) continue;
    best = { x: w.frontX, z: cz, way: w.direction };
  }
  return best;
}
type Drive = (since: number, rider: Any) => { steer: number; compress?: number; trim?: number };
const full = (t: number, a: number, b: number) => (t >= a && t < b ? 1 : 0);
const trimOf = (rider: Any) => { if (!rider.trimmed && speedThroughWater(rider.session.board, water, trimSample) >= 4.4) rider.trimmed = true; return rider.trimmed ? {} : { trim: 1 }; };
const his = (t: number) => (t >= 0.2 ? { compress: 1 } : {});
const DRIVES: Record<string, Drive> = {
  straight: (t, q) => ({ steer: 0, ...his(t), ...trimOf(q) }),
  turn: (t, q) => ({ steer: full(t, 0.3, 1.5) + 0.35 * full(t, 1.5, 99), ...his(t), ...trimOf(q) }),
  ease: (t, q) => ({ steer: 0.5 * full(t, 0.2, 99), ...his(t), ...trimOf(q) }),
  tall: (t, q) => ({ steer: full(t, 0.3, 1.8) + 0.3 * full(t, 1.8, 99), ...trimOf(q) }),
  // Placed: hold the height on the face by a soft stick (up when low), Compress or tall.
  hold: (t, q) => ({ steer: Math.max(-1, Math.min(1, 2.2 * (0.55 - q.ff) )), compress: 1 }),
  holdTall: (t, q) => ({ steer: Math.max(-1, Math.min(1, 2.2 * (0.55 - q.ff))) }),
  none: () => ({ steer: 0, compress: 1 }),
};
const lineDrive = (name: string): Drive => {
  const [head, stance, height, from] = name.split('_'), A0 = Number(head.slice(1)), at = Number(height ?? 0.5), start = Number(from ?? 0);
  return (t, q) => {
    const rate = (q.A - (q.Aold ?? q.A)) / STEP; q.Aold = q.A; q.rate = (q.rate ?? 0) + 0.2 * (rate - (q.rate ?? 0));
    const target = A0 + 70 * (at - q.ff), steer = t < start ? 0 : Math.max(-1, Math.min(1, (target - q.A) / 22 - q.rate / 90));
    const s = stance === 'c' ? { compress: t < 0.2 && !q.placedUp ? 0 : 1 } : stance === 'm' ? { crouch: 1 } : stance === 'h' ? { compress: 0.5 } : {};
    return { steer, ...s, ...(q.placedUp ? {} : trimOf(q)) };
  };
};
const driveOf = (name: string): Drive => DRIVES[name] ?? lineDrive(name);
const riders: Any[] = [], waves: Any[] = [];
const add = (name: string, drive: string, placement: Any, t: number) => {
  const session = new RideSession(opts as Any); session.place(placement, water);
  riders.push({ name, drive, run: driveOf(drive), placedUp: placement.phase === 'standing', A: 0, session, way: -1, ff: 0.5, gauge: new WaveFrameGauge({ directionX: Math.sin(direction), directionZ: Math.cos(direction) }), placed: t, standAt: placement.phase === 'standing' ? t : undefined, rows: [], placement, wasStanding: placement.phase === 'standing' });
};
const faceAt = (x: number, zNear: number, f: number) => {
  let cz = zNear, cy = -Infinity; for (let q = zNear - 4; q <= zNear + 4; q += 0.1) { const y = felt(x, q); if (y > cy) { cy = y; cz = q; } }
  let ty = cy, tz = cz; for (let q = cz; q < cz + 25; q += 0.1) { const y = felt(x, q); if (y < ty) { ty = y; tz = q; } if (y > ty + 0.25) break; }
  for (let q = cz; q <= tz; q += 0.05) if (felt(x, q) <= ty + f * (cy - ty)) return { z: q, H: cy - ty, cz };
  return { z: tz, H: cy - ty, cz };
};
const PLACES = (E.PLACE ?? '').split(',').filter(Boolean).map((e) => e.split('@').map(Number)), done = new Set<number>();
const ORG = (E.ORGANIC ?? '0,8,16').split(',').filter(Boolean).map(Number), ODRIVES = (E.ODRIVES ?? 'straight,turn,tall').split(','), PDRIVES = (E.PDRIVES ?? 'none,hold').split(',');
const history: number[] = []; let lastTrigger = -Infinity, n = 0; const span = Math.round((0.5 * (config as Any).peakPeriod) / STEP), minRise = 0.3 * (config as Any).significantHeight;
const END = Number(E.END ?? 60); const wall = Date.now();
while (solver.time < END) {
  sim.step(STEP); n += 1; const t = solver.time;
  history.push(felt(startX, startZ - 36)); if (history.length > span) history.shift();
  const h = history.length;
  if (h >= 3 && t < END - 14 && history[h - 2] > history[h - 3] && history[h - 2] >= history[h - 1] && history[h - 2] - Math.min(...history) >= minRise && t - lastTrigger > 0.4 * (config as Any).peakPeriod) {
    lastTrigger = t; waves.push(t);
    for (const k of ORG) for (const d of ODRIVES) add(`w${waves.length}+${k}:${d}`, d, { x: startX - k, z: startZ, heading: 0, speed: 0, phase: 'prone' }, t);
  }
  for (const [at, atZ] of PLACES) if (t >= at && !done.has(at)) {
    done.add(at);
    const L = lead(atZ);
    if (!L) { appendFileSync(OUT, `${JSON.stringify({ kind: 'nofoam', at })}\n`); continue; }
    for (const d of (E.D ?? '3,6').split(',').map(Number)) for (const f of (E.F ?? '0.6,0.8').split(',').map(Number)) for (const A of (E.A ?? '35,50').split(',').map(Number)) for (const speed of (E.SPEED ?? '7').split(',').map(Number)) for (const drive of PDRIVES) {
      const x = L.x + L.way * d, p = faceAt(x, L.z, f);
      add(`p${at}:d${d}:f${f}:a${A}:s${speed}:${drive}`, drive, { x, z: p.z, heading: (L.way * A) / DEG, speed, phase: 'standing', followSurface: true, posture: 'plumb' }, t);
    }
  }
  for (const q of riders) {
    if (q.done) continue;
    const { session } = q, board = session.board, since = q.standAt === undefined ? -1 : t - q.standAt;
    const frame = q.gauge.update(water, board.centerOfMass, board.velocity, STEP, 55);
    q.ff = frame.valid ? frame.faceFraction : q.ff;
    const nose = new Vector3(0, 0, 1).applyQuaternion(board.orientation); q.A = q.way * Math.atan2(nose.x, nose.z) * DEG;
    let input: Any;
    if (session.phase === 'standing') { const d = q.run(Math.max(0, since), q); input = { paddle: false, sprint: false, popUp: false, ...d, steer: q.way * d.steer }; }
    else {
      if (frame.valid && frame.aheadOfCrest > 3 && frame.crestSpeed > 2) q.seen = true;
      const closing = frame.crestSpeed - frame.speedShoreward, to = q.seen && frame.valid && frame.aheadOfCrest > 0 && closing > 0.5 ? frame.aheadOfCrest / closing : Infinity;
      const today = session.rider.popUpCue || inTakeOffWindow(frame), cue = playerCue(today, today && CUE ? speedThroughWater(board, water, cueSample) : 0, CUE);
      if (q.popAt === undefined && q.seen && !q.sprint && to <= 2) q.sprint = true;
      const pop = q.popAt === undefined && q.seen && cue; if (pop) q.popAt = t;
      input = { paddle: !pop && q.popAt === undefined, sprint: Boolean(q.sprint) && !pop, popUp: pop, steer: 0 };
    }
    session.step(STEP, water, input);
    if (session.phase === 'standing' && q.standAt === undefined) q.standAt = t;
    const p = board.centerOfMass, o = board.orientation, fwd = new Vector3(0, 0, 1).applyQuaternion(o), L = lead(p.z) ?? undefined;
    q.rows.push([r(t, 4), r(p.x), r(p.y), r(p.z), session.phase === 'standing' ? 1 : 0, session.rider.attached ? 1 : 0, r(speedThroughWater(board, water, trimSample), 2), r(Math.atan2(fwd.x, fwd.z) * DEG, 1), r(q.ff, 3), L ? r((p.x - L.x) * L.way, 2) : null, session.rider.attached ? r((session.rider as Any).balanceReserve, 3) : null, frame.valid ? r(frame.aheadOfCrest, 2) : null,
      r(input.steer, 4), input.compress ?? 0, input.crouch ?? 0, input.trim ?? 0, input.paddle ? 1 : 0, input.sprint ? 1 : 0, input.popUp ? 1 : 0]);
    if (!session.rider.attached) { q.fell = t; q.cause = session.separation ?? '?'; q.done = true; }
    else if (q.standAt !== undefined && t - q.standAt > 9) q.done = true;
    else if (q.standAt === undefined && t - q.placed > 18) q.done = true;
    if (q.done) appendFileSync(OUT, `${JSON.stringify({ kind: 'ride', name: q.name, placement: q.placement, placed: r(q.placed, 4), stand: r(q.standAt, 3), fell: r(q.fell, 3), cause: q.cause, rows: q.rows })}\n`);
  }
  if (n % 600 === 0) appendFileSync(OUT, `${JSON.stringify({ kind: 'tick', t: r(t), wall: r((Date.now() - wall) / 1000, 0), live: riders.filter((q) => !q.done).length, waves })}\n`);
}
for (const q of riders) if (!q.done) appendFileSync(OUT, `${JSON.stringify({ kind: 'ride', name: q.name, placement: q.placement, placed: r(q.placed, 4), stand: r(q.standAt, 3), fell: null, cause: null, rows: q.rows })}\n`);
appendFileSync(OUT, `${JSON.stringify({ kind: 'done', wall: r((Date.now() - wall) / 1000, 0), waves })}\n`);
