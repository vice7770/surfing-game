/**
 * What the water does to each of the seven parts in a fall as it is now: from 0.6 s before the feet leave to FOR s after, every step. Env: DIRS (recordings), ONLY (the rides' names, by comma), OUT (jsonl), FOR,
 * EXTRA (JSON: options of the whole ride), KEYS=0 (no get-up key).
 * SLICES="0.1,0.3": at those moments also the water in the upright plane through the hips along the waves' way (rows `slice`: 6 m by 3.6 m, every 0.1 m, [sideways, up, shoreward, air] or null where dry).
 * Rows: `t` s after the fall; per part `p` place, `v` speed, `flow` the water's own speed there, `eddy` what the eddies add, `air` its share of air, `wet` how much of it is under, `lift` and `drag` N (vertical; and the whole drag
 * as a vector); `drawn` the drawn body's joints.
 */
import { appendFileSync, writeFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { createWaterSample } from '../../../../src/physics/SurfWater';
import { backKeys, STEP } from './common';
import { DrawnSurfer } from './drawn';
import { LIMB_WATER } from '../../../../src/physics/DetachedSurfer';
import { forEachFall, type Fall } from './falls';
import { waterTurn } from './waterTurn';

type Any = any;
const E = process.env, r = (v: number, n = 3) => (Number.isFinite(v) ? Number(v.toFixed(n)) : null), a3 = (v: Vector3, n = 3) => [r(v.x, n), r(v.y, n), r(v.z, n)];
const FOR = Number(E.FOR ?? 6), extra = JSON.parse(E.EXTRA ?? '{}'), only = E.ONLY?.split(',');
writeFileSync(E.OUT!, ''); const out = (o: unknown) => appendFileSync(E.OUT!, `${JSON.stringify(o)}\n`);
const plain = createWaterSample(), felt: Any = { flow: new Vector3(), surfaceY: 0, bedY: 0, wet: false, outsideDomain: false, breaking: 0 }, p = new Vector3();
const RADII: number[] = [];
function row(session: Any, f: Fall, t: number, drawn: Any): Any {
  const on = session.rider.attached, { board, surfer, rider } = session, field = session.bodyField(f.water);
  if (!RADII.length) RADII.push(...surfer.nodes.map((n: Any) => n.radius));
  const parts = Array.from({ length: 7 }, (_, i) => {
    if (on) rider.partPosition(i, p); else p.copy(surfer.nodes[i].position);
    const w = f.water.sampleAt(p.x, p.y, p.z, plain), flow = new Vector3(w.flowX, w.flowY, w.flowZ), air = w.voidFraction ?? 0, k = w.turbulence ?? 0, breaking = w.breaking, top = w.surfaceY, wetHere = w.wet;
    field.sampleAt(p, felt);
    const m = surfer.nodes[i].mass, R = surfer.nodes[i].radius, d = top - p.y, s = !wetHere ? 0 : d <= -R ? 0 : d >= R ? 1 : ((d + R) ** 2 * (3 * R - (d + R))) / (4 * R ** 3);
    const v = on ? null : surfer.nodes[i].velocity as Vector3, rel = v ? v.clone().sub(felt.flow) : null, rho = 1000 * (1 - air) * s + 1.2 * (1 - s);
    // With muscles each part has its own size, across its length and along it.
    const way = rel && surfer.muscles ? surfer.lengthOf(i, new Vector3()) as Vector3 : null, hard = (size: number) => Math.min(0.5 * rho * size * rel!.length(), m / STEP);
    const drag = !rel ? null : way ? rel.clone().multiplyScalar(-hard(LIMB_WATER.across[i])).addScaledVector(way, rel.dot(way) * (hard(LIMB_WATER.across[i]) - hard(LIMB_WATER.along[i]))) : rel.clone().multiplyScalar(-hard(0.9 * Math.PI * R * R));
    return { p: a3(p), v: v && a3(v), flow: a3(flow), eddy: a3(felt.flow.clone().sub(flow)), air: r(air, 2), k: r(k, 2), brk: r(breaking, 2), deep: r(d), wet: r(s, 2), lift: r(1000 * (1 - air) * 9.81 * surfer.nodes[i].volume * s, 0), drag: drag && a3(drag, 0) };
  });
  const seven = Array.from({ length: 7 }, (_, i) => a3(session.renderPoint(i, p)));
  const c = on ? board.centerOfMass : surfer.centerOfMass(new Vector3());
  return { t: r(t, 4), on, waterTurn: r(waterTurn(f.water, c.x, c.y, c.z) ?? Number.NaN), phase: session.phase, reserve: on ? r(rider.balanceReserve) : null, touch: on ? [r(rider.handTouch(0), 2), r(rider.handTouch(1), 2)] : null, held: session.recovery.state, board: [...board.position.toArray(), ...board.orientation.toArray()].map((x: number) => r(x)), boardV: a3(board.velocity),
    leash: r(session.leash.tension, 0), gain: r(surfer.controlGain, 2), parts, seven, spin: on ? null : a3(surfer.spin(new Vector3())), drawn: Object.fromEntries(Object.entries(drawn).map(([k, v]) => [k, (v as number[]).map((x) => r(x))])) };
}
const SLICES = (E.SLICES ?? '').split(',').filter(Boolean).map(Number);
function slice(session: Any, f: Fall, t: number): void {
  if (!SLICES.some((x) => Math.abs(x - t) < STEP / 2)) return;
  const c = session.surfer.nodes[0].position as Vector3, cells: Any[] = [], eddy = new Vector3();
  for (let j = 0; j < 37; j += 1) for (let i = 0; i < 61; i += 1) {
    const y = c.y + 1.4 - j * 0.1, z = c.z - 3 + i * 0.1, w = f.water.sampleAt(c.x, y, z, plain);
    if (!w.wet || y > w.surfaceY) { cells.push(null); continue; }
    const k = w.turbulence ?? 0, u = [w.flowX, w.flowY, w.flowZ, w.voidFraction ?? 0].map((x) => r(x, 2)); void eddy; cells.push([...u, r(k, 1)]);
  }
  out({ kind: 'slice', name: f.name, style: f.style, t: r(t), x: r(c.x), y: r(c.y), z: r(c.z), nx: 61, ny: 37, d: 0.1, cells });
}
for (const dir of E.DIRS!.split(',')) {
  let before: Any[] = [], who: DrawnSurfer | undefined, made: Any;
  forEachFall(dir, (f) => {
    const s = f.session;
    out({ kind: 'fall', name: f.name, style: f.style, cause: f.ride.cause, radii: RADII, stood: f.ride.fell - (f.ride.standAt === undefined ? NaN : f.ride.standAt > f.ride.fell ? f.ride.standAt - f.ride.placed : f.ride.standAt) });
    for (const b of before) { b.t = r(b.t - f.ride.fell, 4); out(b); }
    out(row(s, f, 0, who!.draw(f.ride.fell)));
    const keys = backKeys(); let t = 0;
    while (t < FOR && f.next([s.board.position, s.surfer.active ? s.surfer.nodes[0].position : s.board.position])) {
      const input: Any = { paddle: false, popUp: false, steer: 0, ...(E.KEYS === '0' ? {} : keys(t, s.rider.attached, s.recovery.state !== 'free')) };
      s.step(STEP, f.own, input); if (f.strikes) s.strike(f.lip); t += STEP;
      out(row(s, f, t, who!.draw(f.ride.fell + t, input))); slice(s, f, t);
    }
    before = []; who = undefined;
  }, {
    extra, only: only && ((name, style) => only.includes(name) || only.includes(`${name} ${style}`)),
    before: (session, _w, t, f) => {
      if (made !== session) { made = session; before = []; who = new DrawnSurfer(session, { ...f.opts, ...(E.DRAW === 'off' ? {} : extra) }); }
      const drawn = who!.draw(t, f.ride.inputs[Math.round(t / STEP) - 1]); if (t > f.ride.fell - 0.6) before.push(row(session, f, t, drawn));
    },
  });
}
