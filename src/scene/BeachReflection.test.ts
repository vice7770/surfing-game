import { Color, EquirectangularReflectionMapping, Group, PerspectiveCamera, Scene, ShaderLib, Texture, Vector3, type WebGLRenderer } from 'three';
import { expect, it, vi } from 'vitest';
import { BeachReflection, reflectBeachEye } from './BeachReflection';
import { SpotSeabed } from './SpotSeabed';
import { WaterSurface } from './WaterSurface';

const eye = new Vector3(69.7, 3.38, 12.85);
const normal = new Vector3(0, 1, -0.06).normalize();
const feet = new Vector3(75, 0.93, 15.5);

it('projects the board and planted feet through the correct points on the sloped sand', () => {
  const mirror = new PerspectiveCamera(26, 1, 0.1, 16);
  reflectBeachEye(mirror, eye, feet, normal);
  const height = eye.clone().sub(feet).dot(normal);
  expect(mirror.position.clone().sub(feet).dot(normal)).toBeCloseTo(-height, 7);
  for (const point of [feet, feet.clone().add(new Vector3(0.25, 0.9, -0.94)), feet.clone().add(new Vector3(0, 1.86, 0))]) {
    const above = point.clone().sub(feet).dot(normal);
    const virtual = point.clone().addScaledVector(normal, -2 * above);
    const sand = eye.clone().lerp(virtual, height / (height + above)).project(mirror);
    const projected = point.clone().project(mirror);
    expect(sand.x).toBeCloseTo(projected.x, 6);
    expect(sand.y).toBeCloseTo(projected.y, 6);
    expect(Math.max(Math.abs(projected.x), Math.abs(projected.y))).toBeLessThan(0.97);
  }
});

it('limits the second draw to the live actor and light, skips the terrace and restores state even on failure', () => {
  const scene = new Scene(), actor = new Group(), board = new Group(), light = new Group(), sea = new Group();
  const background = scene.background = new Color(0xceddec);
  actor.add(board);
  board.layers.enable(2);
  scene.add(actor, light, sea);
  const reflection = new BeachReflection(256, [light]);
  scene.add(reflection.shadow);
  const water = { beachWetnessAt: () => 0, beachDepthAt: () => 0 };
  const render = vi.fn((scene: Scene, camera: PerspectiveCamera) => {
    expect(scene.background).toBeNull();
    expect(camera.layers.test(board.layers)).toBe(true);
    expect(camera.layers.test(light.layers)).toBe(true);
    expect(camera.layers.test(sea.layers)).toBe(false);
  });
  const renderer = {
    render, shadowMap: { enabled: true }, autoClear: true,
    getRenderTarget: () => null, setRenderTarget: vi.fn(),
    getClearAlpha: () => 0.4, getClearColor: (v: Color) => v.set(0x123456), setClearColor: vi.fn(),
  };
  const draw = () => reflection.render(renderer as unknown as WebGLRenderer, scene, eye, actor, normal, water, 0.6, 0.75);
  actor.position.copy(feet);
  draw();
  expect(reflection.uniforms.beachMirror.value?.image).toMatchObject({ width: 256, height: 256 });
  reflection.setSize(384);
  draw();
  expect(reflection.uniforms.beachMirror.value?.image).toMatchObject({ width: 384, height: 384 });
  expect(reflection.uniforms.beachMirror.value?.generateMipmaps).toBe(true);
  const sky = new SpotSeabed().sandSky;
  const photo = new Texture();
  photo.mapping = EquirectangularReflectionMapping;
  scene.background = photo;
  scene.backgroundIntensity = 0.7;
  scene.backgroundRotation.y = Math.PI / 2;
  sky.update(scene, true);
  actor.position.set(96, 2.46, 41);
  draw();
  expect(render).toHaveBeenCalledTimes(2);
  expect(sky.uniforms.beachSky.value).toBe(photo);
  expect(sky.uniforms.beachSkyGain.value).toBe(0.7);
  const direction = new Vector3(1, 0, 0).applyMatrix3(sky.uniforms.beachSkyTurn.value);
  expect(direction.z).toBeCloseTo(1);
  scene.background = background;
  expect(reflection.uniforms.beachMirror.value).toBeNull();
  actor.position.copy(feet);
  render.mockImplementationOnce(() => { throw new Error('test'); });
  expect(draw).toThrow('test');
  expect(renderer.shadowMap.enabled).toBe(true);
  expect(renderer.setRenderTarget).toHaveBeenLastCalledWith(null);
  expect(renderer.setClearColor).toHaveBeenLastCalledWith(new Color(0x123456), 0.4);
  expect(scene.background).toBe(background);
  sky.update(scene, true);
  expect(sky.uniforms.beachSky.value).toBeNull();
  expect(board.layers.mask).toBe(5);
  expect(light.layers.mask).toBe(1);
  reflection.dispose();
  expect(reflection.shadow.parent).toBeNull();
});

it('enables the reflection only on a beach visit and leaves the regular seabed shader intact', () => {
  const seabed = new SpotSeabed();
  const water = new WaterSurface({ grid: { xMin: 0, zMin: 0, spacing: 1, nx: 4, nz: 4 }, time: 0,
    bedRevision: 0, write: () => {}, writeBed: () => {} });
  seabed.useCaustics(water.causticUniforms, water.causticSource as never);
  seabed.useSandTexture();
  const material = seabed.mesh.material;
  const compile = () => {
    const shader = { uniforms: {}, vertexShader: ShaderLib.basic.vertexShader, fragmentShader: ShaderLib.basic.fragmentShader };
    material.onBeforeCompile(shader as never, undefined as never);
    return shader;
  };
  const key = material.customProgramCacheKey();
  const reflection = new BeachReflection(384, [], water.beachRipples);
  seabed.useBeachReflection(reflection);
  expect(material.customProgramCacheKey()).not.toBe(key);
  expect(compile().uniforms).toHaveProperty('beachMirror', reflection.uniforms.beachMirror);
  expect(compile().fragmentShader).toContain('textureLod(beachMirror');
  expect(compile().fragmentShader).toContain('beachWaveAt(sandWorld, sandWaterDepth)');
  expect(compile().uniforms).toHaveProperty('beachSteps', water.beachRipples.uniforms.beachSteps);
  seabed.useBeachReflection();
  expect(material.customProgramCacheKey()).toBe(key);
  expect(compile().fragmentShader).not.toContain('beachMirror');
  expect(compile().fragmentShader).toContain('textureLod(beachSky');
  expect(compile().fragmentShader).not.toContain('beachWaveAt');
  expect(compile().fragmentShader).toContain('dot(weights, pow(retained, vec4(8.0)))');
  reflection.dispose();
  water.dispose();
});
