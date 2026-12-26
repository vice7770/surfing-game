/**
 * What the arms' settling (`HumanoidRig.settleArms`) is given, picture by picture, for playing it alone again with `armplay.ts`: each fall drawn at 60 and at 30 pictures a second, from 0.6 s before it to a second after the surfer lies on the board again.
 * A picture: its second since the fall, its phase, whether fallen, the weights of the climb and the reel; then the bones from the hips to the hands after the smoothing layer, where the solve had each wrist and hand, and how the arms were drawn;
 * then the board: whether the surfer is climbing onto it, the weight of the pull, which rail the hands have and whether the nose's grip is the left hand's, the board's place and turn, the physics' chest; and the head's bone (`BOARD_ROW`).
 * Env: DIRS, ONLY, FOR (s, 12), ARMS (JSON), OUT (a line of JSON a fall; the numbers in OUT.bin).
 */
import { appendFileSync } from 'node:fs';
import { BONES } from '../../../../src/scene/rig/humanoidBones';
import { RIG_SWITCHES } from '../../../../src/scene/rig/stanceBlend';
import { backKeys, STEP } from './common';
import { CHAIN, HAND_BONES } from './armchain';
import { DrawnSurfer } from './drawn';
import { forEachFall } from './falls';

type Any = any;
const E = process.env, FOR = Number(E.FOR ?? 12), only = E.ONLY?.split(','), PHASES = ['riding', 'falling', 'swimming', 'at the board', 'on it again'];
class Watch {
  readonly who: DrawnSurfer; readonly rows: number[] = []; private now: number[] = [];
  constructor(session: Any, opts: Any, readonly every: number) {
    this.who = new DrawnSurfer(session, opts); const { bones } = this.who, rig = (this.who as Any).body.rig, settle = rig.settleArms.bind(rig), plant = rig.plantHands.bind(rig);
    const see = () => { this.now = CHAIN.flatMap((n) => { const b = bones.get(n)!; return [...b.position.toArray(), ...b.quaternion.toArray()] as number[]; }); };
    let settling = false;
    rig.plantHands = (s: Any) => { plant(s); if (settling) see(); };
    rig.settleArms = (s: Any) => { see(); settling = true; settle(s); settling = false; for (const side of ['left', 'right'] as const) this.now.push(...rig.solvedArm[side].wrist.toArray(), ...rig.solvedArm[side].hand.toArray()); this.now.push(...HAND_BONES.flatMap((n) => bones.get(n)!.quaternion.toArray() as number[]), s.swim.climbing ? 1 : 0, rig.fall.weights.pull, rig.fall.nearRail, rig.gripNose === 'left' ? 1 : 0, ...s.boardPosition.toArray(), ...s.boardQuaternion.toArray(), ...s.points[1].toArray(), ...bones.get(BONES.head)!.position.toArray(), ...bones.get(BONES.head)!.quaternion.toArray()); };
  }
  draw(k: number, clock: number, since: number, input: Any, phase: string): void {
    if (k % this.every) return;
    this.who.draw(clock, input); const { climb, reel } = (this.who as Any).body.rig.fall.weights, { state } = this.who;
    this.rows.push(since, PHASES.indexOf(phase === 'falling' && state.swim.stroking ? 'swimming' : phase), state.phase === 'fallen' ? 1 : 0, climb, reel, ...this.now);
  }
}
for (const [arm, extra] of Object.entries(JSON.parse(E.ARMS ?? '{"today":{"climbWater":"board"},"new":{"climbWater":"board","fallUp":"on","fallBody":"muscles"}}')) as [string, Any][]) for (const dir of E.DIRS!.split(',')) {
  let who: Watch[] = [], made: Any, k = 0;
  forEachFall(dir, (f) => {
    const s = f.session, { surfer, board } = s, keys = backKeys(), left = f.at * STEP; let t = 0, on = -1;
    while (t < FOR && (on < 0 || t < on + 1.2) && f.next([board.position, surfer.active ? surfer.nodes[0].position : board.position])) {
      const input: Any = { paddle: false, popUp: false, steer: 0, ...(on < 0 ? keys(t, s.rider.attached, s.recovery.state !== 'free') : {}) };
      s.step(STEP, f.own, input); if (f.strikes) s.strike(f.lip); t += STEP; k += 1; if (s.rider.attached && on < 0) on = t;
      for (const w of who) w.draw(k, left + t, t, input, on >= 0 ? 'on it again' : s.recovery.state !== 'free' ? 'at the board' : 'falling');
    }
    for (const w of who) { const data = Float32Array.from(w.rows); appendFileSync(`${E.OUT!}.bin`, Buffer.from(data.buffer)); appendFileSync(E.OUT!, `${JSON.stringify({ arm, fall: `${dir.split('/').pop()} ${f.name} ${f.style}`, rate: 60 / w.every, left, on, numbers: data.length })}\n`); }
    who = []; made = undefined;
  }, { extra, only: only && ((name, style) => only.includes(name) || only.includes(`${name} ${style}`)),
    before: (session, _w, t, f) => { if (made !== session) { made = session; k = 0; RIG_SWITCHES.fallUp = undefined; who = [1, 2].map((n) => new Watch(session, { ...f.opts, ...extra }, n)); } k += 1; if (t > f.ride.fell - 0.6) for (const w of who) w.draw(k, t, t - f.ride.fell, f.ride.inputs[Math.round(t / STEP) - 1], 'riding'); } });
}
