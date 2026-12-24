import { Float32BufferAttribute, MeshPhysicalMaterial, ShaderLib, SkinnedMesh, Vector3 } from 'three';
import { expect, it, vi } from 'vitest';
import { SprayPoints } from '../SprayPoints';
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

it('both LODs and the fitted clothes share a per-player contact texture and restore their shaders on exit', () => {
  const scene = fakeGltfScene();
  const kit = (scene.getObjectByName('LOD0') as SkinnedMesh).clone();
  kit.geometry = kit.geometry.clone();
  kit.geometry.setAttribute('uv1', new Float32BufferAttribute([0.1, 1, -0.02, 0.3, -0.1, 1], 2));
  kit.name = 'Humansurfwear';
  kit.material = new MeshPhysicalMaterial({ name: 'Human.surfwear' });
  scene.add(kit);
  const surfer = SkinnedSurfer.fromScene(scene);
  const materials = ['LOD0', 'LOD1', kit.name].map(id => (surfer.group.getObjectByName(id) as SkinnedMesh).material as MeshPhysicalMaterial);
  const compile = (material: MeshPhysicalMaterial) => {
    const shader = { uniforms: {} as Record<string, { value: unknown }>, vertexShader: ShaderLib.physical.vertexShader, fragmentShader: ShaderLib.physical.fragmentShader };
    material.onBeforeCompile(shader as never, undefined as never);
    return shader;
  };
  const key = materials[0].customProgramCacheKey();
  surfer.updateOcean(1, () => 3, 5);
  const [near, far, cloth] = materials.map(compile);
  expect(near.vertexShader).toContain('texture(contactMap');
  expect(near.fragmentShader).toContain('#define OCEAN_CONTACT');
  expect(near.uniforms.contactMap.value).toBe(far.uniforms.contactMap.value);
  expect(cloth.uniforms.contactMap.value).toBe(near.uniforms.contactMap.value);
  expect(near.uniforms.contactScale.value).toBeInstanceOf(Vector3);
  const release = vi.spyOn(materials[0], 'dispose');
  const dispose = vi.spyOn(near.uniforms.contactMap.value as { dispose(): void }, 'dispose');
  surfer.resetOcean();
  expect(dispose).toHaveBeenCalledOnce();
  expect(release).toHaveBeenCalledOnce();
  expect(materials[0].customProgramCacheKey()).toBe(key);
  for (const material of materials) expect(compile(material).uniforms.contactMap).toBeUndefined();
  surfer.updateOcean(0, () => -Infinity, 0);
  const next = compile(materials[0]).uniforms.contactMap.value;
  expect(next).not.toBe(near.uniforms.contactMap.value);
});

const air = () => -Infinity;
function burst(...particles: number[]) {
  const points = new SprayPoints(8);
  points.setLook('rich');
  points.update({ particles: Float32Array.from(particles), count: particles.length / 6 });
  return points;
}

it('keeps a local splash on the moving sleeve, and lets a separate burst wet the hair without floating it', () => {
  const { scene, exposure, pose } = fixture();
  scene.position.set(75, 0.6, 3);
  const sleeve = burst(75.55, 2, 3, 0.13, 0.8, 0);
  const hair = burst(75.09, 2.3, 3, 0.13, 0.8, 3);
  exposure.update(0, air, pose);
  exposure.update(0.05, air, pose, [sleeve]);
  const wet = exposure.body.moisture;
  expect(wet).toBeGreaterThan(0);
  expect(wet).toBeLessThan(0.4);
  expect(exposure.hair!.moisture).toBe(0);
  scene.getObjectByName(BONES.foreArm.left)!.position.x += 0.5;
  exposure.update(0.1, air, pose, [sleeve, hair]);
  expect(exposure.body.moisture).toBeCloseTo(wet * Math.exp(-0.05 / 24), 6);
  expect(exposure.hair!.moisture).toBeGreaterThan(0);
  expect(exposure.hair!.immersed).toBe(0);
  expect(exposure.body.immersed).toBe(0);
});

it('builds mist exposure gradually on sea time and stops on pause, hidden spray, resets and dry frames', () => {
  const { exposure, pose } = fixture();
  const mist = burst(0.09, 1.7, 0, 0.55, 0.23, 1);
  exposure.update(0, air, pose);
  exposure.update(0.05, air, pose, [mist]);
  const first = exposure.hair!.moisture;
  expect(first).toBeGreaterThan(0);
  expect(first).toBeLessThan(0.04);
  exposure.update(0.05, air, pose, [mist]);
  expect(exposure.hair!.moisture).toBe(first);
  for (let i = 2; i <= 20; i++) exposure.update(i / 20, air, pose, [mist]);
  const damp = exposure.hair!.moisture;
  expect(damp).toBeGreaterThan(first * 8);
  mist.mesh.visible = false;
  exposure.update(2, air, pose, [mist]);
  expect(exposure.hair!.moisture).toBeCloseTo(damp * Math.exp(-1 / 42), 6);
  exposure.update(0, air, pose);
  expect(exposure.hair!.moisture).toBe(0);
});

it('ignores distant spray, foam balls, invisible mist and discarded particles', () => {
  const { exposure, pose } = fixture();
  const points = burst(0, 1.3, 0.1, 0.18, 1, 0);
  points.update({ particles: Float32Array.from([
    0, 1.3, 0.1, 0.7, 1, 2,
    0.09, 1.7, 0, 0.8, 0, 4,
    0, 1.3, 9.1, 1.2, 1, 1,
  ]), count: 3 });
  exposure.update(0, air, pose);
  exposure.update(0.05, air, pose, [points]);
  expect(exposure.body.moisture).toBe(0);
  expect(exposure.hair!.moisture).toBe(0);
  points.update({ particles: new Float32Array(0), count: 0 });
  exposure.update(0.1, air, pose, [points]);
  expect(exposure.body.moisture).toBe(0);
});

it('samples live mist in the pose at the same sea time across display rates', () => {
  function receive(fps: number) {
    const { exposure, pose } = fixture();
    const points = burst(0.09, 1.7, 0, 0.55, 0.23, 4);
    for (let i = 0; i <= fps; i++) exposure.update(i / fps, air, pose, [points]);
    return exposure.hair!.moisture;
  }
  expect(receive(60)).toBeGreaterThan(0);
  expect(receive(60)).toBeCloseTo(receive(120), 6);
  expect(receive(30)).toBeCloseTo(receive(60), 3);
});

it('allows a strong local spray hit to start dripping without submerging the hair or refilling the feet', () => {
  const { exposure, pose } = fixture();
  const mist = burst(0.09, 1.7, 0, 0.55, 0.1, 1);
  exposure.update(0, air, pose);
  exposure.update(0.05, air, pose, [mist]);
  expect(exposure.runoff.body.hair.flow).toBe(0);
  const splash = burst(0.09, 1.7, 0, 0.13, 1, 0);
  exposure.update(0.15, air, pose, [splash]);
  expect(exposure.runoff.body.hair.flow).toBeGreaterThan(0);
  expect(exposure.hair!.immersed).toBe(0);
  expect(exposure.runoff.soaking).toEqual({ left: 0, right: 0 });
  exposure.clear();
  expect(exposure.runoff.outlets.every(o => o.flow === 0)).toBe(true);
  exposure.dispose();
});
