/**
 * The surfer at the board and climbing onto it, every recorded fall, today beside new: how long a hand is close to its own head or neck, how long it is held up there, clear of the board (`LIFTED`), how long the board is in the trunk, and how far the drawn trunk is off the physics'.
 * The physics' parts are the ones the page draws from (`RideSession.renderPoint`): once the board takes the surfer the swimmer's own stay behind. A hand is its middle, between the wrist and the middle finger's knuckle, its distance the one to the line from the neck to the crown.
 * Env: DIRS, ONLY, FOR (s, 12), ARMS (JSON: name -> options), OUT (jsonl, a line a fall and phase), NEAR (m, 0.2), LIFTED (m over the deck, 0.1), TRACE=<from>,<to> (s after the fall: the places in the board's frame, step by step, EVERY steps).
 */
import { appendFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { deckHeight } from '../../../../src/physics/riderPosture';
import { BONES } from '../../../../src/scene/rig/humanoidBones';
import { RIG_SWITCHES } from '../../../../src/scene/rig/stanceBlend';
import { backKeys, STEP } from './common';
import { DrawnSurfer } from './drawn';
import { forEachFall } from './falls';
import { inTrunk } from './trunk';

type Any = any;
const E = process.env, FOR = Number(E.FOR ?? 12), NEAR = Number(E.NEAR ?? 0.2), LIFTED = Number(E.LIFTED ?? 0.1), EVERY = Number(E.EVERY ?? 6), only = E.ONLY?.split(','), SIDES = ['left', 'right'] as const, PHASES = ['at the board', 'climbing on', 'lying, first 0.5 s'] as const;
const off = (p: Vector3, from: Vector3, to: Vector3): number => { const line = to.clone().sub(from), k = Math.max(0, Math.min(1, p.clone().sub(from).dot(line) / line.lengthSq())); return p.distanceTo(from.clone().addScaledVector(line, k)); };
for (const [arm, extra] of Object.entries(JSON.parse(E.ARMS ?? '{"today":{"climbWater":"board"},"new":{"climbWater":"board","fallUp":"on","fallBody":"muscles"}}')) as [string, Any][]) for (const dir of E.DIRS!.split(',')) {
  let who: DrawnSurfer | undefined, made: Any, solved: Vector3[] = [], smooth: Vector3[] = [];
  // The wrists after the solve and after the smoothing, before the arms are settled.
  const watch = (): void => { const { rig } = (who as Any).body, wrists = () => SIDES.map((x) => who!.bones.get(BONES.hand[x])!.getWorldPosition(new Vector3())), solve = rig.solve.bind(rig), settle = rig.settleArms.bind(rig); rig.solve = (...a: Any[]) => { solve(...a); solved = wrists(); }; rig.settleArms = (a: Any) => { smooth = wrists(); settle(a); }; };
  forEachFall(dir, (f) => {
    const s = f.session, { surfer, board } = s, keys = backKeys(); let t = 0, on = -1;
    const rows = PHASES.map((phase) => ({ arm, fall: `${dir.split('/').pop()} ${f.name} ${f.style}`, phase, from: -1, of: 0, near: 0, held: 0, close: 1, when: 0, cut: 0, deep: 0, body: 0, hips: 0, chest: 0, hipsAt: 0, most: 0 })), runs = { left: 0, right: 0 }, held = { left: 0, right: 0 };
    who!.draw(f.at * STEP, f.ride.inputs[f.at - 1]);
    while (t < FOR && (on < 0 || t < on + 0.5) && f.next([board.position, surfer.active ? surfer.nodes[0].position : board.position])) {
      const attached = s.rider.attached, input: Any = { paddle: false, popUp: false, steer: 0, ...(on < 0 ? keys(t, attached, s.recovery.state !== 'free') : {}) };
      s.step(STEP, f.own, input); if (f.strikes) s.strike(f.lip); t += STEP; who!.draw(f.at * STEP, input);
      const climbs = s.rider.climbingOn, r = rows[climbs ? 1 : s.rider.attached ? 2 : s.recovery.state !== 'free' ? 0 : 9]; if (s.rider.attached && !climbs && on < 0) on = t;
      if (!r) { runs.left = runs.right = held.left = held.right = 0; continue; }
      const at = (name: string) => who!.bones.get(name)!.getWorldPosition(new Vector3()), P = (n: number) => s.renderPoint(n, new Vector3()) as Vector3, neck = at(BONES.neck), head = at(BONES.head), crown = who!.bones.get(BONES.head)!.localToWorld(new Vector3(0, 0.18, 0)), hips = at(BONES.hips), chest = at(BONES.spine[2]);
      if (r.from < 0) r.from = t; r.of += STEP;
      for (const side of SIDES) {
        const hand = at(BONES.hand[side]).lerp(at(BONES.fingers[side][2][0]), 0.5), d = off(hand, neck, crown), local = board.toLocal(hand, new Vector3()), up = local.y - deckHeight(board.shape, Math.max(-board.shape.length / 2, Math.min(board.shape.length / 2, local.z))); runs[side] = d < NEAR ? runs[side] + STEP : 0; held[side] = d < NEAR && up > LIFTED ? held[side] + STEP : 0; r.held = Math.max(r.held, held[side]);
        if (runs[side] > r.near) Object.assign(r, { near: runs[side], when: t }); if (d < r.close) r.close = d;
      }
      const ahead = new Vector3().crossVectors(at(BONES.arm.left).sub(at(BONES.arm.right)), neck.clone().sub(hips)), drawn = inTrunk(board, hips, neck, ahead), body = inTrunk(board, P(0), P(1), ahead);
      if (drawn.deep > 0.08) r.cut += STEP; if (body.deep > 0.08) r.body += STEP; r.deep = Math.max(r.deep, drawn.deep);
      const h = hips.distanceTo(P(0)), c = chest.distanceTo(P(1)); if (h > r.hips) Object.assign(r, { hips: h, hipsAt: t }); r.chest = Math.max(r.chest, c);
      if (E.TRACE && t >= Number(E.TRACE.split(',')[0]) && t <= Number(E.TRACE.split(',')[1]) && Math.round(t / STEP) % EVERY === 0) {
        const l = (v: Vector3) => { const o = board.toLocal(v, new Vector3()); return `${(100 * o.x).toFixed(0)},${(100 * o.y).toFixed(0)},${(100 * o.z).toFixed(0)}`.padEnd(12); };
        console.log(`${arm} ${f.name} ${t.toFixed(2)} ${r.phase} | physics hips ${l(P(0))} chest ${l(P(1))} head ${l(P(2))} hands ${l(P(3))} ${l(P(4))} | drawn hips ${l(hips)} chest ${l(chest)} head ${l(head)} shoulders ${l(at(BONES.arm.left))} ${l(at(BONES.arm.right))} elbows ${l(at(BONES.foreArm.left))} ${l(at(BONES.foreArm.right))} wrists ${l(at(BONES.hand.left))} ${l(at(BONES.hand.right))} | wrists as solved ${solved.map(l).join(' ')} smoothed ${smooth.map(l).join(' ')}`);
      }
    }
    if (E.OUT) for (const r of rows) if (r.of > 0) appendFileSync(E.OUT, `${JSON.stringify(r)}\n`);
    who = undefined; made = undefined;
  }, { extra, only: only && ((name, style) => only.includes(name) || only.includes(`${name} ${style}`)),
    before: (session, _w, t, f) => { if (made !== session) { made = session; RIG_SWITCHES.fallUp = undefined; who = new DrawnSurfer(session, { ...f.opts, ...extra }); if (E.TRACE) watch(); } if (t > f.ride.fell - 0.6) who!.draw(t, f.ride.inputs[Math.round(t / STEP) - 1]); } });
}
