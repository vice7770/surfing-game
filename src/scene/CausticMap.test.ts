import { DataTexture, Vector2, Vector3, Vector4 } from 'three';
import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it } from 'vitest';
import { CAUSTIC_SUN_BED_LIGHT, CAUSTIC_TEXEL, CAUSTIC_WINDOW, CausticMap, causticSunBlurRadius, causticLookupPars, causticSunShare, createCausticUniforms, withCausticSun } from './CausticMap';
import { waterBodyFragment, waterOpticsPars } from './waterOptics';
import { withRockBed } from './water/rockBed';
import { setLookSwitch } from './water/lookSwitches';

describe('caustic map', () => {
  it('refracts the drawn surface, chop included, and reads back as 1 where it has not drawn', () => {
    const texture = new DataTexture(new Float32Array(8), 2, 2);
    const source = {
      waterTime: { value: 0 }, waterChop: { value: 0.25 }, waterSurface: { value: texture }, waterBed: { value: texture },
      waterGrid: { value: new Vector4(0, 0, 1, 0) }, waterGridSize: { value: new Vector2(2, 2) }, waterSunDirection: { value: new Vector3(0, 1, 0) },
    };
    const uniforms = createCausticUniforms();
    const map = new CausticMap(source, uniforms);
    const material = (map as unknown as { mesh: { material: { vertexShader: string; fragmentShader: string; uniforms: Record<string, unknown> } } }).mesh.material;
    expect(material.vertexShader).toContain('waterChopSlope( xz, waterTime )');
    expect(material.vertexShader).toContain('refract( incident, normal,');
    expect(material.fragmentShader).toContain('flatArea / max( litArea');
    expect(material.uniforms.causticDomain).toBe(uniforms.causticDomain);
    expect(uniforms.causticStrength.value).toBe(0);
    expect(causticLookupPars).toContain('if ( causticStrength <= 0.0 ) return 1.0;');
    expect(CAUSTIC_WINDOW).toBeGreaterThan(20);
    map.disable();
    map.dispose();
  });

  it('lights dry land and the thinnest water as flat water: never dark at the water’s edge (the shoreline fix)', () => {
    const texture = new DataTexture(new Float32Array(8), 2, 2);
    const source = {
      waterTime: { value: 0 }, waterChop: { value: 0.25 }, waterSurface: { value: texture }, waterBed: { value: texture },
      waterGrid: { value: new Vector4(0, 0, 1, 0) }, waterGridSize: { value: new Vector2(2, 2) }, waterSunDirection: { value: new Vector3(0, 1, 0) },
    };
    const map = new CausticMap(source);
    const { vertexShader, fragmentShader } = (map as unknown as { mesh: { material: { vertexShader: string; fragmentShader: string } } }).mesh.material;
    // Only the sun gates the light; a dry patch (no depth to cross) lands on itself, so its area ratio is exactly 1.
    expect(vertexShader).toContain('vSunlit = incident.y < 0.0 ? 1.0 : 0.0;');
    expect(vertexShader).toContain('float below = max( depth, 0.0 );');
    expect(vertexShader).not.toMatch(/depth > 0\.0?2/);
    expect(fragmentShader).toContain('vSunlit * flatArea / max( litArea');
    map.dispose();
  });

  describe("with the sun's share (round G4, `?causticSun=on`)", () => {
    afterEach(() => setLookSwitch('causticSun', false));
    const source = () => {
      const texture = new DataTexture(new Float32Array(8), 2, 2);
      return {
        waterTime: { value: 0 }, waterChop: { value: 0.25 }, waterSurface: { value: texture }, waterBed: { value: texture },
        waterGrid: { value: new Vector4(0, 0, 1, 0) }, waterGridSize: { value: new Vector2(2, 2) }, waterSunDirection: { value: new Vector3(0, 1, 0) },
      };
    };
    const shaders = (map: CausticMap) => (map as unknown as { mesh: { material: { vertexShader: string; fragmentShader: string } } }).mesh.material;

    it('weighs the rays into a second channel only when on, and keeps the first', () => {
      const map = new CausticMap(source());
      const off = { ...shaders(map) };
      expect(off.vertexShader).not.toContain('vWeight');
      expect(off.fragmentShader).not.toContain('vWeight');
      setLookSwitch('causticSun', true);
      const on = shaders(map);
      expect(on.vertexShader).toContain('vWeight = vSunlit * mix( 1.0, sunCos > 0.0 ? causticTransmission( sunCos ) / sunFlat : 0.0, smoothstep( 0.02, 0.15, below ) );');
      expect(on.fragmentShader).toContain('gl_FragColor = vec4( vSunlit * lit, vWeight * lit, 0.0, 1.0 );');
      setLookSwitch('causticSun', false);
      expect(shaders(map).vertexShader).toBe(off.vertexShader);
      expect(shaders(map).fragmentShader).toBe(off.fragmentShader);
      map.dispose();
    });

    it("takes the direct share of the bed's light from the sky's measured sun and sky (the advisor's table)", () => {
      const skies = JSON.parse(readFileSync('public/assets/skies/skies.json', 'utf8')).skies as { timeOfDay: string; sun: { direction: number[]; irradiance: number[] }; skyIrradiance: number }[];
      const share = (time: string) => {
        const sky = skies.find((entry) => entry.timeOfDay === time)!;
        return causticSunShare(sky.sun.irradiance, [sky.skyIrradiance, sky.skyIrradiance, sky.skyIrradiance], sky.sun.direction[1]).toArray().map((v) => +v.toFixed(3));
      };
      // Dawn 0.0007/0.0001/0; sunset 0.14/0.05/0.003; midday 0.66/0.66/0.64 (advisor-caustics.md §2).
      expect(share('dawn')[0]).toBeLessThan(0.002);
      expect(share('dawn')[1]).toBeLessThan(0.001);
      expect(share('sunset')).toEqual([expect.closeTo(0.14, 2), expect.closeTo(0.05, 2), expect.closeTo(0.003, 3)]);
      expect(share('midday')).toEqual([expect.closeTo(0.66, 2), expect.closeTo(0.66, 2), expect.closeTo(0.64, 2)]);
      expect(causticSunShare([1, 1, 1], [1, 1, 1], -0.1).toArray()).toEqual([0, 0, 0]);
    });

    it('updates the share each frame from the water\'s own sun', () => {
      const water = source();
      const uniforms = createCausticUniforms();
      const map = new CausticMap(water, uniforms);
      const renderer = { getRenderTarget: () => null, getClearColor: () => undefined, getClearAlpha: () => 1, setRenderTarget: () => {}, setClearColor: () => {}, clear: () => {}, render: () => {}, toneMapping: 0 };
      map.setSkyLight([4, 4, 4], 1.6);
      map.render(renderer as never, 0, 0);
      expect(uniforms.causticSunShare.value.toArray()).toEqual([1, 1, 1]);
      setLookSwitch('causticSun', true);
      water.waterSunDirection.value.set(0, Math.sin(0.1), Math.cos(0.1));
      map.render(renderer as never, 0, 0);
      const low = uniforms.causticSunShare.value.x;
      water.waterSunDirection.value.set(0, Math.sin(0.8), Math.cos(0.8));
      map.render(renderer as never, 0, 0);
      expect(low).toBeLessThan(0.15);
      expect(uniforms.causticSunShare.value.x).toBeGreaterThan(0.6);
      map.dispose();
    });
  });

  it("copies the bed's term as the program has it: the rock's albedo carries into the vec3 overload", () => {
    const shader = {
      vertexShader: 'void main() {\nvWaterDepth = max( 0.0, h - waterBedAt( xz ) );\n}',
      fragmentShader: `#include <common>\n${waterOpticsPars}\n${causticLookupPars}\n${waterBodyFragment(false, true)}`,
    };
    withRockBed(shader, { surface: 'h', xz: 'xz' });
    const fragment = withCausticSun(shader.fragmentShader);
    expect(fragment.split('mix( waterBedAlbedo, waterRockAlbedo, vWaterRock ) * bedLight * reach')).toHaveLength(3);
    expect(fragment).toContain('vec3 waterBodyReflectanceLit( float depth, float viewCosine, float sunCosine, vec3 bedLight )');
    expect(fragment).toContain(`${CAUSTIC_SUN_BED_LIGHT} );`);
  });
  it("blurs the sun channel by the chop's smear of a low sun (round G5b): about 0.5 m at 3 m and 6 deg, skipped high", () => {
    const sine = (deg: number) => Math.sin((deg * Math.PI) / 180);
    expect(causticSunBlurRadius(sine(6), 3)).toBeGreaterThan(0.45);
    expect(causticSunBlurRadius(sine(6), 3)).toBeLessThan(0.52);
    expect(causticSunBlurRadius(sine(48), 3)).toBeGreaterThan(0.09);
    expect(causticSunBlurRadius(sine(48), 3)).toBeLessThan(0.13);
    // A high sun over a metre of water: under half a texel, so the map is read once.
    expect(causticSunBlurRadius(sine(48), 1)).toBeLessThan(0.5 * CAUSTIC_TEXEL);
    // Overhead, a tilt of the surface still turns the refracted ray by (1 - 1/n) of it.
    expect(causticSunBlurRadius(1, 3)).toBeCloseTo(0.08 * 3 * (1 - 1 / 1.333), 6);
    expect(causticSunBlurRadius(sine(6), 0)).toBe(0);
    // It falls as the sun climbs.
    let last = Infinity;
    for (const deg of [2, 6, 15, 30, 48, 70]) {
      const r = causticSunBlurRadius(sine(deg), 2);
      expect(r).toBeLessThan(last);
      last = r;
    }
    const shader = {
      vertexShader: 'void main() {\nvWaterDepth = max( 0.0, h - waterBedAt( xz ) );\n}',
      fragmentShader: `#include <common>\n${waterOpticsPars}\n${causticLookupPars}\n${waterBodyFragment(false, true)}`,
    };
    const fragment = withCausticSun(shader.fragmentShader);
    expect(fragment).toContain('?causticSun=on (round G5b)');
    expect(fragment).toContain('causticSunBlurAt( uv, causticSunRadius( depth, sunCosine ) )');
    expect(fragment).toContain(`if ( radius < ${(0.5 * CAUSTIC_TEXEL).toFixed(6)} ) return c;`);
    expect(fragment).toContain('0.0800 * depth');
    expect(fragment).not.toContain('causticSunLightAt( waterBedXZ ) ');
  });
});
