/**
 * T6 (docs/research/thrown-lip/README.md, the consult's §6 bars): the thrown lip on the 2 m pool's live sea, headless.
 * The game's own config path at `?poolSize=ref` with the owner's ride switches, `?tubeForm=early` (the crest line the
 * stations stand on) and `?thrownLip=on`; Big swell, mid tide, calm; CPU, stage 2. It steps the sea, reads every
 * station of the thrown lip (`SweptCrash.thrown`) and prints the bars, each with its input, sample, time and frame.
 *
 * Run from the repository's root (one game process):
 *   npx rolldown docs/research/thrown-lip/t6-probe.ts -o <scratch>/t6.mjs --format esm --platform node
 *   node <scratch>/t6.mjs --until 90 --out <scratch>/t6-run.json
 * `--search` replaces the URL's switches; `--every` reads the face and the tube on every n-th station (default 1).
 */
import { writeFileSync } from 'node:fs';
import { surfZoneConfigFor } from '../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../src/game/SurfConditions';
import { libraryFromBytes } from '../../../src/wave/barrel/barrelLibrary';
import { readBarrelCases } from '../../../src/wave/barrel/nodeBarrelCases';
import { Vector3 } from 'three';
import { LIP_CONTACT, LIP_QUERY_MARGIN } from '../../../src/physics/DetachedSurfer';
import { LANDMARK } from '../../../src/wave/barrel/ProfileLibrary';
import { SurfZoneSimulation, type SurfZoneConfig } from '../../../src/wave/SurfZoneSimulation';
import { ThrownLip, type LipStation } from '../../../src/wave/thrownLip/ThrownLip';

const arg = (n: string, d: string) => { const i = process.argv.indexOf(`--${n}`); return i >= 0 ? process.argv[i + 1] : d; };
const SEARCH = arg('search', '?poolSize=ref&wallBody=stream&tubeLook=merge&lipLook=fray&afterTube=roller&poolReach=long&tubeForm=early&thrownLip=on');
const UNTIL = Number(arg('until', '90'));
const EVERY = Number(arg('every', '1'));
const OUT = arg('out', '');
(globalThis as unknown as { location: { search: string } }).location = { search: SEARCH };

// The yardsticks, in the case's own units at its h0 of 4.5 m (docs/research/thrown-lip/README.md, phase 1) [M].
const CASE_H0 = 4.5;
const CASE = {
  touchdownBo1000: 0.982, touchdownBo4000: 0.999,
  placeBo4000: 8.03, placeBo1000: 7.87, reachBo1000: 1.36,
  lastClean: 0.931, overhangLastClean: 0.652, jetLibLastClean: 0.135, hLastClean: 2.50,
  stages: [0.4, 0.6, 0.8],
  areaBand: [[0.0044, 0.0124], [0.0549, 0.0903], [0.1086, 0.1590]],
  wlBand: [[0.436, 0.489], [0.946, 0.948], [0.573, 0.619]],
  tiltBand: [[16.9, 20.7], [10.7, 78.0], [56.6, 61.5]],
};
const DEG = 180 / Math.PI;

/**
 * `--control off`: today's swept barrel (run without `thrownLip=on`), read through a detached `ThrownLip` that only builds
 * stations from the crash's own slices. `--control norows`: the switch on (the case's frame, no held jet) with no row ever
 * released. Both are probe-side overrides of `ThrownLip.release`, made before the sea spins up; nothing in the game can
 * reach them.
 */
const CONTROL = arg('control', '');
if (CONTROL === 'off' || CONTROL === 'norows') (ThrownLip.prototype as unknown as { release: () => void }).release = () => {};
// `--waves thrown --swell small|big --search ''`: the Waves row's Thrown lip choice at a menu size, its config set by the
// choice alone (no URL switches); the defaults are T6's.
const WAVES = arg('waves', 'barrel');
const SWELL = arg('swell', 'big');
const settings = physicalSettingsFor('pool', { swell: SWELL, tide: 'mid', wind: 'calm', time: 'midday', waves: WAVES } as never, { stage: 2, compute: 'cpu' } as never);
const config = surfZoneConfigFor(settings as never, 1, false, { stage: 2, compute: 'cpu' }) as SurfZoneConfig;
const barrel = libraryFromBytes(readBarrelCases(config.spot, undefined, config.poolTubeCase), config.tubeShape, config.spot, config.heldRule);
const t0 = Date.now();
const sim = new SurfZoneSimulation(config, 'spun-up', barrel);
const solver = sim.solver;
const crashAny = sim.crash as unknown as { thrown?: ThrownLip; geometry: { slope: number }; slices: never; live: Uint8Array; covered: Uint8Array; runs: number[] } | undefined;
const reader = CONTROL === 'off' && crashAny && !crashAny.thrown ? new ThrownLip(barrel, crashAny.geometry.slope) : undefined;
const thrown = (sim.crash?.thrown ?? reader) as ThrownLip | undefined;
console.log(`control ${CONTROL || 'none'}${reader ? ' (a detached station reader on the crash\'s slices)' : ''}`);
console.log(`search ${SEARCH || '(none)'}; waves ${WAVES}, swell ${SWELL}`);
console.log(`spun up to ${solver.time.toFixed(1)} s in ${((Date.now() - t0) / 1000).toFixed(0)} s wall; grid ${solver.nx} x ${solver.nz}, dx ${solver.dx}; poolSize ${config.poolSize ?? '-'}, case ${config.poolTubeCase}, crestLine ${config.crestLine ?? '-'}, thrownLip ${config.thrownLip ?? 'off'}`);
if (!thrown) {
  console.log('no thrown lip: the switch is off or the crash is absent');
  process.exit(0);
}
thrown.record = true;

// ---------------------------------------------------------------- per-station records
interface Rec {
  key: string; front: number; sigma: number; scale: number;
  throwTime: number; throwX: number; throwZ: number; rayX: number; rayZ: number;
  /** The steepest drawn face at each read before the throw (τ ≥ −1.6 s) and after, deg, with τ. */
  face: [number, number][];
  /** First landing: solver time, along-ray place from the crest at the throw, on a drawn face. */
  land?: { t: number; along: number; face: number; row: number };
  /** Each row's release time (solver s). */
  release: Map<number, number>;
  /** Tube at matched stages: [stage, A/H², W/L, tilt, τ]. */
  tube: (number[] | undefined)[];
  tubeMid: (number[] | undefined)[];
  jet?: { tau: number; sheet: number; drawnRoot: number; H: number };
  seaCrest: number[];
  drawnCrest: number[];
  pace: number[];
  /** At the throw and at 0.8 case-s: [τ, the drawn crest along the throw's ray, the sea's crest point along it]. */
  track: number[][];
  /** The join: [τ, drawn crossing, sea crossing] (world along the throw's ray) at the throw, at 0.8 case-s and at touchdown; the seam step at touchdown, m. */
  join: number[][];
  seam?: number;
}
const sectionsPath = arg('sections', '');
const sections: unknown[] = [];
const lift = new Map<string, number>();
const recs = new Map<string, Rec>();
const seaHeight = (x: number, z: number) => solver.sampleCentered(solver.h, x, z) + solver.sampleCentered(solver.bed, x, z);
const still = solver.restLevel;

/** The drawn surface's world height at profile point k of station s. */
function drawnY(s: LipStation, k: number): number {
  const along = s.profile[2 * k];
  const x = s.anchorX + along * s.rayX;
  const z = s.anchorZ + along * s.rayZ;
  const sea = seaHeight(x, z);
  return sea + s.weight * (still + s.profile[2 * k + 1] - sea);
}

/** The steepest point of the face the rider meets, deg: crest landmark to the toe on the drawn surface (past vertical: 90). */
function steepest(s: LipStation): number {
  let most = 0;
  const from = LANDMARK.crest;
  // Before the overturn the library sets the throat at the lip: the face runs crest → toe. After it, throat → toe.
  const overturned = s.profile[2 * LANDMARK.lip] > s.profile[2 * LANDMARK.throat] + 1e-6;
  const start = overturned ? LANDMARK.throat : from;
  let prevX = s.profile[2 * start];
  let prevY = drawnY(s, start);
  for (let k = start + 1; k <= LANDMARK.toe; k += 1) {
    const x = s.profile[2 * k];
    const y = drawnY(s, k);
    const dx = x - prevX;
    const dy = prevY - y;
    if (dy > 0.005) most = Math.max(most, dx <= 0 ? 90 : Math.atan(dy / dx) * DEG);
    prevX = x;
    prevY = y;
  }
  return most;
}

/** The polygon's diameter, its tilt and the width across it (`shape_metrics`). */
function shape(poly: [number, number][]) {
  let A = 0;
  for (let i = 0; i < poly.length; i += 1) {
    const j = (i + 1) % poly.length;
    A += poly[i][0] * poly[j][1] - poly[j][0] * poly[i][1];
  }
  A = Math.abs(A) / 2;
  let L = 0; let bi = 0; let bj = 0;
  for (let i = 0; i < poly.length; i += 1) for (let j = i + 1; j < poly.length; j += 1) {
    const d = Math.hypot(poly[i][0] - poly[j][0], poly[i][1] - poly[j][1]);
    if (d > L) { L = d; bi = i; bj = j; }
  }
  const vx = (poly[bj][0] - poly[bi][0]) / (L || 1);
  const vy = (poly[bj][1] - poly[bi][1]) / (L || 1);
  const tilt = Math.atan2(Math.abs(vy), Math.abs(vx)) * DEG;
  let lo = Infinity; let hi = -Infinity;
  for (const p of poly) { const v = -vy * p[0] + vx * p[1]; lo = Math.min(lo, v); hi = Math.max(hi, v); }
  return { A, L, W: hi - lo, tilt };
}

/**
 * The tube at station s now: the sheet's underside (its rows' mid-line moved half a sheet's thickness towards the void),
 * from the tip back to the drawn root, then the drawn throat and face down to the face point nearest the tip, closed
 * (`void_polygon`); its stage, the underside's arc over the drawn frame's height (lip_lib `stage`).
 */
function tubeAt(s: LipStation, rows: { row: number; along: number; above: number; volume: number }[], offset = true) {
  const p = s.profile;
  if (rows.length < 2) return undefined;
  rows.sort((a, b) => a.row - b.row);
  // The drawn root's middle and the throat, in the profile's frame (along from the anchor, above still water).
  const xt = p[2 * LANDMARK.throat];
  const yt = p[2 * LANDMARK.throat + 1];
  let top = NaN;
  for (let i = 0; i < LANDMARK.lip; i += 1) {
    const x0 = p[2 * i]; const x1 = p[2 * i + 2];
    if ((x0 - xt) * (x1 - xt) <= 0 && x0 !== x1) top = p[2 * i + 1] + ((xt - x0) / (x1 - x0)) * (p[2 * i + 3] - p[2 * i + 1]);
  }
  const root: [number, number] = Number.isFinite(top) ? [xt, 0.5 * (top + yt)] : [xt, yt];
  const mid: [number, number][] = rows.map((r) => [r.along, r.above]);
  mid.push(root);
  // Thickness: the sheet's water per metre of crest over its mid-line's arc, one value for the whole sheet (run 3's
  // per-row value divided by the spacing of rows a few centimetres apart, and its offsets zigzagged).
  let midArc = 0;
  for (let i = 0; i + 1 < mid.length; i += 1) midArc += Math.hypot(mid[i + 1][0] - mid[i][0], mid[i + 1][1] - mid[i][1]);
  const water = rows.reduce((a, r) => a + r.volume, 0) / s.width;
  const t = midArc > 1e-3 ? water / midArc : 0;
  const under: [number, number][] = [];
  const gx = mid.reduce((a, q) => a + q[0], 0) / mid.length;
  const gy = mid.reduce((a, q) => a + q[1], 0) / mid.length - 0.5;
  for (let i = 0; i < rows.length; i += 1) {
    const a = mid[Math.max(0, i - 1)];
    const b = mid[Math.min(mid.length - 1, i + 1)];
    let nx = -(b[1] - a[1]);
    let ny = b[0] - a[0];
    const nl = Math.hypot(nx, ny) || 1;
    nx /= nl; ny /= nl;
    if ((gx - mid[i][0]) * nx + (gy - mid[i][1]) * ny < 0) { nx = -nx; ny = -ny; }
    under.push(offset ? [mid[i][0] + 0.5 * t * nx, mid[i][1] + 0.5 * t * ny] : [mid[i][0], mid[i][1]]);
  }
  under.push(root);
  let arc = 0;
  for (let i = 0; i + 1 < under.length; i += 1) arc += Math.hypot(under[i + 1][0] - under[i][0], under[i + 1][1] - under[i][1]);
  arc += Math.hypot(root[0] - xt, root[1] - yt);
  let crestY = -Infinity; let trough = Infinity;
  for (let k = 0; k < 128; k += 1) crestY = Math.max(crestY, p[2 * k + 1]);
  for (let k = LANDMARK.crest; k < 128; k += 1) trough = Math.min(trough, p[2 * k + 1]);
  const H = crestY - trough;
  // The face from the throat down to the point nearest the tip.
  const tip = under[0];
  let best = LANDMARK.throat; let gap = Infinity;
  for (let k = LANDMARK.throat; k < 128; k += 1) {
    if (p[2 * k] > tip[0] + 2 * s.scale) break;
    const d = Math.hypot(p[2 * k] - tip[0], p[2 * k + 1] - tip[1]);
    if (d < gap) { gap = d; best = k; }
  }
  const poly: [number, number][] = [...under, [xt, yt]];
  for (let k = LANDMARK.throat + 1; k <= best; k += 1) poly.push([p[2 * k], p[2 * k + 1]]);
  return { stage: arc / H, H, ...shape(poly) };
}

/** The sea's 0.3 H face crossing along station s's ray from its crest point, world along `ray` (NaN without one). */
function seaCrossing(s: LipStation, rx: number, rz: number): number {
  const at = (d: number) => seaHeight(s.x + d * s.rayX, s.z + d * s.rayZ);
  let crestD = 0; let crestY = -Infinity;
  for (let d = -2; d <= 2; d += 0.05) { const y = at(d); if (y > crestY) { crestY = y; crestD = d; } }
  let trough = Infinity;
  for (let d = crestD; d <= 12; d += 0.05) trough = Math.min(trough, at(d));
  const level = trough + 0.3 * (crestY - trough);
  for (let d = crestD; d <= 12; d += 0.05) {
    if (at(d) <= level) return (s.x + d * s.rayX) * rx + (s.z + d * s.rayZ) * rz;
  }
  return NaN;
}
/** The drawn surface's 0.3 H crossing (crest to front, searched from the front backwards), world along `ray`. */
function drawnCrossing(s: LipStation, rx: number, rz: number): number {
  let crestY = -Infinity; let trough = Infinity;
  for (let k = LANDMARK.crest; k <= LANDMARK.front; k += 1) { const y = drawnY(s, k); crestY = Math.max(crestY, y); trough = Math.min(trough, y); }
  const level = trough + 0.3 * (crestY - trough);
  for (let k = LANDMARK.front; k > LANDMARK.crest; k -= 1) {
    const y0 = drawnY(s, k - 1); const y1 = drawnY(s, k);
    if (y0 >= level && y1 < level) {
      const t = (y0 - level) / (y0 - y1);
      const along = s.profile[2 * (k - 1)] + t * (s.profile[2 * k] - s.profile[2 * (k - 1)]);
      return (s.anchorX + along * s.rayX) * rx + (s.anchorZ + along * s.rayZ) * rz;
    }
  }
  return NaN;
}

// ---------------------------------------------------------------- the run
const STEP = 1 / 60;
let steps = 0;
let launches = 0;
let lands = 0;
const dissipation = { strip: 0, elsewhere: 0, jetKinetic: 0 };
const crossCache = new Map<string, number>();
const split = { faceW: 0, faceM: 0, aheadW: 0, aheadM: 0, noneW: 0, noneM: 0, noStationW: 0, noStationM: 0 };
const started = Date.now();
const startMs = thrown.stepMs;
const sheetMs0 = thrown.sheetMs;
const sheetStats = { steps: 0, triangles: 0, most: 0, points: 0 };
const edges: number[] = [];
/** `--strike`: a still torso in the tube, struck by the sheet (the rider's exchange); its strikes, for the record. */
const STRIKE = process.argv.includes('--strike');
const struckBy = new Map<number, Set<number>>();
const strikeLog = { impulse: [] as number[], mass: [] as number[], dv: [] as number[] };
const thick: number[] = [];
/** The landings that added energy, for the record (the bar is none). */
const adding: string[] = [];
let crashMs0 = sim.crash!.updateMs;
const rho = 1025;
while (solver.time < UNTIL) {
  sim.step(STEP);
  if (reader && crashAny) {
    const front = (sim as unknown as { front: { points: never[] } }).front;
    reader.step(front.points, crashAny.runs, crashAny.slices, crashAny.live, crashAny.covered, solver, sim.lip, solver.restLevel, config.peakPeriod);
  }
  steps += 1;
  // The sheet the page draws and the rider meets, built once a step as the game's snapshot does.
  if (!reader) {
    const built = thrown.sheet();
    sheetStats.steps += 1;
    sheetStats.triangles += built.count;
    sheetStats.most = Math.max(sheetStats.most, built.count);
    sheetStats.points = Math.max(sheetStats.points, thrown.count);
    if (STRIKE && steps % 3 === 0) {
      // A torso held still in the tube (23 kg, 0.33 m, the rider's own part), at a few stations 0.3–0.8 s past their
      // throw: 0.3 m ahead of the drawn throat and 0.5 m above it. Each triangle in reach strikes it once (its id), by
      // the rider's exchange (`resolveLipContact`: the part's approach along the normal, the struck mass, the 8 m/s cap).
      for (const st of thrown.stations) {
        if (!(st.tau > 0.3 && st.tau < 0.8) || st.num % 7 !== 0) continue;
        const along = st.profile[2 * LANDMARK.throat] + 0.3;
        const above = st.profile[2 * LANDMARK.throat + 1] + 0.5;
        const sea = seaHeight(st.anchorX + along * st.rayX, st.anchorZ + along * st.rayZ);
        const body = new Vector3(st.anchorX + along * st.rayX, sea + st.weight * (still + above - sea), st.anchorZ + along * st.rayZ);
        const mass = 23;
        const radius = 0.33;
        let ids = struckBy.get(st.num);
        if (!ids) { ids = new Set(); struckBy.set(st.num, ids); }
        const seen = ids;
        thrown.forEachContactNear(body, radius + LIP_QUERY_MARGIN, (parcel) => {
          if (seen.has(parcel.id)) return;
          const n = new Vector3().subVectors(body, parcel.position);
          const d = n.length();
          if (d > radius + parcel.radius) return;
          n.divideScalar(d > 1e-9 ? d : 1);
          const approach = -parcel.velocity.dot(n);
          if (approach >= 0) return;
          const eff = Math.min(parcel.struckMass ?? 0, mass * 0.5);
          if (!(eff > 0)) return;
          const J = Math.min(-approach / (1 / mass + 1 / eff), mass * LIP_CONTACT.maxDeltaSpeed);
          parcel.velocity.addScaledVector(n, -J / (LIP_CONTACT.density * parcel.volume));
          seen.add(parcel.id);
          strikeLog.impulse.push(J);
          strikeLog.mass.push(parcel.struckMass ?? 0);
          strikeLog.dv.push(J / mass);
        });
      }
    }
    if (steps % 30 === 0) {
      // The triangles' longest edges and thicknesses (a sliver is a join across stations that threw far apart in time).
      const X = thrown.x, Y = thrown.y, Z = thrown.z;
      const d = (p: number, q: number) => Math.hypot(X[p] - X[q], Y[p] - Y[q], Z[p] - Z[q]);
      for (let n = 0; n < built.count; n += 1) {
        const [a, b, c] = [built.a[n], built.b[n], built.c[n]];
        edges.push(Math.max(d(a, b), d(b, c), d(c, a)));
        thick.push(built.thickness[n]);
      }
    }
  }
  const time = solver.time;
  // Stations: remember each one's frame and record the face, the jet water and the tube.
  const flying = new Map<string, { row: number; along: number; above: number; volume: number }[]>();
  for (let i = 0; i < thrown.count; i += 1) {
    const key = thrown.stationOf[i];
    if (!flying.has(key)) flying.set(key, []);
    flying.get(key)!.push({ row: thrown.rowOf[i], along: 0, above: thrown.y[i] - still, volume: thrown.volume[i], x: thrown.x[i], z: thrown.z[i] } as never);
  }
  let n = 0;
  for (const s of thrown.stations) {
    n += 1;
    let r = recs.get(s.key);
    if (!r) {
      r = { key: s.key, front: s.a.front, sigma: s.a.sigma + s.share * (s.b.sigma - s.a.sigma), scale: s.scale, throwTime: NaN, throwX: NaN, throwZ: NaN, rayX: s.rayX, rayZ: s.rayZ, face: [], release: new Map(), tube: [undefined, undefined, undefined], tubeMid: [undefined, undefined, undefined], seaCrest: [], drawnCrest: [], pace: [], track: [], join: [] };
      recs.set(s.key, r);
    }
    if (Number.isNaN(r.throwTime) && s.tau >= 0) {
      r.throwTime = time - s.tau; r.throwX = s.throwX; r.throwZ = s.throwZ; r.rayX = s.rayX; r.rayZ = s.rayZ; r.scale = s.scale;
    }
    if (Number.isFinite(r.throwTime) && r.track.length < 2) {
      const unitT = Math.sqrt(s.scale / CASE_H0);
      const want = r.track.length === 0 ? 0 : 0.8 * unitT;
      if (s.tau >= want) {
        const crestW = (s.anchorX + s.profile[2 * LANDMARK.crest] * s.rayX) * r.rayX + (s.anchorZ + s.profile[2 * LANDMARK.crest] * s.rayZ) * r.rayZ;
        r.track.push([s.tau, crestW, s.x * r.rayX + s.z * r.rayZ]);
      }
    }
    if (Number.isFinite(r.throwTime) && r.join.length < 3 && n % 2 === 0) {
      const unitJ = Math.sqrt(s.scale / CASE_H0);
      const want = r.join.length === 0 ? 0 : r.join.length === 1 ? 0.8 * unitJ : s.touchdown;
      if (s.tau >= want && (r.join.length !== 1 || s.tau < s.touchdown)) {
        r.join.push([s.tau, drawnCrossing(s, r.rayX, r.rayZ), seaCrossing(s, r.rayX, r.rayZ)]);
        if (r.join.length === 3) {
          const toe = s.profile[2 * LANDMARK.toe];
          const x = s.anchorX + toe * s.rayX; const z = s.anchorZ + toe * s.rayZ;
          r.seam = seaHeight(x, z) - (still + s.profile[2 * LANDMARK.toe + 1]);
        }
      } else if (r.join.length === 1 && s.tau >= s.touchdown) r.join.push([NaN, NaN, NaN]);
    }
    if (n % EVERY !== 0) continue;
    if (s.tau >= -1.6 && s.tau <= s.touchdown) r.face.push([s.tau, steepest(s)]);
    const unit = Math.sqrt(s.scale / CASE_H0);
    if (s.tau >= 0 && Math.abs(s.tau) < 0.6 * unit && r.seaCrest.length < 1) {
      r.seaCrest.push(seaHeight(s.x, s.z) - still);
      let top = -Infinity; for (let k = 0; k < 128; k += 1) top = Math.max(top, s.profile[2 * k + 1]);
      r.drawnCrest.push(top);
    }
    const rows = (flying.get(s.key) ?? []).map((q) => {
      const qq = q as unknown as { row: number; above: number; volume: number; x: number; z: number };
      return { row: qq.row, along: (qq.x - s.anchorX) * s.rayX + (qq.z - s.anchorZ) * s.rayZ, above: qq.above, volume: qq.volume };
    });
    // The jet water at the case's last clean frame (Froude-scaled), once.
    if (!r.jet && s.tau >= CASE.lastClean * unit) {
      const sheet = rows.reduce((a, q) => a + q.volume, 0) / s.width;
      let crestY = -Infinity; let trough = Infinity;
      for (let k = 0; k < 128; k += 1) crestY = Math.max(crestY, s.profile[2 * k + 1]);
      for (let k = LANDMARK.crest; k < 128; k += 1) trough = Math.min(trough, s.profile[2 * k + 1]);
      r.jet = { tau: s.tau, sheet, drawnRoot: 0, H: crestY - trough };
    }
    if (s.tau > 0 && s.tau <= s.touchdown) {
      if (sectionsPath && s.weight > 0.99) {
        const profile = s.profile;
        const H = profile[2 * LANDMARK.crest + 1] - profile[2 * LANDMARK.toe + 1];
        const section = [];
        let worst = 0;
        for (let k = LANDMARK.throat; k <= LANDMARK.toe; k++) {
          const d = profile[2 * k], y = profile[2 * k + 1];
          const water = seaHeight(s.anchorX + d * s.rayX, s.anchorZ + d * s.rayZ) - still;
          worst = Math.max(worst, water - y);
          section.push([d, y, water]);
        }
        if (H > 0) lift.set(s.key, Math.max(lift.get(s.key) ?? 0, worst / H));
        if (Math.abs(s.tau - 0.8 * unit) <= STEP / 2) {
          sections.push({ time, key: s.key, tau: s.tau, H, section, rows, width: s.width });
        }
      }
      const t = tubeAt(s, rows);
      if (t) for (let g = 0; g < 3; g += 1) if (!r.tube[g] && t.stage >= CASE.stages[g]) r.tube[g] = [t.stage, t.A / (t.H * t.H), t.W / t.L, t.tilt, s.tau];
      const tm = tubeAt(s, rows, false);
      if (tm) for (let g = 0; g < 3; g += 1) if (!r.tubeMid[g] && tm.stage >= CASE.stages[g]) r.tubeMid[g] = [tm.stage, tm.A / (tm.H * tm.H), tm.W / tm.L, tm.tilt, s.tau];
    }
  }
  crossCache.clear();
  for (const e of thrown.events) {
    if (e.kind === 'launch') {
      launches += 1;
      const r = recs.get(e.station);
      if (r && !r.release.has(e.row)) r.release.set(e.row, e.time);
      dissipation.jetKinetic += 0.5 * rho * e.volume * (e.vx * e.vx + e.vy * e.vy + e.vz * e.vz);
    } else {
      lands += 1;
      const st = thrown.stations.find((q2) => q2.key === e.station);
      if (st) {
        let c = crossCache.get(st.key);
        if (c === undefined) { c = seaCrossing(st, st.rayX, st.rayZ); crossCache.set(st.key, c); }
        const along = e.x * st.rayX + e.z * st.rayZ;
        const m = e.volume * (e.vx * st.rayX + e.vz * st.rayZ);
        if (!Number.isFinite(c)) { split.noneW += e.volume; split.noneM += m; } else if (along <= c) { split.faceW += e.volume; split.faceM += m; } else { split.aheadW += e.volume; split.aheadM += m; }
      } else { split.noStationW += e.volume; split.noStationM += e.volume * Math.hypot(e.vx, e.vz); }
      if (e.energy > 1e-6 * 0.5 * rho * e.volume * (e.vx * e.vx + e.vy * e.vy + e.vz * e.vz) && adding.length < 40) {
        const sea = seaHeight(e.x, e.z);
        adding.push(`t ${e.time.toFixed(3)} row ${e.row} face ${e.face} energy ${e.energy.toExponential(2)} J, volume ${e.volume.toExponential(2)} m³, y − sea ${(e.y - sea).toFixed(4)} m, v (${e.vx.toFixed(2)}, ${e.vy.toFixed(2)}, ${e.vz.toFixed(2)})`);
      }
      const r = recs.get(e.station);
      if (r && !r.land && Number.isFinite(r.throwX) && r.track.length > 0) r.land = { t: e.time, along: e.x * r.rayX + e.z * r.rayZ - r.track[0][1], face: e.face, row: e.row };
    }
  }
  thrown.events.length = 0;
  // The breaking's eddy dissipation, in the stations' crest strips (±2 H along their rays, while their rows fly) and elsewhere.
  if (steps % 6 === 0) {
    const { nx, nz, h, qx, qz, dx, dz } = solver;
    const nu = (solver as unknown as { viscosity?: Float64Array }).viscosity;
    if (nu) {
      const inStrip = new Uint8Array(nx * nz);
      for (const s of thrown.stations) {
        if (!(s.tau >= 0 && s.tau <= s.touchdown)) continue;
        for (let d = -4; d <= 4; d += 0.5) {
          const c = solver.cellIndex(s.x + d * s.rayX, s.z + d * s.rayZ);
          inStrip[c] = 1;
        }
      }
      for (let iz = 1; iz < nz - 1; iz += 1) for (let ix = 1; ix < nx - 1; ix += 1) {
        const i = iz * nx + ix;
        if (!(nu[i] > 0) || !(h[i] > 0.05)) continue;
        const u = (k: number) => (h[k] > 0.05 ? qx[k] / h[k] : 0);
        const v = (k: number) => (h[k] > 0.05 ? qz[k] / h[k] : 0);
        const ux = (u(i + 1) - u(i - 1)) / (2 * dx);
        const vz = (v(i + nx) - v(i - nx)) / (dz[iz - 1] + dz[iz]);
        const uz = (u(i + nx) - u(i - nx)) / (dz[iz - 1] + dz[iz]);
        const vx = (v(i + 1) - v(i - 1)) / (2 * dx);
        const rate = rho * nu[i] * h[i] * (2 * ux * ux + 2 * vz * vz + (uz + vx) ** 2) * dx * dz[iz];
        if (inStrip[i]) dissipation.strip += rate * 6 * STEP; else dissipation.elsewhere += rate * 6 * STEP;
      }
    }
  }
  if (steps % 600 === 0) {
    const L = thrown.ledger;
    console.log(`t ${time.toFixed(1)} s: stations ${thrown.stations.length}, flying ${thrown.count}, launched ${launches}, landed ${lands}; asked ${L.asked.toFixed(2)} taken ${L.taken.toFixed(2)} m3; wall ${((Date.now() - started) / 1000).toFixed(0)} s`);
  }
}

// ---------------------------------------------------------------- the bars
const q = (v: number[], p: number) => { const s = v.filter(Number.isFinite).sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))] : NaN; };
const f = (v: number, d = 2) => (Number.isFinite(v) ? v.toFixed(d) : '–');
const band = (v: number[], d = 2) => `${f(q(v, 0.5), d)} (5–95 % ${f(q(v, 0.05), d)}–${f(q(v, 0.95), d)}; n ${v.filter(Number.isFinite).length})`;
if (sectionsPath) {
  writeFileSync(sectionsPath, JSON.stringify(sections));
  console.log('Peak intrusion/H, fully weighted stations', lift.size, 'median', q([...lift.values()], 0.5), 'p90', q([...lift.values()], 0.9));
}
const all = [...recs.values()].filter((r) => Number.isFinite(r.throwTime));
console.log(`\n## T6 bars: ${all.length} stations thrown, ${steps} steps of 1/60 s to ${solver.time.toFixed(1)} s; wall ${((Date.now() - started) / 1000).toFixed(0)} s`);

// Lip path.
const landed = all.filter((r) => r.land);
const tdCase = landed.map((r) => (r.land!.t - r.throwTime) / Math.sqrt(r.scale / CASE_H0));
const placeCase = landed.map((r) => r.land!.along / (r.scale / CASE_H0));
const timeOk = tdCase.filter((t) => Math.abs(t - CASE.touchdownBo4000) <= 0.1 || Math.abs(t - CASE.touchdownBo1000) <= 0.1).length;
const placeOk = placeCase.filter((x) => Math.abs(x - CASE.placeBo4000) <= 0.3 || (x >= CASE.placeBo1000 && x <= CASE.placeBo1000 + 0.25 * CASE.reachBo1000)).length;
console.log(`\nLIP PATH (first row to land per station; case seconds and metres at h0 4.5 m, Froude-scaled by each station's h0 ${band(all.map((r) => r.scale))} m)`);
console.log(`  touchdown, s from the station's throw: ${band(tdCase, 3)}; case Bo1000 ${CASE.touchdownBo1000}, Bo4000 ${CASE.touchdownBo4000}; within 0.1 s: ${timeOk} of ${landed.length}`);
console.log(`  landing place along the ray from the drawn (case's) crest at the throw, m: ${band(placeCase)}; Bo4000 ${CASE.placeBo4000} ± 0.3, Bo1000 ${CASE.placeBo1000} to +25 % of its ${CASE.reachBo1000} m reach; within: ${placeOk} of ${landed.length}`);
console.log(`  first landings on a drawn face ${landed.filter((r) => r.land!.face === 1).length}, on the sea ${landed.filter((r) => r.land!.face === 0).length}; the first to land is row ${band(landed.map((r) => r.land!.row), 0)}`);

// Face.
const faceSpans: number[] = [];
const faceAtThrow: number[] = [];
const faceBefore: number[] = [];
for (const r of all) {
  if (r.face.length < 5) continue;
  r.face.sort((a, b) => a[0] - b[0]);
  let longest = 0; let from = NaN;
  for (const [tau, a] of r.face) {
    if (a >= 60) { if (Number.isNaN(from)) from = tau; longest = Math.max(longest, tau - from); } else from = NaN;
  }
  faceSpans.push(longest);
  const near = r.face.reduce((b, e) => (Math.abs(e[0]) < Math.abs(b[0]) ? e : b), r.face[0]);
  faceAtThrow.push(near[1]);
  const before = r.face.filter((e) => e[0] >= -0.6 && e[0] <= -0.4);
  if (before.length) faceBefore.push(before[0][1]);
}
console.log(`\nFACE (the steepest point of the drawn surface the rider meets, crest/throat to toe, along each station's ray; τ −1.6 s to touchdown)`);
console.log(`  longest span at ≥ 60°, s: ${band(faceSpans)}; stations with ≥ 0.5 s: ${faceSpans.filter((v) => v >= 0.5).length} of ${faceSpans.length}`);
console.log(`  steepest at the throw ${band(faceAtThrow, 1)}°; at τ −0.5 s ${band(faceBefore, 1)}°`);

// Tube.
console.log(`\nTUBE at matched stages (the sheet's underside, the drawn root and face; lip_lib's stage and void_polygon)`);
for (let g = 0; g < 3; g += 1) {
  const got = all.map((r) => r.tube[g]).filter((t): t is number[] => !!t);
  const [lo, hi] = CASE.areaBand[g];
  const inArea = got.filter((t) => t[1] >= lo - 0.02 && t[1] <= hi + 0.02).length;
  const [wl0, wl1] = CASE.wlBand[g];
  const inWl = got.filter((t) => t[2] >= wl0 - 0.1 && t[2] <= wl1 + 0.1).length;
  const [t0b, t1b] = CASE.tiltBand[g];
  const inTilt = got.filter((t) => t[3] >= t0b - 5 && t[3] <= t1b + 5).length;
  const mids = all.map((r) => r.tubeMid[g]).filter((t): t is number[] => !!t);
  console.log(`  stage ${CASE.stages[g]}, the rows' mid-line (no thickness; a void's upper bound): reached by ${mids.length}; at τ ${band(mids.map((t) => t[4]))} s; A/H² ${band(mids.map((t) => t[1]), 4)} (${mids.filter((t) => t[1] >= lo - 0.02 && t[1] <= hi + 0.02).length} in)`);
  console.log(`  stage ${CASE.stages[g]}: reached by ${got.length} of ${all.length}; at τ ${band(got.map((t) => t[4]))} s; A/H² ${band(got.map((t) => t[1]), 4)} (band ${lo}–${hi} ± 0.02: ${inArea} in); W/L ${band(got.map((t) => t[2]))} (${wl0}–${wl1} ± 0.1: ${inWl} in); tilt ${band(got.map((t) => t[3]), 1)}° (${t0b}–${t1b} ± 5: ${inTilt} in)`);
}

// Jet water.
const jets = all.filter((r) => r.jet);
const caseOver = (r: Rec) => CASE.overhangLastClean * (r.scale / CASE_H0) ** 2;
const ratio = jets.map((r) => r.jet!.sheet / caseOver(r));
console.log(`\nJET WATER at the case's last clean frame (0.931 s, Froude-scaled), the sheet's water in flight per metre against the case's overhang (${CASE.overhangLastClean} m² at h0 4.5)`);
console.log(`  sheet over case: ${band(ratio)}; within ±20 %: ${ratio.filter((v) => Math.abs(v - 1) <= 0.2).length} of ${ratio.length}; sheet per H² ${band(jets.map((r) => r.jet!.sheet / r.jet!.H ** 2), 4)} (case overhang ${(CASE.overhangLastClean / CASE.hLastClean ** 2).toFixed(4)} H², lip_lib jet ${CASE.jetLibLastClean} H²)`);

// Neighbours: stations whose crests at the throw stand within 0.6 m of each other along the crest (its tangent).
const stair: number[] = []; const relStep: number[] = []; const relStair: number[] = []; const stepPlace: number[] = [];
const cell = new Map<string, Rec[]>();
const gridKey = (x: number, z: number) => `${Math.floor(x)}:${Math.floor(z)}`;
for (const r of landed) { const k = gridKey(r.throwX, r.throwZ); if (!cell.has(k)) cell.set(k, []); cell.get(k)!.push(r); }
const near = (r: Rec) => {
  const out: { r: Rec; t: number }[] = [];
  const tx = r.rayZ; const tz = -r.rayX;
  for (let i = -1; i <= 1; i += 1) for (let j = -1; j <= 1; j += 1) for (const o of cell.get(gridKey(r.throwX + i, r.throwZ + j)) ?? []) {
    if (o === r || Math.abs(o.throwTime - r.throwTime) > 2) continue;
    const dx = o.throwX - r.throwX; const dz = o.throwZ - r.throwZ;
    const t = dx * tx + dz * tz;
    if (Math.abs(t) <= 0.6 && Math.abs(dx * r.rayX + dz * r.rayZ) <= 0.6) out.push({ r: o, t });
  }
  return out;
};
const landAt = (r: Rec) => { const d = r.track[0][1] + r.land!.along - (r.throwX * r.rayX + r.throwZ * r.rayZ); return { x: r.throwX + d * r.rayX, z: r.throwZ + d * r.rayZ }; };
for (const b of landed) {
  const nb = near(b);
  const left = nb.filter((e) => e.t < -0.05).sort((p, q2) => q2.t - p.t)[0];
  const right = nb.filter((e) => e.t > 0.05).sort((p, q2) => p.t - q2.t)[0];
  for (const e of nb) if (e.t > 0.05) {
    stepPlace.push(Math.abs(e.r.land!.along - b.land!.along));
    for (const [row, t] of b.release) { const u = e.r.release.get(row); if (u !== undefined) relStep.push(Math.abs(t - u)); }
  }
  if (!left || !right) continue;
  const pa = landAt(left.r); const pb = landAt(b); const pc = landAt(right.r);
  const lx = pc.x - pa.x; const lz = pc.z - pa.z; const ll = Math.hypot(lx, lz) || 1;
  stair.push(Math.abs(((pb.x - pa.x) * lz - (pb.z - pa.z) * lx) / ll));
  const share = -left.t / (right.t - left.t);
  for (const [row, ta] of left.r.release) {
    const tb = b.release.get(row); const tc = right.r.release.get(row);
    if (tb !== undefined && tc !== undefined) relStair.push(Math.abs(tb - (ta + share * (tc - ta))));
  }
}
console.log(`\nNEIGHBOURS (stations whose crests at the throw stand within 0.6 m along the crest)`);
console.log(`  landing place, the middle of three off its neighbours' line, m: ${band(stair, 3)}; ≤ 0.05 m: ${stair.filter((v) => v <= 0.05).length} of ${stair.length}`);
console.log(`  landing place step between neighbours along the ray, m: ${band(stepPlace, 3)}`);
console.log(`  release time, the middle of three off its neighbours' line for the same row, s: ${band(relStair, 4)}; ≤ 0.02 s: ${relStair.filter((v) => v <= 0.02).length} of ${relStair.length}`);
console.log(`  release-time step between neighbours for the same row (the peel's own), s: ${band(relStep, 4)}`);

// The drawn frame's pace against the case's own crest (diagnostic).
const tracked = all.filter((r) => r.track.length === 2);
const drawnPace = tracked.map((r) => (r.track[1][1] - r.track[0][1]) / (r.track[1][0] - r.track[0][0]));
const seaPace = tracked.map((r) => (r.track[1][2] - r.track[0][2]) / (r.track[1][0] - r.track[0][0]));
const casePace = tracked.map((r) => 6.23 * Math.sqrt(r.scale / CASE_H0));
console.log(`\nTHE DRAWN FRAME (diagnostic): from the throw to 0.8 case-s, along the station's ray at its throw, m/s`);
console.log(`  the drawn crest ${band(drawnPace)}; the sea's crest point ${band(seaPace)}; the case's own crest, Froude-scaled (6.23 m/s at h0 4.5) ${band(casePace)}; drawn over case ${band(drawnPace.map((v, i) => v / casePace[i]))}`);

// The join (provisional bar) and the face crossings' pace.
const joined = all.filter((r) => r.join.length === 3 && r.join.every((j) => Number.isFinite(j[1])) && Number.isFinite(r.join[0][2]) && Number.isFinite(r.join[2][2]));
const gap0 = joined.map((r) => r.join[0][1] - r.join[0][2]);
const gap1 = joined.map((r) => r.join[2][1] - r.join[2][2]);
const change = joined.map((r, i) => Math.abs(gap1[i] - gap0[i]));
const paced = all.filter((r) => r.join.length >= 2 && Number.isFinite(r.join[1][0]));
const seaPaceJ = paced.map((r) => (r.join[1][2] - r.join[0][2]) / (r.join[1][0] - r.join[0][0]));
const drawnPaceJ = paced.map((r) => (r.join[1][1] - r.join[0][1]) / (r.join[1][0] - r.join[0][0]));
console.log(`\nJOIN (provisional): the gap between the drawn and the sea's 0.3 H face crossings along the ray, drawn minus sea, m`);
console.log(`  at the throw ${band(gap0)}; at touchdown ${band(gap1)}; its change |Δ| ${band(change)} (bar: median ≤ 0.25 m); signed change ${band(gap1.map((g, i) => g - gap0[i]))}`);
console.log(`  the crossings' pace from the throw to 0.8 case-s, m/s: sea ${band(seaPaceJ)}; drawn ${band(drawnPaceJ)}`);
console.log(`  the seam at touchdown, the sea above the drawn surface at the drawn toe, m: ${band(all.map((r) => r.seam ?? NaN))}`);

console.log(`  where the rows land against the sea's 0.3 H crossing at that step (water m³; horizontal momentum along the ray, m⁴/s): behind it, on the sea's face and crest, ${f(split.faceW, 1)} / ${f(split.faceM, 1)}; ahead of it ${f(split.aheadW, 1)} / ${f(split.aheadM, 1)}; no crossing read ${f(split.noneW, 1)} / ${f(split.noneM, 1)}; with no station (on the sea) ${f(split.noStationW, 1)} / ${f(split.noStationM, 1)} (speed)`);

// Ledger, energy, cost.
const L = thrown.ledger;
console.log(`\nLEDGER (since the start; every launch and landing checked over the cells it touched)`);
console.log(`  rows ${L.rows}; water asked ${f(L.asked, 3)} m³, taken ${f(L.taken, 3)}, starved ${f(L.starved, 3)} (${f((100 * L.starved) / Math.max(1e-9, L.asked), 2)} %); rows a new station had passed ${L.missedRows} (${f(L.missedWater, 3)} m³)`);
console.log(`  landed ${L.landed} (on the sea, no station: ${L.landedOnSea}), ${f(L.landedWater, 3)} m³; in flight now ${f(thrown.inFlight, 3)} m³`);
console.log(`  horizontal momentum taken: rings ${f(L.ringMomentum, 2)}, thrust's reaction ${f(L.thrustMomentum, 2)} m⁴/s; clamps ${L.clamps} (on x ${L.clampsX}), unplaced ${f(L.unplacedMomentum, 6)} m⁴/s`);
console.log(`  worst |Δsea + Δsheet|: water ${L.worstWater.toExponential(2)} m³, momentum ${L.worstMomentum.toExponential(2)} m⁴/s`);
console.log(`  vertical momentum to the bed at launch ${f(L.verticalToBed, 2)}, to the turbulence at landing ${f(L.verticalToTurbulence, 2)} m⁴/s (stated, not tracked)`);
console.log(`ENERGY: launches changed sea + jet by ${f(L.launchEnergy / 1e3, 1)} kJ in all (${f(L.launchEnergy / Math.max(1, L.rows), 1)} J a row); landings by ${f(L.landingEnergy / 1e3, 1)} kJ; landings that added energy ${L.landingsAddingEnergy} of ${L.landed}`);
console.log(`  the breaking's eddy dissipation over the run: in the open stations' crest strips ${f(dissipation.strip / 1e3, 1)} kJ, elsewhere ${f(dissipation.elsewhere / 1e3, 1)} kJ; the jet's kinetic energy at launch ${f(dissipation.jetKinetic / 1e3, 1)} kJ`);
for (const line of adding) console.log(`  added: ${line}`);
for (const a of thrown.adding) console.log(`  added (ledger): t ${a.time.toFixed(3)} row ${a.row} face ${a.face} age ${a.age.toFixed(3)} s, +${a.energy.toExponential(2)} J of the jet's ${a.jet.toExponential(2)}, volume ${a.volume.toExponential(2)} m³, y − sea ${a.aboveSea.toFixed(4)} m, v (${a.vx.toFixed(2)}, ${a.vy.toFixed(2)}, ${a.vz.toFixed(2)})`);
console.log(`  landings on a drawn surface under the sea's: ${L.landingsUnderSea} (the one-water fix: none); rows not thrown, their root under the sea: ${L.submergedRows} (${f(L.submergedWater, 3)} m³, ${f((100 * L.submergedWater) / Math.max(1e-9, L.asked + L.submergedWater), 2)} % of the table's water)`);
console.log(`SHEET: ${f(sheetStats.triangles / Math.max(1, sheetStats.steps), 0)} triangles a step (most ${sheetStats.most}), points in flight at most ${sheetStats.points}; its build ${f((thrown.sheetMs - sheetMs0) / Math.max(1, sheetStats.steps), 3)} ms a step`);
console.log(`  triangles' longest edge, m: ${band(edges)}; over 1 m ${edges.filter((e) => e > 1).length} of ${edges.length}; thickness, m: ${band(thick)}`);
if (STRIKE) console.log(`STRIKES on a still torso (23 kg, 0.33 m) in the tube: ${strikeLog.impulse.length}; impulse a strike, N·s, ${band(strikeLog.impulse, 1)}; struck mass, kg, ${band(strikeLog.mass, 1)}; Δv a strike, m/s, ${band(strikeLog.dv, 2)}; the ledger's strikes ${L.strikes}, the sheet's momentum they changed ${f(L.strikeMomentum * LIP_CONTACT.density, 0)} N·s, worst |Δsheet − Δpatch| ${L.worstStrike.toExponential(2)} m⁴/s`);
console.log(`COST: the thrown lip ${f((thrown.stepMs - startMs) / steps, 3)} ms a step (mean over ${steps}); the crash in all ${f((sim.crash!.updateMs - crashMs0) / steps, 3)} ms a step; this machine, one process, the probe's own reads excluded`);
console.log(`SEA CREST against the drawn case's at the throw (m above still water): sea ${band(all.flatMap((r) => r.seaCrest))}, drawn ${band(all.flatMap((r) => r.drawnCrest))}`);
if (OUT) writeFileSync(OUT, JSON.stringify({ search: SEARCH, until: UNTIL, steps, ledger: L, recs: all.map((r) => ({ ...r, release: [...r.release] })) }));
