/**
 * Plays recorded rides (`record-rides.ts`) through the page's own drawing (`RiderMotion`, then `PosedBody`: the point blend, the motion
 * filter, the rig, the bone blend) on a surfer's real skeleton, and writes the DRAWN bones: what is read here is the skeleton after
 * everything, as the skin takes it. The switches are set as `PhysicalMode` sets them for the owner's address.
 *
 *   ./node_modules/.bin/rolldown docs/research/new-rider/human-movement/tools/draw-rides.ts -o dist/scripts/draw-rides.mjs --format esm --platform node
 *   env IN=<rides.json> OUT=<drawn.json> node dist/scripts/draw-rides.mjs
 */
import '../../../../../scripts/stability-location';
import { readFileSync, writeFileSync } from 'node:fs';
import { Quaternion, Vector3 } from 'three';
import { SETTLE_TIME, standRiseTime } from '../../../../../src/physics/AttachedRider';
import { readGlbSkeleton } from '../../../../../src/scene/rig/glbSkeleton';
import { BONES } from '../../../../../src/scene/rig/humanoidBones';
import { PosedBody } from '../../../../../src/scene/rig/posedBody';
import { RiderMotion } from '../../../../../src/scene/rig/riderMotion';
import { POINT, createRiderVisualState, readRiderSnapshot } from '../../../../../src/scene/rig/riderVisualState';
import { RIG_SWITCHES } from '../../../../../src/scene/rig/stanceBlend';
import { StanceGauge } from '../../../../../src/scene/rig/stanceGauge';

const data = JSON.parse(readFileSync(process.env.IN!, 'utf8'));
const params = new URLSearchParams(data.search);
if (params.get('flows') !== 'three' || params.get('rider') !== 'new') throw new Error('not the owner\'s address');
Object.assign(RIG_SWITCHES, { twistHips: 'whole', turnLead: 'on', turnTrunk: 'into' });
const bytes = readFileSync(process.env.GLB ?? 'public/assets/surfers/surfer1.glb');
const OFF = (process.env.OFF ?? '').split(',').filter(Boolean);
const DEG = 180 / Math.PI;
const NAMES = [
  BONES.hips, ...BONES.spine, BONES.neck, BONES.head,
  ...(['left', 'right'] as const).flatMap((s) => [BONES.shoulder[s], BONES.arm[s], BONES.foreArm[s], BONES.hand[s], BONES.fingers[s][2][0], BONES.upLeg[s], BONES.leg[s], BONES.foot[s], BONES.toe[s]]),
];
const r = (x: number) => Number(x.toFixed(4));

const rides = data.rides.map((ride: any) => {
  const { bones } = readGlbSkeleton(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer);
  const body = new PosedBody(bones);
  const gauge = new StanceGauge(bones);
  // `OFF=bend,lean,reach`: one rule of the rig taken out, to see what it does (a test of the causes, never the game): the trunk's bend
  // toward a low hand, the trunk's lean and fold into a turn, or every hand counting as reaching down.
  for (const rule of OFF) {
    const off = body.rig as any;
    if (rule === 'bend') off.reachBend = () => false;
    else if (rule === 'lean') off.keepLeanLine = () => {};
    else if (rule === 'reach') off.reachDepth = () => 0;
    else throw new Error(`no rule ${rule}`);
  }
  const motion = new RiderMotion();
  const state = createRiderVisualState();
  state.stance = 'regular';
  state.rise = params.get('standRise') === 'gentle' ? standRiseTime('gentle') : SETTLE_TIME;
  state.riseGentle = params.get('standRise') === 'gentle';
  const inverse = new Quaternion();
  const q = new Quaternion();
  const v = new Vector3();
  const frames = ride.frames.map((f: any) => {
    readRiderSnapshot(f.rider.map((x: number | null) => x ?? Number.NaN), f.board, state);
    state.stance = 'regular';
    state.look = f.look;
    state.steer = f.look;
    motion.update(state, f.t);
    state.clock = f.t;
    const raw = state.points.map((p) => p.clone());
    body.update(state);
    const rig = body.rig as any;
    inverse.copy(state.boardQuaternion).invert();
    const onBoard = (p: Vector3) => p.clone().sub(state.boardPosition).applyQuaternion(inverse);
    const j = gauge.joints();
    // The board's levelled heading frame: the nose, and its left.
    const nose = new Vector3(0, 0, 1).applyQuaternion(state.boardQuaternion).setY(0).normalize();
    const left = new Vector3(0, 1, 0).cross(nose).normalize();
    const yaw = (d: Vector3) => Math.atan2(d.dot(left), d.dot(nose)) * DEG;
    const line = (a: Vector3, b: Vector3) => { const d = b.clone().sub(a); return [Math.atan2(d.dot(left), d.y) * DEG, Math.atan2(d.dot(nose), d.y) * DEG, Math.acos(d.y / d.length()) * DEG]; };
    const across = new Vector3(1, 0, 0).applyQuaternion(state.boardQuaternion);
    const m = gauge.measure(state, 'regular');
    return {
      t: r(f.t - ride.stand), phase: state.phase, input: f.input, look: f.look, reserve: f.reserve, speed: f.speed,
      // Every bone's rotation against its parent (what a joint does) and in the world, and the joints' places on the board.
      local: NAMES.map((n) => bones.get(n)!.quaternion.toArray().map(r)),
      world: NAMES.map((n) => bones.get(n)!.getWorldQuaternion(q).toArray().map(r)),
      place: NAMES.map((n) => onBoard(bones.get(n)!.getWorldPosition(v)).toArray().map(r)),
      board: { roll: r(-Math.asin(across.y) * DEG), heading: r(Math.atan2(nose.x, nose.z) * DEG), pitch: r(Math.asin(new Vector3(0, 0, 1).applyQuaternion(state.boardQuaternion).y) * DEG) },
      quaternion: f.board.slice(3, 7),
      physics: { points: raw.map((p) => onBoard(p).toArray().map(r)), trunk: line(raw[POINT.pelvis], raw[POINT.torso]).map(r) },
      drawn: {
        trunk: line(j.spine, j.neck).map(r), pelvisLine: line(bones.get(BONES.hips)!.getWorldPosition(new Vector3()), j.spine).map(r), chestLine: line(bones.get(BONES.spine[2])!.getWorldPosition(new Vector3()), j.neck).map(r),
        pelvisYaw: r(yaw(j.pelvisFacing)), chestYaw: r(yaw(j.chestFacing)), headYaw: r(yaw(j.headFacing)), headPitch: r(Math.asin(j.headFacing.y) * DEG),
        kneeFront: r(m.kneeFront), kneeRear: r(m.kneeRear),
      },
      // The rig's own say on the way, for the causes only: how far each hand is the physics' (1) or the relaxed pose's (0), the alarm, the stage weights.
      cause: { reaching: [r(rig.reaching.left), r(rig.reaching.right)], alarm: r(rig.alarm), armTurn: r(rig.armTurn), hinge: r(rig.hingeAngle * DEG), leanIn: r(rig.leanIn), depth: r(rig.blend.depth), turn: r(rig.blend.turn), stages: Object.fromEntries(Object.entries(rig.stages.weights).map(([k, x]) => [k, r(x as number)])) },
    };
  });
  return { script: ride.script, wave: ride.wave, fell: ride.fell === null ? null : r(ride.fell - ride.stand), cause: ride.cause, frames };
});
writeFileSync(process.env.OUT!, JSON.stringify({ names: NAMES.map((n) => n.replace('mixamorig', '')), rides }));
console.log(rides.length, 'rides drawn');
