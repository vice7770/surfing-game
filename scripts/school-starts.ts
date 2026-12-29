/** Surf School's recorded CPU sea. All changes to starts stay in memory. */
import './stability-location';
import { readFileSync, writeFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import { DEFAULT_PHYSICAL_SETTINGS, surfZoneConfigFor } from '../src/game/PhysicalMode';
import { defaultSettings } from '../src/game/Settings';
import { lessonConfig, recordedStart, schoolWave, startPlacement, type LessonStart } from '../src/game/school/lessonWave';
import type { RiderPlacement } from '../src/physics/RideSession';
import { WaveFrameGauge } from '../src/physics/waveFrame';
import { POOL_EDGE_HEIGHT, regularSignificantHeight } from '../src/wave/pool';
import { SURF_ZONE_STEP as dt, SurfZoneRunner } from '../src/wave/SurfZoneRunner';
import { decodeSurfZoneState, encodeSurfZoneState, type SurfZoneState } from '../src/wave/surfZoneState';

const meta = /name="breakline-switches"\s+content="([^"]*)"/.exec(readFileSync('index.html', 'utf8'));
if (!meta) throw new Error('Missing breakline-switches in index.html');
export const switches = meta[1].trim().split(/\s+/);
Object.assign(globalThis, { location: { search: '?' + switches.join('&') } });
export const settings = defaultSettings();
const { stance, slowBoard, quickHands } = settings.gameplay;
export const player = { stance, slowBoard, quickHands, seesWhite: switches.includes('bodyMoves=clips') };
const wave = schoolWave();
const config = surfZoneConfigFor({
  ...DEFAULT_PHYSICAL_SETTINGS, spot: wave.config.spot, stage: wave.stage, compute: 'auto',
  source: 'practice', tide: wave.config.tide, windSpeed: wave.config.windSpeed,
}, wave.config.seed, false, { ...lessonConfig(wave), compute: 'cpu' });

const recordings = new Map<string, SurfZoneState>();
function recording(start: LessonStart): SurfZoneState {
  const asset = wave.assets[recordedStart(start)];
  // decodeSurfZoneState needs Uint8Array.slice (a copy), not Buffer.slice (a view).
  if (!recordings.has(asset)) recordings.set(asset, decodeSurfZoneState(new Uint8Array(inflateSync(readFileSync('public/' + asset)))));
  return recordings.get(asset)!;
}

type Size = 'medium' | 'small';
type Moment = { size: Size; offset: number };
export type Sea = { size: Size; state: SurfZoneState };
type Point = { along: number; face: number; angle: number; speed: number };
export type Start = Moment & Point & { placement: RiderPlacement };
const pool = (size: Size) => size === 'medium' ? config :
  { ...config, significantHeight: regularSignificantHeight(POOL_EDGE_HEIGHT.small) };
const clock = (s: SurfZoneState) => s.solverTime + s.seaTimeOffset;
const earliest = -1.5;
let small: SurfZoneState | undefined;

// A recorded start rounds the fields to float32. Make that same round trip for
// a shifted moment too. The earlier Medium sea comes from the same catch.
export function seaAt({ size, offset }: Moment): Sea {
  const pocket = recording('pocket');
  if (size === 'medium' && !offset) return { size, state: pocket };
  if (size === 'small' && !small) {
    const source = new SurfZoneRunner({ ...pool(size), spinUpPeriods: 2, startSeaTime: clock(pocket) + earliest });
    small = source.simulation.exportState();
  }
  const state = size === 'small' ? small! : offset < 0 ? recording('caught') : pocket;
  const steps = Math.round((clock(pocket) + offset - clock(state)) / dt);
  if (steps < 0) throw new Error('No earlier sea for this offset');
  const { simulation } = new SurfZoneRunner(pool(size));
  simulation.importState(state);
  for (let i = 0; i < steps; i++) simulation.step(dt);
  return { size, state: decodeSurfZoneState(encodeSurfZoneState(simulation.exportState())) };
}

const idle = { ...player, paddle: false, popUp: false, steer: 0, retry: false, pocketReflex: false };
export function placed(start: LessonStart, alternative?: { sea: Sea; placement: RiderPlacement }) {
  const runner = new SurfZoneRunner(alternative ? pool(alternative.sea.size) : config, { rider: true, ...player });
  runner.setSprayEnabled(false);
  runner.simulation.importState(alternative?.sea.state ?? recording(start));
  runner.advance(1, { ...idle, place: alternative?.placement ?? startPlacement(wave, start) });
  return runner;
}

/** Find the curl as the gauge sees it from the right arm. Follow its crest
 * toward +x. At each station solve for the target height on the shore side.
 * Positive angles point shoreward from the local crest tangent. */
function layout(moment: Moment, sea: Sea) {
  const { water, simulation } = new SurfZoneRunner(pool(sea.size));
  simulation.importState(sea.state);
  simulation.step(dt); // The placement step advances water first.
  const gauge = new WaveFrameGauge();
  const zero = { x: 0, y: 0, z: 0 };
  const measure = (x: number, z: number) => gauge.update(water, { x, y: 0, z }, zero, 0, 0);
  const reference = wave.placements.pocket;
  const near = reference.z + 4 * moment.offset;
  const anchor = reference.x + 2 * moment.offset;
  let origin = NaN;
  for (let d = 0; d <= 20 && !Number.isFinite(origin); d++) {
    for (const x of [anchor + d, anchor - d]) {
      const w = measure(x, near);
      if (w.valid && Number.isFinite(w.curlDistance)) {
        origin = x + w.curlSide * w.curlDistance;
        break;
      }
    }
  }
  if (!Number.isFinite(origin)) return undefined;
  const crest = (x: number) => near - measure(x, near).aheadOfCrest;
  const tangent = (x: number) => Math.atan2(2, crest(x + 1) - crest(x - 1));
  return (point: Point): Start | undefined => {
    let x = origin;
    const steps = Math.ceil(Math.abs(point.along) * 2);
    for (let i = 0; i < steps; i++) x += Math.sin(tangent(x)) * point.along / steps;
    let lo = crest(x), hi = lo;
    while (hi - lo < 15 && measure(x, hi).faceFraction > point.face) hi += 0.25;
    lo = hi - 0.25;
    for (let i = 0; i < 12; i++) {
      const z = (lo + hi) / 2;
      if (measure(x, z).faceFraction > point.face) lo = z;
      else hi = z;
    }
    const z = (lo + hi) / 2;
    const w = measure(x, z);
    if (!w.valid || w.aheadOfCrest < 0 || Math.abs(w.faceFraction - point.face) > 0.04) {
      return undefined;
    }
    const heading = tangent(x) - point.angle * Math.PI / 180;
    return { ...moment, ...point, placement: { x, z, heading, speed: point.speed, phase: 'standing' } };
  };
}

export function idleRide(start: Start, sea: Sea) {
  const runner = placed('pocket', { sea, placement: start.placement });
  let first: { t: number; reason: string } | undefined;
  const wave = runner.waveFrame!;
  const initial = { face: wave.faceFraction, curl: wave.curlDistance, speed: wave.speedOverGround };
  let good = 0;
  for (let step = 0; ; step++) {
    const session = runner.session!;
    const w = runner.waveFrame!;
    const t = step * dt;
    if (session.phase !== 'standing' || step >= Math.round(12 / dt)) {
      return { start, initial, stood: t, continuous: first?.t ?? t, good: good * dt, left: first?.reason,
        end: session.phase === 'standing' ? 'limit' : session.separation ?? session.phase };
    }
    const reason = !w.valid || w.aheadOfCrest < 0 ? 'off wave' : w.faceFraction < 0.25 ? 'low'
      : w.faceFraction > 0.85 ? 'high' : w.speedOverGround < 5 ? 'slow' : w.curlDistance > 10 ? 'curl' : '';
    if (reason) first ??= { t, reason };
    else good++;
    runner.advance(1, idle);
  }
}
type Trial = ReturnType<typeof idleRide>;
type Batch = (starts: Start[], sea: Sea) => Promise<Trial[]>;

// Cross every level at the original time. At each shifted time the two
// passes cover every pair of levels on any two axes twice (18 rides).
function grid(offset: number): Point[] {
  const points: Point[] = [];
  const angles = [0, 25, 50], speeds = [6, 8, 10];
  for (const [i, along] of [0, 5, 10].entries()) for (const [j, face] of [0.3, 0.55, 0.8].entries()) {
    if (offset === 0) {
      for (const angle of angles) for (const speed of speeds) points.push({ along, face, angle, speed });
    } else {
      for (const pass of [0, 1]) {
        const angle = angles[(i + j + pass) % 3];
        const speed = speeds[(i + 2 * j + pass) % 3];
        points.push({ along, face, angle, speed });
      }
    }
  }
  return points;
}

/** Fill the gaps around the longest uninterrupted ride on each size.
 * At an edge of the search, put both extra levels on the inside. */
function refine(best: Point): Point[] {
  const levels = (value: number, step: number, low: number, high: number) => {
    const mid = Math.max(low + step, Math.min(high - step, value));
    return [mid - step, mid, mid + step].map(n => Number(n.toFixed(3)));
  };
  const points: Point[] = [];
  for (const along of levels(best.along, 1.5, 0, 10)) for (const face of levels(best.face, 0.1, 0.3, 0.8)) {
    for (const angle of levels(best.angle, 7.5, 0, 50)) for (const speed of levels(best.speed, 0.6, 6, 10)) {
      if (along !== best.along || face !== best.face || angle !== best.angle || speed !== best.speed) {
        points.push({ along, face, angle, speed });
      }
    }
  }
  return points;
}

function neighbours({ along, face, angle, speed }: Point): Point[] {
  // Eight single changes and four corners.
  const points: Point[] = [];
  for (const sign of [-1, 1]) {
    points.push({ along, face, angle, speed: speed + sign * 0.4 }, { along, face, angle: angle + sign * 4, speed },
      { along: along + sign * 0.5, face, angle, speed }, { along, face: face + sign * 0.08, angle, speed });
    for (const side of [-1, 1]) points.push({
      along: along + side * 0.5, face: face + sign * 0.08, angle: angle + sign * 4, speed: speed + side * 0.4,
    });
  }
  return points;
}

type Finalist = Trial & { neighbours: Trial[]; stable: number; qualified: boolean };
export function selected(file: string, rank: number): Start {
  const report: { finalists: Finalist[] } = JSON.parse(readFileSync(file, 'utf8'));
  const picked = report.finalists[rank - 1];
  if (!picked) throw new Error('Missing start at rank ' + rank);
  return picked.start;
}

export async function search(batch: Batch, file?: string) {
  const trials: Trial[] = [];
  const finalists: Finalist[] = [];
  const missing: (Moment & Point)[] = [];
  const save = () => {
    const rejected = trials.filter(t => t.stood >= 6 && t.continuous < 6).length;
    const rides = trials.length + finalists.reduce((n, f) => n + f.neighbours.length, 0);
    if (file) writeFileSync(file, JSON.stringify({ rides, rejected, missing, trials, finalists }, null, 2) + '\n');
    console.error(`${rides} rides, ${rejected} long but off the wave, best continuous ${trials[0]?.continuous.toFixed(2)} s`);
  };
  async function sweep(moment: Moment, points: Point[]) {
    const sea = seaAt(moment);
    const locate = layout(moment, sea);
    const starts: Start[] = [];
    for (const point of points) {
      const start = locate?.(point);
      if (start) starts.push(start);
      else missing.push({ ...moment, ...point });
    }
    if (starts.length) trials.push(...await batch(starts, sea));
    trials.sort((a, b) => b.continuous - a.continuous || b.good - a.good || b.stood - a.stood);
    save();
  }
  for (const size of ['medium', 'small'] as const) {
    for (const offset of [0, 0.5, -0.5, 1, -1, 1.5, -1.5]) {
      console.error(size, offset);
      await sweep({ size, offset }, grid(offset));
      if (trials.filter(t => t.continuous >= 6).length >= 3) break;
    }
    const best = trials.find(t => t.start.size === size);
    if (best && best.continuous < 6) {
      console.error('Refining', size, best.start.offset);
      await sweep({ size, offset: best.start.offset }, refine(best.start));
    }
    if (trials.some(t => t.continuous >= 6)) break;
  }
  for (const trial of trials.slice(0, 3)) {
    const { size, offset } = trial.start;
    const sea = seaAt({ size, offset });
    const locate = layout({ size, offset }, sea)!;
    const starts = neighbours(trial.start).map(locate).filter((s): s is Start => !!s);
    const nearby = await batch(starts, sea);
    const stable = nearby.filter(t => t.stood >= 5).length;
    finalists.push({ ...trial, neighbours: nearby, stable, qualified: trial.continuous >= 6 && nearby.length === 12 && stable >= 9 });
    save();
  }
  console.table(finalists.map(({ start: { placement, ...point }, continuous, stood, stable, qualified }) =>
    ({ ...point, continuous, stood, stable, qualified })));
}
