/**
 * The start of a fall step by step, the body of the physics beside the drawn one: from BEFORE steps before the feet leave to FOR s after. A JSON file an arm and folder (OUT/<arm>.<folder>.json), a list of falls, each with its steps:
 * the board's place, turn and speed, the seven parts (places, speeds), the drawn joints, the water's height at each part, the pushes of the board and the water on the body.
 * An arm's `take` (a list) takes one thing away in the bench alone, for 0.6 s from the fall on, to find a cause: `muscles` (no pulls), `rates` (every part starts with the whole body's motion, not its own),
 * `deck` (no contact with the board), `twice` (the body steps on by what is left of the step after the feet let go, not by a whole one more), `water` (no water touches the body).
 * RIDES=<folder>: also each fall as a ride of the page that draws recorded surfers (`src/dev/peopleRides.ts`): <arm>.<folder>-<n>.json, its zero the step in which the feet leave.
 * Env: DIRS, ARMS (JSON: name -> options; `rig` in one: the drawing's own switches), OUT, ONLY, FOR (s, 0.9), BEFORE (steps, 30), GLB, ADDRESS (the game's address, for the drawing's switches).
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { RIDER_SNAPSHOT, writeRiderSnapshot } from '../../../../src/wave/SurfZoneRunner';
import { backKeys, STEP } from './common';
import type { DrawnSurfer } from './drawn';
import { forEachFall } from './falls';
import { about, drawnAs, moment, without } from './startSteps';

type Any = any;
const E = process.env, FOR = Number(E.FOR ?? 0.9), BEFORE = Number(E.BEFORE ?? 30), only = E.ONLY?.split(','), v = new Vector3(), search = readFileSync(E.ADDRESS!, 'utf8').trim();
for (const [arm, { rig, take, ...extra }] of Object.entries(JSON.parse(E.ARMS ?? '{"today":{}}')) as [string, Any][]) for (const dir of E.DIRS!.split(',')) {
  const falls: Any[] = []; let who: DrawnSurfer | undefined, made: Any, steps: Any[] = [], frames: Any[] = [];
  const picture = (s: Any, f: Any, t: number, input: Any) => {
    const rider = new Float64Array(RIDER_SNAPSHOT.length), { rider: man, board } = s, on = man.attached, x5 = (x: number) => (Number.isFinite(x) ? Math.round(x * 1e5) / 1e5 : null); writeRiderSnapshot(s, false, rider, v);
    const c = [rider[RIDER_SNAPSHOT.points + 3], rider[RIDER_SNAPSHOT.points + 5]];
    frames.push({ t, rider: [...rider].map(x5), board: [...board.position.toArray(), ...board.orientation.toArray()].map(x5), held: [input.steer ?? 0, input.crouch ?? 0, input.compress ?? 0], touch: [on ? man.handTouch(0) : 0, on ? man.handTouch(1) : 0],
      ...(on ? { look: man.flowLook, began: t - man.inPhase, stroke: { ...man.paddleStroke } } : { cause: s.separation, ...(s.recovery.state !== 'free' ? { holding: 1 } : {}) }),
      sea: Array.from({ length: 169 }, (_, i) => Math.round(1e3 * f.water.surfaceAt(c[0] + ((i % 13) - 6) * 0.5, c[1] + (Math.floor(i / 13) - 6) * 0.5)) / 1e3), seaAt: c });
  };
  const see = (s: Any, f: Any, t: number, input: Any) => { if (E.RIDES) picture(s, f, t, input); steps.push(moment(s, f.water, who!, t, input)); };
  forEachFall(dir, (f) => {
    const s = f.session, keys = backKeys(); steps = steps.slice(-BEFORE); see(s, f, f.at * STEP, f.ride.inputs[f.at - 1]); let t = 0;
    while (t < FOR && f.next([s.board.position, s.surfer.active ? s.surfer.nodes[0].position : s.board.position])) {
      const input: Any = { paddle: false, popUp: false, steer: 0, ...keys(t, s.rider.attached, s.recovery.state !== 'free') };
      s.step(STEP, f.own, input); if (f.strikes) s.strike(f.lip); t += STEP; see(s, f, f.at * STEP, input);
    }
    falls.push({ fall: `${dir.split('/').pop()} ${f.n}`, name: f.name, style: f.style, cause: f.ride.cause, off: f.off, stood: f.ride.standAt, fell: f.ride.fell, ...about(s, who!), steps });
    console.log(`${arm} ${falls.at(-1).fall} ${f.name} ${f.style} ${f.ride.cause} stood ${f.ride.standAt?.toFixed(2)} fell ${f.ride.fell.toFixed(2)} off ${f.off}`);
    if (E.RIDES) writeFileSync(`${E.RIDES}/${arm}.${dir.split('/').pop()}-${f.n}.json`, JSON.stringify({ zero: f.ride.fell, stance: 'regular', rise: f.opts.standRise, frames }));
    who = undefined; made = undefined; steps = []; frames = [];
  }, { extra, only: only && ((name, style) => only.includes(name) || only.includes(style)), before: (s, _w, t, f) => {
    if (made !== s) {
      made = s; steps = []; frames = []; if (take) without(s, take); who = drawnAs(s, { ...f.opts, ...extra }, search, rig);
    }
    if (t > f.ride.fell - 1.5) see(s, f, t, f.ride.inputs[Math.round(t / STEP) - 1]);
  } });
  writeFileSync(`${E.OUT}/${arm}.${dir.split('/').pop()}.json`, JSON.stringify(falls));
}
