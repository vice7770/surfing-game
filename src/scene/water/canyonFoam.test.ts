import {
  PerspectiveCamera, RepeatWrapping, ShaderLib, type MeshStandardMaterial, type Vector2,
  type WebGLProgramParametersWithUniforms, type WebGLRenderer,
} from 'three';
import { describe, expect, it } from 'vitest';
import { RollerFrontMesh, rollerToeMode } from '../RollerFrontMesh';
import { SprayPoints } from '../SprayPoints';
import { WaterSurface, type SurfaceSource } from '../WaterSurface';
import { SPOT_OPTICS } from '../waterOptics';
import { canyonChurnTexture, hasCanyonChurn } from './canyonFoam';
import { churnTexture } from './churnTexture';

const source: SurfaceSource = {
  grid: { xMin: -6, zMin: -10, spacing: 1, nx: 13, nz: 15 },
  cubic: true, time: 0, bedRevision: 0,
  write() {}, writeBed() {}, writeFlow() {},
};

function program(material: MeshStandardMaterial) {
  const shader = { ...ShaderLib.standard, uniforms: {} };
  material.onBeforeCompile(shader as unknown as WebGLProgramParametersWithUniforms, undefined as never);
  return shader.fragmentShader;
}

describe('Canyon breaking foam', () => {
  it('preserves both churn channels and packs distinct filtered folds and rims', () => {
    const tile = canyonChurnTexture();
    expect(hasCanyonChurn(churnTexture())).toBe(false);
    expect(tile).toBe(canyonChurnTexture());
    expect(tile.wrapS).toBe(RepeatWrapping);
    expect(tile.wrapT).toBe(RepeatWrapping);
    expect(tile.generateMipmaps).toBe(true);
    const base = churnTexture().image.data!;
    const rgba = tile.image.data!;
    expect(rgba.length).toBe(base.length * 2);
    let unchanged = true, folds = 0, rims = 0, separate = 0;
    for (let i = 0; i < rgba.length; i += 4) {
      unchanged &&= rgba[i] === base[i / 2] && rgba[i + 1] === base[i / 2 + 1];
      folds += Math.abs(rgba[i + 2] - 128);
      rims += Math.abs(rgba[i + 3] - 128);
      separate += Math.abs(rgba[i + 2] - rgba[i + 3]);
    }
    expect(unchanged).toBe(true);
    for (const spread of [folds, rims, separate]) expect(spread / (rgba.length / 4)).toBeGreaterThan(25);
  });

  it.each([false, true])('uses the moving foam only with Rich, detailed Canyon water and flow (roller %s)', roller => {
    const water = new WaterSurface(roller ? { ...source, rollerColumns: 12, writeRoller: () => 0 } : source);
    const material = water.mesh.material;
    const classic = program(material);
    water.setOptics(SPOT_OPTICS.canyon);
    const map = water.materialUniforms.waterChurnMap;
    expect(map.value).toBe(churnTexture());
    water.setLook('rich');
    const key = material.customProgramCacheKey();
    expect(map.value).toBe(canyonChurnTexture());
    const fragment = program(material);
    expect(fragment.match(/vec3 canyonFroth\(/g)).toHaveLength(1);
    expect(fragment.includes('waterBandAlbedo *= foldLight')).toBe(roller);
    expect(fragment.includes('float threads = waterLace')).toBe(roller);
    expect(fragment.includes('waterRollerCover = min( waterRollerCover, waterCover )')).toBe(roller);
    expect(fragment).toContain('canyonFroth( vWaterWorld.xz, vWaterFlow,');
    expect(fragment).toContain('textureGrad( waterChurnMap');
    water.setFoamDetail(false);
    expect(map.value).toBe(churnTexture());
    expect(material.customProgramCacheKey()).not.toBe(key);
    expect(program(material)).not.toContain('canyonFroth');
    water.setFoamDetail(true);
    expect(material.customProgramCacheKey()).toBe(key);
    water.setLook('classic');
    expect(program(material)).toBe(classic);
    water.setLook('rich');
    expect(program(material)).toBe(fragment);
    water.setSource({ ...source, writeFlow: undefined });
    expect(map.value).toBe(churnTexture());
    water.setSource(source);
    expect(map.value).toBe(canyonChurnTexture());
    // The pool's practice waves have it too; a water that does not ask for it has none.
    water.setOptics(SPOT_OPTICS.pool);
    expect(map.value).toBe(canyonChurnTexture());
    water.setOptics({ ...SPOT_OPTICS.pool, canyonFoam: false });
    expect(map.value).toBe(churnTexture());
    expect(program(material)).not.toContain('canyonFroth');
    water.dispose();
  });

  it.each(['walk', 'surf'] as const)('uses the broken cover in the %s shoreline blend', mode => {
    const water = new WaterSurface(source);
    water.setLook('rich');
    water.setBeachShoreline(mode);
    water.setOptics(SPOT_OPTICS.canyon);
    const shader = program(water.mesh.material);
    const detail = shader.indexOf('vec3 froth = canyonFroth(');
    const wash = shader.indexOf('float beachOpen = 1.0 - clamp( waterCover');
    expect(detail).toBeGreaterThan(0);
    expect(wash).toBeGreaterThan(detail);
    water.dispose();
  });

  it('uses the water detail on spray without changing the drops used by the game', () => {
    const water = new WaterSurface(source);
    const spray = new SprayPoints(2);
    spray.useWater(water.causticSource);
    const { mesh } = spray;
    const { material } = mesh;
    const renderer = { getDrawingBufferSize: (target: Vector2) => target.set(1280, 720) } as WebGLRenderer;
    const prepare = () => mesh.onBeforeRender(renderer, undefined as never, new PerspectiveCamera(),
      mesh.geometry, material, undefined as never);
    spray.setLook('rich');
    water.setLook('rich');
    const original = material.fragmentShader;
    const particles = Float32Array.of(1, 2, 3, 0.1, 0.7, 0, 4, 5, 6, 0.2, 0.3, 1);
    spray.update({ particles, count: 2 });
    const airborne = () => {
      const drops: unknown[][] = [];
      spray.forEachAirborne((...drop) => drops.push(drop));
      return drops;
    };
    const before = airborne();
    expect(before).toHaveLength(2);
    water.setOptics(SPOT_OPTICS.canyon);
    prepare();
    expect(material.uniforms.waterChurnMap.value).toBe(canyonChurnTexture());
    expect(material.vertexShader).toContain('vDropPatch');
    expect(material.fragmentShader).toContain('vDropPatch');
    expect(airborne()).toEqual(before);
    const compiled = material.version;
    prepare();
    expect(material.version).toBe(compiled);
    spray.setPoolImpact(true);
    expect(material.fragmentShader).not.toContain('vDropPatch');
    expect(material.fragmentShader).toContain('float coverage = edge');
    spray.setPoolImpact(false);
    water.setFoamDetail(false);
    prepare();
    expect(material.fragmentShader).toBe(original);
    water.setFoamDetail(true);
    prepare();
    expect(material.fragmentShader).toContain('vDropPatch');
    water.setOptics({ ...SPOT_OPTICS.pool, canyonFoam: false });
    prepare();
    expect(material.fragmentShader).toBe(original);
    mesh.geometry.dispose();
    material.dispose();
    water.dispose();
  });

  it('keeps the raised front in step when the reused scene changes spots', () => {
    const water = new WaterSurface(source);
    const front = new RollerFrontMesh(water.materialUniforms);
    const renderer = { getRenderTarget: () => ({ height: 720 }) } as WebGLRenderer;
    const prepare = () => front.mesh.onBeforeRender(renderer, undefined as never, new PerspectiveCamera(),
      front.mesh.geometry, front.mesh.material, undefined as never);
    water.setLook('rich');
    prepare();
    const original = front.mesh.material.customProgramCacheKey();
    water.setOptics(SPOT_OPTICS.canyon);
    prepare();
    expect(front.mesh.material.customProgramCacheKey()).not.toBe(original);
    expect(program(front.mesh.material)).toContain('canyonFroth( vRfSection.xy');
    const previous = rollerToeMode.old;
    try {
      rollerToeMode.old = true;
      prepare();
      expect(program(front.mesh.material)).not.toContain('vRfToe');
      expect(front.mesh.getObjectByName('Canyon whitewater')?.visible).toBe(false);
    } finally {
      rollerToeMode.old = previous;
    }
    water.setOptics({ ...SPOT_OPTICS.pool, canyonFoam: false });
    prepare();
    expect(front.mesh.material.customProgramCacheKey()).toBe(original);
    expect(program(front.mesh.material)).not.toContain('canyonFroth');
    front.dispose();
    water.dispose();
  });
});
