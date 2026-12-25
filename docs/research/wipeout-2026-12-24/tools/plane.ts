/** Flat water with a set share of air: how deep does the surfer lie at rest, from level and from nose up, and after a fall and a climb? Env: OUT, KEYS, ADDRESS, LYING=1 (the living body). */
import '../../../../scripts/stability-location';
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { Quaternion, Vector3 } from 'three';
import { surfZoneConfigFor } from '../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../src/game/SurfConditions';
import { PlaneWater } from '../../../../src/physics/PlaneWater';
import { RideSession } from '../../../../src/physics/RideSession';
import { backKeys, moveForward, Reader, STEP, trueSlice } from './common';

type Any = any;
const E = process.env, out = (o: unknown) => appendFileSync(E.OUT!, `${JSON.stringify(o)}\n`);
writeFileSync(E.OUT!, '');
(globalThis as Any).location = { search: readFileSync(E.ADDRESS!, 'utf8').trim() + (E.LYING ? '&lying=body' : '') };
const config: Any = surfZoneConfigFor(physicalSettingsFor('canyon', { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' } as Any, { stage: 2, compute: 'auto' } as Any) as Any, 1, true);
const opts: Any = {}; for (const key of [...readFileSync(E.KEYS!, 'utf8').trim().split(','), 'lying']) if (config[key] !== undefined) opts[key] = config[key];
out({ kind: 'options', opts });
const mean = (rows: Any[]) => { const pick = (f: (r: Any) => number) => Number((rows.reduce((s, q) => s + f(q), 0) / rows.length).toFixed(3)); const o: Any = {}; for (const k of ['head', 'chest', 'hips', 'nose', 'mid', 'tail', 'pitch', 'alongDeck']) o[k] = pick((q) => q[k]); o.N = {}; for (const k of Object.keys(rows[0].N)) o.N[k] = pick((q) => q.N[k] ?? 0); return o; };
const AIRS = (E.AIRS ?? '0,0.05,0.1,0.15,0.2,0.25,0.3').split(',').map(Number);
for (const air of AIRS) for (const how of ['level', 'noseup', 'paddle', 'noseup-paddle', 'fall', 'dive']) {
  const water = new PlaneWater({ depth: 6, voidFraction: air }), s: Any = new RideSession(opts); if (E.TRIAL?.includes('slice')) trueSlice(s, E.TRIAL.includes('climb')); if (E.TRIAL?.includes('forward')) moveForward(s, 0.2);
  if (how === 'fall') s.place({ x: 0, z: 0, heading: 0, speed: 5, phase: 'standing', followSurface: true }, water); else s.place({ x: 0, z: 0, heading: 0, speed: 0, phase: 'prone' }, water);
  if (how.startsWith('noseup')) {
    // As after the fall on the Canyon: 55 degrees nose up, the board's middle 0.5 m down, at rest.
    s.board.place(new Vector3(0, -0.5, 0), new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), (-55 * Math.PI) / 180), new Vector3());
    s.board.attach(s.rider);
  }
  const reader = new Reader(s, water), rows: Any[] = [], keys = backKeys();
  let climbs = 0, fell: number | undefined, lay: number | undefined;
  const end = how === 'fall' ? 25 : 15;
  for (let n = 0; n * STEP < end; n += 1) {
    const t = n * STEP;
    if (how === 'fall' && fell === undefined && (t >= 0.5 || !s.rider.attached)) { if (s.rider.attached) s.separate('balance'); fell = t; }
    if (how === 'dive' && s.rider.climbingOn) climbs += 1;
    let input: Any = { ...(how === 'dive' ? { duckDive: t > 2 && t < 3.2 ? 1 : 0 } : {}), paddle: how.endsWith('paddle'), popUp: false, steer: 0 };
    if (fell !== undefined) input = { ...input, ...keys(t - fell, s.rider.attached, s.recovery.state !== 'free') };
    s.step(STEP, water, input);
    const row = reader.read(t); rows.push(row);
    if (fell !== undefined && lay === undefined && s.rider.attached && s.phase === 'prone' && !s.rider.climbingOn) lay = t - fell;
    if (how !== 'dive' && n % 15 === 0 && (air === 0 || air === 0.15)) out({ kind: 'row', air, how, ...row });
  }
  out({ kind: 'rest', air, how, lay, climbs, deepest: Math.max(...rows.map((q) => q.tail)), rows: how === 'dive' ? rows.filter((_, i) => i % 15 === 0 && i > 110 && i < 480).map((q) => [q.t, q.on, q.climb, q.head, q.nose, q.tail, q.pitch]) : undefined, on: s.rider.attached, ...mean(rows.slice(-180)) });
}
