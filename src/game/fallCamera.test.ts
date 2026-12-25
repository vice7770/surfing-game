import { describe, expect, it } from 'vitest';
import { Vector3 } from 'three';
import { SpectatorCamera, type FollowTarget } from '../scene/SpectatorCamera';
import { FallCamera } from './fallCamera';
import { SteadyFollow } from './steadyFollow';

const flat = { heightAt: () => 0, bedAt: () => -5 };
/** A fall at 1 s on still water, the board 2 m from the surfer, the climb from 5 s, lying from 6.2 s. */
function watch(up: number | undefined, rate = 60, stick = 0) {
  const camera = new SpectatorCamera(), steady = new SteadyFollow(), over = up === undefined ? undefined : new FallCamera(7, up), rows: { t: number; at: Vector3; look: Vector3; fall: FollowTarget['fall'] }[] = [];
  camera.setView('front');
  for (let i = 0; i <= 10 * rate; i += 1) {
    const t = i / rate, fallen = t >= 1 && t < 5, board = [2, 0, 0], raw = fallen ? { x: 0, y: -0.5, z: 0 } : { x: 2, y: 0, z: 0 };
    const follow: FollowTarget = { position: { ...raw }, heading: 0, velocity: { x: 0, y: 0, z: 0 } };
    steady.update(follow, 50 + t, fallen);
    over?.update(follow, raw, board, 50 + t, fallen, t < 1 || t >= 6.2, flat.heightAt);
    camera.steerSwing(t > 3 && t < 4 ? stick : 0, 1 / rate);
    camera.update(flat, { x: 0, z: 0 }, 1 / rate, follow);
    rows.push({ t, at: camera.camera.position.clone(), look: camera.camera.getWorldDirection(new Vector3()), fall: follow.fall });
  }
  return rows;
}
const down = (row: { look: Vector3 }) => Math.asin(-row.look.y) * 180 / Math.PI;

describe('FallCamera (`?fallView=follow`)', () => {
  it('stands over the water between surfer and board, half a second after the fall and 1.5 s on the way, and comes back once they lie', () => {
    for (const up of [45, 30]) {
      const rows = watch(up), at = (t: number) => rows.find((row) => row.t >= t)!, plain = watch(undefined);
      rows.forEach((row, i) => { if (row.t < 1.47) { expect(row.at).toEqual(plain[i].at); expect(row.fall).toBeUndefined(); } });
      expect(down(at(4.9))).toBeCloseTo(up, 0);
      expect(at(4.9).at.distanceTo(new Vector3(1, 0, 0))).toBeCloseTo(7, 1);
      expect(at(7.75).fall).toBeUndefined();
      expect(at(10).at.distanceTo(plain.at(-1)!.at)).toBeLessThan(0.02);
    }
  });

  it('never turns the picture faster than 50 degrees a second, at 60 and 30 pictures a second', () => {
    for (const rate of [60, 30]) {
      const rows = watch(45, rate);
      for (let i = 1; i < rows.length; i += 1) expect(rows[i].look.angleTo(rows[i - 1].look) * 180 / Math.PI * rate, `${rate}: ${rows[i].t}`).toBeLessThan(50);
    }
  });

  it('still swings round the place with the right stick', () => {
    const [plain, swung] = [watch(45), watch(45, 60, 1)].map((rows) => rows.find((row) => row.t >= 4.9)!);
    const round = (row: { at: Vector3 }) => Math.atan2(row.at.x - 1, row.at.z);
    expect(Math.abs(round(swung) - round(plain)) * 180 / Math.PI).toBeGreaterThan(60);
    expect(down(swung)).toBeCloseTo(45, 0);
    expect(swung.at.distanceTo(new Vector3(1, 0, 0))).toBeCloseTo(7, 1);
  });
});
