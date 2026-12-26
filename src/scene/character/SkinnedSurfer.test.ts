import { BufferGeometry, Float32BufferAttribute, MeshPhysicalMaterial, MeshStandardMaterial, Quaternion, SkinnedMesh, Texture, Vector3 } from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { BONES } from '../rig/humanoidBones';
import { posturePoints } from '../rig/posturePoints';
import { POINT, createRiderVisualState } from '../rig/riderVisualState';
import { SkinnedSurfer, capTextures } from './SkinnedSurfer';
import { fakeGltfScene } from './testSurferScene';

describe('skinned surfer', () => {
  it('never culls its skinned meshes, whose bind-pose bounds stay at the origin', () => {
    const surfer = SkinnedSurfer.fromScene(fakeGltfScene());
    let meshes = 0;
    surfer.group.traverse((o) => {
      if ((o as SkinnedMesh).isSkinnedMesh) {
        meshes += 1;
        expect(o.frustumCulled).toBe(false);
        expect(o.castShadow).toBe(true);
      }
    });
    expect(meshes).toBe(3);
  });

  it.each([
    ['Human.twists', 'Human.twistsFine'],
    ['Human.saltpony', 'Human.saltponyFine'],
    ['Human.coils', 'Human.coilsFine'],
    ['Human.sidesweep', 'Human.sidesweepFine'],
    ['Human.curls', 'Human.locks'],
  ])('keeps the %s silhouette and drops only individual strands at a distance', (bulkName, detailName) => {
    const scene = fakeGltfScene();
    const bulk = scene.getObjectByName('Human.ponytail01') as SkinnedMesh;
    const fine = bulk.clone();
    for (const [layer, name] of [[bulk, bulkName], [fine, detailName]] as const) {
      layer.material = new MeshStandardMaterial({ name });
      layer.name = name.replace('.', '');
    }
    scene.add(fine);
    const surfer = SkinnedSurfer.fromScene(scene);
    const state = posturePoints('standing', 'regular', new Vector3(), new Quaternion(), createRiderVisualState());
    surfer.update(state, new Vector3(30, 0, 0));
    expect(fine.visible).toBe(false);
    expect(bulk.visible).toBe(true);
    surfer.update(state, new Vector3(2, 0, 0));
    expect(fine.visible).toBe(true);
  });

  it('restores the garment and expression after a distance or wardrobe change', () => {
    const scene = fakeGltfScene();
    const body = scene.getObjectByName('LOD0') as SkinnedMesh;
    function part(name: string) {
      const mesh = body.clone();
      mesh.geometry = body.geometry.clone();
      mesh.name = name.replace('.', '');
      mesh.material = new MeshStandardMaterial({ name });
      scene.add(mesh);
      return mesh;
    }
    const kit = part('Human.surfwear');
    const enamel = part('Human.enamel');
    const lashes = part('Human.eyelashes01');
    const uv = new Float32BufferAttribute([0.1, 1, -0.02, 0.3, -0.1, 1], 2);
    kit.geometry.setAttribute('uv1', uv);
    kit.geometry.setIndex([1, 2, 1, 0, 0, 0]);
    for (const mesh of [body, lashes]) {
      mesh.morphTargetDictionary = { Smile: 0, SunSmile: 1 };
      mesh.morphTargetInfluences = [1, 1]; // A GLB may arrive with the portrait pose active.
    }
    const surfer = SkinnedSurfer.fromScene(scene);
    const state = posturePoints('standing', 'regular', new Vector3(), new Quaternion(), createRiderVisualState());
    const visible = () => [kit.visible, enamel.visible, body.morphTargetInfluences![0], lashes.morphTargetInfluences![0]];
    expect(visible()).toEqual([false, false, 0, 0]);
    surfer.setOutfit('rashGuard');
    expect(kit.geometry.getAttribute('outfitCoverage')).toBe(uv);
    surfer.setOutfit('zipJacket');
    expect(kit.visible).toBe(true);
    expect(kit.geometry.drawRange.count).toBe(3);
    expect(kit.geometry.index!.getX(0)).toBe(0);
    surfer.setOutfit('rashGuard');
    expect(kit.geometry.drawRange.count).toBe(Infinity);
    surfer.setSmile(true);
    expect(visible()).toEqual([true, true, 1, 1]);
    const squint = () => [body, lashes].map(mesh => mesh.morphTargetInfluences![1]);
    expect(squint()).toEqual([0, 0]);
    surfer.setSmile(true, true);
    expect(visible()).toEqual([true, true, 0, 0]);
    expect(squint()).toEqual([1, 1]);
    surfer.update(state, new Vector3(30, 0, 0));
    expect(squint()).toEqual([0, 0]);
    surfer.setOutfit('rashGuard');
    surfer.setSmile(true);
    expect(visible()).toEqual([false, false, 0, 0]);
    surfer.update(state, new Vector3(2, 0, 0));
    expect(visible()).toEqual([true, true, 1, 1]);
    surfer.setSmile(false);
    expect(visible()).toEqual([true, false, 0, 0]);
    surfer.setOutfit('fullsuit');
    expect(visible()).toEqual([false, false, 0, 0]);
  });

  it('dresses the body LODs and wets the hair', () => {
    const surfer = SkinnedSurfer.fromScene(fakeGltfScene());
    const body = surfer.group.getObjectByName('LOD0') as SkinnedMesh<BufferGeometry, MeshPhysicalMaterial>;
    expect(body.geometry.getAttribute('outfitCoverage').count).toBe(3);
    expect(body.material.userData.outfit).toBeDefined();
    const hair = surfer.group.getObjectByName('Human.ponytail01') as SkinnedMesh<BufferGeometry, MeshPhysicalMaterial>;
    expect(hair.material.alphaTest).toBeGreaterThan(0);
    // The full suit covers the chest vertex; a spring suit leaves the forearm vertex bare.
    expect(body.geometry.getAttribute('outfitCoverage').getX(0)).toBeGreaterThan(0);
    surfer.setOutfit('springsuit');
    expect(body.geometry.getAttribute('outfitCoverage').getX(1)).toBeLessThan(0);
  });

  it('keeps the same outfit coverage after walking, turning and recolouring a suit', () => {
    const surfer = SkinnedSurfer.fromScene(fakeGltfScene());
    const coverage = () => ['LOD0', 'LOD1'].map(name =>
      Array.from((surfer.group.getObjectByName(name) as SkinnedMesh).geometry.getAttribute('outfitCoverage').array));
    const atRest = coverage();
    surfer.group.position.set(75, 1.53, 25.5);
    surfer.group.rotation.y = Math.PI * 0.81;
    surfer.group.updateMatrixWorld(true);
    surfer.setOutfit('fullsuit');
    expect(coverage()).toEqual(atRest);
  });

  it('poses the skeleton at the rider far from the origin and switches LOD with distance', () => {
    const surfer = SkinnedSurfer.fromScene(fakeGltfScene());
    const state = posturePoints('standing', 'regular', new Vector3(250, 0.2, -600), new Quaternion(), createRiderVisualState());
    surfer.update(state, new Vector3(252, 1.5, -597));
    const hips = surfer.group.getObjectByName(BONES.hips)!.getWorldPosition(new Vector3());
    expect(hips.distanceTo(state.points[POINT.pelvis])).toBeLessThan(0.3);
    expect(surfer.group.getObjectByName('LOD0')!.visible).toBe(true);
    expect(surfer.group.getObjectByName('LOD1')!.visible).toBe(false);
    surfer.update(state, new Vector3(270, 3, -580));
    expect(surfer.group.getObjectByName('LOD0')!.visible).toBe(false);
    expect(surfer.group.getObjectByName('LOD1')!.visible).toBe(true);
    // The graphics preset sets the distance: Ultra keeps the full body out to 20 m, Low never draws it.
    surfer.lodDistance = 30;
    surfer.update(state, new Vector3(270, 3, -580));
    expect(surfer.group.getObjectByName('LOD0')!.visible).toBe(true);
    surfer.lodDistance = 0;
    surfer.update(state, new Vector3(252, 1.5, -597));
    expect(surfer.group.getObjectByName('LOD1')!.visible).toBe(true);
  });

  it('draws the far form at any distance for one drawing, and the picture\'s own is back, also when the drawing throws', () => {
    const scene = fakeGltfScene(), body = scene.getObjectByName('LOD0') as SkinnedMesh;
    for (const name of ['Human.surfwear', 'Human.enamel', 'Human.saltponyFine']) {
      const mesh = body.clone();
      mesh.geometry = body.geometry.clone();
      if (name === 'Human.surfwear') mesh.geometry.setAttribute('uv1', new Float32BufferAttribute(new Float32Array(12), 4));
      mesh.name = name;
      mesh.material = new MeshStandardMaterial({ name });
      scene.add(mesh);
    }
    const surfer = SkinnedSurfer.fromScene(scene), state = posturePoints('standing', 'regular', new Vector3(), new Quaternion(), createRiderVisualState());
    const shown = () => ['LOD0', 'LOD1', 'Human.ponytail01', 'Human.surfwear', 'Human.enamel', 'Human.saltponyFine'].filter((name) => surfer.group.getObjectByName(name)!.visible);
    const far = ['LOD1', 'Human.ponytail01'];
    surfer.setSmile(true);
    for (const outfit of ['fullsuit', 'vestShorts', 'zipJacket', 'rashGuard'] as const) {
      surfer.setOutfit(outfit);
      surfer.update(state, new Vector3(2, 0, 0));
      const near = shown();
      expect(near).toEqual(['LOD0', 'Human.ponytail01', ...(outfit === 'zipJacket' || outfit === 'rashGuard' ? ['Human.surfwear'] : []), 'Human.enamel', 'Human.saltponyFine']);
      let during: string[] = [];
      surfer.drawFar(() => { during = shown(); });
      expect(during).toEqual(far);
      expect(shown()).toEqual(near);
      expect(() => surfer.drawFar(() => { throw new Error('lost'); })).toThrow('lost');
      expect(shown()).toEqual(near);
      // The low-poly body wears the outfit's colours.
      const colours = ['LOD0', 'LOD1'].map((name) => ((surfer.group.getObjectByName(name) as SkinnedMesh).material as MeshPhysicalMaterial).userData.outfit as Record<'uSuit' | 'uBottoms', { value: { getHexString(): string } }>);
      expect(colours[1].uSuit.value.getHexString()).toBe(colours[0].uSuit.value.getHexString());
      expect(colours[1].uBottoms.value.getHexString()).toBe(colours[0].uBottoms.value.getHexString());
      // And what the picture shows of a far surfer.
      surfer.update(state, new Vector3(30, 0, 0));
      expect(shown()).toEqual(far);
      surfer.drawFar(() => { during = shown(); });
      expect(during).toEqual(far);
      expect(shown()).toEqual(far);
    }
  });

  it('draws a model without the low-poly body as it is', () => {
    const scene = fakeGltfScene();
    scene.remove(scene.getObjectByName('LOD1')!);
    const surfer = SkinnedSurfer.fromScene(scene);
    let during = false;
    surfer.drawFar(() => { during = surfer.group.getObjectByName('LOD0')!.visible; });
    expect(during).toBe(true);
  });

  it('downsizes textures above the cap, keeping their proportions', () => {
    const scene = fakeGltfScene();
    const skin = new Texture({ width: 2048, height: 1024 });
    const small = new Texture({ width: 256, height: 256 });
    (scene.getObjectByName('LOD0') as SkinnedMesh).material = new MeshStandardMaterial({ map: skin, roughnessMap: small });
    const resized: [number, number][] = [];
    capTextures(scene, 512, (_image, width, height) => {
      resized.push([width, height]);
      return { width, height };
    });
    expect(resized).toEqual([[512, 256]]);
    expect(skin.image).toEqual({ width: 512, height: 256 });
    expect(small.image).toEqual({ width: 256, height: 256 });
  });

  describe('loading', () => {
    afterEach(() => {
      vi.restoreAllMocks();
      SkinnedSurfer.clearCache();
    });

    it('parses each body once and gives every surfer its own skeleton and materials (spec N1: a room of surfers)', async () => {
      const loadAsync = vi.spyOn(GLTFLoader.prototype, 'loadAsync').mockImplementation(async () => ({ scene: fakeGltfScene() }) as never);
      const [a, b] = await Promise.all([SkinnedSurfer.load('assets/surfers/surfer1.glb'), SkinnedSurfer.load('assets/surfers/surfer1.glb')]);
      expect(loadAsync).toHaveBeenCalledTimes(1);
      const meshes = (surfer: SkinnedSurfer) => {
        const found: SkinnedMesh[] = [];
        surfer.group.traverse((object) => {
          if ((object as SkinnedMesh).isSkinnedMesh) found.push(object as SkinnedMesh);
        });
        return found;
      };
      const [bodyA, bodyB] = [meshes(a)[0], meshes(b)[0]];
      expect(bodyA.skeleton.bones[0]).not.toBe(bodyB.skeleton.bones[0]);
      expect(bodyA.material).not.toBe(bodyB.material);
      expect(bodyA.geometry).toBe(bodyB.geometry);
      const originalCut = bodyB.geometry.getAttribute('outfitCoverage');
      a.setOutfit('zipJacket');
      expect(bodyB.geometry.getAttribute('outfitCoverage')).toBe(originalCut);
      expect(bodyA.geometry.getAttribute('outfitCoverage')).not.toBe(originalCut);
      expect(bodyA.geometry.getAttribute('position')).toBe(bodyB.geometry.getAttribute('position'));
      b.setOutfit('zipJacket');
      expect(bodyA.geometry).toBe(bodyB.geometry);
      await SkinnedSurfer.load('assets/surfers/surfer1.glb', 512);
      expect(loadAsync).toHaveBeenCalledTimes(2);
    });

    it('tries again after a failed load', async () => {
      const loadAsync = vi.spyOn(GLTFLoader.prototype, 'loadAsync').mockRejectedValueOnce(new Error('offline'))
        .mockImplementation(async () => ({ scene: fakeGltfScene() }) as never);
      await expect(SkinnedSurfer.load('assets/surfers/surfer2.glb')).rejects.toThrow('offline');
      await SkinnedSurfer.load('assets/surfers/surfer2.glb');
      expect(loadAsync).toHaveBeenCalledTimes(2);
    });
  });
});
