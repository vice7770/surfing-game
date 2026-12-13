import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { Group, Vector3, type Bone, type Object3D } from 'three';
import { afterEach, expect, it, vi } from 'vitest';
import { DEFAULT_SURFER, SURFER_BODIES, type SurferBody } from '../game/SurferChoice';
import { BeachWalker, type BeachWalkerTerrain } from './BeachWalker';
import { barFootprint } from './CanyonBar';
import { barAsDrawn } from './beachRunBar';
import { SkinnedSurfer } from './character/SkinnedSurfer';
import { readGlbSkeleton } from './rig/glbSkeleton';

/**
 * Walk round 4 (`?walkGait=ref`): with that switch off, `?beachWalk=run` is exactly his build's at bb2523f4 (beach run
 * round 3 on main 61b39246). The digests below were recorded by this test on bb2523f4 before any round-4 code: every
 * bone's local position and rotation, the board's transform, the walker's root, heading and footprints, as float64
 * bytes, over a route on a slope with soft sand (slow walk, walk, jog, run, turns, a reversal, stops) and a walk and a
 * run into the bar as drawn (`barAsDrawn`, as `startBeach` wires it with the switch on).
 */
const RUN_DIGESTS: Record<string, { route: string; bar: string }> = {
  surfer1: {
    route: '9a48e886fe1da1bf984c1d4160cd71ff5f42445a2ba05343d9a8171dec42274b',
    bar: '6cb87849164ce7de13f440f50abf61ecfa9c78ec8e23133bf9ca238bac152fbc',
  },
  surfer2: {
    route: 'fa444f27919c84a8de0d92c588cddcc1912f7bb24b8b379a67f5646e1b296031',
    bar: '1c081b53d0fd0c077617eede8e981a907c916f1eee3a60cd568921d995cd7627',
  },
  surfer3: {
    route: '669188e797d77ddab7fee500dd36aabaa9e25cb249e9c609c0eb879822b4f1d3',
    bar: 'fd7c1e6de984cecc9f77058e38841ecfa581ce259fed6bc61ed48dcf0ef3fc67',
  },
  surfer4: {
    route: '0063b5df71e72d62b6581834da7c87c9dff888fcf1532c29cedebda95f916a50',
    bar: 'b0d561085416c506f2a8e57304258ce9931a7ee4c3d281906ba3885a8248a2c9',
  },
  surfer5: {
    route: '4aaadad0294b8f26abae32ac75278a432d7a46fe2d07462e3d9b50686a741a8a',
    bar: 'ca65a70f8465277af16eb7c353be4d901108e678976e8f059a9ab441acce2865',
  },
};

function record(values: number[], root: Object3D): void {
  root.traverse((object) => {
    if (!(object as Bone).isBone && object.parent?.type !== 'Group') return;
    values.push(...object.position.toArray(), ...object.quaternion.toArray());
  });
}

const digest = (values: number[]) => createHash('sha256').update(new Uint8Array(new Float64Array(values).buffer)).digest('hex');

/**
 * Walk round 5 (`?walkGait=smooth`): with `?walkGait=ref`, the walk is exactly his build's at a0c5c102 (walk round 4).
 * Recorded by this test on a0c5c102 before any round-5 code, over the same route and bar walks.
 */
const REF_DIGESTS: Record<string, { route: string; bar: string }> = {
  surfer1: { route: '41eb3995d3e44420c7fa0eddbbdeb9b04b45f43ceb3223fb2468999741c1ec43', bar: 'a3af1f6799427ab9f9418bbd28bc4764a0e708dc2f58e438465ba8e0c5b464a4' },
  surfer2: { route: 'deab3ea3e69027e4cc8bbc23a501e230ec969e374d8a47feb396d6178267dea4', bar: '15ea584ad8dde9aa0efd5d50955c62af00820cb4cd58dd08fa2371c2b463a221' },
  surfer3: { route: '113f1107a6b1981d10b3a98d03f0f2212ac8dd355f4b7fd504888768d8a0f219', bar: 'a98e46f3ba47c77f720ff559064c4f823c11cf19b3dadabb8becf213cdd743f8' },
  surfer4: { route: '5c0188720a5ff6291b4fde501b3b3411e1969f69cff9f42a47787a599b70ab07', bar: '3767dbab2e1418fb89ab0338711ffd386ce223c79092b36e4e93d304849c7f5d' },
  surfer5: { route: '3935bc7b66d4c1c7c38425c238bdc5941604c687f7ef7a9c1c6ca6d661d4a1b1', bar: '03e7e141735cfa1d96b6d871bb3b482f7d291938f8e25c38c7f387c491102f6c' },
};

async function walkerFor(id: SurferBody, gait: 'today' | 'ref' = 'today'): Promise<BeachWalker> {
  const { root } = readGlbSkeleton(Uint8Array.from(readFileSync(`public/assets/surfers/${id}.glb`)).buffer);
  vi.spyOn(SkinnedSurfer, 'load').mockResolvedValue({ group: new Group().add(root), setOutfit() {} } as unknown as SkinnedSurfer);
  const walker = new BeachWalker('run', gait);
  await walker.setSurfer({ ...DEFAULT_SURFER, body: id });
  vi.restoreAllMocks();
  return walker;
}

function drive(walker: BeachWalker, terrain: BeachWalkerTerrain, legs: readonly [Vector3, number, number][], values: number[]): void {
  for (const [input, frames, dt] of legs) {
    for (let frame = 0; frame < frames; frame += 1) {
      const contacts = walker.update(dt, input, terrain);
      for (const contact of contacts) values.push(contact.side === 'left' ? 1 : 2, contact.x, contact.z, contact.heading, contact.length);
      values.push(...walker.position.toArray(), walker.heading);
      walker.group.updateMatrixWorld(true);
      record(values, walker.group);
    }
  }
}

async function routeDigest(id: SurferBody, gait: 'today' | 'ref' = 'today'): Promise<string> {
  const walker = await walkerFor(id, gait);
  const terrain: BeachWalkerTerrain = {
    heightAt: (x, z) => z * 0.06 + Math.sin(x * 2) * 0.02,
    canWalk: () => true,
    firmnessAt: (x) => (x > 16 ? 0 : 1),
  };
  walker.reset(new Vector3(15, terrain.heightAt(15, 15), 15));
  const values: number[] = [];
  drive(walker, terrain, [
    [new Vector3(0, 0, 0.25), 90, 1 / 60],
    [new Vector3(0, 0, 0.45), 150, 1 / 60],
    [new Vector3(0.32, 0, 0.32), 90, 1 / 60],
    [new Vector3(0, 0, 0.78), 90, 1 / 60],
    [new Vector3(1, 0, 0), 60, 1 / 30],
    [new Vector3(0, 0, -1), 90, 1 / 60],
    [new Vector3(), 90, 1 / 60],
    [new Vector3(-0.45, 0, 0), 120, 1 / 60],
    [new Vector3(), 60, 1 / 60],
  ], values);
  return digest(values);
}

async function barDigest(id: SurferBody, gait: 'today' | 'ref' = 'today'): Promise<string> {
  const walker = await walkerFor(id, gait);
  const layout = barFootprint(96, 20);
  const blocked = barAsDrawn(layout);
  const terrain: BeachWalkerTerrain = {
    heightAt: (_x, z) => 0.06 * z, canWalk: (x, z) => !blocked(x, z), obstacleAt: (x, z) => blocked(x, z),
  };
  const values: number[] = [];
  for (const [pace, z] of [[0.45, layout.z], [1, layout.z]] as const) {
    walker.reset(new Vector3(layout.x - 8, terrain.heightAt(0, z), z));
    drive(walker, terrain, [[new Vector3(pace, 0, 0), 60 * 6, 1 / 60]], values);
  }
  return digest(values);
}

afterEach(() => vi.restoreAllMocks());

it.each(SURFER_BODIES.map(({ id }) => id))('?beachWalk=run without ?walkGait=ref is the recorded walk for %s', async (id) => {
  const route = await routeDigest(id);
  const bar = await barDigest(id);
  if (process.env.PRINT_BEACH_DIGESTS) console.log(`  ${id}: { route: '${route}', bar: '${bar}' },`);
  expect({ route, bar }).toEqual(RUN_DIGESTS[id]);
}, 60000);

it.each(SURFER_BODIES.map(({ id }) => id))('?beachWalk=run with ?walkGait=ref is the recorded walk round 4 for %s', async (id) => {
  const route = await routeDigest(id, 'ref');
  const bar = await barDigest(id, 'ref');
  if (process.env.PRINT_BEACH_DIGESTS) console.log(`  ${id}: { route: '${route}', bar: '${bar}' },`);
  expect({ route, bar }).toEqual(REF_DIGESTS[id]);
}, 60000);
