import { readFileSync } from 'node:fs';
import { Group, Mesh, MeshStandardMaterial, Object3D } from 'three';
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { expect, it, vi } from 'vitest';
import { medaoPavilion } from './MedaoPavilion';

it('streams the packed pavilion, keeps the fallback until ready and switches detail without reloading', async () => {
  const file = readFileSync('public/assets/medao/pavilion.glb');
  const model = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
    .parseAsync(Uint8Array.from(file).buffer, '');
  const loader = vi.spyOn(GLTFLoader.prototype, 'loadAsync').mockResolvedValue(model);
  const root = new Group(), basic = new Group(), menu = new Object3D(), timber = new MeshStandardMaterial();
  const onLoad = vi.fn();
  const pavilion = medaoPavilion(root, basic, menu, timber, true, onLoad);
  try {
    pavilion.setDetail('low');
    expect(loader).not.toHaveBeenCalled();
    pavilion.setDetail('high');
    expect(basic.visible).toBe(true);
    await Promise.resolve();
    expect(basic.visible).toBe(false);
    expect(onLoad).toHaveBeenCalledWith(model.scene);
    expect(model.scene.parent).toBe(root);
    for (const name of ['Timber', 'Clay', 'Canvas', 'Leaves']) {
      const part = model.scene.getObjectByName(name) as Mesh;
      expect(part.geometry.index).toBeTruthy();
      expect(part.geometry.hasAttribute('color')).toBe(true);
      expect(part.position.lengthSq()).toBe(0);
    }
    const frame = model.scene.getObjectByName('Timber') as Mesh;
    expect(frame.material).toBe(timber);
    expect(frame.geometry.hasAttribute('uv')).toBe(true);
    pavilion.setDetail('low');
    expect(basic.visible).toBe(true);
    expect(model.scene.visible).toBe(false);
    pavilion.setDetail('ultra');
    expect(model.scene.visible).toBe(true);
    expect(loader).toHaveBeenCalledTimes(1);
  } finally {
    pavilion.dispose();
    timber.dispose();
    loader.mockRestore();
  }
  expect(root.children).toHaveLength(0);
});

it('releases a model that finishes loading after the walker has left Canyon', async () => {
  const root = new Group(), scene = new Group(), mesh = new Mesh();
  scene.add(mesh);
  const release = vi.spyOn(mesh.geometry, 'dispose');
  const loader = vi.spyOn(GLTFLoader.prototype, 'loadAsync').mockResolvedValue({ scene } as GLTF);
  const timber = new MeshStandardMaterial();
  const pavilion = medaoPavilion(root, new Group(), new Object3D(), timber, false, vi.fn());
  try {
    pavilion.setDetail('medium');
    pavilion.dispose();
    await Promise.resolve();
    expect(release).toHaveBeenCalledOnce();
    expect(root.children).toHaveLength(0);
  } finally {
    loader.mockRestore();
    timber.dispose();
  }
});
