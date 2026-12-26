/**
 * Does a forearm or a hand jerk as the surfer takes the board, lets the rail go and lies down again? Each fall drawn at 60 pictures a second: how fast each upper arm and forearm turns in the world, and how much of
 * that is over the middle of the three pictures before and after it (the film test's `switchSpikes`): a flick of one or two pictures. The same for each hand's way past the hips.
 * Env: DIRS, ONLY, FOR (s, 12), ARMS (JSON), OUT (a line of JSON a fall), ALL (every picture's numbers too).
 */
import { appendFileSync } from 'node:fs';
import { Quaternion, Vector3 } from 'three';
import { BONES } from '../../../../src/scene/rig/humanoidBones';
import { RIG_SWITCHES } from '../../../../src/scene/rig/stanceBlend';
import { backKeys, STEP } from './common';
import { DrawnSurfer } from './drawn';
import { forEachFall } from './falls';

type Any = any;
const E = process.env, FOR = Number(E.FOR ?? 12), only = E.ONLY?.split(','), TURNS = [BONES.arm.left, BONES.foreArm.left, BONES.arm.right, BONES.foreArm.right], HANDS = [BONES.hand.left, BONES.hand.right];
const NAMES = ['upper arm left', 'forearm left', 'upper arm right', 'forearm right', 'hand left', 'hand right'];
interface Picture { t: number; phase: string; v: number[] }
class Watch {
  readonly who: DrawnSurfer; pictures: Picture[] = []; private was?: { turns: Quaternion[]; hands: Vector3[] };
  constructor(session: Any, opts: Any) { this.who = new DrawnSurfer(session, opts); }
  draw(t: number, clock: number, input: Any, phase: string): void {
    this.who.draw(clock, input); const { bones } = this.who, hips = bones.get(BONES.hips)!.getWorldPosition(new Vector3());
    const now = { turns: TURNS.map((n) => bones.get(n)!.getWorldQuaternion(new Quaternion())), hands: HANDS.map((n) => bones.get(n)!.getWorldPosition(new Vector3()).sub(hips)) };
    if (this.was) this.pictures.push({ t, phase, v: [...now.turns.map((q, i) => 2 * Math.acos(Math.min(1, Math.abs(q.dot(this.was!.turns[i])))) * 60), ...now.hands.map((p, i) => p.distanceTo(this.was!.hands[i]) * 60)] });
    this.was = now;
  }
}
for (const [arm, extra] of Object.entries(JSON.parse(E.ARMS ?? '{"today":{"climbWater":"board"},"new":{"climbWater":"board","fallUp":"on","fallBody":"muscles"}}')) as [string, Any][]) for (const dir of E.DIRS!.split(',')) {
  let who: Watch | undefined, made: Any;
  forEachFall(dir, (f) => {
    const s = f.session, { surfer, board } = s, keys = backKeys(), left = f.at * STEP; let t = 0, on = -1;
    while (t < FOR && (on < 0 || t < on + 1) && f.next([board.position, surfer.active ? surfer.nodes[0].position : board.position])) {
      const input: Any = { paddle: false, popUp: false, steer: 0, ...(on < 0 ? keys(t, s.rider.attached, s.recovery.state !== 'free') : {}) };
      s.step(STEP, f.own, input); if (f.strikes) s.strike(f.lip); t += STEP; if (s.rider.attached && on < 0) on = t;
      who!.draw(t, left + t, input, on >= 0 ? 'on it again' : s.recovery.state !== 'free' ? 'at the board' : 'in the water');
    }
    const p = who!.pictures, over = p.map((x, i) => x.v.map((v, j) => { const near = [-3, -2, -1, 1, 2, 3].map((d) => p[i + d]?.v[j]).filter((n) => n !== undefined).sort((a, b) => a - b); return near.length ? v - near[Math.floor(near.length / 2)] : 0; }));
    const out: Any = { arm, fall: `${dir.split('/').pop()} ${f.name} ${f.style}`, on: +on.toFixed(3) };
    for (const phase of ['in the water', 'at the board', 'on it again']) out[phase] = NAMES.map((_, j) => { let most = 0, at = 0, fast = 0; p.forEach((x, i) => { if (x.phase !== phase || x.t <= 0) return; fast = Math.max(fast, x.v[j]); if (over[i][j] > most) { most = over[i][j]; at = x.t; } }); return [+most.toFixed(1), +at.toFixed(3), +fast.toFixed(1)]; });
    // Every flick of a forearm over 6 rad/s (the film test's line), and how far it turned in those pictures more than its neighbours, degrees.
    out.flicks = ['at the board', 'on it again', 'in the water'].map((phase) => [1, 3].reduce((n, j) => n + p.filter((x, i) => x.phase === phase && over[i][j] > 6).length, 0)); out.pictures = p.length;
    if (E.ALL) out.all = p.map((x) => [+x.t.toFixed(3), x.phase, ...x.v.map((v) => +v.toFixed(1))]);
    appendFileSync(E.OUT!, `${JSON.stringify(out)}\n`); who = undefined; made = undefined;
  }, { extra, only: only && ((name, style) => only.includes(name) || only.includes(`${name} ${style}`)),
    before: (session, _w, t, f) => { if (made !== session) { made = session; RIG_SWITCHES.fallUp = undefined; who = new Watch(session, { ...f.opts, ...extra }); } if (t > f.ride.fell - 0.6) who!.draw(t - f.ride.fell, t, f.ride.inputs[Math.round(t / STEP) - 1], 'riding'); } });
}
