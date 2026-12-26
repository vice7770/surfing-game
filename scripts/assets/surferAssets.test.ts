import { readFileSync } from 'node:fs';
import { MeshoptDecoder } from 'meshoptimizer';
import { describe, expect, it } from 'vitest';
import { REQUIRED_BONES } from '../../src/scene/rig/humanoidBones';

/** Node names as three.js's GLTFLoader sanitises them (`PropertyBinding.sanitizeNodeName`). */
const sanitize = (name: string) => name.replace(/\s/g, '_').replace(/[[\]\.:\/]/g, '');

function glbJson(path: string | Buffer) {
  const bytes = typeof path === 'string' ? readFileSync(path) : path;
  return JSON.parse(bytes.subarray(20, 20 + bytes.readUInt32LE(12)).toString('utf8'));
}

async function bodyGeometry(id: string) {
  const bytes = readFileSync(`public/assets/surfers/${id}.glb`);
  const json = glbJson(bytes);
  const node = json.nodes.find((n: { name: string }) => n.name === 'LOD0');
  const primitive = json.meshes[node.mesh].primitives[0];
  const binary = bytes.subarray(28 + bytes.readUInt32LE(12));
  await MeshoptDecoder.ready;
  function vectors(index: number) {
    const attr = json.accessors[index];
    const view = json.bufferViews[attr.bufferView].extensions.EXT_meshopt_compression;
    expect([attr.type, attr.componentType, view.byteStride]).toEqual(['VEC3', 5126, 12]);
    const data = new Uint8Array(view.count * view.byteStride);
    MeshoptDecoder.decodeGltfBuffer(data, view.count, view.byteStride,
      binary.subarray(view.byteOffset, view.byteOffset + view.byteLength), view.mode);
    return new Float32Array(data.buffer, attr.byteOffset ?? 0, attr.count * 3);
  }
  return { json, primitive, vectors };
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
      expect(mesh.extras.targetNames).toEqual(['Smile', 'SunSmile']);
      expect(node.weights ?? mesh.weights ?? [0, 0]).toEqual([0, 0]);
      const primitive = mesh.primitives[0];
      expect(primitive.targets).toHaveLength(2);
      for (const target of primitive.targets) {
        for (const key of ['POSITION', 'NORMAL']) {
          expect(json.accessors[target[key]].count).toBe(json.accessors[primitive.attributes[key]].count);
        }
      }
    }
  });

  it.each(['surfer1', 'surfer2'])('%s keeps the subdivided legs fixed through the smile', async id => {
    // The leg pass edits topology after Blender has created the facial keys.
    // Check the actual exported deltas, including the new intermediate rings.
    const { primitive, vectors } = await bodyGeometry(id);
    const position = vectors(primitive.attributes.POSITION);
    const smile = vectors(primitive.targets[0].POSITION);
    const sun = vectors(primitive.targets[1].POSITION);
    const legs = [0, 0];
    let displacement = 0;
    for (let i = 0; i < position.length; i += 3) {
      const height = position[i + 1];
      if (height < 0.18 || height > 0.68) continue;
      legs[position[i] < 0 ? 0 : 1]++;
      displacement = Math.max(displacement, Math.hypot(smile[i], smile[i + 1], smile[i + 2]));
      displacement = Math.max(displacement, Math.hypot(sun[i], sun[i + 1], sun[i + 2]));
    }
    expect(Math.min(...legs)).toBeGreaterThan(1000);
    expect(displacement).toBeLessThan(1e-6);
  });

  it.each(['surfer1', 'surfer2'])('%s keeps the forehead normals facing forward across the midline', async id => {
    const { json, primitive, vectors } = await bodyGeometry(id);
    const eyes = json.nodes.find((n: { name: string }) => n.name === 'Human.high-poly');
    const bounds = json.accessors[json.meshes[eyes.mesh].primitives[0].attributes.POSITION];
    const eyeY = (bounds.min[1] + bounds.max[1]) / 2;
    const position = vectors(primitive.attributes.POSITION);
    const normal = vectors(primitive.attributes.NORMAL);
    const smile = vectors(primitive.targets[0].NORMAL);
    const sun = vectors(primitive.targets[1].NORMAL);
    let checked = 0;
    for (let i = 0; i < position.length; i += 3) {
      const height = position[i + 1] - eyeY;
      if (Math.abs(position[i]) > 0.001 || height < 0.005 || height > 0.020 || position[i + 2] < bounds.max[2]) continue;
      expect(normal[i + 2]).toBeGreaterThan(0.9);
      expect(normal[i + 2] + smile[i + 2]).toBeGreaterThan(0.9);
      expect(normal[i + 2] + sun[i + 2]).toBeGreaterThan(0.9);
      checked++;
    }
    expect(checked).toBeGreaterThan(0);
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

describe('the rebuilt surfers', () => {
  it.each(['surfer5', 'surfer2'])('%s: the single hairs at the hairline read the row of the picture the shader asks for', async (id) => {
    const bytes = readFileSync(`public/assets/surfers/new/${id}.glb`);
    const json = glbJson(bytes);
    const node = json.nodes.find((n: { name: string }) => n.name === 'Hair');
    const primitive = json.meshes[node.mesh].primitives[0];
    expect(json.materials[primitive.material].name).toMatch(/^People\.(swept|tied)$/);
    const attr = json.accessors[primitive.attributes.TEXCOORD_0];
    const view = json.bufferViews[attr.bufferView].extensions.EXT_meshopt_compression;
    expect([attr.type, attr.componentType]).toEqual(['VEC2', 5126]);
    await MeshoptDecoder.ready;
    const data = new Uint8Array(view.count * view.byteStride);
    MeshoptDecoder.decodeGltfBuffer(data, view.count, view.byteStride,
      bytes.subarray(28 + bytes.readUInt32LE(12)).subarray(view.byteOffset, view.byteOffset + view.byteLength), view.mode, view.filter);
    const uv = new DataView(data.buffer);
    let single = 0, between = 0;
    for (let i = 0; i < attr.count; i++) {
      const v = uv.getFloat32((attr.byteOffset ?? 0) + i * view.byteStride + 4, true);
      // `step(0.9302, vMapUv.y)` in `hairFinish`; `FOOT` in hairpaint.py.
      if (v > 0.9302 && v < 1) single++;
      if (v > 0.9298 && v < 0.935) between++;
    }
    expect(single).toBeGreaterThan(2000);
    expect(between).toBe(0);
  });
});
