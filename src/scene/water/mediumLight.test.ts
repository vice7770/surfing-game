import { readFileSync } from 'node:fs';
import { ShaderLib, type Material, type Mesh, type WebGLProgramParametersWithUniforms } from 'three';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PRESETS } from '../../game/Graphics';
import { surfZoneConfigFor } from '../../game/PhysicalMode';
import type { AdvancedGraphics } from '../../game/Settings';
import { physicalSettingsFor } from '../../game/SurfConditions';
import type { SpotName } from '../../wave/Bathymetry';
import { BoardFanMesh } from '../BoardFanMesh';
import { EdgeBand } from '../EdgeBand';
import { FarFieldOcean } from '../FarFieldOcean';
import { SpillingCurlMesh } from '../SpillingCurlMesh';
import { WaterSurface, type SurfaceSource } from '../WaterSurface';
import { ROLLER_SLOTS, ROLLER_STRIDE } from '../../wave/SpillingRoller';
import { SPOT_OPTICS } from '../waterOptics';
import { applyFaceLightConfig, setFaceLight } from './faceLight';
import { foamFreshMode, setFoamFresh } from './foamFreshness';
import { glitterMode, setGlitter } from './glitter';
import { applyLookSwitches } from './lookSwitches';
import { mediumLightSwitch, setMediumLightLook, setWaterDetailForGraphics } from './mediumLight';
import { steepLook } from './steepGlsl';
import { applyWaterMoodConfig, onWaterMoodChange, setWaterMoodWanted, waterMood } from './waterMood';

const conditions = { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' } as const;
/** The address without and with the switch, over the light's own two. */
const TODAY = '?waterMood=bold&faceLight=midday';
const ASKED = `${TODAY}&mediumLight=on`;
const grid = { xMin: 0, zMin: 0, spacing: 1, nx: 8, nz: 8 };
const canyon: SurfaceSource = {
  grid, time: 0, bedRevision: 0, write: () => {}, writeBed: () => {}, cubic: true, writeAeration: () => {}, writeFlow: () => {}, writeBedCover: (into) => into.fill(0),
  rollerColumns: 4, rollerColumn0: 0.5, rollerColumnWidth: 1, writeRoller: (into) => { into.fill(0, 0, ROLLER_SLOTS * 4 * ROLLER_STRIDE); return 4; }, writeSteep: (into) => into.fill(0),
};

/** The page's own steps, in its order: the graphics (`applyGraphics`), and a new sea (`PhysicalMode.start`). */
function graphics(level: AdvancedGraphics, row = true): void {
  setWaterDetailForGraphics(level.seaDetail === 'rich');
  setWaterMoodWanted(row);
  setMediumLightLook(level.waterLook);
}
function sea(spot: SpotName, room = false): void {
  const config = surfZoneConfigFor(physicalSettingsFor(spot, conditions, { stage: 2, compute: 'cpu' }), 5, false, room ? { waterMood: undefined, faceLight: undefined } : {});
  applyFaceLightConfig(config);
  applyWaterMoodConfig(config);
}
const drawn = () => ({ light: waterMood.on, glitter: glitterMode.on, streaks: foamFreshMode.streaks });
const WHOLE = { light: true, glitter: true, streaks: false };
const NO_LIGHT = { light: false, glitter: true, streaks: false };
const LITE = { light: false, glitter: false, streaks: true };

/** Every program that draws the Canyon's water at this moment, by name: the sea's, its wall's, the edge band's, the far sea's, the falling lip's and the board's spray. */
function programs(look: 'classic' | 'rich'): Record<string, string> {
  steepLook.on = look === 'rich';
  const water = new WaterSurface(canyon), far = new FarFieldOcean(), fan = new BoardFanMesh(), curl = new SpillingCurlMesh(water.materialUniforms);
  try {
    water.useSeeThrough({});
    for (const part of [water, far, fan, curl]) part.setLook(look);
    water.setOptics(SPOT_OPTICS.canyon);
    water.setFoamLace(true);
    const wall = (water.mesh.children.find(({ name }) => name === 'steep face') as Mesh | undefined)?.material as Material[] | undefined;
    const text = (material: Material) => {
      const own = material as Material & { vertexShader?: string; fragmentShader?: string };
      const shader = { uniforms: {}, vertexShader: own.vertexShader ?? ShaderLib.physical.vertexShader, fragmentShader: own.fragmentShader ?? ShaderLib.physical.fragmentShader };
      material.onBeforeCompile(shader as unknown as WebGLProgramParametersWithUniforms, undefined as never);
      return `${material.customProgramCacheKey()}\n${shader.vertexShader}\n${shader.fragmentShader}`;
    };
    const { streakMesh, mistMesh } = fan as unknown as Record<'streakMesh' | 'mistMesh', { material: Material }>;
    return {
      sea: text(water.mesh.material), band: text(new EdgeBand(water, far).mesh.material), far: text(far.mesh.material as Material), curl: text(curl.mesh.material as Material),
      streaks: text(streakMesh.material), mist: text(mistMesh.material), ...(wall ? { wall: text(wall[0]) } : {}),
    };
  } finally {
    steepLook.on = false;
    water.dispose();
  }
}

describe('?mediumLight=on: the Canyon\'s big-wave light on Medium too', () => {
  const was = { glitter: { ...glitterMode }, foam: { ...foamFreshMode } };
  const address = (search: string) => vi.stubGlobal('location', { search });
  beforeEach(() => { address(TODAY); graphics(PRESETS.medium); applyWaterMoodConfig(undefined); applyLookSwitches({ seeThrough: 'smooth', thinFoam: 'on' }); });
  afterEach(() => {
    address(TODAY);
    graphics(PRESETS.medium);
    applyWaterMoodConfig(undefined);
    applyLookSwitches(undefined);
    setFaceLight('off');
    setGlitter(was.glitter);
    setFoamFresh(was.foam);
    vi.unstubAllGlobals();
  });

  it('reads only `on`', () => {
    for (const search of ['', '?mediumLight', '?mediumLight=1', '?mediumlight=on', '?mediumLight=bold']) expect(mediumLightSwitch(search), search).toBe(false);
    expect(mediumLightSwitch('?mediumLight= On ')).toBe(true);
  });

  it('draws the light on every level\'s Rich water at the Canyon, and nowhere else what is not drawn there today', () => {
    const custom = { ...PRESETS.high, seaDetail: 'standard' as const }, classicHigh = { ...PRESETS.high, waterLook: 'classic' as const };
    for (const [name, level, today, asked] of [
      ['low', PRESETS.low, LITE, LITE], ['medium', PRESETS.medium, LITE, WHOLE], ['high', PRESETS.high, WHOLE, WHOLE], ['ultra', PRESETS.ultra, WHOLE, WHOLE],
      ['custom: high with the standard sea', custom, LITE, WHOLE], ['custom: low with Rich water', { ...PRESETS.low, waterLook: 'rich' as const }, LITE, WHOLE],
      // As today: this level's light is on, and its Classic water draws none of it (`moodDrawn`).
      ['custom: high with Classic water', classicHigh, WHOLE, WHOLE],
    ] as const) for (const [search, light] of [[TODAY, today], [ASKED, asked]] as const) {
      address(search);
      graphics(level);
      sea('canyon');
      expect(drawn(), `${name} ${search}`).toEqual(light);
      // The row "Big-wave light" off: the level's own water without it.
      const plain = level.seaDetail === 'rich' ? NO_LIGHT : LITE;
      graphics(level, false);
      expect(drawn(), `${name}, the row off`).toEqual(plain);
      graphics(level);
      expect(drawn(), `${name}, the row on again`).toEqual(light);
      for (const spot of ['reef', 'pool', 'beach'] as const) {
        sea(spot);
        expect(drawn(), `${name} at ${spot}`).toEqual(plain);
        sea('canyon');
        expect(drawn(), `${name} back from ${spot}`).toEqual(light);
      }
      sea('canyon', true);
      expect(drawn(), `${name} in a room`).toEqual(plain);
    }
  });

  it('follows the settings in the running game, and tells the programs once for each change', () => {
    address(ASKED);
    sea('canyon');
    const heard = vi.fn(), stop = onWaterMoodChange(heard);
    const seen: boolean[] = [];
    for (const level of [PRESETS.medium, PRESETS.high, PRESETS.medium, PRESETS.low, PRESETS.medium, { ...PRESETS.medium, waterLook: 'classic' as const }, PRESETS.medium]) { graphics(level); seen.push(waterMood.on); }
    expect(seen).toEqual([true, true, true, false, true, false, true]);
    expect(heard).toHaveBeenCalledTimes(4);
    // The Wave Lab's own water look, over Low's.
    graphics(PRESETS.low);
    setMediumLightLook('rich');
    expect(drawn()).toEqual(WHOLE);
    setMediumLightLook('classic');
    expect(drawn()).toEqual(LITE);
    stop();
  });

  it('leaves every program of High, Ultra and Low as it is, letter for letter, and Medium\'s without the switch', () => {
    const at = (search: string, level: AdvancedGraphics, row = true) => { address(search); graphics(level, row); sea('canyon'); return programs(level.waterLook); };
    for (const name of ['low', 'high', 'ultra'] as const) for (const row of [true, false]) {
      const today = at(TODAY, PRESETS[name], row);
      expect(at(ASKED, PRESETS[name], row), `${name}, the row ${row ? 'on' : 'off'}`).toEqual(today);
      expect(/moodSun/.test(today.sea), name).toBe(name !== 'low' && row);
    }
    const medium = at(TODAY, PRESETS.medium);
    expect(at(ASKED, PRESETS.medium, false)).toEqual(medium);
    expect(at(ASKED, PRESETS.medium)).not.toEqual(medium);
    expect(at(TODAY, PRESETS.medium)).toEqual(medium);
  });

  it('gives Medium High\'s own programs', () => {
    address(ASKED);
    graphics(PRESETS.high);
    sea('canyon');
    const high = programs('rich');
    expect(Object.keys(high)).toContain('wall');
    graphics(PRESETS.medium);
    expect(programs('rich')).toEqual(high);
  });

  it('is told by the page: the sea\'s detail with the graphics, the look with every water', () => {
    const page = readFileSync(new URL('../../main.ts', import.meta.url), 'utf8');
    expect(page).toContain('\n    setWaterDetailForGraphics(resolved.richSea);');
    expect(page).toMatch(/private applyWaterLook\(look: WaterLook\): void \{\n\s+setMediumLightLook\(look\);/);
    // Nobody else decides the glitter or the streaks by the sea's detail.
    expect(page).not.toMatch(/setGlitterForGraphics|setFoamStreaksForGraphics/);
  });
});
