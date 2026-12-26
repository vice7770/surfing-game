import { readFileSync } from 'node:fs';
import { Group, Vector3 } from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_SURFER, SURFER_BODIES, type SurferBody } from '../game/SurferChoice';
import { BeachWalker } from './BeachWalker';
import { standAt } from './beachGaitLab';
import { SkinnedSurfer } from './character/SkinnedSurfer';
import { readGlbSkeleton } from './rig/glbSkeleton';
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
      expect(up).toBeLessThan(0.3);
      expect(ahead).toBeLessThan(0);
      // Toward the thigh, or the belly in front: never turned right back.
      expect(inward).toBeGreaterThan(0.4);
      const p = palm(body);
      const lean = BONES.fingers.left.slice(1).map(([first, second]) => Math.asin(body.at(second).sub(body.at(first)).normalize().dot(p)) * DEG);
      for (let i = 1; i < lean.length; i += 1) expect(lean[i]).toBeGreaterThan(lean[i - 1] + 2);
      expect(lean[3]).toBeLessThan(60);
    }
  }, 60000);
});
