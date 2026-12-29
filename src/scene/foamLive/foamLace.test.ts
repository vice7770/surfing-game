import { ShaderLib, type WebGLProgramParametersWithUniforms } from 'three';
import { afterEach, describe, expect, it } from 'vitest';
import { WaterSurface, type SurfaceSource } from '../WaterSurface';
import { faceLightMode, setFaceLight } from '../water/faceLight';
import { foamAlbedoMode, setFoamAlbedo } from '../water/foamAlbedo';
import { glitterMode, setGlitter } from '../water/glitter';
import { lookSwitchState } from '../water/lookSwitches';
import { STEEP_MORE, steepLook } from '../water/steepGlsl';
import { applyWaterMoodConfig } from '../water/waterMood';
import { SPOT_OPTICS } from '../waterOptics';
import { FOAM_CELL } from '../foamPattern';
import { PIECES_LOOK } from './FoamPieces';
import { FOAM_LACE, laceSizes, withFoamLace, withMoodLace } from './foamLace';
import { LACE_LIGHT } from './steepLace';

const source: SurfaceSource = {
  grid: { xMin: -6, zMin: -10, spacing: 1, nx: 13, nz: 15 },
  cubic: true, time: 0, bedRevision: 0,
  write() {}, writeBed() {}, writeFlow() {},
};
const sea = (roller = false, optics = SPOT_OPTICS.canyon) => {
  const water = new WaterSurface(roller ? { ...source, rollerColumns: 12, writeRoller: () => 0 } : source);
  water.setOptics(optics);
  water.setLook('rich');
  return water;
};
function program({ mesh: { material } }: WaterSurface): { text: string; key: string } {
  const shader = { ...ShaderLib.standard, uniforms: {} };
  material.onBeforeCompile(shader as unknown as WebGLProgramParametersWithUniforms, undefined as never);
  return { text: shader.vertexShader + shader.fragmentShader, key: material.customProgramCacheKey() };
}
const samplers = (text: string) => [...text.matchAll(/uniform (?:highp |lowp )?sampler\w+ (\w+)/g)].map(([, name]) => name).sort();

describe('the live foam\'s lace on the water', () => {
  const thin = lookSwitchState.thinFoam;
  afterEach(() => { lookSwitchState.thinFoam = thin; });

  it.each([[false, false], [true, false], [false, true], [true, true]])('leaves the program as it is to the letter without the engine (roller %s, thin foam %s)', (roller, thinFoam) => {
    lookSwitchState.thinFoam = thinFoam;
    const water = sea(roller);
    const before = program(water);
    expect(before.text).not.toContain('foamLace');
    water.setFoamLace(true);
    const laced = program(water);
    expect(laced.key).not.toBe(before.key);
    expect(laced.text.match(/foamLaceCover\(/g)).toHaveLength(2);
    // Foam is no mirror.
    expect(before.text).toContain('material.dfg = waterSkyDfg;');
    expect(laced.text).toMatch(/material\.dfg = waterSkyDfg \* \( 1\.0 - 1\.0000 \* waterGlitterCover \);/);
    // The net it takes the place of is not read any more, no texture comes in, and the green white is gone but for its uniform.
    expect(laced.text).not.toMatch(/waterLace = mix/);
    expect(samplers(laced.text)).toEqual(samplers(before.text));
    expect(laced.text.match(/\bwaterFoamColor\b/g)).toHaveLength(2);
    water.setFoamLace(false);
    expect(program(water)).toEqual(before);
  });

  it('lets the net, not the air alone, say what is old and sends back less light', () => {
    const albedo = foamAlbedoMode.value;
    try {
      setFoamAlbedo('on');
      const water = sea();
      const line = 'waterCrease *= waterFoamAlbedoScale( vWaterAir, vWaterFoam );';
      expect(program(water).text).toContain(line);
      water.setFoamLace(true);
      const { text } = program(water);
      expect(text).not.toContain(line);
      // Near the eye a crumb of old foam keeps some of its youth; everywhere else the two are one number.
      expect(text).toContain('waterCrease * mix( 0.3600, 1.0, laceYoung )');
      expect(text).toContain('float laceFresh = foamLaceFresh, laceYoung = laceFresh;\n  if ( laceNear > 0.0 ) {\n    laceYoung += ');
      expect(text.match(/laceYoung \+?= /g)).toHaveLength(2);
    } finally { setFoamAlbedo(albedo); }
  });

  it('is never a weave of dashes: where a pixel is long the net is larger, and then only its share is left', () => {
    const cell = FOAM_CELL * FOAM_LACE.cell[0];
    for (let metres = 0.001; metres < 100; metres *= 1.03) {
      const { small, large, left } = laceSizes(metres);
      // The largest it is mixed from has at least three pixels to a cell, or nearly nothing of it is drawn.
      if (left > 0.05) expect((large * cell) / metres, `${metres} m`).toBeGreaterThan(large < 2 ** FOAM_LACE.grows[1] ? 3 : 0.9);
      expect(large / small).toBeLessThanOrEqual(2);
    }
    // Under the surfer's feet it is itself, and at the horizon there is none.
    expect(laceSizes(0.02)).toEqual({ small: 1, large: 1, left: 1 });
    expect(laceSizes(20).left).toBe(0);
  });

  it('reads the net\'s picture four times at most, and twice where it is itself', () => {
    const water = sea();
    water.setFoamLace(true);
    const { text } = program(water);
    const body = text.slice(text.indexOf('vec3 foamLaceCover('), text.indexOf('void main() {', text.indexOf('vec3 foamLaceCover(')));
    expect(body.match(/texture\(/g)).toHaveLength(4);
    expect(body.slice(0, body.indexOf('if ( next > 0.0 )')).match(/texture\(/g)).toHaveLength(2);
  });

  it('is lit on the steep face as the pieces beside it are, and the face without the engine as it was', () => {
    steepLook.on = true;
    try {
      const water = new WaterSurface({ ...source, writeSteep: (into) => into.fill(0) });
      water.setOptics(SPOT_OPTICS.canyon);
      water.setLook('rich');
      const before = program(water).text;
      expect(before).toContain(STEEP_MORE);
      expect(before).not.toContain('laceLit');
      water.setFoamLace(true);
      const laced = program(water).text;
      expect(laced.split('vec3 laceLit = ')).toHaveLength(2);
      expect({ sun: PIECES_LOOK.sun, wrap: PIECES_LOOK.wrap, shade: PIECES_LOOK.shade, lit: PIECES_LOOK.lit }).toEqual(LACE_LIGHT);
    } finally { steepLook.on = false; }
  });

  it('asks on the steep face for its place and its ripples there, and has the sea\'s cure of the violet hollows', () => {
    const glitter = { ...glitterMode };
    steepLook.on = true;
    setFaceLight('midday');
    setGlitter({ on: true });
    applyWaterMoodConfig({ waterMood: 'bold' });
    try {
      const water = new WaterSurface({ ...source, writeSteep: (into) => into.fill(0) });
      water.setOptics(SPOT_OPTICS.canyon);
      water.setLook('rich');
      water.setFoamLace(true);
      // The strip's own two programs, see-through and solid, answer for it; the sea's has only the sea's place.
      water.setBeachShoreline('surf');
      water.update();
      const [face, solid] = [water['strip']!.mesh.material[0], water['strip']!['solid']!.material].map((material) => program({ mesh: { material } } as unknown as WaterSurface).text);
      for (const [text, wall] of [[face, '4.0 > 3.5'], [solid, '4.0 > 3.5'], [program(water).text, 'false']] as const) {
        expect(text).toContain(`distance( ${wall} ? vSteepAt : vWaterWorld, cameraPosition )`);
        expect(text).toContain(`clamp( dot( ${wall} ? steepLit : waterN, waterSunDirection )`);
        expect(text).toContain(`waterGlitterCover * ( ${wall} ? vSteepWeight * smoothstep(`);
        expect(text).toContain(') * laceTint;');
        // What the lace's own function reads of the strip is told before it.
        for (const name of ['vec3 vSteepAt', 'varying float vPatch;']) expect(text.lastIndexOf(name)).toBeLessThan(text.indexOf('vec3 foamLaceCover('));
      }
    } finally {
      applyWaterMoodConfig(undefined);
      setGlitter(glitter);
      setFaceLight('off');
      steepLook.on = false;
    }
  });

  it('draws old foam near the eye thin and thick, and leaves fresh foam and all foam far off as it is, to the last digit', () => {
    const water = sea();
    try {
      water.setFoamLace(true);
      const { text } = program(water), { eye, white } = FOAM_LACE.near;
      const share = text.match(/\n {2}laceNear = (.*);/)![1];
      const near = (fresh: number, grain: number, metres: number) => new Function('clamp', 'smoothstep', 'distance', 'fresh', 'froth', 'LACE_EYE', 'vWaterWorld', 'cameraPosition', `return ${share};`)(
        (x: number, a: number, b: number) => Math.min(b, Math.max(a, x)), (a: number, b: number, x: number) => { const s = Math.min(1, Math.max(0, (x - a) / (b - a))); return s * s * (3 - 2 * s); },
        () => metres, fresh, { z: grain }, { x: eye[0], y: eye[1] }, 0, 0) as number;
      expect(near(0, 1, 5)).toBe(1);
      expect([near(1, 1, 5), near(1.1, 1, 5), near(0, 0, 5), near(0, 1, eye[1]), near(0, 1, 60)]).toEqual([0, 0, 0, 0, 0]);
      // Outside of that share nothing it works out is read: every line stands behind the question.
      const behind = text.split('if ( laceNear > 0.0 ) {');
      expect(behind).toHaveLength(3);
      for (const name of ['laceBody', 'LACE_VEIL', 'LACE_LIGHT', 'LACE_RIPPLES', 'LACE_WHITE']) {
        const outside = [behind[0], ...behind.slice(1).map((part) => part.slice(part.indexOf('\n  }')))].join('\n');
        expect(outside.split('\n').filter((line) => line.includes(name) && !/^(const )?(float|vec2) \w+ = /.test(line)), name).toEqual([]);
      }
      // Never whiter than the foam the pieces leave.
      expect(white).toBeLessThan(1);
      water.setFoamLace(false);
      expect(program(water).text).not.toContain('laceNear');
    } finally { water.dispose(); }
  });

  it.each([false, true])('keeps the foam\'s share of the light one for red, green and blue under the big-wave light, or its hollows go violet (thin foam %s)', (thinFoam) => {
    // Pure foam in a hollow: the light sets the foam's own colour against the whole one, and both have to be the hollow's.
    const line = (text: string, from: RegExp) => { const found = from.exec(text); expect(found, `${from}`).not.toBeNull(); return found![1]; };
    lookSwitchState.thinFoam = thinFoam;
    const water = sea();
    const face = faceLightMode.value, glitter = { ...glitterMode };
    setFaceLight('midday'); setGlitter({ on: true }); applyWaterMoodConfig({ waterMood: 'bold' });
    try {
      const old = program(water).text;
      expect(old).toMatch(/\n {2}moodFoam = [^;]*;/);
      expect(old).toContain(thinFoam ? 'moodFoam = waterThinSurface * waterThinOpaque;' : 'moodFoam = waterCover * waterFoamColor;');
      expect(old).not.toContain('laceTint');
      water.setFoamLace(true);
      const { text } = program(water);
      expect(text.match(/diffuseColor\.rgb \*= laceTint;/g)).toHaveLength(1);
      expect(line(text, /\n {2}moodFoam = \( (.*) \) \* laceTint;/)).toBe(line(old, /\n {2}moodFoam = ([^;]*);/).replace('waterFoamColor', 'waterFoamWhite'));
      // Set before it is read, and one where there is no foam.
      expect(text.indexOf('laceTint = 1.0 + ')).toBeLessThan(text.indexOf(') * laceTint;'));
      expect(text).toContain('vec3 laceTint = vec3( 1.0 );');
      water.setFoamLace(false);
      expect(program(water).text).toBe(old);
      expect(withMoodLace('void main() {}')).toBe('void main() {}');
    } finally { applyWaterMoodConfig(undefined); setFaceLight(face); setGlitter(glitter); }
  });

  it('is for the Canyon alone', () => {
    const water = sea(false, { ...SPOT_OPTICS.pool, canyonFoam: false });
    const before = program(water);
    water.setFoamLace(true);
    expect(program(water)).toEqual(before);
  });

  it('says so when a line it stands on is gone', () => {
    expect(() => withFoamLace('void main() {}')).toThrow(/Foam lace/);
  });
});
