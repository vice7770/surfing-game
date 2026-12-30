import { readFileSync } from 'node:fs';
import { Group, Vector3 } from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_SURFER, type SurferBody } from '../../game/SurferChoice';
import { BeachWalker, type BeachWalkerTerrain } from '../BeachWalker';
import { SkinnedSurfer } from '../character/SkinnedSurfer';
import { bonesOf } from '../beachGaitProbe';
import { readGlbSkeleton } from '../rig/glbSkeleton';
import { DeepSand } from './DeepSand';

afterEach(() => vi.restoreAllMocks());

async function walker(id: SurferBody = 'surfer1') {
  const { root } = readGlbSkeleton(Uint8Array.from(readFileSync(`public/assets/surfers/${id}.glb`)).buffer);
  const group = new Group().add(root);
  vi.spyOn(SkinnedSurfer, 'load').mockResolvedValue({ group, setOutfit() {} } as unknown as SkinnedSurfer);
  const w = new (BeachWalker as unknown as new (mode: string, gait?: string) => BeachWalker)('run', 'smooth');
  await w.setSurfer({ ...DEFAULT_SURFER, body: id });
  vi.restoreAllMocks();
  return { w, bone: bonesOf(root) };
}

/** Walks `seconds` at `pace` along +x on level sand, `firm` or not; what the sand did, and the walker's own way. */
async function go(pace: number, firm: number, seconds: number, deep = true, each?: (t: number, w: BeachWalker, sand: DeepSand, bone: ReturnType<typeof bonesOf>) => void) {
  const { w, bone } = await walker();
  const sand = new DeepSand();
  const terrain: BeachWalkerTerrain = {
    heightAt: () => 0, canWalk: () => true, firmnessAt: () => firm,
    ...(deep ? { sand: { under: () => ({ firm, water: 0 }), press: (sole, dt) => sand.press(sole, 0, dt) } } : {}),
  };
  w.reset(new Vector3());
  const path: number[] = [];
  let most = 0;
  const input = new Vector3(pace, 0, 0);
  for (let t = 0; t < seconds; t += 1 / 60) {
    w.update(1 / 60, input, terrain);
    sand.advance(1 / 60, () => 0, () => 0, { x: 0.6, y: 0.74, z: -0.3 });
    most = Math.max(most, sand.thrown.flying);
    path.push(w.position.x, w.position.z, w.heading);
    each?.(t, w, sand, bone);
  }
  return { w, sand, path, most };
}

describe('the walk on giving sand', () => {
  it('goes the same way at the same speed as on today\'s', async () => {
    for (const pace of [0.35, 1]) {
      const old = await go(pace, 0, 3, false), now = await go(pace, 0, 3);
      expect(now.path).toEqual(old.path);
    }
  });

  it('throws sand at a run, little at a walk, none on firm sand', async () => {
    const run = await go(1, 0, 3), walk = await go(0.35, 0, 3), firm = await go(1, 1, 3);
    expect(run.most).toBeGreaterThan(60);
    expect(walk.most).toBeLessThan(run.most * 0.5);
    expect(walk.most).toBeGreaterThan(4);
    expect(firm.most).toBe(0);
  });
});
