/**
 * Where the drawn body is beside the physics', and why. Around the step in which the feet leave: along the way the body goes, in m and m/s, the physics' pelvis (riding, the rider's own; then the fallen body's),
 * the hips the rig solves with no smoothing, the drawn hips, and the speed the drawing is told the board has (`RiderMotion`), which the smoothing carries over into the world.
 * With AT=<from>,<to> (s after the fall) instead: how far the solved and the drawn hips, chest and head are from their parts, m, and the climb's stages. Env: DIRS, ONLY, FROM, TO (s), ARMS (JSON).
 */
import { Vector3 } from 'three';
import { BONES } from '../../../../src/scene/rig/humanoidBones';
import { RIG_SWITCHES } from '../../../../src/scene/rig/stanceBlend';
import { backKeys, STEP } from './common';
import { DrawnSurfer } from './drawn';
import { forEachFall } from './falls';

type Any = any;
const E = process.env, FROM = Number(E.FROM ?? -0.06), AT = E.AT?.split(',').map(Number), TO = AT ? AT[1] : Number(E.TO ?? 0.35), only = E.ONLY?.split(',');
const BONE = [BONES.hips, BONES.spine[2], BONES.head], NAME = ['hips', 'chest', 'head'];
for (const [arm, extra] of Object.entries(JSON.parse(E.ARMS ?? '{"today":{"climbWater":"board"},"new":{"climbWater":"board","fallUp":"on","fallBody":"muscles"}}')) as [string, Any][]) for (const dir of E.DIRS!.split(',')) {
  let who: DrawnSurfer, bare: DrawnSurfer, made: Any, rows: Any[] = [];
  const places = (d: DrawnSurfer) => BONE.map((n) => d.bones.get(n)!.getWorldPosition(new Vector3()));
  const see = (session: Any, t: number, input: Any, phase: string) => {
    who.draw(t, input); bare.draw(t, input); const on = session.rider.attached, { state } = who, { nodes } = session.surfer;
    rows.push({ t, phase, going: session.board.velocity.clone(), body: on ? session.renderPoint(0, new Vector3()).clone() : nodes[0].position.clone(), speed: on ? undefined : nodes[0].velocity.clone(), told: new Vector3(state.travel.x * state.speed, state.climb, state.travel.z * state.speed),
      parts: on ? [] : [0, 1, 2].map((n) => nodes[n].position.clone()), solved: places(bare), drawn: places(who), fw: { ...((who as Any).body.rig.fall?.weights ?? {}) } });
  };
  forEachFall(dir, (f) => {
    const s = f.session, keys = backKeys(), left = f.at * STEP; let t = 0; see(s, left, f.ride.inputs[f.at - 1], 'left'); const zero = rows.length - 1;
    while (t < TO && f.next([s.board.position, s.surfer.active ? s.surfer.nodes[0].position : s.board.position])) { const input: Any = { paddle: false, popUp: false, steer: 0, ...keys(t, s.rider.attached, s.recovery.state !== 'free') }; s.step(STEP, f.own, input); if (f.strikes) s.strike(f.lip); t += STEP; see(s, left + t, input, s.rider.attached ? 'on again' : s.recovery.state === 'free' ? 'off' : s.recovery.state); }
    const n = (v: number) => v.toFixed(2).padStart(6), since = (r: Any) => r.t - rows[zero].t;
    if (AT) {
      console.log(`== ${arm} ${dir.split('/').pop()} ${f.name} ${f.style}: off their parts, cm (across, up)`);
      for (const r of rows) if (r.parts.length && since(r) >= AT[0] - 1e-6) { const cm = (v: Vector3) => `${(100 * v.length()).toFixed(0).padStart(3)} (${(100 * Math.hypot(v.x, v.z)).toFixed(0)}, ${(100 * v.y).toFixed(0)})`;
        console.log(`${since(r).toFixed(3).padStart(6)} ${r.phase.padStart(8)} | ${NAME.map((k, i) => `${k} solved ${cm(r.solved[i].clone().sub(r.parts[i]))} drawn ${cm(r.drawn[i].clone().sub(r.parts[i]))}`).join(' | ')} | ${Object.entries(r.fw).filter(([, x]) => typeof x === 'number' && x > 0.005).map(([k, x]) => `${k} ${(x as number).toFixed(2)}`).join(' ')}`); }
    } else {
      const way = rows[zero].speed.clone().setY(0).normalize(), o = rows[zero].body, x = (v: Vector3) => v.clone().sub(o).dot(way);
      console.log(`== ${arm} ${dir.split('/').pop()} ${f.name} ${f.style}: along the body's way\n     s   phase | the board goes, is told to go | physics' pelvis: at, m/s over the step, its own | solved hips: at, m/s | drawn hips: at, m/s | drawn from the physics, in all, along`);
      rows.forEach((r, i) => { if (i === 0 || since(r) < FROM) return; const p = rows[i - 1], v = (now: Vector3, was: Vector3) => (x(now) - x(was)) / STEP;
        console.log(`${since(r).toFixed(3).padStart(6)} ${r.phase.padStart(7)} | ${n(r.going.dot(way))} ${n(r.told.dot(way))} | ${n(x(r.body))} ${n(v(r.body, p.body))} ${r.speed ? n(r.speed.dot(way)) : '     -'} | ${n(x(r.solved[0]))} ${n(v(r.solved[0], p.solved[0]))} | ${n(x(r.drawn[0]))} ${n(v(r.drawn[0], p.drawn[0]))} | ${n(r.drawn[0].distanceTo(r.body))} ${n(x(r.body) - x(r.drawn[0]))}`); });
    }
    rows = []; made = undefined;
  }, { extra, only: only && ((name, style) => only.includes(name) || only.includes(`${name} ${style}`)),
    before: (session, _w, t, f) => { if (made !== session) { made = session; rows = []; RIG_SWITCHES.fallUp = undefined; who = new DrawnSurfer(session, { ...f.opts, ...extra }); process.env.INERTIA = 'off'; bare = new DrawnSurfer(session, { ...f.opts, ...extra }); delete process.env.INERTIA; } if (t > f.ride.fell - 0.6) see(session, t, f.ride.inputs[Math.round(t / STEP) - 1], 'riding'); } });
}
