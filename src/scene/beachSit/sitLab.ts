import { Matrix4, Quaternion, Vector3 } from 'three';
import { BEACH_BOARD_SHAPE as BOARD } from '../board/beachBoardShape';
import type { BeachWalker, BeachWalkerTerrain } from '../BeachWalker';
import { BONES, MIDDLE_FINGER, type Side } from '../rig/humanoidBones';
import { SIDES } from './SitBody';
import { SIT } from './sitPlan';

/** Measures the sitting surfer (tests and tables only): every frame's joints, angles, contacts and clearances, read off the drawn bones. */
export interface SitFrame {
  time: number;
  state: string;
  t: number;
  at: Map<string, Vector3>;
  /** Degrees. */
  angles: Record<string, number>;
  /** m: how far each wrist is from where it should be; how far apart arms and legs, and arms, legs and the board, are (less than 0: through each other). */
  miss: Record<Side, number>;
  armLeg: number;
  armBoard: number;
  legBoard: number;
  handBoard: number;
  hips: Vector3;
  weight: Vector3;
  /** How far the weight is outside what carries it (the soles, a hand on the sand, the seat), seen from above, m. */
  unheld: number;
  board: Matrix4;
  /** How the thigh is turned in the pelvis and the shin in the thigh, as the bones have it. */
  turns: Record<Side, [thigh: Quaternion, shin: Quaternion]>;
}

const DEG = 180 / Math.PI;
const { width, rocker, thickness } = BOARD.curves;

/** How far a point of the board's own frame is outside the board, m, about (less than 0 inside). */
function outside(p: Vector3): number {
  const c = BOARD.centerOfMass;
  const s = (p.z + c.z) / BOARD.length + 0.5;
  const at = Math.min(1, Math.max(0, s));
  const x = p.x + c.x;
  const half = Math.max(0.01, width(at) / 2);
  const thick = Math.max(0.012, thickness(at));
  const middle = rocker(at) + thick / 2 - c.y;
  // Its section as a flat box with round rails.
  const r = thick / 2;
  const dx = Math.max(0, Math.abs(x) - (half - r));
  const dy = Math.abs(p.y - middle);
  const dz = Math.max(0, Math.abs(p.z + c.z) - BOARD.length / 2);
  return Math.hypot(dx, dz) > 0 ? Math.hypot(dx, dy, dz) - r : dy - r;
}

/** The least distance between two segments, m. */
function segments(a: Vector3, b: Vector3, c: Vector3, d: Vector3): number {
  let least = Infinity;
  const p = new Vector3();
  const q = new Vector3();
  for (let i = 0; i <= 12; i += 1) {
    p.lerpVectors(a, b, i / 12);
    const cd = q.subVectors(d, c);
    const t = Math.min(1, Math.max(0, p.clone().sub(c).dot(cd) / cd.lengthSq()));
    least = Math.min(least, p.distanceTo(c.clone().addScaledVector(cd, t)));
  }
  return least;
}

/** How far a point is outside the smallest outline round some others, seen from above, m. */
function outsideOf(p: Vector3, points: readonly { x: number; z: number }[]): number {
  let most = -Infinity;
  for (let i = 0; i < 72; i += 1) {
    const [x, z] = [Math.cos((i * Math.PI) / 36), Math.sin((i * Math.PI) / 36)];
    most = Math.max(most, p.x * x + p.z * z - Math.max(...points.map((o) => o.x * x + o.z * z)));
  }
  return Math.max(0, most);
}

/** Radii of what is drawn round the bones, m (choices, from the five surfers' skins). */
const THICK = { upper: 0.04, fore: 0.033, hand: 0.017, thigh: 0.062, shank: 0.043 };

export function lookAt(walker: BeachWalker, time: number, terrain: BeachWalkerTerrain): SitFrame {
  const sit = walker.sitting!;
  const { body } = sit;
  walker.group.updateMatrixWorld(true);
  const at = new Map<string, Vector3>();
  const get = (name: string) => {
    let found = at.get(name);
    if (!found) at.set(name, (found = new Vector3().setFromMatrixPosition(body.bone(name).matrixWorld)));
    return found;
  };
  for (const name of [BONES.head, BONES.neck, BONES.hips, BONES.toe.left, BONES.toe.right]) get(name);
  const angles: Record<string, number> = {};
  const hips = new Vector3();
  const pelvis = new Quaternion();
  const chest = new Quaternion();
  const head = new Quaternion();
  if (sit.state === 'walk' || sit.state === 'settle') body.stand(walker.position.x, walker.position.y, walker.position.z, walker.heading);
  body.readTrunk(hips, pelvis, chest, head);
  const place = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), body.heading);
  const down = (turn: Quaternion) => new Vector3(0, -1, 0).applyQuaternion(turn).applyQuaternion(place);
  const line = (a: string, b: string) => get(b).clone().sub(get(a)).normalize();
  angles.back = pelvis.angleTo(chest) * DEG;
  angles.neck = chest.angleTo(head) * DEG;
  angles.trunk = Math.acos(Math.min(1, -down(chest).y)) * DEG;
  const miss = { left: 0, right: 0 } as Record<Side, number>;
  let [armLeg, armBoard, legBoard, handBoard] = [Infinity, Infinity, Infinity, Infinity];
  const board = walker.carriedBoard.matrixWorld.clone();
  const undo = board.clone().invert();
  const toBoard = (a: Vector3, b: Vector3, r: number) => {
    let least = Infinity;
    for (let i = 0; i <= 10; i += 1) least = Math.min(least, outside(new Vector3().lerpVectors(a, b, i / 10).applyMatrix4(undo)) - r);
    return least;
  };
  const parts = SIDES.map((side) => {
    const wrist = get(BONES.hand[side]);
    const knuckles = get(BONES.fingers[side][MIDDLE_FINGER][0]);
    return {
      arm: [[get(BONES.arm[side]), get(BONES.foreArm[side]), THICK.upper], [get(BONES.foreArm[side]), wrist, THICK.fore], [wrist, knuckles, THICK.hand]] as [Vector3, Vector3, number][],
      leg: [[get(BONES.upLeg[side]), get(BONES.leg[side]), THICK.thigh], [get(BONES.leg[side]), get(BONES.foot[side]), THICK.shank]] as [Vector3, Vector3, number][],
    };
  });
  for (const side of SIDES) {
    const thigh = line(BONES.upLeg[side], BONES.leg[side]);
    const shank = line(BONES.leg[side], BONES.foot[side]);
    const upper = line(BONES.arm[side], BONES.foreArm[side]);
    const fore = line(BONES.foreArm[side], BONES.hand[side]);
    angles[`${side} knee`] = thigh.angleTo(shank) * DEG;
    angles[`${side} hip`] = thigh.angleTo(down(pelvis)) * DEG;
    const foot = body.footTurn(side);
    // The shin against the sole's upright: + the knee ahead over the toes.
    const ahead = new Vector3(0, 0, 1).applyQuaternion(foot);
    angles[`${side} ankle`] = Math.asin(shank.clone().negate().dot(ahead)) * DEG;
    angles[`${side} elbow`] = upper.angleTo(fore) * DEG;
    angles[`${side} shoulder`] = upper.angleTo(down(chest)) * DEG;
    angles[`${side} wrist`] = fore.angleTo(line(BONES.hand[side], BONES.fingers[side][MIDDLE_FINGER][0])) * DEG;
    const target = sit.moment.hands[side].at.clone().applyMatrix4(body.place);
    miss[side] = sit.state === 'walk' || sit.state === 'settle' ? 0 : target.distanceTo(get(BONES.hand[side]));
  }
  for (const { arm } of parts) {
    for (const [a, b, r] of arm) {
      for (const { leg } of parts) for (const [c, d, s] of leg) armLeg = Math.min(armLeg, segments(a, b, c, d) - r - s);
      armBoard = Math.min(armBoard, toBoard(a, b, r));
    }
    handBoard = Math.min(handBoard, toBoard(arm[2][0], arm[2][1], arm[2][2]));
  }
  for (const { leg } of parts) for (const [a, b, r] of leg) legBoard = Math.min(legBoard, toBoard(a, b, r));
  const turned = (side: Side): [Quaternion, Quaternion] => [body.bone(BONES.upLeg[side]).quaternion.clone(), body.bone(BONES.leg[side]).quaternion.clone()];
  const weight = body.weight(new Vector3()).applyMatrix4(body.place);
  const middle = hips.clone().applyMatrix4(body.place);
  const held: { x: number; z: number }[] = [];
  const ground = (v: Vector3) => terrain.heightAt(v.x, v.z);
  for (const side of SIDES) {
    const [ankle, ball] = [get(BONES.foot[side]), get(BONES.toe[side])];
    if (ball.y - ground(ball) < body.toeHeight + 0.01) {
      held.push(ball, ball.clone().lerp(ankle, -0.35));
      if (ankle.y - ground(ankle) < body.ankleHeight + 0.01) held.push(ankle.clone().lerp(ball, -0.35));
    }
    const palm = get(BONES.fingers[side][MIDDLE_FINGER][0]);
    if (palm.y - ground(palm) < 0.045) held.push(palm);
  }
  // The board that lies under both hands carries what they lean on it.
  if (sit.state === 'down' && sit.t > SIT.laid - 0.1 && sit.t < SIT.free) held.push(...SIDES.map((side) => get(BONES.fingers[side][MIDDLE_FINGER][0])));
  if (middle.y - ground(middle) < body.seat + 0.005) held.push(...[-1, 1].flatMap((a) => [-1, 1].map((b) => ({ x: middle.x + a * 0.12, z: middle.z + b * 0.08 }))));
  return {
    unheld: outsideOf(weight, held), time, state: sit.state, t: sit.t, at, angles, miss, armLeg, armBoard, legBoard, handBoard,
    hips: middle, weight, board,
    turns: { left: turned('left'), right: turned('right') },
  };
}

export interface SitRun {
  /** The stick before the press, for how long, s, and then what is pressed and pushed when, s after it. */
  pace?: number;
  walk?: number;
  press?: readonly number[];
  stick?: readonly (readonly [from: number, to: number])[];
  /** How long to look, s after the first press. */
  seconds: number;
  heading?: number;
  dt?: number;
}

/** Walks, presses and pushes as asked, and looks at every frame from the press on. */
export function sitRun(walker: BeachWalker, terrain: BeachWalkerTerrain, { pace = 0, walk = 0.5, press = [0], stick = [], seconds, heading = 0, dt = 1 / 120 }: SitRun): SitFrame[] {
  walker.reset(new Vector3(0, terrain.heightAt(0, 0), 0));
  walker.heading = heading;
  walker.runner!.reset(walker.position, heading);
  const ahead = new Vector3(Math.sin(heading), 0, Math.cos(heading));
  const none = new Vector3();
  for (let t = 0; t < walk; t += dt) walker.update(dt, pace > 0 ? ahead.clone().multiplyScalar(pace) : none, terrain);
  const frames: SitFrame[] = [];
  let next = 0;
  for (let i = 0; i * dt < seconds; i += 1) {
    const t = i * dt;
    if (next < press.length && t >= press[next] - 1e-9) { walker.sitting!.press(); next += 1; }
    walker.update(dt, stick.some(([from, to]) => t >= from && t < to) ? ahead.clone().multiplyScalar(0.45) : none, terrain);
    frames.push(lookAt(walker, t, terrain));
  }
  return frames;
}
