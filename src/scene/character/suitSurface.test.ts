import { readFileSync } from 'node:fs';
import { Color, Data3DTexture, MeshStandardMaterial, Quaternion, ShaderLib, SkinnedMesh, Texture, Vector3, type Bone, type Object3D, type WebGLProgramParametersWithUniforms } from 'three';
import { afterEach, describe, expect, it } from 'vitest';
import { BONES } from '../rig/humanoidBones';
import { ClothChange, clothMaterial } from './clothMaterial';
import { FILM, riderLit, setRiderLight } from './riderLight';
import { SkinnedSurfer } from './SkinnedSurfer';
import { DEFAULT_COLORS, dressMaterial, wetMaterial } from './surferMaterial';
import { FOLD_MOST, FOLDS, SuitFolds, applySuitSurfaceConfig, folded, knitted, setSuitSurface, suitSurface, suitSurfaceConfig, suitSurfaceSwitch, suited } from './suitSurface';
import { GRAIN_CELLS, GRAIN_RANGE, GRAIN_SQUARE, suitGrain } from './suitGrain';
import { fakeGltfScene } from './testSurferScene';

function program(material: MeshStandardMaterial) {
  const shader = { uniforms: {}, vertexShader: ShaderLib.physical.vertexShader, fragmentShader: ShaderLib.physical.fragmentShader } as unknown as WebGLProgramParametersWithUniforms;
  material.onBeforeCompile(shader, undefined as never);
  return { key: material.customProgramCacheKey(), vertex: shader.vertexShader, fragment: shader.fragmentShader, uniforms: shader.uniforms };
}
const dressed = () => dressMaterial(wetMaterial(new MeshStandardMaterial(), 'skin', 'new'), DEFAULT_COLORS, undefined, 'new');
function posed() {
  const scene = fakeGltfScene();
  scene.updateMatrixWorld(true);
  const body = scene.getObjectByName('LOD0') as SkinnedMesh, bones = new Map(body.skeleton.bones.map((bone) => [bone.name, bone]));
  return { scene: scene as Object3D, folds: new SuitFolds(body, new Vector3()), bone: (name: string) => bones.get(name) as Bone };
}
const bend = (folds: SuitFolds) => folds.uniforms.suitBend.value;
const LEFT_ELBOW = 0, LEFT_KNEE = 2, TWIST = FOLDS - 1;

describe('?suitSurface=wet', () => {
  afterEach(() => { setSuitSurface(false); setRiderLight(false); });

  it('is off unless it is asked for by its one name, off for a sea that does not say it, and pinned absent in a room', () => {
    expect([undefined, 'on', ' Wet '].map((said) => suitSurfaceSwitch(said === undefined ? '' : `?suitSurface=${said}`))).toEqual([false, false, true]);
    expect([suitSurfaceConfig(''), suitSurfaceConfig('?suitSurface=wet')]).toEqual([{}, { suitSurface: 'wet' }]);
    applySuitSurfaceConfig({ suitSurface: 'wet' });
    expect(suitSurface.on).toBe(true);
    applySuitSurfaceConfig(undefined);
    expect(suitSurface.on).toBe(false);
    expect(readFileSync(new URL('../../main.ts', import.meta.url), 'utf8')).toContain('riderLight: undefined, suitSurface: undefined');
  });

  it('off, a body has the program and the key it had, to the letter, and no picture is made for it; on, two pictures more', () => {
    const { uniforms: _a, ...was } = program(dressed()), { folds } = posed(), body = dressed();
    suited(new SkinnedMesh(undefined, body), folds);
    const { uniforms: _b, ...is } = program(body);
    expect(is).toEqual(was);
    expect([folds.uniforms.suitKnit.value, folds.uniforms.suitPebble.value]).toEqual([null, null]);
    setSuitSurface(true);
    const { key, fragment, uniforms } = program(body);
    expect(key).toBe(`${was.key}-suitSurface`);
    expect(fragment.match(/uniform highp sampler3D \w+/g)).toEqual(['uniform highp sampler3D suitKnit']);
    expect(fragment).toContain('uniform highp sampler3D suitKnit, suitPebble;');
    for (const name of ['suitKnit', 'suitPebble'] as const) expect(folds.uniforms[name].value).toBeInstanceOf(Data3DTexture);
    expect(uniforms).toHaveProperty('suitBend');
    // The lines the light rewrites are still there for it, and its own word comes only with it.
    for (const [line] of FILM) expect(fragment.split(line)).toHaveLength(2);
    expect(fragment).not.toContain('rlFilm');
    setSuitSurface(false);
    const { uniforms: _c, ...again } = program(body);
    expect(again).toEqual(was);
  });

  it('is on a top worn over the body too, thicker as the zip jacket; off, it and the shorts have the program and the key they had, to the letter', () => {
    const cloth = () => clothMaterial(new MeshStandardMaterial({ map: new Texture(), normalMap: new Texture() }), new Color());
    const { uniforms: _a, ...was } = program(cloth()), worn = new ClothChange(new MeshStandardMaterial({ map: new Texture(), normalMap: new Texture() })), top = cloth();
    knitted(top, worn.changed, new Vector3(), () => posed().folds);
    const { uniforms: none, ...is } = program(top);
    expect(is).toEqual(was);
    expect(none).not.toHaveProperty('suitPebble');
    setSuitSurface(true);
    const { key, fragment, uniforms } = program(top);
    expect(key).toBe(`${was.key}-suitSurface`);
    expect(fragment).toContain('uniform float suitThick;');
    expect(fragment).toContain('clearcoatNormal = normalize( suitPlain');
    expect(fragment).not.toContain('rlGrit');
    expect(uniforms).toMatchObject({ suitThick: { value: 0 }, suitPebble: { value: suitGrain() } });
    worn.wear({ map: new Texture(), normalMap: new Texture() });
    expect(uniforms).toMatchObject({ suitThick: { value: 1 } });
    worn.wear();
    expect(uniforms).toMatchObject({ suitThick: { value: 0 } });
    // The light finds its line, and has the grain's word.
    setRiderLight(true);
    riderLit(new SkinnedMesh(undefined, top));
    const { fragment: both } = program(top);
    expect(both).toContain('rlWet = film;');
    expect(both).toContain('rlGrit = suitGrit;');
    setRiderLight(false);
    setSuitSurface(false);
    const { uniforms: _c, ...again } = program(top);
    expect(again).toEqual(was);
  });

  it('is for the rebuilt surfers: another body keeps its program', () => {
    setSuitSurface(true);
    const surfer = SkinnedSurfer.fromScene(fakeGltfScene()), body = surfer.group.getObjectByName('LOD0') as SkinnedMesh;
    expect((body.material as MeshStandardMaterial).customProgramCacheKey()).not.toContain('suitSurface');
  });

  it('has no fold in the rest pose, and one where a joint is bent, on the side it is bent to, more with the bend and never more than its most', () => {
    const { folds, bone } = posed();
    folds.update();
    for (const { w } of bend(folds)) expect(w).toBe(0);
    const knee = bone(BONES.leg.left), straight = knee.quaternion.clone(), across = new Vector3(1, 0, 0), depth: number[] = [];
    for (const angle of [0.2, 0.5, 0.9, 1.6, 2.4]) {
      knee.quaternion.copy(straight).premultiply(new Quaternion().setFromAxisAngle(across, angle));
      folds.update();
      depth.push(bend(folds)[LEFT_KNEE].w);
    }
    expect(depth).toEqual([...depth].sort((a, b) => a - b));
    expect(depth[1]).toBeGreaterThan(0.05);
    expect(depth[4]).toBe(FOLD_MOST);
    // Turned about +x a shin that hangs down goes back: the hollow of the knee folds. The elbow is still straight.
    expect(bend(folds)[LEFT_KNEE].z).toBeLessThan(-0.9);
    expect(bend(folds)[LEFT_ELBOW].w).toBe(0);
    expect(folded(0.04)).toBe(0);
  });

  it('folds over the back when the shoulders are turned against the hips, the other way for the other turn', () => {
    const { folds, bone } = posed(), spine = bone(BONES.spine[1]), straight = spine.quaternion.clone(), up = new Vector3(0, 1, 0), slant: number[] = [];
    for (const angle of [0.7, -0.7]) {
      spine.quaternion.copy(straight).premultiply(new Quaternion().setFromAxisAngle(up, angle));
      folds.update();
      expect(bend(folds)[TWIST].w).toBeGreaterThan(0.02);
      expect(bend(folds)[TWIST].z).toBe(-1);
      slant.push(Math.sign(folds.uniforms.suitLimb.value[TWIST].x));
    }
    expect(slant[0]).toBe(-slant[1]);
  });

  it('moves with nothing but the bend: the same pose elsewhere has the same folds', () => {
    const { scene, folds, bone } = posed();
    bone(BONES.foreArm.left).quaternion.multiply(new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), 0.8));
    folds.update();
    const here = bend(folds).map((b) => b.toArray());
    scene.position.set(100, 3, -200);
    scene.rotation.y = 1;
    scene.updateMatrixWorld(true);
    folds.update();
    expect(bend(folds).map((b) => b.toArray())).toEqual(here);
  });

  it('has a grain that is level in the mean, and whose square of the slope stays with the distance', () => {
    const cells = suitGrain().image.data as Uint8Array, count = GRAIN_CELLS ** 3, mean = [0, 0, 0, 0];
    expect(cells).toHaveLength(4 * count);
    for (let c = 0; c < count; c += 1) for (let k = 0; k < 4; k += 1) mean[k] += cells[4 * c + k] / 255 / count;
    for (const way of mean.slice(0, 3)) expect(Math.abs(GRAIN_RANGE * (way - 0.5))).toBeLessThan(0.02);
    expect(GRAIN_SQUARE * mean[3]).toBeCloseTo(1, 1);
  });
});
