import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { Group, Vector3, type Bone, type Object3D } from 'three';
import { afterEach, expect, it, vi } from 'vitest';
import { DEFAULT_SURFER, SURFER_BODIES, type SurferBody } from '../game/SurferChoice';
import { BeachWalker } from './BeachWalker';
import { BEACH_STRIDE, BeachWalkRig, type BeachFootPlacement } from './BeachWalkRig';
import { SkinnedSurfer } from './character/SkinnedSurfer';
import { readGlbSkeleton } from './rig/glbSkeleton';

/**
 * Walk-map round 1 (`?beachWalk=full`): with the switch off, the beach walk is exactly Codex's at d5352f09.
 * The digests below were recorded by this test on d5352f09's code, before any walk-map change: every bone's local
 * position and rotation, the board's transform, the walker's root, heading and footprints, as float64 bytes.
 */
const CODEX_DIGESTS: Record<string, { rig: string; walker: string }> = {
  surfer1: {
    rig: 'ef492b8599bdb02a1004434913ab1b5cabc80218ee41e9d57eccaff4c0cdf440',
    walker: 'da1f623d791d5e86384ceef1b7527b26a2a8514f0a1aab6979d939bb89ff50cd',
  },
  surfer2: {
    rig: 'c8248c51b7db26261d3be73a5cbce5c9918aa69885aeedb16e371ff3683e8ba7',
    walker: '306911f89626f42de26c5d4134dd4b2dfb389646abc6a25bedb1c96f49a46c6b',
  },
  surfer3: {
    rig: 'f393e88c45b826853631511528097070bb35f5267b7c977d3b2e17e72c3a5320',
    walker: '9e7444b063aafc4bde10d246fe1de24d26edf085bd9b9f1b34befde939d0115a',
  },
  surfer4: {
    rig: '7f9601c96dd31d32574c6063e38a7b4607ef1835db002f9d3a9202cd35575ae4',
    walker: 'adf5890d6411e4c32243c2e7b5fbf491627b7f3859be2dd41235deb98ad8469d',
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

afterEach(() => vi.restoreAllMocks());

it.each(SURFER_BODIES.map(({ id }) => id))('poses %s exactly as Codex’s walk with the switch off', async (id) => {
  const rig = rigDigest(id);
  const walker = await walkerDigest(id);
  if (process.env.PRINT_BEACH_DIGESTS) console.log(`${id}: { rig: '${rig}', walker: '${walker}' },`);
  expect({ rig, walker }).toEqual(CODEX_DIGESTS[id]);
});
