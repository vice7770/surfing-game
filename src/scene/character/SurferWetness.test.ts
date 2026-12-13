import { MeshPhysicalMaterial, ShaderLib, SkinnedMesh, Vector3 } from 'three';
import { expect, it, vi } from 'vitest';
import { BONES } from '../rig/humanoidBones';
import { SkinnedSurfer } from './SkinnedSurfer';
import { SurferWetness } from './SurferWetness';
import { fakeGltfScene } from './testSurferScene';

function fixture() {
  const scene = fakeGltfScene();
  const body = scene.getObjectByName('LOD0') as SkinnedMesh;
  const hair = scene.getObjectByName('Human.ponytail01') as SkinnedMesh;
  // The fake scene's card normally has the same vertices as the body.
  hair.geometry.translate(0, 1.4, 0);
  const exposure = new SurferWetness([body], [hair]);
  const pose = () => scene.updateMatrixWorld(true);
  return { scene, exposure, pose };
}

it('leaves wetness on the contacted leg when it lifts and dries it over sea time', () => {
  const { scene, exposure, pose } = fixture();
  const level = vi.fn(() => 0.4);
  exposure.update(10, level, pose);
  const wet = exposure.body.moisture;
  expect(wet).toBeGreaterThan(0);
  expect(wet).toBeLessThan(0.5);
  expect(exposure.hair!.moisture).toBe(0);
  scene.getObjectByName(BONES.leg.left)!.position.y += 0.5;
  level.mockClear();
  exposure.update(10, level, pose);
  expect(level).not.toHaveBeenCalled();
  exposure.update(10.1, level, pose);
  expect(exposure.body.immersed).toBe(0);
  expect(exposure.body.moisture).toBeCloseTo(wet * Math.exp(-0.1 / 24), 6);
  exposure.update(34, level, pose);
  expect(exposure.body.moisture).toBeCloseTo(wet / Math.E, 5);
  exposure.update(1, () => -Infinity, pose);
  expect(exposure.body.moisture).toBe(0);
});

it('reads world positions, never wets a second avatar and retains moisture longer in the hair', () => {
  const a = fixture(), b = fixture();
  a.scene.position.set(75, 0.6, 21);
  const level = (x: number, z: number) => x > 73 && z > 20 ? 4 : -Infinity;
  a.exposure.update(0, level, a.pose);
  b.exposure.update(0, level, b.pose);
  expect(a.exposure.hair!.immersed).toBe(1);
  expect(a.exposure.body.immersed).toBe(1);
  expect(b.exposure.hair!.moisture).toBe(0);
  expect(b.exposure.body.moisture).toBe(0);
  a.exposure.update(8, () => -Infinity, a.pose);
  expect(a.exposure.hair!.immersed).toBe(0);
  expect(a.exposure.hair!.moisture).toBeGreaterThan(a.exposure.body.moisture);
});

it('both LODs share a per-player contact texture and restore their original shader on exit', () => {
  const surfer = SkinnedSurfer.fromScene(fakeGltfScene());
  const materials = ['LOD0', 'LOD1'].map(id => (surfer.group.getObjectByName(id) as SkinnedMesh).material as MeshPhysicalMaterial);
  const compile = (material: MeshPhysicalMaterial) => {
    const shader = { uniforms: {} as Record<string, { value: unknown }>, vertexShader: ShaderLib.physical.vertexShader, fragmentShader: ShaderLib.physical.fragmentShader };
    material.onBeforeCompile(shader as never, undefined as never);
    return shader;
  };
  const key = materials[0].customProgramCacheKey();
  surfer.updateOcean(1, () => 3, 5);
  const [near, far] = materials.map(compile);
  expect(near.vertexShader).toContain('texture(contactMap');
  expect(near.fragmentShader).toContain('#define OCEAN_CONTACT');
  expect(near.uniforms.contactMap.value).toBe(far.uniforms.contactMap.value);
  expect(near.uniforms.contactScale.value).toBeInstanceOf(Vector3);
  const release = vi.spyOn(materials[0], 'dispose');
  const dispose = vi.spyOn(near.uniforms.contactMap.value as { dispose(): void }, 'dispose');
  surfer.resetOcean();
  expect(dispose).toHaveBeenCalledOnce();
  expect(release).toHaveBeenCalledOnce();
  expect(materials[0].customProgramCacheKey()).toBe(key);
  expect(compile(materials[0]).uniforms.contactMap).toBeUndefined();
  surfer.updateOcean(0, () => -Infinity, 0);
  const next = compile(materials[0]).uniforms.contactMap.value;
  expect(next).not.toBe(near.uniforms.contactMap.value);
});
