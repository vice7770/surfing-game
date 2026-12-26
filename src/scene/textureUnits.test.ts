import { PerspectiveCamera, ShaderLib, type Material, type WebGLProgramParametersWithUniforms, type WebGLRenderer } from 'three';
import { describe, expect, it } from 'vitest';
import { CausticMap } from './CausticMap';
import { EdgeBand } from './EdgeBand';
import { FarFieldOcean } from './FarFieldOcean';
import { LipSheetMesh } from './LipSheetMesh';
import { SpillingCurlMesh } from './SpillingCurlMesh';
import { RollerFrontMesh } from './RollerFrontMesh';
import { WaterSurface, type SurfaceSource } from './WaterSurface';
import { SweptBarrelMesh } from './barrel/SweptBarrelMesh';
import { TUBE_CAPACITY, TUBE_STRIDE } from '../wave/tubeTable';
import { ROLLER_SLOTS, ROLLER_STRIDE } from '../wave/SpillingRoller';
import type { WaterLook } from './water/waterLook';
import { glitterMode, setGlitter } from './water/glitter';
import { useCombinedTextureUnitLimit } from './rendererTextureUnits';
import { SPOT_OPTICS } from './waterOptics';
import { barEdgeMode, setBarEdge } from './water/barEdge';
import { bedFadeMode, setBedFade } from './water/bedFade';
import { faceLightMode, setFaceLight } from './water/faceLight';
import { foamAlbedoMode, setFoamAlbedo } from './water/foamAlbedo';
import { applyLookSwitches, LOOK_SWITCH_NAMES, lookSwitchState, seeThroughSmooth, setLookSwitch, setSeeThroughSmooth } from './water/lookSwitches';
import { mapEdgeMode, setMapEdge } from './water/mapEdge';
import { applyWaterMoodConfig, setMoodThrift, waterMood } from './water/waterMood';

/**
 * WebGL limits vertex and fragment sampler counts separately. A sampler used by both stages counts towards
 * both stage limits and twice towards the combined limit, even though Three binds it to one texture slot.
 * Count samplers on the composed GLSL by following the functions reachable from `main` in each stage.
 *
 * What this cannot see is three's own, in the chunks the materials leave as `#include`: a physical material
 * lit by the scene's environment and its shadow-casting sun samples `envMap`, `dfgLUT` and one
 * `directionalShadowMap`. Those are counted by rule (THREE_PHYSICAL), and kept out of the GLSL count.
 */
const STAGE_LIMIT = 16;
const COMBINED_LIMIT = 32;
const THREE_PHYSICAL = ['envMap', 'dfgLUT', 'directionalShadowMap'];

const SAMPLER = /\buniform\s+(?:(?:lowp|mediump|highp)\s+)?[iu]?sampler(?:2D|2DArray|3D|Cube|2DShadow)\s+(\w+)\s*(?:\[[^\]]*\])?\s*;/g;
const FUNCTION = /\b(?:void|float|int|uint|bool|[iu]?vec[234]|mat[234])\s+(\w+)\s*\(([^()]*)\)\s*\{/g;

function stripComments(source: string): string {
  return source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');
}

/** The body of the brace block opening at `open`. */
function block(source: string, open: number): string {
  let depth = 0;
  for (let i = open; i < source.length; i += 1) {
    if (source[i] === '{') depth += 1;
    else if (source[i] === '}') {
      depth -= 1;
      if (depth === 0) return source.slice(open, i + 1);
    }
  }
  return source.slice(open);
}

/** The samplers one stage declares and reaches from `main`. */
function activeSamplers(stage: string): Set<string> {
  const source = stripComments(stage);
  const samplers = new Set([...source.matchAll(SAMPLER)].map((match) => match[1]));
  const bodies = new Map<string, string[]>();
  for (const match of source.matchAll(FUNCTION)) {
    const body = block(source, match.index! + match[0].length - 1);
    bodies.set(match[1], [...(bodies.get(match[1]) ?? []), body]);
  }
  const macros = new Map<string, string>();
  for (const match of source.matchAll(/^\s*#define\s+(\w+)(?:\([^)]*\))?[ \t]+([^\n]*)$/gm)) macros.set(match[1], match[2]);
  const reached = new Set<string>(['main']);
  const queue = [...(bodies.get('main') ?? [])];
  const used = new Set<string>();
  while (queue.length > 0) {
    const text = queue.pop()!;
    for (const [word] of text.matchAll(/\b[A-Za-z_]\w*\b/g)) {
      if (samplers.has(word)) used.add(word);
      if (reached.has(word)) continue;
      if (bodies.has(word)) {
        reached.add(word);
        queue.push(...bodies.get(word)!);
      } else if (macros.has(word)) {
        reached.add(word);
        queue.push(macros.get(word)!);
      }
    }
  }
  return used;
}

/**
 * The chop's and the glitter's names a program may only use where it declares them (the merged playtest build of
 * 2026-10-17 drew a curl sheet whose Rich program took the far normal chunk without its pars, and did not compile).
 */
const DECLARED = [
  ['waterChopStats', /\bvoid\s+waterChopStats\s*\(/],
  ['waterGlitterScreen', /\bvec3\s+waterGlitterScreen\s*\(/],
  ['waterGlitterCov', /\bvec3\s+waterGlitterCov\s*=/],
  ['waterGlitterCover', /\bfloat\s+waterGlitterCover\s*=/],
  ['waterGlitterOn', /\bfloat\s+waterGlitterOn\s*=/],
  ['waterGlitterSlope', /\bvec2\s+waterGlitterSlope\s*=/],
  ['waterRippleCov', /\bvec3\s+waterRippleCov\s*=/],
  ['waterGlitterSun', /\bfloat\s+waterGlitterSun\s*=/],
  ['waterGlitterRipple', /\bvec2\s+waterGlitterRipple\s*=/],
  ['waterGlitterLite', /\bfloat\s+waterGlitterLite\s*=/],
  ['waterChopMoments', /\buniform\s+highp\s+sampler2DArray\s+waterChopMoments\s*;/],
] as const;

/** The names a fragment uses without declaring them. */
function undeclared(fragment: string): string[] {
  const source = stripComments(fragment);
  return DECLARED.filter(([name, declaration]) => new RegExp(`\\b${name}\\b`).test(source) && !declaration.test(source)).map(([name]) => name);
}

/** A material's shaders after its `onBeforeCompile`, run on three's physical sources. */
function compiled(material: Material): { vertex: string; fragment: string } {
  const shader = { uniforms: {}, vertexShader: ShaderLib.physical.vertexShader, fragmentShader: ShaderLib.physical.fragmentShader };
  material.onBeforeCompile(shader as unknown as WebGLProgramParametersWithUniforms, undefined as never);
  return { vertex: shader.vertexShader, fragment: shader.fragmentShader };
}

/** Active stage samplers, including Three's physical lighting textures, and their allocated slots. */
function units({ vertex, fragment }: { vertex: string; fragment: string }, physical: boolean) {
  const vertexSamplers = activeSamplers(vertex);
  const fragmentSamplers = activeSamplers(fragment);
  if (physical) for (const name of THREE_PHYSICAL) fragmentSamplers.add(name);
  const allocated = new Set([...vertexSamplers, ...fragmentSamplers]);
  const samplers = [...allocated].filter((name) => !THREE_PHYSICAL.includes(name)).sort();
  return { vertex: vertexSamplers.size, fragment: fragmentSamplers.size, slots: allocated.size, samplers };
}

function overBudget({ vertex, fragment }: ReturnType<typeof units>): boolean {
  return vertex > STAGE_LIMIT || fragment > STAGE_LIMIT || vertex + fragment > COMBINED_LIMIT;
}

function describeUnits({ vertex, fragment, slots, samplers }: ReturnType<typeof units>): string {
  return `${vertex} vertex, ${fragment} fragment, ${slots} allocated (${samplers.join(', ')})`;
}

const grid = { xMin: 0, zMin: 0, spacing: 1, nx: 8, nz: 8 };
const plain: SurfaceSource = { grid, time: 0, bedRevision: 0, write: () => {}, writeBed: () => {} };
const cubic: SurfaceSource = { ...plain, cubic: true, writeAeration: () => {}, writeFlow: () => {} };
const tubed: SurfaceSource = { ...cubic, tubeColumnWidth: 1, writeTubes: (into) => (into.fill(0, 0, TUBE_CAPACITY * TUBE_STRIDE), 0) };
const roller: SurfaceSource = {
  ...tubed, rollerColumns: 4, rollerColumn0: 0.5, rollerColumnWidth: 1,
  writeRoller: (into) => { into.fill(0, 0, ROLLER_SLOTS * 4 * ROLLER_STRIDE); return 4; },
};
/** The Canyon's: the roller, and a rock floor's cover of its bed (`rockBed.ts`), read from the bed's own texture. */
const rocky: SurfaceSource = { ...roller, writeBedCover: (into) => into.fill(0) };

/** Every water program a spot can turn on: each source and option, in both looks, and the edge band made of it. */
function waterPrograms(): { name: string; program: { vertex: string; fragment: string } }[] {
  const out: { name: string; program: { vertex: string; fragment: string } }[] = [];
  const sources = { plain, cubic, tubed, roller, rocky } as const;
  for (const look of ['classic', 'rich'] as WaterLook[]) {
    for (const [sourceName, source] of Object.entries(sources)) {
      for (const barrel of [false, true]) {
        // The roller runs only where no swept crash does (SurfZoneSimulation): with the crash off the Canyon has it and the
        // swept barrel's mask together (its tubes, 2026-10-22), over its rock floor.
        for (const vertexNormals of [false, true]) {
          if (vertexNormals && (look === 'classic' || barrel)) continue;
          const water = new WaterSurface(source);
          water.setLook(look);
          water.setBarrelEnabled(barrel);
          if (vertexNormals) water.setVertexNormals(true);
          const far = new FarFieldOcean();
          far.setLook(look);
          const band = new EdgeBand(water, far);
          const name = `${look} ${sourceName}${barrel ? ' barrel' : ''}${vertexNormals ? ' vertex-normals' : ''}`;
          out.push({ name: `water ${name}`, program: compiled(water.mesh.material) });
          out.push({ name: `edge band ${name}`, program: compiled(band.mesh.material) });
        }
      }
    }
  }
  return out;
}

describe('the water programs’ WebGL2 texture limits', () => {
  it('counts a program\'s samplers as WebGL does: only those main reaches', () => {
    const program = {
      vertex: 'uniform sampler2D a;\nuniform sampler2D unused;\nvec4 f() { return texture( a, vec2( 0.0 ) ); }\nvoid main() { gl_Position = f(); }',
      fragment: 'uniform highp sampler2DArray b;\nuniform sampler2D a;\nuniform sampler2D directionalShadowMap[ 1 ];\nvec4 g() { return texture( unusedToo, vec2( 0.0 ) ); }\n#define READ texture( b, vec3( 0.0 ) )\nvoid main() { gl_FragColor = READ + texture( directionalShadowMap[ 0 ], vec2( 0.0 ) ) + texture( a, vec2( 0.0 ) ); }',
    };
    expect(units(program, false).samplers).toEqual(['a', 'b']);
    expect(units(program, true)).toMatchObject({ vertex: 1, fragment: 5, slots: 5 });
    expect(undeclared('void main() { waterGlitterCov += vec3( 1.0 ); }')).toEqual(['waterGlitterCov']);
    expect(undeclared('vec3 waterGlitterCov = vec3( 0.0 );\nvoid main() { waterGlitterCov += vec3( 1.0 ); }')).toEqual([]);
  });

  it('keeps every tank and edge-band program, in either look, with every option a spot can turn on, within the units', () => {
    const programs = waterPrograms();
    expect(programs.map(({ name, program }) => [name, undeclared(program.fragment)]).filter(([, names]) => names.length > 0)).toEqual([]);
    const counts = Object.fromEntries(programs.map(({ name, program }) => [name, units(program, true)]));
    const over = Object.entries(counts).filter(([, usage]) => overBudget(usage)).map(([name, usage]) => `${name}: ${describeUnits(usage)}`);
    expect(over).toEqual([]);
    // The Canyon's (the roller) and Padang Padang's (the swept barrel) Rich programs, the fullest.
    expect(counts['water rich roller'].slots).toBeLessThanOrEqual(15);
    expect(counts['edge band rich roller'].slots).toBeLessThanOrEqual(16);
    // The Canyon's with its tubes (2026-10-22): its roller, rock and the barrel's mask, the carve's two tube textures
    // left out where the barrel draws (`waterNoCarvePars`); Padang Padang's barrel programs lose them too.
    for (const name of ['water rich rocky barrel', 'edge band rich rocky barrel', 'water rich tubed barrel', 'edge band rich tubed barrel']) {
      expect(counts[name].samplers, name).not.toContain('waterTubeMap');
      expect(counts[name].samplers, name).toContain('waterBarrelMask');
    }
    expect(counts['edge band rich rocky barrel'].slots).toBeLessThanOrEqual(16);
    // The rock's cover adds no unit: it rides in the bed's texture.
    expect(counts['water rich rocky']).toEqual(counts['water rich roller']);
    expect(counts['edge band rich rocky']).toEqual(counts['edge band rich roller']);
  });

  it('supports the full Canyon Snap look with 16 fragment samplers and a vertex-only edge table', () => {
    const previous = {
      look: { ...lookSwitchState }, smooth: seeThroughSmooth.value, bedFade: bedFadeMode.value,
      faceLight: faceLightMode.value, barEdge: barEdgeMode.value, mapEdge: mapEdgeMode.value, albedo: foamAlbedoMode.value, glitter: { ...glitterMode },
    };
    const water = new WaterSurface({ ...rocky, writePocket: (into) => into.fill(0) });
    const far = new FarFieldOcean();
    const band = new EdgeBand(water, far);
    try {
      applyLookSwitches({
        seeThrough: 'smooth', waterGlow: 'on', faceStreaks: 'on', tubeShade: 'on', bedDetail: 'on', causticSun: 'on', thinFoam: 'on',
      });
      setBedFade('flat');
      setFaceLight('midday');
      setBarEdge('soft');
      setMapEdge('natural');
      setFoamAlbedo('on');
      water.setLook('rich');
      water.setOptics(SPOT_OPTICS.canyon);
      water.setBeachShoreline('surf');
      water.useSeeThrough({ waterSeeThrough: { value: null }, waterSeeThroughPath: { value: null } });
      far.setLook('rich');

      const tank = units(compiled(water.mesh.material), true);
      const edge = units(compiled(band.mesh.material), true);
      expect(tank.samplers).toEqual(expect.arrayContaining(['waterSeeThrough', 'waterSeeThroughPath']));
      expect(edge.samplers).toEqual(expect.arrayContaining([...tank.samplers, 'farTable']));
      expect(edge.fragment).toBe(tank.fragment);
      expect(edge.vertex).toBe(tank.vertex + 1);
      expect(overBudget(tank), describeUnits(tank)).toBe(false);
      expect(overBudget(edge), describeUnits(edge)).toBe(false);

      // The light in the wave from its own map (`?lightThrift=map`): a seventeenth, so the bed's height comes from the corners there.
      setGlitter({ on: true, lite: false });
      applyWaterMoodConfig({ waterMood: 'bold' });
      setMoodThrift(['map']);
      expect(waterMood.on).toBe(true);
      const lit = units(compiled(water.mesh.material), true);
      expect(lit.samplers).toContain('moodMap');
      expect(lit.fragment).toBe(tank.fragment);
      expect(overBudget(lit), describeUnits(lit)).toBe(false);
    } finally {
      setMoodThrift([]);
      applyWaterMoodConfig(undefined);
      setGlitter(previous.glitter);
      band.dispose();
      water.dispose();
      far.dispose();
      for (const name of LOOK_SWITCH_NAMES) setLookSwitch(name, previous.look[name]);
      setSeeThroughSmooth(previous.smooth);
      setBedFade(previous.bedFade);
      setFaceLight(previous.faceLight);
      setBarEdge(previous.barEdge);
      setMapEdge(previous.mapEdge);
      setFoamAlbedo(previous.albedo);
    }
  });

  it('uses the context’s combined slot limit again after WebGL restores its capabilities', () => {
    const gl = {
      MAX_TEXTURE_IMAGE_UNITS: 0x8872,
      MAX_COMBINED_TEXTURE_IMAGE_UNITS: 0x8B4D,
      getParameter: (parameter: number) => parameter === 0x8B4D ? 32 : 16,
    };
    const renderer = { getContext: () => gl, domElement: new EventTarget(), capabilities: { maxTextures: 16 } };
    useCombinedTextureUnitLimit(renderer as unknown as WebGLRenderer);
    expect(renderer.capabilities.maxTextures).toBe(32);
    expect(gl.getParameter(gl.MAX_TEXTURE_IMAGE_UNITS)).toBe(16);

    renderer.capabilities = { maxTextures: 16 };
    renderer.domElement.dispatchEvent(new Event('webglcontextrestored'));
    expect(renderer.capabilities.maxTextures).toBe(32);
  });

  it('keeps the far ocean, the tube, the spilling curl, the roller front, the lip and the caustics within the units', () => {
    const programs: [string, { vertex: string; fragment: string }, boolean][] = [];
    for (const look of ['classic', 'rich'] as WaterLook[]) {
      const far = new FarFieldOcean();
      far.setLook(look);
      programs.push([`far ocean ${look}`, compiled(far.mesh.material), true]);
      const water = new WaterSurface(roller);
      water.setLook(look);
      const band = new EdgeBand(water, far);
      far.attachRim(band.rimUniforms);
      programs.push([`far ocean ${look} rim`, compiled(far.mesh.material), true]);
      const tube = new SweptBarrelMesh(water.materialUniforms);
      tube.setLook(look);
      programs.push([`swept barrel ${look}`, compiled(tube.mesh.material), true]);
      const curl = new SpillingCurlMesh(water.materialUniforms);
      curl.setLook(look);
      programs.push([`spilling curl ${look}`, compiled(curl.mesh.material), true]);
      // Over a rock floor (the Canyon's): its body reads the cover from the bed's texture it already reads.
      const rockCurl = new SpillingCurlMesh(new WaterSurface(rocky).materialUniforms);
      rockCurl.setLook(look);
      rockCurl.rockBed = () => true;
      rockCurl.mesh.onBeforeRender(
        { getRenderTarget: () => ({ height: 720 }) } as never, undefined as never, new PerspectiveCamera(), rockCurl.mesh.geometry, rockCurl.mesh.material, null as never,
      );
      const rockProgram = compiled(rockCurl.mesh.material);
      expect(rockProgram.vertex).toContain('vWaterRock');
      expect(units(rockProgram, true).slots).toBe(units(compiled(curl.mesh.material), true).slots);
      programs.push([`spilling curl ${look} rock`, rockProgram, true]);
    }
    // The roller front (Rich only, its own program): the water's heights in its vertices, the churn in its fragments.
    const front = new RollerFrontMesh(new WaterSurface(roller).materialUniforms);
    const frontProgram = compiled(front.mesh.material);
    expect(units(frontProgram, true).samplers).toEqual(['rfLook', 'waterChurnMap', 'waterRoller', 'waterSurface']);
    programs.push(['roller front', frontProgram, true]);
    const lip = new LipSheetMesh();
    programs.push(['lip rich', compiled(lip.richMaterial), true]);
    const caustics = new CausticMap(new WaterSurface(cubic).causticSource);
    const causticMaterial = (caustics as unknown as { mesh: { material: { vertexShader: string; fragmentShader: string } } }).mesh.material;
    programs.push(['caustics', { vertex: causticMaterial.vertexShader, fragment: causticMaterial.fragmentShader }, false]);
    expect(programs.map(([name, program]) => [name, undeclared(program.fragment)]).filter(([, names]) => names.length > 0)).toEqual([]);
    const over = programs.map(([name, program, physical]) => [name, units(program, physical)] as const)
      .filter(([, usage]) => overBudget(usage)).map(([name, usage]) => `${name}: ${describeUnits(usage)}`);
    expect(over).toEqual([]);
  });

  it('keeps Medium\'s lite sun road (and the glitter off) within the units, its names declared', () => {
    const was = { ...glitterMode };
    try {
      for (const mode of [{ on: false, lite: true }, { on: false, lite: false }]) {
        setGlitter(mode);
        // A plain source draws Classic whatever the look (Rich takes the cubic surface): every program, so Classic's never lite.
        const programs = waterPrograms();
        const far = new FarFieldOcean();
        far.setLook('rich');
        programs.push({ name: 'far ocean rich', program: compiled(far.mesh.material) });
        const label = mode.lite ? 'lite' : 'off';
        expect(programs.map(({ name, program }) => [`${label} ${name}`, undeclared(program.fragment)]).filter(([, names]) => names.length > 0)).toEqual([]);
        const over = programs.map(({ name, program }) => [`${label} ${name}`, units(program, true)] as const)
          .filter(([, usage]) => overBudget(usage)).map(([name, usage]) => `${name}: ${describeUnits(usage)}`);
        expect(over).toEqual([]);
        const rich = (name: string) => name.includes('rich') && !name.includes('plain');
        expect(programs.filter(({ name, program }) => program.fragment.includes('#define WATER_SUN_LITE') !== (mode.lite && rich(name)))
          .map(({ name }) => name)).toEqual([]);
      }
    } finally {
      setGlitter(was);
    }
  });
});
