import { readFileSync } from 'node:fs';
import { MeshPhysicalMaterial, PerspectiveCamera, ShaderLib, type Material, type WebGLProgramParametersWithUniforms } from 'three';
import { afterEach, describe, expect, it } from 'vitest';
import { EdgeBand } from '../EdgeBand';
import { FarFieldOcean } from '../FarFieldOcean';
import { BeachReflection } from '../BeachReflection';
import { SpotSeabed } from '../SpotSeabed';
import { WaterSurface, type SurfaceSource } from '../WaterSurface';
import { setBedFade } from './bedFade';
import { setFarWater } from './farWater';
import { setMapEdge } from './mapEdge';
import { keepCompiledUniforms } from './keptUniforms';
import { LOOK_SWITCH_NAMES, applyLookSwitches, setLookSwitch } from './lookSwitches';
import { PoolWave } from '../../wave/pool/PoolWave';

type Uniforms = Record<string, { value: unknown }>;

/** One compile as three runs it for a new program: fresh uniforms, the material's `onBeforeCompile`, its key. */
function compile(material: Material) {
  const shader = { uniforms: {} as Uniforms, vertexShader: ShaderLib.physical.vertexShader, fragmentShader: ShaderLib.physical.fragmentShader };
  material.onBeforeCompile(shader as unknown as WebGLProgramParametersWithUniforms, undefined as never);
  return { uniforms: shader.uniforms, vertex: shader.vertexShader, fragment: shader.fragmentShader, key: material.customProgramCacheKey() };
}

/** The uniforms a program declares (`uniform <type> <name>`). */
function declared(text: string): Set<string> {
  return new Set([...text.matchAll(/\buniform\s+\w+\s+(\w+)/g)].map((m) => m[1]));
}

/**
 * Three's rule (`WebGLRenderer.getProgram`): a cached program brought back takes the uniforms of the material's last
 * compile. Every uniform the `on` program's own compile handed it, and that it declares, must be in the `last` compile's
 * object, as the same object (so its value is the one the game keeps up to date).
 */
function missing(on: ReturnType<typeof compile>, last: ReturnType<typeof compile>): string[] {
  const names = declared(`${on.vertex}\n${on.fragment}`);
  return Object.keys(on.uniforms).filter((name) => names.has(name) && last.uniforms[name] !== on.uniforms[name]);
}

const grid = { xMin: -20, zMin: -40, spacing: 1, nx: 41, nz: 31 };
const source: SurfaceSource = { grid, time: 0, bedRevision: 0, write: () => {}, writeBed: () => {}, cubic: true, writeAeration: () => {}, writeFlow: () => {} };

describe('keepCompiledUniforms (round uniform-keep): a cached program finds its own uniforms', () => {
  afterEach(() => {
    applyLookSwitches(undefined);
    setBedFade('off');
    setFarWater('off');
  });

  it('hands each compile every uniform an earlier compile was handed, and changes nothing else', () => {
    const own = { a: { value: 1 } }, extra = { b: { value: 2 } };
    let on = true;
    const material = new MeshPhysicalMaterial();
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, own);
      if (on) { Object.assign(shader.uniforms, extra); shader.fragmentShader = `uniform float b;\n${shader.fragmentShader}`; }
    };
    material.customProgramCacheKey = () => (on ? 'on' : 'off');
    const bare = new MeshPhysicalMaterial();
    bare.onBeforeCompile = material.onBeforeCompile;
    keepCompiledUniforms(material);
    const first = compile(material);
    on = false;
    const off = compile(material);
    expect(off.uniforms.b).toBe(extra.b);
    expect(missing(first, off)).toEqual([]);
    // The texts and keys are the bare material's.
    on = true;
    expect({ ...compile(material), uniforms: 0 }).toEqual({ ...compile(bare), key: 'on', uniforms: 0 });
    on = false;
    expect(compile(material).fragment).toBe(compile(bare).fragment);
    // A newer compile's object wins for a name both hand.
    const newer = { a: { value: 3 } };
    material.onBeforeCompile = ((before) => (shader: WebGLProgramParametersWithUniforms, renderer: never) => { before(shader, renderer); Object.assign(shader.uniforms, newer); })(material.onBeforeCompile.bind(material));
    expect(compile(material).uniforms.a).toBe(newer.a);
  });

  it('on, off, on again: the water\'s switches that add uniforms keep them bound, on the tank, the band and the fallback', () => {
    const switches: Array<[string, (on: boolean) => void]> = [
      ['waterGlow', (on) => setLookSwitch('waterGlow', on)],
      ['bedDetail', (on) => setLookSwitch('bedDetail', on)],
      ['tubeShade', (on) => setLookSwitch('tubeShade', on)],
      ['bedFade', (on) => setBedFade(on ? 'flat' : 'off')],
      ['farWater', (on) => setFarWater(on ? 'band' : 'off')],
    ];
    const far = new FarFieldOcean();
    for (const [name, set] of switches) {
      const water = new WaterSurface(source);
      water.setLook('rich');
      const band = new EdgeBand(water, far);
      const sync = () => (band as unknown as { sync(): void }).sync();
      water.setBarrelScreenFallback(true);
      const fallback = water.barrelFallback;
      const materials: Array<[string, Material]> = [['tank', water.mesh.material], ['band', band.mesh.material]];
      if (fallback) materials.push(['fallback', fallback.material]);
      set(true);
      sync();
      const on = materials.map(([, m]) => compile(m));
      set(false);
      sync();
      const off = materials.map(([, m]) => compile(m));
      materials.forEach(([which], k) => {
        expect(off[k].key, `${name} ${which}`).not.toBe(on[k].key);
        // The switch's program, brought back from the cache, takes the off compile's uniforms: its own are there.
        expect(missing(on[k], off[k]), `${name} ${which}`).toEqual([]);
      });
      set(true);
      sync();
      const again = materials.map(([, m]) => compile(m));
      materials.forEach(([which], k) => {
        expect(again[k].key, `${name} ${which}`).toBe(on[k].key);
        expect(again[k].fragment, `${name} ${which}`).toBe(on[k].fragment);
        expect(missing(on[k], again[k]), `${name} ${which}`).toEqual([]);
        expect(missing(off[k], again[k]), `${name} ${which}`).toEqual([]);
      });
      band.dispose();
      water.dispose();
    }
    // The look itself: a Rich program brought back after a Classic compile.
    const water = new WaterSurface(source);
    water.setLook('rich');
    const rich = compile(water.mesh.material);
    water.setLook('classic');
    const classic = compile(water.mesh.material);
    expect(missing(rich, classic)).toEqual([]);
    water.dispose();
    far.dispose();
  });

  // 2026-12-24: at Low (Classic) the last compile handed the pool's empty list under the tube shade's name. Back at High the
  // Canyon's cached program read it, three threw while sending it, and no picture was drawn again.
  it('Classic and back, with every look switch of the Canyon on, before and after a visit to the pool: the same lists, none empty', () => {
    for (const name of LOOK_SWITCH_NAMES) setLookSwitch(name, true);
    const far = new FarFieldOcean();
    const water = new WaterSurface(source);
    const band = new EdgeBand(water, far);
    const camera = new PerspectiveCamera();
    const pool = new PoolWave({ x: 0, z: -130 }, 1.5);
    const looks = () => (['rich', 'classic'] as const).flatMap((look) => {
      water.setLook(look);
      return [compile(water.mesh.material), compile(band.mesh.material)];
    });
    const canyon = looks();
    water.setPoolWave(pool, 26, camera);
    const ridden = looks();
    water.setPoolWave(undefined);
    const again = looks();
    canyon.forEach((program, k) => {
      // The tank's compiles stand at the even places, the band's at the odd ones.
      const later = [...canyon, ...ridden, ...again].filter((_, n) => n % 2 === k % 2);
      for (const last of later) expect(missing(program, last)).toEqual([]);
      const names = declared(`${program.vertex}\n${program.fragment}`);
      expect(Object.keys(program.uniforms).filter((name) => names.has(name) && (program.uniforms[name].value as ArrayLike<unknown> | null)?.length === 0)).toEqual([]);
    });
    band.dispose();
    water.dispose();
    far.dispose();
  });

  // Main 61b39246's beach (merged into his build's candidate, 2026-12-13): the tank's footfall ripples under the beach
  // route, and the sand's wet-sand reflection of the walker (the beach route, High and Ultra). Both sets are added only
  // on that route, and both materials are wrapped already: their programs keep their own after a compile without them.
  // Since main d25c6e86 the shoreline is a mode: the beach walk is 'walk' (a ride at the Canyon or the beach is 'surf').
  it('the beach route: the tank\'s footfall ripples and the seabed\'s walker reflection stay bound', () => {
    const water = new WaterSurface(source);
    water.setLook('rich');
    water.setBeachShoreline('walk');
    const shore = compile(water.mesh.material);
    expect(Object.keys(shore.uniforms)).toContain('beachSteps');
    water.setBeachShoreline(false);
    const sea = compile(water.mesh.material);
    expect(sea.key).not.toBe(shore.key);
    expect(missing(shore, sea)).toEqual([]);
    water.setBeachShoreline('walk');
    expect(missing(shore, compile(water.mesh.material))).toEqual([]);

    // His address: the caustic sun and the natural map edge on, the Canyon's sand texture over the wet sand.
    setLookSwitch('causticSun', true);
    setMapEdge('natural');
    const seabed = new SpotSeabed();
    seabed.setDepthOnGrid(() => 2, [0, 1], [0, 1], (x) => x);
    seabed.useSandTexture(true, 0);
    seabed.useCaustics(water.causticUniforms, water.causticSource as never);
    const reflection = new BeachReflection(256, []);
    seabed.useBeachReflection(reflection);
    const walker = compile(seabed.mesh.material);
    expect(walker.key).toContain('-walker');
    expect(Object.keys(walker.uniforms)).toContain('beachMirror');
    seabed.useBeachReflection(undefined);
    const plain = compile(seabed.mesh.material);
    expect(plain.key).not.toBe(walker.key);
    expect(missing(walker, plain)).toEqual([]);
    // Its samplers, all those declared (an upper bound on the active ones), within a unit budget of 16.
    const samplers = new Set([...`${walker.vertex}\n${walker.fragment}`.matchAll(/\buniform\s+(?:\w+\s+)?sampler2D\s+(\w+)/g)].map((m) => m[1]));
    expect(samplers.size).toBeLessThanOrEqual(16);
    reflection.dispose();
    setMapEdge('off');
    water.dispose();
  });

  it('wraps every material whose compile adds uniforms under a switch', () => {
    const sites: Record<string, number> = {
      'src/scene/WaterSurface.ts': 2, 'src/scene/EdgeBand.ts': 1, 'src/scene/SpotSeabed.ts': 2, 'src/scene/FarFieldOcean.ts': 1,
      'src/scene/barrel/SweptBarrelMesh.ts': 1, 'src/scene/RollerFrontMesh.ts': 1, 'src/scene/SpillingCurlMesh.ts': 1,
      'src/scene/LipSheetMesh.ts': 2, 'src/scene/SpraySheetMesh.ts': 1, 'src/scene/water/hazeLand.ts': 1,
    };
    for (const [file, count] of Object.entries(sites)) {
      expect(readFileSync(file, 'utf8').match(/^\s+keepCompiledUniforms\(/gm), file).toHaveLength(count);
    }
  });
});
