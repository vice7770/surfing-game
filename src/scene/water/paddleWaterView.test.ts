import { Bone, Group, PerspectiveCamera, ShaderLib, type BufferGeometry, type Material, type Mesh, type MeshPhysicalMaterial } from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { buildBoardShape } from '../../physics/boardShape';
import { BONES, MIDDLE_FINGER } from '../rig/humanoidBones';
import { createRiderVisualState, type RiderPhase } from '../rig/riderVisualState';
import { WaterSurface, type SurfaceSource } from '../WaterSurface';
import { applyBoardGrooveConfig, BoardGrooveView, grooveMaterial } from './boardGrooveGlsl';
import { GROOVE_PATCH } from './groovePatch';
import { FanRing } from '../../wave/boardFan';
import { PoolWave } from '../../wave/pool/PoolWave';
import { STEEP_FLOATS, STEEP_HEAD, STEEP_LANE_SPACING, STEEP_LANE_STRIDE, SteepMap, SteepStack, steepForward, writeLane } from '../../wave/steepMap';
import { SteepOrder } from '../../wave/steepOrder';
import { sampleCubicHeight } from './cubicSurface';
import { HAND_DROPS } from './paddleDrops';
import { paddleMaterial, paddleUniforms } from './paddleWaterGlsl';
import { PaddleWaterView, type PaddleSea } from './paddleWaterView';

const grid = { xMin: -80, zMin: -80, spacing: 1, nx: 161, nz: 161 };
const source: SurfaceSource = { grid, time: 0, bedRevision: 0, write: () => {}, writeBed: () => {}, cubic: true, writeAeration: () => {}, writeFlow: () => {} };
const sea: PaddleSea = { init: { grid }, snapshot: { surface: new Float32Array(2 * 161 * 161), flow: new Float32Array(2 * 161 * 161) }, bedAt: () => -2 };
const compiled = (material: Material) => {
  const shader = { uniforms: {}, vertexShader: ShaderLib.physical.vertexShader, fragmentShader: ShaderLib.physical.fragmentShader };
  material.onBeforeCompile(shader as never, undefined as never);
  return { vertex: shader.vertexShader, fragment: shader.fragmentShader, key: material.customProgramCacheKey() };
};
/** The uniforms that three.js holds after a compile: a program that comes back from its store draws with these. */
const heldBy = (material: Material) => {
  const shader = { uniforms: {} as Record<string, unknown>, vertexShader: ShaderLib.physical.vertexShader, fragmentShader: ShaderLib.physical.fragmentShader };
  material.onBeforeCompile(shader as never, undefined as never);
  return shader.uniforms;
};
const samplers = (program: string) => [...program.matchAll(/uniform\s+(?:highp\s+)?sampler\w+\s+(\w+)/g)].map(([, name]) => name);

/** A surfer in the water at 1.5 m/s along +z, `time` s on. */
function surfer(phase: RiderPhase, time: number) {
  const state = createRiderVisualState();
  state.phase = phase;
  state.boardPosition.set(3, -0.1, 1.5 * time);
  state.boardQuaternion.set(-0.08, 0, 0, Math.sqrt(1 - 0.08 ** 2));
  for (const point of state.points) point.copy(state.boardPosition).setY(1);
  return state;
}
/** The same one paddling: the right hand goes in a quarter into each second. */
function paddler(phase: RiderPhase, time: number) {
  const state = surfer(phase, time);
  state.points[4].y = 0.4 * Math.cos(2 * Math.PI * time);
  Object.assign(state.stroke, { strokes: true, right: (time + 0.7) % 1, rightEffort: 1 });
  return state;
}
const empty = () => new BoardGrooveView(buildBoardShape());
/** A groove that has cut 10 cm, or has slices and no depth. */
function groove(depth: number): BoardGrooveView {
  const view = empty();
  view.slices.set([3, 0, 0, 1, depth, depth, 0.45, 1, 0, 0, 0, -1, 3, -1, 0, 1, depth, depth, 0.45, 1, 0, 0, 0, 0]);
  view.count = 2;
  Object.assign(view.reach, { ahead: 1, behind: 3, left: 1, right: 1 });
  return view;
}

describe('?paddleWater=on: the water round a lying surfer on the fine patch', () => {
  afterEach(() => {
    applyBoardGrooveConfig(undefined);
    paddleUniforms.paddleShare.value = 0;
    vi.restoreAllMocks();
  });

  it('stands in the fine patch\'s own program and in no other', () => {
    applyBoardGrooveConfig({ boardGroove: 'on' });
    const water = new WaterSurface(source);
    water.setLook('rich');
    const fine = compiled(grooveMaterial(water.mesh.material)), all = compiled(water.mesh.material);
    const own = compiled(paddleMaterial(grooveMaterial(water.mesh.material)));
    expect(own.key).toBe(`${fine.key}-paddle`);
    expect(own.vertex.indexOf('waterHeight += water.x;')).toBeGreaterThan(own.vertex.indexOf('float grooveBeside = waterHeight;'));
    expect(own.fragment.indexOf('waterSlope += vPaddle.xy;')).toBeLessThan(own.fragment.indexOf('vec2 grooveCut = waterSlope;'));
    // One texture more at the points, where there is room; none in the pixels, where there is not.
    expect(samplers(own.vertex).filter((name) => !samplers(fine.vertex).includes(name))).toEqual(['paddleCells']);
    expect(samplers(own.fragment)).toEqual(samplers(fine.fragment));
    expect(compiled(water.mesh.material)).toEqual(all);
    // The groove switched off by the player's row: nothing to stand on.
    applyBoardGrooveConfig(undefined);
    expect(compiled(paddleMaterial(grooveMaterial(water.mesh.material))).vertex).not.toContain('paddle');
    water.dispose();
  });

  it('names the wall\'s place only where the sea has steep faces', () => {
    applyBoardGrooveConfig({ boardGroove: 'on' });
    const vertexOf = (from: SurfaceSource) => {
      const water = new WaterSurface(from);
      water.setLook('rich');
      const { vertex } = compiled(paddleMaterial(grooveMaterial(water.mesh.material)));
      water.dispose();
      return vertex;
    };
    // The Canyon's Accurate water; and its Fast one, whose program has neither of them.
    const wall = vertexOf({ ...source, writeSteep: (into) => into.fill(0) }), level = vertexOf(source);
    for (const name of ['vec2 wallAt = waterXZ;', 'varying vec3 vSteepNormal;']) expect(wall.indexOf(name)).toBeGreaterThan(-1);
    expect(wall).toContain('vec2 at = wallAt - paddleOrigin;');
    expect(level).toContain('vec2 at = waterXZ - paddleOrigin;');
    expect(level).not.toMatch(/wallAt|vSteepNormal/);
  });

  it('finds its uniforms again when it is switched off and on', () => {
    applyBoardGrooveConfig({ boardGroove: 'on' });
    const paddle = new PaddleWaterView(buildBoardShape()), canyon = new WaterSurface(source), pool = new WaterSurface(source);
    for (const water of [canyon, pool]) water.setLook('rich');
    pool.setPoolWave(new PoolWave({ x: 0, z: -30 }, 1.5), 26, new PerspectiveCamera());
    for (const water of [canyon, pool]) {
      const say = (wanted: boolean) => { paddle.wanted = wanted; water.setBoardGroove(empty(), paddle); };
      say(true);
      const material = water === pool ? water.mesh.material : (water.mesh.children[water.mesh.children.length - 1] as Mesh<BufferGeometry, MeshPhysicalMaterial>).material;
      heldBy(material);
      say(false);
      expect(material.customProgramCacheKey()).not.toContain('paddle');
      expect(heldBy(material)).toMatchObject(paddleUniforms);
      water.dispose();
    }
  });

  it('is laid by the water without a groove, and leaves the patch as it was without the switch', () => {
    applyBoardGrooveConfig({ boardGroove: 'on' });
    const paddle = new PaddleWaterView(buildBoardShape()), water = new WaterSurface(source);
    const fineOf = (surface: WaterSurface) => surface.mesh.children[surface.mesh.children.length - 1] as Mesh<BufferGeometry, MeshPhysicalMaterial>;
    water.setLook('rich');
    paddle.update(0, surfer('prone', 0), undefined, sea, empty());
    expect(paddle.share).toBe(0);
    water.setBoardGroove(empty(), paddle);
    expect(paddle.drawn).toBe(true);
    // Nothing to see yet: the patch is not laid.
    water.setBoardGroove(empty(), paddle);
    expect(fineOf(water).scale.x).toBe(0);
    for (let n = 0; n < 18; n += 1) paddle.update(n / 30, paddler('prone', n / 30), undefined, sea, empty());
    expect(paddle.share).toBe(1);
    water.setBoardGroove(empty(), paddle);
    expect(fineOf(water).visible).toBe(true);
    water.setLook('classic');
    water.setBoardGroove(empty(), paddle);
    expect(paddle.drawn).toBe(false);
    // Without the switch, and in a room.
    for (const none of [undefined, Object.assign(new PaddleWaterView(buildBoardShape()), { asked: false })]) {
      const other = new WaterSurface(source);
      other.setLook('rich');
      other.setBoardGroove(empty(), none);
      expect(fineOf(other).material.customProgramCacheKey()).not.toContain('paddle');
      other.dispose();
    }
    water.dispose();
  });

  it('stands in the Wave Pool\'s own program too, at the points of its patch, and leaves with the pool', () => {
    const paddle = new PaddleWaterView(buildBoardShape()), water = new WaterSurface(source), camera = new PerspectiveCamera();
    water.setLook('rich');
    const sea = compiled(water.mesh.material);
    water.setPoolWave(new PoolWave({ x: 0, z: -30 }, 1.5), 26, camera);
    const today = compiled(water.mesh.material);
    water.setBoardGroove(empty());
    expect(compiled(water.mesh.material)).toEqual(today);
    water.setBoardGroove(empty(), paddle);
    expect(paddle.drawn).toBe(true);
    const own = compiled(water.mesh.material);
    for (const off of ['wanted', 'asked'] as const) {
      paddle[off] = false;
      water.setBoardGroove(empty(), paddle);
      expect(paddle.drawn).toBe(false);
      expect(compiled(water.mesh.material)).toEqual(today);
      const { version } = water.mesh.material;
      paddle[off] = true;
      water.setBoardGroove(empty(), paddle);
      expect(water.mesh.material.version).toBe(version + 1);
      water.setBoardGroove(empty(), paddle);
      expect(water.mesh.material.version).toBe(version + 1);
    }
    expect(own.key).toBe(`${today.key}-paddle`);
    expect(own.vertex).toContain('paddleShare > 0.0 && onPatch > 1.5');
    expect(own.vertex.indexOf('waterCubicSample += water.xyz;')).toBeLessThan(own.vertex.indexOf('float waterHeight = waterCubicSample.x;'));
    expect(samplers(own.vertex).length).toBe(samplers(today.vertex).length + 1);
    expect(samplers(own.fragment)).toEqual(samplers(today.fragment));
    water.setPoolWave(undefined);
    water.setBoardGroove(empty(), paddle);
    expect(paddle.drawn).toBe(false);
    expect(compiled(water.mesh.material)).toEqual(sea);
    water.dispose();
  });

  /** Phases of a ride, one after the other; the share after each picture, and whether it stepped. */
  function ride(parts: readonly (readonly [RiderPhase, number, BoardGrooveView?])[], rate = 30) {
    const paddle = new PaddleWaterView(buildBoardShape()), shares: number[] = [], worked: boolean[] = [];
    paddle.drawn = true;
    const step = vi.spyOn(paddle.water, 'picture'), write = vi.spyOn(paddle.water, 'write');
    let n = 0;
    for (const [phase, seconds, cut = empty()] of parts) for (let i = 0; i < Math.round(seconds * rate); i += 1) {
      const before = step.mock.calls.length + write.mock.calls.length;
      n += 1;
      paddle.update(n / rate, paddler(phase, n / rate), undefined, sea, cut);
      shares.push(paddle.share);
      worked.push(step.mock.calls.length + write.mock.calls.length > before);
    }
    return { paddle, shares, worked };
  }
  /** The largest step from one picture to the next, once the water has come up round the surfer. */
  const jump = (shares: number[]) => shares.slice(16).reduce((most, share, i) => Math.max(most, Math.abs(share - shares[i + 15])), 0);

  it('fades within 0.6 s of standing up and then does no work at all', () => {
    const { shares, worked } = ride([['prone', 2], ['push', 0.3], ['landing', 0.2], ['standing', 3]]), stood = 75;
    expect(shares[stood - 1]).toBe(1);
    expect(shares[stood + 9]).toBeGreaterThan(0.2);
    expect(shares.slice(stood + 18)).toEqual(shares.slice(stood + 18).fill(0));
    expect(worked.slice(stood + 18)).not.toContain(true);
    expect(jump(shares)).toBeLessThan(0.09);
  });

  it('is gone from round a surfer who lies still, patch and all, and there from the first stroke on', () => {
    const paddle = new PaddleWaterView(buildBoardShape()), shares: number[] = [];
    paddle.drawn = true;
    // Paddles for 3 s, lies still for 12, with the board going up and down by a centimetre as in a swell, and paddles on: a hand in each second.
    for (let n = 1; n <= 17 * 30; n += 1) {
      const time = n / 30, works = time <= 3 || time > 15, state = (works ? paddler : surfer)('prone', time);
      state.boardPosition.z = 1.5 * (Math.min(time, 3) + Math.max(0, time - 15));
      if (!works) state.boardPosition.y += 0.01 * Math.sin(time * 2);
      paddle.update(time, state, undefined, sea, empty());
      shares.push(paddle.share);
    }
    const at = (time: number) => shares[Math.round(time * 30) - 1];
    // The trail of the last stroke stays for its 5 s, and goes over 1.2.
    expect([at(3), at(7), at(9.3)]).toEqual([1, 1, 0]);
    expect(Math.max(...shares.slice(9.3 * 30, 15 * 30))).toBe(0);
    expect(at(15.7)).toBe(1);
    expect(jump(shares.slice(0, 15 * 30))).toBeLessThan(0.05);
    expect(jump(shares)).toBeLessThan(0.26);
    const slow = groove(0);
    paddleUniforms.paddleShare.value = 0;
    expect(paddle.line(slow)).toBe(slow);
  });

  it('is there for as long as an arm strokes, also when no hand comes out of the water', () => {
    const paddle = new PaddleWaterView(buildBoardShape()), shares: number[] = [];
    paddle.drawn = true;
    for (let n = 1; n <= 20 * 30; n += 1) {
      const state = surfer('prone', n / 30);
      state.boardPosition.z = 0;
      state.points[3].y = state.points[4].y = -0.02;
      Object.assign(state.stroke, { strokes: n > 8 * 30, left: (n / 36) % 1, leftEffort: 1 });
      paddle.update(n / 30, state, undefined, sea, empty());
      shares.push(paddle.share);
    }
    expect(Math.max(...shares.slice(0, 8 * 30))).toBe(0);
    expect(paddle.water.highest).toBeLessThan(0.03);
    expect(Math.min(...shares.slice(8 * 30 + 7))).toBe(1);
  });

  it('takes a sprint for one only while both arms stroke: neither the glide after it nor the quick sweep of a turn on the spot', () => {
    const paddle = new PaddleWaterView(buildBoardShape()), picture = vi.spyOn(paddle.water, 'picture'), sprints: number[] = [];
    paddle.drawn = true;
    for (let n = 1; n <= 90; n += 1) {
      const state = surfer('prone', n / 30);
      Object.assign(state.stroke, { cycle: 60 / 70, strokes: n <= 60, left: (n / 26) % 1, leftEffort: 1, right: (n / 26 + 0.5) % 1, rightEffort: n <= 30 ? 1 : 0 });
      paddle.update(n / 30, state, undefined, sea, empty());
      sprints.push(picture.mock.lastCall![1].sprint);
    }
    expect(Math.min(...sprints.slice(0, 30))).toBe(1);
    expect(Math.max(...sprints.slice(30))).toBe(0);
  });

  it('runs out in 1.5 s after a fall, and begins again on still water', () => {
    const { shares, worked } = ride([['prone', 2], ['fallen', 3], ['prone', 0.6]]);
    expect(shares[60 + 30]).toBeGreaterThan(0.2);
    expect(worked.slice(60 + 45, 60 + 90)).not.toContain(true);
    expect(shares[shares.length - 1]).toBe(1);
    expect(Math.max(...ride([['prone', 2], ['fallen', 3], ['prone', 0.1]]).paddle.water.field.height)).toBeLessThan(0.02);
  });

  it('gives way to a groove that has cut something, not to one of a slow board that holds no depth', () => {
    expect(ride([['prone', 1], ['prone', 1, groove(0)]]).shares[59]).toBe(1);
    const { shares, paddle } = ride([['prone', 1], ['prone', 1, groove(0.1)]]);
    expect(shares[35]).toBeGreaterThan(0.4);
    expect(shares[43]).toBe(0);
    expect(jump(shares)).toBeLessThan(0.09);
    // While both are seen the patch is the groove's, and wide enough for both; then the groove's alone.
    const cut = groove(0.1);
    expect(paddle.line(cut)).toBe(cut);
    paddleUniforms.paddleShare.value = 0.5;
    expect(paddle.line(cut)).toMatchObject({ count: 2, slices: cut.slices, reach: { ahead: 1.6, behind: 5.5, left: 3, right: 3 } });
    expect(paddle.line(groove(0)).slices).not.toBe(cut.slices);
  });

  it('stands still in a pause, goes with slow motion, and begins anew after the tab has slept', () => {
    const { paddle } = ride([['prone', 2]]), { height } = paddle.water.field, was = height.slice(), cells = paddleUniforms.paddleCells.value, { version } = cells;
    for (let n = 0; n < 5; n += 1) paddle.update(2, surfer('prone', 2), undefined, sea, empty());
    expect(height).toEqual(was);
    expect(cells.version).toBe(version);
    for (let n = 1; n <= 20; n += 1) paddle.update(2 + n / 300, surfer('prone', 2 + n / 300), undefined, sea, empty());
    expect(Math.max(...height.map((h, i) => Math.abs(h - was[i])))).toBeLessThan(0.03);
    expect(paddle.share).toBe(1);
    paddle.update(9, surfer('prone', 2.2), undefined, sea, empty());
    expect(Math.max(...height)).toBe(0);
  });

  it('lets the patch\'s lines stand still in the water', () => {
    const paddle = new PaddleWaterView(buildBoardShape()), places: number[] = [];
    paddle.drawn = true;
    let spacing = 0;
    for (let n = 0; n < 75; n += 1) {
      paddle.update(n / 30, surfer('prone', n / 30), undefined, sea, empty());
      if (paddle.share < 1) continue;
      const { z, reach, dirZ } = paddle.line(empty());
      spacing = ((reach.ahead + reach.behind) * GROOVE_PATCH.steps[0]) / GROOVE_PATCH.along;
      expect(dirZ).toBeCloseTo(1, 6);
      // Never so far back that what is drawn ahead of the board runs over the rim.
      expect(z - 1.5 * (n / 30)).toBeGreaterThan(-spacing - 0.05);
      expect(z - 1.5 * (n / 30)).toBeLessThan(0.05);
      places.push(z / spacing);
    }
    for (const place of places) expect(Math.abs(place - places[0] - Math.round(place - places[0]))).toBeLessThan(1e-3);
    expect(new Set(places.map((place) => Math.round(place - places[0]))).size).toBeGreaterThan(10);
  });

  it('throws the board\'s own drops up where a hand goes in, once, and more for a faster hand', () => {
    const thrown = (speed: number) => {
      const paddle = new PaddleWaterView(buildBoardShape()), streaks = new FanRing(256);
      paddle.drawn = true;
      for (let n = 0; n < 30; n += 1) {
        const state = surfer('prone', n / 30);
        state.points[4].y = 0.5 - (speed * n) / 30;
        paddle.update(n / 30, state, undefined, sea, empty(), { streaks });
      }
      return streaks;
    };
    const slow = thrown(1.5), fast = thrown(3), born = (ring: FanRing) => Array.from({ length: ring.head }, (_, k) => [...ring.data.subarray(k * 12, k * 12 + 12)]);
    expect([slow.head, fast.head]).toEqual([HAND_DROPS.records, HAND_DROPS.records]);
    const mean = (ring: FanRing, at: number) => born(ring).reduce((sum, record) => sum + record[at], 0) / ring.head;
    expect(mean(fast, 9)).toBeGreaterThan(2 * mean(slow, 9));
    expect(mean(fast, 5)).toBeGreaterThan(1.3 * mean(slow, 5));
    // Off the water, up, and back in it within a second.
    for (const [, y, , , , up, , , , , life] of born(fast)) {
      expect(Math.abs(y)).toBeLessThan(1e-6);
      expect(up).toBeGreaterThan(0.5);
      expect(life).toBeGreaterThan(0.05);
      expect(life).toBeLessThan(1);
    }
  });

  it('throws them once also when the ride is paused in that very picture', () => {
    const paddle = new PaddleWaterView(buildBoardShape()), streaks = new FanRing(256);
    paddle.drawn = true;
    for (let n = 0; n < 40 && streaks.head === 0; n += 1) {
      const state = surfer('prone', n / 30);
      state.points[4].y = 0.5 - n / 10;
      for (let still = 0; still < 4; still += 1) paddle.update(n / 30, state, undefined, sea, empty(), { streaks });
    }
    expect(streaks.head).toBe(HAND_DROPS.records);
  });

  it('shows no pattern round a surfer who goes down on a board at 8 m/s', () => {
    const paddle = new PaddleWaterView(buildBoardShape());
    paddle.drawn = true;
    let most = 0;
    for (let n = 1; n <= 60; n += 1) {
      paddle.update(n / 30, surfer('prone', (n / 30) * (8 / 1.5)), undefined, sea, empty());
      most = Math.max(most, paddle.share * paddle.water.highest);
    }
    expect(most).toBeLessThan(0.005);
  });

  /** The first two seconds of a board at 8 m/s, from 10 s and z 100 m on: all that the water shows. */
  const fast = (paddle: PaddleWaterView, on: PaddleSea) => Array.from({ length: 60 }, (_, n) => {
    const state = surfer('prone', 0);
    state.boardPosition.z = 100 + (8 * n) / 30;
    paddle.update(10 + n / 30, state, undefined, on, empty());
    return [paddle.share, paddle.water.highest, paddle.water.speed, paddle.line(empty()).z];
  });

  it('begins as a new one after each jump: another sea, the rider put elsewhere, the board, the clock', () => {
    const before = (from: number, z: number) => {
      const paddle = new PaddleWaterView(buildBoardShape());
      paddle.drawn = true;
      for (let n = 0; n < 60; n += 1) {
        const state = paddler('prone', n / 30);
        state.boardPosition.z += z;
        paddle.update(from + n / 30, state, undefined, sea, empty());
      }
      expect(paddle.share * paddle.water.highest).toBeGreaterThan(0.02);
      return paddle;
    };
    const fresh = new PaddleWaterView(buildBoardShape());
    fresh.drawn = true;
    const right = fast(fresh, sea);
    expect(Math.max(...right.map(([share, highest]) => share * highest))).toBeLessThan(0.005);
    // To the last digits, which the stored factors of a step before leave open.
    const same = (paddle: PaddleWaterView, what: string, on = sea) => fast(paddle, on).forEach((row, n) => row.forEach((v, i) => expect(Math.abs(v - right[n][i]), `${what}, ${n}, ${i}`).toBeLessThan(1e-9)));
    const end = 10 - 60 / 30, there = 100 - 1.5 * 2;
    same(before(end, there), 'another sea', { ...sea });
    const put = before(end, there);
    put.sleep();
    same(put, 'put elsewhere');
    same(before(end, there - 5), 'the board');
    same(before(end + 9, there), 'the clock, back');
    same(before(end - 3, there), 'the clock, on');
  });

  it('takes no picture with a place, a turn or a time that is no number', () => {
    const spoil: Record<string, (state: ReturnType<typeof surfer>) => void> = { place: (state) => { state.boardPosition.x = Number.NaN; }, turn: (state) => { state.boardQuaternion.w = Number.NaN; }, time: () => {} };
    for (const [what, wrong] of Object.entries(spoil)) {
      const paddle = new PaddleWaterView(buildBoardShape());
      paddle.drawn = true;
      for (let n = 0; n < 150; n += 1) {
        const state = paddler('prone', n / 30);
        if (n === 60) wrong(state);
        paddle.update(n === 60 && what === 'time' ? Number.NaN : n / 30, state, undefined, sea, empty());
        const { x, z } = paddle.line(empty());
        expect(Number.isFinite(paddle.share + x + z + paddleUniforms.paddleBoard.value.x), `${what}, ${n}`).toBe(true);
      }
      expect(paddle.share, what).toBe(1);
    }
  });

  /** The wave of `grooveOnWall.test.ts`, its crest at z 0 and its face toward +z, 24 m along shore. */
  function steepSea() {
    const steep = new Float32Array(STEEP_FLOATS), surface = new Float32Array(2 * grid.nx * grid.nz), out = { z: 0, y: 0 };
    steep[0] = -20;
    steep[1] = 21;
    for (let n = 0; n < 21; n += 1) {
      const lane = { zc: 0, L: 9, m: 4, top: 1.7, low: -0.5, d: 0, g: 0.9 * Math.max(0, Math.min(1, (12 - Math.abs(n * STEEP_LANE_SPACING - 20)) / 6)), c: 6 };
      lane.d = steepForward(lane, 0.5);
      writeLane(steep, STEEP_HEAD + n * STEEP_LANE_STRIDE, lane);
    }
    new SteepOrder().rank(steep);
    for (let j = 0; j < grid.nz; j += 1) for (let i = 0; i < grid.nx; i += 1) {
      const z = grid.zMin + j;
      surface[2 * (j * grid.nx + i)] = z < 0 ? 1.7 : z > 9 ? -0.5 : 0.6 + 1.1 * Math.cos((Math.PI * z) / 9);
    }
    const stack = new SteepStack(), map = new SteepMap(steep), under = (x: number, z: number) => sampleCubicHeight(surface, grid, x, z);
    return {
      sea: { ...sea, snapshot: { ...sea.snapshot, surface, steep } }, under,
      /** Where the sea's own water at z is drawn. */
      drawn: (x: number, z: number) => { stack.at(map, x); return { ...stack.put(z, under(x, z), out) }; },
    };
  }

  it('measures the board and the hands by the drawn water at the foot of a steep wave, and lays the patch there', () => {
    const wave = steepSea(), paddle = new PaddleWaterView(buildBoardShape());
    paddle.drawn = true;
    let apart = 0;
    const wrong: string[] = [];
    for (let own = -12; own < 34; own += 0.25) for (const x of [0, 3, 9, 30]) {
      const { z, y } = wave.drawn(x, own), state = paddler('prone', own);
      state.boardPosition.set(x, y, z);
      paddle.update(20 + own, state, undefined, wave.sea, empty());
      const off = Math.abs(paddle['moment'].heightAt(x, z) - y);
      if (off > 0.005) wrong.push(`${x}, ${own}: ${off.toFixed(4)}`);
      apart = Math.max(apart, Math.abs(wave.under(x, z) - y));
    }
    expect(wrong).toEqual([]);
    expect(apart).toBeGreaterThan(1);
    // Paddling on along the foot: the patch lies round the sea's own place of the board.
    const { z, y } = wave.drawn(0, 9), start = 60;
    for (let n = 0; n < 45; n += 1) {
      const state = paddler('prone', n / 30);
      state.boardPosition.set(0, y - 0.1, z);
      state.points[4].set(-0.5, y + 0.4 * Math.cos((2 * Math.PI * n) / 30), z);
      paddle.update(start + n / 30, state, undefined, wave.sea, empty());
    }
    const line = paddle.line(empty());
    expect(paddle.share).toBe(1);
    expect(Math.abs(wave.drawn(0, line.wall!.own).z - line.z)).toBeLessThan(0.005);
    expect(Math.abs(line.wall!.own - line.z)).toBeGreaterThan(0.5);
  });

  it('throws no drops from a hand over the drawn water, however high the sea\'s own stands there', () => {
    const wave = steepSea(), paddle = new PaddleWaterView(buildBoardShape()), streaks = new FanRing(256);
    paddle.drawn = true;
    const { z, y } = wave.drawn(0, 9);
    expect(wave.under(0, z)).toBeGreaterThan(y + 0.3);
    for (let n = 0; n < 60; n += 1) {
      const state = surfer('prone', n / 30);
      state.boardPosition.set(0, y - 0.1, z);
      // Up and down between 30 cm over the drawn water and well over the sea's own.
      state.points[3].set(0.5, y + 0.8 + 0.5 * Math.cos(n / 3), z);
      state.points[4].set(-0.5, y + 0.8 + 0.5 * Math.cos(n / 3), z);
      paddle.update(n / 30, state, undefined, wave.sea, empty(), { streaks });
    }
    expect(streaks.head).toBe(0);
  });

  it('throws none from a hand that has not gone in but been put there', () => {
    const paddle = new PaddleWaterView(buildBoardShape()), streaks = new FanRing(256);
    paddle.drawn = true;
    for (let n = 0; n < 30; n += 1) {
      const state = surfer('prone', n / 30);
      state.points[4].y = n < 15 ? 0.1 : -7;
      paddle.update(n / 30, state, undefined, sea, empty(), { streaks });
    }
    expect(streaks.head).toBe(0);
  });

  it('takes the hands where the model has them, and the ride\'s own points until it is there', () => {
    const body = new Group(), hand = new Bone();
    hand.name = BONES.fingers.left[MIDDLE_FINGER][0];
    hand.position.set(1, 2, 3);
    body.position.set(10, 0, 0);
    body.add(hand);
    const paddle = new PaddleWaterView(buildBoardShape()), state = surfer('prone', 0);
    paddle.drawn = true;
    paddle.update(0, state, body, sea, empty());
    expect([...paddle['hands']]).toEqual([11, 2, 3, ...state.points[4]]);
  });
});
