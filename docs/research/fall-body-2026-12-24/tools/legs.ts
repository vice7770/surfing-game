/**
 * How fast the feet go about the hips after a fall, drawn and in the physics, today beside new: in the water, at the board and climbing on. A foot that whips round shows as pictures (30 a second) in which it goes over `FAR` m.
 * Env: DIRS, ONLY, FOR (s, 12), ARMS (JSON: name -> options), OUT (jsonl, a line a fall and phase), FAR (m, 0.25), TRACE=<from>,<to> (s after the fall: feet and knees about the hips, in the board's frame, every picture; STAGES=1: knees and feet as solved, smoothed and drawn), HALF=0 or 1 (draw every other step as a page at 30 a second does, the even or the odd ones: a picture then comes a step after what it shows began).
 */
import { appendFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { BONES } from '../../../../src/scene/rig/humanoidBones';
import { RIG_SWITCHES } from '../../../../src/scene/rig/stanceBlend';
import { backKeys, STEP } from './common';
import { DrawnSurfer } from './drawn';
import { forEachFall } from './falls';

type Any = any;
const E = process.env, FOR = Number(E.FOR ?? 12), FAR = Number(E.FAR ?? 0.25), only = E.ONLY?.split(','), PHASES = ['in the water', 'at the board', 'climbing on', 'lying'];
const half = E.HALF === undefined ? undefined : Number(E.HALF), trace = E.TRACE?.split(',').map(Number), stages: Record<string, Vector3[]> = {};
for (const [arm, extra] of Object.entries(JSON.parse(E.ARMS ?? '{"today":{"climbWater":"board"},"new":{"climbWater":"board","fallUp":"on","fallBody":"muscles"}}')) as [string, Any][]) for (const dir of E.DIRS!.split(',')) {
  let who: DrawnSurfer | undefined, made: Any;
  const legs = (): Vector3[] => [BONES.leg.left, BONES.leg.right, BONES.foot.left, BONES.foot.right].map((n) => who!.bones.get(n)!.getWorldPosition(new Vector3()));
  const watch = (): void => { const { rig } = (who as Any).body, solve = rig.solve.bind(rig), settle = rig.settleArms.bind(rig); rig.solve = (...a: Any[]) => { const o = solve(...a); stages.solved = legs(); return o; }; rig.settleArms = (x: Any) => { stages.smoothed = legs(); settle(x); }; };
  forEachFall(dir, (f) => {
    const s = f.session, { surfer, board } = s, keys = backKeys(); let t = 0, on = -1, n = 0;
    const rows = PHASES.map((phase) => ({ arm, fall: `${dir.split('/').slice(-1)[0]} ${f.name} ${f.style}`, phase, from: -1, of: 0, far: 0, most: 0, when: 0, foot: '', body: 0, bodyWhen: 0, over: 0 })), was: Vector3[][] = [];
    who!.draw(f.at * STEP, f.ride.inputs[f.at - 1]);
    while (t < FOR && (on < 0 || t < on + 0.7) && f.next([board.position, surfer.active ? surfer.nodes[0].position : board.position])) {
      const input: Any = { paddle: false, popUp: false, steer: 0, ...(on < 0 ? keys(t, s.rider.attached, s.recovery.state !== 'free') : {}) };
      s.step(STEP, f.own, input); if (f.strikes) s.strike(f.lip); t += STEP; n += 1; if (half !== undefined && n % 2 !== half) { if (s.rider.attached && !s.rider.climbingOn && on < 0) on = t; continue; } who!.draw(f.at * STEP + t, input);
      const climbs = s.rider.climbingOn, r = rows[climbs ? 2 : s.rider.attached ? 3 : s.recovery.state !== 'free' ? 1 : 0]; if (s.rider.attached && !climbs && on < 0) on = t;
      const at = (name: string) => who!.bones.get(name)!.getWorldPosition(new Vector3()), P = (k: number) => s.renderPoint(k, new Vector3()) as Vector3, hips = at(BONES.hips), root = P(0);
      const now = [at(BONES.foot.left).sub(hips), at(BONES.foot.right).sub(hips), P(5).sub(root), P(6).sub(root)]; was.push(now); if (r.from < 0) r.from = t; r.of += STEP * (half === undefined ? 1 : 2);
      const then = was[was.length - (half === undefined ? 3 : 2)]; if (then) for (let i = 0; i < 4; i += 1) { const d = now[i].distanceTo(then[i]);
        if (i < 2) { if (d > FAR && (half !== undefined || n % 2 === 0)) r.far += 1; if (d > r.most) Object.assign(r, { most: d, when: t, foot: i ? 'right' : 'left' }); if (hips.y + now[i].y > board.position.y + 0.25) r.over += STEP / 2; }
        else if (d > r.body) Object.assign(r, { body: d, bodyWhen: t }); }
      if (trace && t >= trace[0] && t <= trace[1] && n % (Number(E.EVERY) || 2) === 0) { const l = (v: Vector3) => { const o = board.toLocal(v, new Vector3()); return `${(100 * o.x).toFixed(0)},${(100 * o.y).toFixed(0)},${(100 * o.z).toFixed(0)}`.padEnd(13); };
        console.log(`${arm} ${t.toFixed(3)} ${r.phase.padEnd(12)} physics hips ${l(P(0))} chest ${l(P(1))} feet ${l(P(5))} ${l(P(6))} | drawn hips ${l(hips)} knees ${l(at(BONES.leg.left))} ${l(at(BONES.leg.right))} feet ${l(at(BONES.foot.left))} ${l(at(BONES.foot.right))}${E.STAGES ? ` | solved ${stages.solved.map(l).join(' ')} | smoothed ${stages.smoothed.map(l).join(' ')}` : ''}`); }
    }
    for (const r of rows) if (r.of > 0 && E.OUT) appendFileSync(E.OUT, `${JSON.stringify(r)}\n`);
    who = undefined; made = undefined;
  }, { extra, only: only && ((name, style) => only.includes(name) || only.includes(`${name} ${style}`)),
    before: (session, _w, t, f) => { if (made !== session) { made = session; RIG_SWITCHES.fallUp = undefined; who = new DrawnSurfer(session, { ...f.opts, ...extra }); if (E.STAGES) watch(); } if (t > f.ride.fell - 0.6) who!.draw(t, f.ride.inputs[Math.round(t / STEP) - 1]); } });
}
