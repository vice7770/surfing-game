import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { REQUIRED_BONES } from '../../src/scene/rig/humanoidBones';

/** Node names as three.js's GLTFLoader sanitises them (`PropertyBinding.sanitizeNodeName`). */
const sanitize = (name: string) => name.replace(/\s/g, '_').replace(/[[\]\.:\/]/g, '');

function glbJson(path: string) {
  const bytes = readFileSync(path);
  return JSON.parse(bytes.subarray(20, 20 + bytes.readUInt32LE(12)).toString('utf8'));
}

const manifest: { surfers: { id: string; sex: string; height: number; file: string }[] } = JSON.parse(readFileSync('public/assets/surfers/surfers.json', 'utf8'));

describe('committed surfers', () => {
  it('lists five surfers, two women and three men, within 5 % of the reference rider’s 1.72 m', () => {
    expect(manifest.surfers).toHaveLength(5);
    expect(manifest.surfers.filter((s) => s.sex === 'female')).toHaveLength(2);
    for (const surfer of manifest.surfers) expect(Math.abs(surfer.height - 1.72) / 1.72, surfer.id).toBeLessThan(0.05);
  });

  it.each([
    ['surfer1', null, 'Human.twists', 'Human.twistsFine'],
    ['surfer2', null, 'Human.saltpony', 'Human.saltponyFine'],
    ['surfer3', 'Human.short01', 'Human.coils', 'Human.coilsFine'],
    ['surfer4', 'Human.short04', 'Human.sidesweep', 'Human.sidesweepFine'],
    ['surfer5', 'Human.swept', 'Human.curls', 'Human.locks'],
  ])('%s keeps strand UVs and matching wet shapes on the head rig', (id, base, bulk, detail) => {
    const json = glbJson(`public/assets/surfers/${id}.glb`);
    for (const name of [base, bulk, detail]) {
      if (!name) continue; // The tied styles share their scalp with the bulk layer.
      const node = json.nodes.find((n: { name?: string }) => n.name === name);
      expect(node.skin).toBe(0);
      const primitive = json.meshes[node.mesh].primitives[0];
      expect(json.materials[primitive.material].name).toBe(name);
      if (name !== base) {
        expect(json.meshes[node.mesh].extras.targetNames).toEqual(['Soaked']);
        expect(primitive.targets).toHaveLength(1);
        for (const key of ['POSITION', 'NORMAL']) {
          const deltas = json.accessors[primitive.targets[0][key]];
          expect(deltas.count).toBe(json.accessors[primitive.attributes.POSITION].count);
          expect(deltas.type).toBe('VEC3');
        }
      }
      for (const key of ['TEXCOORD_0', 'JOINTS_0', 'WEIGHTS_0']) {
        expect(json.accessors[primitive.attributes[key]].count).toBe(json.accessors[primitive.attributes.POSITION].count);
      }
    }
  });

  it.each(['surfer1', 'surfer2'])('%s exports the visible garment, mouth and coordinated expression', id => {
    const json = glbJson(`public/assets/surfers/${id}.glb`);
    const parts = (pattern: RegExp) => json.nodes.filter((n: { name: string }) => pattern.test(n.name));
    for (const [name, attribute, limit] of [
      ['Human.surfwear', 'TEXCOORD_1', 14000],
      ['Human.enamel', 'COLOR_0', 600],
    ] as const) {
      const node = json.nodes.find((n: { name: string }) => n.name === name);
      expect(node.skin).toBe(0);
      const primitives = json.meshes[node.mesh].primitives;
      expect(primitives).toHaveLength(1);
      const primitive = primitives[0];
      expect(json.materials[primitive.material].name).toBe(name);
      const count = json.accessors[primitive.attributes.POSITION].count;
      expect(json.accessors[primitive.indices].count / 3).toBeLessThan(limit);
      for (const key of ['NORMAL', 'JOINTS_0', 'WEIGHTS_0', attribute]) {
        expect(json.accessors[primitive.attributes[key]].count).toBe(count);
      }
      if (name === 'Human.surfwear') expect(json.accessors[primitive.attributes.TEXCOORD_0].count).toBe(count);
    }
    const face = parts(/^(LOD0$|Human\.eyebrow|Human\.eyelash)/);
    expect(face).toHaveLength(3);
    for (const node of face) {
      const mesh = json.meshes[node.mesh];
      expect(mesh.extras.targetNames).toEqual(['Smile']);
      expect(node.weights ?? mesh.weights ?? [0]).toEqual([0]);
      const primitive = mesh.primitives[0];
      for (const key of ['POSITION', 'NORMAL']) {
        expect(json.accessors[primitive.targets[0][key]].count).toBe(json.accessors[primitive.attributes[key]].count);
      }
    }
  });

  it.each(['surfer1', 'surfer2'])('%s keeps distant hair in a single draw and both LODs in budget', id => {
    const json = glbJson(`public/assets/surfers/${id}.glb`);
    for (const far of [false, true]) {
      let triangles = 0, calls = 0, garment = 0;
      for (const node of json.nodes) {
        if (node.mesh === undefined || node.name === (far ? 'LOD0' : 'LOD1')) continue;
        if (far && node.name.endsWith('Fine')) continue;
        if (node.name === 'Human.enamel' || (far && node.name === 'Human.surfwear')) continue;
        for (const primitive of json.meshes[node.mesh].primitives) {
          const count = json.accessors[primitive.indices].count / 3;
          triangles += count;
          if (node.name === 'Human.surfwear') garment += count;
          calls++;
        }
      }
      expect(calls).toBe(far ? 5 : 7);
      expect(triangles - garment).toBeLessThan(far ? 13000 : 62000);
      expect(triangles).toBeLessThan(far ? 13000 : 75000);
    }
  });

  it.each(manifest.surfers.map((s) => s.id))('%s carries the rig’s bones, one skin, both LODs and compressed geometry', (id) => {
    const json = glbJson(`public/assets/surfers/${id}.glb`);
    const names = new Set<string>(json.nodes.map((n: { name?: string }) => sanitize(n.name ?? '')));
    for (const bone of REQUIRED_BONES) expect(names, bone).toContain(bone);
    expect(json.skins).toHaveLength(1);
    expect(names).toContain('LOD0');
    expect(names).toContain('LOD1');
    expect(json.extensionsUsed).toContain('EXT_meshopt_compression');
    expect(json.extensionsUsed).toContain('EXT_texture_webp');
  });
});
