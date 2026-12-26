/**
 * Where does an arm's restlessness come from? Each fall drawn at 60 pictures a second, each arm read three times a picture: as it is posed (the solve), after the smoothing layer, and as drawn (after the arms' limits).
 * For each: how fast the upper arm and the forearm go to another direction (swing) and turn about their own length (twist), and the hand's way, in the world, less the hips' way.
 * Env: DIRS, ONLY, FOR (s, 12), ARMS (JSON), OUT (a line of JSON a fall: every picture).
 */
import { appendFileSync } from 'node:fs';
import { Quaternion, Vector3 } from 'three';
import { BONES } from '../../../../src/scene/rig/humanoidBones';
import { RIG_SWITCHES } from '../../../../src/scene/rig/stanceBlend';
import { backKeys, STEP } from './common';
import { DrawnSurfer } from './drawn';
import { forEachFall } from './falls';

type Any = any;
const E = process.env, FOR = Number(E.FOR ?? 12), only = E.ONLY?.split(','), SIDES = ['left', 'right'] as const, STAGES = ['posed', 'smoothed', 'drawn'] as const;
interface Read { way: Vector3[]; turn: Quaternion[]; hand: Vector3 }
class Watch {
  readonly who: DrawnSurfer; readonly pictures: Any[] = []; private was: Record<string, Read[]> = {}; private now: Record<string, Read[]> = {};
  constructor(session: Any, opts: Any) {
    this.who = new DrawnSurfer(session, opts); const rig = (this.who as Any).body.rig, solve = rig.solve.bind(rig), settle = rig.settleArms.bind(rig);
    rig.solve = (...a: Any[]) => { const o = solve(...a); this.now.posed = this.read(); return o; };
    rig.settleArms = (s: Any) => { this.now.smoothed = this.read(); settle(s); };
  }
  private read(): Read[] {
    const { bones } = this.who, at = (n: string) => bones.get(n)!.getWorldPosition(new Vector3()), hips = at(BONES.hips);
    return SIDES.map((s) => { const p = [at(BONES.arm[s]), at(BONES.foreArm[s]), at(BONES.hand[s])]; return { way: [p[1].clone().sub(p[0]).normalize(), p[2].clone().sub(p[1]).normalize()], turn: [BONES.arm[s], BONES.foreArm[s], BONES.hand[s]].map((n) => bones.get(n)!.getWorldQuaternion(new Quaternion())), hand: p[2].sub(hips) }; });
  }
  draw(t: number, clock: number, input: Any, phase: string): void {
    this.who.draw(clock, input); this.now.drawn = this.read(); const weights = (this.who as Any).body.rig.fall.weights;
    const out: Any = { t: +t.toFixed(3), phase, w: [weights.climb, weights.reel, weights.stroke, weights.pull].map((x: number) => +x.toFixed(2)) };
    for (const stage of STAGES) if (this.was[stage] && this.now[stage]) out[stage] = SIDES.map((_, i) => {
      const a = this.was[stage][i], b = this.now[stage][i], row: number[] = [];
      for (const k of [0, 1]) { const swing = a.way[k].angleTo(b.way[k]) * 60, back = new Quaternion().setFromUnitVectors(a.way[k], b.way[k]), left = b.turn[k].clone().multiply(a.turn[k].clone().invert()).multiply(back.invert()); row.push(+swing.toFixed(1), +(2 * Math.acos(Math.min(1, Math.abs(left.w))) * 60).toFixed(1)); }
      row.push(+(b.hand.distanceTo(a.hand) * 60).toFixed(2)); return row; });
    this.pictures.push(out); this.was = this.now; this.now = {};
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
    appendFileSync(E.OUT!, `${JSON.stringify({ arm, fall: `${dir.split('/').pop()} ${f.name} ${f.style}`, on, pictures: who!.pictures })}\n`); who = undefined; made = undefined;
  }, { extra, only: only && ((name, style) => only.includes(name) || only.includes(`${name} ${style}`)),
    before: (session, _w, t, f) => { if (made !== session) { made = session; RIG_SWITCHES.fallUp = undefined; who = new Watch(session, { ...f.opts, ...extra }); } if (t > f.ride.fell - 0.6) who!.draw(t - f.ride.fell, t, f.ride.inputs[Math.round(t / STEP) - 1], 'riding'); } });
}
