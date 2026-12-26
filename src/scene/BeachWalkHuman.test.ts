import { readFileSync } from 'node:fs';
import { Group, Quaternion, Vector3 } from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_SURFER, SURFER_BODIES, SURFER_HEIGHTS, type SurferBody } from '../game/SurferChoice';
import { BeachWalker } from './BeachWalker';
import { standAt } from './beachGaitLab';
import { SkinnedSurfer } from './character/SkinnedSurfer';
import { readGlbSkeleton } from './rig/glbSkeleton';
import { BEACH_BOARD_SHAPE } from './board/beachBoardShape';
import { BONES } from './rig/humanoidBones';

/** Walk round 8 (`?walkGait=human`): a person's upper body on the smooth walk, against the footage's figures. */
const BODIES = SURFER_BODIES.map(({ id }) => id);
const DEG = 180 / Math.PI;
const DT = 1 / 240;
/** The stick at a slow start, a stroll and the arrow keys' walk (0.45, 0.94 and 1.35 m/s). */
const PACES = [0.12, 0.3, 0.45];
afterEach(() => vi.restoreAllMocks());

async function walkerFor(id: SurferBody, gait = 'human') {
  const { root, bones } = readGlbSkeleton(Uint8Array.from(readFileSync(`public/assets/surfers/${id}.glb`)).buffer);
  vi.spyOn(SkinnedSurfer, 'load').mockResolvedValue({ group: new Group().add(root), setOutfit() {} } as unknown as SkinnedSurfer);
  const walker = new (BeachWalker as unknown as new (mode: string, gait?: string) => BeachWalker)('run', gait);
  await walker.setSurfer({ ...DEFAULT_SURFER, body: id });
  vi.restoreAllMocks();
  return { walker, root, bones, at: (name: string) => bones.get(name)!.getWorldPosition(new Vector3()) };
}
type Body = Awaited<ReturnType<typeof walkerFor>>;
const flat = { heightAt: () => 0, canWalk: () => true };

/** Walk straight along +Z from a stand (so world axes are the walker's) and look at every frame from `from` to `to` s. */
function walk({ walker }: Body, pace: number, from: number, to: number, look: (share: number, t: number) => void): void {
  standAt(walker);
  for (let i = 1; i <= Math.round(to / DT); i += 1) {
    walker.update(DT, new Vector3(0, 0, pace), flat);
    if (i * DT < from) continue;
    walker.group.updateMatrixWorld(true);
    look(walker.runner!.phase, i * DT);
  }
}

/** Where the free palm faces: from the first finger's knuckle to the little finger's, cross the hand's length. */
function palm({ at }: { at(name: string): Vector3 }): Vector3 {
  const [, index, middle, , little] = BONES.fingers.left;
  return at(little[0]).sub(at(index[0])).cross(at(middle[0]).sub(at(BONES.hand.left))).normalize();
}

describe('the free hand', () => {
  it.each(BODIES)('%s: the palm never faces up or forward, and the fingers curl toward it, each a bit differently', async (id) => {
    const body = await walkerFor(id);
    for (const pace of PACES) {
      let up = -1;
      let ahead = -1;
      let inward = 1;
      walk(body, pace, 2, 5, () => {
        const p = palm(body);
        up = Math.max(up, p.y);
        ahead = Math.max(ahead, p.z);
        inward = Math.min(inward, -p.x);
      });
      expect(up).toBeLessThan(0.1);
      expect(ahead).toBeLessThan(0);
      // Toward the thigh, or the belly in front: never turned right back.
      expect(inward).toBeGreaterThan(0.4);
      const p = palm(body);
      const lean = BONES.fingers.left.slice(1).map(([first, second]) => Math.asin(body.at(second).sub(body.at(first)).normalize().dot(p)) * DEG);
      for (let i = 1; i < lean.length; i += 1) expect(lean[i]).toBeGreaterThan(lean[i - 1] + 2);
      expect(lean[3]).toBeLessThan(60);
    }
  }, 600000);
});

/** The free arm this frame: the upper arm and the forearm from hanging (+ ahead), the elbow's bend, the upper arm out from the body, deg. */
function freeArm({ at }: Body) {
  const shoulder = at(BONES.arm.left);
  const elbow = at(BONES.foreArm.left);
  const wrist = at(BONES.hand.left);
  const upper = elbow.clone().sub(shoulder).normalize();
  const fore = wrist.clone().sub(elbow).normalize();
  return { upper: Math.atan2(upper.z, -upper.y) * DEG, elbow: upper.angleTo(fore) * DEG, out: Math.asin(upper.x) * DEG };
}

const toSegment = (p: Vector3, a: Vector3, b: Vector3) => {
  const ab = b.clone().sub(a);
  return p.distanceTo(a.clone().addScaledVector(ab, Math.max(0, Math.min(1, p.clone().sub(a).dot(ab) / ab.lengthSq()))));
};

describe('the free arm', () => {
  // Bands: a stroll as the surfers of clip 1045 (forward 16-25, back 0 +-5, elbow 10-20 and 0-5), the walk between them
  // and the free walkers.
  it.each(BODIES)('%s: goes ahead with the board-side heel, comes back and waits, clear of the thigh', async (id) => {
    const body = await walkerFor(id);
    for (const [pace, front, back] of [[0.3, [16, 28], [-6, 3]], [0.45, [22, 34], [-13, -5]]] as const) {
      const seen: { share: number; upper: number; elbow: number; out: number }[] = [];
      let clear = Infinity;
      walk(body, pace, 4, 8, (share) => {
        seen.push({ share: (share + 0.5) % 1, ...freeArm(body) });
        const thigh = [body.at(BONES.upLeg.left), body.at(BONES.leg.left)] as const;
        for (const name of [BONES.hand.left, ...BONES.fingers.left.map((joints) => joints[2])]) clear = Math.min(clear, toSegment(body.at(name), ...thigh));
      });
      const ahead = seen.reduce((a, b) => (b.upper > a.upper ? b : a));
      const behind = seen.reduce((a, b) => (b.upper < a.upper ? b : a));
      expect(ahead.upper).toBeGreaterThan(front[0]);
      expect(ahead.upper).toBeLessThan(front[1]);
      expect(behind.upper).toBeGreaterThan(back[0]);
      expect(behind.upper).toBeLessThan(back[1]);
      // At the heel's contact or up to a tenth of a stride after it.
      expect((ahead.share + 0.02) % 1).toBeLessThan(0.12);
      expect(ahead.elbow).toBeGreaterThan(behind.elbow + 10);
      // The wait: within a sixth of the swing of its furthest back for a third of the stride and more.
      const wait = seen.filter((s) => s.upper < behind.upper + (ahead.upper - behind.upper) / 6).length / seen.length;
      expect(wait).toBeGreaterThan(0.35);
      for (const s of seen) { expect(s.out).toBeGreaterThan(7); expect(s.out).toBeLessThan(16); }
      // (From the thigh's bone: its flesh is about 7 cm on the women and 9 on the men there.)
      expect(clear).toBeGreaterThan(id === 'surfer1' || id === 'surfer2' ? 0.075 : 0.095);
    }
  }, 600000);
});

/** The carried board's nose down from level, deg. */
const noseDown = ({ walker }: Body) => -Math.asin(new Vector3(0, 0, 1).applyQuaternion(walker.carriedBoard.getWorldQuaternion(new Quaternion())).y) * DEG;

describe('the carried board', () => {
  // Clip 1045: 13-17 deg nose down as the board-side heel lands, 0-3 as the other lands, once a stride, never up.
  it.each(BODIES)('%s: its nose dips with the board-side heel and comes level with the other, the hand stays on the rail', async (id) => {
    const body = await walkerFor(id);
    const { walker, at } = body;
    const stepper = walker.runner as unknown as { state: Record<'left' | 'right', { stance: boolean }> };
    for (const pace of PACES) {
      const contact: Record<'left' | 'right', number[]> = { left: [], right: [] };
      const middle: number[] = [];
      const sideways: number[] = [];
      const was = { left: true, right: true };
      let up = Infinity;
      let off = 0;
      walk(body, pace, 0, 8, (_, t) => {
        const nose = noseDown(body);
        up = Math.min(up, nose);
        const { grip } = (walker as unknown as { hold: { grip: Vector3 } }).hold;
        off = Math.max(off, walker.carriedBoard.localToWorld(grip.clone()).distanceTo(at(BONES.hand.right)));
        for (const side of ['left', 'right'] as const) {
          const { stance } = stepper.state[side];
          if (t > 4 && stance && !was[side]) contact[side].push(nose);
          was[side] = stance;
        }
        // Seen from the front, the nose's tip stays on the board's side of the body.
        const { centerOfMass, curves, length } = BEACH_BOARD_SHAPE;
        const tip = walker.carriedBoard.localToWorld(new Vector3(-centerOfMass.x, curves.rocker(1) - centerOfMass.y, length / 2 - centerOfMass.z));
        if (t > 4) {
          expect(tip.x - at(BONES.hips).x).toBeLessThan(-0.01);
          const ahead = new Vector3(0, 0, 1).applyQuaternion(walker.carriedBoard.getWorldQuaternion(new Quaternion()));
          sideways.push(Math.atan2(ahead.x, ahead.z) * DEG);
        }
        if (t > 4) middle.push(walker.carriedBoard.position.y - at(BONES.hips).y);
      });
      expect(up).toBeGreaterThan(0);
      expect(off).toBeLessThan(0.001);
      // Clip 1100: the board turns sideways about 8 deg peak to peak (4 to 14).
      if (pace === PACES[2]) {
        expect(Math.max(...sideways) - Math.min(...sideways)).toBeGreaterThan(6);
        expect(Math.max(...sideways) - Math.min(...sideways)).toBeLessThan(10);
      }
      if (pace === PACES[0]) { expect(Math.max(...contact.right)).toBeLessThan(13); continue; }
      for (const nose of contact.right) { expect(nose).toBeGreaterThan(12.5); expect(nose).toBeLessThan(17.5); }
      for (const nose of contact.left) expect(nose).toBeLessThan(3);
      expect((Math.max(...middle) - Math.min(...middle)) / SURFER_HEIGHTS[id]).toBeLessThan(0.02);
    }
  }, 600000);
});

describe('the shoulders and the chest', () => {
  it.each(BODIES)('%s: the shoulders turn about 8 deg either way with the free arm, the board-side one level to 6 deg higher', async (id) => {
    const body = await walkerFor(id);
    const turn: { share: number; angle: number }[] = [];
    walk(body, 0.45, 4, 8, (share) => {
      const left = body.at(BONES.arm.left);
      const right = body.at(BONES.arm.right);
      turn.push({ share: (share + 0.5) % 1, angle: Math.atan2(left.z - right.z, left.x - right.x) * DEG });
      const higher = Math.asin((right.y - left.y) / left.distanceTo(right)) * DEG;
      expect(higher).toBeGreaterThan(-0.5);
      expect(higher).toBeLessThan(6);
    });
    const most = turn.reduce((a, b) => (b.angle > a.angle ? b : a));
    const least = turn.reduce((a, b) => (b.angle < a.angle ? b : a));
    expect(most.angle - least.angle).toBeGreaterThan(13);
    expect(most.angle - least.angle).toBeLessThan(26);
    // The left shoulder furthest ahead just after the right heel lands, before its arm is.
    expect((most.share + 0.03) % 1).toBeLessThan(0.08);
  }, 600000);
});

/** The head's turn from the walker's heading (+ to its left) and its nod, deg, against the head at rest. */
function headOf(body: Body, rest: Quaternion) {
  const turn = body.bones.get(BONES.head)!.getWorldQuaternion(new Quaternion()).multiply(rest);
  const facing = new Vector3(0, 0, 1).applyQuaternion(turn);
  const up = new Vector3(0, 1, 0).applyQuaternion(turn);
  const off = Math.atan2(facing.x, facing.z) - body.walker.heading;
  return { yaw: Math.atan2(Math.sin(off), Math.cos(off)) * DEG, level: up.angleTo(new Vector3(0, 1, 0)) * DEG };
}

describe('the head', () => {
  const restOf = (body: Body) => {
    standAt(body.walker);
    body.walker.update(DT, new Vector3(), flat);
    body.walker.group.updateMatrixWorld(true);
    return body.bones.get(BONES.head)!.getWorldQuaternion(new Quaternion()).invert();
  };

  it.each(BODIES)('%s: level, with long looks to the sea that the chest hardly follows', async (id) => {
    const body = await walkerFor(id);
    const rest = restOf(body);
    const { walker } = body;
    // Along the beach, the sea on the walker's left.
    const beach = { ...flat, sea: Math.PI / 2 };
    const looks: number[] = [];
    let since = -1;
    let most = 0;
    for (let i = 1; i <= 36 / DT; i += 1) {
      walker.update(DT, new Vector3(0, 0, 0.45), beach);
      if (i % 4) continue;
      walker.group.updateMatrixWorld(true);
      const { yaw, level } = headOf(body, rest);
      expect(level).toBeLessThan(0.5);
      expect(yaw).toBeGreaterThan(-1);
      expect(yaw).toBeLessThan(55);
      most = Math.max(most, yaw);
      const away = yaw > 20;
      if (away && since < 0) since = i * DT;
      if (!away && since >= 0) { looks.push(i * DT - since); since = -1; }
    }
    expect(most).toBeGreaterThan(48);
    expect(looks.length).toBeGreaterThanOrEqual(4);
    for (const long of looks) { expect(long).toBeGreaterThan(2.3); expect(long).toBeLessThan(5.3); }
  }, 600000);

  it('goes first into a turn and looks nowhere else in it', async () => {
    const body = await walkerFor('surfer4');
    const rest = restOf(body);
    const { walker } = body;
    const beach = { ...flat, sea: Math.PI / 2 };
    // 4 s in, it looks at the sea on its left; then the stick goes a quarter turn to the right.
    for (let i = 1; i <= 4 / DT; i += 1) walker.update(DT, new Vector3(0, 0, 0.45), beach);
    walker.group.updateMatrixWorld(true);
    expect(headOf(body, rest).yaw).toBeGreaterThan(40);
    let led = 0;
    for (let i = 1; i <= 2 / DT; i += 1) {
      walker.update(DT, new Vector3(-0.45, 0, 0), beach);
      walker.group.updateMatrixWorld(true);
      led = Math.min(led, headOf(body, rest).yaw);
      if (i * DT > 0.45) expect(headOf(body, rest).yaw).toBeLessThan(6);
    }
    expect(led).toBeLessThan(-8);
  }, 600000);
});

it('no two strides are the same, and two walkers given the same stick walk the same', async () => {
  const [a, b] = [await walkerFor('surfer4'), await walkerFor('surfer4')];
  // The second has walked, turned and looked about before, and is put back.
  for (let i = 0; i < 9 / DT; i += 1) b.walker.update(DT, new Vector3(i > 5 / DT ? 0.45 : 0, 0, 0.45), flat);
  for (const { walker } of [a, b]) standAt(walker);
  const peaks: number[] = [];
  let before = 0;
  let was = 0;
  let apart = 0;
  for (let i = 0; i < 9 / DT; i += 1) {
    for (const { walker } of [a, b]) { walker.update(DT, new Vector3(0, 0, 0.45), flat); walker.group.updateMatrixWorld(true); }
    for (const name of [BONES.head, BONES.hand.left, BONES.hand.right, BONES.fingers.left[1][2], BONES.foot.left]) apart = Math.max(apart, a.at(name).distanceTo(b.at(name)));
    const { upper } = freeArm(a);
    if (i > 2 / DT && was > before && was > upper) peaks.push(was);
    before = was;
    was = upper;
  }
  expect(apart).toBeLessThan(1e-9);
  const high = peaks.filter((p) => p > 15);
  expect(high.length).toBeGreaterThanOrEqual(5);
  for (let i = 1; i < high.length; i += 1) expect(Math.abs(high[i] - high[i - 1])).toBeGreaterThan(0.7);
  expect(Math.max(...high) - Math.min(...high)).toBeGreaterThan(5);
}, 600000);
