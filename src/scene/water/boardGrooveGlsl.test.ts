import { readFileSync } from 'node:fs';
import { type BufferGeometry, type Mesh, type MeshPhysicalMaterial, PerspectiveCamera, ShaderLib, Vector3, Vector4, type Material, type WebGLProgramParametersWithUniforms } from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { gameSearch } from '../../devTools';
import { surfZoneConfigFor } from '../../game/PhysicalMode';
import { physicalSettingsFor } from '../../game/SurfConditions';
import { buildBoardShape } from '../../physics/boardShape';
import { boardGrooveConfig, createGrooveSlice, GROOVE, GROOVE_BANK_AT, GROOVE_STRIDE, grooveBank, grooveFloats } from '../../wave/boardGroove';
import { BoardFanMesh } from '../BoardFanMesh';
import { WaterSurface, type SurfaceSource } from '../WaterSurface';
import { applyBoardGrooveConfig, BoardGrooveView, GROOVE_LOOK, grooveLine, grooveUniforms, setGrooveFoam, uploadGroove } from './boardGrooveGlsl';
import { setFaceLight } from './faceLight';
import { createDeepMaterial } from './deepWater';
import { glitterMode, setGlitter } from './glitter';
import { GROOVE_TRAIL, grooveTrailTo, grooveTrailUniforms } from './grooveTrail';
import { GROOVE_WALL, grooveWallAt, grooveWallSeen, grooveWallUniforms } from './grooveWall';
import { createGroovePatchGeometry, GROOVE_PATCH, groovePatchDiscard, groovePatchPars, groovePatchUniforms, type GrooveRange } from './groovePatch';
import { richPatchDiscard } from './richPatch';
import { ON_STRIP, STRIP_FLAG, steepLook } from './steepGlsl';
import { applyWaterMoodConfig } from './waterMood';

function compiled(material: Material) {
  const shader = { uniforms: {} as Record<string, unknown>, vertexShader: ShaderLib.physical.vertexShader, fragmentShader: ShaderLib.physical.fragmentShader };
  material.onBeforeCompile(shader as unknown as WebGLProgramParametersWithUniforms, undefined as never);
  return { vertex: shader.vertexShader, fragment: shader.fragmentShader, key: material.customProgramCacheKey() };
}

const grid = { xMin: -80, zMin: -80, spacing: 1, nx: 161, nz: 161 };
const source: SurfaceSource = { grid, time: 0, bedRevision: 0, write: () => {}, writeBed: () => {}, cubic: true, writeAeration: () => {}, writeFlow: () => {} };

/** A board at (x, z), its nose along `heading`, with a straight groove `long` m behind it. */
function view(x: number, z: number, heading: number, long = 5): BoardGrooveView {
  const dirX = Math.sin(heading);
  const dirZ = Math.cos(heading);
  const slice = (behind: number, age: number) => [x - dirX * behind, z - dirZ * behind, dirX, dirZ, 0.15, 0.15, 0.45, 1, 0.05, 0.05, 0, age];
  const packed = [...slice(0, -1), ...slice(1, -1), ...slice(1, 0), ...slice(long, 0.5)];
  const groove = new BoardGrooveView(buildBoardShape());
  groove.update(packed, packed.length / GROOVE_STRIDE, 10, 0, { x: 0, z: 0 }, [x, 0.4, z, 0, Math.sin(heading / 2), 0, Math.cos(heading / 2), 1]);
  return groove;
}

/** The fine patch: the water's last child. */
const fineOf = (water: WaterSurface) => water.mesh.children[water.mesh.children.length - 1] as Mesh<BufferGeometry, MeshPhysicalMaterial>;

describe('?boardGroove=on: the groove in the water\'s program', () => {
  const glitter = { ...glitterMode };
  afterEach(() => {
    applyBoardGrooveConfig(undefined);
    applyWaterMoodConfig(undefined);
    setFaceLight('off');
    setGlitter(glitter);
    vi.unstubAllGlobals();
  });

  it('is carried by the Canyon\'s config alone, and only when asked', () => {
    vi.stubGlobal('location', { search: '' });
    const conditions = { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    const canyon = physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' });
    expect(surfZoneConfigFor(canyon, 5, false)).not.toHaveProperty('boardGroove');
    vi.stubGlobal('location', { search: '?boardGroove=on' });
    expect(surfZoneConfigFor(canyon, 5, false).boardGroove).toBe('on');
    expect(surfZoneConfigFor(physicalSettingsFor('pool', conditions, { stage: 2, compute: 'cpu' }), 5, false)).not.toHaveProperty('boardGroove');
  });

  it('builds a program with and without the darker water, and leaves today\'s to the letter once off', () => {
    setFaceLight('midday');
    setGlitter({ on: true });
    const water = new WaterSurface(source);
    water.setLook('rich');
    const mixes = (material: Material = water.mesh.material) => [undefined, 'bold' as const].map((waterMood) => {
      applyWaterMoodConfig({ waterMood });
      return compiled(material);
    });
    const before = mixes();
    applyBoardGrooveConfig({ boardGroove: 'on' });
    const sea = mixes();
    water.setBoardGroove(view(3, -2, 0.7));
    const fine = mixes(fineOf(water).material);
    for (const [k, program] of fine.entries()) {
      expect(program.key).toBe(`${before[k].key}-groove-fine`);
      expect(program.vertex).toContain('waterHeight += grooveHere;');
      // The colour's depth is the water's beside the groove (a hollow in a metre of water showed brown sand): put back after it was read.
      const [depthRead, putBack] = ['vWaterDepth = max(', 'vWaterDepth += grooveBeside - waterHeight;'].map((line) => program.vertex.indexOf(line));
      expect(depthRead).toBeGreaterThan(program.vertex.indexOf('waterHeight += grooveHere;'));
      expect(putBack).toBeGreaterThan(depthRead);
      expect(program.fragment).toContain('waterSlope += groove.yz;');
      // The ripples are calmed after the last line that adds any, and just before the normal is made of them.
      const calm = program.fragment.indexOf('waterSlope = mix( waterSlope, grooveCut,');
      expect(calm).toBeGreaterThan(program.fragment.lastIndexOf('waterSlope +='));
      expect(program.fragment.indexOf('vec3 waterWorldNormal = normalize(')).toBeGreaterThan(calm);
      // The groove's foam goes over the water's own, in the pixels: before any line that reads it.
      const read = program.vertex.indexOf('vWaterFoam = waterFoamAt( waterXZ );');
      expect(read).toBeGreaterThan(0);
      expect(program.vertex.indexOf('vWaterFoamHere = vWaterFoam;')).toBeGreaterThan(read);
      const main = program.fragment.slice(program.fragment.indexOf('void main() {'));
      expect(main.indexOf('vWaterFoam')).toBe(main.indexOf('vWaterFoam = vWaterFoamHere;'));
      expect(main.indexOf('vWaterAir')).toBe(main.indexOf('vWaterAir = vWaterAirHere;'));
      expect(before[k].vertex + before[k].fragment + before[k].key).not.toMatch(/groove/i);
      // Every line of today's program is still there, in its order: the groove only adds.
      const had = before[k].fragment.split('\n').filter((line) => !/^varying float vWater(Foam|Air);$/.test(line));
      let at = 0;
      for (const line of program.fragment.split('\n')) if (at < had.length && line === had[at]) at += 1;
      expect(at).toBe(had.length);
    }
    // All the sea's pixels run the water's own program: it gives way under the fine patch and works out no groove.
    for (const [k, program] of sea.entries()) {
      expect(program.key).toBe(`${before[k].key}-groove`);
      expect(program.vertex).toBe(before[k].vertex);
      expect(program.fragment.replace(groovePatchPars, '').replace(`\n${groovePatchDiscard}`, '')).toBe(before[k].fragment);
    }
    applyBoardGrooveConfig(undefined);
    expect(mixes()).toEqual(before);
    water.setLook('classic');
    const classic = compiled(water.mesh.material);
    applyBoardGrooveConfig({ boardGroove: 'on' });
    expect(compiled(water.mesh.material)).toEqual(classic);
    water.dispose();
  });

  it('draws the groove on the Canyon\'s steep face, and the strip gives way to it as the sea does', () => {
    applyBoardGrooveConfig({ boardGroove: 'on' });
    steepLook.on = true;
    try {
      const water = new WaterSurface({ ...source, writeSteep: (into) => into.fill(0) });
      water.setLook('rich');
      water.update();
      const strip = water.mesh.children.find((child) => child.name === 'steep face') as Mesh<BufferGeometry>;
      water.setBoardGroove(view(3, -2, 0.7));
      // The strip's points are never taken for the fine patch's, nor the other way.
      const flags = [...new Set(strip.geometry.getAttribute('onPatch').array as Float32Array)];
      expect(flags).toEqual([STRIP_FLAG, STRIP_FLAG + 1, STRIP_FLAG + 2]);
      expect(GROOVE_PATCH.flag).toBeLessThan(Number(ON_STRIP));
      const hole = 'if ( steepShown > 0.5 && true && steepHole( vSteepOwn ) ) discard;';
      const sea = compiled(water.mesh.material), fine = compiled(fineOf(water).material);
      expect(sea.fragment).toContain(hole);
      // The strip gives way under the fine patch too, by its water's own place; the patch draws the wall there, whatever a strip's edge does.
      expect(sea.fragment).toContain('groovePatchInside( false ? vSteepOwn : vWaterWorld.xz )');
      expect(compiled((strip.material as unknown as Material[])[0]).fragment).toContain(`groovePatchInside( ${STRIP_FLAG}.0 > ${ON_STRIP} ? vSteepOwn : vWaterWorld.xz )`);
      // The patch lies on the sea and on the wall: its program is neither's alone, and it hands its pixels what only the wall's know in the sea's.
      expect(fine.fragment).toContain(`vPatch > ${ON_STRIP}`);
      expect(fine.vertex).toContain('varying vec3 vSteepNormal;');
      // Its points become the wall's while it runs: a fixed answer there would not even compile.
      expect(fine.vertex).toContain(`bool onSteep = onPatch > ${ON_STRIP};`);
      expect(fine.vertex).not.toContain('const bool onSteep');
      expect(sea.vertex + sea.fragment).not.toMatch(/groove(WallUp|Unrolled)/);
      expect(fine.fragment).not.toContain('if ( steepShown > 0.5 && vPatch');
      expect(fine.fragment).not.toContain('&& steepOther(');
      // Every way to a slice is the one in space, turned level with the wall.
      expect(fine.vertex + fine.fragment).not.toMatch(/xz - (older|newer|grooveSlices)/);
      expect(fine.vertex).toContain('vPatch = 4.0;');
      expect(fine.vertex.indexOf('vec2 wallAt = waterXZ;')).toBeGreaterThan(fine.vertex.indexOf('waterHeight = groovePatchCoarse( waterXZ );'));
      expect(fine.vertex.indexOf('float grooveBeside = waterHeight;')).toBeGreaterThan(fine.vertex.indexOf('vGrooveOn = grooveOn = '));
      // Its pixels are told the strip's own numbers, before any light is worked out from them: else its rim is an edge on the wall.
      const told = ['onSteep = true;', 'transformed.y -= wallLift;', 'vWaterDepth - wallLift', 'vWaterWorld = '].map((line) => fine.vertex.indexOf(line));
      expect(told[0]).toBeGreaterThan(0);
      expect(told).toEqual([...told].sort((a, b) => a - b));
      // Seen face on, the edge of its foam goes in and out by a few centimetres, not by a share of its width.
      expect(fine.fragment).not.toContain('wallFoam');
      setGrooveFoam(true);
      try {
        const { fragment } = compiled(fineOf(water).material);
        expect(fragment.match(/wallFoam/g)).toHaveLength(4);
        expect(fragment.indexOf('float wallFoam')).toBeGreaterThan(fragment.indexOf('groove = vGrooveKept'));
      } finally { setGrooveFoam(false); }
      // Seen face on, its edges take no light of their own: they were two pale beams up to the crest. The same with the turn's foam in it and with its wall broken up, and the groove's shade is laid on once.
      for (const [foam, grooveWall] of [[false, undefined], [true, undefined], [false, 'broken'], [true, 'broken']] as const) {
        applyBoardGrooveConfig({ boardGroove: 'on', grooveWall });
        setGrooveFoam(foam);
        const { vertex, fragment } = compiled(fineOf(water).material);
        for (const line of ['grooveLight.y * groove.w', 'grooveLight.y * groove.w * ( 1.0 - grooveFace() )', 'reflectedLight.directDiffuse *= grooveBody;', 'reflectedLight.indirectDiffuse *= grooveBody;', 'reflectedLight.indirectSpecular *= grooveShade;']) expect(fragment.split(line).length, line).toBe(2);
        expect(fragment.includes('grooveFed')).toBe(foam);
        expect(vertex + fragment).not.toMatch(/xz - (older|newer|grooveSlices)/);
      }
      applyBoardGrooveConfig({ boardGroove: 'on' });
      setGrooveFoam(false);
      expect(compiled(fineOf(water).material)).toEqual(fine);
      expect(fine.fragment.indexOf('grooveUp = normalize( vGrooveUp );')).toBeLessThan(fine.fragment.indexOf('float grooveBody'));
      // The deep rows of the 96 m patch, drawn without its early ends, leave the strip its hole too.
      expect(compiled(createDeepMaterial(water.mesh.material, (make) => make(), richPatchDiscard)).fragment).toContain(hole);
      water.dispose();
    } finally { steepLook.on = false; }
  });

  it('thins a turn\'s foam by the way along the wall behind the tail, not by the level way', () => {
    setGrooveFoam(true);
    try {
      // Straight up a wall of 63 degrees, a mark every half metre level: a metre and more along it.
      const lies = [undefined, 'wall'].map((on) => {
        const groove = new BoardGrooveView(buildBoardShape()), packed: number[] = [];
        for (const [behind, age] of [[0, -1], [1, -1], [1.5, 0.1], [2, 0.2], [2.5, 0.3]]) packed.push(0, behind, 0, -1, 0.2, 0.1, 0.45, 1, 0.05, 0.05, 1, age);
        groove.fed.at = (_time, out, at) => { out[at] = 1; out[at + 1] = 0; };
        const step = () => groove.update(packed, 5, 10, 0, { x: 0, z: 0 }, [0, 0, 0, 0, 1, 0, 0, 1]);
        step();
        if (on) { (groove as unknown as { far(a: number, b: number): number }).far = (a, b) => 2.236 * Math.abs(packed[a * GROOVE_STRIDE + 1] - packed[b * GROOVE_STRIDE + 1]); step(); }
        return [1, 2, 3, 4].map((i) => groove.lies[2 * i]);
      });
      expect(lies[0]).toEqual([1, 1, 1, expect.closeTo(0.903, 2)]);
      expect(lies[1][1]).toBeLessThan(1);
      expect(lies[1][3]).toBeLessThan(0.1);
    } finally { setGrooveFoam(false); }
  });

  it('lets the foam come in along the way where the board has left the water, and cuts nothing off under a board that rides', () => {
    setGrooveFoam(true);
    try {
      const lies = (rows: [behind: number, age: number, width: number][]) => {
        const groove = new BoardGrooveView(buildBoardShape()), packed: number[] = [];
        for (const [behind, age, width] of rows) packed.push(0, behind, 0, -1, 0.2, 0.1, width, 1, 0.05, 0.05, 1, age);
        groove.fed.at = (_time, out, at) => { out[at] = 1; out[at + 1] = 0; };
        groove.update(packed, rows.length, 10, 0, { x: 0, z: 0 }, [0, 0, 0, 0, 1, 0, 0, 1]);
        return rows.map((_, i) => groove.lies[2 * i]);
      };
      expect(lies([[0, -1, 0.45], [1, -1, 0.45], [1.2, 0.1, 0.45], [1.6, 0.2, 0.45]])).toEqual([0, 1, 1, 1]);
      // Nothing of the hull in the water: the newest mark is the groove's end.
      expect(lies([[1, 0.1, 0.45], [1.4, 0.2, 0.45], [1.8, 0.3, 0.45]])).toEqual([0, expect.closeTo(0.5, 5), 1]);
      // It rides on after a hop: the older part ends at its own newest mark.
      expect(lies([[0, -1, 0.45], [0.2, -1, 0.45], [0.4, 0.1, 0.45], [0.6, 0.3, -0.45], [1, 0.4, 0.45]])).toEqual([0, 1, 1, 0, expect.closeTo(0.5, 5)]);
    } finally { setGrooveFoam(false); }
  });

  it('lays the fine patch round the board and its groove, and only where the 96 m patch draws', () => {
    applyBoardGrooveConfig({ boardGroove: 'on' });
    const water = new WaterSurface(source);
    water.setLook('rich');
    const heading = 0.7;
    const groove = view(3, -2, heading);
    water.setBoardGroove(groove);
    // The mark left this very moment lies on the tail's own slice: left out.
    expect(grooveUniforms.grooveCount.value).toBe(3);
    const fine = fineOf(water);
    const camera = new PerspectiveCamera();
    camera.position.set(0, 4, 6);
    camera.lookAt(new Vector3(3, 0, -2));
    camera.updateMatrixWorld();
    const draw = () => fine.onBeforeRender(undefined as never, undefined as never, camera, undefined as never, undefined as never, undefined as never);
    draw();
    expect(groovePatchUniforms.groovePatchActive.value).toBe(1);
    const { x, y } = groovePatchUniforms.groovePatchHalf.value;
    expect(y * 2).toBeGreaterThan(6);
    expect(y * 2).toBeLessThan(8.5);
    expect(x * 2).toBeLessThan(3.5);
    // The drawn corner and the program's frame are the same place.
    const frame: Vector4 = groovePatchUniforms.groovePatchFrame.value;
    const corner = new Vector3(0.5, 0, 0.5).applyMatrix4(fine.matrixWorld);
    const dx = corner.x - frame.x;
    const dz = corner.z - frame.y;
    expect(dx * frame.z - dz * frame.w).toBeCloseTo(x, 6);
    expect(dx * frame.w + dz * frame.z).toBeCloseTo(y, 6);
    // Every fourth line for a camera as far off as the ride's, finer only for one right beside the board.
    const step = () => (fine.geometry.userData.ranges as GrooveRange[]).find(({ start }) => start === fine.geometry.drawRange.start)?.step;
    camera.position.set(3, 5, 9);
    camera.updateMatrixWorld();
    draw();
    expect(step()).toBe(4);
    camera.position.set(3, 1.2, -2);
    camera.updateMatrixWorld();
    draw();
    expect(step()).toBeLessThan(4);
    // No groove: gone, and the coarser water whole again.
    groove.clear();
    water.setBoardGroove(groove);
    expect(fine.visible).toBe(false);
    expect(groovePatchUniforms.groovePatchActive.value).toBe(0);
    // Beyond the 96 m patch the same.
    water.setBoardGroove(view(75, 70, heading));
    draw();
    expect(groovePatchUniforms.groovePatchActive.value).toBe(0);
    water.dispose();
  });

  it('builds the fine patch\'s program before the first groove, drawn once at no size, and follows the water\'s material', () => {
    applyBoardGrooveConfig({ boardGroove: 'on' });
    const water = new WaterSurface(source);
    water.setLook('rich');
    const none = new BoardGrooveView(buildBoardShape());
    const count = water.mesh.children.length;
    water.setBoardGroove(none);
    expect(water.mesh.children.length).toBe(count + 1);
    const fine = fineOf(water);
    expect(fine.visible).toBe(true);
    expect([fine.scale.x, fine.scale.z]).toEqual([0, 0]);
    expect(groovePatchUniforms.groovePatchActive.value).toBe(0);
    const camera = new PerspectiveCamera();
    camera.updateMatrixWorld();
    const draw = () => fine.onBeforeRender(undefined as never, undefined as never, camera, undefined as never, undefined as never, undefined as never);
    draw();
    water.setBoardGroove(none);
    expect(fine.visible).toBe(false);
    // The water's program or its sky changed: once more.
    water.mesh.material.needsUpdate = true;
    water.mesh.material.envMapIntensity = 0.31;
    water.setBoardGroove(none);
    expect(fine.visible).toBe(true);
    expect(fine.material.envMapIntensity).toBe(0.31);
    applyBoardGrooveConfig(undefined);
    water.setBoardGroove(none);
    expect(fine.visible).toBe(false);
    water.dispose();
  });

  it('carries the slices along the hull with the drawn board, and leaves out marks it has not reached yet', () => {
    const groove = new BoardGrooveView(buildBoardShape());
    const packed = [[0, 0, -1], [0, -1, -1], [0, -1, 0.01], [0, -1.3, 0.05]].flatMap(([x, z, age]) => [x, z, 0, 1, 0.1, 0.1, 0.4, 0, 0, 0, 0, age]);
    groove.update(packed, 4, 5, -0.03, { x: 0, z: -0.2 }, [0, 0, -0.2, 0, 0, 0, 1, 1]);
    expect(groove.count).toBe(3);
    expect(groove.slices[1]).toBeCloseTo(-0.2, 6);
    expect(groove.slices[2 * GROOVE_STRIDE + 1]).toBeCloseTo(-1.3, 6);
    expect(groove.slices[2 * GROOVE_STRIDE + 11]).toBeCloseTo(0.02, 6);
  });

  it('runs out where the board came up, instead of ending like a tube cut through, and is left alone behind a board in the water', () => {
    const deep = 0.25;
    const mark = (z: number, age: number, width = 0.4) => [0, z, 0, 1, deep, deep / 2, width, 1, 0.04, 0.05, 1, age];
    const cuts = (packed: number[][]) => {
      const groove = new BoardGrooveView(buildBoardShape());
      groove.update(packed.flat(), packed.length, 5, 0, { x: 0, z: 0 }, [0, 0.4, 0, 0, 0, 0, 1, 1]);
      return Array.from({ length: groove.count }, (_, i) => [...groove.slices.slice(i * GROOVE_STRIDE + 4, i * GROOVE_STRIDE + 10)]);
    };
    const old = Array.from({ length: 12 }, (_, k) => mark(-2 - 0.2 * k, 0.1 + 0.02 * k));
    // The board clear of the water, and the board back in it: its new groove does not run on from the old one.
    const live = [0, 0, 0, 1, 0.02, 0.02, 0.4, 0, 0, 0, 0, -1];
    const back = [live, [...live.slice(0, 1), -1, ...live.slice(2)], mark(-1.5, 0.05, -0.4), ...old];
    for (const [cut, from] of [[cuts(old), 0], [cuts(back), 2]] as const) {
      expect(cut[from][0]).toBe(0);
      for (let i = from + 1; i < cut.length; i += 1) expect(cut[i][0] - cut[i - 1][0]).toBeLessThanOrEqual(GROOVE_LOOK.runOut * 0.5 + 1e-6);
      expect(cut[cut.length - 1][0]).toBeCloseTo(deep, 5);
      // Both sides, the push and the water standing at the edges go down together.
      expect(cut[from + 1][1]).toBeCloseTo(cut[from + 1][0] / 2, 5);
      expect(cut[from + 1][3]).toBeCloseTo(cut[from + 1][0] / deep, 5);
    }
    const turning = [[...mark(0, -1)], [...mark(-1, -1)], ...old.map((slice, k) => [slice[0], -1.2 - 0.2 * k, ...slice.slice(2)])];
    for (const cut of cuts(turning)) expect(cut[0]).toBeCloseTo(deep, 6);
  });

  it('draws an edge steep enough to be seen, and no higher than the law is good to', () => {
    const { high, wide } = GROOVE_LOOK.lip;
    const steepest = Math.atan((high / wide) * Math.SQRT2 * Math.exp(-0.5)) * 180 / Math.PI;
    expect(steepest).toBeGreaterThan(10);
    expect(steepest).toBeLessThan(20);
    expect(high).toBeLessThanOrEqual(0.02);
  });

  it('draws a slow board and a fast straight one soft, with no steeper light than the ripples have', () => {
    const { slope, line, shade, blend } = GROOVE_LOOK.soft;
    expect(slope).toBeLessThanOrEqual(0.2);
    expect(line).toBe(0);
    expect(shade).toBeLessThanOrEqual(0.5);
    expect(blend + 0.06).toBeGreaterThanOrEqual(0.15);
    /** `speed` m/s straight on, wobbling 1 cm to each side, cut `deep` m. */
    const straight = (speed: number, deep: number) => {
      const packed: number[] = [];
      for (let k = 0; k <= 22; k += 1) packed.push(0.01 * Math.sin(k), (-speed * k) / 24, Math.sin(0.01 * Math.cos(k)), 1, deep, deep / 2, 0.4, 0, 0, 0, 1, k === 0 ? -1 : k / 24);
      const groove = new BoardGrooveView(buildBoardShape());
      groove.update(packed, 23, 10, 0, { x: 0, z: 0 }, [0, 0.4, 0, 0, 0, 0, 1, 1]);
      return Math.max(...groove.hard);
    };
    expect(straight(12, 0.07)).toBe(0);
    expect(straight(5, 0.26)).toBe(0);
  });

  it('goes over from a hard turn to the soft along the path, never from one mark to the next', () => {
    // 10 m/s: straight again for the last third of a second, before that a turn of 5 m radius.
    const packed: number[] = [];
    let [x, z, heading] = [0, 0, 0];
    for (let k = 0; k <= 22; k += 1) {
      packed.push(x, z, Math.sin(heading), Math.cos(heading), 0.1, 0.2, 0.4, 0, 0, 0, 1, k === 0 ? -1 : k / 24);
      x -= Math.sin(heading) * 0.4;
      z -= Math.cos(heading) * 0.4;
      if (k > 8) heading += 0.08;
    }
    const groove = new BoardGrooveView(buildBoardShape());
    groove.update(packed, 23, 10, 0, { x: 0, z: 0 }, [0, 0.4, 0, 0, 0, 0, 1, 1]);
    const hard = [...groove.hard.slice(0, 23)];
    expect(hard[0]).toBe(0);
    expect(hard[16]).toBe(1);
    for (let i = 1; i < 23; i += 1) expect(Math.abs(hard[i] - hard[i - 1])).toBeLessThanOrEqual(0.4 / GROOVE_LOOK.hard.over + 1e-6);
  });

  it('eases the speed its look hangs on, so that no picture jumps, and starts afresh with a new groove', () => {
    const run = (groove: BoardGrooveView, speed: number, time: number) => {
      const packed = Array.from({ length: 13 }, (_, k) => [0, (-speed * k) / 24, 0, 1, 0.1, 0.2, 0.4, 0, 0, 0, 1, k === 0 ? -1 : k / 24]).flat();
      groove.update(packed, 13, time, 0, { x: 0, z: 0 }, [0, 0.4, 0, 0, 0, 0, 1, 1]);
      return groove.speed;
    };
    const groove = new BoardGrooveView(buildBoardShape());
    expect(run(groove, 6.3, 10)).toBeCloseTo(6.3, 5);
    const next = run(groove, 5.3, 10 + 1 / 60);
    expect(next).toBeLessThan(6.3);
    expect(next).toBeGreaterThan(6.2);
    expect(run(groove, 5.3, 10 + 1 / 60)).toBe(next);
    expect(run(groove, 5.3, 2)).toBeCloseTo(5.3, 5);
  });

  it('leaves no foam behind a fast straight board, whose cut is 7 cm at most', () => {
    expect(GROOVE_LOOK.white.cut.from).toBeGreaterThan(0.07);
    expect(GROOVE_LOOK.white.deep.from).toBeGreaterThan(0.07);
  });

  it('lets the turn\'s white line begin where the groove ends, and gives today\'s line back once off', () => {
    const lines = (mesh: BoardFanMesh) => mesh.group.children.map((child) => (child as unknown as { material: { fragmentShader: string } }).material.fragmentShader);
    const mesh = new BoardFanMesh();
    const before = lines(mesh);
    expect(before.join('')).not.toContain('grooveGone');
    applyBoardGrooveConfig({ boardGroove: 'on' });
    const on = lines(mesh);
    expect(on.filter((text) => text.includes('grooveGone'))).toHaveLength(1);
    expect(on.filter((text, k) => text !== before[k])).toHaveLength(1);
    applyBoardGrooveConfig(undefined);
    expect(lines(mesh)).toEqual(before);
    expect(() => grooveLine('void main() {}', true)).toThrow();
    mesh.dispose();
  });

  it('lies along the bend of a hard turn, with all of it on the patch and a grid line on each edge', () => {
    applyBoardGrooveConfig({ boardGroove: 'on' });
    // A second of a turn of 5 m radius at 8 m/s: it ends a right angle round, 5 m behind and to the side.
    const radius = 5;
    const packed = [0, 0, 0, 1, 0.1, 0.2, 0.4, 0, 0, 0, 1, -1];
    for (let k = 1; k <= 24; k += 1) {
      const angle = (8 * k) / 24 / radius;
      packed.push(radius * (Math.cos(angle) - 1), -radius * Math.sin(angle), Math.sin(angle), Math.cos(angle), 0.1, 0.2, 0.4, 0, 0, 0, 1, k / 24);
    }
    const groove = new BoardGrooveView(buildBoardShape());
    groove.update(packed, 25, 10, 0, { x: 0, z: 0 }, [0, 0.4, 0, 0, 0, 0, 1, 1]);
    const water = new WaterSurface(source);
    water.setLook('rich');
    water.setBoardGroove(groove);
    const { x: cx, y: cz, z: cos, w: sin } = groovePatchUniforms.groovePatchFrame.value;
    const { x: half, y: long } = groovePatchUniforms.groovePatchHalf.value;
    expect(half).toBeLessThan(GROOVE_PATCH.aside);
    // The last marks, faded by then, lie beyond the patch's far end.
    for (let i = 0; i < groove.count - 3; i += 1) {
      const dx = groove.slices[i * GROOVE_STRIDE] - cx;
      const dz = groove.slices[i * GROOVE_STRIDE + 1] - cz;
      expect(Math.abs(dx * cos - dz * sin)).toBeLessThan(half - GROOVE_PATCH.blend);
      expect(Math.abs(dx * sin + dz * cos)).toBeLessThan(long);
      // Never so far across the patch that its lines run along the groove no more.
      expect(groove.slices[i * GROOVE_STRIDE + 2] * sin + groove.slices[i * GROOVE_STRIDE + 3] * cos).toBeGreaterThan(0.5);
    }
    const { groovePath, grooveEdge } = groovePatchUniforms;
    for (const [k, edge] of grooveEdge.value.entries()) {
      expect(edge).toBeGreaterThan(0);
      expect(Math.abs(groovePath.value[k]) + edge).toBeLessThan(1);
    }
    expect(groove.speed).toBeCloseTo(8, 0);
    expect(grooveUniforms.grooveWhite.value).toBe(1);
    // A hard turn all along, as the owner accepted it.
    for (let i = 0; i < 20; i += 1) expect(groove.hard[i]).toBe(1);
    // Wider toward the old end, as the groove's edges move out.
    expect(grooveEdge.value[12] * half).toBeGreaterThan(grooveEdge.value[5] * half);
    water.dispose();
  });

  it('is a grid of about 14,000 points with a hanging rim', () => {
    const geometry = createGroovePatchGeometry();
    const skirt = geometry.getAttribute('skirt').array as Float32Array;
    const hanging = skirt.reduce((sum, value) => sum + value, 0);
    expect(hanging).toBe(2 * (GROOVE_PATCH.across + GROOVE_PATCH.along));
    expect(skirt.length - hanging).toBe((GROOVE_PATCH.across + 1) * (GROOVE_PATCH.along + 1));
    expect(new Set(geometry.getAttribute('onPatch').array as Float32Array)).toEqual(new Set([GROOVE_PATCH.flag]));
  });
});

describe('?grooveWall=broken: the groove\'s wall for a low camera', () => {
  afterEach(() => {
    applyBoardGrooveConfig(undefined);
    setGrooveFoam(false);
    vi.unstubAllGlobals();
  });

  it('is asked for beside the groove only, and at the Canyon', () => {
    expect(boardGrooveConfig('canyon', '?boardGroove=on&grooveWall=broken')).toEqual({ boardGroove: 'on', grooveWall: 'broken' });
    expect(boardGrooveConfig('canyon', '?boardGroove=on')).toEqual({ boardGroove: 'on' });
    expect(boardGrooveConfig('canyon', '?grooveWall=broken')).toEqual({});
    expect(boardGrooveConfig('pool', '?boardGroove=on&grooveWall=broken')).toEqual({});
  });

  it('changes the fine patch\'s program alone, and off leaves it to the letter', () => {
    const water = new WaterSurface(source);
    water.setLook('rich');
    applyBoardGrooveConfig({ boardGroove: 'on' });
    water.setBoardGroove(view(3, -2, 0.7));
    const programs = () => [compiled(water.mesh.material), compiled(fineOf(water).material)];
    for (const foam of [false, true]) {
      applyBoardGrooveConfig({ boardGroove: 'on' });
      setGrooveFoam(foam);
      const [sea, fine] = programs();
      expect(sea.key + fine.key + sea.vertex + sea.fragment + fine.vertex + fine.fragment).not.toMatch(/broken/i);
      expect(fine.vertex + fine.fragment).not.toContain('grooveWall');
      const version = water.mesh.material.version;
      applyBoardGrooveConfig({ boardGroove: 'on', grooveWall: 'broken' });
      expect(water.mesh.material.version).toBeGreaterThan(version);
      const [seaBroken, broken] = programs();
      expect([seaBroken.vertex, seaBroken.fragment]).toEqual([sea.vertex, sea.fragment]);
      expect(broken.key).not.toBe(fine.key);
      for (const program of [broken.vertex, broken.fragment]) expect(program.split('uniform vec2 grooveWall;').length).toBe(2);
      // With a high camera every added factor is 1: the weight stands in each.
      expect(broken.fragment).toContain('grooveBroken = grooveWall.x *');
      expect(broken.fragment.match(/texture/g)?.length).toBe(fine.fragment.match(/texture/g)?.length);
      applyBoardGrooveConfig({ boardGroove: 'on' });
      expect(programs()).toEqual([sea, fine]);
    }
    water.dispose();
  });

  it('is whole for the film\'s camera and the side view, and gone for the front view and the one behind', () => {
    const seen = (up: number, away: number) => {
      grooveWallSeen(up, away);
      return grooveWallUniforms.grooveWall.value.x;
    };
    expect(seen(1.1, 16)).toBe(1);
    expect(seen(1.8, 14)).toBe(1);
    expect(seen(-1, 14)).toBe(1);
    expect(seen(3.5, 10.3)).toBe(0);
    expect(seen(2.6, 6.5)).toBe(0);
    expect(seen(Math.tan((11.5 * Math.PI) / 180), 1)).toBeCloseTo(0.5);
  });

  it('keeps a place\'s wave as it ages', () => {
    const wave = (time: number, age: number) => {
      grooveWallAt(time);
      return Math.sin(5 * (grooveWallUniforms.grooveWall.value.y - GROOVE_WALL.pace * age));
    };
    for (const later of [0.1, 0.37, 0.9]) expect(wave(1234.5 + later, 0.05 + later)).toBeCloseTo(wave(1234.5, 0.05), 6);
  });
});

describe('?grooveFold=out: a groove whose path turns within its own width', () => {
  afterEach(() => {
    applyBoardGrooveConfig(undefined);
    setGrooveFoam(false);
  });
  const deep = 0.22, way = 0.25;
  /** The hull's two slices, then marks `way` m apart along a path of the given turns, degrees from mark to mark; those in `cut` don't run on. */
  const drawn = (turns: number[], cut: number[] = []) => {
    const packed = [[0, 1, 0, 1, deep, deep / 2, 0.5, 1, 0.04, 0.05, 1, -1], [0, 0, 0, 1, deep, deep / 2, 0.5, 1, 0.04, 0.05, 1, -1]];
    let x = 0, z = 0, at = 0;
    turns.forEach((turn, k) => {
      const half = (turn * Math.PI) / 360;
      at += half;
      x -= way * Math.sin(at);
      z -= way * Math.cos(at);
      at += half;
      packed.push([x, z, Math.sin(at), Math.cos(at), deep, deep / 2, cut.includes(k) ? -0.5 : 0.5, 1, 0.04, 0.05, 1, 0.03 * (k + 1)]);
    });
    const groove = new BoardGrooveView(buildBoardShape());
    // Twice: its look hangs on the speed, which is there with the second picture.
    for (const time of [5, 5]) groove.update(packed.flat(), packed.length, time, 0, { x: 0, z: 0 }, [0, 0.4, 1, 0, 0, 0, 1, 1]);
    return { depth: Array.from({ length: groove.count }, (_, i) => groove.slices[i * GROOVE_STRIDE + 4]), hard: [...groove.hard.slice(0, groove.count)], all: [...groove.slices.slice(0, groove.count * GROOVE_STRIDE), ...groove.hard, ...groove.foam] };
  };
  const both = (turns: number[], cut?: number[]) => {
    applyBoardGrooveConfig({ boardGroove: 'on' });
    const today = drawn(turns, cut);
    applyBoardGrooveConfig({ boardGroove: 'on', grooveFold: 'out' });
    return { today, now: drawn(turns, cut) };
  };

  it('is asked for beside the groove only, and at the Canyon', () => {
    expect(boardGrooveConfig('canyon', '?boardGroove=on&grooveFold=out')).toEqual({ boardGroove: 'on', grooveFold: 'out' });
    expect(boardGrooveConfig('canyon', '?grooveFold=out')).toEqual({});
    expect(boardGrooveConfig('pool', '?boardGroove=on&grooveFold=out')).toEqual({});
  });

  it('leaves a hard turn of 3 m to the last digit as it is', () => {
    const { today, now } = both(Array.from({ length: 16 }, () => (way / 3) * (180 / Math.PI)));
    expect(Math.max(...today.hard)).toBeGreaterThan(0.9);
    expect(now.all).toEqual(today.all);
  });

  it('runs out toward a fold from both sides and is soft there, and leaves the rest and the hull\'s own part', () => {
    const turns = Array.from({ length: 20 }, (_, k) => (k === 7 || k === 8 ? 50 : 3));
    const { today, now } = both(turns);
    const at = now.depth.indexOf(Math.min(...now.depth));
    expect(at).toBeGreaterThanOrEqual(8);
    expect(at).toBeLessThanOrEqual(10);
    expect(now.depth[at]).toBeLessThan(0.01);
    expect(now.hard[at]).toBeLessThan(0.05);
    for (let i = 3; i < now.depth.length; i += 1) expect(Math.abs(now.depth[i] - now.depth[i - 1])).toBeLessThanOrEqual(GROOVE_LOOK.runOut * way * 1.02);
    expect(now.depth.slice(0, 4)).toEqual(today.depth.slice(0, 4));
    expect(now.depth.slice(-4)).toEqual(today.depth.slice(-4));
  });

  it('takes the groove away without a jump from picture to picture, while the board lays the fold', () => {
    const views = [0, 1].map(() => new BoardGrooveView(buildBoardShape())), marks: number[][] = [];
    const before = [new Map<string, number>(), new Map<string, number>()];
    let x = 0, z = 0, at = 0, laid = 0, most = 0, least = deep;
    for (let picture = 0; picture < 90; picture += 1) {
      const time = picture / 60;
      while (laid * GROOVE.every <= time) {
        at += ((laid === 16 || laid === 17 ? 80 : 3) * Math.PI) / 180;
        x += way * Math.sin(at); z += way * Math.cos(at);
        marks.unshift([x, z, Math.sin(at), Math.cos(at), deep, deep / 2, laid === 17 ? -0.5 : 0.5, 1, 0.04, 0.05, 1, laid * GROOVE.every]);
        laid += 1;
      }
      const lives = [1, 0].map((k) => [x + k * Math.sin(at), z + k * Math.cos(at), Math.sin(at), Math.cos(at), deep, deep / 2, 0.5, 1, 0.04, 0.05, 1, -1]);
      const packed = [...lives, ...marks.map((mark) => [...mark.slice(0, 11), time - mark[11]])].slice(0, 30);
      // How much each mark's depth changed since the picture before, today and with the fold.
      const [today, now] = views.map((groove, k) => {
        applyBoardGrooveConfig({ boardGroove: 'on', ...(k ? { grooveFold: 'out' as const } : {}) });
        groove.update(packed.flat(), packed.length, time, 0, { x: 0, z: 0 }, [x, 0.4, z, 0, Math.sin(at / 2), 0, Math.cos(at / 2), 1]);
        const depths = new Map<string, number>(), changes = new Map<string, number>();
        for (let i = 2; i < groove.count; i += 1) {
          const born = (time - groove.slices[i * GROOVE_STRIDE + 11]).toFixed(3), depth = groove.slices[i * GROOVE_STRIDE + 4];
          depths.set(born, depth); changes.set(born, Math.abs(depth - (before[k].get(born) ?? depth)));
          if (k && picture > 60) least = Math.min(least, depth);
        }
        before[k] = depths;
        return changes;
      });
      for (const [born, change] of now) most = Math.max(most, change - today.get(born)!);
    }
    expect(least).toBeLessThan(0.01);
    expect(most).toBeLessThan((deep / GROOVE_LOOK.folds / 60) * 1.5);
  });

  it('runs out before a cut as well as after it: today only the older side does', () => {
    const { today, now } = both(Array.from({ length: 16 }, () => 3), [8]), at = today.depth.indexOf(0);
    expect(today.depth[at - 1]).toBeCloseTo(deep, 5);
    expect(now.depth[at - 1]).toBe(0);
    expect(now.depth.slice(at)).toEqual(today.depth.slice(at));
  });
});

describe('?grooveBank=on: the water pushed aside, drawn beside the groove', () => {
  afterEach(() => {
    applyBoardGrooveConfig(undefined);
    applyWaterMoodConfig(undefined);
  });
  /** A path of marks 0.25 m apart that bends by \`turns\`, degrees each, with the same bank beside every one; the first two slices are the hull's. */
  const drawn = (turns: number[], cut: number[] = [], live = 2, time = 5, groove = new BoardGrooveView(buildBoardShape())) => {
    const packed = new Float32Array(grooveFloats(true)), count = turns.length;
    let x = 0, z = 0, at = 0;
    turns.forEach((turn, i) => {
      at += (turn * Math.PI) / 180;
      if (i > 0) { x -= 0.25 * Math.sin(at); z -= 0.25 * Math.cos(at); }
      packed.set([x, z, Math.sin(at), Math.cos(at), 0.2, 0.1, cut.includes(i) ? -0.45 : 0.45, 1, 0.04, 0.05, 1, i < live ? -1 : 0.03 * (i - live + 1)], i * GROOVE_STRIDE);
      packed[GROOVE_BANK_AT + i] = -0.1;
    });
    groove.update(packed, count, time, 0, { x: 0, z: 0 }, [0, 0.4, 0, 0, 0, 0, 1, 1]);
    return { groove, bank: [...groove.bank.slice(0, groove.count)] };
  };

  it('is asked for beside the groove only, and at the Canyon', () => {
    expect(boardGrooveConfig('canyon', '?boardGroove=on&grooveBank=on')).toEqual({ boardGroove: 'on', grooveBank: 'on' });
    expect(boardGrooveConfig('canyon', '?boardGroove=on')).toEqual({ boardGroove: 'on' });
    expect(boardGrooveConfig('canyon', '?grooveBank=on')).toEqual({});
    expect(boardGrooveConfig('pool', '?boardGroove=on&grooveBank=on')).toEqual({});
  });

  it('changes the fine patch\'s program alone, and off leaves it to the letter', () => {
    const water = new WaterSurface(source);
    water.setLook('rich');
    const both = () => [compiled(water.mesh.material), compiled(fineOf(water).material)];
    applyBoardGrooveConfig({ boardGroove: 'on' });
    water.setBoardGroove(view(3, -2, 0.7));
    const [sea, fine] = both();
    applyBoardGrooveConfig({ boardGroove: 'on', grooveBank: 'on' });
    const [bankedSea, banked] = both();
    expect(banked.key).toBe(fine.key.replace('-groove', '-groove-bank'));
    expect([bankedSea.vertex, bankedSea.fragment]).toEqual([sea.vertex, sea.fragment]);
    expect(fine.vertex + fine.fragment).not.toMatch(/bank/i);
    // The points work it out and hand the pixels its slope: a pixel that looked for it among the few pieces beside it drew thin lines.
    expect(banked.vertex).toContain('float grooveBankAt(');
    expect(banked.fragment.replace('varying vec2 vBankSlope;\n', '').replace('\n  waterSlope += vBankSlope;', '')).toBe(fine.fragment);
    // It comes last, over the water that lies on the bottom, and under the board it stays below the bottom.
    const last = banked.vertex.indexOf('waterHeight += mix( min( bankHere, bankRoom ), bankHere,');
    expect(last).toBeGreaterThan(banked.vertex.indexOf('waterHeight = mix( waterHeight, min( waterHeight, grooveWas - grooveDeep )'));
    applyBoardGrooveConfig({ boardGroove: 'on' });
    expect(both()).toEqual([sea, fine]);
    water.dispose();
  });

  it('draws the ride\'s own law', () => {
    const water = new WaterSurface(source);
    water.setLook('rich');
    applyBoardGrooveConfig({ boardGroove: 'on', grooveBank: 'on' });
    water.setBoardGroove(view(3, -2, 0.7));
    const program = compiled(fineOf(water).material).vertex, from = program.indexOf('float grooveBankAt(');
    const body = program.slice(program.indexOf('{', from) + 1, program.indexOf('\n}', from)).replace(/float (\w+) =/g, 'const $1 =');
    const law = new Function('across', 'of', `const { abs, max, min, sqrt, exp } = Math, smoothstep = ( a, b, x ) => { const t = min( 1, max( 0, ( x - a ) / ( b - a ) ) ); return t * t * ( 3 - 2 * t ); };${body}`) as (across: number, of: { x: number; y: number; z: number }) => number;
    let highest = 0;
    for (const bank of [-0.3, -0.05, 0.004, 0.12]) for (const width of [0.3, 0.7]) for (const age of [0, 0.2, 0.7]) for (let across = -2; across <= 2; across += 0.07) {
      const h = grooveBank({ ...createGrooveSlice(), left: 0.2, right: 0.1, width, bank, age }, across);
      highest = Math.max(highest, h);
      expect(Math.abs(law(across, { x: bank, y: width, z: age }) - h)).toBeLessThan(1e-5);
    }
    expect(highest).toBeGreaterThan(0.25);
    water.dispose();
  });

  it('runs out along the path where the groove begins, at a cut and at a fold, and is whole between', () => {
    for (const grooveFold of [undefined, 'out' as const]) {
      applyBoardGrooveConfig({ boardGroove: 'on', grooveBank: 'on', ...(grooveFold ? { grooveFold } : {}) });
      const whole = drawn(Array.from({ length: 20 }, () => 3)).bank;
      expect(whole[2]).toBeCloseTo(-0.1, 5);
      expect(whole[10]).toBeCloseTo(-0.1, 5);
      expect(whole[whole.length - 1]).toBe(-0);
      const cut = drawn(Array.from({ length: 20 }, () => 3), [10]);
      const at = cut.groove.slices.findIndex((width, k) => k % GROOVE_STRIDE === 6 && width < 0) / GROOVE_STRIDE | 0;
      expect(Math.abs(cut.bank[at - 1])).toBeLessThan(0.001);
      expect(Math.abs(cut.bank[at])).toBeLessThan(0.001);
      for (const bank of [whole, cut.bank]) for (let i = 1; i < bank.length; i += 1) if (i !== at) expect(Math.abs(bank[i] - bank[i - 1])).toBeLessThan(0.06);
    }
    // The path folds: the bank goes with the groove.
    const { groove } = drawn(Array.from({ length: 20 }, (_, k) => (k === 9 || k === 10 ? 50 : 3)));
    drawn(Array.from({ length: 20 }, (_, k) => (k === 9 || k === 10 ? 50 : 3)), [], 2, 5, groove);
    expect(Math.min(...groove.bank.slice(6, 14).map(Math.abs))).toBeLessThan(0.01);
  });

  it('goes over a moment where the board has left the water, not in one picture, and takes nothing of the groove\'s look with it', () => {
    // As `BoardGroove` hands them on: what stood beside the hull, five slices of one age with no cut, then the marks.
    const packed = (out: number, bank: number) => {
      const all = new Float32Array(grooveFloats(true)), beside = bank ? GROOVE.live - 1 : 0;
      for (let i = 0; i < beside + 16; i += 1) {
        const mark = i - beside, age = out + 0.04 * Math.max(0, mark);
        all.set([0, -0.2 * mark, 0, 1, mark < 0 ? 0 : 0.2, mark < 0 ? 0 : 0.1, 0.45, mark < 0 ? 0 : 1, 0, 0, 1, age], i * GROOVE_STRIDE);
        all[GROOVE_BANK_AT + i] = mark < 0 ? bank * Math.max(0, 1 - out / 0.15) : bank;
      }
      return { all, count: beside + 16, first: beside };
    };
    applyBoardGrooveConfig({ boardGroove: 'on', grooveFold: 'out', grooveBank: 'on' });
    const views = [-0.1, 0].map(() => new BoardGrooveView(buildBoardShape()));
    let last = [0.1, 0.1, 0.1];
    for (let picture = 1; picture <= 9; picture += 1) {
      const out = picture / 60, [now, plain] = [-0.1, 0].map((bank, k) => {
        const { all, count, first } = packed(out, bank);
        views[k].update(all, count, 5 + out, 0, { x: 0, z: 0 }, [0, 1, 0, 0, 0, 0, 1, 1]);
        return { first, view: views[k] };
      });
      expect(now.view.speed).toBeCloseTo(plain.view.speed, 5);
      expect([...now.view.hard.slice(now.first + 3, now.first + 16)]).toEqual([...plain.view.hard.slice(3, 16)]);
      const near = [0, 1, 8].map((k) => Math.abs(now.view.bank[now.first + k]));
      near.forEach((bank, k) => { expect(bank).toBeLessThanOrEqual(last[k] + 1e-6); expect(last[k] - bank).toBeLessThan(0.02); });
      last = near;
    }
    expect(last[0]).toBeLessThan(0.001);
    expect(last[1]).toBeLessThan(0.03);
    expect(last[2]).toBeCloseTo(0.1, 5);
  });
});

describe('?grooveAir=top: the groove\'s bubbles light none of the water under them', () => {
  afterEach(() => { applyBoardGrooveConfig(undefined); setGrooveFoam(false); steepLook.on = false; });

  it('is asked for beside the groove only, and at the Canyon', () => {
    expect(boardGrooveConfig('canyon', '?boardGroove=on&grooveAir=top')).toEqual({ boardGroove: 'on', grooveAir: 'top' });
    expect(boardGrooveConfig('canyon', '?boardGroove=on&grooveAir=on')).toEqual({ boardGroove: 'on' });
    expect(boardGrooveConfig('canyon', '?grooveAir=top')).toEqual({});
    expect(boardGrooveConfig('pool', '?boardGroove=on&grooveAir=top')).toEqual({});
  });

  it('changes what the plume and the light through fresh foam read in the fine patch\'s pixels and nothing else, on the wall and off it, with the turn\'s foam and without', () => {
    for (const steep of [false, true]) for (const foam of [false, true]) {
      steepLook.on = steep;
      setGrooveFoam(foam);
      const water = new WaterSurface(steep ? { ...source, writeSteep: (into: Float32Array) => into.fill(0) } : source);
      water.setLook('rich');
      water.update();
      applyBoardGrooveConfig({ boardGroove: 'on' });
      water.setBoardGroove(view(3, -2, 0.7));
      const both = () => [compiled(water.mesh.material), compiled(fineOf(water).material)];
      const [sea, fine] = both();
      expect(fine.key).toContain('-fine');
      applyBoardGrooveConfig({ boardGroove: 'on', grooveAir: 'top' });
      const [topSea, top] = both();
      expect([topSea.vertex, topSea.fragment]).toEqual([sea.vertex, sea.fragment]);
      expect(top.vertex).toBe(fine.vertex);
      expect(top.key).not.toBe(fine.key);
      const rest = (text: string) => text.split('\n').filter((line) => !line.includes('grooveDeepAir')).join('\n'), plume = /.*PLUME_DENSITY \* (vWaterAir|grooveDeepAir) \*.*\n|.*faceDirection, (vWaterAir|grooveDeepAir) \).*\n|.*0\.18 \* waterFreshness\( (vWaterAir|grooveDeepAir) \) \*.*\n/g;
      expect(rest(top.fragment.replace(plume, ''))).toBe(rest(fine.fragment.replace(plume, '')));
      const main = top.fragment.slice(top.fragment.indexOf('void main() {'));
      expect(main.split('grooveDeepAir = ').length).toBe(2);
      expect(main.indexOf('grooveDeepAir = vWaterAirHere;')).toBeLessThan(main.indexOf('if ( vGrooveKept > 0.0 )'));
      expect(main).toContain('-PLUME_DENSITY * grooveDeepAir *');
      expect(main).not.toContain('-PLUME_DENSITY * vWaterAir *');
      expect(main).toContain('0.18 * waterFreshness( grooveDeepAir ) *');
      expect(main).not.toContain('0.18 * waterFreshness( vWaterAir ) *');
      water.dispose();
    }
  });
});

describe('?grooveRim=torn: the white along a turn\'s outer edge runs out along the path', () => {
  afterEach(() => { applyBoardGrooveConfig(undefined); setGrooveFoam(false); steepLook.on = false; });

  it('is asked for beside the groove only, and at the Canyon', () => {
    expect(boardGrooveConfig('canyon', '?boardGroove=on&grooveRim=torn')).toEqual({ boardGroove: 'on', grooveRim: 'torn' });
    expect(boardGrooveConfig('canyon', '?boardGroove=on&grooveRim=on')).toEqual({ boardGroove: 'on' });
    expect(boardGrooveConfig('canyon', '?grooveRim=torn')).toEqual({});
    expect(boardGrooveConfig('pool', '?boardGroove=on&grooveRim=torn')).toEqual({});
  });

  it('goes over from white to none in a metre and more where the shallow side changes from one mark to the next, and at a real end there is little', () => {
    applyBoardGrooveConfig({ boardGroove: 'on', grooveRim: 'torn' });
    const groove = new BoardGrooveView(buildBoardShape()), step = 0.3, count = 24;
    // Marks of a hard turn 0.3 m apart: the newer half is shallow on the right, the older half on the left.
    const marks = (live: boolean) => Array.from({ length: count }, (_, i) => [0, -step * i, 0, 1, i < 12 ? 0.3 : 0.1, i < 12 ? 0.1 : 0.3, 0.45, 1, 0.05, 0.05, 1, live && i < 3 ? -1 : 0.04 * i]).flat();
    const rims = (live: boolean, side: number) => { groove.clear(); groove.update(marks(live), count, 10, 0, { x: 0, z: 0 }, [0, 0.4, 0, 0, 0, 0, 1, 1]); return Array.from({ length: count }, (_, i) => groove.rims[2 * i + side]); };
    const left = rims(true, 0), right = rims(true, 1);
    // One side ends where the other begins.
    expect(left[5]).toBeLessThan(0.01);
    expect(left[20]).toBeGreaterThan(0.99);
    expect(right[5]).toBeGreaterThan(0.99);
    expect(right[20]).toBeLessThan(0.01);
    for (let i = 1; i < count; i += 1) {
      expect(left[i] - left[i - 1]).toBeGreaterThan(-1e-6);
      expect(left[i] - left[i - 1]).toBeLessThan(0.2);
    }
    // On the hull the newest slice is no end; once the board is out, the newest mark is one.
    expect(right[0]).toBeGreaterThan(0.99);
    expect(rims(false, 1)[0]).toBeLessThan(0.51);
  });

  it('changes only how much white lies along the edge in the fine patch\'s pixels', () => {
    for (const steep of [false, true]) for (const foam of [false, true]) {
      steepLook.on = steep;
      setGrooveFoam(foam);
      const water = new WaterSurface(steep ? { ...source, writeSteep: (into: Float32Array) => into.fill(0) } : source);
      water.setLook('rich');
      water.update();
      applyBoardGrooveConfig({ boardGroove: 'on' });
      water.setBoardGroove(view(3, -2, 0.7));
      const both = () => [compiled(water.mesh.material), compiled(fineOf(water).material)];
      const [sea, fine] = both();
      applyBoardGrooveConfig({ boardGroove: 'on', grooveRim: 'torn' });
      const [tornSea, torn] = both();
      expect([tornSea.vertex, tornSea.fragment]).toEqual([sea.vertex, sea.fragment]);
      expect(torn.vertex).toBe(fine.vertex);
      expect(torn.key).not.toBe(fine.key);
      const rest = (text: string) => text.split('\n').filter((line) => !/grooveRim|How much white lies along|float band = grooveWhite/.test(line)).join('\n');
      expect(rest(torn.fragment)).toBe(rest(fine.fragment));
      expect(torn.fragment.split('grooveRim = mix(').length).toBe(2);
      water.dispose();
    }
  });
});

describe('?grooveDark=once: the hollow behind the board is darkened once', () => {
  afterEach(() => { applyBoardGrooveConfig(undefined); setGrooveFoam(false); steepLook.on = false; });

  it('is asked for beside the groove only, and at the Canyon', () => {
    expect(boardGrooveConfig('canyon', '?boardGroove=on&grooveDark=once')).toEqual({ boardGroove: 'on', grooveDark: 'once' });
    expect(boardGrooveConfig('canyon', '?boardGroove=on&grooveDark=on')).toEqual({ boardGroove: 'on' });
    expect(boardGrooveConfig('canyon', '?grooveDark=once')).toEqual({});
    expect(boardGrooveConfig('pool', '?boardGroove=on&grooveDark=once')).toEqual({});
  });

  it('lets the shade give way where the ripples are calmed, in the pixels of the fine patch and nowhere else', () => {
    for (const broken of [false, true]) for (const foam of [false, true]) {
      setGrooveFoam(foam);
      const water = new WaterSurface(source);
      water.setLook('rich');
      water.update();
      const wall = broken ? { grooveWall: 'broken' as const } : {};
      applyBoardGrooveConfig({ boardGroove: 'on', ...wall });
      water.setBoardGroove(view(3, -2, 0.7));
      const both = () => [compiled(water.mesh.material), compiled(fineOf(water).material)];
      const [sea, fine] = both();
      applyBoardGrooveConfig({ boardGroove: 'on', grooveDark: 'once', ...wall });
      const [darkSea, dark] = both();
      expect([darkSea.vertex, darkSea.fragment]).toEqual([sea.vertex, sea.fragment]);
      expect(dark.vertex).toBe(fine.vertex);
      expect(dark.key).not.toBe(fine.key);
      const rest = (text: string) => text.split('\n').filter((line) => !/grooveCalmed|waterSlope = mix\( waterSlope, grooveCut|directSpecular \*= 1\.0 - smoothstep/.test(line)).join('\n');
      expect(rest(dark.fragment)).toBe(rest(fine.fragment));
      // No steep wall flashes in the sun: its light is taken off where the walls are shaded, once all of it has been added up.
      const sun = '  reflectedLight.directSpecular *= 1.0 - smoothstep( 0.1, 0.3, length( groove.yz ) );\n';
      expect(fine.fragment).not.toContain('directSpecular *= 1.0 - smoothstep');
      expect(dark.fragment.split(sun)).toHaveLength(2);
      const parts = ['#include <lights_fragment_end>', '#include <aomap_fragment>', 'reflectedLight.indirectSpecular *= grooveShade;', sun].map((line) => dark.fragment.indexOf(line));
      expect(parts).toEqual([...parts].sort((a, b) => a - b));
      expect(parts[0]).toBeGreaterThan(0);
      const at = ['float grooveCalmed = 0.0;', 'grooveCalmed = mix( vGrooveKept * grooveWiped', '* grooveCalmed );', 'grooveShade = mix( grooveShade, 1.0, grooveCalmed );', 'float grooveBody ='].map((line) => { expect(dark.fragment.split(line).length).toBe(2); return dark.fragment.indexOf(line); });
      expect(at).toEqual([...at].sort((a, b) => a - b));
      water.dispose();
    }
  });
});

describe('?grooveTrail=melts: the smooth water behind the board melts into the water beside it', () => {
  it('is on in the page’s own list of switches, and `?without=streaks` leaves it out', () => {
    const list = /name="breakline-switches"\s+content="([^"]*)"/.exec(readFileSync(new URL('../../../index.html', import.meta.url), 'utf8'))![1].trim().split(/\s+/).join('&');
    expect(boardGrooveConfig('canyon', gameSearch('', list)).grooveTrail).toBe('melts');
    expect(boardGrooveConfig('canyon', gameSearch('?without=streaks', list))).toMatchObject({ boardGroove: 'on', grooveDark: 'once' });
    expect(boardGrooveConfig('canyon', gameSearch('?without=streaks', list)).grooveTrail).toBeUndefined();
  });

  afterEach(() => { applyBoardGrooveConfig(undefined); setGrooveFoam(false); steepLook.on = false; });
  const melts = { grooveTrail: 'melts' as const };

  it('is asked for beside the groove only, and at the Canyon', () => {
    expect(boardGrooveConfig('canyon', '?boardGroove=on&grooveTrail=melts')).toEqual({ boardGroove: 'on', ...melts });
    expect(boardGrooveConfig('canyon', '?boardGroove=on&grooveTrail=on')).toEqual({ boardGroove: 'on' });
    expect(boardGrooveConfig('canyon', '?grooveTrail=melts')).toEqual({});
    expect(boardGrooveConfig('pool', '?boardGroove=on&grooveTrail=melts')).toEqual({});
  });

  it('changes two looks in the fine patch\'s pixels and nothing else, with every neighbour and without, and off leaves them to the letter', () => {
    const water = new WaterSurface(source);
    water.setLook('rich');
    applyBoardGrooveConfig({ boardGroove: 'on' });
    water.setBoardGroove(view(3, -2, 0.7));
    const both = () => [compiled(water.mesh.material), compiled(fineOf(water).material)];
    for (const steep of [false, true]) for (const beside of [{}, { grooveWall: 'broken' as const }, { grooveFold: 'out' as const, grooveBank: 'on' as const, grooveAir: 'top' as const, grooveRim: 'torn' as const, grooveDark: 'once' as const }]) {
      steepLook.on = steep;
      setGrooveFoam(steep);
      applyBoardGrooveConfig({ boardGroove: 'on', ...beside });
      const [sea, fine] = both(), version = water.mesh.material.version;
      applyBoardGrooveConfig({ boardGroove: 'on', ...beside, ...melts });
      expect(water.mesh.material.version).toBeGreaterThan(version);
      const [seaMelts, melted] = both();
      expect([seaMelts.vertex, seaMelts.fragment]).toEqual([sea.vertex, sea.fragment]);
      // The cut itself, its depth and its place, is the points' own.
      expect(melted.vertex).toBe(fine.vertex);
      expect(melted.key).not.toBe(fine.key);
      const added = /uniform float grooveTrailAt;|float born = |float old = /, changed = /^ {2}(trim\.w = hard|grooveWiped = max\( grooveWiped)/;
      const rest = (text: string) => text.split('\n').filter((line) => !added.test(line) && !changed.test(line));
      expect(rest(melted.fragment)).toEqual(rest(fine.fragment));
      const lines = (text: string) => text.split('\n').length;
      expect(lines(melted.fragment) - lines(fine.fragment)).toBe(3);
      applyBoardGrooveConfig({ boardGroove: 'on', ...beside });
      expect(both()).toEqual([sea, fine]);
    }
    water.dispose();
  });

  /** How hard the turn looks, how smooth the water is and how much older a place looks than it is, as the program works them out: at `time` s, `t` s after the tail, `across` m from the middle of a deep cut 0.4 m wide. */
  function looks(): (time: number, t: number, across: number) => { hard: number; smooth: number; shift: number } {
    const water = new WaterSurface(source);
    water.setLook('rich');
    applyBoardGrooveConfig({ boardGroove: 'on', ...melts });
    water.setBoardGroove(view(3, -2, 0.7));
    const lines = compiled(fineOf(water).material).fragment.split('\n'), of = (start: string) => {
      const found = lines.filter((line) => line.startsWith(start));
      expect(found).toHaveLength(1);
      return found[0].trim().replace(/^float (\w+) =/, 'const $1 =');
    };
    const law = new Function('grooveTrailAt', 't', 'across', `const { abs, max, min, sin } = Math, smoothstep = ( a, b, x ) => { const s = min( 1, max( 0, ( x - a ) / ( b - a ) ) ); return s * s * ( 3 - 2 * s ); };
      const trim = {}, hard = 1, fade = 1, deep = 1, edge = ${0.2} + ${GROOVE.widen} * t, away = abs( across ); let grooveWiped = 0;
      ${of('  float born = ')}${of('  float old = ')}${of('  trim.w = ')}${of('  grooveWiped = max(')} return { hard: trim.w, smooth: grooveWiped, shift: old - t };`) as (at: number, t: number, across: number) => { hard: number; smooth: number; shift: number };
    water.dispose();
    return (time, t, across) => { grooveTrailTo(time); return law(grooveTrailUniforms.grooveTrailAt.value, t, across); };
  }
  const middle = (values: number[]) => values.reduce((a, b) => a + b, 0) / values.length;
  const times = Array.from({ length: 200 }, (_, k) => 50 + k * 0.037);

  it('keeps the fresh cut as it is right behind the board, and leaves no wall and no smooth water once the groove has closed', () => {
    const at = looks(), mean = (t: number, across = 0) => { const all = times.map((time) => at(time, t, across)); return { hard: middle(all.map(({ hard }) => hard)), smooth: middle(all.map(({ smooth }) => smooth)) }; };
    expect(mean(0.02).hard).toBeGreaterThan(0.9);
    expect(mean(0.08).smooth).toBeGreaterThan(0.99);
    // The two hollows along the edges stand till 0.7 s: seen as walls they were two bars.
    for (const time of times) for (const across of [-0.5, 0, 0.5]) expect(at(time, 0.43, across).hard).toBe(0);
    for (const time of times) expect(at(time, 0.68, 0).smooth).toBe(0);
    // Never darker again once it has begun.
    let last = mean(0);
    for (let t = 0.05; t < 0.8; t += 0.05) { const next = mean(t); expect(next.hard).toBeLessThanOrEqual(last.hard + 1e-9); expect(next.smooth).toBeLessThanOrEqual(last.smooth + 1e-9); last = next; }
  });

  it('ends nowhere along a straight line: not across the path, and not along its edges', () => {
    const at = looks(), { ripples, torn } = GROOVE_TRAIL, half = (ripples[0] + ripples[1]) / 2;
    const all = times.map((time) => at(time, half, 0).smooth);
    expect(Math.max(...all) - Math.min(...all)).toBeGreaterThan(0.5);
    // Beside one another too, within the width of the groove.
    const row = Array.from({ length: 21 }, (_, k) => at(61.3, half, -0.3 + k * 0.03).smooth);
    expect(Math.max(...row) - Math.min(...row)).toBeGreaterThan(0.1);
    expect(torn).toBeLessThan(ripples[0]);
    // From the smooth middle to the water beside it over 20 cm at the least, and wider with its age.
    const wide = (t: number) => { const whole = at(61.3, t, 0).smooth, on = (share: number) => { let x = 0; while (at(61.3, t, x).smooth > share * whole) x += 0.002; return x; }; return on(0.05) - on(0.95); };
    expect(wide(0.02)).toBeGreaterThan(0.13);
    expect(wide(0.1)).toBeGreaterThan(wide(0.02));
  });

  it('keeps a place\'s patch as it ages, over the turn of the clock too', () => {
    const at = looks();
    let turned = 0;
    for (const time of times) for (const later of [0.1, 0.37, 0.61]) for (const across of [-0.3, 0, 0.2]) {
      expect(at(time + later, 0.05 + later, across).shift).toBeCloseTo(at(time, 0.05, across).shift, 6);
      if (Math.floor(((time + later) * GROOVE_TRAIL.pace) / (2 * Math.PI)) > Math.floor((time * GROOVE_TRAIL.pace) / (2 * Math.PI))) turned += 1;
    }
    expect(turned).toBeGreaterThan(100);
  });

  it('is told the picture\'s moment with the slices, and only when it asks', () => {
    const at = view(3, -2, 0.7);
    uploadGroove(at);
    expect(grooveTrailUniforms.grooveTrailAt.value).toBeCloseTo((at.time * GROOVE_TRAIL.pace) % (2 * Math.PI), 9);
    const water = new WaterSurface(source);
    water.setLook('rich');
    for (const trail of [{}, melts]) {
      applyBoardGrooveConfig({ boardGroove: 'on', ...trail });
      water.setBoardGroove(at);
      const shader = { uniforms: {} as Record<string, unknown>, vertexShader: ShaderLib.physical.vertexShader, fragmentShader: ShaderLib.physical.fragmentShader };
      fineOf(water).material.onBeforeCompile(shader as unknown as WebGLProgramParametersWithUniforms, undefined as never);
      expect(shader.uniforms.grooveTrailAt).toBe('grooveTrail' in trail ? grooveTrailUniforms.grooveTrailAt : undefined);
    }
    water.dispose();
  });
});
