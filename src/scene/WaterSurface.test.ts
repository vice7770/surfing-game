import {
  DataTexture, PerspectiveCamera, Scene, ShaderLib, type BufferGeometry, type Mesh, type MeshPhysicalMaterial, type Vector4, type WebGLRenderer,
  Frustum, Matrix4, Vector3,
} from 'three';
import { describe, expect, it, vi } from 'vitest';
import { WaterSurface, sampleSurfaceBed } from './WaterSurface';
import { FlatSurfaceSource } from './FlatSurfaceSource';
import { PhysicalSurfaceSource } from './PhysicalSurfaceSource';
import { SurfZoneSimulation } from '../wave/SurfZoneSimulation';
import { ROLLER_FIELD, ROLLER_SLOTS, ROLLER_STRIDE } from '../wave/SpillingRoller';
import type { SurfaceSource } from './WaterSurface';
import { PATCH_SIZE } from './water/richPatch';
import { corners } from './SteepStripMesh';
import { ReadyPrograms } from './readyPrograms';
import { SPOT_OPTICS } from './waterOptics';
import { STRIP_ROWS } from './water/steepGlsl';
import { STEEP_HEAD, STEEP_LANES, STEEP_LANE_STRIDE, STEEP_SLOT_FLOATS, writeLane } from '../wave/steepMap';

describe('WaterSurface GPU displacement data', () => {
  it('keeps a 1 m barrel seam grid independent of coarse water textures and follows its world window', () => {
    const source = {
      grid: { xMin: -20, zMin: -60, spacing: 2, nx: 21, nz: 31 }, revision: {}, time: 0, bedRevision: 0,
      write: (into: Float32Array) => into.fill(0), writeBed: (into: Float32Array) => into.fill(-2),
    };
    const water = new WaterSurface(source);
    const uniforms = water.materialUniforms;
    const geometry = water.mesh.geometry;
    const surfaceData = water.surfaceData;
    const textures = ['waterSurface', 'waterBed', 'waterFlow', 'waterAeration']
      .map((name) => uniforms[name].value as DataTexture);
    const versions = textures.map((texture) => texture.version);
    const maskTexture = uniforms.waterBarrelMask.value as DataTexture;
    expect(water.barrelMaskGrid).toEqual({ xMin: -20, zMin: -60, spacing: 1, nx: 41, nz: 61 });
    expect(maskTexture.image.width).toBe(41);
    expect(maskTexture.image.height).toBe(61);
    const mask = new Uint8Array(41 * 61).fill(128);
    water.setBarrelMask(mask);
    expect(Array.from(maskTexture.image.data as Uint8Array)).toEqual(Array.from(mask));
    expect(water.barrelMaskActive).toBe(true);

    source.grid.xMin += 4;
    source.grid.zMin += 3;
    expect(water.barrelMaskGrid).toEqual({ xMin: -16, zMin: -57, spacing: 1, nx: 41, nz: 61 });
    expect(uniforms.waterBarrelMask.value).toBe(maskTexture);
    expect(water.barrelMaskActive).toBe(false);
    expect(uniforms.waterBarrelGrid.value).toMatchObject({ x: -16, y: -57, z: 1 });
    expect(water.mesh.geometry).toBe(geometry);
    expect(water.surfaceData).toBe(surfaceData);
    expect(textures.map((texture) => texture.version)).toEqual(versions);
    for (const [i, name] of ['waterSurface', 'waterBed', 'waterFlow', 'waterAeration'].entries()) {
      expect(uniforms[name].value).toBe(textures[i]);
    }
    water.dispose();
  });

  it('preserves the original mask grid at 1 m or finer and rounds up a coarse noninteger extent', () => {
    for (const spacing of [0.1, 0.5, 1, 1.5]) {
      const grid = { xMin: -2, zMin: 3, spacing, nx: 4, nz: 6 };
      const water = new WaterSurface({ grid, time: 0, bedRevision: 0, write: () => {}, writeBed: () => {} });
      expect(water.barrelMaskGrid).toEqual(spacing <= 1 ? grid
        : { xMin: -2, zMin: 3, spacing: 1, nx: 6, nz: 9 });
      water.dispose();
    }
  });

  it('keeps held snapshot textures and reloads same-time revisions, looks, windows and replacement sources', () => {
    let height = 1;
    const source = {
      grid: { xMin: 0, zMin: 0, spacing: 1, nx: 3, nz: 3 }, revision: {}, time: 0, bedRevision: 0, cubic: true,
      write: vi.fn((into: Float32Array) => into.fill(height)),
      writeBed: vi.fn((into: Float32Array) => into.fill(-2)),
      writeFlow: vi.fn((into: Float32Array) => into.fill(height)),
      writeAeration: vi.fn((into: Float32Array) => into.fill(0.1)),
      writeTubes: vi.fn(() => 0),
    };
    const water = new WaterSurface(source);
    water.setLook('rich');
    water.update();
    water.update(); // The original alternate-frame flow cadence catches up with the look change.
    const textures = ['waterSurface', 'waterFlow', 'waterAeration', 'waterTubeMap', 'waterTubeColumns']
      .map((name) => water.materialUniforms[name].value as DataTexture);
    const versions = textures.map((texture) => texture.version);
    const revision = water.surfaceRevision;
    source.write.mockClear();
    source.writeFlow.mockClear();
    source.writeAeration.mockClear();
    source.writeTubes.mockClear();
    for (let frame = 0; frame < 120; frame += 1) water.update();
    for (const write of [source.write, source.writeFlow, source.writeAeration, source.writeTubes]) expect(write).not.toHaveBeenCalled();
    expect(textures.map((texture) => texture.version)).toEqual(versions);
    expect(water.surfaceRevision).toBe(revision);

    // A restore or manual refresh may publish different data at exactly the same sea time.
    height = 2;
    source.revision = {};
    water.update();
    expect(source.write).toHaveBeenCalledTimes(1);
    expect(water.surfaceData[0]).toBe(2);
    water.setLook('classic');
    water.update();
    expect(source.write).toHaveBeenCalledTimes(2);
    source.grid.xMin = 3;
    source.bedRevision += 1;
    water.update();
    expect(source.write).toHaveBeenCalledTimes(3);
    expect(source.writeBed).toHaveBeenCalledTimes(2);
    expect(water.mesh.position.x).toBe(4);
    water.setSource({ ...source });
    water.update();
    expect(source.write).toHaveBeenCalledTimes(4);
    water.dispose();
  });

  it('wets the rider at the drawn tube floor, including the mirrored side of a Rich grid', () => {
    const water = new WaterSurface({
      grid: { xMin: 0, zMin: 0, spacing: 1, nx: 6, nz: 6 }, cubic: true, time: 0, bedRevision: 0,
      write: into => into.fill(1), writeBed: into => into.fill(-2),
      writeTubes: into => {
        // The off-grid row is dropped when packing the render texture.
        into.set([100.5, 1, 1, 0, 1, 2, 2, 1, 0, 100, 1, 0,
          1.5, 1, 1, 0, 1, 2, 2, 1, 0, 1, 1, 0]);
        return 2;
      },
    });
    water.setLook('rich');
    water.update();
    const floor = water.contactHeightAt(1.5, 2);
    expect(floor).toBeLessThan(0.5);
    expect(floor).toBeGreaterThan(-2);
    expect(water.contactHeightAt(-1.5, 2)).toBeCloseTo(floor);
    expect(water.contactHeightAt(4, 2)).toBeCloseTo(1);
    water.dispose();
  });

  it('preserves alternate-display-frame flow updates and reads unversioned mutable sources every time', () => {
    let current = 1;
    const source = {
      grid: { xMin: 0, zMin: 0, spacing: 1, nx: 3, nz: 3 }, revision: {}, time: 0, bedRevision: 0,
      write: vi.fn((into: Float32Array) => into.fill(0)), writeBed: (into: Float32Array) => into.fill(-2),
      writeFlow: vi.fn((into: Float32Array) => into.fill(current)),
    };
    const water = new WaterSurface(source);
    current = 2;
    source.revision = {};
    water.update();
    expect(water.flowData[0]).toBe(1);
    expect(source.writeFlow).toHaveBeenCalledTimes(1);
    water.update();
    expect(water.flowData[0]).toBe(2);
    expect(source.writeFlow).toHaveBeenCalledTimes(2);
    for (let frame = 0; frame < 120; frame += 1) water.update();
    expect(source.writeFlow).toHaveBeenCalledTimes(2);
    water.setSource({ ...source, revision: undefined });
    source.write.mockClear();
    for (let frame = 0; frame < 120; frame += 1) water.update();
    expect(source.write).toHaveBeenCalledTimes(120);
    water.dispose();
  });

  it('uploads the physical bed under every node, 5 cm above the tucked-in dry surface, and follows the window', () => {
    const surface = new WaterSurface(new FlatSurfaceSource());
    const simulation = new SurfZoneSimulation({
      spot: 'canyon', seed: 3, significantHeight: 1.4, peakPeriod: 9, directionDegrees: 0, spreading: 12, tide: 0,
      componentCount: 8, alongShore: 40, dx: 2, fineSpacing: 2, coarseSpacing: 4, spinUpPeriods: 1,
    });
    const source = new PhysicalSurfaceSource(simulation, 2);
    surface.setSource(source);
    surface.update();
    const check = () => {
      // The surf zone's own heights; the drawn ones differ only on the waterline's two rings (shoreline.ts).
      const raw = new Float32Array(surface.surfaceData.length);
      source.write(raw);
      const { nx, nz } = surface.grid;
      const nearWater = (k: number) => {
        const c = k % nx;
        const r = (k - c) / nx;
        for (let dr = -2; dr <= 2; dr += 1) {
          for (let dc = -2; dc <= 2; dc += 1) {
            const j = (r + dr) * nx + c + dc;
            if (r + dr >= 0 && r + dr < nz && c + dc >= 0 && c + dc < nx && raw[2 * j] > surface.bedData[j]) return true;
          }
        }
        return false;
      };
      let dry = 0;
      let wet = 0;
      let rings = 0;
      for (let k = 0; k < surface.bedData.length; k += 1) {
        const depth = raw[k * 2] - surface.bedData[k];
        const drawn = surface.surfaceData[k * 2] - surface.bedData[k];
        if (depth < 0) {
          expect(depth).toBeCloseTo(-0.05, 5);
          dry += 1;
          if (drawn !== depth) {
            expect(nearWater(k)).toBe(true);
            expect(drawn).toBeLessThanOrEqual(0.01 + 1e-6);
            rings += 1;
          }
        } else {
          expect(depth).toBeGreaterThan(0.009);
          expect(drawn).toBe(depth);
          wet += 1;
        }
      }
      expect(dry).toBeGreaterThan(0);
      expect(wet).toBeGreaterThan(0);
      expect(rings).toBeGreaterThan(0);
    };
    check();
    const x = surface.grid.xMin + 4;
    expect(sampleSurfaceBed(surface.bedData, surface.grid, x, -200)).toBeCloseTo(simulation.bedAt(x, -200), 1);
    simulation.solver.shiftAlongShore(3);
    surface.update();
    check();
  });

  it('keeps the sand the water wetted lately for the seabed, drying it slowly, and forgets it for a new sea', () => {
    // One row up a 1:10 beach (bed 0.1 a node), the surf zone's convention: dry nodes 5 cm under their bed.
    let level = 0.15;
    let time = 10;
    const source: SurfaceSource = {
      grid: { xMin: 0, zMin: 0, spacing: 1, nx: 6, nz: 1 }, get time() { return time; }, bedRevision: 0,
      write: (into) => { for (let k = 0; k < 6; k += 1) into[2 * k] = level - 0.1 * k > 0.01 ? level : 0.1 * k - 0.05; },
      writeBed: (into) => { for (let k = 0; k < 6; k += 1) into[k] = 0.1 * k; },
    };
    const water = new WaterSurface(source);
    const texture = water.materialUniforms.waterWetSand.value as DataTexture;
    const bytes = () => Array.from(texture.image.data as Uint8Array);
    // Node 0 is the sea's bed (15 cm under), node 1 a 5 cm swash: wet; nodes 3 on, dry sand.
    expect(bytes()[0]).toBe(0);
    expect(bytes()[1]).toBe(255);
    expect(bytes().slice(3)).toEqual([0, 0, 0]);
    // The swash runs back: node 1 dries over WET_SAND_DRYING, not at once.
    level = 0.05;
    for (time = 11; time <= 20; time += 1) water.update();
    expect(bytes()[1]).toBeLessThan(255);
    expect(bytes()[1]).toBeGreaterThan(180);
    water.setSource({ ...source, write: source.write, writeBed: source.writeBed, get time() { return 0; } });
    water.update();
    expect(bytes()[1]).toBe(0);
    water.dispose();
  });

  it('keeps the wet sand on its sand as the window slides along the shore', () => {
    // A flat beach at bed 0; the swash wets world x = 4 only, then leaves.
    let time = 0;
    let wetX: number | undefined = 4;
    const grid = { xMin: 0, zMin: 0, spacing: 1, nx: 8, nz: 1 };
    const source: SurfaceSource = {
      grid, get time() { return time; }, bedRevision: 0,
      write: (into) => { for (let c = 0; c < 8; c += 1) into[2 * c] = grid.xMin + c === wetX ? 0.05 : -0.05; },
      writeBed: (into) => into.fill(0),
    };
    const water = new WaterSurface(source);
    const texture = water.materialUniforms.waterWetSand.value as DataTexture;
    const bytes = () => Array.from(texture.image.data as Uint8Array);
    expect(bytes()[4]).toBe(255);
    // The window slides 3 m toward +x as the sand dries: world x = 4 is now its node 1.
    wetX = undefined;
    grid.xMin = 3;
    time = 1;
    water.update();
    expect(bytes().indexOf(Math.max(...bytes()))).toBe(1);
    expect(bytes()[1]).toBeGreaterThan(240);
    water.dispose();
  });

  it('lets beach footprints distinguish present wash from sand that stays damp after it retreats', () => {
    let time = 0;
    let surface = 0.035;
    const water = new WaterSurface({
      grid: { xMin: 0, zMin: 0, spacing: 1, nx: 3, nz: 3 },
      get time() { return time; }, bedRevision: 0,
      write: (into) => { for (let i = 0; i < into.length; i += 2) into[i] = surface; },
      writeBed: (into) => into.fill(0),
    });
    expect(water.beachDepthAt(1.25, 1.25)).toBeCloseTo(0.035);
    expect(water.contactHeightAt(1.25, 1.25)).toBeCloseTo(0.035);
    expect(water.contactHeightAt(1.25, 3)).toBe(-Infinity);
    expect(water.beachWetnessAt(1.25, 1.25)).toBe(1);
    expect(water.beachWetnessAt(1.25, 3)).toBe(0);
    expect(water.beachDepthAt(1.25, 3)).toBe(0);
    surface = -0.05;
    time = 1;
    water.update();
    expect(water.beachDepthAt(1.25, 1.25)).toBeCloseTo(-0.05);
    expect(water.contactHeightAt(1.25, 1.25)).toBe(-Infinity);
    expect(water.beachWetnessAt(1.25, 1.25)).toBeGreaterThan(0.9);
    expect(water.beachWetnessAt(1.25, 1.25)).toBeLessThan(1);
    water.dispose();
  });

  it('rebuilds its mesh and texture for a differently sized physical source', () => {
    const surface = new WaterSurface(new FlatSurfaceSource());
    const simulation = new SurfZoneSimulation({
      spot: 'canyon', seed: 3, significantHeight: 1.4, peakPeriod: 9, directionDegrees: 0, spreading: 12, tide: 0,
      componentCount: 8, alongShore: 40, dx: 2, fineSpacing: 2, coarseSpacing: 4, spinUpPeriods: 1,
    });
    surface.setSource(new PhysicalSurfaceSource(simulation, 2));
    surface.update();
    expect(surface.grid.nx).toBe(21);
    expect(surface.surfaceData.length).toBe(surface.grid.nx * surface.grid.nz * 2);
    expect(surface.mesh.geometry.getAttribute('position').count).toBe(surface.grid.nx * surface.grid.nz);
    expect(surface.mesh.position.x).toBeCloseTo(surface.grid.xMin + 20, 9);
    simulation.solver.shiftAlongShore(3);
    surface.update();
    expect(surface.grid.xMin).toBeCloseTo(-20 + 6, 9);
  });

  it('patches every shader chunk it replaces and shades with water optics', () => {
    const surface = new WaterSurface(new FlatSurfaceSource());
    const shader = { uniforms: {}, vertexShader: ShaderLib.physical.vertexShader, fragmentShader: ShaderLib.physical.fragmentShader };
    surface.mesh.material.onBeforeCompile(shader as never, undefined as never);
    for (const chunk of ['beginnormal_vertex', 'begin_vertex']) expect(shader.vertexShader).not.toContain(`#include <${chunk}>`);
    expect(shader.fragmentShader).not.toContain('#include <color_fragment>');
    expect(shader.fragmentShader).toContain('waterChopSlope( vWaterWorld.xz');
    expect(shader.vertexShader).toContain('vWaterDepth = max( 0.0, waterHeight - waterBedAt( waterXZ ) )');
    // The bed seen through the water is lit by the caustic map where the refracted view ray meets it.
    expect(shader.fragmentShader).toContain('waterBodyReflectanceLit( vWaterDepth');
    expect(shader.fragmentShader).toContain('causticLightAt( waterBedXZ )');
    expect(shader.fragmentShader).toContain('waterCrestThickness( vWaterWorld');
    expect(shader.vertexShader).toContain('vWaterFlow = waterFlowAt( waterXZ )');
    expect(shader.fragmentShader).toContain('waterFoamCover( vWaterWorld.xz, vWaterFlow, vWaterFoam, waterTime, ');
    expect(Object.keys(shader.uniforms)).toEqual(expect.arrayContaining(['waterFlow', 'waterFoamTile', 'waterFoamPattern']));
    expect(shader.fragmentShader).toContain('mix( vWaterFoam, waterFoamCover(');
    expect(Object.keys(shader.uniforms)).toEqual(expect.arrayContaining(['waterBed', 'waterAttenuation', 'waterSunDirection', 'waterSunRadiance']));
    expect(surface.mesh.material.ior).toBeCloseTo(1.333, 6);
    expect(surface.mesh.material.clearcoat).toBe(0);
  });

  it.each(['classic', 'rich'] as const)('blends %s wash over sand only while the beach scene is active', (look) => {
    const surface = new WaterSurface(Object.assign(new FlatSurfaceSource(), { cubic: true }));
    surface.setLook(look);
    expect(surface.drawnLook).toBe(look);
    const material = surface.mesh.material;
    const compile = () => {
      const shader = { uniforms: {}, vertexShader: ShaderLib.physical.vertexShader, fragmentShader: ShaderLib.physical.fragmentShader };
      material.onBeforeCompile(shader as never, undefined as never);
      return shader.fragmentShader;
    };
    const original = compile();
    surface.setBeachShoreline('surf');
    expect(material.transparent).toBe(true);
    const surf = compile();
    expect(surf).toContain('float beachClear');
    expect(surf).not.toContain('beachWaveAt');
    const surfKey = material.customProgramCacheKey();
    surface.setBeachShoreline('walk');
    expect(material.customProgramCacheKey()).not.toBe(surfKey);
    expect(material.transparent).toBe(true);
    const beach = compile();
    expect(beach).toContain('beachWaterDepth = vWaterWorld.y - waterBedAt( vWaterWorld.xz )');
    expect(original).not.toContain('beachWaveAt');
    expect(beach).toContain('beachWaveAt(vWaterWorld.xz, beachWaterDepth)');
    expect(beach.indexOf('float beachClear')).toBeGreaterThan(beach.indexOf('float waterCover'));
    // The wash is opaque from 7.5 cm (the shallows' clarity reverted); only the draining foam's gaps see through.
    expect(beach).toContain('diffuseColor.a *= max( beachWash, 0.20 * beachCrest ) * ( 1.0 - beachTransmission * beachClear )');
    expect(beach).toContain('float beachGaps = 0.85 * beachFoam * ( 1.0 - beachLace )');
    expect(beach).not.toContain('vec3( 0.46, 0.78, 0.86 )');
    expect(material.customProgramCacheKey()).toContain('-beach-shoreline');
    surface.beachRipples.stamp({ x: 0, z: 0, heading: 0, side: 'left', length: 0.24 }, 0.05);
    expect(surface.beachRipples.uniforms.beachStepCount.value).toBe(1);
    surface.setBeachShoreline(false);
    expect(surface.beachRipples.uniforms.beachStepCount.value).toBe(0);
    expect(material.transparent).toBe(false);
    expect(compile()).toBe(original);
    surface.dispose();
  });

  it('uploads the physical current for the foam pattern and keeps a still sea at rest', () => {
    const surface = new WaterSurface(new FlatSurfaceSource());
    expect(surface.flowData.every((value) => value === 0)).toBe(true);
    // A source with no current keeps the soft tint.
    expect(surface.foamPattern).toBe(0);
    const simulation = new SurfZoneSimulation({
      spot: 'canyon', seed: 3, significantHeight: 1.4, peakPeriod: 9, directionDegrees: 10, spreading: 12, tide: 0,
      componentCount: 8, alongShore: 40, dx: 2, fineSpacing: 2, coarseSpacing: 4, spinUpPeriods: 1,
    });
    const source = new PhysicalSurfaceSource(simulation, 2);
    surface.setSource(source);
    for (let frame = 0; frame < 20; frame += 1) simulation.step(1 / 30);
    surface.update();
    const expected = new Float32Array(surface.flowData.length);
    simulation.writeUniformFlow(expected, source.grid);
    expect(Array.from(surface.flowData)).toEqual(Array.from(expected));
    expect(surface.foamPattern).toBe(1);
    expect(surface.flowData.some((value) => Math.abs(value) > 0.05)).toBe(true);
    // The Simple foam setting keeps the soft tint even on water with a current.
    surface.setFoamDetail(false);
    expect(surface.foamPattern).toBe(0);
    surface.update();
    expect(surface.foamPattern).toBe(0);
    surface.setFoamDetail(true);
    expect(surface.foamPattern).toBe(1);
  });
});

function fallbackCompiled(material: import('three').MeshPhysicalMaterial) {
  const shader = { uniforms: {}, vertexShader: ShaderLib.physical.vertexShader, fragmentShader: ShaderLib.physical.fragmentShader };
  material.onBeforeCompile(shader as unknown as import('three').WebGLProgramParametersWithUniforms, undefined as never);
  return { vertex: shader.vertexShader, fragment: shader.fragmentShader, uniforms: shader.uniforms };
}

function fallbackSource(cubic = true) {
  return { grid: { xMin: -2, zMin: -4, spacing: 2, nx: 5, nz: 6 }, time: 0, bedRevision: 0, cubic,
    write: (out: Float32Array) => out.fill(0), writeBed: (out: Float32Array) => out.fill(-2) };
}

describe('late barrel water fallback', () => {
  it('retains the original Classic/Rich normal shaders and depth; repairs only their rejected mask fragments', async () => {
    const { WATER_BARREL_DISCARD, WATER_BARREL_FALLBACK_DISCARD } = await import('./barrel/barrelMaskGlsl');
    const water = new WaterSurface(fallbackSource());
    water.setBarrelEnabled(true);
    const originals = new Map<string, ReturnType<typeof fallbackCompiled>>();
    for (const look of ['classic', 'rich'] as const) {
      water.setLook(look);
      originals.set(look, fallbackCompiled(water.mesh.material));
    }
    const key = water.mesh.material.customProgramCacheKey();
    water.setBarrelScreenFallback(true);
    water.setBarrelMask(new Uint8Array(water.barrelMaskGrid.nx * water.barrelMaskGrid.nz).fill(255));
    const repair = water.barrelFallback!;
    expect(repair.renderOrder).toBeGreaterThan(water.mesh.renderOrder);
    expect(water.mesh.material.customProgramCacheKey()).toBe(key);
    for (const look of ['classic', 'rich'] as const) {
      water.setLook(look);
      const normal = fallbackCompiled(water.mesh.material), late = fallbackCompiled(repair.material);
      expect(normal.vertex).toBe(originals.get(look)!.vertex);
      expect(normal.fragment).toBe(originals.get(look)!.fragment);
      expect(late.vertex).toBe(normal.vertex);
      expect(late.fragment.replace(WATER_BARREL_FALLBACK_DISCARD, WATER_BARREL_DISCARD)).toBe(normal.fragment);
      expect(late.uniforms).toEqual(normal.uniforms);
      for (const property of ['side', 'colorWrite', 'depthTest', 'depthWrite', 'depthFunc', 'polygonOffset', 'transparent', 'blending'] as const) {
        expect(repair.material[property]).toBe(water.mesh.material[property]);
      }
      // The Rich dense patch is also repaired, with its ORIGINAL patch/skirt and wet/dry clipping intact.
      expect(water.barrelPatchFallback!.visible).toBe(look === 'rich');
    }
    water.setBarrelScreenFallback(false);
    expect(water.mesh.material.stencilWrite).toBe(false);
    expect(repair.visible).toBe(false);
    water.dispose();
  });

  it('does not allocate repair objects or consume random calls for unsupported, inactive or unswept use', () => {
    // Warm the shared procedural textures before observing inactive lifecycle calls.
    const warm = new WaterSurface(fallbackSource()); warm.dispose();
    const random = vi.spyOn(Math, 'random');
    const water = new WaterSurface(fallbackSource());
    const constructedCalls = random.mock.calls.length;
    expect(water.barrelFallback).toBeUndefined();
    expect(water.barrelPatchFallback).toBeUndefined();
    water.setBarrelScreenFallback(true); // ordinary spot
    water.setBarrelMask(null);
    water.setBarrelEnabled(true); // no active mask
    water.update();
    expect(random.mock.calls.length).toBe(constructedCalls);
    expect(water.barrelFallback).toBeUndefined();
    water.setBarrelScreenFallback(false); // unsupported legacy renderer, even with an active mask
    const mask = new Uint8Array(water.barrelMaskGrid.nx * water.barrelMaskGrid.nz).fill(128);
    water.setBarrelMask(mask);
    expect(random.mock.calls.length).toBe(constructedCalls);
    expect(water.mesh.material.stencilWrite).toBe(false);
    water.setBarrelScreenFallback(true);
    const first = water.barrelFallback;
    expect(first).toBeDefined();
    const activeCalls = random.mock.calls.length;
    expect(activeCalls).toBeGreaterThan(constructedCalls);
    water.setBarrelMask(mask);
    water.setBarrelMask(null);
    water.setBarrelMask(mask);
    water.update();
    expect(water.barrelFallback).toBe(first);
    expect(random.mock.calls.length).toBe(activeCalls);
    random.mockRestore();
    water.dispose();
  });

  it('keeps original fragment/depth success marking and never marks on depth failure or changes normal order', async () => {
    const { AlwaysStencilFunc, EqualStencilFunc, KeepStencilOp, ReplaceStencilOp } = await import('three');
    const water = new WaterSurface(fallbackSource());
    const normalOrder = water.mesh.renderOrder, patchOrder = water.patch.renderOrder;
    water.setBarrelScreenFallback(true);
    water.setBarrelEnabled(true);
    water.setBarrelMask(new Uint8Array(water.barrelMaskGrid.nx * water.barrelMaskGrid.nz).fill(255));
    expect(water.mesh.renderOrder).toBe(normalOrder);
    expect(water.patch.renderOrder).toBe(patchOrder);
    expect(water.mesh.material).toMatchObject({ stencilWrite: true, stencilRef: 1, stencilFunc: AlwaysStencilFunc,
      stencilWriteMask: 1, stencilFail: KeepStencilOp, stencilZFail: KeepStencilOp, stencilZPass: ReplaceStencilOp,
      colorWrite: true, depthWrite: true });
    expect(water.barrelFallback!.material).toMatchObject({ stencilWrite: true, stencilRef: 0, stencilFunc: EqualStencilFunc,
      stencilFuncMask: 1, stencilWriteMask: 0, stencilFail: KeepStencilOp, stencilZFail: KeepStencilOp, stencilZPass: KeepStencilOp,
      colorWrite: true, depthWrite: true });
    water.setBarrelMask(null);
    expect(water.mesh.material.stencilWrite).toBe(false);
    expect(water.barrelFallback!.visible).toBe(false);
    water.dispose();
  });

  it('shares original coarse/patch transforms and follows mask, geometry, look and mutable sky lighting', async () => {
    const { Texture } = await import('three');
    const source = fallbackSource();
    const water = new WaterSurface(source);
    water.setLook('rich');
    water.setBarrelEnabled(true);
    water.setBarrelScreenFallback(true);
    water.setBarrelMask(new Uint8Array(water.barrelMaskGrid.nx * water.barrelMaskGrid.nz).fill(255));
    const coarse = water.barrelFallback!, patch = water.barrelPatchFallback!;
    expect(coarse.parent).toBe(water.mesh);
    expect(patch.parent).toBe(water.patch);
    expect(coarse.geometry).not.toBe(water.mesh.geometry);
    expect(coarse.geometry.attributes).toBe(water.mesh.geometry.attributes);
    expect(coarse.geometry.index).toBe(water.mesh.geometry.index);
    expect(coarse.geometry.drawRange).toEqual(water.mesh.geometry.drawRange);
    expect(patch.geometry).toBe(water.patch.geometry);
    expect(patch.material).toBe(coarse.material);
    water.mesh.position.set(2, 3, 4); water.mesh.rotation.set(.2, .3, .4);
    water.patch.position.set(7, 0, 9); water.patch.scale.set(2, 1, 3);
    water.mesh.updateMatrixWorld(true);
    expect(coarse.matrixWorld.toArray()).toEqual(water.mesh.matrixWorld.toArray());
    expect(patch.matrixWorld.toArray()).toEqual(water.patch.matrixWorld.toArray());
    const sky = new Texture();
    water.mesh.material.envMap = sky;
    water.mesh.material.envMapIntensity = .73;
    water.mesh.material.envMapRotation.set(.1, .2, .3);
    water.syncBarrelFallback();
    expect(coarse.material.envMap).toBe(sky);
    expect(coarse.material.envMapIntensity).toBe(.73);
    expect(coarse.material.envMapRotation.toArray()).toEqual(water.mesh.material.envMapRotation.toArray());
    const version = coarse.material.version;
    water.setVertexNormals(true); water.syncBarrelFallback();
    expect(coarse.material.version).toBeGreaterThan(version);
    expect(fallbackCompiled(coarse.material).vertex).toBe(fallbackCompiled(water.mesh.material).vertex);
    source.grid.xMin += 1;
    water.update();
    expect(water.barrelMaskActive).toBe(false);
    expect(coarse.visible).toBe(false);
    const geometry = water.mesh.geometry;
    water.setSource({ ...fallbackSource(), grid: { ...source.grid, nx: 7 } });
    expect(water.mesh.geometry).not.toBe(geometry);
    expect(coarse.geometry).not.toBe(water.mesh.geometry);
    expect(coarse.geometry.attributes).toBe(water.mesh.geometry.attributes);
    expect(coarse.geometry.index).toBe(water.mesh.geometry.index);
    expect(coarse.geometry.drawRange).toEqual(water.mesh.geometry.drawRange);
    expect(patch.geometry).toBe(water.patch.geometry);
    water.setBarrelEnabled(false);
    expect(water.materialUniforms.waterBarrelScreenFallback.value).toBe(0);
    expect(coarse.visible).toBe(false);
    water.dispose(); sky.dispose();
  });

  it('disposes only one repair material and the two original geometries once each', () => {
    const water = new WaterSurface(fallbackSource());
    water.setBarrelEnabled(true); water.setBarrelScreenFallback(true);
    water.setBarrelMask(new Uint8Array(water.barrelMaskGrid.nx * water.barrelMaskGrid.nz).fill(255));
    const repair = water.barrelFallback!, patch = water.barrelPatchFallback!;
    const coarseDispose = vi.spyOn(water.mesh.geometry, 'dispose'), patchDispose = vi.spyOn(water.patch.geometry, 'dispose');
    const repairDispose = vi.spyOn(repair.material, 'dispose'), normalDispose = vi.spyOn(water.mesh.material, 'dispose');
    water.dispose();
    expect(coarseDispose).toHaveBeenCalledTimes(1); expect(patchDispose).toHaveBeenCalledTimes(1);
    expect(repairDispose).toHaveBeenCalledTimes(1); expect(normalDispose).toHaveBeenCalledTimes(1);
    expect(repair.parent).toBeNull(); expect(patch.parent).toBeNull();
    expect(water.barrelFallback).toBeUndefined();
  });
});

describe('the roller lens\'s table on the GPU (S3, Task 4)', () => {
  const grid = { xMin: 0, zMin: 0, spacing: 1, nx: 8, nz: 8 };
  const columns = 5;
  function rollerSource(cubic: boolean) {
    const table = new Float32Array(ROLLER_SLOTS * columns * ROLLER_STRIDE);
    const lens = (slot: number, column: number, crest: number, length: number, roughness: number) => {
      const o = (slot * columns + column) * ROLLER_STRIDE;
      table[o + ROLLER_FIELD.crest] = crest;
      table[o + ROLLER_FIELD.length] = length;
      table[o + ROLLER_FIELD.scale] = 0.5;
      table[o + ROLLER_FIELD.roughness] = roughness;
    };
    lens(0, 1, -40, 10, 0.2);
    lens(1, 3, -20, 6, 0.1);
    let revision = 0;
    const source: SurfaceSource & { table: Float32Array; bump(): void } = {
      grid, time: 0, bedRevision: 0, cubic, table,
      get revision() { return revision; },
      bump() { revision += 1; },
      write: () => {}, writeBed: () => {},
      rollerColumns: columns, rollerColumn0: -1.5, rollerColumnWidth: 2,
      writeRoller: vi.fn((into: Float32Array) => { into.set(table); return columns; }),
    };
    return source;
  }

  for (const look of ['classic', 'rich'] as const) {
    it(`uploads the table as is in ${look}: one row per slot, two RGBA texels per column, and the rows the band reaches`, () => {
      const source = rollerSource(look === 'rich');
      const water = new WaterSurface(source);
      water.setLook(look);
      water.update();
      expect(water.drawnLook).toBe(look);
      const uniforms = water.materialUniforms;
      const texture = uniforms.waterRoller.value as DataTexture;
      expect(texture.image.width).toBe(2 * columns);
      expect(texture.image.height).toBe(ROLLER_SLOTS);
      expect(Array.from(texture.image.data as Float32Array)).toEqual(Array.from(source.table));
      expect(uniforms.waterRollerColumns.value).toBe(columns);
      expect(uniforms.waterRollerColumn0.value).toBe(-1.5);
      expect(uniforms.waterRollerColumnWidth.value).toBe(2);
      // From the rear lens's rear taper (−40 − 0.3·10) to the front lens's toe and four of its wander's spreads.
      const extent = uniforms.waterRollerExtent.value as { x: number; y: number };
      expect(extent.x).toBeCloseTo(-43, 6);
      expect(extent.y).toBeCloseTo(-20 + 6 + 4 * 1.5 * 0.1, 6);
      // Each new snapshot uploads it again.
      source.table[(columns + 3) * ROLLER_STRIDE + ROLLER_FIELD.crest] = -18;
      source.bump();
      const version = texture.version;
      water.update();
      expect(texture.version).toBeGreaterThan(version);
      expect((texture.image.data as Float32Array)[(columns + 3) * ROLLER_STRIDE + ROLLER_FIELD.crest]).toBe(-18);
    });
  }

  it('leaves every row at once with no lens, and has no roller for a source without one', () => {
    const source = rollerSource(false);
    source.table.fill(0);
    const water = new WaterSurface(source);
    water.update();
    const extent = water.materialUniforms.waterRollerExtent.value as { x: number; y: number };
    expect(extent.x).toBeGreaterThan(extent.y);
    const plain = new WaterSurface({ grid, time: 0, bedRevision: 0, write: () => {}, writeBed: () => {} });
    plain.update();
    expect(plain.materialUniforms.waterRollerColumns.value).toBe(0);
    expect(plain.mesh.material.customProgramCacheKey()).not.toContain('roller');
    water.setSource({ grid, time: 0, bedRevision: 0, write: () => {}, writeBed: () => {} });
    water.update();
    expect(water.materialUniforms.waterRollerColumns.value).toBe(0);
    expect(water.mesh.material.customProgramCacheKey()).not.toContain('roller');
  });

  it('draws the Canyon\'s own roller through its physical source, and no roller at the Wave Pool', () => {
    const small = {
      seed: 3, significantHeight: 1.4, peakPeriod: 9, directionDegrees: 0, spreading: 12, tide: 0,
      componentCount: 8, alongShore: 40, dx: 2, fineSpacing: 2, coarseSpacing: 4, spinUpPeriods: 1,
    };
    const canyon = new SurfZoneSimulation({ ...small, spot: 'canyon' });
    const water = new WaterSurface(new PhysicalSurfaceSource(canyon, 2));
    water.update();
    expect(water.mesh.material.customProgramCacheKey()).toContain('-roller');
    expect(water.materialUniforms.waterRollerColumns.value).toBe(canyon.solver.nx);
    expect(water.materialUniforms.waterRollerColumn0.value).toBeCloseTo(canyon.solver.xCenters[0], 9);
    water.setSource(new PhysicalSurfaceSource(new SurfZoneSimulation({ ...small, spot: 'pool' }), 2));
    water.update();
    expect(water.mesh.material.customProgramCacheKey()).not.toContain('roller');
  });
});

describe('the ride\'s deep water, solid and first', () => {
  // A beach 40 m wide: 6 m deep offshore, the waterline near z = -10.
  const tank = { xMin: -20, zMin: -120, spacing: 1, nx: 41, nz: 141 };
  const source = (more: object = {}) => ({
    grid: tank, revision: {} as object, time: 0, bedRevision: 0, cubic: true,
    write: (out: Float32Array) => out.fill(0),
    writeBed: (out: Float32Array) => { for (let i = 0; i < out.length; i += 1) out[i] = -6 + 0.055 * Math.floor(i / tank.nx); },
    ...more,
  });
  const solid = (water: WaterSurface) => [water.mesh, water.patch].map((mesh) => mesh.children.find((child) => child.name === 'deep-water') as Mesh<BufferGeometry, MeshPhysicalMaterial[]> | undefined);
  const drawn = (water: WaterSurface) => {
    const camera = new PerspectiveCamera();
    camera.position.set(0, 3, -60);
    camera.lookAt(0, 0, -100);
    camera.updateMatrixWorld();
    new Scene().add(water.mesh);
    water.mesh.updateMatrixWorld();
    water.mesh.onBeforeRender(undefined as never, undefined as never, camera, water.mesh.geometry, water.mesh.material, null as never);
  };

  it('takes the deep rows out of the see-through meshes, each triangle once', () => {
    const water = new WaterSurface(source());
    water.setLook('rich');
    water.update();
    expect(solid(water)).toEqual([undefined, undefined]);
    water.setBeachShoreline('surf');
    drawn(water);
    const [coarse, patch] = solid(water);
    for (const [mesh, deep] of [[water.mesh, coarse!], [water.patch, patch!]] as const) {
      expect(deep.visible).toBe(true);
      expect(deep.material[0].transparent).toBe(false);
      expect(deep.renderOrder).toBeLessThan(0);
      expect(deep.geometry.index).toBe(mesh.geometry.index);
      // Without normals three would compile it flat: another picture than the see-through water's.
      expect(deep.geometry.getAttribute('normal')).toBeDefined();
      const [whole, ...more] = deep.geometry.groups;
      expect(more.every(({ count }) => count === 0)).toBe(true);
      expect(whole.start).toBe(0);
      expect(whole.count).toBeGreaterThan(0);
      expect(mesh.geometry.drawRange.start).toBe(whole.count);
      expect(mesh.geometry.drawRange.start).toBeLessThan(mesh.geometry.index!.count);
    }
    // The first shallow row stays see-through: 0.4 m of water at row 101.
    expect(coarse!.geometry.groups[0].count).toBe(6 * 40 * 101);
  });

  /** Waves over a tank 60 m wide, each in its slot: its number, its crest's z and where its first lane is, x. Its face is 4 m long. */
  const walls = (waves: ([id: number, crest: number, x?: number] | undefined)[]) => {
    const wide = { ...tank, xMin: -30, nx: 61 };
    return {
      grid: wide, writeBed: (out: Float32Array) => { for (let i = 0; i < out.length; i += 1) out[i] = -6 + 0.055 * Math.floor(i / wide.nx); },
      writeSteep: (into: Float32Array) => {
        into.fill(0);
        waves.forEach((wave, slot) => {
          if (!wave) return;
          const [id, crest, x = -22] = wave, head = slot * STEEP_SLOT_FLOATS;
          into.set([x, STEEP_LANES, crest - 10, crest + 16, 0, 1, id, slot], head);
          for (let n = 0; n < STEEP_LANES; n += 1) writeLane(into, head + STEEP_HEAD + n * STEEP_LANE_STRIDE, { zc: crest, L: 4, m: 2, top: 1, low: 0, d: 0, g: n > 2 && n < 20 ? 1 : 0, c: 6 });
        });
      },
    };
  };
  type Strip = Mesh<BufferGeometry, MeshPhysicalMaterial[]>;
  /** The see-through strip, the solid one, and each one's waves (slots). */
  const stripOf = (water: WaterSurface) => {
    const open = water.mesh.children.find((child) => child.name === 'steep face') as Strip, hard = open.children[0] as Strip | undefined;
    // The waves drawn, by slot; 'nothing' for the last triangle of the list, which has its corners in one point.
    const waves = (mesh?: Strip) => mesh?.geometry.groups.map(({ start, count }) => {
      if (count === 3 && start === mesh.geometry.index!.count - 3) return 'nothing';
      expect(count).toBe(corners());
      return start / corners();
    });
    return { open, hard, waves: () => [waves(open), waves(hard)] };
  };

  it('has one program for the solid water and for the water of a spot without the wash, and the same source wherever a key is shared', () => {
    const water = new WaterSurface(source(walls([[1, -80]])));
    water.setLook('rich');
    water.setBeachShoreline('surf');
    drawn(water);
    const { open, hard } = stripOf(water), [coarse, patch] = solid(water), sea = water.mesh.material, wall = open.material[0];
    const programOf = (material: MeshPhysicalMaterial) => {
      const shader = { uniforms: {}, vertexShader: ShaderLib.physical.vertexShader, fragmentShader: ShaderLib.physical.fragmentShader };
      material.onBeforeCompile(shader as never, undefined as never);
      return [material.customProgramCacheKey(), `${shader.vertexShader}\n${shader.fragmentShader}`];
    };
    const programs = new Map<string, string>(), all = [sea, wall, ...coarse!.material, ...patch!.material, ...hard!.material];
    for (const shoreline of [false, 'surf', 'walk'] as const) {
      water.setBeachShoreline(shoreline);
      for (const [key, text] of all.map(programOf)) expect(programs.get(key) ?? text, key.slice(-60)).toBe(programs.set(key, programs.get(key) ?? text).get(key));
    }
    water.setBeachShoreline(false);
    const bare = [programOf(sea), programOf(wall)];
    water.setBeachShoreline('surf');
    expect([programOf(coarse!.material[0]), programOf(hard!.material[0])]).toEqual(bare);
    expect(programOf(sea)[0]).not.toBe(bare[0][0]);
    // Sea and wall with each shoreline, and the patch's.
    expect(programs.size).toBe(7);
  });

  it('draws a wave\'s steep face solid, before all the rest and its foot first, until its strip comes into thin water', () => {
    let waves: Parameters<typeof walls>[0] = [[1, -80]];
    const water = new WaterSurface(source(walls(waves)));
    water.setLook('rich');
    water.update();
    const next = (...now: typeof waves) => { waves = now; water.setSource(source(walls(waves)) as SurfaceSource); water.update(); return stripOf(water).waves(); };
    const triangles = (from: BufferGeometry) => {
      const index = from.index!.array, out: string[] = [];
      for (let k = 0; k < index.length; k += 3) out.push(`${index[k]} ${index[k + 1]} ${index[k + 2]}`);
      return out;
    };
    // Without the ride's see-through edge there is no other water than the one.
    expect(stripOf(water).open.visible).toBe(true);
    expect(stripOf(water).waves()).toEqual([[0], undefined]);
    water.setBeachShoreline('surf');
    const { open, hard, waves: drawn } = stripOf(water), [coarse] = solid(water);
    expect(drawn()).toEqual([[], [0]]);
    expect(open.material[0].transparent).toBe(true);
    expect(hard!.material[0].transparent).toBe(false);
    expect(hard!.renderOrder).toBeLessThan(coarse!.renderOrder);
    expect(open.renderOrder).toBe(water.mesh.renderOrder);
    // The same corners and the same triangles, the foot's first, wave by wave.
    for (const name of ['position', 'onPatch', 'skirt']) expect(hard!.geometry.getAttribute(name)).toBe(open.geometry.getAttribute(name));
    const today = triangles(open.geometry), now = triangles(hard!.geometry), one = corners() / 3;
    for (let slot = 0; slot < 3; slot += 1) expect(now.slice(slot * one, (slot + 1) * one).sort()).toEqual(today.slice(slot * one, (slot + 1) * one).sort());
    expect(hard!.geometry.getAttribute('position').getY(Number(triangles(hard!.geometry)[0].split(' ')[1]))).toBe(STRIP_ROWS - 1);
    // Its flat water ahead of the foot reaches 0.4 m deep at row 101 (z = -19). The other wave is not asked.
    expect(next([1, -36], [2, -80])).toEqual([[], [0, 1]]);
    expect(next([1, -34], [2, -78])).toEqual([[0], [1]]);
    // It does not come back, not even where the water is deep again; the next wave in its place starts anew.
    expect(next([1, -80], [2, -78])).toEqual([[0], [1]]);
    expect(next(undefined, [2, -78])).toEqual([[], [1]]);
    expect(next([3, -80], [2, -76])).toEqual([[], [0, 1]]);
    water.wallFirst = false;
    expect(next([3, -80], [2, -76])).toEqual([[0, 1], []]);
    water.wallFirst = true;
    // The walk's deep water is solid too.
    water.setBeachShoreline('walk');
    expect(drawn()).toEqual([[], [0, 1]]);
    water.setBeachShoreline(false);
    expect(drawn()).toEqual([[0, 1], []]);
    expect(open.material[0].transparent).toBe(false);
    water.dispose();
  });

  it('draws nothing of a steep face out of the picture, and all of one in it however far away', () => {
    const water = new WaterSurface(source(walls([[1, -80]])));
    water.setLook('rich');
    water.update();
    const { open } = stripOf(water), [piece] = open.geometry.groups, { x0, x1, z0, z1 } = water['strip']!.reach(0)!, middle = new Vector3((x0 + x1) / 2, 1, (z0 + z1) / 2);
    const seen = (away: number, turned = false) => {
      const camera = new PerspectiveCamera(50, 16 / 9, 0.1, 3000);
      camera.position.copy(middle).add(new Vector3(0, 3, away));
      if (turned) camera.lookAt(camera.position.x, 3, camera.position.z + 10); else camera.lookAt(middle);
      camera.updateMatrixWorld();
      open.onBeforeRender({ properties: { get: () => ({}) } } as never, undefined as never, camera, open.geometry, open.material[0], piece as never);
      const view = new Frustum().setFromProjectionMatrix(new Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
      return [piece.start, piece.count, view.intersectsObject(open)];
    };
    expect(seen(20)).toEqual([0, corners(), true]);
    expect(seen(120)).toEqual([0, corners(), true]);
    expect(seen(60, true)).toEqual([0, 0, false]);
    // The sea's own pixels are told that no wall stands in such a picture; whoever else asks (the foam's pieces, the layer under the water) is told of it all the same.
    const { steepShown, steepHead } = water['steepUniforms'], sea = water['steepSeen'], away = new PerspectiveCamera(50, 16 / 9, 0.1, 3000);
    steepShown.value = 0;
    away.position.set(0, 3, 500);
    away.lookAt(0, 3, 900);
    away.updateMatrixWorld();
    water.mesh.onBeforeRender({ properties: { get: () => ({}) } } as never, undefined as never, away, water.mesh.geometry, water.mesh.material, null as never);
    expect([steepShown.value, steepHead.value[1] > 0, sea.value]).toEqual([1, true, 0]);
    away.lookAt(0, 3, 0);
    away.updateMatrixWorld();
    water.mesh.onBeforeRender({ properties: { get: () => ({}) } } as never, undefined as never, away, water.mesh.geometry, water.mesh.material, null as never);
    expect([steepShown.value, sea.value]).toEqual([1, 1]);
    const told = (own: boolean) => {
      const shader = { uniforms: {} as Record<string, unknown>, vertexShader: ShaderLib.physical.vertexShader, fragmentShader: ShaderLib.physical.fragmentShader };
      (own ? open.material[0] : water.mesh.material).onBeforeCompile(shader as never, undefined as never);
      return shader.uniforms.steepShown;
    };
    expect([told(false) === sea, told(true) === steepShown]).toEqual([true, true]);
    expect(seen(20)).toEqual([0, corners(), true]);
    water.dispose();
  });

  it('tells the strip whether the eye is over the water that is drawn there, the wall\'s and not the sea\'s own', () => {
    const water = new WaterSurface(source(walls([[1, -80]])));
    water.setLook('rich');
    water.update();
    const { open } = stripOf(water), { steepOver } = water['steepUniforms'], camera = new PerspectiveCamera(50, 16 / 9, 0.1, 3000);
    const over = (x: number, y: number, z: number) => {
      camera.position.set(x, y, z);
      camera.updateMatrixWorld();
      open.onBeforeRender({ properties: { get: () => ({}) } } as never, undefined as never, camera, open.geometry, open.material[0], open.geometry.groups[0] as never);
      return steepOver.value;
    };
    // The wall's crest is 1 m high, the sea's own water there lies lower.
    const own = water['ownHeightAt'](0, -80);
    expect(own).toBeLessThan(0.8);
    expect([over(0, 1.02, -80), over(0, 0.98, -80), over(0, 1.02, -80)]).toEqual([1, 0, 1]);
    // Off the wall it is the sea's own.
    const flat = water['ownHeightAt'](0, -40);
    expect([over(0, flat + 0.02, -40), over(0, flat - 0.02, -40)]).toEqual([1, 0]);
    water.dispose();
  });

  it('makes the strip\'s two programs before the first wall stands, once a look, with nothing in it', () => {
    let waves: Parameters<typeof walls>[0] = [undefined];
    const water = new WaterSurface(source(walls(waves)));
    water.setLook('rich');
    water.setBeachShoreline('surf');
    water.update();
    const { open, hard, waves: drawn } = stripOf(water), renderer = { properties: { get: () => ({}) } }, camera = new PerspectiveCamera(), keys = [open, hard!].map((mesh) => mesh.material[0].customProgramCacheKey());
    const next = (...now: typeof waves) => { waves = now; water.setSource(source(walls(waves)) as SurfaceSource); water.update(); };
    const draw = () => {
      if (open.visible) for (const mesh of [open, hard!]) for (const _wave of mesh.geometry.groups) mesh.onBeforeRender(renderer as never, undefined as never, camera, mesh.geometry, mesh.material[0], null as never);
      water.mesh.onBeforeRender(undefined as never, undefined as never, camera, water.mesh.geometry, water.mesh.material, null as never);
    };
    const [coarse] = solid(water), sea = [water.mesh.material, coarse!.material[0]].map((material) => material.customProgramCacheKey());
    expect(keys).toEqual([sea[0].replace('-steep', '-steep-wall'), sea[1].replace('-steep', '-steep-wall')]);
    // After the sea itself.
    expect(open.visible).toBe(false);
    next();
    expect(open.visible).toBe(false);
    draw();
    for (let again = 0; again < 2; again += 1) { next(); expect([open.visible, ...drawn()]).toEqual([true, ['nothing'], ['nothing']]); }
    draw();
    next();
    expect(open.visible).toBe(false);
    // With a wall the waves are its own.
    next(undefined, [1, -80]);
    expect([open.visible, ...drawn()]).toEqual([true, [], [1]]);
    next(undefined);
    expect(open.visible).toBe(false);
    water.mesh.material.needsUpdate = true;
    next();
    expect(open.visible).toBe(false);
    draw();
    next();
    expect([open.visible, ...drawn()]).toEqual([true, ['nothing'], ['nothing']]);
    water.dispose();
  });

  it('makes them beside a wall that stands from the first picture on, out of view', () => {
    let waves: Parameters<typeof walls>[0] = [[1, -80]];
    const water = new WaterSurface(source(walls(waves)));
    water.setLook('rich');
    water.setBeachShoreline('surf');
    water.update();
    const { open, hard } = stripOf(water), renderer = { properties: { get: () => ({}) } }, camera = new PerspectiveCamera(50, 16 / 9, 0.1, 3000);
    const next = (...now: typeof waves) => { waves = now; water.setSource(source(walls(waves)) as SurfaceSource); water.update(); };
    const view = new Frustum();
    const look = (toward: number) => {
      camera.position.set(0, 3, -30);
      camera.lookAt(0, 3, -30 + toward);
      camera.updateMatrixWorld();
      view.setFromProjectionMatrix(new Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    };
    /** A picture as three draws it: the slot and the corners sent of each part, by its hook before each piece. */
    const draw = () => {
      const sent = open.visible ? [open, hard!].map((mesh) => (mesh.frustumCulled && !view.intersectsObject(mesh) ? [] : mesh.geometry.groups).map((wave) => {
        mesh.onBeforeRender(renderer as never, undefined as never, camera, mesh.geometry, mesh.material[0], wave as never);
        return [wave.start / corners(), wave.count];
      })) : [];
      water.mesh.onBeforeRender(undefined as never, undefined as never, camera, water.mesh.geometry, water.mesh.material, null as never);
      return sent;
    };
    look(10);
    expect(draw()).toEqual([[], []]);
    // Once with nothing in it, the last triangle of each list; the wall itself is not drawn.
    next([1, -80]);
    expect(draw()).toEqual([[[6, 3]], [[0, 0], [3, 3]]]);
    next([1, -80]);
    expect(draw()).toEqual([[], []]);
    // Another look: the sea first. A wall in every slot is no hindrance.
    water.mesh.material.needsUpdate = true;
    next([1, -80], [2, -78], [3, -76]);
    expect(draw()).toEqual([[], []]);
    next([1, -80], [2, -78], [3, -76]);
    expect(draw()).toEqual([[[6, 3]], [[0, 0], [1, 0], [2, 0], [3, 3]]]);
    // Then the wall alone.
    look(-10);
    next([1, -80], undefined, [3, -76]);
    expect(draw()).toEqual([[], [[0, corners()], [2, corners()]]]);
    water.dispose();
  });

  it.each([0, 1, 2, 3])('has every program of the ride\'s water made behind the loading picture, with %i walls standing', async (standing) => {
    const more = {
      ...walls([[1, -80], [2, -78], [3, -76]].slice(0, standing) as Parameters<typeof walls>[0]),
      writeAeration: (out: Float32Array) => out.fill(0), writeFlow: (out: Float32Array) => out.fill(0),
    };
    const water = new WaterSurface(source(more)), scene = new Scene().add(water.mesh);
    water.setLook('rich');
    water.setOptics(SPOT_OPTICS.canyon);
    water.setFoamLace(true);
    // The menu first, as in play: its sea has no wash, and the wall wears that program until it gets its own.
    const drawnWith = new Set<string>(), held = new Map<object, { currentProgram?: object }>(), programs = new Map<string, object>();
    const get = (material: object) => held.get(material) ?? held.set(material, {}).get(material)!;
    const camera = new PerspectiveCamera(50, 16 / 9, 0.1, 3000);
    camera.position.set(0, 3, -30);
    camera.lookAt(0, 3, -130);
    camera.updateMatrixWorld();
    const gl = { getError: () => 0, isContextLost: () => false, getProgramParameter: () => true, getShaderSource: () => '#define FLAT_SHADED' };
    const renderer = {
      debug: {}, info: { render: { frame: 0 } }, properties: { get }, domElement: { width: 1512, height: 982 }, getContext: () => gl, getRenderTarget: () => null, setRenderTarget: () => { /* the screen */ },
      compile: (one: { traverse: Scene['traverse'] }) => one.traverse((object) => {
        const { material } = object as Mesh<BufferGeometry, MeshPhysicalMaterial>, cacheKey = material.customProgramCacheKey();
        get(material).currentProgram = programs.get(cacheKey) ?? programs.set(cacheKey, { isReady: () => true, program: {}, name: '', cacheKey }).get(cacheKey);
      }),
      // As three does: a piece without corners has its program all the same, but nothing is drawn with it.
      renderBufferDirect: (_camera: unknown, _scene: unknown, _geometry: unknown, material: MeshPhysicalMaterial, _object: unknown, piece: { count: number } | null) => {
        if (piece?.count !== 0) drawnWith.add(material.customProgramCacheKey());
      },
    };
    const picture = () => {
      renderer.info.render.frame += 1;
      scene.traverseVisible((object) => {
        const mesh = object as Mesh<BufferGeometry, MeshPhysicalMaterial | MeshPhysicalMaterial[]>, { geometry, material } = mesh;
        if (!material) return;
        const pieces = Array.isArray(material) ? geometry.groups.map((piece) => [material[piece.materialIndex!], piece] as const) : [[material, null] as const];
        for (const [one, piece] of pieces) {
          mesh.onBeforeRender(renderer as never, scene, camera, geometry, one, piece as never);
          renderer.renderBufferDirect(camera, scene, geometry, one, mesh, piece);
        }
      });
    };
    const ready = new ReadyPrograms(renderer as unknown as WebGLRenderer, scene), told = vi.spyOn(console, 'error');
    const make = () => ready.make({ lay: () => { water.setSource(source(more) as SurfaceSource); water.update(); }, picture, whole: picture, next: async () => { /* at once */ }, wanted: () => true });
    await make();
    // The menu's wall is the solid one's program, and what has been drawn once need not be again.
    const menu = [...drawnWith].filter((key) => /-steep-wall$/.test(key) && !key.includes('-beach'));
    drawnWith.clear();
    water.setBeachShoreline('surf');
    await make();
    expect(told.mock.calls).toEqual([]);
    told.mockRestore();
    expect([...new Set([...drawnWith, ...menu])].map((key) => key.replace(/.*?(-beach-shoreline-surf)?(-steep.*)$/, '$1$2')).sort()).toEqual([
      // The see-through sea and the wall in it; then the deep water's, all solid: near the eye, away from it in its three kinds, and the wall's three.
      '-beach-shoreline-surf-steep', '-beach-shoreline-surf-steep-wall',
      '-steep', '-steep-deep-whole', '-steep-deep-whole-calm', '-steep-deep-whole-foamy', '-steep-deep-whole-under', '-steep-wall', '-steep-wall-plain-1', '-steep-wall-plain-2',
    ]);
    water.dispose();
  });

  it('draws the bands the drawing camera sees, in that same draw, and all of them without the switch', () => {
    const water = new WaterSurface(source());
    water.setLook('rich');
    water.setBeachShoreline('surf');
    drawn(water);
    const [coarse] = solid(water);
    const renderer = { properties: { get: () => ({}) }, info: { render: { frame: 0 } } };
    // The same camera for every picture, as in the game: what changes is where it stands, and three's count of pictures.
    const camera = new PerspectiveCamera(50, 1.5, 0.1, 3000);
    const rows = (z: number, toward: number) => {
      renderer.info.render.frame += 1;
      camera.position.set(0, 2, z);
      camera.lookAt(0, 2, z + toward);
      camera.updateMatrixWorld();
      const { geometry, material } = coarse!;
      // As three does: the list is taken first, each piece's hook runs before its draw.
      const pieces = geometry.groups;
      for (const piece of pieces) coarse!.onBeforeRender(renderer as never, undefined as never, camera, geometry, material[0], piece as never);
      return pieces.filter(({ count }) => count > 0).map(({ start, count }) => [start / 240, (start + count) / 240]);
    };
    // Row 50 is under it; the band it stands in starts 2 m ahead, below the picture's lower edge.
    expect(rows(-70, -10)).toEqual([[0, 48]]);
    expect(rows(-70, 10)).toEqual([[48, 101]]);
    expect(rows(-70, -10)).toEqual([[0, 48]]);
    expect(rows(200, 10)).toEqual([]);
    // Where the patch draws nothing the coarse water still looks.
    water.patch.visible = false;
    expect(rows(-70, 10)).toEqual([[48, 101]]);
    water.bandsInView = false;
    water.setBeachShoreline(false);
    water.setBeachShoreline('surf');
    expect(rows(-70, 10)).toEqual([[0, 101]]);
    water.dispose();
  });

  it('leaves the wash out of the solid program, and the patch\'s early ends, and keeps the see-through one', () => {
    const water = new WaterSurface(source());
    water.setLook('rich');
    water.setBeachShoreline('surf');
    drawn(water);
    const compile = (material: typeof water.mesh.material) => {
      const shader = { uniforms: {}, vertexShader: ShaderLib.physical.vertexShader, fragmentShader: ShaderLib.physical.fragmentShader };
      material.onBeforeCompile(shader as never, undefined as never);
      return shader.fragmentShader;
    };
    const [coarse, patch] = solid(water);
    expect(compile(water.mesh.material)).toContain('float beachWash');
    expect(compile(coarse!.material[0])).not.toContain('float beachWash');
    expect(compile(coarse!.material[0])).toContain('waterPatchActive > 0.5');
    expect(compile(patch!.material[0])).not.toContain('discard;');
    expect(new Set([water.mesh.material, coarse!.material[0], patch!.material[0]].map((m) => m.customProgramCacheKey())).size).toBe(3);
    expect(compile(water.mesh.material)).toContain('float beachWash');
  });

  it('gives everything back to the see-through water where the surface is not the nodes\' own, and keeps it solid on the walk', () => {
    const water = new WaterSurface(source());
    water.setLook('rich');
    water.setBeachShoreline('surf');
    drawn(water);
    const back = () => {
      drawn(water);
      expect(solid(water).map((mesh) => mesh!.visible)).toEqual([false, false]);
      expect([water.mesh.geometry.drawRange.start, water.patch.geometry.drawRange.start]).toEqual([0, 0]);
    };
    water.setBeachShoreline('walk');
    expect(solid(water).map((mesh) => mesh!.visible)).toEqual([true, true]);
    water.materialUniforms.waterTubeCount.value = 1;
    water.setBeachShoreline(false);
    water.setBeachShoreline('surf');
    back();
    water.dispose();
  });
});

describe('the Rich patch and the coarse water given way under it', () => {
  // A tank like the Wave Lab's at Padang Padang (2 m render nodes) and a camera sent everywhere a view can go.
  const tank = { xMin: -160, zMin: -1100, spacing: 2, nx: 161, nz: 551 };
  const cubicTank = () => ({ grid: tank, time: 0, bedRevision: 0, cubic: true, write: (out: Float32Array) => out.fill(0), writeBed: (out: Float32Array) => out.fill(-6) });
  const renderer = { info: { render: { frame: 0 } } } as unknown as WebGLRenderer;
  const scene = new Scene();
  // One render as three draws it: the world matrices first, then each object's hook just before its own draw.
  const draw = (water: WaterSurface, camera: PerspectiveCamera, patchFirst: boolean) => {
    (renderer.info.render.frame as number) += 1;
    scene.add(water.mesh);
    scene.updateMatrixWorld();
    camera.updateMatrixWorld();
    const objects = patchFirst ? [water.patch, water.mesh] : [water.mesh, water.patch];
    for (const object of objects) {
      if (!object.visible || !object.layers.test(camera.layers)) continue;
      object.onBeforeRender(renderer, scene, camera, object.geometry, object.material, null as never);
    }
  };
  const footprint = (water: WaterSurface) => {
    const m = water.patch.matrixWorld.elements;
    return [m[12] - (PATCH_SIZE / 2) * m[0], m[14] - (PATCH_SIZE / 2) * m[10], m[12] + (PATCH_SIZE / 2) * m[0], m[14] + (PATCH_SIZE / 2) * m[10]];
  };
  // The lineup, a jump across the tank, the Lab's overview high above, straight down, a free camera far off the grid,
  // a turn on the spot, and a respawn at the beach.
  const poses: [[number, number, number], [number, number, number]][] = [
    [[-50, 2, -260], [-20, 0, -264]],
    [[120, 3, -900], [150, 0, -880]],
    [[20, 16, -166], [-50, 0, -300]],
    [[0, 60, -500], [0, 0, -500.001]],
    [[-900, 120, 400], [-50, 0, -300]],
    [[-50, 2, -260], [-80, 0, -230]],
    [[0, 4, -560], [0, 0, -600]],
  ];

  it('discards it exactly under the patch as drawn, in every render and from every camera, whichever draws first', () => {
    const water = new WaterSurface(cubicTank());
    water.setLook('rich');
    water.update();
    expect(water.patch.frustumCulled).toBe(false);
    const camera = new PerspectiveCamera(52, 4 / 3, 0.1, 3000);
    for (const patchFirst of [false, true]) {
      for (const [eye, target] of poses) {
        camera.position.set(...eye);
        camera.lookAt(...target);
        draw(water, camera, patchFirst);
        const rect = water.materialUniforms.waterPatchRect.value as Vector4;
        expect(water.materialUniforms.waterPatchActive.value).toBe(1);
        footprint(water).forEach((value, k) => expect(value).toBeCloseTo(rect.toArray()[k], 6));
        expect(water.patch.matrixWorld.elements[13]).toBe(0);
      }
    }
  });

  it('never discards where no patch draws: Classic, a hidden patch, a camera that leaves it out', () => {
    const water = new WaterSurface(cubicTank());
    water.setLook('rich');
    water.update();
    const camera = new PerspectiveCamera(52, 4 / 3, 0.1, 3000);
    camera.position.set(-50, 2, -260);
    camera.lookAt(-20, 0, -264);
    draw(water, camera, false);
    expect(water.materialUniforms.waterPatchActive.value).toBe(1);
    water.patch.visible = false;
    draw(water, camera, false);
    expect(water.materialUniforms.waterPatchActive.value).toBe(0);
    water.patch.visible = true;
    water.patch.layers.set(3);
    draw(water, camera, false);
    expect(water.materialUniforms.waterPatchActive.value).toBe(0);
    water.patch.layers.set(0);
    water.setLook('classic');
    draw(water, camera, false);
    expect(water.materialUniforms.waterPatchActive.value).toBe(0);
  });
});
