import { MeshStandardMaterial, ShaderLib, type Material, type ShaderMaterial, type WebGLProgramParametersWithUniforms } from 'three';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { POOL_BARREL_FACES } from '../../wave/pool';
import { PoolWave } from '../../wave/pool/PoolWave';
import { WaterSurface, type SurfaceSource } from '../WaterSurface';
import type { Point3 } from '../waterOptics';
import { sampleCubicSurface } from './cubicSurface';
import { setFaceLight } from './faceLight';
import { glitterMode, setGlitter } from './glitter';
import { applyLookSwitches } from './lookSwitches';
import { applyPoolLight } from './poolLight';
import { withPoolBelow, withPoolLayer, withPoolLimbs } from './poolUnder';
import { FACE_SEARCH, SeeThroughLayer, bendBehindFace, bendPoint, layerVertex, layerVertexSmooth, type DrawnWater } from './seeThrough';
import { applyWaterMoodConfig } from './waterMood';

const grid = { xMin: -60, zMin: -240, spacing: 1, nx: 161, nz: 241 };
const sea: SurfaceSource = { grid, time: 0, bedRevision: 0, write: () => {}, writeBed: () => {}, cubic: true, writeAeration: () => {}, writeFlow: () => {} };
const glitter = { ...glitterMode };

function compiled(material: Material) {
  const shader = { uniforms: {} as Record<string, unknown>, vertexShader: ShaderLib.physical.vertexShader, fragmentShader: ShaderLib.physical.fragmentShader };
  material.onBeforeCompile(shader as unknown as WebGLProgramParametersWithUniforms, undefined as never);
  return { vertex: shader.vertexShader, fragment: shader.fragmentShader };
}

describe('the surfer and the board seen through the wall of the Peeling tube (`?poolSea=light`)', () => {
  beforeEach(() => {
    setFaceLight('midday');
    setGlitter({ on: true });
  });
  afterEach(() => {
    applyWaterMoodConfig(undefined);
    applyPoolLight(false);
    applyLookSwitches(undefined);
    setFaceLight('off');
    setGlitter(glitter);
  });

  it('shows a tail in the wall within a twentieth of a degree of the bent ray; by the metre-wide map and the water straight above it, it was over half a degree off', () => {
    const wave = new PoolWave({ x: 84.358, z: -200 }, POOL_BARREL_FACES.big), map = new Float32Array(2 * grid.nx * grid.nz);
    const apart = (eye: Point3, a: Point3, b: Point3) => {
      const [p, q] = [a, b].map((o) => { const v = [o.x - eye.x, o.y - eye.y, o.z - eye.z], l = Math.hypot(...v); return v.map((c) => c / l); });
      return (Math.asin(Math.min(1, Math.hypot(p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]))) * 180) / Math.PI;
    };
    let worst = 0, before = 0;
    // Two moments of the film's rides with the tail in the wall, and its cameras there.
    for (const { time, x, eye } of [{ time: 27.5, x: 80.5, eye: { x: 76.02, y: 0.6, z: -177.85 } }, { time: 27.8333, x: 79, eye: { x: 82.15, y: 0.44, z: -179.69 } }]) {
      const drawn: DrawnWater = (px, pz) => {
        const at = (dx: number, dz: number) => wave.surfaceAt(px + dx, pz + dz, time);
        return [at(0, 0), (at(0.125, 0) - at(-0.125, 0)) / 0.25, (at(0, 0.125) - at(0, -0.125)) / 0.25];
      };
      wave.time = time;
      wave.writeSurface(map, grid);
      let crest = 0, high = -Infinity;
      for (let z = -190; z < -175; z += 0.05) if (drawn(x, z)[0] > high) { high = drawn(x, z)[0]; crest = z; }
      expect(high).toBeGreaterThan(1);
      /** The exact ray: the shortest optical way from the point over a place of the face to the eye. */
      const entry = (point: Point3) => {
        const way = (px: number, pz: number) => {
          const y = drawn(px, pz)[0];
          return Math.hypot(eye.x - px, eye.y - y, eye.z - pz) + 1.333 * Math.hypot(point.x - px, point.y - y, point.z - pz);
        };
        let px = point.x, pz = point.z + 0.1, best = way(px, pz);
        for (let r = 0.1; r > 1e-6; r /= 2) for (let moved = true; moved;) {
          moved = false;
          for (const [a, b] of [[r, 0], [-r, 0], [0, r], [0, -r]]) if (way(px + a, pz + b) < best - 1e-13) { px += a; pz += b; best = way(px, pz); moved = true; }
        }
        return { x: px, y: drawn(px, pz)[0], z: pz };
      };
      // On the wall at three heights, and this far behind it, square to it.
      for (const share of [0.35, 0.55, 0.75]) for (const depth of [0.08, 0.2, 0.35]) {
        let z = crest;
        while (drawn(x, z)[0] > share * high) z += 0.01;
        const [y, sx, sz] = drawn(x, z), length = Math.hypot(sx, 1, sz), point = { x: x + (depth * sx) / length, y: y - depth / length, z: z + (depth * sz) / length };
        const exact = entry(point), { height, slopeX, slopeZ } = sampleCubicSurface(map, grid, point.x, point.z), up = Math.hypot(slopeX, 1, slopeZ), normal = { x: -slopeX / up, y: 1 / up, z: -slopeZ / up };
        worst = Math.max(worst, apart(eye, bendBehindFace(eye, point, drawn)!.point, exact));
        before = Math.max(before, apart(eye, bendPoint(eye, point, (height - point.y) * normal.y, normal).point, exact));
      }
    }
    expect(worst).toBeLessThan(0.05);
    expect(before).toBeGreaterThan(0.5);
  });

  it('gives the layer the drawn wave only while the tube is drawn with it, and its own program back anywhere else', () => {
    for (const smooth of [false, true]) {
      applyLookSwitches({ seeThrough: smooth ? 'smooth' : 'on' });
      applyWaterMoodConfig(undefined);
      const plain = smooth ? layerVertexSmooth : layerVertex;
      const water = new WaterSurface(sea), layer = new SeeThroughLayer(water.causticSource as never), skin = new MeshStandardMaterial();
      const drawn = () => (layer as unknown as { layerMaterial(source: Material, smooth: boolean): ShaderMaterial }).layerMaterial(skin, smooth);
      water.setLook('rich');
      const wave = new PoolWave({ x: 20, z: -140 }, POOL_BARREL_FACES.big);
      water.setPoolWave(wave, 26);
      expect(drawn().vertexShader).toBe(plain);
      applyWaterMoodConfig({ waterMood: 'bold' });
      // The Canyon's light without the pool's wave.
      water.setPoolWave(undefined);
      expect(drawn().vertexShader).toBe(plain);
      water.setPoolWave(wave, 26);
      const tube = drawn();
      expect(tube.vertexShader).toBe(withPoolLayer(plain, FACE_SEARCH));
      expect(tube.vertexShader).toContain('vec3 surface = poolCubic( world.xz );');
      expect(tube.vertexShader.indexOf('vec3 waterCubic(')).toBeLessThan(tube.vertexShader.indexOf('float poolHigh('));
      expect(tube.uniforms.poolLanes).toBe((water.causticSource as unknown as Record<string, unknown>).poolLanes);
      // The Classic look draws the map, not the wave.
      water.setLook('classic');
      water.setPoolWave(wave, 26);
      expect(drawn().vertexShader).toBe(plain);
      layer.dispose();
      water.dispose();
    }
  });

  it('lights what is seen through the wall once, and leaves the water, the Canyon and the day alone', () => {
    applyLookSwitches({ seeThrough: 'smooth', thinFoam: 'on' });
    const water = new WaterSurface(sea);
    water.useSeeThrough({});
    water.setLook('rich');
    const wave = new PoolWave({ x: 20, z: -140 }, POOL_BARREL_FACES.big);
    water.setPoolWave(wave, 26);
    expect(compiled(water.mesh.material).fragment).not.toContain('steepLimb');
    applyWaterMoodConfig({ waterMood: 'bold' });
    const { fragment } = compiled(water.mesh.material);
    expect(fragment).toContain('\n  steepLimb = cover * through * waterSeeThroughKnobs.x * colour;');
    // Where nothing is seen through the water, no light reads another value.
    for (const line of ['moodDirect = mix( moodDirect, vec3( waterSunDirection.y ), steepLimb );', 'iblIrradiance = mix( iblIrradiance,']) {
      expect(fragment.split(line), line).toHaveLength(2);
      expect(fragment.slice(0, fragment.indexOf(line))).toMatch(/if \( steepLimb\.x \+ steepLimb\.y \+ steepLimb\.z > 0\.0 \) $/);
    }
    // Lit already, or with nothing to see through it: as it is.
    expect(withPoolLimbs(fragment)).toBe(fragment);
    applyLookSwitches({ thinFoam: 'on' });
    expect(compiled(water.mesh.material).fragment).not.toContain('steepLimb');
    // The Canyon under the same light has its own switch for it.
    applyLookSwitches({ seeThrough: 'smooth', thinFoam: 'on' });
    water.setPoolWave(undefined);
    expect(compiled(water.mesh.material).fragment).not.toContain('steepLimb');
    water.dispose();
    expect(() => withPoolLimbs('waterSeeThroughProbe = vec4( seen, cover );')).toThrow('the foam\'s sun');
  });

  it('gives the surface seen from below the day\'s colours, and changes nothing on the side seen from above', () => {
    for (const [looks, foam] of [[{ seeThrough: 'smooth', thinFoam: 'on' }, true], [{ seeThrough: 'smooth', thinFoam: 'on' }, false], [{}, false]] as const) {
      applyLookSwitches(looks);
      applyWaterMoodConfig({ waterMood: 'bold' });
      const water = new WaterSurface(sea);
      water.useSeeThrough({});
      water.setLook('rich');
      const canyon = compiled(water.mesh.material).fragment;
      expect(canyon).not.toContain('poolSide');
      water.setPoolWave(new PoolWave({ x: 20, z: -140 }, POOL_BARREL_FACES.big), 26);
      water.setPoolFoam(foam);
      const { fragment } = compiled(water.mesh.material);
      const count = (piece: string) => fragment.split(piece).length - 1;
      expect(count('float poolSide = 1.0;')).toBe(1);
      expect(fragment.indexOf('poolSide = faceDirection;')).toBeLessThan(fragment.indexOf('waterBody = waterBodyReflectance'));
      // Every reading of the bed's light, and no other line, asks which side it is.
      expect(count('( poolSide < 0.0 ? 1.0 : mix( waterMoodShore.x,')).toBe(canyon.split('mix( waterMoodShore.x,').length - 1);
      // The live foam's lace mixes the water's colour a second time.
      expect(count('waterBody * ( faceDirection < 0.0 ? 2.0 : waterBodyGain )')).toBe(foam ? 2 : 1);
      expect(count('waterBody * waterBodyGain')).toBe(0);
      const last = fragment.slice(fragment.lastIndexOf('if ( faceDirection < 0.0 ) {'), fragment.indexOf('#include <lights_fragment_end>'));
      expect(last).toMatch(/^if \( faceDirection < 0\.0 \) \{\n {2}irradiance = PI \* vec3\([^;]+;\n {2}iblIrradiance = vec3\( 0\.0 \);\n {2}reflectedLight\.directDiffuse \*= 0\.300000;\n\}\n$/);
      water.dispose();
    }
    expect(() => withPoolBelow('void main() {}')).toThrow('from below');
  });
});
