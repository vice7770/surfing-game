/**
 * How far the waist is wrung in recorded rides (`record.ts`), and how fast the drawn bones turn, on the test skeleton with the game's own drawing.
 *   ./node_modules/.bin/rolldown scripts/assets/people/moves/twist.ts -o dist/scripts/twist.mjs --format esm --platform node
 *   [SHOW=1] [FEET=0.2: every step of a foot longer than this, m a picture] [OLD=1: without `turnOver`] [PLAIN=1: without the inertia] [NEWFALL=1: drawn with fallUp, fallBody and duckDrawn] node dist/scripts/twist.mjs dist/people-moves/*-regular.json
 */
import { readFileSync } from 'node:fs';
import { Quaternion, Vector3 } from 'three';
import { PosedBody } from '../../../../src/scene/rig/posedBody';
import { RIG_SWITCHES } from '../../../../src/scene/rig/HumanoidRig';
import { createTestHumanoid } from '../../../../src/scene/rig/testHumanoid';
import { RiderMotion } from '../../../../src/scene/rig/riderMotion';
import { NO_STROKE, NO_WHITE, createRiderVisualState, readRiderSnapshot } from '../../../../src/scene/rig/riderVisualState';
import { BONES } from '../../../../src/scene/rig/humanoidBones';
import { standRiseGentle, standRiseTime } from '../../../../src/physics/AttachedRider';
Object.assign(RIG_SWITCHES, { twistHips: 'whole', turnLead: 'on', turnTrunk: 'into', bodyMoves: 'clips', backShape: 'human', ...(process.env.OLD ? {} : { turnOver: 'together' }), ...(process.env.NEWFALL ? { fallUp: 'on', fallBody: 'muscles', duckDrawn: 'trail' } : {}) });
const show = process.env.SHOW === '1';
const steps: Record<string, number[]> = {}, thigh = new Array(18).fill(0);
const arms: Record<string, Record<string, number>> = {}, legs: Record<string, number> = {}, knee = { count: 0, most: 0, step: 0, fast: 0 }, feet = new Map<string, Vector3>();
let total = 0, moments = 0, foldMost = 0, frames = 0;
for (const file of process.argv.slice(2)) {
  const ride = JSON.parse(readFileSync(file, 'utf8'));
  const { root, bones } = createTestHumanoid(1); const body = new PosedBody(bones, process.env.PLAIN ? { bones: false, inertia: false } : {}), rig: any = body.rig;
  const rest = new Map([...bones].map(([n, b]) => [n, b.getWorldQuaternion(new Quaternion()).invert()]));
  feet.clear();
  const state = createRiderVisualState(), motion = new RiderMotion();
  const rise = ride.rise ?? (ride.gentle ? 'gentle' : undefined); state.rise = standRiseTime(rise); state.riseGentle = standRiseGentle(rise);
  let on = false, worst = 0, grab = 0, grabbed = 0, pitch = 0, pitchAt = 0; const was = new Map<string, Quaternion>();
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
    for (const side of ['left', 'right'] as const) { const rel = (a: string, b: string) => bones.get(a)!.getWorldQuaternion(new Quaternion()).multiply(rest.get(a)!).invert().multiply(bones.get(b)!.getWorldQuaternion(new Quaternion()).multiply(rest.get(b)!)); const q = rel(BONES.hips, BONES.upLeg[side]); const tw = 2 * Math.atan2(Math.abs(q.y), Math.abs(q.w)) * 57.3; thigh[Math.min(17, Math.floor(tw / 10))]++; if (tw > 70) { const where = `${state.phase}${state.swim.climbing ? ', climbs on' : state.swim.ducking ? ', dives' : f.holding ? ', holds the board' : ''}`; legs[where] = (legs[where] ?? 0) + 1; if (process.env.LEGS) console.log(file.split('/').pop(), side, (f.t - ride.zero).toFixed(2), where, tw.toFixed(0)); } }
    // The shoulder: how far the elbow's side is turned about the arm from where it sits with the arm swung the short way from out ahead (every
    // reach a shoulder has lies near that; from the rest pose's arm a raised one is the wrong way round), and how fast it goes round.
    for (const [side, x] of [['left', 1], ['right', -1]] as const) {
      const at = (n: string) => bones.get(n)!.getWorldQuaternion(new Quaternion()).multiply(rest.get(n)!);
      const q = at(BONES.spine[2]).invert().multiply(at(BONES.arm[side])), line = new Vector3(x, 0, 0).applyQuaternion(q), elbow = new Vector3(0, 0, -1).applyQuaternion(q);
      const from = new Vector3(0.7 * x, -0.3, 0.65).normalize(), own = new Vector3(0.3 * x, -0.8, -0.5).projectOnPlane(from).normalize();
      own.applyQuaternion(new Quaternion().setFromUnitVectors(from, line));
      const turned = Math.abs(Math.atan2(line.dot(own.clone().cross(elbow)), own.dot(elbow))) * 57.3, behind = -line.z;
      const where = `${state.phase}${state.swim.climbing ? ', climbs on' : state.swim.ducking ? ', dives' : f.holding ? ', holds the board' : ''}`, e = arms[where] ??= { all: 0, over90: 0, over120: 0, over150: 0, behind: 0 };
      e.all++; if (turned > 90) e.over90++; if (turned > 120) e.over120++; if (turned > 150) e.over150++; if (behind > 0.8) e.behind++;
      const speed = was.get(`${side}arm`), now2 = at(BONES.foreArm[side]); if (speed && (f.holding || state.phase === "fallen" || state.swim.climbing)) { const step = speed.angleTo(now2) * 57.3; (e.fast12 ??= 0); (e.fast30 ??= 0); if (step > 12) e.fast12++; if (step > 30) e.fast30++; e.most = Math.max(e.most ?? 0, Math.round(step)); } was.set(`${side}arm`, now2);
      if (process.env.ARMS && turned > 120) console.log(file.split('/').pop(), side, (f.t - ride.zero).toFixed(2), where, turned.toFixed(0), 'arm (out, up, ahead)', (line.x * x).toFixed(2), line.y.toFixed(2), line.z.toFixed(2));
    }
    if (process.env.TRACE) { const [a, b] = process.env.TRACE.split(',').map(Number), t = f.t - ride.zero; if (t >= a && t <= b) { const d = (v: any) => `${v.length().toFixed(1)}[${v.x.toFixed(1)} ${v.y.toFixed(1)} ${v.z.toFixed(1)}]`; const I = rig.inertia ?? (body as any).inertia; console.log(t.toFixed(3), state.phase, state.swim.climbing, state.swim.ducking); for (const n of (process.env.BONES ?? 'Hips,LeftUpLeg,LeftLeg').split(',')) { const k = I.tracks.find((x: any) => x.bone.name === 'mixamorig' + n); console.log('   ', n.padEnd(10), 'goalRate', d(k.goalRate), 'drawnRate', d(k.drawnRate), 'offset', d(k.offset), 'offRate', d(k.offsetRate), 'decay', k.decay.toFixed(1), 'spread', k.spread); } } }
    // The knee is a hinge: how far the shin is off a plain bend of it, and how fast the foot goes against the hips, m a picture.
    for (const side of ['left', 'right'] as const) {
      const at = (n: string) => bones.get(n)!.getWorldQuaternion(new Quaternion()).multiply(rest.get(n)!);
      const q = at(BONES.upLeg[side]).invert().multiply(at(BONES.leg[side])), off = 2 * Math.atan2(Math.hypot(q.y, q.z), Math.hypot(q.x, q.w)) * 57.3;
      if (off > 30) { knee.count++; knee.most = Math.max(knee.most, off); }
      const p = bones.get(BONES.foot[side])!.getWorldPosition(new Vector3()), w = feet.get(side); if (w && state.phase !== 'standing') { const step = w.distanceTo(p); knee.step = Math.max(knee.step, step); if (step > 0.15) knee.fast++; const hip = feet.get('hips')!, own = p.clone().sub(bones.get(BONES.hips)!.getWorldPosition(new Vector3())).distanceTo(w.clone().sub(hip)); if (step > Number(process.env.FEET || Infinity)) console.log(file.split('/').pop(), side, (f.t - ride.zero).toFixed(2), state.phase, state.swim.climbing ? 'climbs on' : '', step.toFixed(2), 'against the hips', own.toFixed(2)); } feet.set(side, p);
    }
    feet.set('hips', bones.get(BONES.hips)!.getWorldPosition(new Vector3()));
    const held = state.phase === 'standing' ? rig.pose.grab.share : 0; if (held > 0.5) grabbed += 1 / 60; grab = Math.max(grab, held);
    const nose = -Math.asin(new Vector3(0, 0, 1).applyQuaternion(state.boardQuaternion).y) * 57.3; if (f.t > ride.zero && nose > pitch) { pitch = nose; pitchAt = f.t - ride.zero; }
    on = twist > 50; worst = Math.max(worst, twist);
  }
  if (process.env.TELL) console.log(file.split('/').pop(), `hand on the rail ${grab.toFixed(2)}, ${grabbed.toFixed(1)} s; nose down at most ${pitch.toFixed(0)} at ${pitchAt.toFixed(1)} s`);
  if (worst > 50) console.log(file.split('/').pop(), worst.toFixed(0));
}
console.log({ total, moments, foldMost, frames, thigh: thigh.join(' '), legs, knee }, JSON.stringify(steps));
console.table(arms);
