import { ShaderLib, type Material, type WebGLProgramParametersWithUniforms } from 'three';
import { afterEach, describe, expect, it } from 'vitest';
import { EdgeBand } from '../EdgeBand';
import { FarFieldOcean } from '../FarFieldOcean';
import { WaterSurface, type SurfaceSource } from '../WaterSurface';
import { steepLook } from './steepGlsl';
import { setSteadyMedium, setSteadyMediumWanted, steadyMedium } from './steadyMedium';

const grid = { xMin: 0, zMin: 0, spacing: 1, nx: 8, nz: 8 };
const source: SurfaceSource = { grid, time: 0, bedRevision: 0, write: () => {}, writeBed: () => {}, cubic: true };
function compiled(material: Material): { vertex: string; fragment: string; key: string } {
  const shader = { uniforms: {}, vertexShader: ShaderLib.physical.vertexShader, fragmentShader: ShaderLib.physical.fragmentShader };
  material.onBeforeCompile(shader as unknown as WebGLProgramParametersWithUniforms, undefined as never);
  return { vertex: shader.vertexShader, fragment: shader.fragmentShader, key: material.customProgramCacheKey() };
}
const PIXEL = 'waterCarvedCubic( vWaterWorld.xz )';

describe('`?steadyMedium=on`', () => {
  afterEach(() => setSteadyMedium(false));

  it('is off without the address, whatever the level wants', () => {
    expect(steadyMedium.on).toBe(false);
    setSteadyMediumWanted(true);
    expect(steadyMedium.on).toBe(false);
  });

  it('takes the water\'s slope from the corners of the grid, on the surface as it was, and gives today\'s program back when it goes off', () => {
    const water = new WaterSurface(source);
    water.setLook('rich');
    const band = new EdgeBand(water, new FarFieldOcean());
    const today = [compiled(water.mesh.material), compiled(band.mesh.material)];
    const { version } = water.mesh.material;
    setSteadyMedium(true);
    expect(water.mesh.material.version).toBeGreaterThan(version);
    const [steady, edge] = [compiled(water.mesh.material), compiled(band.mesh.material)];
    for (const { fragment } of today) expect(fragment).toContain(PIXEL);
    for (const { vertex, fragment } of [steady, edge]) {
      expect(fragment).not.toContain(PIXEL);
      expect(fragment).toContain('vec3 waterSurfaceSample = vec3( 0.0, vWaterSurfaceSlope );');
      expect(vertex).toContain('varying vec2 vWaterSurfaceSlope;');
      expect(vertex).toContain('vWaterSurfaceSlope = waterCubicSample.yz;');
      expect(vertex).toContain('waterCarvedCubic( waterXZ )');
    }
    // Past the edge the band's own slope, a mix of the mirror and the far sea.
    expect(edge.vertex).toContain('vWaterSurfaceSlope = waterBandSlope;');
    expect(steady.key).not.toBe(today[0].key);
    setSteadyMedium(false);
    expect([compiled(water.mesh.material), compiled(band.mesh.material)]).toEqual(today);
  });

  it('keeps the steep wall\'s own slope on both parts of its strip', () => {
    steepLook.on = true;
    try {
      setSteadyMedium(true);
      const water = new WaterSurface({ ...source, writeSteep: (into) => into.fill(0) });
      water.setLook('rich');
      water.setBeachShoreline('surf');
      water.update();
      // See-through, and solid in deep water.
      const strip = water['strip']!;
      for (const wall of [strip.mesh.material[0], strip['solid']!.material].map(compiled)) {
        expect(wall.key).toContain('-steady');
        expect(wall.fragment).toContain('vec2 steepSlope = waterSurfaceSample.yz;');
        expect(wall.fragment).toContain('- vSteepNormal.xz / max( 0.05, vSteepNormal.y ), vSteepWeight );');
        expect(wall.fragment).not.toContain(PIXEL);
      }
    } finally { steepLook.on = false; }
  });

  it('leaves Classic water alone', () => {
    const water = new WaterSurface(source);
    const today = compiled(water.mesh.material);
    setSteadyMedium(true);
    expect(compiled(water.mesh.material)).toEqual(today);
  });
});
