import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import { gameSearch } from '../../devTools';
import { surfZoneConfigFor } from '../../game/PhysicalMode';
import { physicalSettingsFor } from '../../game/SurfConditions';
import { SurfZoneRunner } from '../SurfZoneRunner';
import { PoolWave, TUBE_RUN } from './PoolWave';
import fixture from './fixture.json';
import { PoolLanes, LANES, TUBE_PROFILE } from '../../scene/water/poolLight';
import { PoolPulses, pulseAt } from '../../scene/water/poolPulse';
import { TubeLine } from '../foamEngine/tubeLine';
import { pulseEnergy, TubePower, tubeWaveOf } from '../foamEngine/tubePower';
import { AerationField } from '../AerationField';
import { FoamField } from '../FoamField';
import { ShallowWaterSolver, uniformEdges } from '../ShallowWaterSolver';
import { FOAM_DECAY } from '../SurfZoneSimulation';
import { POOL_CURL_ROWS } from './PoolCurtain';
import { FoamLanes, foamLanesOf } from '../../scene/foamLive/foamLanes';
import { FoamPass } from '../../scene/foamLive/foamState';
import { PoolShade, updatePoolShade } from '../../scene/water/poolShade';
import { WaterSurface } from '../../scene/WaterSurface';
import { SeeThroughLayer } from '../../scene/water/seeThrough';
import { applyWaterMoodConfig } from '../../scene/water/waterMood';
import { MeshStandardMaterial, ShaderLib, type WebGLProgramParametersWithUniforms } from 'three';

const focus = { x: 0, z: -213 };
const make = (h = 1.8) => new PoolWave(focus, h, 'on');
function sea(spot: 'pool' | 'canyon', waves?: 'peeling') {
  const hardware = { stage: 2, compute: 'cpu' } as const;
  return surfZoneConfigFor(physicalSettingsFor(spot, { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday', waves }, hardware), 1, false, hardware);
}
const speed = (h: number) => Math.max(5.6, 5.8 * Math.sqrt(h / 1.8)) * Math.hypot(1, 0.18);
function section(w: PoolWave, age: number, x = 0) {
  const pass = w.release(x) + age;
  return w['at'](x, focus.z + 0.18 * x + speed(w.height) * pass, pass + 5);
}

it('01 opts the solo peeling wave in, including without=oldtube', () => {
  try {
    vi.stubGlobal('location', { search: '' });
    expect(sea('pool', 'peeling')).not.toHaveProperty('tubeRun');
    vi.stubGlobal('location', { search: '?tubeRun=on' });
    expect(sea('pool')).not.toHaveProperty('tubeRun');
    expect(sea('canyon')).not.toHaveProperty('tubeRun');
    expect(sea('pool', 'peeling').tubeRun).toBe('on');
    expect(gameSearch('?without=oldtube', 'rider=new')).toContain('tubeRun=on');
    expect(readFileSync(new URL('../../main.ts', import.meta.url), 'utf8')).toMatch(/poolSky: undefined, tubeRun: undefined/);
  } finally { vi.unstubAllGlobals(); }
});

it('02 keeps a straight steady crest through every lane and pulse', () => {
  let seed = 41;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (const h of [1.5, 1.8, 2]) {
    const w = make(h);
    for (let i = 0; i < 250; i++) {
      const x = 180 * random() - 140, time = 100 * random();
      const p = w['at'](x, -300 + 240 * random(), time);
      expect(p.speed).toBeCloseTo(speed(h), 10);
      expect(p.crest - 0.18 * x - p.speed * (time - 10 * (p.id + 0.5))).toBeCloseTo(focus.z, 9);
    }
    expect(w.takeOffSpeed).toBeCloseTo(0.9 * speed(h) / Math.hypot(1, 0.18), 10);
  }
});

it('03 matches the ridden trial at the fixture sample sites', () => {
  const saved = TUBE_RUN.sections;
  TUBE_RUN.sections = [];
  const w = make();
  TUBE_RUN.sections = saved;
  let sections = 0;
  for (const [x, , time, crest, height, ...levels] of fixture.rows) {
    const p = w['at'](x, focus.z + 0.18 * x, time);
    expect(Math.abs(p.crest - crest)).toBeLessThan(0.001);
    // The generator sampled the preceding pulse here, 3 s after release.
    // Its old broken face has deliberately been replaced by a standing bore.
    if (x === 10 && time === -0.101929) {
      expect(p.age).toBeCloseTo(3, 5);
      expect(p.height).toBeGreaterThan(1.7);
      continue;
    }
    sections++;
    expect(Math.abs(p.height - height)).toBeLessThan(0.01);
    levels.forEach((y, i) => {
      const d = Number(fixture.columns[i + 5].slice(6));
      expect(Math.abs(p.level(d) - y), JSON.stringify({ x, time, d })).toBeLessThan(0.06);
    });
  }
  expect(sections).toBe(44);
});

it('04 joins the wall and barrel release speeds smoothly', () => {
  const w = make();
  const slope = (x: number) => (w.release(x + 0.001) - w.release(x)) * 1000;
  for (let i = -12299; i < 2900; i++) {
    const x = i / 100;
    expect(slope(x)).toBeLessThan(0);
    expect(Math.abs(slope(x) - slope(x - 0.001))).toBeLessThan(0.00003);
  }
  for (const [x, a] of [[-90, 66], [-45, 52], [0, 66]]) {
    expect(-1 / slope(x)).toBeCloseTo(5.8 * (0.18 + 1 / Math.tan(a * Math.PI / 180)) / Math.hypot(1, 0.18), 8);
  }
});

it('05 differentiates both sides, the ridge and the trough', () => {
  let error = 0;
  for (const h of [1.5, 1.8, 2]) {
    const w = make(h);
    for (let n = -100; n <= 120; n++) {
      const p = section(w, n / 10);
      for (let j = -300; j <= 300; j++) {
        const d = j / 10;
        error = Math.max(error, Math.abs(p.slope(d) - (p.level(d + 1e-5) - p.level(d - 1e-5)) / 2e-5));
      }
    }
  }
  expect(error).toBeLessThan(1e-3);
});

it('06 balances each pulse with the water in flight', () => {
  let error = 0;
  for (const h of [1.5, 1.8, 2]) {
    const w = make(h);
    for (let n = -100; n <= 120; n++) {
      const p = section(w, n / 10);
      let area = w.tube!.volume(p.lip, p.age, w.tube!.flight(0));
      for (let d = -31; d <= 31; d += 0.02) area += p.level(d) * 0.02;
      error = Math.max(error, Math.abs(area) / (p.height * 12 * h / 1.8));
    }
  }
  expect(error).toBeLessThan(0.01);
});

it('07 has no leaps in the rate at fixed distances from the crest, every ms', () => {
  const w = make(), prev = new Float64Array(161), rate = prev.slice();
  let jump = 0;
  for (let n = -10000; n <= 12000; n++) {
    const p = section(w, n / 1000);
    for (let j = 0; j < prev.length; j++) {
      const y = p.level(j / 4 - 20), v = (y - prev[j]) * 1000;
      if (n > -9999) jump = Math.max(jump, Math.abs(v - rate[j]));
      prev[j] = y;
      rate[j] = v;
    }
  }
  expect(jump).toBeLessThan(0.15);
});

it('08 releases, lands and seals the sheet, moving its rows with the surface', () => {
  const w = make();
  const solver = new ShallowWaterSolver({ nx: 3, xMin: -150, dx: 100, zEdges: uniformEdges(-300, -50, 25), xBoundary: 'open' }, () => 3);
  const breaking = new Float64Array(solver.h.length), foam = new FoamField(solver, FOAM_DECAY.pool), air = new AerationField(solver);
  const points = new Float32Array(4 * 8192);
  function rows(age: number) {
    solver.time = 5 + w.release(0) + age;
    w.update(solver, breaking, foam, [], 0.001, air);
    const c = w.curtain;
    const n = c.writeSheet(points, new Uint32Array(0)).points;
    let i = 0;
    while (i < n && points[i * 4] !== 0) i += POOL_CURL_ROWS;
    expect(i).toBeLessThan(n);
    return Array.from({ length: POOL_CURL_ROWS }, (_, j) => {
      const k = i + j;
      return { y: points[4 * k + 1], z: points[4 * k + 2], up: c['up'][k], forward: c['forward'][k] };
    });
  }
  const flight = w.tube!.flight(0);
  for (const age of [0.2, flight, 0.9, 1.35, 1.7, flight + w.tube!.stop + 0.005]) {
    const row = rows(age), p = section(w, age);
    const root = row.at(-1)!;
    expect(root.z).toBeCloseTo(p.crest, 4);
    expect(root.y).toBeCloseTo(p.level(0), 4);
    if (age >= flight) {
      const d = row[0].z - p.crest;
      expect(Math.abs(row[0].y - p.level(d))).toBeLessThan(0.01);
      if (age === flight) {
        expect(d).toBeGreaterThan(2.7);
        expect(d).toBeLessThan(3.6);
      }
    }
    if (p.closure === 1) for (const r of row) expect(r.y).toBeCloseTo(p.level(r.z - p.crest), 4);
    if (age === 0.9) for (const d of [1.5, 2]) {
      const j = row.findIndex(r => r.z <= p.crest + d);
      const a = row[j - 1], b = row[j];
      expect(a.y + (b.y - a.y) * (p.crest + d - a.z) / (b.z - a.z) - p.level(d)).toBeGreaterThanOrEqual(1.1);
    }
    const before = rows(age - 0.0005), after = rows(age + 0.0005);
    row.forEach((r, j) => {
      for (const [v, axis] of [[r.up, 'y'], [r.forward, 'z']] as const) {
        expect(Math.abs(v - 1000 * (after[j][axis] - before[j][axis]))).toBeLessThan(Math.max(0.05, 0.02 * Math.abs(v)));
      }
    });
  }
});

it('09 holds a bore from crest to three metres after closure', () => {
  const w = make();
  for (const x of [0, -12, -32]) for (let n = 150; n <= 200; n++) {
    const p = section(w, w.tube!.flight(x) + n / 100, x);
    for (let i = 0; i <= 30; i++) {
      const h = (p.level(i / 10) + p.depression) / w.height;
      expect(h).toBeGreaterThanOrEqual(0.8);
      expect(h).toBeLessThanOrEqual(1.15);
    }
  }
});

it('10 evaluates the same program on lighting lanes and foam texels', () => {
  const w = make(), lanes = new PoolLanes(), line = new TubeLine(tubeWaveOf(w), () => 2);
  const vec = (a: Float32Array, k: number) => ({ x: a[k], y: a[k + 1], z: a[k + 2], w: a[k + 3] });
  const shader = TUBE_PROFILE;
  const level = new Function('smoothstep', 'abs', 'exp', 'tubeShape', shader.slice(shader.indexOf('float tubeShare('))
    .replaceAll('float tubeShare(', 'function tubeShare(').replace('float poolLevel(', 'return function(')
    .replaceAll(/(float|vec4) (\w+)(?= \)|,)/g, '$2').replaceAll('float ', 'let ').replaceAll('vec4 ', 'let '))(
    (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); },
    Math.abs, Math.exp, [0, 4, 8].map(i => vec(w.tube!.shape, i)));
  const foam = new FoamLanes(line.lanes, line.columns);
  const moved = foamLanesOf(foam.uniforms)('vec4 foamWaterAt( vec2 xz, out vec2 slope ) {');
  expect(moved).toContain(shader);
  expect(moved).not.toContain('b.w =');
  expect(moved).toContain('- tubeShape[2].z * down');
  foam.dispose();
  let error = 0;
  for (const age of [-7, -1, 0.1, 1, 1.6, 2.4, 4, 6]) {
    const time = 5 + w.release(0) + age;
    lanes.update(w, 0, section(w, age).crest, time);
    line.step(time, 1 / 60);
    for (const [data, count, from, dx] of [[lanes.uniforms.poolLanes.value, LANES, lanes.uniforms.poolLaneFrom.value, 1],
      [line.lanes, line.columns.count, line.columns.from, line.columns.dx]] as const) {
      for (let i = 0; i < count; i += 3) {
        const a = vec(data, 8 * i), b = vec(data, 8 * i + 4);
        const p = w['at'](from + i * dx, a.x, time);
        for (let d = -27; d <= 27; d += 0.25) error = Math.max(error, Math.abs(p.level(d) - level(d, a, b)));
      }
    }
  }
  expect(error).toBeLessThan(0.02);
});

it('11 integrates the pulse without its borrowed ridge and pays for the lip once', () => {
  const w = make();
  for (let n = -100; n <= 120; n++) {
    const p = section(w, n / 10);
    p.bore = 0;
    let sum = 0;
    for (let d = -30; d <= 30; d += 0.02) sum += p.level(d) ** 2 * 0.02;
    expect(Math.abs(pulseEnergy(p.height, p.depression, p) / (1025 * 9.81 * sum) - 1)).toBeLessThan(0.02);
  }
  const power = new TubePower(tubeWaveOf(w), () => 2, { nx: 1, dx: 1, xCenters: new Float64Array([0]) });
  let sum = 0;
  for (let i = 0; i < 420; i++) {
    power.step(5 + w.release(0) + i / 60, 1 / 60);
    sum += (power.lip[0] + power.pulse[0]) / 60;
  }
  expect(power.landed[0]).toBeGreaterThan(0);
  expect(power.given[0]).toBeGreaterThan(0);
  expect(sum).toBeCloseTo(power.landed[0] + power.given[0], 6);
  expect(Math.abs(sum / power.loses[0] - 1)).toBeLessThan(0.01);
  const energyAt = (time: number) => {
    const p = tubeWaveOf(w).sectionAt(0, time);
    return pulseEnergy(p.height, p.depression, p);
  };
  const initial = energyAt(power.landedAt[0]);
  expect(sum / (initial - energyAt(power.landedAt[0] + 5))).toBeLessThan(1.01);
  expect(Math.abs(power.loses[0] / (initial - energyAt(power.endsAt[0])) - 1)).toBeLessThan(0.02);
});

it('12 identifies pulses and reads their clocks even on a section ramp', () => {
  const w = make(), pulses = new PoolPulses().begin(w, 18);
  for (let x = -123; x < 30; x += 0.39) for (let z = -280; z < -40; z += 13) {
    const { age, crest, id } = w['at'](x, z, 18);
    expect(pulseAt(w, x, z, 18)).toBe(id);
    pulses.read(x, z);
    expect(Math.abs(pulses.age - age) * w.speed).toBeLessThan(0.001);
    expect(Math.abs(pulses.crest - crest)).toBeLessThan(0.001);
  }
});

it('13 stands four seconds after the cue, hands off', () => {
  const page = readFileSync(new URL('../../../index.html', import.meta.url), 'utf8');
  const switches = /name="breakline-switches"\s+content="([^"]*)"/.exec(page)![1].trim().split(/\s+/).join('&');
  vi.stubGlobal('location', { search: gameSearch('?without=oldtube', switches) });
  const config = sea('pool', 'peeling');
  vi.unstubAllGlobals();
  const runner = SurfZoneRunner.forWorker(config, { rider: true });
  runner.setSprayEnabled(false);
  let cue = -1, sprint = false;
  for (let f = 0; f < 1200; f++) {
    if (cue < 0 && runner.status().ride!.cue) cue = f;
    const frame = runner.waveFrame;
    const ahead = frame?.valid ? frame.aheadOfCrest : Infinity;
    // The trial starts paddling 18 m out and sprints with two seconds to the crest.
    if (frame && ahead > 0 && ahead <= 2 * (frame.crestSpeed - frame.speedShoreward)) sprint = true;
    runner.advance(1, { paddle: cue < 0 && (sprint || (ahead > 0 && ahead < 18)), sprint: cue < 0 && sprint, popUp: f === cue, steer: 0, crouch: 0, trim: 0, compress: 0, retry: false });
    if (cue >= 0 && f === cue + 240) break;
  }
  expect(cue).toBeGreaterThan(0);
  expect(cue + 240).toBeLessThan(1200);
  expect(runner.session!.phase).toBe('standing');
  expect(runner.simulation.poolWave!.tube).toBeDefined();
}, 600000);

it('keeps the previous foam program usable while changing water and submerged materials', () => {
  const grid = { xMin: -120, zMin: -280, spacing: 1, nx: 201, nz: 270 };
  const water = new WaterSurface({ grid, time: 0, bedRevision: 0, write() {}, writeBed() {}, cubic: true, writeAeration() {}, writeFlow() {} });
  const layer = new SeeThroughLayer(water.causticSource as never), skin = new MeshStandardMaterial();
  const old = new PoolWave(focus, 1.8), run = make();
  const line = new TubeLine(tubeWaveOf(run), () => 2);
  const lanes = new FoamLanes(line.lanes, line.columns);
  const pass = new FoamPass({ ...lanes.uniforms }, 'float waterHeightAt( vec2 xz ) { return 0.; }');
  const program = (wave: PoolWave) => {
    water.setPoolWave(wave, 26);
    const shader = { uniforms: {}, vertexShader: ShaderLib.physical.vertexShader, fragmentShader: ShaderLib.physical.fragmentShader };
    water.mesh.material.onBeforeCompile(shader as WebGLProgramParametersWithUniforms, undefined as never);
    const under = layer['layerMaterial'](skin, true);
    return { vertex: shader.vertexShader, fragment: shader.fragmentShader, key: water.mesh.material.customProgramCacheKey(),
      under: under.vertexShader, underKey: under.customProgramCacheKey() };
  };
  try {
    water.setLook('rich');
    applyWaterMoodConfig({ waterMood: 'bold' });
    const first = program(old), next = program(run);
    expect(next.key).not.toBe(first.key);
    expect(next.underKey).not.toBe(first.underKey);
    for (const shader of [next.vertex, next.under, pass.material.fragmentShader]) expect(shader).toContain(TUBE_PROFILE);
    expect(program(old)).toEqual(first);
    expect(pass.material.uniforms.tubeShape.value).toBe(run.tube!.shape);
  } finally {
    applyWaterMoodConfig(undefined);
    pass.dispose();
    lanes.dispose();
    skin.dispose();
    layer.dispose();
    water.dispose();
  }
});

it('recentres the sheet bins on the moving patch in either drawing order', () => {
  const w = make(), shade = new PoolShade();
  shade.bind(w);
  const point = new Float32Array([-70, 1, -130, 0.1]);
  shade.centerOn(w, -70);
  updatePoolShade(w, point, 1, 4);
  expect(shade.uniforms.poolShadeTips.value[4 * 32]).toBe(-130);
  shade.centerOn(w, -65);
  expect(shade.uniforms.poolShadeTips.value[4 * 37]).toBe(-130);
});
