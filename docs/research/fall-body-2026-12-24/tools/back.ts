/**
 * The drawn back of a fallen body: how far the chest is bent and turned on the hips, joint by joint, from how it stands at rest, beside how far the physics' parts
 * are bent and what a back can (`BACK.bent`); the head on the chest and the thighs on the pelvis the same. Env: DIRS, ONLY, FOR (s, 6), ARMS (JSON: name -> options, the drawing's too).
 */
import { Quaternion, Vector3 } from 'three';
import { BACK, HIP } from '../../../../src/scene/rig/backShape';
import { BONES } from '../../../../src/scene/rig/humanoidBones';
import { RIG_SWITCHES } from '../../../../src/scene/rig/stanceBlend';
import { backKeys, STEP } from './common';
import { DrawnSurfer } from './drawn';
import { forEachFall } from './falls';

type Any = any;
const E = process.env, FOR = Number(E.FOR ?? 6), D = 180 / Math.PI, only = E.ONLY?.split(',');
const q = (v: number[], p: number) => { const s = v.slice().sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))] : NaN; };
const CHAIN = [BONES.hips, ...BONES.spine] as const, half = new Quaternion(), swing = new Quaternion();
/** `now` in the body's own axes at rest (left, up, forward): turned about its length, bent forward +, bent to the right +, degrees. */
const parts = (turn: Quaternion) => {
  const size = Math.hypot(turn.y, turn.w); if (size < 1e-9) half.identity(); else half.set(0, turn.y / size, 0, turn.w / size);
  swing.copy(turn).multiply(half.clone().conjugate()); if (swing.w < 0) swing.set(-swing.x, -swing.y, -swing.z, -swing.w); if (half.w < 0) half.set(0, -half.y, 0, -half.w);
  const s = Math.hypot(swing.x, swing.z), by = 2 * Math.atan2(s, swing.w) * D;
  return { turned: 2 * Math.atan2(half.y, half.w) * D, ahead: s > 1e-9 ? (swing.x / s) * by : 0, aside: s > 1e-9 ? (swing.z / s) * by : 0 };
};
for (const [arm, extra] of Object.entries(JSON.parse(E.ARMS ?? '{"straight":{"backShape":"straight"},"human":{}}')) as [string, Any][]) {
  type Row = { t: number; fall: string; phase: string; ahead: number; back: number; aside: number; turned: number; joints: number[]; own: number; law: number; head: number; hip: number };
  const rows: Row[] = [];
  for (const dir of E.DIRS!.split(',')) { let who: DrawnSurfer | undefined, made: Any; const rest = new Map<string, Quaternion>(), thigh = { left: new Vector3(), right: new Vector3() };
    const world = (name: string) => who!.bones.get(name)!.getWorldQuaternion(new Quaternion()), at = (name: string) => who!.bones.get(name)!.getWorldPosition(new Vector3());
    /** How a bone has turned from the rest, in the world. */
    const turned = (name: string) => world(name).multiply(rest.get(name)!.clone().conjugate()), on = (from: string, to: string) => turned(from).conjugate().multiply(turned(to));
    forEachFall(dir, (f) => {
      const s = f.session, { surfer } = s, keys = backKeys(); let t = 0;
      while (t < FOR && f.next([s.board.position, surfer.active ? surfer.nodes[0].position : s.board.position])) {
        const input: Any = { paddle: false, popUp: false, steer: 0, ...keys(t, s.rider.attached, s.recovery.state !== 'free') };
        s.step(STEP, f.own, input); if (f.strikes) s.strike(f.lip); t += STEP; who!.draw(f.ride.fell + t, input); if (s.rider.attached) continue;
        const P = (n: number) => who!.state.points[n] as Vector3, whole = parts(on(BONES.hips, BONES.spine[2])), hips = turned(BONES.hips);
        const joints = CHAIN.slice(1).map((name, i) => parts(on(CHAIN[i], name)).ahead), head = 2 * Math.acos(Math.min(1, Math.abs(on(BONES.spine[2], BONES.head).w))) * D;
        const hip = Math.max(...(['left', 'right'] as const).map((side) => at(BONES.leg[side]).sub(at(BONES.upLeg[side])).normalize().angleTo(thigh[side].clone().applyQuaternion(hips)) * D));
        rows.push({ t, fall: `${dir.split('/').pop()} ${f.name} ${f.style}`, phase: s.recovery.state !== 'free' ? 'climb' : who!.state.swim.stroking ? 'swim' : 'fall', ahead: Math.max(0, whole.ahead), back: Math.max(0, -whole.ahead), aside: Math.abs(whole.aside), turned: Math.abs(whole.turned), joints,
          own: P(1).clone().sub(P(0)).angleTo(P(2).clone().sub(P(1))) * D, law: (who as Any).body.rig.back.round, head, hip });
      }
      who = undefined; made = undefined;
    }, { extra: { ...extra, backShape: undefined }, only: only && ((name, style) => only.includes(name) || only.includes(`${name} ${style}`)),
      before: (session, _w, t, f) => {
        if (made !== session) { made = session; RIG_SWITCHES.fallUp = undefined; who = new DrawnSurfer(session, { ...f.opts, ...extra });
          for (const bone of who.bones.values()) bone.updateMatrixWorld(true);
          for (const name of [...CHAIN, BONES.head]) rest.set(name, world(name));
          for (const side of ['left', 'right'] as const) thigh[side].copy(at(BONES.leg[side]).sub(at(BONES.upLeg[side])).normalize()); }
        if (t > f.ride.fell - 0.6) who!.draw(t, f.ride.inputs[Math.round(t / STEP) - 1]);
      } });
  }
  const can = BACK.bent, line = (v: number[]) => `${q(v, 0.5).toFixed(0)} [${q(v, 0.95).toFixed(0)}] most ${q(v, 1).toFixed(0)}`;
  for (const phase of ['fall', 'swim', 'climb']) { const r = rows.filter((x) => x.phase === phase); if (!r.length) continue;
    console.log(`${arm.padEnd(9)} ${phase.padEnd(5)} ${r.length} pictures | chest on the hips, degrees, middle [worst twentieth]: forward ${line(r.map((x) => x.ahead))} (a back: ${can.front}) | back ${line(r.map((x) => x.back))} (${can.back}) | to a side ${line(r.map((x) => x.aside))} (${can.across}) | turned ${line(r.map((x) => x.turned))} (${can.turn})`);
    console.log(`          the parts' own bend ${line(r.map((x) => x.own))} | the round the back is laid with ${line(r.map((x) => x.law))} | joint by joint, forward: ${[0, 1, 2].map((i) => line(r.map((x) => x.joints[i]))).join(' ; ')} | head on the chest ${line(r.map((x) => x.head))} | thigh on the pelvis ${line(r.map((x) => x.hip))}, past ${HIP.never} in ${((100 * r.filter((x) => x.hip > HIP.never).length) / r.length).toFixed(1)} %`); }
  for (const k of ['ahead', 'back', 'aside', 'turned'] as const) { const w = rows.slice().sort((x, y) => y[k] - x[k])[0]; if (w) console.log(`   most ${k}: ${w.fall} at ${w.t.toFixed(2)} s, ${w.phase}: ${w[k].toFixed(0)}`); }
}
