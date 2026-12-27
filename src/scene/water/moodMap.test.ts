import { ShaderLib, type Material, type Mesh } from 'three';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ROLLER_SLOTS, ROLLER_STRIDE } from '../../wave/SpillingRoller';
import { EdgeBand } from '../EdgeBand';
import { FarFieldOcean } from '../FarFieldOcean';
import { WaterSurface, type SurfaceSource } from '../WaterSurface';
import { SPOT_OPTICS } from '../waterOptics';
import { applyBoardGrooveConfig, grooveMaterial } from './boardGrooveGlsl';
import { setFaceLight } from './faceLight';
import { glitterMode, setGlitter } from './glitter';
import { applyLookSwitches } from './lookSwitches';
import { moodMapCan, moodMapDraws, moodMapProgram, withOwnCorners } from './moodMap';
import { STRIP, STRIP_ROWS, steepLook } from './steepGlsl';
import { applyWaterMoodConfig, setMoodThrift, waterMood } from './waterMood';

const grid = { xMin: -100, zMin: -160, spacing: 1, nx: 201, nz: 201 };
const source = {
  grid, time: 0, bedRevision: 0, revision: {}, cubic: true, write: (into: Float32Array) => into.fill(0), writeBed: (into: Float32Array) => into.fill(-6), writeAeration: () => {}, writeFlow: () => {},
  writeBedCover: (into: Uint8Array) => into.fill(0), rollerColumns: 4, rollerColumn0: 0.5, rollerColumnWidth: 1, writeRoller: (into: Float32Array) => { into.fill(0, 0, ROLLER_SLOTS * 4 * ROLLER_STRIDE); return 4; },
  writeSteep: (into: Float32Array) => { into.fill(0); },
} as unknown as SurfaceSource;
const compiled = (material: Material) => {
  const shader = { uniforms: {}, vertexShader: ShaderLib.physical.vertexShader, fragmentShader: ShaderLib.physical.fragmentShader };
  material.onBeforeCompile(shader as never, undefined as never);
  return shader;
};
/** Every program a picture of the Canyon's sea is drawn with, with everything on, by its key. */
function materials(water: WaterSurface): Map<string, Material> {
  const all = new Map<string, Material>();
  water.mesh.traverse((object) => { for (const material of [(object as Mesh).material].flat()) if (material) all.set(material.customProgramCacheKey(), material); });
  return all;
}

describe('?lightThrift=map', () => {
  const was = { ...glitterMode };
  beforeEach(() => {
    steepLook.on = true;
    applyLookSwitches({ seeThrough: 'smooth', waterGlow: 'on', faceStreaks: 'on', tubeShade: 'on', bedDetail: 'on', causticSun: 'on', thinFoam: 'on' });
    applyBoardGrooveConfig({ boardGroove: 'on' });
    setFaceLight('midday');
    setGlitter({ on: true, lite: false });
    applyWaterMoodConfig({ waterMood: 'bold', limbLight: 'once' });
    setMoodThrift(['map']);
  });
  afterEach(() => {
    steepLook.on = false;
    applyLookSwitches(undefined);
    applyBoardGrooveConfig(undefined);
    setMoodThrift([]);
    applyWaterMoodConfig(undefined);
    setFaceLight('off');
    setGlitter(was);
  });

  it('works the map out in one and the same program, whichever of the sea\'s programs was made last', () => {
    expect(waterMood.on).toBe(true);
    const water = new WaterSurface(source);
    water.wallApart = true;
    water.useSeeThrough({});
    water.setOptics(SPOT_OPTICS.canyon);
    water.setLook('rich');
    water.setBeachShoreline('surf');
    water.setFoamLace(true);
    water.update();
    const all = materials(water), maps = new Set<string>(), kinds: string[] = [];
    for (const [key, material] of all) {
      const corners = withOwnCorners(() => compiled(material)), map = compiled(material);
      maps.add(moodMapProgram(corners.vertexShader));
      const wall = key.includes('-wall');
      kinds.push(wall ? 'wall' : 'sea');
      // The strip's points go by their place on the strip, all others by the water's own.
      expect(map.fragmentShader.includes('moodMapRead( vMoodPlace'), key).toBe(wall);
      expect(map.fragmentShader.includes('moodMapRead( moodMapPlace( vWaterWorld.xz ) )'), key).toBe(!wall);
      expect(map.vertexShader, key).not.toMatch(/varying \w+ vMood(?!Place|Bed)/);
    }
    // The see-through water and its deep rows (with no foam, somebody under it, or foam alone), and the wall see-through, solid and its two plain tiles: a program that joins them is counted here too.
    expect(kinds.filter((kind) => kind === 'wall').length).toBeGreaterThanOrEqual(4);
    expect(kinds.filter((kind) => kind === 'sea').length).toBeGreaterThanOrEqual(5);
    expect(maps.size).toBe(1);
    const [program] = maps;
    // It knows the wall: its places as the strip's corners have them, and where it has put the water.
    expect(program).toContain('waterXZ = vec2( x, a.x + steepRow(');
    expect(program).toContain('moodStands.zy += steepMove( waterXZ, vWaterWorld.y );');
    expect(program).toContain(`floor( ( moodRow + 0.5 ) / ${STRIP_ROWS.toFixed(1)} )`);
    expect(STRIP.stations).toBe(81);
    // The other side is no branch here: as one it broke blocks of the map on an Apple M4 Pro (`moodMapProgram`).
    expect(program).not.toContain('if ( moodPast < 0.0 )');
    expect(program).toContain('moodOwn = moodPast < 0.0 ?');

    // The edge band's water and the fine water round the board keep their corners, and leave the map's words alone.
    const far = new FarFieldOcean(), band = new EdgeBand(water, far);
    for (const own of [compiled(band.mesh.material), compiled(grooveMaterial(water.mesh.material))]) {
      expect(own.vertexShader).toContain('varying vec3 vMoodSun;');
      expect(own.fragmentShader).not.toContain('moodMapRead');
    }
    band.dispose();
    far.dispose();
    water.dispose();
  });

  it('is drawn only where the browser can draw five half-float sheets at a time', () => {
    const gl = (sheets: number) => ({ MAX_DRAW_BUFFERS: 1, MAX_COLOR_ATTACHMENTS: 2, getParameter: () => sheets });
    const renderer = (has: boolean, sheets: number) => ({ getContext: () => gl(sheets), extensions: { has: () => has } }) as never;
    expect(moodMapCan(renderer(false, 8))).toBe(false);
    expect(moodMapCan(renderer(true, 4))).toBe(false);
    expect(moodMapDraws()).toBe(false);
    vi.restoreAllMocks();
  });
});
