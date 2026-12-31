import { readFileSync } from 'node:fs';
import { Bone, BufferGeometry, Color, Float32BufferAttribute, Group, type MeshPhysicalMaterial, MeshStandardMaterial, Skeleton, SkinnedMesh, Texture, Uint16BufferAttribute, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { STANCE_RECIPES, drawnRecipe } from '../../dev/ridingPoses';
import { BONES } from '../rig/humanoidBones';
import { readGlbSkeleton } from '../rig/glbSkeleton';
import { createTestHumanoid } from '../rig/testHumanoid';
import { clothScale } from './clothMaterial';
import { SkinnedSurfer } from './SkinnedSurfer';
import { setSuitSurface } from './suitSurface';
import { jacketFile, surferFile } from './surferFiles';

/** A rebuilt surfer as its GLB loads: the two bodies with the shape `Covered`, and its own clothes and hair, near and far. */
function rebuilt(shirt: boolean): Group {
  const { root, bones } = createTestHumanoid();
  const list: Bone[] = [...bones.values()];
  const hips = list.findIndex((bone) => bone.name === BONES.hips);
  const scene = new Group();
  scene.add(root);
  const skeleton = new Skeleton(list);
  const add = (name: string, material: string, covered = false) => {
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new Float32BufferAttribute([0, 1, 0.1, 0.1, 1, 0.1, 0, 0.9, 0.1, 0, 0.4, 0.1], 3));
    geometry.setAttribute('skinIndex', new Uint16BufferAttribute([0, 1, 2, 3].flatMap(() => [hips, 0, 0, 0]), 4));
    geometry.setAttribute('skinWeight', new Float32BufferAttribute([0, 1, 2, 3].flatMap(() => [1, 0, 0, 0]), 4));
    geometry.setIndex([0, 1, 2, 1, 2, 3]);
    if (covered) {
      geometry.morphTargetsRelative = true;
      const covers = new Float32BufferAttribute([0, 0, -0.01, 0, 0, -0.01, 0, 0, -0.01, 0, 0, 0], 3);
      const suit = new Float32BufferAttribute([0, 0.008, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], 3);
      covers.name = 'Covered';
      suit.name = 'Suit';
      const smile = new Float32BufferAttribute([0, 0, 0, 0, 0.005, 0, 0, 0, 0, 0, 0, 0], 3);
      smile.name = 'Smile';
      geometry.morphAttributes.position = [covers, suit, smile];
      geometry.setAttribute('uv1', new Float32BufferAttribute([1, 0, 0.5, 0, 0, 0, 0, 0], 2));
    }
    const mesh = new SkinnedMesh(geometry, new MeshStandardMaterial({ name: material }));
    mesh.name = name;
    scene.add(mesh);
    mesh.bind(skeleton);
  };
  add('LOD0', 'Human.body', true);
  add('LOD1', 'Human.body', true);
  add('Humanhigh-poly', 'Human.high-poly');
  add('Lashes', 'People.Lashes');
  for (const far of ['', 'Far']) {
    if (shirt) add('Shirt' + far, 'People.Shirt');
    add('Shorts' + far, 'People.Shorts');
    add('Hair' + far, 'People.swept');
    const hair = scene.children.at(-1) as SkinnedMesh;
    hair.geometry.setAttribute('color', new Float32BufferAttribute([0, 1, 2, 3].flatMap(() => [0.5, 0, 0.5, 0.5]), 4));
  }
  return scene;
}
const part = (surfer: SkinnedSurfer, name: string) => surfer.group.getObjectByName(name) as SkinnedMesh;
const depth = (mesh: SkinnedMesh) => mesh.geometry.getAttribute('position').getZ(0);

describe('a rebuilt surfer', () => {
  it('wears real clothes over whole skin, and a painted suit without them', () => {
    const man = SkinnedSurfer.fromScene(rebuilt(false));
    man.setOutfit('boardShorts', { accent: new Color('#ff0000') });
    expect(part(man, 'Shorts').visible).toBe(true);
    expect(part(man, 'LOD0').geometry.index!.count).toBe(6);
    expect(depth(part(man, 'LOD0'))).toBeCloseTo(0.09);
    man.setOutfit('fullsuit');
    expect(part(man, 'Shorts').visible).toBe(false);
    expect(part(man, 'Hair').visible).toBe(true);
    expect(depth(part(man, 'LOD0'))).toBeCloseTo(0.1);
    expect(part(man, 'LOD1').geometry.index!.count).toBe(6);
  });

  it('has the cloth of the suits on her top and thin on the tight shorts under it, near and far, only with `?suitSurface=wet`; board shorts have none', () => {
    const [woman, man] = [true, false].map((shirt) => SkinnedSurfer.fromScene(rebuilt(shirt)));
    const keys = () => [part(woman, 'Shirt'), part(woman, 'Shorts'), part(woman, 'ShortsFar'), part(man, 'Shorts')].map((mesh) => (mesh.material as MeshPhysicalMaterial).customProgramCacheKey());
    const off = Array(4).fill('surfer-cloth');
    expect(keys()).toEqual(off);
    setSuitSurface(true);
    expect(keys()).toEqual([...Array(3).fill('surfer-cloth-suitSurface'), 'surfer-cloth']);
    setSuitSurface(false);
    expect(keys()).toEqual(off);
  });

  it('wears the zip jacket as cloth over her shorts, near and far, and fetches its pictures only then', async () => {
    const own = { map: new Texture({ width: 4, height: 4 }), normalMap: new Texture({ width: 4, height: 4 }) };
    const zipped = { map: new Texture({ width: 8, height: 8 }), normalMap: new Texture({ width: 8, height: 8 }) };
    const scene = rebuilt(true);
    scene.traverse((object) => { const { material } = object as SkinnedMesh; if ((material as MeshStandardMaterial | undefined)?.name === 'People.Shirt') Object.assign(material, own); });
    let fetched = 0;
    const woman = SkinnedSurfer.fromScene(scene, async () => { fetched += 1; return zipped; });
    const cloth = (name: string) => part(woman, name).material as MeshPhysicalMaterial;
    const worn = () => ['Shirt', 'ShirtFar'].map((name) => (['map', 'normalMap'] as const).map((key) => cloth(name)[key]!.source));
    const is = (pictures: typeof own) => [0, 1].map(() => [pictures.map.source, pictures.normalMap.source]);
    for (const outfit of ['rashGuard', 'fullsuit', 'springsuit'] as const) {
      woman.setOutfit(outfit);
      await woman.clothesReady;
      expect([fetched, worn()]).toEqual([0, is(own)]);
    }
    woman.setOutfit('rashGuard');
    const guard = part(woman, 'LOD0').geometry, material = cloth('Shirt'), texture = material.map;
    woman.setOutfit('zipJacket', { accent: new Color('#ff0000') });
    await woman.clothesReady;
    expect([fetched, worn()]).toEqual([1, is(zipped)]);
    // The same cloth, skin and shorts as with the rash guard.
    expect([part(woman, 'Shirt').visible, part(woman, 'Shorts').visible]).toEqual([true, true]);
    expect([part(woman, 'LOD0').geometry, cloth('Shirt'), cloth('Shirt').map]).toEqual([guard, material, texture]);
    expect((material.userData.cloth as { value: Color }).value.getHexString()).toBe('ff0000');
    woman.setOutfit('rashGuard');
    expect(worn()).toEqual(is(own));
    // Changed her mind before the pictures came.
    woman.setOutfit('zipJacket');
    woman.setOutfit('rashGuard');
    await Promise.resolve();
    expect(worn()).toEqual(is(own));
  });

  it('cuts a painted suit\'s hems where the stretched suit lies, not where the skin was', () => {
    const man = SkinnedSurfer.fromScene(rebuilt(false));
    man.setOutfit('vestShorts');
    const { position, outfitCoverage } = part(man, 'LOD0').geometry.attributes;
    const up = position.getY(0) - position.getY(1);
    expect(up).toBeGreaterThan(0.001);
    expect(outfitCoverage.getX(0) - outfitCoverage.getX(1)).toBeCloseTo(up, 5);
  });

  it('has dark skin deep under the shorts only while they are worn', () => {
    const man = SkinnedSurfer.fromScene(rebuilt(false));
    const dark = () => { const cut = part(man, 'LOD0').geometry.getAttribute('outfitCoverage'); return [0, 1, 2].map((i) => Math.max(0, cut.getW(i) - 1)); };
    man.setOutfit('boardShorts');
    expect(dark()).toEqual([1, 0.5, 0]);
    man.setOutfit('springsuit');
    expect(dark()).toEqual([0, 0, 0]);
  });

  it('smiles over any outfit when it is asked to, and is neutral again without a trace', () => {
    const man = SkinnedSurfer.fromScene(rebuilt(false));
    const body = part(man, 'LOD0');
    const corner = () => body.geometry.getAttribute('position').getY(1);
    man.setOutfit('boardShorts');
    const neutral = body.geometry;
    man.setSmile(true);
    expect(corner()).toBeCloseTo(1.005);
    expect(depth(body)).toBeCloseTo(0.09);
    man.setOutfit('fullsuit');
    expect(corner()).toBeCloseTo(1.005);
    expect(depth(body)).toBeCloseTo(0.1);
    man.setOutfit('boardShorts');
    man.setSmile(false);
    expect(body.geometry).toBe(neutral);
    expect(corner()).toBeCloseTo(1);
    expect(body.morphTargetInfluences).toBeUndefined();
  });

  it('reads the hair\'s direction from its vertex colour as the tangent of its material', () => {
    const man = SkinnedSurfer.fromScene(rebuilt(false));
    for (const name of ['Hair', 'HairFar']) {
      const hair = part(man, name);
      const along = hair.geometry.getAttribute('tangent');
      expect([along.getX(0), along.getY(0), along.getZ(0), along.getW(0)]).toEqual([0, -1, 0, 1]);
      expect((hair.material as MeshPhysicalMaterial).anisotropy).toBeGreaterThan(0);
    }
  });

  it('leaves the skin under the clothes out of the far form', () => {
    const woman = SkinnedSurfer.fromScene(rebuilt(true));
    woman.setOutfit('rashGuard');
    expect(part(woman, 'LOD1').geometry.index!.count).toBe(3);
    drawnRecipe(STANCE_RECIPES.trim, 'regular', new Vector3(), (state) => woman.update(state, new Vector3(0, 0, 100)));
    for (const name of ['Shirt', 'Shorts', 'Hair']) {
      expect(part(woman, name).visible).toBe(false);
      expect(part(woman, name + 'Far').visible).toBe(true);
    }
    expect(part(woman, 'LOD1').visible).toBe(true);
    expect(part(woman, 'Lashes').visible).toBe(false);
    expect(part(woman, 'LOD0').visible).toBe(false);
  });

  it('is drawn whole in the far form for one drawing, clothes and hair too, and is back afterwards', () => {
    const names = ['LOD0', 'LOD1', 'Lashes', 'Shirt', 'Shorts', 'Hair', 'ShirtFar', 'ShortsFar', 'HairFar'];
    const woman = SkinnedSurfer.fromScene(rebuilt(true)), shown = () => names.filter((name) => part(woman, name).visible);
    drawnRecipe(STANCE_RECIPES.trim, 'regular', new Vector3(), (state) => woman.update(state, new Vector3(0, 0, 2)));
    for (const [outfit, near, far] of [
      ['rashGuard', ['LOD0', 'Lashes', 'Shirt', 'Shorts', 'Hair'], ['LOD1', 'ShirtFar', 'ShortsFar', 'HairFar']],
      // The wetsuit is painted on the body.
      ['fullsuit', ['LOD0', 'Lashes', 'Hair'], ['LOD1', 'HairFar']],
    ] as const) {
      woman.setOutfit(outfit);
      expect(shown()).toEqual(near);
      let during: string[] = [];
      woman.drawFar(() => { during = shown(); });
      expect(during).toEqual(far);
      expect(() => woman.drawFar(() => { throw new Error('lost'); })).toThrow('lost');
      expect(shown()).toEqual(near);
    }
  });

  it.each(['surfer1', 'surfer2'])('%s\'s jacket is two pictures and no mesh, in a file of its own', (id) => {
    const read = (path: string) => { const bytes = readFileSync(path); return JSON.parse(bytes.toString('utf8', 20, 20 + bytes.readUInt32LE(12))) as { meshes?: unknown[]; images: unknown[]; materials: { name: string }[] }; };
    const url = surferFile(id, true), jacket = read(`public/${jacketFile(url)}`);
    expect([jacket.meshes, jacket.images.length, jacket.materials.map(({ name }) => name)]).toEqual([undefined, 2, ['People.Shirt']]);
    expect(read(`public/${url}`).materials.filter(({ name }) => name === 'People.Shirt')).toHaveLength(1);
  });

  it.each(['surfer1', 'surfer2', 'surfer3', 'surfer4', 'surfer5'])('%s keeps today\'s skeleton: the same bones in the same places', (id) => {
    const read = (path: string) => { const bytes = readFileSync(path); return readGlbSkeleton(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer).bones; };
    const today = read(`public/assets/surfers/${id}.glb`), now = read(`public/assets/surfers/new/${id}.glb`);
    expect([...now.keys()].sort()).toEqual([...today.keys()].sort());
    for (const [name, bone] of today) {
      const a = bone.matrixWorld.elements, b = now.get(name)!.matrixWorld.elements;
      a.forEach((value, i) => expect(b[i], name).toBeCloseTo(value, 4));
    }
  });
});

describe('the clothes\' weave', () => {
  it('is laid at true scale, whatever share of the picture a piece takes', () => {
    const square = new BufferGeometry();
    square.setAttribute('position', new Float32BufferAttribute([0, 0, 0, 0.3, 0, 0, 0.3, 0.3, 0, 0, 0.3, 0], 3));
    square.setAttribute('uv', new Float32BufferAttribute([0, 0, 0.25, 0, 0.25, 0.25, 0, 0.25], 2));
    square.setIndex([0, 1, 2, 0, 2, 3]);
    expect(clothScale(square)).toBeCloseTo(1.2);
  });
});
