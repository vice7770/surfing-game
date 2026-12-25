/**
 * How far the waist is wrung in recorded rides (`record.ts`), and how fast the drawn bones turn, on the test skeleton with the game's own drawing.
 *   ./node_modules/.bin/rolldown scripts/assets/people/moves/twist.ts -o dist/scripts/twist.mjs --format esm --platform node
 *   [SHOW=1] [OLD=1: without `turnOver`] [PLAIN=1: without the inertia] node dist/scripts/twist.mjs dist/people-moves/*-regular.json
 */
import { readFileSync } from 'node:fs';
import { Quaternion, Vector3 } from 'three';
import { PosedBody } from '../../../../src/scene/rig/posedBody';
import { RIG_SWITCHES } from '../../../../src/scene/rig/HumanoidRig';
import { createTestHumanoid } from '../../../../src/scene/rig/testHumanoid';
import { RiderMotion } from '../../../../src/scene/rig/riderMotion';
import { NO_STROKE, NO_WHITE, createRiderVisualState, readRiderSnapshot } from '../../../../src/scene/rig/riderVisualState';
import { BONES } from '../../../../src/scene/rig/humanoidBones';
import { SETTLE_TIME, standRiseTime } from '../../../../src/physics/AttachedRider';
Object.assign(RIG_SWITCHES, { twistHips: 'whole', turnLead: 'on', turnTrunk: 'into', bodyMoves: 'clips', backShape: 'human', ...(process.env.OLD ? {} : { turnOver: 'together' }) });
const show = process.env.SHOW === '1';
const steps: Record<string, number[]> = {}, thigh = new Array(18).fill(0);
let total = 0, moments = 0, foldMost = 0, frames = 0;
for (const file of process.argv.slice(2)) {
  const ride = JSON.parse(readFileSync(file, 'utf8'));
  const { root, bones } = createTestHumanoid(1); const body = new PosedBody(bones, process.env.PLAIN ? { bones: false, inertia: false } : {}), rig: any = body.rig;
  const rest = new Map([...bones].map(([n, b]) => [n, b.getWorldQuaternion(new Quaternion()).invert()]));
  const state = createRiderVisualState(), motion = new RiderMotion();
  state.rise = ride.gentle ? standRiseTime('gentle') : SETTLE_TIME; state.riseGentle = ride.gentle;
  let on = false, worst = 0; const was = new Map<string, Quaternion>();
  for (const f of ride.frames) {
    readRiderSnapshot(f.rider.map((x: number | null) => x ?? Number.NaN), f.board, state);
    state.stance = ride.stance; state.separation = f.cause; state.look = state.steer = f.look ?? 0;
    Object.assign(state.held, { stick: f.held[0], crouch: f.held[1], compress: f.held[2] });
    state.touch[0] = f.touch[0] ?? 0; state.touch[1] = f.touch[1] ?? 0; state.pumpSwing = f.swing ?? 0; state.phaseBegan = f.began ?? Number.NaN;
    Object.assign(state.stroke, NO_STROKE, f.stroke); Object.assign(state.white, NO_WHITE, f.white?.from ? f.white : {}); state.swim.holding = Boolean(f.holding);
    motion.update(state, f.t); state.stroking = f.paddle && state.phase === 'prone' ? 1 : 0; state.clock = f.t;
    body.update(state); root.updateMatrixWorld(true);
    const way = (n: string, v: Vector3) => v.applyQuaternion(bones.get(n)!.getWorldQuaternion(new Quaternion()).multiply(rest.get(n)!));
    const hf = way(BONES.hips, new Vector3(0, 0, 1)), hu = way(BONES.hips, new Vector3(0, 1, 0)), cf = way(BONES.spine[2], new Vector3(0, 0, 1)), cu = way(BONES.spine[2], new Vector3(0, 1, 0));
    // The twist: what is left between the facings once the chest is swung back onto the hips the short way.
    const swing = new Quaternion().setFromUnitVectors(cu, hu); cf.applyQuaternion(swing);
    const twist = hf.angleTo(cf) * 57.3, fold = hu.angleTo(cu) * 57.3, toward = cu.dot(hf);
    frames++; if (state.phase !== 'standing') foldMost = Math.max(foldMost, fold);
    if (twist > 50) { total++; if (!on) moments++; if (show) console.log((f.t - ride.zero).toFixed(2), state.phase, 'twist', twist.toFixed(0), 'fold', fold.toFixed(0), 'forward', toward.toFixed(2), 'asked fold', (rig.up.angleTo(rig.fallUp) * 57.3).toFixed(0)); }
    for (const n of [BONES.hips, BONES.spine[2], BONES.head, BONES.upLeg.left, BONES.upLeg.right, BONES.arm.left, BONES.foreArm.left]) { const q = bones.get(n)!.getWorldQuaternion(new Quaternion()), w = was.get(n); if (w && state.phase !== 'standing') { const step = w.angleTo(q) * 60; const e = steps[n] ??= [0, 0]; e[0] = Math.max(e[0], step); if (step > 15) e[1]++; } was.set(n, q); }
    for (const side of ['left', 'right'] as const) { const rel = (a: string, b: string) => bones.get(a)!.getWorldQuaternion(new Quaternion()).multiply(rest.get(a)!).invert().multiply(bones.get(b)!.getWorldQuaternion(new Quaternion()).multiply(rest.get(b)!)); const q = rel(BONES.hips, BONES.upLeg[side]); const tw = 2 * Math.atan2(Math.abs(q.y), Math.abs(q.w)) * 57.3; thigh[Math.min(17, Math.floor(tw / 10))]++; }
    on = twist > 50; worst = Math.max(worst, twist);
  }
  if (worst > 50) console.log(file.split('/').pop(), worst.toFixed(0));
}
console.log({ total, moments, foldMost, frames, thigh: thigh.join(' ') }, JSON.stringify(steps));
