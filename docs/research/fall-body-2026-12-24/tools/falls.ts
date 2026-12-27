/** Recorded falls (`record.ts`, or since 2026-12-27 `startRecord.ts`) gone through again, in seconds: `forEachFall` rides each up to its fall, checks it against the recording, and hands over the surfer and the water of the steps that follow. */
import '../../../../scripts/stability-location';
import { readFileSync, readdirSync } from 'node:fs';
import { Vector3 } from 'three';
import { surfZoneConfigFor } from '../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../src/game/SurfConditions';
import { PhysicalSurfWater, STEEP_CELL } from '../../../../src/physics/PhysicalSurfWater';
import { RideSession } from '../../../../src/physics/RideSession';
import { SurfZoneRunner } from '../../../../src/wave/SurfZoneRunner';
import { copyFall, makeWater, STEP } from './common';
import { LipPieces, readLip } from './lipRecord';
import { SeaReplay } from './seaRecord';
import { SeaReader } from './startSea';

type Any = any;
export interface Fall {
  dir: string; n: number; name: string; style: string; opts: Any; water: Any; physical: Any; sim: Any; lip: LipPieces; strikes: boolean;
  /** The surfer who just fell (after the step of the fall), the ride's keys, and seconds of water left. */
  session: Any; ride: Any; left: number;
  /** The water as the recorded surfer had it: the filmed one, the game's own, pushes it. */
  own: Any;
  /** The small recordings: every surfer steps in a water of its own. */
  make?: () => Any;
  /** How far this surfer's ride went from the recorded one, m: 0 when the options change nothing before the fall. */
  off: number;
  /** Steps of the recording gone through since the placement. */
  at: number;
  /** Puts the next step's water in; false at the end of the recording or once `at` leaves its window. */
  next(at?: { x: number; z: number }[]): boolean;
}
export const speed = STEP;
/** A session of a `startRecord.ts` fall steps as in the game's own order (`SurfZoneRunner`), in water of its own: the wall's cells go with the body, the heights are found once a step. */
function ownWay(session: Any, water: Any): Any {
  const step = session.step.bind(session);
  session.step = (dt: number, _: Any, input: Any) => { water.steepCell = session.phase === 'fallen' ? STEEP_CELL.fallen : STEEP_CELL.riding; water.steepGoesWith(session.board.velocity); water.withSurfaceNodeCache(() => step(dt, water, input)); };
  return session;
}
/** `each` runs right after the step of the fall; `before` after every step of the ride before it. */
export function forEachFall(dir: string, each: (f: Fall) => void, options: { only?: (name: string, style: string) => boolean; before?: (session: Any, water: Any, t: number, f: Fall) => void; extra?: Any } = {}): void {
  const sea = JSON.parse(readFileSync(`${dir}/sea.json`, 'utf8')) as Any;
  (globalThis as Any).location = { search: sea.search };
  const config: Any = { ...(surfZoneConfigFor(physicalSettingsFor('canyon', { swell: sea.swell, tide: 'mid', wind: 'calm', time: 'midday' } as Any, { stage: 2, compute: 'auto' } as Any) as Any, sea.seed, true) as Any), compute: 'cpu', seed: sea.seed };
  // Built but never run: the recording fills it.
  const runner: Any = new SurfZoneRunner(config, { contact: true }, 'warm'), sim = runner.simulation, water = makeWater(runner.water), lip = new LipPieces(sim.solver.dx);
  for (const file of readdirSync(dir).filter((f) => f.endsWith('.ride.json')).sort((a, b) => parseInt(a.slice(1)) - parseInt(b.slice(1)))) {
    const n = parseInt(file.slice(1)), ride = JSON.parse(readFileSync(`${dir}/${file}`, 'utf8')) as Any;
    let lips: Float64Array[] | undefined;
    for (const way of ride.riders as Any[]) {
      if (options.only && !options.only(ride.name, way.style)) continue;
      lips ??= readLip(`${dir}/w${n}.lip`);
      // The small recordings have no version, one surfer a file, and the wall.
      const small = (JSON.parse(readFileSync(`${dir}/w${n}.json`, 'utf8')) as Any).version === undefined, film = way.style === 'film';
      const make = (): Any => { const w: Any = new PhysicalSurfWater(sim.solver, runner.water.options); w.addReaction = () => {}; return w; };
      const replay: Any = small ? new SeaReader(sim, `${dir}/w${n}`) : new SeaReplay(sim, dir, n), session: Any = new RideSession({ ...sea.opts, ...options.extra }), frames = replay.head.frames.length, head = new Vector3();
      let i = 0, off = 0, outside = false;
      const put = (k: number) => { replay.apply(k); lip.rows = lips![k]; };
      const fall: Fall = {
        dir, n, name: ride.name, style: way.style, opts: sea.opts, water, physical: runner.water, sim, lip, strikes: !sea.contact, session, ride: way, left: 0, off: 0, at: 0, own: film ? runner.water : small ? make() : water, ...(small ? { make } : {}),
        next: (at) => { if (at?.some((p) => !replay.inside(p.x, p.z))) return false; if (i >= frames) return false; put(i); i += 1; fall.at = i; return true; },
      };
      if (small) ownWay(session, fall.own);
      const steps = Math.round(way.fell / STEP) + 2;
      for (; i < frames && i < steps; ) {
        put(i);
        if (i === 0) { session.place(ride.place, fall.own); session.time = ride.time; }
        session.step(STEP, fall.own, { paddle: false, popUp: false, steer: 0, ...way.inputs[i] }); if (!sea.contact) session.strike(lip);
        const b = session.board.position, on = session.rider.attached, h = on ? session.renderPoint(2, head) : session.surfer.nodes[2].position, w = way.track, o = 6 * i;
        // The ride alone: the step in which the feet leave is the fall's own.
        if (on) off = Math.max(off, Math.hypot(b.x - w[o], b.y - w[o + 1], b.z - w[o + 2]), Math.hypot(h.x - w[o + 3], h.y - w[o + 4], h.z - w[o + 5]));
        if (!replay.inside(b.x, b.z)) outside = true;
        i += 1;
        if (!on) break;
        options.before?.(session, water, i * STEP, fall);
      }
      fall.left = (frames - i) * STEP; fall.off = off; fall.at = i;
      if (session.rider.attached || outside) console.error(`${dir} ${ride.name} ${way.style}: ${outside ? 'left the window' : 'did not fall'} (off by ${off.toFixed(4)} m)`);
      else each(fall);
      replay.close();
    }
  }
}
/** A surfer who goes on from the fall with other options. */
export function branch(f: Fall, extra: Any = {}): Any { const s: Any = new RideSession({ ...f.opts, ...extra }); copyFall(f.session, s, f.water); return f.make ? ownWay(s, f.make()) : s; }
