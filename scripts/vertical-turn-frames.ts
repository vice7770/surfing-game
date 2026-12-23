/**
 * Dev only (step 3): what a strip of pictures needs from rides of the game's surfer: at each moment the wave's cut at the board, how high the wall stands along the wave, the board's outline and the surfer's points.
 *   env ADDRESS=<file> RIDES=<jsonl:line:name,...> AT=<s from the highest nose,...> OUT=<json> node dist/scripts/vertical-turn-frames.mjs
 * `line` counts the lines with a ride; `:today` after the name rides the same start with today's surfer (no plan, no trial).
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { Vector3 } from 'three';
import './vertical-turn';
import { options, wave } from './vertical-turn-plan';
import { FaceRide, type FaceSpec } from '../src/dev/faceRide';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const r = (x: number): number => Math.round(x * 1000) / 1000, at = process.env.AT!.split(',').map(Number), out: Any[] = [];
/** The board's outline in its own frame, m: half its width at places along it. */
const OUTLINE = [[-0.9, 0.12], [-0.75, 0.18], [-0.4, 0.24], [0, 0.25], [0.4, 0.22], [0.7, 0.13], [0.9, 0]];
for (const one of process.env.RIDES!.split(',')) {
  const [file, line, name, more] = one.split(':'), o = readFileSync(file, 'utf8').trim().split('\n').map((l) => JSON.parse(l) as Any).filter((x) => x.spec)[Number(line)];
  const spec = { ...o.spec } as FaceSpec, top = (o.free?.t ?? o.ride.flatT) as number; if (more === 'today') delete (spec as Any).trials;
  const run = new FaceRide(spec, options, wave), { session } = run, { board } = session, p = new Vector3(), frames: Any[] = [];
  const last = Math.max(...at); let n = 0, fell: number | null = null;
  for (const t of at) {
    while (n < Math.round((top + t) * 60) && n < Math.round((top + last) * 60)) { run.step(); n += 1; if (fell === null && !session.rider.attached) fell = r(run.time - top); }
    const c = board.position, side = run.side, face = run.face as Any, crest = face.crestAt(face.time, c.x) as number, seen = (v: Vector3): number[] => [r(side * (v.x - c.x)), r(v.y), r(v.z - crest)];
    const world = (x: number, y: number, z: number): number[] => seen(board.toWorld(new Vector3(x, y, z), new Vector3()));
    frames.push({
      t, s: r(run.along), d: r(run.ahead), high: r(run.highOf(c.x, c.y)), pitch: r(Math.asin(new Vector3(0, 0, 1).applyQuaternion(board.orientation).y) * 180 / Math.PI), on: session.rider.attached,
      board: [...OUTLINE.map(([z, x]) => world(x, 0.02, z)), ...OUTLINE.slice().reverse().map(([z, x]) => world(-x, 0.02, z))], nose: world(0, 0.02, 0.9), deck: world(0, 0.35, 0),
      body: Array.from({ length: 7 }, (_, i) => seen(session.renderPoint(i, p))),
      // The cut across the wave at the board, and the crest's and the steep part's height along it are the same everywhere: the wall's tilt at places along.
      cut: Array.from({ length: 111 }, (_, i) => { const z = crest - 4 + i * 0.1; return [r(z - crest), r(run.water.surfaceAt(c.x, z))]; }),
    });
  }
  out.push({ name, today: more === 'today', top, fell, height: (run.face as Any).height, frames });
  console.log(name, more ?? '', 'fell', fell);
}
writeFileSync(process.env.OUT!, JSON.stringify(out));
