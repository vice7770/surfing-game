import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { gameSearch } from '../../devTools';
import { surfZoneConfigFor } from '../../game/PhysicalMode';
import { physicalSettingsFor } from '../../game/SurfConditions';
import { SurfZoneRunner } from '../SurfZoneRunner';
import { PoolWave, TUBE_RUN } from './PoolWave';
import fixture from './fixture.json';
import { PoolLanes, LANES, TUBE_LEVEL, TUBE_PROFILE } from '../../scene/water/poolLight';
import { PoolPulses, pulseAt } from '../../scene/water/poolPulse';
import { TubeLine } from '../foamEngine/tubeLine';
import { pulseEnergy, tubeWaveOf } from '../foamEngine/tubePower';
import { AerationField } from '../AerationField';
import { FoamField } from '../FoamField';
import { ShallowWaterSolver, uniformEdges } from '../ShallowWaterSolver';
import { FOAM_DECAY } from '../SurfZoneSimulation';
import { POOL_CURL_ROWS } from './PoolCurtain';
import { TubeProfile, tubeFloor } from './TubeRun';
import { featherAt, TUBE_LUMPS_GLSL } from './tubeLumps';
import { POOL, poolStraightDepth } from '../pool';
import { createSpot } from '../Bathymetry';
import { SurfZoneSimulation, alongShoreOf, rideLineupAlong, rideLineupOffset, seaSpot, takeOffPoint, tankDepth, tankLayout } from '../SurfZoneSimulation';
import { FoamLanes, foamLanesOf } from '../../scene/foamLive/foamLanes';
import { FoamPass } from '../../scene/foamLive/foamState';
import { PoolShade, updatePoolShade } from '../../scene/water/poolShade';
import { WaterSurface } from '../../scene/WaterSurface';
import { SeeThroughLayer } from '../../scene/water/seeThrough';
import { applyWaterMoodConfig } from '../../scene/water/waterMood';
import { setFaceLight } from '../../scene/water/faceLight';
import { MeshStandardMaterial, ShaderLib, Vector3, type WebGLProgramParametersWithUniforms } from 'three';

/** The page's own switches. */
const PAGE = /name="breakline-switches"\s+content="([^"]*)"/.exec(readFileSync(new URL('../../../index.html', import.meta.url), 'utf8'))![1].trim().split(/\s+/).join('&');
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

it('01 opts the solo peeling wave in, as the page does on its own but for without=newtube', () => {
  try {
    vi.stubGlobal('location', { search: '' });
    expect(sea('pool', 'peeling')).not.toHaveProperty('tubeRun');
    vi.stubGlobal('location', { search: '?tubeRun=on' });
    expect(sea('pool')).not.toHaveProperty('tubeRun');
    expect(sea('canyon')).not.toHaveProperty('tubeRun');
    expect(sea('pool', 'peeling').tubeRun).toBe('on');
    vi.stubGlobal('location', { search: gameSearch('', PAGE) });
    expect(sea('pool', 'peeling').tubeRun).toBe('on');
    vi.stubGlobal('location', { search: gameSearch('?without=newtube', PAGE) });
    expect(sea('pool', 'peeling')).not.toHaveProperty('tubeRun');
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
  // That trial's wall broke at 66 degrees, 4.7 s after it had passed the focus.
  const { angle, lag } = TUBE_RUN;
  Object.assign(TUBE_RUN, { angle: 66, lag: 4.7 });
  const w = make();
  Object.assign(TUBE_RUN, { angle, lag });
  for (const [x, before, time, crest, height, ...levels] of fixture.rows) {
    const p = w['at'](x, crest, time);
    expect(p.age).toBeCloseTo(-before, 5);
    expect(Math.abs(p.crest - crest)).toBeLessThan(0.001);
    expect(Math.abs(p.height - height)).toBeLessThan(0.01);
    levels.forEach((y, i) => {
      const d = Number(fixture.columns[i + 5].slice(6));
      // That trial's water lay lower in front of the crest and behind it alike: its wall is compared, from the crest down.
      if (d >= 0) expect(Math.abs(p.level(0) - p.level(d) - levels[3] + y), JSON.stringify({ x, before, d })).toBeLessThan(0.06);
    });
  }
});

it('04 joins the wall and barrel release speeds smoothly', () => {
  const steady = make(), pace = 5.8 * (0.18 + 1 / Math.tan(TUBE_RUN.angle * Math.PI / 180)) / Math.hypot(1, 0.18);
  for (const x of [-110, -60, -30, 0, 20]) expect(1 / (steady.release(x - 1) - steady.release(x))).toBeCloseTo(pace, 8);
  const { angle, sections } = TUBE_RUN;
  Object.assign(TUBE_RUN, { angle: 66, sections: [[22, 62, 52]] });
  const w = make();
  Object.assign(TUBE_RUN, { angle, sections });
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
      for (let j = -500; j <= 190; j++) {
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
      let area = w.tube!.volume(p as TubeProfile);
      for (let d = 0.01 - w.end; d < w.tube!.lead; d += 0.02) area += p.level(d) * 0.02;
      error = Math.max(error, Math.abs(area) / (p.height * 12 * h / 1.8));
    }
  }
  expect(error).toBeLessThan(0.001);
});

it('07 has no leaps in the rate at fixed distances from the crest, every ms', () => {
  const w = make(), prev = new Float64Array(241), rate = prev.slice();
  let jump = 0;
  for (let n = -10000; n <= 12000; n++) {
    const p = section(w, n / 1000);
    for (let j = 0; j < prev.length; j++) {
      const y = p.level(j / 4 - 44), v = (y - prev[j]) * 1000;
      if (n > -9999) jump = Math.max(jump, Math.abs(v - rate[j]));
      prev[j] = y;
      rate[j] = v;
    }
  }
  expect(jump).toBeLessThan(0.15);
});

it('08 releases, lands and seals the sheet, following water launched at a fixed time', () => {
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
  for (const age of [0.2, flight, 0.9, 0.95, 1.35, 1.7, flight + w.tube!.stop + 0.005]) {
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
    const face = p as TubeProfile;
    row.forEach((r, j) => {
      const elapsed = Math.min(age, flight) * (1 - j / (row.length - 1));
      const position = (dt: number) => {
        const q = face.nearby(dt);
        q.row((elapsed + dt) / Math.min(q.age, flight), w.tube!.jet(0));
        return { y: q.rowY, z: q.crest + q.rowD };
      };
      const before = position(-1e-5), after = position(1e-5);
      expect(r.forward).toBeCloseTo((after.z - before.z) / 2e-5, 2);
      expect(r.up).toBeCloseTo((after.y - before.y) / 2e-5, 2);
    });
  }
});

it('strikes with the speed of the water it is made of, while it drains too, and its empty end strikes nobody', () => {
  const w = make(), tube = w.tube!, flight = tube.flight(0), N = POOL_CURL_ROWS, dt = 1e-4;
  const solver = new ShallowWaterSolver({ nx: 3, xMin: -150, dx: 100, zEdges: uniformEdges(-300, -50, 25), xBoundary: 'open' }, () => 3);
  const breaking = new Float64Array(solver.h.length), foam = new FoamField(solver, FOAM_DECAY.pool), air = new AerationField(solver);
  const c = w.curtain, points = c['points'], struck = c['struck'];
  const write = (age: number) => {
    solver.time = 5 + w.release(0) + age;
    w.update(solver, breaking, foam, [], 0.001, air);
    let i = 0;
    while (points[4 * i] !== 0) i += N;
    return i;
  };
  const at = (k: number) => new Vector3().fromArray(points, 4 * k);
  /** Where the water is that left the crest at `birth`: as much of the sheet lies ahead of it as left before it and is still in the air. */
  const find = (birth: number, age: number) => {
    const i = write(age), p = section(w, age) as TubeProfile;
    let ahead = p.stripVolume(Math.max(0, age - flight), birth);
    for (let k = i; k < i + N - 1; k++) {
      const a = at(k), b = at(k + 1), long = Math.hypot(a.y - b.y, a.z - b.z), m = struck[k], turn = struck[k + 1] - m;
      const here = long * (m + turn / 2);
      if (here < ahead) { ahead -= here; continue; }
      const u = 2 * ahead / (long * (m + Math.sqrt(Math.max(0, m * m + 2 * turn * ahead / long))));
      return a.lerp(b, u);
    }
    throw new Error('not in the sheet');
  };
  let followed = 0;
  for (const age of [0.9, 1.1, 1.3, 1.5, 1.7, 1.8]) for (const share of [0.2, 0.5, 0.8]) {
    const first = Math.max(0, age - tube.stop), birth = age - first - share * (flight - first);
    const before = find(birth, age - dt), after = find(birth, age + dt), earlier = find(birth, age - 0.01), here = find(birth, age);
    const way = after.sub(before).divideScalar(2 * dt);
    let met = 0;
    here.x += 0.02;
    c.forEachContactNear(here, 0.05, (parcel) => {
      if (parcel.position.distanceTo(here) > 0.01) return;
      met++;
      const said = `${age} s, left at ${birth.toFixed(2)} s`;
      expect(Math.abs(parcel.velocity.z - way.z), said).toBeLessThan(0.5);
      expect(Math.abs(parcel.velocity.y - way.y), said).toBeLessThan(0.5);
      // And a step before it was where this water was.
      expect(Math.hypot(parcel.previousPosition.y - earlier.y, parcel.previousPosition.z - earlier.z), said).toBeLessThan(0.012);
    });
    expect(met).toBeGreaterThan(0);
    followed++;
  }
  expect(followed).toBe(18);
  for (const age of [0.3, 1, 1.3, 1.5, 1.8, tube.stop + flight - 0.01]) {
    const i = write(age), p = section(w, age) as TubeProfile, first = Math.max(0, age - tube.stop);
    let mass = 0;
    for (let k = i; k < i + N - 1; k++) mass += at(k).distanceTo(at(k + 1)) * (struck[k] + struck[k + 1]) / 2;
    expect(mass, `${age} s`).toBeCloseTo(p.stripVolume(Math.max(0, age - flight), Math.min(age, tube.stop)), 4);
    // The picture goes on to the crest without a hole. What lies there has all gone on, weighs nothing and is met by nobody.
    expect(points[4 * (i + N - 1) + 2]).toBeCloseTo(p.crest, 4);
    for (let k = i; k < i + N; k++) expect(points[4 * k + 3]).toBeGreaterThan(0);
    for (let j = 0; j < N; j++) {
      const elapsed = Math.min(age, flight) * (1 - j / (N - 1));
      // The last of the water is known to a row, a row's weight reaches to the next, and the next lane's clock is one more row behind.
      if (elapsed > first - 3.2 * flight / (N - 1)) continue;
      expect(struck[i + j]).toBe(0);
      const here = at(i + j);
      here.x += 0.02;
      c.forEachContactNear(here, 0.02, () => { throw new Error(`struck by nothing, ${age} s`); });
    }
  }
});

it('09 holds a bore from crest to three metres after closure', () => {
  const w = make();
  for (const x of [0, -12, -32]) for (let n = 150; n <= 200; n++) {
    const p = section(w, w.tube!.flight(x) + n / 100, x);
    for (let i = 0; i <= 30; i++) {
      const h = p.level(i / 10) / p.height;
      expect(h).toBeGreaterThanOrEqual(0.8);
      expect(h).toBeLessThanOrEqual(1.15);
    }
  }
});

it('10 draws one surface on the page, on the lighting lanes and on the foam texels, lumps and all', () => {
  const w = make(), lanes = new PoolLanes(), line = new TubeLine(tubeWaveOf(w), () => 2);
  const vec = (a: Float32Array, k: number) => ({ x: a[k], y: a[k + 1], z: a[k + 2], w: a[k + 3] });
  const shader = TUBE_PROFILE, shape = [0, 4, 8, 12].map(() => ({ x: 0, y: 0, z: 0, w: 0 }));
  const program = shader.slice(shader.indexOf('vec4 tubeLump')).replace(/vec4 tubeLump[^;]*;\s*vec2 tubeAt[^;]*;\s*float tubeRolled[^;]*;/, '').replace(/vec2 tubeFlow\([^]*?\n}/, '')
    .replaceAll(/(?:float|bool) (\w+)\( (?=float)/g, 'function $1( ').replace('float tubeNear(', 'function tubeNear(')
    .replaceAll(/(float|vec4) (\w+)(?= \)|,(?! \w+ =))/g, '$2').replaceAll(/(float|vec4) /g, 'let ');
  const [level, own] = new Function('smoothstep', 'abs', 'max', 'exp', 'floor', 'sqrt', 'cos', 'mod', 'tubeShape', `let tubeLump, tubeAt, tubeRolled; ${program}\nreturn [ ( lump, at, d, a, b ) => { tubeLump = lump; tubeAt = at; return poolLevel( d, a, b ); }, tubeOwn ];`)(
    (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); },
    Math.abs, Math.max, Math.exp, Math.floor, Math.sqrt, Math.cos, (a: number, b: number) => a - b * Math.floor(a / b), shape);
  const foam = new FoamLanes(line.lanes, line.columns);
  const moved = foamLanesOf(foam.uniforms)('vec4 foamWaterAt( vec2 xz, out vec2 slope ) {');
  expect(moved).toContain(shader);
  expect(moved).not.toContain('b.w =');
  expect(moved).toContain('- tubeShape[2].z * down');
  // Past the wave's own water the map tells the trough of the wave ahead.
  expect(moved).toContain('if ( ! tubeOwn( ahead ) ) return false;');
  expect(TUBE_LEVEL).toContain('return tubeOwn( xz.y - a.x );');
  foam.dispose();
  let error = 0, plain = 0, lifted = 0;
  for (const age of [-7, -1, 0.1, 1, 1.6, 2.4, 4, 6]) for (const near of [false, true]) {
    const time = 5 + w.release(0) + age;
    if (near) w.rider(focus.x + 1, section(w, age).crest + 2); else w.rider();
    shape.forEach((v, i) => Object.assign(v, vec(w.tube!.shape, 4 * i)));
    lanes.update(w, 0, section(w, age).crest, time);
    line.step(time, 1 / 60);
    for (const [data, count, from, dx] of [[lanes.uniforms.poolLanes.value, LANES, lanes.uniforms.poolLaneFrom.value, 1],
      [line.lanes, line.columns.count, line.columns.from, line.columns.dx]] as const) {
      expect(data.length).toBe(12 * count);
      for (let i = 0; i < count; i += 3) {
        const a = vec(data, 12 * i), b = vec(data, 12 * i + 4), lump = vec(data, 12 * i + 8), x = from + i * dx;
        const p = w['at'](x, a.x, time);
        for (const [d, mine] of [[0.01 - w.end, true], [-0.01 - w.end, false], [w.tube!.lead - 0.01, true], [w.tube!.lead + 0.01, false]] as const) expect(own(d)).toBe(mine);
        for (let d = 0.01 - w.end; d < w.tube!.lead; d += 0.25) {
          const drawn = (p as TubeProfile).drawn(d, x - focus.x, a.x + d);
          const off = Math.abs(drawn - level(lump, { x, y: a.x + d }, d, a, b));
          error = Math.max(error, off);
          if (age < 0) plain = Math.max(plain, off);
          lifted = Math.max(lifted, drawn - p.level(d));
        }
      }
    }
  }
  expect(error).toBeLessThan(0.02);
  expect(plain).toBeLessThan(0.0005);
  expect(lifted).toBeGreaterThan(0.2);
});

it('holds the coming wave for the light and the white, for an eye 30 m ahead of it', () => {
  const w = make(2), lanes = new PoolLanes(), x = focus.x - 30;
  for (const age of [-3, 0.4, 2]) {
    const time = 5 + w.release(-30) + age, { crest, height, id } = section(w, age, -30), pulses = new PoolPulses().begin(w, time);
    lanes.update(w, x, crest + 30, time);
    const { poolLanes, poolLaneFrom } = lanes.uniforms, o = 12 * (x - poolLaneFrom.value);
    expect(poolLanes.value[o]).toBeCloseTo(crest, 4);
    expect(poolLanes.value[o + 1]).toBeCloseTo(height, 5);
    expect(pulseAt(w, x, crest + 30, time)).toBe(id);
    pulses.read(x, crest + 30);
    expect(pulses.age).toBeCloseTo(age, 9);
    expect(w.crestSpeedAt(x, crest + 30, time)).toBe(w.speed);
  }
});

it('draws lumps on the pile alone, and under the surfer the water they stand on', () => {
  for (const h of [1.5, 1.8, 2]) {
    const w = new PoolWave(focus, h, 'on'), run = w.tube!, toe = run.center + run.fall;
    let most = 0;
    for (const since of [-1, 0.05, 0.4, 0.8, 1.2, 2, 3, 5, 9.2, 12]) {
      // Strips of 2 m: a hollow may fill one of them at one moment, not most of them.
      const strips = [-10, -20, -30, -40, -50].map((lane) => {
        const age = run.flight(lane) + since * run.tau, time = 5 + w.release(lane) + age;
        const { crest } = w['at'](focus.x + lane, focus.z + w.skew * lane + w.speed * (w.release(lane) + age), time);
        let low = 0, high = 0, off = 0, under = 0;
        for (let x = focus.x + lane - 1; x < focus.x + lane + 1; x += 0.1) for (let d = -4; d < toe + 3; d += 0.1) {
          w.rider();
          const z = crest + w.skew * (x - focus.x - lane) + d, lift = w.drawnAt(x, z, time) - w.surfaceAt(x, z, time);
          low = Math.min(low, lift); high = Math.max(high, lift);
          // The open tube, the crest's back and the water ahead are as ridden.
          if (d < -2 * run.s || d > toe + 0.5 * run.s || (since < 0.5 && d < run.center - run.rise - 1.5 * run.s)) off = Math.max(off, Math.abs(lift));
          w.rider(x + 0.6, z - 0.8);
          under = Math.max(under, Math.abs(w.drawnAt(x, z, time) - w.surfaceAt(x, z, time)));
        }
        const said = `${h} m, ${since} s, lane ${lane}`;
        expect(off, said).toBeLessThan(0.05);
        expect(under, said).toBe(0);
        if (since <= 0 || since > 8.5) expect(high - low, said).toBe(0);
        expect((high - low) / run.s, said).toBeLessThan(1);
        if (since === 5) expect((high - low) / run.s, said).toBeLessThan(0.5);
        return (high - low) / run.s;
      }).sort((a, b) => a - b);
      if (since >= 0.8 && since <= 2) { expect(strips[2], `${h} m, ${since} s`).toBeGreaterThan(0.25); most = Math.max(most, strips[4]); }
    }
    expect(most, `${h} m`).toBeGreaterThan(0.35);
  }
});

it('feathers the crest white for some metres ahead of the throw, and not the face', () => {
  for (const h of [1.5, 1.8, 2]) {
    const run = new PoolWave(focus, h, 'on').tube!, { s } = run, flight = run.flight(-30) / run.tau;
    // At the throw it is at its whitest; a second and more earlier, 3 to 4 m along the crest, there is none of it.
    expect(featherAt(-flight, 0, 1, s)).toBeGreaterThan(0.6);
    expect(featherAt(-flight - 0.5, 0, 1, s)).toBeGreaterThan(0.15);
    expect(featherAt(-flight - 1.1, 0, 1, s)).toBe(0);
    for (let since = -3; since < 3; since += 0.1) for (const d of [0.3, 0.6, 1, 3, -0.6]) expect(featherAt(since, d * s, 1, s)).toBe(0);
    expect(featherAt(-flight, 0, 0, s)).toBe(0);
    // The card does the same sums.
    const glsl = /float tubeFeather\( float d \) \{([^]*?)\n\}/.exec(TUBE_LUMPS_GLSL)![1].replace('float s =', 'let s =');
    const card = new Function('smoothstep', 'clamp', 'abs', 'tubeShape', 'tubeLump', 'd', glsl);
    for (let since = -2; since < 0; since += 0.07) for (let d = -0.8; d < 0.5; d += 0.05) for (const open of [0, 0.4, 1]) {
      const own = card((a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); },
        (x: number, a: number, b: number) => Math.min(b, Math.max(a, x)), Math.abs, [0, 0, 0, { z: s }], { x: since, y: -s * open }, d);
      expect(own).toBeCloseTo(featherAt(since, d, open, s), 9);
    }
  }
});

it('rides what it rode: the lumps are in no sample of the body, the sea or its snapshot', () => {
  const w = make(), time = 5 + w.release(-30) + w.tube!.flight(-30) + 1.5;
  const grid = { xMin: focus.x - 34, zMin: section(w, w.tube!.flight(-30) + 1.5, -30).crest - 3, nx: 9, nz: 12, spacing: 1 };
  const sea = new Float32Array(2 * 9 * 12);
  w.time = time;
  w.writeSurface(sea, grid);
  let apart = 0;
  for (let i = 0; i < 9; i++) for (let j = 0; j < 12; j++) {
    const x = grid.xMin + i, z = grid.zMin + j;
    expect(sea[2 * (j * 9 + i)]).toBe(Math.fround(w.surfaceAt(x, z, time)));
    apart = Math.max(apart, Math.abs(w.drawnAt(x, z, time) - w.surfaceAt(x, z, time)));
  }
  expect(apart).toBeGreaterThan(0.1);
  const old = new PoolWave(focus, 1.8);
  for (let z = -180; z < -100; z += 0.7) expect(old.drawnAt(50, z, 26)).toBe(old.surfaceAt(50, z, 26));
});

it('11 integrates the pulse without its borrowed ridge', () => {
  const w = make();
  for (let n = -100; n <= 120; n++) {
    const p = section(w, n / 10) as TubeProfile;
    // The ridge, and what it has borrowed from the water behind the crest.
    if (p.bore) p.shed += p.bore * w.tube!.pile / p.reach;
    p.bore = 0;
    let sum = 0;
    for (let d = 0.01 - w.end; d < w.tube!.lead; d += 0.02) sum += p.level(d) ** 2 * 0.02;
    expect(Math.abs(pulseEnergy(p.height, p.depression, p) / (1025 * 9.81 * sum) - 1)).toBeLessThan(0.002);
  }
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
  vi.stubGlobal('location', { search: gameSearch('', PAGE) });
  const config = sea('pool', 'peeling');
  vi.unstubAllGlobals();
  const runner = SurfZoneRunner.forWorker(config, { rider: true });
  runner.setSprayEnabled(false);
  let cue = -1, sprint = false;
  for (let f = 0; f < 1200; f++) {
    if (cue < 0 && runner.status().ride!.cue) cue = f;
    const frame = runner.waveFrame;
    const ahead = frame?.valid ? frame.aheadOfCrest : Infinity;
    // The trial starts paddling 18 m out and sprints with two seconds to the crest. Under the 2 m wave three were needed
    // while its trough lay before it; over level water two are enough, and three stand up too.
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
    setFaceLight('midday');
    applyWaterMoodConfig({ waterMood: 'bold' });
    const first = program(old), next = program(run);
    expect(next.key).not.toBe(first.key);
    expect(next.underKey).not.toBe(first.underKey);
    for (const shader of [next.vertex, next.under, pass.material.fragmentShader]) expect(shader).toContain(TUBE_PROFILE);
    expect(program(old)).toEqual(first);
    expect(pass.material.uniforms.tubeShape.value).toBe(run.tube!.shape);
  } finally {
    applyWaterMoodConfig(undefined);
    setFaceLight('off');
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

it('14 lets the broken water down by the table, without a step at the landing', () => {
  const table = [[0.3, 0.97], [0.5, 0.94], [0.8, 0.90], [1.2, 0.85], [2, 0.79], [3, 0.75], [5, 0.67], [8, 0.57]];
  for (const h of [1.5, 1.8, 2]) {
    const w = make(h), { tau } = w.tube!, flight = w.tube!.flight(0);
    for (const [since, left] of table) expect(Math.abs(section(w, flight + since * tau).height / h / left - 1), `${h} m, ${since} s`).toBeLessThan(0.02);
    expect(section(w, flight + 16 * tau).height).toBe(0);
    let last = h, pace = 0;
    for (let t = -500; t <= 16000; t += 10) {
      const now = section(w, flight + t / 1000 * tau).height, v = (now - last) * 100;
      expect(now).toBeLessThanOrEqual(last);
      if (t <= 0) expect(now).toBe(h);
      // A corner in the table's own lines would leap by 0.18 m/s at the landing.
      if (t > -500) expect(Math.abs(v - pace)).toBeLessThan(0.03);
      [last, pace] = [now, v];
    }
  }
});

it('15 lets a section down only as far as its lip was thrown', () => {
  const w = make(), p = w['at'](0, 0, 0);
  // Sent off a kilometre out: in the last lanes it would have met the beach by then.
  const height = (x: number, since: number) => {
    p.set(x, 5 + w.release(x) + w.tube!.flight(x) + since, 0, 1.8, 0, -1000);
    return p.height;
  };
  for (const x of [-123, -120, -114, -108, -105, 15, 18, 22, 26, 29]) {
    const open = x < 0 ? (x + 123) / 18 : (29 - x) / 14, part = open * open * (3 - 2 * open);
    expect(height(x, 5) / height(x, 0), String(x)).toBeCloseTo(1 - part * (1 - 0.67), 6);
  }
});

describe('the reef under the tube', () => {
  const at = (h: number, x: number, behind: number) => focus.z + 0.18 * x + speed(h) * make(h).release(x) + behind;
  const beach = (z: number) => -z / 8;

  it('16 lies along the break of every lane', () => {
    for (const h of [1.5, 1.8, 2]) {
      const s = h / 1.8, floor = tubeFloor(focus, h);
      const w = make(h);
      for (let x = -123; x <= 29; x += 1) {
        const line = section(w, 0, x).crest;
        expect(line).toBeCloseTo(at(h, x, 0), 9);
        for (const [behind, depth] of [[-60, 4.5 / s], [-28, 3.3], [0, 1.6], [9, 1.6], [18, 1.6], [35, 2.5], [60, 2.5]]) {
          // Off the first lanes the ramp up from the machine's floor is the deeper.
          const z = line + behind * s, ramp = Math.min(9, 4.5 + (-277 - z) * 4.5 / 38.5);
          expect(floor(x, z), `${h} m, lane ${x}, ${behind} m`).toBeCloseTo(Math.min(Math.max(depth * s, ramp), Math.max(-POOL.deck, beach(z))), 9);
        }
      }
    }
  });

  it('17 is nowhere shallower than 1.4 m, nor steep along the way of the crest, but on the beach; and the old bar is gone', () => {
    for (const h of [1.5, 1.8, 2]) {
      const s = h / 1.8, floor = tubeFloor({ x: 84, z: -213 }, h);
      for (let x = -140; x <= 140; x += 2) for (let z = -360; z < 8; z += 0.5) {
        const depth = floor(x, z), sand = depth === Math.max(-POOL.deck, beach(z));
        if (sand) continue;
        expect(depth).toBeGreaterThan(1.4 * s);
        expect(Math.abs(floor(x, z + 0.01) - depth) / 0.01).toBeLessThan(1 / 8 + 1e-6);
      }
    }
    // Nowhere off the beach is it as shallow as the old bar was; and where the new break is still far off, it is the level floor.
    const pool = { x: 84, z: -213 }, floor = tubeFloor(pool, 1.8), w = new PoolWave(pool, 1.8, 'on');
    let places = 0;
    for (let x = pool.x - 123; x <= pool.x + 29; x += 1) for (let z = -238; z < -40; z += 1) {
      if (poolStraightDepth(x, z) > 1.2) continue;
      places += 1;
      if (z + 60 > pool.z + w.skew * (x - pool.x) + w.speed * w.release(x - pool.x)) expect(floor(x, z), `${x}, ${z}`).toBeGreaterThan(1.4);
      else expect(floor(x, z), `${x}, ${z}`).toBe(4.5);
    }
    expect(places).toBeGreaterThan(20);
    // The machine's own floor and its ramp stay.
    for (const z of [-400, -316, -300, -290]) expect(tubeFloor({ x: 84, z: -213 }, 1.8)(-130, z)).toBeCloseTo(poolStraightDepth(-130, z), 9);
  });

  it('18 is the one floor of the sea and of the page, and moves neither the focus nor any other sea', () => {
    const grid = [-139.5, -60.5, 0.5, 40.5, 84.5, 120.5].flatMap((x) => [-330, -260, -220, -185, -150, -100, -60, -25, -5, 3].map((z) => [x, z]));
    const before = sea('pool', 'peeling');
    vi.stubGlobal('location', { search: '?tubeRun=on' });
    const config = sea('pool', 'peeling');
    vi.unstubAllGlobals();
    expect(takeOffPoint(config)).toEqual(takeOffPoint(before));
    const tank = tankLayout(config), simulation = new SurfZoneSimulation({ ...config, spinUpPeriods: 0 }, 'warm');
    const floor = tubeFloor(takeOffPoint(before), 2);
    for (const [x, z] of grid) {
      expect(seaSpot(config).depthAt(x, z)).toBe(floor(x, z));
      expect(simulation.spot.depthAt(x, z)).toBe(floor(x, z));
    }
    const { solver } = simulation;
    for (let i = 0; i < solver.bed.length; i += 97) {
      const x = solver.xCenters[i % solver.nx], z = solver.zCenters[Math.floor(i / solver.nx)];
      expect(solver.bed[i]).toBeCloseTo(-tankDepth(seaSpot(config), tank.edgeDepth, x, z, tank), 5);
    }
    expect(simulation.breakPoint()).toEqual(takeOffPoint(before));
    expect(simulation.poolWave!.height).toBe(2);
    expect([PoolWave.heightFor(1, 'on'), PoolWave.heightFor(3, 'on'), PoolWave.heightFor(1), PoolWave.heightFor(3)]).toEqual([2, 2, 1.5, 1.8]);
    expect(simulation.poolWave!.focus).toEqual(takeOffPoint(before));
    // Without the switch, and anywhere else, the spot is the one there was.
    for (const [other, search] of [[before, ''], [sea('pool'), '?tubeRun=on'], [sea('canyon'), '?tubeRun=on']] as const) {
      const { canyonBed, canyonMiddle, canyonLine, significantHeight, poolWaves, poolBarrel, poolFloor, poolSize, poolReef } = other;
      const old = createSpot(other.spot, other.seed, { canyonBed, canyonMiddle, canyonLine, canyonHeight: significantHeight, poolWaves, poolBarrel, poolFloor, poolSize, poolWindow: alongShoreOf(other), poolReef });
      const now = seaSpot(other);
      for (const [x, z] of grid) expect(now.depthAt(x, z), search).toBe(old.depthAt(x, z));
    }
    // The page's bed, its light and the foam's depth come from this one spot.
    const page = readFileSync(new URL('../../game/PhysicalMode.ts', import.meta.url), 'utf8');
    expect(page).toContain('const spot = seaSpot(config);');
    expect(page).not.toContain('createSpot(');
  });
});

it('19 begins a ride with about eight seconds to the first wave, time to look and to paddle', () => {
  const before = sea('pool', 'peeling');
  vi.stubGlobal('location', { search: '?tubeRun=on' });
  const config = sea('pool', 'peeling');
  vi.unstubAllGlobals();
  const at = takeOffPoint(config), x = at.x + rideLineupAlong(config), z = at.z - rideLineupOffset(config);
  const wave = PoolWave.forPool(at, config.significantHeight, 'on'), begins = (config.spinUpPeriods ?? 2) * config.peakPeriod;
  let t = begins;
  // The crest has gone by the surfer's place once it is nearer the beach than they are, and it was not a moment ago.
  for (let ahead = false; ; t += 0.01) {
    const crest = wave['at'](x, z, t).crest;
    if (ahead && crest >= z) break;
    ahead = crest < z;
  }
  expect(t - begins).toBeGreaterThan(7.5);
  expect(t - begins).toBeLessThan(8.5);
  // Every other sea starts as it did.
  expect(before).not.toHaveProperty('spinUpPeriods');
});

it('20 starts the surfer a little further from the break than the old tube, and a trial start goes before it', () => {
  const before = sea('pool', 'peeling');
  vi.stubGlobal('location', { search: '?tubeRun=on' });
  const config = sea('pool', 'peeling');
  vi.stubGlobal('location', { search: '?tubeRun=on&startAlong=3' });
  const trial = sea('pool', 'peeling');
  vi.unstubAllGlobals();
  expect(rideLineupAlong(config)).toBe(-6);
  expect(rideLineupAlong(trial)).toBe(3);
  expect(rideLineupAlong(before)).toBe(0);
});
