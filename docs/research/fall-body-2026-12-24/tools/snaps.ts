/**
 * Does an upper arm snap round, from a fall to a second after the surfer lies on the board again? Each fall drawn at 60 and at 30 pictures a second: how far each upper arm turns on the chest from one picture to the next,
 * the pictures over 60°, and the drawn arms' limits: an upper arm or a forearm turned past 90° about its own length, an upper arm swung over 145° from its rest into the neck (its twist means nothing there), one raised and more than 45° behind the chest, an elbow folded tighter than 25°, a hand (wrist or knuckles) more than 2 cm inside the trunk's oval (`through.ts`'s).
 * Env: DIRS, ONLY, FOR (s, 12), ARMS (JSON: name -> options, the drawing's too), OUT (a line of JSON a fall), OVER (60).
 */
import { appendFileSync } from 'node:fs';
import { Quaternion, Vector3 } from 'three';
import { ArmTwist } from '../../../../src/scene/rig/armTwist';
import { BONES } from '../../../../src/scene/rig/humanoidBones';
import { RIG_SWITCHES } from '../../../../src/scene/rig/stanceBlend';
import { backKeys, STEP } from './common';
import { DrawnSurfer } from './drawn';
import { forEachFall } from './falls';

type Any = any;
const E = process.env, FOR = Number(E.FOR ?? 12), OVER = Number(E.OVER ?? 60), only = E.ONLY?.split(','), D = 180 / Math.PI, SIDES = ['left', 'right'] as const, WIDE = 0.15, DEEP = 0.11;
const PHASES = ['falling', 'swimming', 'at the board', 'on it again'] as const;
/** One drawn surfer at one picture rate, and what its arms did. */
class Watch {
  readonly who: DrawnSurfer; private was?: Quaternion[]; private solved: Vector3[] = []; private has = false; private hands?: Vector3[]; private readonly twists: Any;
  readonly out: Record<string, Any> = Object.fromEntries(PHASES.map((p) => [p, { pictures: 0, over: 0, most: 0, when: 0, upper: 0, neck: 0, back: 0, fore: 0, fold: 0, hand: 0, deepest: 0, holds: 0, off: [] as number[], fast: 0, speeds: [] as number[] }]));
  constructor(session: Any, opts: Any, readonly every: number) {
    this.who = new DrawnSurfer(session, opts); const { bones } = this.who, of = (n: string, c: string) => { const b = bones.get(n)!; b.updateMatrixWorld(true); return new ArmTwist(b, bones.get(c)!.position.clone().normalize(), new Vector3(0, 0, 1)); };
    // Where the solve puts each hand, before the smoothing layer: a hand that has the board is to be there.
    const rig = (this.who as Any).body.rig, solve = rig.solve.bind(rig); rig.solve = (...a: Any[]) => { const o = solve(...a); this.solved = SIDES.map((s) => bones.get(BONES.hand[s])!.getWorldPosition(new Vector3())); this.has = rig.fall.weights.climb > 0.95; return o; };
    this.twists = SIDES.map((s) => [of(BONES.arm[s], BONES.foreArm[s]), of(BONES.foreArm[s], BONES.hand[s])]);
  }
  draw(k: number, t: number, input: Any, phase?: string, since = 0): void {
    if (k % this.every) return;
    this.who.draw(t, input); const { bones } = this.who, turn = (n: string) => bones.get(n)!.getWorldQuaternion(new Quaternion()), at = (n: string) => bones.get(n)!.getWorldPosition(new Vector3()), chest = turn(BONES.spine[2]).invert(), now = SIDES.map((s) => chest.clone().multiply(turn(BONES.arm[s])));
    if (phase && this.was) { const o = this.out[phase]; o.pictures += 1;
      const hips = at(BONES.hips), neck = at(BONES.neck), long = neck.distanceTo(hips), line = neck.clone().sub(hips).normalize(), across = at(BONES.arm.left).sub(at(BONES.arm.right)); across.addScaledVector(line, -across.dot(line)).normalize(); const front = new Vector3().crossVectors(line, across);
      SIDES.forEach((s, i) => { const a = 2 * Math.acos(Math.min(1, Math.abs(now[i].dot(this.was![i])))) * D; if (a > OVER) o.over += 1; if (a > o.most) { o.most = a; o.when = since; }
        const far = this.twists[i][0].swung() * D > 145; if (far) o.neck += 1; else if (Math.abs(this.twists[i][0].now()) * D > 90) o.upper += 1;
        const way = at(BONES.foreArm[s]).sub(at(BONES.arm[s])).normalize().applyQuaternion(chest); if (way.y > 0 && way.z < -0.7) o.back += 1; if (Math.abs(this.twists[i][1].now()) * D > 90) o.fore += 1;
        const elbow = at(BONES.foreArm[s]); if (at(BONES.arm[s]).sub(elbow).angleTo(at(BONES.hand[s]).sub(elbow)) * D < 25) o.fold += 1;
        const deep = Math.max(...[BONES.hand[s], BONES.fingers[s][2][0]].map((n) => { const p = at(n).sub(hips), up = p.dot(line); if (up < 0 || up > long) return 0; return (1 - Math.min(1, Math.hypot(p.dot(across) / WIDE, p.dot(front) / DEEP))) * DEEP; }));
        if (this.has && phase === 'at the board') { o.holds += 1; o.off.push(+at(BONES.hand[s]).distanceTo(this.solved[i]).toFixed(3)); }
        if (deep > 0.02) o.hand += 1; o.deepest = Math.max(o.deepest, deep); }); }
    // How fast each hand goes past the chest, m/s.
    const middle = at(BONES.spine[2]), hands = SIDES.map((s) => at(BONES.hand[s]).sub(middle).applyQuaternion(chest));
    if (phase && this.hands) SIDES.forEach((_, i) => { const v = hands[i].distanceTo(this.hands![i]) * 60 / this.every; this.out[phase].speeds.push(+v.toFixed(1)); if (v > 8) this.out[phase].fast += 1; });
    this.hands = hands; this.was = now;
  }
}
for (const [arm, extra] of Object.entries(JSON.parse(E.ARMS ?? '{"today":{"climbWater":"board"},"new":{"climbWater":"board","fallUp":"on","fallBody":"muscles"}}')) as [string, Any][]) for (const dir of E.DIRS!.split(',')) {
  let who: Watch[] = [], made: Any, k = 0;
  forEachFall(dir, (f) => {
    const s = f.session, { surfer, board } = s, keys = backKeys(), left = f.at * STEP; let t = 0, on = -1;
    for (const w of who) w.draw(k, left, f.ride.inputs[f.at - 1], 'falling', 0);
    while (t < FOR && (on < 0 || t < on + 1) && f.next([board.position, surfer.active ? surfer.nodes[0].position : board.position])) {
      const input: Any = { paddle: false, popUp: false, steer: 0, ...(on < 0 ? keys(t, s.rider.attached, s.recovery.state !== 'free') : {}) };
      s.step(STEP, f.own, input); if (f.strikes) s.strike(f.lip); t += STEP; k += 1; if (s.rider.attached && on < 0) on = t;
      const phase = on >= 0 ? 'on it again' : s.recovery.state !== 'free' ? 'at the board' : who[0].who.state.swim.stroking ? 'swimming' : 'falling';
      for (const w of who) w.draw(k, left + t, input, phase, on >= 0 ? t - on : t);
    }
    for (const w of who) appendFileSync(E.OUT!, `${JSON.stringify({ arm, fall: `${dir.split('/').pop()} ${f.name} ${f.style}`, rate: 60 / w.every, on, ...w.out })}\n`);
    who = []; made = undefined;
  }, { extra, only: only && ((name, style) => only.includes(name) || only.includes(`${name} ${style}`)),
    before: (session, _w, t, f) => { if (made !== session) { made = session; k = 0; RIG_SWITCHES.fallUp = undefined; who = [1, 2].map((n) => new Watch(session, { ...f.opts, ...extra }, n)); } k += 1; if (t > f.ride.fell - 0.6) for (const w of who) w.draw(k, t, f.ride.inputs[Math.round(t / STEP) - 1]); } });
}
