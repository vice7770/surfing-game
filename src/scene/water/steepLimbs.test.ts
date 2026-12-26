import { ShaderLib, type Mesh, type MeshPhysicalMaterial, type WebGLProgramParametersWithUniforms } from 'three';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { FarFieldOcean } from '../FarFieldOcean';
import { EdgeBand } from '../EdgeBand';
import { WaterSurface, type SurfaceSource } from '../WaterSurface';
import { SPOT_OPTICS } from '../waterOptics';
import { setFaceLight } from './faceLight';
import { glitterMode, setGlitter } from './glitter';
import { applyLookSwitches } from './lookSwitches';
import { ON_STRIP, STEEP_MORE, STRIP_FLAG, steepLook } from './steepGlsl';
import { STEEP_LIMBS, withSteepLimbs } from './steepLimbs';
import { WATER_MOOD, applyWaterMoodConfig } from './waterMood';

const grid = { xMin: 0, zMin: 0, spacing: 1, nx: 8, nz: 8 };
const sea: SurfaceSource = { grid, time: 0, bedRevision: 0, write: () => {}, writeBed: () => {}, cubic: true, writeAeration: () => {}, writeFlow: () => {} };
const wall: SurfaceSource = { ...sea, writeSteep: (into) => into.fill(0) };
const glitter = { ...glitterMode };

/** What the wall's own program has where the water's rewrites ask whether this is the strip (`withSteepPart`); the sea's has `false`. */
const ON_WALL = `${STRIP_FLAG.toFixed(1)} > ${ON_STRIP}`;

/** The Rich water's fragment, of `wall` the strip's own program or the sea's beside it (`beside`), as the owner's game makes it: the live foam's lace, the thin foam, the big-wave light (`mood`) and the see-through layer (`seen`). */
function fragment(source: SurfaceSource, { mood = true, seen = true, edge = false, once = false, beside = false } = {}): string {
  applyWaterMoodConfig(mood ? { waterMood: 'bold', ...(once ? { limbLight: 'once' } : {}) } : undefined);
  applyLookSwitches(seen ? { seeThrough: 'smooth', thinFoam: 'on' } : { thinFoam: 'on' });
  steepLook.on = source === wall;
  const water = new WaterSurface(source);
  try {
    water.useSeeThrough({});
    water.setLook('rich');
    water.setOptics(SPOT_OPTICS.canyon);
    water.setFoamLace(true);
    const far = new FarFieldOcean();
    far.setLook('rich');
    const strip = beside ? undefined : (water.mesh.children.find(({ name }) => name === 'steep face') as Mesh | undefined)?.material as MeshPhysicalMaterial[] | undefined;
    const material = edge ? new EdgeBand(water, far).mesh.material : strip?.[0] ?? water.mesh.material;
    const shader = { uniforms: {}, vertexShader: ShaderLib.physical.vertexShader, fragmentShader: ShaderLib.physical.fragmentShader };
    material.onBeforeCompile(shader as unknown as WebGLProgramParametersWithUniforms, undefined as never);
    return shader.fragmentShader;
  } finally {
    steepLook.on = false;
    water.dispose();
  }
}

/** The text of the block that begins at the brace after `start`. */
function block(text: string, start: string): string {
  const from = text.indexOf('{', text.indexOf(start));
  let depth = 0;
  for (let k = from; k < text.length; k += 1) {
    if (text[k] === '{') depth += 1;
    else if (text[k] === '}' && (depth -= 1) === 0) return text.slice(from, k + 1);
  }
  throw new Error(`no block at ${start}`);
}

describe('the light on the steep face, and on what is seen through it', () => {
  beforeEach(() => {
    setFaceLight('midday');
    setGlitter({ on: true });
  });
  afterEach(() => {
    applyWaterMoodConfig(undefined);
    applyLookSwitches(undefined);
    setGlitter(glitter);
    setFaceLight('off');
  });

  it('is in no program without the strip, nor without the big-wave light', () => {
    for (const text of [fragment(sea), fragment(sea, { seen: false }), fragment(sea, { edge: true }), fragment(wall, { mood: false })]) expect(text).not.toMatch(/steepLimb|steepOpen|steepSun/);
  });

  it('stands behind the question whether this is the strip, wherever it changes a light', () => {
    const text = fragment(wall), on = `if ( ${ON_WALL}`;
    // Off the strip the two are 0 from their declaration on, and what reads them outside the question does nothing at 0.
    expect(text).toContain('vec3 steepLimb = vec3( 0.0 );\nfloat steepOpen = 0.0;');
    for (const line of ['steepLimb = cover * through', 'steepLimb = steepOpen * clamp(', 'steepOpen = vSteepWeight *', 'moodDirect = mix( moodDirect, vec3( waterSunDirection.y ), steepLimb );', 'steepSun = mix( steepSun,', 'iblIrradiance = mix( iblIrradiance,', 'steepMore *= 1.0 - steepLimb;']) {
      expect(text.split(line), line).toHaveLength(2);
      const before = text.slice(0, text.indexOf(line)), asked = before.lastIndexOf(on);
      expect(asked, line).toBeGreaterThan(0);
      const inside = before.slice(asked);
      expect(inside.split('{').length - inside.split('}').length, line).toBeGreaterThanOrEqual(inside.includes('{') ? 1 : 0);
      if (!inside.includes('{')) expect(inside).not.toContain(';');
    }
  });

  it('changes no light of the sea beside the wall: its program answers no wherever it is asked', () => {
    const text = fragment(wall, { beside: true });
    expect(text).toContain('vec3 steepLimb = vec3( 0.0 );\nfloat steepOpen = 0.0;');
    expect(text).not.toContain(ON_WALL);
    for (const line of ['steepLimb = cover * through', 'steepLimb = steepOpen * clamp(', 'steepOpen = vSteepWeight *']) {
      const before = text.slice(0, text.indexOf(line));
      expect(before.slice(before.lastIndexOf('if ( ')), line).toMatch(/^if \( false/);
    }
  });

  it('takes the shadow off by the drawn face\'s own slope, and off nothing but what lies on the wall', () => {
    const text = fragment(wall);
    expect(text).toContain(`steepOpen = vSteepWeight * ( 1.0 - smoothstep( ${STEEP_LIMBS.turned.map((x) => x.toFixed(6)).join(', ')}, dot( normalize( vec3( -waterSurfaceSlope.x, 1.0, -waterSurfaceSlope.y ) ), waterSunDirection ) ) );`);
    expect(text).toContain('steepSun = mix( steepSun, waterSunRadiance, steepOpen );');
    // The sun's glints keep the shadow: they are the sun itself on the face.
    expect(text).toMatch(/moodGlints = [^;]*directLight\.color \* F/);
    // The sun stands 30 degrees up, 20 to the side, behind the wave: level water and the foot keep today's shadow, a face past 31 degrees has none.
    const up = (WATER_MOOD.sunElevation * Math.PI) / 180, aside = (WATER_MOOD.sunAzimuth * Math.PI) / 180;
    const open = (slope: number) => {
      const a = (slope * Math.PI) / 180, facing = Math.cos(a) * Math.sin(up) - Math.sin(a) * Math.cos(up) * Math.cos(aside), [from, to] = STEEP_LIMBS.turned, t = Math.min(1, Math.max(0, (facing - from) / (to - from)));
      return 1 - t * t * (3 - 2 * t);
    };
    for (const slope of [-30, 0, 10, 16]) expect(open(slope), `${slope}`).toBe(0);
    for (const slope of [32, 45, 60, 75, 90]) expect(open(slope), `${slope}`).toBe(1);
    expect(open(24)).toBeGreaterThan(0.3);
    expect(open(24)).toBeLessThan(0.7);
  });

  it('lights what is seen through the wall as level water is lit: its share of the colour, under the plume and the foam', () => {
    const text = fragment(wall);
    expect(block(text, 'vec3 waterSeeThroughMix(')).toContain('steepLimb = cover * through * waterSeeThroughKnobs.x * colour;');
    // Once the foam lies over it, and before a light reads it; where the shadow stays, on the flat water before the foot, it is lit as it was.
    expect(text.indexOf('steepLimb = steepOpen * clamp(')).toBeGreaterThan(text.indexOf('steepOpen = vSteepWeight *'));
    expect(text.indexOf('steepLimb = steepOpen * clamp(')).toBeGreaterThan(text.indexOf('waterGlitterCover = waterThinSurface;'));
    expect(text.indexOf('vec3 steepLimb')).toBeLessThan(text.indexOf('mix( moodDirect, vec3( waterSunDirection.y ), steepLimb )'));
    expect(text).toContain(`iblIrradiance = mix( iblIrradiance, ${WATER_MOOD.riderSky.toFixed(6)} * getIBLIrradiance(`);
    // Before the foam's own light on the wall, which is not the limb's either.
    expect(text.indexOf('steepMore *= 1.0 - steepLimb;')).toBeLessThan(text.indexOf('vec3 laceUp'));
  });

  it('does the shadow alone where no layer is drawn, and says so when a line is gone', () => {
    const text = fragment(wall, { seen: false });
    expect(text).not.toContain('waterSeeThroughKnobs');
    expect(text).toContain('steepOpen = vSteepWeight *');
    expect(text).not.toContain('steepLimb = cover');
    expect(() => withSteepLimbs(STEEP_MORE)).toThrow('the foam\'s sun');
    expect(() => withSteepLimbs(`\n  moodFoamSun = 1.0;\n${STEEP_MORE}`)).toThrow('moodSun');
  });

  it('with `?limbLight=once` lights what is seen through the water once everywhere, and leaves the water itself alone', () => {
    const text = fragment(sea, { once: true }), today = fragment(sea);
    expect(block(text, 'vec3 waterSeeThroughMix(')).toContain('\n  steepLimb = cover * through * waterSeeThroughKnobs.x * colour;');
    // Off the wall the shadow is today's: it lies on the water and on what is under it.
    expect(text).not.toMatch(/steepOpen|steepSun|vPatch >/);
    // Where nothing is seen through the water, no light reads another value.
    for (const line of ['moodDirect = mix( moodDirect, vec3( waterSunDirection.y ), steepLimb );', 'iblIrradiance = mix( iblIrradiance,']) {
      expect(text.split(line), line).toHaveLength(2);
      expect(text.slice(0, text.indexOf(line))).toMatch(/if \( steepLimb\.x \+ steepLimb\.y \+ steepLimb\.z > 0\.0 \) $/);
    }
    // The rest is today's text: without the lines that name it, nothing differs.
    const without = (of: string) => of.split('\n').filter((line) => !line.includes('steepLimb')).join('\n');
    expect(without(text)).toBe(today);
  });

  it('with `?limbLight=once` keeps the wall\'s own shadow by the slope, and lights the limb whole at its foot too', () => {
    const text = fragment(wall, { once: true });
    expect(text).toContain(`if ( ${ON_WALL} && faceDirection > 0.0 ) steepOpen = vSteepWeight *`);
    expect(text).toContain(`if ( ${ON_WALL} ) steepSun = mix( steepSun, waterSunRadiance, steepOpen );`);
    expect(text).toContain('steepLimb = faceDirection > 0.0 ? clamp( steepLimb *');
    expect(text).toContain('steepMore *= 1.0 - steepLimb;');
  });

  it('without `?limbLight=once` gives the same programs to the byte as if there were no such switch, also after it was on', () => {
    for (const source of [sea, wall]) for (const how of [{}, { seen: false }, { mood: false }, { edge: true }]) {
      const today = fragment(source, how);
      fragment(source, { ...how, once: true });
      expect(fragment(source, how)).toBe(today);
      // What the switch lights alone: a program without the strip has no line of it, and one with the strip has its lines behind the strip's question.
      if (source === sea) expect(today).not.toContain('steepLimb');
      else if (how.mood !== false) expect(today).not.toContain('steepLimb = faceDirection > 0.0');
    }
  });

  it('with `?limbLight=once` changes nothing without the big-wave light or without the layer', () => {
    expect(fragment(sea, { once: true, seen: false })).toBe(fragment(sea, { seen: false }));
    expect(fragment(wall, { once: true, seen: false })).toBe(fragment(wall, { seen: false }));
    expect(fragment(sea, { once: true, mood: false })).toBe(fragment(sea, { mood: false }));
  });
});
