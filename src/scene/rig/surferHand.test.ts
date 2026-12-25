import { readFileSync } from 'node:fs';
import { Bone, Quaternion, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { readGlbSkeleton } from './glbSkeleton';
import { BONES } from './humanoidBones';
import { FINGERS, HAND_LIMITS, SurferHand, type HandPose } from './surferHand';

const bones = () => {
  const bytes = readFileSync('public/assets/surfers/surfer1.glb');
  const all = readGlbSkeleton(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer).bones;
  let root = all.get(BONES.hips)! as Bone;
  while (root.parent) root = root.parent as Bone;
  root.updateMatrixWorld(true);
  return all;
};
const NOSE = new Vector3(0, 0, 1);
const TOES = new Vector3(1, 0, 0);
const DOWN = new Vector3(0, -1, 0);
const still: HandPose = { drop: 0, side: 0, turn: 0, curl: 1, open: 0 };
const at = (bone: Bone) => bone.getWorldPosition(new Vector3());

describe.each(['left', 'right'] as const)('the %s hand', (side) => {
  const all = bones();
  const hand = new SurferHand(all, side);
  const knuckle = (n: number) => at(all.get(BONES.fingers[side][n][0])!).sub(at(all.get(BONES.hand[side])!)).normalize();
  // An arm hanging, its elbow behind it.
  const solve = (pose: HandPose, clock: number, forearm = DOWN, bend = NOSE.clone().negate(), share = 1) => hand.solve({ forearm, bend, nose: NOSE, toes: TOES, clock, share, late: 0.07, touch: 0 }, pose);
  const rest = (pose: HandPose) => { hand.reset(); solve(pose, 0); return knuckle(2); };

  it('lies in line with its forearm with its palm to the body when the arm hangs', () => {
    expect(rest(still).angleTo(DOWN)).toBeLessThan(0.02);
    // The thumb's side in front, the elbow behind: the palm looks at the body.
    const across = at(all.get(BONES.fingers[side][1][0])!).sub(at(all.get(BONES.fingers[side][4][0])!)).normalize();
    expect(across.dot(NOSE)).toBeGreaterThan(0.8);
  });

  it('bends at the wrist toward the palm and toward the little finger, and turns the palm forward', () => {
    const inward = side === 'left' ? -1 : 1; // glTF: the model looks along +z, its left at +x
    const drop = rest({ ...still, drop: 30 });
    expect((drop.angleTo(DOWN) * 180) / Math.PI).toBeCloseTo(30, 0);
    expect(drop.x * inward).toBeGreaterThan(0.45);
    const little = rest({ ...still, side: 20 });
    expect((little.angleTo(DOWN) * 180) / Math.PI).toBeCloseTo(20, 0);
    expect(little.z).toBeLessThan(-0.3);
    // Palm forward: a drop then goes to the front.
    expect(rest({ ...still, drop: 30, turn: 90 }).z).toBeGreaterThan(0.35);
  });

  it('never bends past its joints', () => {
    expect((rest({ ...still, drop: 170 }).angleTo(DOWN) * 180) / Math.PI).toBeLessThanOrEqual(HAND_LIMITS.palm + 0.1);
    expect((rest({ ...still, side: -90 }).angleTo(DOWN) * 180) / Math.PI).toBeLessThanOrEqual(HAND_LIMITS.thumb + 0.1);
  });

  const swing = (speed: number, turned: number, rate = 60, late = 0.07) => {
    hand.reset();
    const stops = turned / speed;
    const behind: { t: number; by: number }[] = [];
    for (let i = 0; i <= (stops + 1) * rate; i += 1) {
      const t = i / rate;
      const a = (Math.min(turned, speed * t) * Math.PI) / 180;
      const forearm = new Vector3(0, -Math.cos(a), Math.sin(a));
      hand.solve({ forearm, bend: new Vector3(0, -forearm.z, forearm.y), nose: NOSE, toes: TOES, clock: t, share: 1, late, touch: 0 }, { ...still, turn: 90 });
      const M = knuckle(2);
      behind.push({ t: t - stops, by: ((a - Math.atan2(M.z, -M.y)) * 180) / Math.PI });
    }
    return behind;
  };

  it('hangs back while the arm is on its way, further in a quick swing, and comes round 0.05 to 0.1 s after it with a little past', () => {
    for (const [speed, least, most] of [[250, 13, 22], [600, 32, 50]]) {
      const way = swing(speed, 120);
      const back = Math.max(...way.filter(({ t }) => t <= 0).map(({ by }) => by));
      expect(back).toBeGreaterThan(least);
      expect(back).toBeLessThan(most);
      const round = way.find(({ t, by }) => t > 0 && by < 0.15 * back)!;
      expect(round.t).toBeGreaterThan(0.03);
      expect(round.t).toBeLessThan(0.11);
      const past = -Math.min(...way.map(({ by }) => by));
      expect(past).toBeGreaterThan(0.04 * back);
      expect(past).toBeLessThan(0.4 * back);
      // Then still: no second swing to be seen.
      for (const { t, by } of way) if (t > 0.45) expect(Math.abs(by)).toBeLessThan(1.5);
    }
  });

  it('keeps its palm when the arm goes straight and the elbow comes out on the other side', () => {
    hand.reset();
    const thumb = () => at(all.get(BONES.fingers[side][1][0])!).sub(at(all.get(BONES.fingers[side][4][0])!)).normalize();
    let last: Vector3 | undefined;
    for (let i = 0; i <= 30; i += 1) {
      hand.solve({ forearm: DOWN, bend: new Vector3(0, 0, -0.05 + i / 300), nose: NOSE, toes: TOES, clock: i / 60, share: 1, late: 0.06, touch: 0 }, still);
      const now = thumb();
      if (last) expect((now.angleTo(last) * 180) / Math.PI).toBeLessThan(9);
      last = now;
    }
  });

  it('goes round with its forearm as the elbow changes sides, not the other way round', () => {
    const own = bones();
    const wrist = new SurferHand(own, side);
    const [fore, palm] = [own.get(BONES.foreArm[side])!, own.get(BONES.hand[side])!];
    const straight = palm.quaternion.clone();
    const back = NOSE.clone().negate();
    const twist = (withArm: boolean) => {
      wrist.reset();
      const draw = (clock: number, bend: Vector3) => wrist.solve({ forearm: DOWN, bend: bend.multiplyScalar(0.1), nose: NOSE, toes: TOES, clock, share: 1, late: 0.06, touch: 0, withArm }, still);
      const turn = (to: Quaternion) => { fore.quaternion.copy(fore.parent!.getWorldQuaternion(new Quaternion()).invert().multiply(to)); fore.updateMatrixWorld(true); };
      draw(0, back.clone());
      const from = palm.getWorldQuaternion(new Quaternion()).multiply(straight.clone().invert());
      turn(from);
      draw(0, back.clone());
      let most = 0;
      // The elbow 190 degrees round in a picture; the smoothed forearm goes there in 24 of them, that way.
      for (let i = 1; i <= 60; i += 1) {
        turn(new Quaternion().setFromAxisAngle(DOWN, (Math.min(190, 8 * i) * Math.PI) / 180).multiply(from));
        draw(i / 60, back.clone().applyAxisAngle(DOWN, (190 * Math.PI) / 180));
        most = Math.max(most, (palm.quaternion.angleTo(straight) * 180) / Math.PI);
      }
      expect((palm.quaternion.angleTo(straight) * 180) / Math.PI).toBeLessThan(1);
      return most;
    };
    expect(twist(false)).toBeGreaterThan(170);
    expect(twist(true)).toBeLessThan(45);
  });

  it('is as late at 30 frames a second as at 120', () => {
    const behind = (rate: number) => {
      hand.reset();
      for (let i = 0; i <= 0.3 * rate + 1e-9; i += 1) {
        const a = (i / rate) * 3;
        solve(still, i / rate, new Vector3(0, -Math.cos(a), Math.sin(a)), new Vector3(0, -Math.sin(a), -Math.cos(a)));
      }
      return Math.atan2(knuckle(2).z, -knuckle(2).y);
    };
    expect(Math.abs(behind(30) - behind(120))).toBeLessThan(0.03);
  });

  it('keeps its fingers together, each softer than the one before it', () => {
    rest(still);
    const tip = (n: number) => { const [, middle, end] = BONES.fingers[side][n].map((name) => at(all.get(name)!)); return end.sub(middle).normalize(); };
    const bends: number[] = [];
    for (const n of [1, 2, 3, 4]) bends.push(tip(n).angleTo(knuckle(2)));
    for (const n of [1, 2, 3]) expect(bends[n]).toBeGreaterThan(bends[n - 1]);
    // Side by side: next to each other no more apart than they differ in bend, and a few degrees of fan.
    for (const n of [1, 2, 3]) expect((tip(n).angleTo(tip(n + 1)) * 180) / Math.PI).toBeLessThan(14);
    expect(FINGERS.length).toBe(5);
    // Spread, they fan out from the middle one, the thumb too.
    rest({ ...still, open: 1, curl: 0 });
    for (const n of [1, 2, 3]) expect((tip(n).angleTo(tip(n + 1)) * 180) / Math.PI).toBeGreaterThan(8);
    expect((tip(1).angleTo(tip(4)) * 180) / Math.PI).toBeGreaterThan(25);
  });

  it('leaves the drawn hand alone with no share, and keeps off the deck', () => {
    const bone = all.get(BONES.hand[side])!;
    bone.quaternion.set(0.1, 0.2, 0.3, 0.9).normalize();
    const was = bone.quaternion.clone();
    hand.reset();
    solve(still, 0, DOWN, NOSE.clone().negate(), 0);
    expect(bone.quaternion.angleTo(was)).toBeLessThan(1e-6);
    // The wrist 6 cm over the deck, the arm straight down: the hand lies over it, not through it.
    hand.reset();
    hand.solve({ forearm: DOWN, bend: NOSE.clone().negate(), nose: NOSE, toes: TOES, clock: 0, share: 1, late: 0.07, touch: 0, deck: { up: DOWN.clone().negate(), high: 0.06, over: 1 } }, still);
    expect(0.06 + knuckle(2).y * 0.17).toBeGreaterThan(-0.005);
    expect(new Quaternion().copy(bone.quaternion).length()).toBeCloseTo(1, 5);
  });

  it.each([-10, 0, 12, 20])('goes down to the deck without turning over, from a wrist at %i', (drop) => {
    hand.reset();
    let last: Vector3 | undefined;
    for (let i = 0; i <= 60; i += 1) {
      const high = 0.4 - (i / 60) * 0.33;
      hand.solve({ forearm: DOWN, bend: NOSE.clone().negate(), nose: NOSE, toes: TOES, clock: i / 60, share: 1, late: 0.07, touch: 0, deck: { up: DOWN.clone().negate(), high, over: 1 } }, { ...still, drop });
      const now = knuckle(2);
      if (last) expect((now.angleTo(last) * 180) / Math.PI).toBeLessThan(9);
      expect(high + now.y * 0.17).toBeGreaterThan(-0.004);
      last = now.clone();
    }
    expect(hand.now.drop).toBeLessThan(-40);
  });

  it('cocks back over the deck no faster than a wrist does, coming in over the rail and going out again', () => {
    hand.reset();
    let last: number | undefined;
    for (let i = 0; i <= 60; i += 1) {
      // Low from the start, over the deck within three pictures at 0.33 s and out again at 0.67 s.
      const over = Math.max(0, Math.min(1, (i - 20) / 3, (43 - i) / 3));
      hand.solve({ forearm: DOWN, bend: NOSE.clone().negate(), nose: NOSE, toes: TOES, clock: i / 60, share: 1, late: 0.06, touch: 0, deck: { up: DOWN.clone().negate(), high: 0.08, over } }, { ...still, drop: 12 });
      if (last !== undefined) expect(Math.abs(hand.now.drop - last)).toBeLessThan(450 / 60);
      last = hand.now.drop;
      if (i === 35) expect(hand.now.drop).toBeLessThan(-40);
    }
    expect(hand.now.drop).toBeCloseTo(12, 0);
  });
});
