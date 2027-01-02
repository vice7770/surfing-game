/**
 * The Canyon's sea on a strip four metres wide (whole-waves, docs/research/whole-waves-2027-01-01): the game's own solver, tank, floor and breaking rules at
 * one place along the beach, the same all along it, so that two minutes of sea take seconds. One thing at a time can be changed: the feed, the floor, the
 * dispersion over the shelf, the breaking.
 *
 * env: CASES=<json file, a list of cases>, ADDRESS=<the page's switches>, OUT=<folder, optional: each case's water as <name>.json + .bin>
 */
import './stability-location';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { BoussinesqSolver, madsenSorensenWaveNumber } from '../src/wave/BoussinesqSolver';
import { canyonJoin, canyonOnset, canyonRunLineZ, canyonShape, canyonTerraceStart, createSpot } from '../src/wave/Bathymetry';
import { BREAKING_ONSET, edgeHeight, surfZoneSea, tankDepth, tankLayout, type SurfZoneConfig } from '../src/wave/SurfZoneSimulation';
import { SeaState } from '../src/wave/SeaState';
import { SeaStateBoundary } from '../src/wave/SeaStateBoundary';
import { relaxationRamp, stretchedEdges, type RelaxationZone, type WaterTarget } from '../src/wave/ShallowWaterSolver';
import { warmStart } from '../src/wave/warmStart';
import { SEA_SETS, linearWaves, planFirstSet } from '../src/wave/seaSets';
import { solitaryShape } from '../src/wave/steadyWave';
import { groupSpeed } from '../src/wave/dispersion';
import { WholeSea, shapeOf, wholeSeaOf } from '../src/wave/wholeSea';
import { configOf } from './timing-ride';

export interface LaneCase {
  name: string;
  swell?: 'small' | 'medium' | 'big';
  seed?: number;
  seconds?: number;
  /** Seconds of sea before the recording. */
  spinUp?: number;
  /** Where along the beach the strip's floor and rules are taken, x, m (105: where the surfer waits; 50: the reef). */
  x?: number;
  /**
   * 'sea': the page's own sea in sets, as today. 'sine': one regular train of height `height` and period `period`, linear, as the test wave. 'steady': the same train of
   * waves that keep their form, side by side, its mean at the still water. 'pulses': `pulses` [time at the zone's inner edge, height] of the same kind.
   */
  feed?: 'sea' | 'sine' | 'steady' | 'pulses' | 'back' | 'whole';
  /** With 'back': the clean train (of `height` and `period`) is wanted at this z; it is run out to sea from there and its record at the edge fed turned round in time. */
  wantedAt?: number;
  height?: number;
  period?: number;
  pulses?: [number, number][];
  /** With 'whole': these waves [time at the surfer, height there, and how much higher the same shape is fed (1)] in place of the sea's. */
  list?: [number, number, number?][];
  /** With 'steady' and 'pulses': how wide the waves are against the form that lasts (1). */
  width?: number;
  /** The floor: the tank's edge depth, where the zone ends and the blend's length; `plain`: a level floor this deep from the blend's end to the beach's foot; `flatTo`: level until this z. */
  edge?: number;
  zoneInner?: number;
  zoneLength?: number;
  blend?: number;
  /** In place of the terrace: points [z, depth], straight lines between them; the beach follows from the last one. */
  floor?: [number, number][];
  /** 'none': nothing breaks anywhere but on the beach (z > -40); 'rule': as the game. */
  breaking?: 'rule' | 'none';
  /** Shallow water without dispersion from this z to the beach, m. */
  plainFrom?: number;
  dispersion?: boolean;
  fine?: number;
  components?: number;
  manning?: number;
}

/** Columns along the beach: the strip's water runs square to it, so one is as good as any (checked against four). */
const NX = Number(process.env.COLUMNS_ALONG ?? 1);
const STEP = 1 / 60;
const rideStartOut = (config: SurfZoneConfig): number => canyonTerraceStart(config.significantHeight).out;
export const GAUGES = [-380, -340, -300, -260, -225, -200, -170, -145, -120, -90] as const;

/** The sea's parts at one place on a floor that only changes across shore: as `transformedSea`, without a tank. */
export function seaAtPlace(sea: SeaState, depthAt: (z: number) => number, referenceZ: number, place: { x: number; z: number }): { omega: Float64Array; amplitude: Float64Array; phase: Float64Array } {
  const count = sea.components.length, omega = new Float64Array(count), amplitude = new Float64Array(count), phase = new Float64Array(count);
  const steps = Math.max(1, Math.ceil(place.z - referenceZ)), step = (place.z - referenceZ) / steps;
  sea.components.forEach((c, i) => {
    const flux = groupSpeed(sea.waveNumberAt, c.omega, sea.depth) * (c.kz / c.k);
    let before = c.kz, turned = c.kx * place.x + c.kz * referenceZ + c.phase, last = flux;
    for (let n = 1; n <= steps; n += 1) {
      const depth = depthAt(referenceZ + n * step), k = sea.waveNumberAt(c.omega, depth), kz = Math.sqrt(Math.max(0, k * k - c.kx * c.kx));
      turned += 0.5 * (before + kz) * step;
      before = kz;
      if (n === steps) last = groupSpeed(sea.waveNumberAt, c.omega, depth) * (kz / k);
    }
    omega[i] = c.omega;
    amplitude[i] = c.kz > 0 ? c.amplitude * Math.sqrt(flux / Math.max(1e-6, last)) : 0;
    phase[i] = turned;
  });
  return { omega, amplitude, phase };
}

/** The crests at one place, in time: each local top that rises `least` or more over the lowest water since the top before it, and falls as much after it. */
export function tops(t: readonly number[], eta: ArrayLike<number>, least: number): { t: number; top: number; rise: number }[] {
  const out: { t: number; top: number; rise: number }[] = [];
  let low = eta[0], high = eta[0], at = 0, rising = false;
  for (let i = 1; i < t.length; i += 1) {
    const e = eta[i];
    if (!rising) {
      if (e < low) low = e;
      else if (e - low >= least) { rising = true; high = e; at = i; }
    } else if (e > high) { high = e; at = i; } else if (high - e >= least) {
      out.push({ t: t[at], top: high, rise: high - low });
      rising = false;
      low = e;
    }
  }
  return out;
}

export interface Seconds { good: number; withSecond: number; behind: [number, number][]; ahead: [number, number][]; heights: number[] }

/** Good waves at a place, and the highest other crest within half a period behind each and ahead of it: [its front's height over the good wave's, seconds]. */
export function seconds(t: readonly number[], eta: ArrayLike<number>, period: number, good: number, least: number): Seconds {
  const all = tops(t, eta, least), out: Seconds = { good: 0, withSecond: 0, behind: [], ahead: [], heights: [] };
  const lowest = (from: number, to: number) => { let low = Infinity; for (let i = 0; i < t.length; i += 1) if (t[i] >= from && t[i] <= to) low = Math.min(low, eta[i]); return low; };
  for (const main of all) {
    if (main.t - period / 2 < t[0] || main.t + period / 2 > t[t.length - 1]) continue;
    const height = main.top - lowest(main.t - period / 2, main.t);
    if (height < good || all.some((o) => o !== main && Math.abs(o.t - main.t) <= period / 2 && o.top > main.top)) continue;
    const near = (from: number, to: number): [number, number] => {
      let best: [number, number] = [0, 0];
      for (const o of all) {
        if (o === main || o.t < from || o.t > to) continue;
        const rise = o.top - lowest(o.t < main.t ? o.t - period / 2 : main.t, o.t);
        if (rise / height > best[0]) best = [rise / height, o.t - main.t];
      }
      return best;
    };
    const behind = near(main.t, main.t + period / 2), ahead = near(main.t - period / 2, main.t);
    out.good += 1; out.heights.push(height); out.behind.push(behind); out.ahead.push(ahead);
    if (Math.max(behind[0], ahead[0]) > 0.2) out.withSecond += 1;
  }
  return out;
}

/** Crests over place and time: those that run 12 m or more, and how many of them end in another one. `eta[n][k]`: surface at times[n], z0 + k. */
export function crestPaths(times: readonly number[], eta: readonly Float32Array[], z0: number, still: ArrayLike<number>, prominence: number, to = -60): { paths: { t: number; z: number }[][]; merged: { t: number; z: number }[] } {
  const live: { t: number; z: number }[][] = [], done: { t: number; z: number }[][] = [];
  for (let n = 0; n < times.length; n += 1) {
    const h = eta[n], found: number[] = [];
    for (let k = 2; k < h.length - 2; k += 1) {
      if (!(h[k] >= h[k - 1] && h[k] > h[k + 1]) || still[k] + h[k] < 0.3 || z0 + k > to) continue;
      let l = h[k], r = h[k], a = k - 1, b = k + 1;
      while (a >= 0 && h[a] <= h[k]) { l = Math.min(l, h[a]); a -= 1; }
      while (b < h.length && h[b] <= h[k]) { r = Math.min(r, h[b]); b += 1; }
      if (h[k] - Math.max(l, r) >= prominence) found.push(k);
    }
    const used = new Set<number>();
    for (const path of [...live].sort((p, q) => q[q.length - 1].z - p[p.length - 1].z)) {
      const last = path[path.length - 1], back = path[Math.max(0, path.length - 4)], v = path.length < 4 ? 7 : (last.z - back.z) / (last.t - back.t), since = times[n] - last.t;
      let best = -1, off = 2.6 + 1.2 * since;
      for (const k of found) if (!used.has(k) && Math.abs(z0 + k - last.z - v * since) <= off) { off = Math.abs(z0 + k - last.z - v * since); best = k; }
      if (best >= 0) { used.add(best); path.push({ t: times[n], z: z0 + best }); }
    }
    for (const path of [...live]) if (times[n] - path[path.length - 1].t > 0.85) { live.splice(live.indexOf(path), 1); done.push(path); }
    for (const k of found) if (!used.has(k)) live.push([{ t: times[n], z: z0 + k }]);
  }
  const paths = [...done, ...live].filter((p) => p[p.length - 1].z - p[0].z > 12), merged: { t: number; z: number }[] = [], end = times[times.length - 1];
  for (const p of paths) {
    const last = p[p.length - 1];
    if (last.t > end - 2 || last.z > to - 4) continue;
    if (paths.some((o) => {
      if (o === p || o[0].t > last.t || o[o.length - 1].t < last.t) return false;
      let near = Infinity;
      for (const q of o) if (Math.abs(q.t - last.t) < 0.3) near = Math.min(near, Math.abs(q.z - last.z));
      return near < 14;
    })) merged.push(last);
  }
  return { paths, merged };
}

/** Waves that keep their form, one behind the other at the speed of each, over the relaxation zone. */
class PulseFeed implements RelaxationZone {
  private readonly waves: { at: number; speed: number; step: number; eta: Float64Array; width: number }[];
  private readonly rest: number;
  constructor(readonly weights: Float64Array, pulses: readonly [number, number][], depth: number, private readonly inner: number, width: number, rest: number) {
    this.waves = pulses.map(([at, height]) => ({ at, width, ...solitaryShape(height, depth) }));
    this.rest = rest;
  }
  surface(z: number, t: number): { eta: number; q: number } {
    let eta = 0, q = 0;
    for (const w of this.waves) {
      const away = Math.abs(z - this.inner - w.speed * (t - w.at)) / (w.width * w.step), i = Math.floor(away);
      if (i + 1 >= w.eta.length) continue;
      const e = w.eta[i] + (w.eta[i + 1] - w.eta[i]) * (away - i);
      eta += e;
      q += w.speed * e;
    }
    return { eta: eta - this.rest, q: q - this.restFlow };
  }
  restFlow = 0;
  target(_x: number, z: number, t: number, out: WaterTarget): void {
    const s = this.surface(z, t);
    out.eta = s.eta; out.qx = 0; out.qz = s.q;
  }
}

/**
 * The wanted train run backwards: waves that keep their form on the depth at `at` start there and run OUT to sea over the same floor, and what passes the zone's rows is
 * written down. Turned round in time it is the feed that brings the train to `at` whole: without breaking and friction the sea's equations know no direction of time.
 */
function backwardFeed(weights: Float64Array, rows: Float64Array, depthAt: (x: number, z: number) => number, at: number, height: number, period: number, width: number, seconds: number): RelaxationZone {
  const depth = depthAt(0, at), length = 90, sea = -900, zEdges = Float64Array.from({ length: at + length - sea + 1 }, (_, i) => sea + i);
  const out = new BoussinesqSolver({ nx: 1, xMin: -0.5, dx: 1, xBoundary: 'periodic', zEdges }, (x, z) => depthAt(x, Math.min(z, at)), { sharpCrests: true, manning: 0 });
  const shape = solitaryShape(height, depth);
  let mass = 0;
  for (let i = 0; i < shape.eta.length; i += 1) mass += (i ? 2 : 1) * shape.eta[i] * shape.step * width;
  const rest = mass / shape.speed / period, pulses = Array.from({ length: Math.ceil(seconds / period) + 4 }, (_, i): [number, number] => [i * period, height]);
  // The same train, its way turned: it enters at the beach's end of the strip and runs to −z.
  const train = new PulseFeed(new Float64Array(0), pulses, depth - rest, 0, width, rest);
  train.restFlow = rest * shape.speed;
  const inWeights = new Float64Array(out.nz), sponge = new Float64Array(out.nz);
  for (let iz = 0; iz < out.nz; iz += 1) {
    inWeights[iz] = relaxationRamp((out.zCenters[iz] - at) / length);
    sponge[iz] = out.zCenters[iz] < sea + 250 ? 0.2 * relaxationRamp((sea + 250 - out.zCenters[iz]) / 250) : 0;
  }
  out.addRelaxationZone({ weights: inWeights, target: (_x, z, t, o) => { const s = train.surface(at - z, t); o.eta = s.eta; o.qx = 0; o.qz = -s.q; } });
  out.addRelaxationZone({ weights: sponge, target: (_x, _z, _t, o) => { o.eta = 0; o.qx = 0; o.qz = 0; } });
  const every = 0.1, steps = Math.ceil(seconds / every), eta = new Float32Array((steps + 1) * rows.length), q = new Float32Array((steps + 1) * rows.length);
  const write = (n: number) => rows.forEach((z, r) => {
    const f = Math.max(0, z - out.zCenters[0]), i = Math.min(out.nz - 2, Math.floor(f)), part = f - i;
    eta[n * rows.length + r] = (1 - part) * out.surfaceAt(i) + part * out.surfaceAt(i + 1);
    q[n * rows.length + r] = (1 - part) * out.qz[i] + part * out.qz[i + 1];
  });
  write(0);
  for (let n = 1; n <= steps; n += 1) { out.step(every); write(n); }
  return { weights, target: (_x, _z, t, o, index) => {
    const back = Math.min(steps - 1e-6, Math.max(0, (seconds - t) / every)), n = Math.floor(back), part = back - n, r = Math.floor(index / NX), a = n * rows.length + r, b = a + rows.length;
    o.eta = (1 - part) * eta[a] + part * eta[b]; o.qx = 0; o.qz = -((1 - part) * q[a] + part * q[b]);
  } };
}

export function runLane(c: LaneCase, address: string): { summary: Record<string, unknown>; lines: string[]; water: { times: number[]; eta: Float32Array[]; still: number[]; z0: number } } {
  const swell = c.swell ?? 'big', seconds_ = c.seconds ?? 150;
  const config = { ...(configOf(address, swell as 'medium' | 'big', c.seed ?? 118) as SurfZoneConfig), ...(c.components ? { componentCount: c.components } : {}) };
  const X = c.x ?? 105, spot = createSpot('canyon', config.seed, { canyonBed: config.canyonBed, canyonMiddle: config.canyonMiddle, canyonLine: config.canyonLine, canyonHeight: config.significantHeight });
  const shape = canyonShape(config.canyonBed, config.canyonMiddle, config.canyonLine, config.significantHeight), today = tankLayout(config);
  const zoneInner = c.zoneInner ?? today.zoneInner, tank = { ...today, zoneInner, offshore: zoneInner - (c.zoneLength ?? today.zoneInner - today.offshore), blendEnd: zoneInner + (c.blend ?? today.blendEnd - today.zoneInner), fineFrom: zoneInner, edgeDepth: c.edge ?? today.edgeDepth };
  const points = c.floor;
  const own = points ? { name: 'canyon' as const, depthAt: (_x: number, z: number) => {
    if (z <= points[0][0]) return points[0][1];
    for (let i = 1; i < points.length; i += 1) if (z <= points[i][0]) return points[i - 1][1] + ((points[i][1] - points[i - 1][1]) * (z - points[i - 1][0])) / (points[i][0] - points[i - 1][0]);
    const [z1, d1] = points[points.length - 1];
    return z < 0 ? (d1 * z) / z1 : -z * 0.06;
  } } : spot;
  const depthAt = (_x: number, z: number) => tankDepth(own, tank.edgeDepth, X, z, tank);
  const onset = BREAKING_ONSET.canyon, free = c.breaking !== 'none';
  const solver = new BoussinesqSolver(
    { nx: NX, xMin: -NX / 2, dx: 1, xBoundary: 'periodic', zEdges: stretchedEdges(tank.offshore, tank.shore, tank.fineFrom, c.fine ?? 1, 4) }, depthAt,
    { waterLevel: config.tide, sharpCrests: true, dispersion: c.dispersion ?? true, ...(c.manning !== undefined ? { manning: c.manning } : {}),
      breaking: { onset, diagonalJoin: shape.ageJoin, onsetAt: (_x, z) => canyonOnset(X, z, onset, shape), joinAt: (_x, z) => canyonJoin(X, z, shape.ageJoin, shape) } },
  );
  const line = canyonRunLineZ(X, shape.day);
  for (let iz = 0; iz < solver.nz; iz += 1) for (let ix = 0; ix < solver.nx; ix += 1) {
    const cell = iz * solver.nx + ix, z = solver.zCenters[iz];
    if (z >= zoneInner && solver.restLevel - solver.bed[cell] > 0.5 && z < (free ? line : -40)) solver.holdBreak(cell, true);
  }
  const T = c.period ?? config.peakPeriod, sea = surfZoneSea(config), depth = tank.edgeDepth + config.tide, spinUp = c.spinUp ?? (c.feed === undefined || c.feed === 'sea' || c.feed === 'whole' ? 2 : 6) * T;
  const weights = solver.zoneWeightsAlongZ(tank.zoneInner, tank.offshore);
  // The linear sea's waves at the surfer's place, in the strip's own time: what each wave of the water is laid beside.
  const linearHere = (sea: SeaState, place: { x: number; z: number }, from: number, long: number) => {
    const parts = seaAtPlace(sea, (z) => depthAt(0, z), tank.zoneInner, place);
    return linearWaves(parts.omega, parts.amplitude, parts.phase, from - 20, from + long).map((w) => [w.crest - from, w.height]);
  };
  let extra: Record<string, unknown> = {};
  const feed = c.feed ?? 'sea';
  // A train's height is given 5 m deep, as the swells are, and taken to the edge by linear theory as the game does.
  const H = (c.height ?? config.significantHeight) * (edgeHeight({ ...config, peakPeriod: T }, tank.edgeDepth) / config.significantHeight);
  let offset = 0;
  if (feed === 'sea') {
    // The moment the page would begin this sea at, so a strip can be laid beside a recording of the whole map.
    offset = planFirstSet(solver, sea, { x: 0, z: -rideStartOut(config) }, tank.zoneInner, config.peakPeriod, spinUp).warmStartSeaTime;
    warmStart(solver, sea, { referenceZ: tank.zoneInner, seaTime: offset });
    solver.addRelaxationZone(new SeaStateBoundary(solver, sea, weights, offset));
    extra = { linear: linearHere(sea, { x: 0, z: -rideStartOut(config) }, offset + spinUp, seconds_), place: -rideStartOut(config) };
  } else if (feed === 'whole') {
    const place = { x: 0, z: -rideStartOut(config) };
    let whole = wholeSeaOf(sea, (z) => depthAt(0, z), tank.zoneInner, tank.zoneInner - tank.offshore, place, config.peakPeriod, config.significantHeight, config.seaSets === 'on');
    offset = planFirstSet(solver, sea, place, tank.zoneInner, config.peakPeriod, spinUp, (from, to) => whole.arriving(from, to)).warmStartSeaTime;
    if (c.list) {
      offset = 0;
      const list = c.list, shapes = list.map(([at, h, much = 1], i) => shapeOf(h, config.significantHeight, SEA_SETS.pace * config.peakPeriod, [at - (list[i - 1]?.[0] ?? -1e3), (list[i + 1]?.[0] ?? 1e3) - at], much));
      whole = new WholeSea(c.list.map(([at, height, much = 1], i) => ({ at: at + spinUp - shapes[i].way, way: shapes[i].way, height: much * height, speed: shapes[i].speed })), shapes, 1e6, tank.zoneInner, depth, tank.zoneInner - tank.offshore);
    }
    whole.fill(solver, sea, offset, (z) => depthAt(0, z));
    solver.addRelaxationZone(new SeaStateBoundary(solver, sea, weights, offset, whole));
    extra = { linear: linearHere(sea, place, offset + spinUp, seconds_), fed: whole.between(offset + spinUp - 40, offset + spinUp + seconds_).map(([i, at]) => [at + whole.waves[i].way - offset - spinUp, whole.waves[i].height]).sort((p, q) => p[0] - q[0]), place: place.z };
  } else if (feed === 'sine') {
    const omega = (2 * Math.PI) / T;
    const train = new SeaState([{ amplitude: H / 2, omega, direction: 0, phase: 0 }], depth, madsenSorensenWaveNumber);
    warmStart(solver, train, { referenceZ: tank.zoneInner, seaTime: 0 });
    solver.addRelaxationZone(new SeaStateBoundary(solver, train, weights, 0));
  } else if (feed === 'back') {
    let zoneRows = 0;
    while (weights[zoneRows * NX] > 0) zoneRows += 1;
    solver.addRelaxationZone(backwardFeed(weights, solver.zCenters.slice(0, zoneRows), depthAt, c.wantedAt ?? -225, c.height ?? config.significantHeight, T, c.width ?? 1, spinUp + seconds_ + 3 * T));
  } else {
    const pulses: [number, number][] = feed === 'steady' ? Array.from({ length: Math.ceil((spinUp + seconds_) / T) + 3 }, (_, i) => [i * T, H]) : c.pulses!.map(([at, h]) => [at + spinUp, h]);
    const shapes = solitaryShape(H, depth), width = c.width ?? 1;
    let mass = 0;
    for (let i = 0; i < shapes.eta.length; i += 1) mass += (i ? 2 : 1) * shapes.eta[i] * shapes.step * width;
    const rest = feed === 'steady' ? mass / shapes.speed / T : 0;
    const zone = new PulseFeed(weights, pulses, depth - rest, tank.zoneInner, width, rest);
    zone.restFlow = feed === 'steady' ? rest * shapes.speed : 0;
    solver.addRelaxationZone(zone);
  }
  if (c.plainFrom !== undefined) for (let iz = 0; iz < solver.nz; iz += 1) if (solver.zCenters[iz] >= c.plainFrom) for (let ix = 0; ix < NX; ix += 1) solver.plungeHold[iz * NX + ix] = 1e9;
  const z0 = -470, size = 451, rows = Array.from({ length: size }, (_, k) => {
    let r = 0;
    while (r < solver.nz - 2 && solver.zCenters[r + 1] < z0 + k) r += 1;
    const part = (z0 + k - solver.zCenters[r]) / (solver.zCenters[r + 1] - solver.zCenters[r]);
    return { r, part: Math.min(1, Math.max(0, part)) };
  });
  const surface = ({ r, part }: { r: number; part: number }) => (1 - part) * solver.surfaceAt(r * NX) + part * solver.surfaceAt((r + 1) * NX) - solver.restLevel;
  const times: number[] = [], eta: Float32Array[] = [], gaugeT: number[] = [], gauge = GAUGES.map(() => [] as number[]);
  const still = rows.map(({ r, part }) => solver.restLevel - ((1 - part) * solver.bed[r * NX] + part * solver.bed[(r + 1) * NX]));
  let tick = 0;
  const wall = Date.now(), skip = Math.round(spinUp / STEP), all = skip + Math.round(seconds_ / STEP);
  for (; tick < all; tick += 1) {
    solver.step(STEP);
    const since = tick - skip;
    if (since < 0) continue;
    if (since % 3 === 0) { gaugeT.push(since * STEP); GAUGES.forEach((z, g) => gauge[g].push(surface(rows[z - z0]))); }
    if (since % 12 === 0) { times.push(since * STEP); eta.push(Float32Array.from(rows, surface)); }
  }
  const hs = feed === 'sea' || feed === 'whole' ? config.significantHeight : c.height ?? config.significantHeight, least = 0.05 * hs;
  const lines = [`## ${c.name}: ${swell} ${feed}${feed === 'sea' || feed === 'whole' ? ` seed ${config.seed}` : ` H ${hs} T ${T}`}, edge ${tank.edgeDepth} m at z ${tank.zoneInner}, line ${line.toFixed(0)}, ${((Date.now() - wall) / 1000).toFixed(1)} s of computer`];
  const middle = (v: number[]) => (v.length ? [...v].sort((a, b) => a - b)[Math.floor((v.length - 1) / 2)] : 0), summary: Record<string, unknown> = { ...c, ...extra };
  GAUGES.forEach((z, g) => {
    const good = 0.6 * hs, s = seconds(gaugeT, gauge[g], T, good, least), every = tops(gaugeT, gauge[g], least);
    const show = (v: [number, number][]) => { const r = v.map((p) => p[0]); return `${middle(r).toFixed(2)} (most ${Math.max(0, ...r).toFixed(2)}) at ${middle(v.filter((p) => p[0] > 0).map((p) => p[1])).toFixed(1)} s`; };
    lines.push(`  z ${z} ${still[z - z0].toFixed(1)} m deep: crests ${every.length}, good ${s.good}, height ${middle(s.heights).toFixed(2)} (most ${Math.max(0, ...s.heights).toFixed(2)}), with a second over 0.2: ${s.withSecond} | behind ${show(s.behind)} | ahead ${show(s.ahead)}`);
    summary[`z${z}`] = { crests: every.length, good: s.good, height: middle(s.heights), most: Math.max(0, ...s.heights), withSecond: s.withSecond, behind: s.behind, ahead: s.ahead, heights: s.heights };
  });
  const at4 = [-300, -225, -170, -120].map((z) => {
    const g = summary[`z${z}`] as { good: number; height: number; withSecond: number; behind: [number, number][]; ahead: [number, number][] };
    const r = g.behind.map((p) => p[0]), lag = middle(g.behind.filter((p) => p[0] > 0).map((p) => p[1]));
    return `${g.height.toFixed(2)} m ${middle(r).toFixed(2)}${lag ? ` +${lag.toFixed(1)}s` : ''} ${g.withSecond}/${g.good}`;
  });
  const run = crestPaths(times, eta, z0, still, hs > 2 ? 0.3 : hs > 1.2 ? 0.2 : 0.12), front = run.merged.filter((m) => m.z < line);
  lines.push(`= ${c.name} | ${at4.join(' | ')} | over ${run.merged.length}`);
  lines.push(`  crests that run: ${run.paths.length}, born on the way: ${run.paths.filter((p) => p[0].z > tank.zoneInner + 10 && p[0].t > 3).length}, run over by another: ${run.merged.length}, before the white's line: ${front.length} at z ${front.map((m) => m.z).sort((a, b) => a - b).join(' ')}`);
  summary.merged = run.merged; summary.born = run.paths.filter((p) => p[0].z > tank.zoneInner + 10 && p[0].t > 3).map((p) => p[0]); summary.paths = run.paths.length;
  return { summary, lines, water: { times, eta, still, z0 } };
}

const env = process.env;
if (env.CASES) {
  const address = readFileSync(env.ADDRESS!, 'utf8').trim(), cases = JSON.parse(readFileSync(env.CASES, 'utf8')) as LaneCase[];
  if (env.OUT) mkdirSync(env.OUT, { recursive: true });
  for (const c of cases) {
    const { summary, lines, water } = runLane(c, address);
    console.log(lines.join('\n'));
    if (!env.OUT) continue;
    const H = new Int16Array(water.times.length * water.still.length);
    water.eta.forEach((row, n) => row.forEach((e, k) => { H[n * row.length + k] = Math.max(-32767, Math.min(32767, Math.round(e * 5000))); }));
    writeFileSync(`${env.OUT}/${c.name}.bin`, new Uint8Array(H.buffer));
    writeFileSync(`${env.OUT}/${c.name}.json`, JSON.stringify({ ...summary, times: water.times, still: water.still, z0: water.z0, depthCount: water.still.length }));
  }
}
