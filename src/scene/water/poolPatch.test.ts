import { type BufferAttribute, PerspectiveCamera, ShaderLib, type Vector4, type WebGLProgramParametersWithUniforms } from 'three';
import { describe, expect, it } from 'vitest';
import { surfZoneConfigFor } from '../../game/PhysicalMode';
import { physicalSettingsFor } from '../../game/SurfConditions';
import { SurfZoneSimulation } from '../../wave/SurfZoneSimulation';
import { POOL_CURL_ROWS } from '../../wave/pool/PoolCurtain';
import { POOL_STRAIGHT_EDGE_HEIGHT, regularSignificantHeight } from '../../wave/poolSizes';
import { PoolWave } from '../../wave/pool/PoolWave';
import { WaterSurface, type SurfaceSource } from '../WaterSurface';
import { updatePoolShade } from './poolShade';
import { POOL_PATCH_SIZE, PoolPatch } from './poolPatch';

// CPU mirror of the triangles in createPatchGeometry. Only the interior, beyond the skirt blend.
function heightAt(patch: Pick<PoolPatch, 'geometry' | 'rect'>, x: number, z: number) {
  const pos = patch.geometry.getAttribute('position');
  // The first triangle joins nodes 0, side and 1.
  const side = patch.geometry.getIndex()!.getX(1);
  const index = (distance: number) => {
    const value = distance - POOL_PATCH_SIZE / 2;
    let lo = 0, hi = side - 1;
    while (hi > lo + 1) {
      const mid = (lo + hi) >> 1;
      if (pos.getX(mid) <= value) lo = mid;
      else hi = mid;
    }
    return lo + (value - pos.getX(lo)) / (pos.getX(hi) - pos.getX(lo));
  };
  const gx = index(x - patch.rect!.x0), gz = index(z - patch.rect!.z0);
  const u = gx - Math.floor(gx), v = gz - Math.floor(gz);
  const a = Math.floor(gz) * side + Math.floor(gx);
  if (u + v <= 1) return (1 - u - v) * pos.getY(a) + v * pos.getY(a + side) + u * pos.getY(a + 1);
  return (u + v - 1) * pos.getY(a + side + 1) + (1 - u) * pos.getY(a + side) + (1 - v) * pos.getY(a + 1);
}

describe('the peeling pool Rich patch', () => {
  const source: SurfaceSource = {
    grid: { xMin: -120, zMin: -240, spacing: 1, nx: 241, nz: 240 }, time: 0, bedRevision: 0,
    write: () => {}, writeBed: () => {}, writeAeration: () => {}, cubic: true,
  };

  it.each(['small', 'big'] as const)('meets the %s lip and follows the physics face to 2 cm', (swell) => {
    const settings = { ...physicalSettingsFor('pool', {
      swell: 'big', waves: 'peeling', time: 'midday', tide: 'mid', wind: 'calm',
    }, { stage: 2, compute: 'cpu' }), significantHeight: regularSignificantHeight(POOL_STRAIGHT_EDGE_HEIGHT[swell]) };
    const sim = new SurfZoneSimulation(surfZoneConfigFor(settings, 1, false));
    const wave = sim.poolWave!;
    const patch = new PoolPatch(wave);
    const points = new Float32Array(8192 * 4);
    const triangles = new Uint32Array(16384 * 3);
    let roots = 0, samples = 0, low = Infinity, high = -Infinity, worst = 0;
    // Include the approach, full throw and collapse farther down the tank.
    for (let frame = 0; frame < 42; frame++) {
      if (frame >= 24 && frame % 6 === 0) sim.solver.time = 22 + (frame - 24) / 3;
      sim.step(1 / 60);
      const count = wave.curtain.writeSheet(points, triangles).points;
      // Focus on one open train, excluding the transition to distant water.
      const offset = (Math.floor(count / POOL_CURL_ROWS / 2) * POOL_CURL_ROWS + POOL_CURL_ROWS - 1) * 4;
      const x0 = Math.round(points[offset] - POOL_PATCH_SIZE / 2);
      const z0 = Math.round(points[offset + 2] - POOL_PATCH_SIZE / 2);
      patch.update(sim.solver.time, { x0, z0, x1: x0 + POOL_PATCH_SIZE, z1: z0 + POOL_PATCH_SIZE });
      for (let k = POOL_CURL_ROWS - 1; k < count; k += POOL_CURL_ROWS) {
        const x = points[4 * k], y = points[4 * k + 1], z = points[4 * k + 2];
        if (x < x0 + 3 || x > x0 + POOL_PATCH_SIZE - 3 || z < z0 + 3 || z > z0 + POOL_PATCH_SIZE - 8) continue;
        // The root stays wet even while the cavity is closing.
        expect(Math.abs(wave.surfaceAt(x, z) - y)).toBeLessThan(0.0001);
        const root = heightAt(patch, x, z) - y;
        low = Math.min(low, root);
        high = Math.max(high, root);
        roots++;
        const prev = 4 * (k - POOL_CURL_ROWS);
        if (prev >= 0 && x - points[prev] < 0.25 && Math.abs(z - points[prev + 2]) < 0.5 &&
          Math.abs(wave.surfaceAt(points[prev], points[prev + 2]) - points[prev + 1]) < 0.0001) {
          for (const f of [0.25, 0.5, 0.75]) {
            const seam = heightAt(patch, x + f * (points[prev] - x), z + f * (points[prev + 2] - z)) -
              (y + f * (points[prev + 1] - y));
            low = Math.min(low, seam);
            high = Math.max(high, seam);
          }
        }
        for (let j = -10; j <= 170; j++) {
          const at = z + j * 0.025;
          worst = Math.max(worst, Math.abs(heightAt(patch, x, at) - wave.surfaceAt(x, at)));
          samples++;
        }
      }
    }
    expect(samples).toBeGreaterThan(50_000);
    expect(roots).toBeGreaterThan(300);
    expect(low).toBeGreaterThan(0);
    expect(high).toBeLessThan(0.018);
    expect(worst).toBeLessThan(0.02);
    patch.geometry.dispose();
  });

  it.each([1.5, 1.8])('resolves the %s m crest from the overview and from a distant paddler', (height) => {
    const water = new WaterSurface(source);
    water.setLook('rich');
    const wave = new PoolWave({ x: 0, z: -130 }, height);
    const camera = new PerspectiveCamera();
    for (const [x, y, z] of [[-70, 16, -35], [-5, 3.5, -90]]) {
      camera.position.set(x, y, z);
      camera.lookAt(0, 0, -130);
      water.setPoolWave(wave, 26.5, camera);
      const mesh = water.patch;
      mesh.onBeforeRender(null as never, null as never, camera, mesh.geometry, mesh.material, null as never);
      const box = water.materialUniforms.waterPatchRect.value as Vector4;
      const rect = { x0: box.x, z0: box.y, x1: box.z, z1: box.w };
      // The entire advancing shoulder must be inside the fully analytic area.
      expect(rect.x0 + 2.5).toBeLessThan(-15);
      expect(rect.x1 - 2.5).toBeGreaterThan(5);
      expect(rect.z0 + 2.5).toBeLessThan(-125);
      expect(rect.z1 - 2.5).toBeGreaterThan(-112);
      let worst = 0;
      for (let x = -15; x <= 5; x += 0.125) {
        let crest = -Infinity, drawn = -Infinity;
        for (let z = -125; z <= -112; z += 0.0625) {
          crest = Math.max(crest, wave.surfaceAt(x, z));
          drawn = Math.max(drawn, heightAt({ geometry: mesh.geometry, rect }, x, z));
        }
        worst = Math.max(worst, Math.abs(drawn - crest));
      }
      expect(worst).toBeLessThan(0.03);
    }
    water.dispose();
  });

  it('uses the actual view, caches still frames and restores the original programs when leaving', () => {
    const water = new WaterSurface(source);
    water.setLook('rich');
    const material = water.mesh.material;
    const compile = (uniforms: Record<string, unknown> = {}) => {
      const shader = { vertexShader: ShaderLib.physical.vertexShader, fragmentShader: ShaderLib.physical.fragmentShader, uniforms };
      material.onBeforeCompile(shader as unknown as WebGLProgramParametersWithUniforms, undefined as never);
      return [material.customProgramCacheKey(), shader.vertexShader, shader.fragmentShader];
    };
    const uniforms: Record<string, unknown> = {};
    const initial = compile(uniforms);
    const camera = new PerspectiveCamera();
    camera.position.set(0, 3, -120);
    const wave = new PoolWave({ x: 0, z: -130 }, 1.8);
    water.setPoolWave(wave, 26, camera);
    const [key, vertex, fragment] = compile();
    // Even a program cached on an earlier visit points at the current lip.
    const tips = uniforms.poolShadeTips as { value: Float32Array };
    const lip = new Float32Array([0, 0.3, -120, 0.08, 0, 1, -122, 0.12]);
    updatePoolShade(wave, lip, 2, 4);
    const middle = tips.value.length / 2;
    expect(tips.value[middle]).toBe(-120);
    expect(tips.value[middle + 1]).toBeCloseTo(0.3);
    expect(tips.value[middle + 2]).toBe(-122);
    expect(tips.value[middle + 3]).toBeCloseTo(0.10);
    updatePoolShade(wave, lip, 0, 4);
    expect(tips.value[middle + 3]).toBe(-1);
    expect(key).not.toBe(initial[0]);
    expect(vertex).toContain('vec3( position.y, -normal.xz )');
    expect(water.patch.geometry.getAttribute('onPatch').getX(0)).toBe(2);
    expect(fragment).toContain('if ( vPatch > 1.5 ) waterSurfaceSample.yz = vWaterSurfaceSlope;');
    expect(fragment).toContain('directionalLightShadow.shadowIntensity * mix(');
    expect(fragment).toContain('poolScatter * waterFoamColor');
    expect(fragment).toContain('float poolWall =');
    expect(fragment).toContain('mix( 1.0, causticLightAt( waterBedXZ )');
    expect(initial[2]).not.toContain('mix( 1.0, causticLightAt( waterBedXZ )');
    expect(fragment).toContain('float poolScreen = vTubeShade.w');
    expect(fragment).toContain('float acrossGain =');
    expect(vertex).toContain('uniform vec4 poolRail[');
    expect(fragment).toContain('float railAir =');
    expect(initial[1]).not.toContain('poolRail');
    expect(initial[2]).not.toContain('vPoolWake');
    expect(initial[2]).not.toContain('poolWall');
    expect(initial[2]).not.toContain('poolScatter');
    expect(initial[2]).not.toContain('directionalLightShadow.shadowIntensity * mix(');
    const normal = water.patch.geometry.getAttribute('normal') as BufferAttribute;
    const before = normal.version;
    water.placePoolWave(camera);
    expect(normal.version).toBe(before);
    camera.position.x += 8;
    water.placePoolWave(camera);
    expect(normal.version).toBeGreaterThan(before);
    expect(fragment).toContain('float poolShade =');
    expect(fragment).toContain('tubeDim, poolShade');
    expect(fragment).not.toContain('tubeDim, vTubeShade.w');
    expect(fragment).toContain('vec2 poolSwirl');
    expect(fragment).toContain('vec2 c = waterRippleCov.yx;');
    expect(fragment).not.toContain('float waterLace = mix(');
    water.setVertexNormals(true);
    expect(compile()[2]).toContain('waterSurfaceSlope = vWaterSurfaceSlope;');
    water.setLook('classic');
    expect(compile()[1]).not.toContain('if ( onPatch > 1.5 )');
    water.setVertexNormals(false);
    water.setLook('rich');
    expect(compile()).toEqual([key, vertex, fragment]);
    water.setSource({ ...source });
    expect(compile()).toEqual(initial);
    water.dispose();
  });
});
