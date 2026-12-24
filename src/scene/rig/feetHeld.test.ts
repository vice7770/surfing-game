import { describe, expect, it } from 'vitest';
import { Object3D, Quaternion, Vector3 } from 'three';
import { HELD, holdFeet, moveFeet, type HeldLeg } from './feetHeld';

/** Hips with two bent legs, 0.4 m each bone, standing on the deck's feet at `z` 0.3 and -0.3; the whole of it under a scaled, turned parent. */
function body() {
  const root = new Object3D();
  root.scale.setScalar(0.5);
  root.rotation.set(0.3, 1, -0.4);
  root.position.set(5, 1, -2);
  const node = (parent: Object3D, x: number, y: number, z: number) => { const n = new Object3D(); n.position.set(x, y, z); parent.add(n); return n; };
  const hips = node(root, 0, 1.2, 0);
  const legs = [0.2, -0.2].map((z) => {
    const up = node(hips, 0, 0, z);
    const leg = node(up, 0.48, -0.64, 0);
    const foot = node(leg, -0.48, -0.64, 0);
    return { up, leg, foot, ankle: new Vector3(), turn: new Quaternion() };
  }) as unknown as [HeldLeg, HeldLeg];
  root.updateMatrixWorld(true);
  for (const leg of legs) { leg.foot.getWorldPosition(leg.ankle); leg.foot.getWorldQuaternion(leg.turn); }
  return { root, hips, legs };
}
const none = () => [new Vector3(), new Vector3()] as [Vector3, Vector3];
const place = (o: Object3D) => o.getWorldPosition(new Vector3());

describe('the feet on the deck, the body drawn on along its old way', () => {
  it('are left to the bit within a hair of their places', () => {
    const { hips, legs } = body();
    hips.position.x += (HELD.from * 0.9) / 0.5;
    legs[0].up.rotation.z += 0.001;
    hips.updateMatrixWorld(true);
    const before = [hips, ...legs.flatMap(({ up, leg, foot }) => [up, leg, foot])].map((o) => [...o.position.toArray(), ...o.quaternion.toArray()]);
    expect(holdFeet(hips, legs, 0.4, 0.4, none())).toBe(0);
    expect([hips, ...legs.flatMap(({ up, leg, foot }) => [up, leg, foot])].map((o) => [...o.position.toArray(), ...o.quaternion.toArray()])).toEqual(before);
  });
  it('are back on it, flat, from any way it was carried off, each bone as long as it was', () => {
    for (const [x, y, z, turn] of [[0.1, 0.1, 0, 0], [-0.05, 0.1, 0.05, 0.1], [0, -0.12, 0.05, -0.1]]) {
      const { hips, legs } = body();
      hips.position.add(new Vector3(x, y, z));
      legs[0].up.rotation.z += turn;
      legs[1].leg.rotation.x -= turn;
      hips.updateMatrixWorld(true);
      const share = holdFeet(hips, legs, 0.4, 0.4, none());
      expect(share).toBe(1);
      for (const { up, leg, foot, ankle, turn: flat } of legs) {
        expect(place(foot).distanceTo(ankle)).toBeLessThan(1e-4);
        expect(foot.getWorldQuaternion(new Quaternion()).angleTo(flat)).toBeLessThan(1e-4);
        expect(place(up).distanceTo(place(leg))).toBeCloseTo(0.4, 6);
        expect(place(leg).distanceTo(place(foot))).toBeCloseTo(0.4, 6);
      }
    }
  });
  it('and go on softly from there as the body falls: moved by less and less', () => {
    const { hips, legs } = body();
    hips.position.add(new Vector3(0.1, 0.1, 0));
    hips.updateMatrixWorld(true);
    const drawn = legs.map(({ foot }) => place(foot));
    const ways = none();
    holdFeet(hips, legs, 0.4, 0.4, ways);
    legs.forEach(({ ankle }, i) => expect(ways[i].distanceTo(ankle.clone().sub(drawn[i]))).toBeLessThan(1e-9));
    const again = body();
    again.hips.position.add(new Vector3(0.1, 0.1, 0));
    for (const way of ways) way.multiplyScalar(0.5);
    moveFeet(again.hips, again.legs, 0.4, 0.4, ways);
    again.legs.forEach(({ foot, ankle }, i) => expect(place(foot).distanceTo(ankle.clone().add(drawn[i]).multiplyScalar(0.5))).toBeLessThan(1e-4));
  });
  it('come back evenly as they get further off', () => {
    let was = 0;
    for (let off = 0; off < 0.1; off += 0.002) {
      const { hips, legs } = body();
      hips.position.y += off / 0.5;
      hips.updateMatrixWorld(true);
      holdFeet(hips, legs, 0.4, 0.4, none());
      const left = place(legs[0].foot).distanceTo(legs[0].ankle);
      expect(left).toBeLessThan(0.03);
      expect(Math.abs(left - was)).toBeLessThan(0.006);
      was = left;
    }
    expect(was).toBeLessThan(1e-4);
  });
  it('are let go of as the body is thrown off the board', () => {
    const { hips, legs } = body();
    hips.position.y += 0.45 / 0.5;
    hips.updateMatrixWorld(true);
    expect(holdFeet(hips, legs, 0.4, 0.4, none())).toBe(0);
  });
});
