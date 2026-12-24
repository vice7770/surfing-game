import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { Group, Vector3, type Bone, type Object3D } from 'three';
import { afterEach, expect, it, vi } from 'vitest';
import { DEFAULT_SURFER, SURFER_BODIES, type SurferBody } from '../game/SurferChoice';
import { BeachWalker } from './BeachWalker';
import { BEACH_STRIDE, BeachWalkRig, type BeachFootPlacement } from './BeachWalkRig';
import { barFootprint } from './CanyonBar';
import { SkinnedSurfer } from './character/SkinnedSurfer';
import { readGlbSkeleton } from './rig/glbSkeleton';

/**
 * Walk-map round 1 (`?beachWalk=full`), ported onto main: with the switch off, the beach walk is exactly main's at
 * 1a4404f1 (Codex's walker with the carry board, the bar and its `blocked` test). The digests below were recorded by
 * this test before the port, on his ride build de13c22b, whose walker files are main's, and give the same on a clean
 * 1a4404f1: every bone's local position and rotation, the board's transform, the walker's root, heading and
 * footprints, as float64 bytes; `bar` walks into the kiosk and a canopy through the bar's own `blocked` test, as
 * `startBeach` wires it.
 * (Round 1 recorded its digests on Codex's d5352f09. The rig's are unchanged since; the walker's differ only because
 * main's carry board, `BEACH_BOARD_SHAPE`, moves the grip the right arm reaches for.)
 * surfer1 and surfer2 were recorded again on 24 December 2026, when both women were rebuilt (see BeachWalkGaitOff).
 */
const CODEX_DIGESTS: Record<string, { rig: string; walker: string; bar: string }> = {
  surfer1: {
    rig: 'dc525f8c1d78cc35ae86bedbbf1c920b1dc2438c1c7b72a38a6e53a41e611512',
    walker: '760418437871818fdb2e21c6b8ae5d8b6d0ff1b22bee4b6f15708652747c6367',
    bar: '24b1e3a293a24b12eb3ba4a15ff96a006f4e5316a826b9b8eadabab5452eaf0d',
  },
  surfer2: {
    rig: '9de6c06c680ee3561bf7dec05a5f132926bcd79dc55969e6d4af2c5f90d959b6',
    walker: 'fc384eba5c98752c680917e6936d79083e984b98a797b9e6bdb2074e7fab16b5',
    bar: '0faf10f35983e41a84bd8c85e6ffd70ced7f5ffe9d161a3c4dabc44e50c4d7c7',
  },
  surfer3: {
    rig: 'f393e88c45b826853631511528097070bb35f5267b7c977d3b2e17e72c3a5320',
    walker: 'a6d994910b75f0905a76146affb005e23d524c83c79e6cfaa8ca9d0f32ee92b8',
    bar: '1f0ebbf58c0dac7156c0b306dbfb9fd1ffd7723a4c738e8fa169aa1986ce7f96',
  },
  surfer4: {
    rig: '7f9601c96dd31d32574c6063e38a7b4607ef1835db002f9d3a9202cd35575ae4',
    walker: '9b16acacb527a6971b5f54da912c75b77d63aab7fe4bd73ec91bbcf64012b743',
    bar: '824ce93d574484c0224d9ba1a1c37094baac30f6cfd2129fa3aa27110c47d1c9',
  },
  // First bind-pose baseline for the later Australian addition.
  surfer5: {
    rig: '4b55f151fbd62d44cf517434dac01f172ee17a2e14d5d614b25837c41c6e422f',
    walker: '1707db6c39acab803525c3a2024b37addbe0f8b6f3a6e2d6ea80ade858a30a6c',
    bar: '31075163c99e3257a052177925aa68facd4f226a79aa95baf992ba68790a6756',
  },
};

function skeleton(id: SurferBody) {
  return readGlbSkeleton(Uint8Array.from(readFileSync(`public/assets/surfers/${id}.glb`)).buffer);
}

function record(values: number[], root: Object3D): void {
  root.traverse((object) => {
    if (!(object as Bone).isBone && object.parent?.type !== 'Group') return;
    values.push(...object.position.toArray(), ...object.quaternion.toArray());
  });
}

const digest = (values: number[]) => createHash('sha256').update(new Uint8Array(new Float64Array(values).buffer)).digest('hex');

function rigDigest(id: SurferBody): string {
  const { root } = skeleton(id);
  const rig = new BeachWalkRig(root);
  const values: number[] = [rig.carrySide, rig.carryHeight];
  const heightAt = (x: number, z: number) => z * 0.06 + Math.sin(x * 3) * 0.01;
  const grip = new Vector3();
  const feet: Record<'left' | 'right', BeachFootPlacement> = {
    left: { x: 0.1, z: 0, heading: 0, lift: 0, pitch: 0 },
    right: { x: -0.1, z: 0.3, heading: 0.1, lift: 0, pitch: 0 },
  };
  const carry = { gripDirection: new Vector3(0.1, 0.99, 0.05).normalize(), headYaw: 0.1, hipSide: 0.02, hipHeight: -0.015,
    chestLean: 0.03, chestSide: -0.01, chestTwist: 0.002, freeHandFore: 0.01, freeHandLift: -0.012 };
  for (let step = 0; step < 24; step += 1) {
    const cycle = (step / 24) % 1;
    root.position.set(0.2 * step, heightAt(0.2 * step, 17 + cycle * BEACH_STRIDE), 17 + cycle * BEACH_STRIDE);
    root.rotation.y = step * 0.05;
    root.updateMatrixWorld(true);
    grip.set(-0.26, rig.carryHeight - 0.1, 0.1).add(root.position);
    feet.left.lift = Math.max(0, Math.sin(step)) * 0.06;
    feet.left.pitch = Math.cos(step) * 0.2;
    feet.left.x = root.position.x + 0.1;
    feet.left.z = root.position.z + 0.05 * Math.sin(step);
    feet.right.x = root.position.x - 0.1;
    feet.right.z = root.position.z - 0.1;
    if (step % 3 === 0) rig.update(cycle, step / 24, grip, heightAt);
    else if (step % 3 === 1) rig.update(cycle, 1, (hip, side) => grip.clone().add(new Vector3(side, hip, 0)), heightAt, carry);
    else rig.update(cycle, 0.6, grip, heightAt, carry, feet);
    record(values, root);
  }
  return digest(values);
}

async function walkerDigest(id: SurferBody): Promise<string> {
  const { root } = skeleton(id);
  vi.spyOn(SkinnedSurfer, 'load').mockResolvedValue({ group: new Group().add(root), setOutfit() {} } as unknown as SkinnedSurfer);
  const walker = new BeachWalker();
  await walker.setSurfer({ ...DEFAULT_SURFER, body: id });
  const heightAt = (x: number, z: number) => z * 0.06 + Math.sin(x * 2) * 0.02;
  let blocked = false;
  const terrain = { heightAt, canWalk: (x: number) => !blocked || x < 15.4 };
  walker.reset(new Vector3(15, heightAt(15, 15), 15));
  const values: number[] = [];
  const inputs = [new Vector3(0, 0, 1), new Vector3(0.4, 0, 0.3), new Vector3(1, 0, 0), new Vector3(), new Vector3(0, 0, -1),
    new Vector3(-0.7, 0, 0.7), new Vector3(1, 0, 0), new Vector3()];
  for (const [leg, input] of inputs.entries()) {
    blocked = leg === 6;
    for (let frame = 0; frame < 50; frame += 1) {
      const contacts = walker.update(leg === 2 ? 1 / 30 : 1 / 60, input, terrain);
      for (const contact of contacts) values.push(contact.side === 'left' ? 1 : 2, contact.x, contact.z, contact.heading, contact.length);
      values.push(...walker.position.toArray(), walker.heading);
      walker.group.updateMatrixWorld(true);
      record(values, walker.group);
    }
  }
  return digest(values);
}

/** Into the kiosk from the waterfront, then into the first canopy, through the bar's `blocked` test. */
async function barDigest(id: SurferBody): Promise<string> {
  const { root } = skeleton(id);
  vi.spyOn(SkinnedSurfer, 'load').mockResolvedValue({ group: new Group().add(root), setOutfit() {} } as unknown as SkinnedSurfer);
  const walker = new BeachWalker();
  await walker.setSurfer({ ...DEFAULT_SURFER, body: id });
  // The recorded digest includes absolute positions. Replay its original kiosk
  // coordinates here. BeachWalkFull tests both walks at today's live layout.
  const bar = barFootprint(96, 20);
  const terrain = { heightAt: (_x: number, z: number) => 0.06 * z, canWalk: (x: number, z: number) => !bar.blocked(x, z) };
  const values: number[] = [];
  const east = new Vector3(1, 0, 0);
  for (const z of [bar.z, bar.z - 4.9]) {
    walker.reset(new Vector3(bar.x - 8, terrain.heightAt(0, z), z));
    for (let frame = 0; frame < 60 * 8; frame += 1) {
      const contacts = walker.update(1 / 60, east, terrain);
      for (const contact of contacts) values.push(contact.side === 'left' ? 1 : 2, contact.x, contact.z, contact.heading, contact.length);
      values.push(...walker.position.toArray(), walker.heading);
      walker.group.updateMatrixWorld(true);
      record(values, walker.group);
    }
  }
  return digest(values);
}

afterEach(() => vi.restoreAllMocks());

it.each(SURFER_BODIES.map(({ id }) => id))('preserves the recorded walk for %s with the switch off', async (id) => {
  const rig = rigDigest(id);
  const walker = await walkerDigest(id);
  vi.restoreAllMocks();
  const bar = await barDigest(id);
  if (process.env.PRINT_BEACH_DIGESTS) console.log(`${id}: { rig: '${rig}', walker: '${walker}', bar: '${bar}' },`);
  expect({ rig, walker, bar }).toEqual(CODEX_DIGESTS[id]);
});
