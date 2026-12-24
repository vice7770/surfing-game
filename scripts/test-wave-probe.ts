/**
 * The test wave's starts (`?testWave`, 2026-11-20), on the in-page solver with the game's own config path
 * (`surfZoneConfigFor` under the page's address, `testWaveOverrides`):
 *
 * - `scan`: no rider; every 0.25 s from the mode's start, the current wave's white along the upcoast peak's +x arm (its
 *   latest onset, `onBreak`) and the face 10 m ahead of it: the crest, the trough ahead, the mid-height point, the face
 *   height, the water's flow there, and the ground velocity that keeps a rider at that place on the wave.
 * - `runs`: the rider placed as the game places him (`testWaveStart`), the sea restored from the start's own state before
 *   every run as the game's restart does; 'ride' with no input, 'catch' paddling (from a delay that steps 0.1 s a run)
 *   and popping up when the cue lights, then nothing pressed. Each run's first seconds, the stand's numbers, and whether
 *   the runs met the same wave (the board's start and the water's state compared bit for bit).
 * - `find`: where the two starts lie on a map (2026-12-24, for `?canyonLine=reef`). One pass of the train, no restarts. By the
 *   rule of `TEST_WAVE_STARTS` a surfer is put on the face every half second of a wave's run, nothing pressed; and surfers
 *   lying at each `--catch x:z` are put there when the crest is `--behind` m seaward of them, paddle, stand on
 *   the cue and press nothing. They read the water and never push it, so one sea serves them all. `--today on` puts the map's own
 *   two starts in as well (`grid`: and the 26 of `ridegrid` around the standing one).
 *
 * `--address <file>`: the whole address to ride (docs/research/stability/address.txt), in place of the owner's of 2026-11-20.
 *
 *   rolldown scripts/test-wave-probe.ts -o dist/scripts/test-wave-probe.mjs --format esm --platform node
 *   node dist/scripts/test-wave-probe.mjs scan --mode ride [--start 63.5] [--seconds 6]
 *   node dist/scripts/test-wave-probe.mjs runs --mode catch --rider new --n 10
 *   node dist/scripts/test-wave-probe.mjs find --address address.txt --start 57 --seconds 35 --catch 105:-190,105:-185 --behind 26
 */
import { readFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { physicalSettingsFor } from '../src/game/SurfConditions';
import { canyonLineSwitch, surfZoneConfigFor } from '../src/game/PhysicalMode';
import { testWaveOverrides, testWaveStart } from '../src/game/testWave';
import { PhysicalSurfWater } from '../src/physics/PhysicalSurfWater';
import { createWaterSample, type SurfWater } from '../src/physics/SurfWater';
import { RideSession, type RiderPlacement } from '../src/physics/RideSession';
import { inTakeOffWindow, playerCue, speedThroughWater } from '../src/physics/takeOffCue';
import { WaveFrameGauge } from '../src/physics/waveFrame';
import { CANYON_B, CANYON_TERRACE, canyonDay, canyonRunLineZ } from '../src/wave/Bathymetry';
import { SURF_ZONE_STEP, SurfZoneRunner, type RideRequest } from '../src/wave/SurfZoneRunner';
import { SurfZoneSimulation } from '../src/wave/SurfZoneSimulation';
import { TEST_WAVE, type TestWaveMode } from '../src/wave/testWave';

const option = (name: string): string | undefined => {
  const index = process.argv.indexOf(`--${name}`);
  return index >= 0 ? process.argv[index + 1] : undefined;
};
const command = process.argv[2] ?? 'scan';
const mode = (option('mode') ?? 'ride') as TestWaveMode;
const OWNER = '?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on';
const OLD = '?canyonWaves=true';
const rider = option('rider') ?? 'new';
const foam = option('foam');
// `--extra '&mountAgree=felt'`: more switches on the address (an existing rider option, to compare).
const address = option('address') !== undefined ? readFileSync(option('address')!, 'utf8').trim() : rider === 'new' ? OWNER : OLD;
const search = `${address}&testWave=${mode}${foam === 'on' ? '&testFoam=on' : ''}${option('extra') ?? ''}`;
const startOverride = option('start') !== undefined ? Number(option('start')) : undefined;

/** The game's config for the owner's address: the page's own switches, then the test wave's overrides (main.ts `startTestWave`). */
function gameConfig() {
  (globalThis as { location?: { search: string } }).location = { search };
  const settings = { ...physicalSettingsFor('canyon', { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' }), tide: 0, windSpeed: 0 };
  const overrides = testWaveOverrides(mode, foam === 'on' ? 'on' : undefined);
  return surfZoneConfigFor(settings, TEST_WAVE.seed, false, { ...overrides, ...(startOverride !== undefined ? { startSeaTime: startOverride } : {}) });
}

/**
 * The arm the white runs along: its tip, which way it runs (+1 toward +x), how far the probe follows it, and how far behind the
 * tip a wave may start, m. The upcoast peak's +x arm to the bowl (whose own breaks start about 55 m along it); on the straight
 * map with the slanted reef (`?canyonLine=reef`) the reef from its corner toward −x: a wave this small gets steep and breaks
 * there first, and not in the start patch at x 135 that a metre or more needs (`CANYON_TERRACE.startOnset`, `starts`).
 */
const reef = canyonLineSwitch(search).canyonLine === 'reef';
const arm = reef
  ? { tip: CANYON_TERRACE.reefFrom as number, way: -1, reach: CANYON_TERRACE.reefFrom - CANYON_TERRACE.end, back: 9 }
  : { tip: CANYON_B.takeOffX, way: 1, reach: 52, back: 4 };
/** On the straight map several waves are white at once, each in its own place: the reef's white is what breaks within 6 m of the line it runs along. */
const onArm = (x: number, z: number) => alongArm(x) >= -arm.back && alongArm(x) <= arm.reach && (!reef || Math.abs(z - canyonRunLineZ(x, canyonDay(TEST_WAVE.height))) < 6);
const { tip } = arm;
/** How far along the arm x is, m. */
const alongArm = (x: number) => arm.way * (x - arm.tip);
const sample = createWaterSample();
const r = (value: number, digits = 2) => Number(value.toFixed(digits));

interface Onset { t: number; x: number; z: number }
/**
 * An onset joins its own wave's: the one whose latest it follows, both timed back to the tip at about the white's pace. (A gap in
 * time tells two waves apart only on a short arm: on the reef's long run three waves' whites run at once.)
 */
function sortOnset(waves: Onset[][], onset: Onset): void {
  const pace = 6;
  const atTip = (o: Onset) => o.t - Math.max(0, alongArm(o.x)) / pace;
  for (let k = waves.length - 1; k >= 0; k -= 1) {
    if (Math.abs(atTip(onset) - atTip(waves[k][waves[k].length - 1])) < 0.5 * TEST_WAVE.period) { waves[k].push(onset); return; }
  }
  waves.push([onset]);
}
/** A wave's leading onset: the one farthest along the arm. */
const leading = (wave: Onset[]) => wave.reduce((a, b) => (alongArm(b.x) > alongArm(a.x) ? b : a));

/**
 * How far along the arm the white's leading edge is behind a board, m: the last column, from the tip to 25 m past the board, with
 * breaking water (the felt breaking the gauge reads, ≥ 0.3) or the drawn plume (void fraction ≥ 0.05) within 20 m seaward to
 * 10 m shoreward of it.
 */
function whiteBehind(simulation: SurfZoneSimulation, at: { x: number; z: number }): { felt: number; drawn: number } {
  const { solver } = simulation;
  const breaking = simulation.feltBreaking;
  const own = alongArm(at.x);
  let felt = -Infinity;
  let drawn = -Infinity;
  for (let iz = 0; iz < solver.nz; iz += 1) {
    const z = solver.zCenters[iz];
    if (z < at.z - 20 || z > at.z + 10) continue;
    for (let ix = 0; ix < solver.nx; ix += 1) {
      const s = alongArm(solver.xCenters[ix]);
      if (s < -arm.back - 1 || s > own + 25) continue;
      const cell = iz * solver.nx + ix;
      if (breaking[cell] >= 0.3) felt = Math.max(felt, s);
      if (simulation.aeration.voidFraction(cell) >= 0.05) drawn = Math.max(drawn, s);
    }
  }
  return { felt: own - felt, drawn: own - drawn };
}

/** The face at column x: the crest (highest water within ±`band` m of `nearZ`), the trough within 30 m shoreward, and the mid-height point between. */
function faceAt(runner: { water: Pick<SurfWater, 'surfaceAt'> }, x: number, nearZ: number, band = 25) {
  const { water } = runner;
  let crestZ = nearZ;
  let crest = -Infinity;
  for (let z = nearZ - band; z <= nearZ + band; z += 0.25) {
    const y = water.surfaceAt(x, z);
    if (y > crest) { crest = y; crestZ = z; }
  }
  let trough = Infinity;
  let troughZ = crestZ;
  for (let z = crestZ; z <= crestZ + 30; z += 0.25) {
    const y = water.surfaceAt(x, z);
    if (y < trough) { trough = y; troughZ = z; }
  }
  const midY = 0.5 * (crest + trough);
  let midZ = crestZ;
  for (let z = crestZ; z <= troughZ; z += 0.05) {
    if (water.surfaceAt(x, z) <= midY) { midZ = z; break; }
  }
  return { crestZ, crest, troughZ, trough, midZ, midY, height: crest - trough };
}

/**
 * The tilt at a moment: the deck's roll (its +x, the board's left, up from level) and pitch (nose up) against gravity, deg;
 * the face's slope under the board and its part across the board's heading, deg; the body's axis (the physics pelvis to the
 * head) against gravity and against the deck's normal, deg, and its lean toward the board's left; and the balance's felt
 * vertical (`pairFelt`, on the deck's axes with `feltFrame=deck`) against gravity and the deck's normal, deg.
 */
function tilt(runner: SurfZoneRunner): string {
  const session = runner.session!;
  const { board, rider: body } = session;
  const deg = 180 / Math.PI;
  const left = new Vector3(1, 0, 0).applyQuaternion(board.orientation);
  const forward = new Vector3(0, 0, 1).applyQuaternion(board.orientation);
  const normal = new Vector3(0, 1, 0).applyQuaternion(board.orientation);
  const surface = runner.water.surfaceAt(board.centerOfMass.x, board.centerOfMass.z);
  runner.water.sampleAt(board.centerOfMass.x, surface, board.centerOfMass.z, sample);
  const slope = Math.atan(Math.hypot(sample.slopeX, sample.slopeZ)) * deg;
  // The surface's rise across the heading: the slope along the board's left, level.
  const lx = left.x, lz = left.z, ln = Math.hypot(lx, lz) || 1;
  const across = Math.atan((sample.slopeX * lx + sample.slopeZ * lz) / ln) * deg;
  const pelvis = body.partPosition(0, new Vector3());
  const head = body.partPosition(2, new Vector3());
  const axis = head.sub(pelvis).normalize();
  const angle = (a: Vector3, b: Vector3) => Math.acos(Math.max(-1, Math.min(1, a.dot(b)))) * deg;
  const up = new Vector3(0, 1, 0);
  const felt = (body as unknown as { pairFelt: Vector3; deckFelt: boolean; pairFresh: boolean });
  const feltWorld = felt.pairFelt.clone();
  if (felt.deckFelt) feltWorld.applyQuaternion(board.orientation);
  feltWorld.normalize();
  return `deck roll ${(Math.asin(left.y) * deg).toFixed(1)}° pitch ${(Math.asin(forward.y) * deg).toFixed(1)}°; face ${slope.toFixed(1)}°, rising ${across.toFixed(1)}° toward the board's left; body axis ${angle(axis, up).toFixed(1)}° from gravity (${(Math.asin(axis.dot(left)) * deg).toFixed(1)}° toward the left), ${angle(axis, normal).toFixed(1)}° from the deck normal; felt vertical ${felt.pairFresh ? 'unseeded (seeds at the world vertical on the first loaded substep)' : `${angle(feltWorld, up).toFixed(1)}° from gravity, ${angle(feltWorld, normal).toFixed(1)}° from the deck normal`}; phase ${session.phase}`;
}

if (command === 'scan') {
  const config = gameConfig();
  const runner = new SurfZoneRunner(config, {});
  const { simulation } = runner;
  const waves: Onset[][] = [];
  simulation.onBreak = (wave) => {
    if (onArm(wave.x, wave.z)) sortOnset(waves, { t: simulation.seaTime, x: wave.x, z: wave.z });
  };
  const seconds = Number(option('seconds') ?? 11);
  console.log(`scan ${mode}: start ${simulation.seaTime.toFixed(2)} s, H ${config.significantHeight} m, T ${config.peakPeriod} s, ${simulation.sea.components.length} component(s)`);
  let previous: ReturnType<typeof faceAt> | undefined;
  let previousX = Number.NaN;
  for (let step = 0; step <= Math.round(seconds / SURF_ZONE_STEP); step += 1) {
    if (step > 0) runner.advance(1);
    if (step % 15 !== 0) continue;
    const t = simulation.seaTime;
    // The newest wave's onsets.
    const wave = (waves[waves.length - 1] ?? []).filter((o) => t - o.t < 6);
    if (!wave.length) {
      const tipFace = faceAt(runner, tip, -140, 40);
      console.log(`t ${t.toFixed(2)}: no white on the arm; at the tip the crest is at z ${tipFace.crestZ.toFixed(1)} (${tipFace.crest.toFixed(2)} m), face ${tipFace.height.toFixed(2)} m`);
      previous = undefined;
      continue;
    }
    const edge = leading(wave);
    // The peel: the white's x against time over this wave's onsets on the arm.
    const n = wave.length;
    const mt = wave.reduce((s, o) => s + o.t, 0) / n;
    const mx = wave.reduce((s, o) => s + o.x, 0) / n;
    const stt = wave.reduce((s, o) => s + (o.t - mt) ** 2, 0);
    const peel = stt > 0 ? wave.reduce((s, o) => s + (o.t - mt) * (o.x - mx), 0) / stt : Number.NaN;
    const x = edge.x + 10 * arm.way;
    const face = faceAt(runner, x, edge.z + 5);
    const surface = runner.water.surfaceAt(x, face.midZ);
    runner.water.sampleAt(x, surface - 0.05, face.midZ, sample);
    const vz = previous && previousX === x ? (face.midZ - previous.midZ) / 0.25 : Number.NaN;
    console.log(`t ${t.toFixed(2)}: white to x ${edge.x.toFixed(1)} (z ${edge.z.toFixed(1)}, ${n} onsets, peel ${peel.toFixed(1)} m/s); at x ${x.toFixed(1)}: crest z ${face.crestZ.toFixed(1)} ${face.crest.toFixed(2)} m, trough z ${face.troughZ.toFixed(1)} ${face.trough.toFixed(2)} m, face ${face.height.toFixed(2)} m, mid z ${face.midZ.toFixed(2)} y ${face.midY.toFixed(2)}, flow (${sample.flowX.toFixed(2)}, ${sample.flowZ.toFixed(2)}), slope (${sample.slopeX.toFixed(3)}, ${sample.slopeZ.toFixed(3)}), mid dz/dt ${vz.toFixed(2)} m/s`);
    previous = face;
    previousX = x;
  }
} else if (command === 'find') {
  // Where the two starts lie on a map: one pass of the train, the sea built once and stepped on. The surfers read its water and never
  // push it, so none changes another's ride, and each is stepped in the game's order (the water, the placement, the body, the gauge).
  const config = gameConfig();
  const simulation = new SurfZoneSimulation(config);
  const physical = PhysicalSurfWater.forSimulation(simulation, undefined, 1);
  const water: SurfWater = {
    sampleAt: (x, y, z, out) => physical.sampleAt(x, y, z, out), surfaceAt: (x, z) => physical.surfaceAt(x, z),
    addReaction: () => {}, setSampleTime: (offset: number) => physical.setSampleTime(offset),
  };
  const deg = 180 / Math.PI;
  const hold = Number(option('hold') ?? 5);
  // `--ride a:b`: surfers are put on the face every half second while a wave's white is a to b m along the arm (none: 'off'). The
  // white's pace is its own over the last two seconds; before it has run that long, `--pace`, or the place is only written down.
  const run = option('ride') === 'off' ? undefined : (option('ride') ?? '0:45').split(':').map(Number);
  // `--catch x:z,…`: surfers lying there, each once, when the crest is `--behind` m seaward of them; one for each paddle delay.
  const behind = Number(option('behind') ?? 26);
  // `--today on`: the starts the game has for this map, at their own sea times (`testWaveStart`); `--today grid`: and `ridegrid`'s
  // 26 other surfers around the standing one.
  const today = option('today') ? { ride: testWaveStart('ride'), catch: testWaveStart('catch') } : undefined;
  const around = option('today') === 'grid' ? [-1, 0, 1].flatMap((dx) => [-5, 0, 5].flatMap((dh) => [-0.5, 0, 0.5].map((dv) => ({ dx, dh, dv })))) : [{ dx: 0, dh: 0, dv: 0 }];
  const delays = (option('delays') ?? '0,0.3,0.6,0.9').split(',').map(Number);
  const spots = (option('catch') ?? '').split(',').filter(Boolean).map((spot) => {
    const [x, z] = spot.split(':').map(Number);
    return { x, z, heights: [] as number[], placed: false };
  });
  interface Surfer {
    mode: TestWaveMode; name: string; delay: number; session: RideSession; gauge: WaveFrameGauge; steps: number; cue: boolean; popped: boolean;
    cueAt?: number; standAt?: number; stand?: string; first?: string; later?: string;
  }
  const surfers: Surfer[] = [];
  const direction = (config.directionDegrees * Math.PI) / 180;
  const arrivals: { surfer: Surfer; placement: RiderPlacement }[] = [];
  const add = (surferMode: TestWaveMode, name: string, delay: number, placement: RiderPlacement) => arrivals.push({
    placement,
    // The config's keys for the surfer are the session's own names (`SurfZoneRunner` hands them over one by one).
    surfer: {
      mode: surferMode, name, delay, session: new RideSession(config as unknown as ConstructorParameters<typeof RideSession>[0]),
      gauge: new WaveFrameGauge({ directionX: Math.sin(direction), directionZ: Math.cos(direction) }), steps: 0, cue: false, popped: false,
    },
  });
  const waves: Onset[][] = [];
  simulation.onBreak = (wave) => {
    if (onArm(wave.x, wave.z)) sortOnset(waves, { t: simulation.seaTime, x: wave.x, z: wave.z });
  };
  console.log(`find (${search}): start ${simulation.seaTime.toFixed(2)} s, H ${config.significantHeight} m, T ${config.peakPeriod} s; arm from x ${arm.tip} toward ${arm.way > 0 ? '+' : '−'}x`);
  /** Each wave's leading edge along the arm, 4 a second; and the face measured there last, to see how fast it comes in. */
  const edges: { t: number; s: number }[][] = [];
  const faces: ({ x: number; midZ: number } | undefined)[] = [];
  const surferLine = (q: Surfer, end: string) => console.log(`${q.name}${q.mode === 'catch' ? ` paddle from ${q.delay.toFixed(1)} s: cue ${q.cueAt === undefined ? 'never' : q.cueAt.toFixed(2)}, ${q.stand ?? 'no stand'}` : ''}; ${end}${q.first ? ` | ${q.first}` : ''}${q.later ? ` | ${q.later}` : ''}`);
  /** How fast a leading edge runs along the arm, m/s: the straight line through these readings. */
  const paceOf = (track: { t: number; s: number }[]) => {
    const mt = track.reduce((sum, e) => sum + e.t, 0) / track.length;
    const ms = track.reduce((sum, e) => sum + e.s, 0) / track.length;
    return track.reduce((sum, e) => sum + (e.t - mt) * (e.s - ms), 0) / track.reduce((sum, e) => sum + (e.t - mt) ** 2, 0);
  };
  const seconds = Number(option('seconds') ?? 35);
  const total = Math.round(seconds / SURF_ZONE_STEP);
  for (let step = 1; step <= total || surfers.length || arrivals.length; step += 1) {
    let t = simulation.seaTime;
    // As a session opens: the sea at the start's own time, then the surfer put in on the next step.
    if (today) for (const own of ['ride', 'catch'] as const) {
      const { seaTime, placement } = today[own];
      if (Math.abs(t - seaTime) > 0.5 * SURF_ZONE_STEP) continue;
      if (own === 'catch') for (const delay of delays) add(own, `the map's own catch at ${t.toFixed(2)} s`, delay, placement);
      else for (const { dx, dh, dv } of around) add(own, `the map's own ride at ${t.toFixed(2)} s, x ${dx} m, heading ${dh}°, speed ${dv} m/s from it`, 0, { ...placement, x: placement.x + dx, heading: placement.heading + dh / deg, speed: placement.speed + dv });
    }
    simulation.step(SURF_ZONE_STEP);
    for (const { surfer, placement } of arrivals.splice(0)) {
      surfer.session.place(placement, water);
      surfers.push(surfer);
    }
    for (let k = surfers.length - 1; k >= 0; k -= 1) {
      const q = surfers[k];
      const { session } = q;
      const { board } = session;
      const lying = session.phase === 'prone';
      if (q.mode === 'catch' && lying && q.cue && q.cueAt === undefined && q.steps > 0) q.cueAt = q.steps * SURF_ZONE_STEP;
      const popUp = q.mode === 'catch' && !q.popped && q.cueAt !== undefined;
      if (popUp) q.popped = true;
      session.step(SURF_ZONE_STEP, water, { paddle: q.mode === 'catch' && lying && q.steps >= Math.round(q.delay / SURF_ZONE_STEP) && !q.popped, popUp, steer: 0 } as Parameters<RideSession['step']>[2]);
      q.steps += 1;
      const frame = q.gauge.update(water, board.centerOfMass, board.velocity, SURF_ZONE_STEP, 55);
      const ready = session.phase === 'prone' && (session.rider.popUpCue || inTakeOffWindow(frame));
      q.cue = playerCue(ready, ready && config.cueLater === 'on' ? speedThroughWater(board, water, sample) : 0, config.cueLater === 'on');
      const since = q.steps * SURF_ZONE_STEP;
      const wave = () => `${frame.valid ? '' : 'no wave, '}${frame.faceFraction.toFixed(2)} up a ${frame.faceHeight.toFixed(2)} m face, ${frame.aheadOfCrest.toFixed(1)} m ahead of the crest (${frame.crestSpeed.toFixed(1)} m/s, breaking ${frame.crestBreaking.toFixed(2)})`;
      if (q.steps === 1) q.first = `placed ${wave()}`;
      if (q.mode === 'ride' && q.steps === 60) q.later = `after 1 s white ${whiteBehind(simulation, board.position).felt.toFixed(1)} m behind, ${wave()}`;
      if (q.standAt === undefined && session.phase === 'standing') {
        q.standAt = since;
        q.stand = `stood at ${since.toFixed(2)} s at x ${board.position.x.toFixed(1)}, z ${board.position.z.toFixed(1)}, ${speedThroughWater(board, water, sample).toFixed(2)} m/s through the water, white ${whiteBehind(simulation, board.position).felt.toFixed(1)} m behind, ${wave()}`;
      }
      const up = q.standAt === undefined ? 0 : since - q.standAt;
      if (session.phase === 'fallen') surferLine(q, q.standAt === undefined ? `off the board at ${since.toFixed(2)} s (${session.separation ?? '?'})` : `fell after ${up.toFixed(2)} s (${session.separation ?? '?'})`);
      else if (q.standAt !== undefined && up >= hold) surferLine(q, `up for ${hold} s`);
      else if (q.standAt === undefined && since >= 14) surferLine(q, `lying still after ${since.toFixed(0)} s`);
      else continue;
      surfers.splice(k, 1);
    }
    if (step > total) continue;
    t = simulation.seaTime;
    for (const spot of spots) {
      if (spot.placed) continue;
      // The crest at `behind` m seaward: that place's highest water for two seconds, just past.
      const { heights } = spot;
      heights.push(water.surfaceAt(spot.x, spot.z - behind));
      if (heights.length > 120) heights.shift();
      const n = heights.length;
      const crest = n === 120 && heights[n - 2] > heights[n - 1] && heights[n - 2] >= Math.max(...heights) && heights[n - 2] - Math.min(...heights) > 0.25;
      if (!crest) continue;
      spot.placed = true;
      for (const delay of delays) add('catch', `catch x ${spot.x} z ${spot.z} at ${t.toFixed(2)} s`, delay, { x: spot.x, z: spot.z, heading: 0, speed: 1.7, phase: 'prone', followSurface: true });
    }
    if (step % 15 !== 0) continue;
    waves.forEach((wave, k) => {
      const edge = leading(wave);
      const track = edges[k] ??= [];
      track.push({ t, s: alongArm(edge.x) });
      const last = faces[k];
      // How fast mid-height comes in: at the column measured a quarter of a second ago.
      const now = last && faceAt({ water }, last.x, last.midZ + 1, 12);
      const comesIn = last && now ? (now.midZ - last.midZ) / 0.25 : Number.NaN;
      const x = edge.x + 10 * arm.way;
      const face = faceAt({ water }, x, edge.z + 5);
      faces[k] = { x, midZ: face.midZ };
      if (!run || step % 30 !== 0 || alongArm(edge.x) < run[0] || alongArm(edge.x) > run[1] || Number.isNaN(comesIn)) return;
      const pace = track.length < 9 ? Number(option('pace') ?? Number.NaN) : paceOf(track.slice(-9));
      const surface = water.surfaceAt(x, face.midZ);
      water.sampleAt(x, surface - 0.05, face.midZ, sample);
      // Along the arm with the white and in with the face, over the ground; the water carries its own flow of it, the rest is the board's.
      const throughX = arm.way * pace - sample.flowX;
      const throughZ = comesIn - sample.flowZ;
      const placement: RiderPlacement = { x, z: face.midZ, heading: Math.atan2(throughX, throughZ), speed: Math.hypot(throughX, throughZ), phase: 'standing', followSurface: true, posture: 'plumb' };
      const name = `ride wave ${k + 1} at ${t.toFixed(2)} s: white ${alongArm(edge.x).toFixed(1)} m along (x ${edge.x.toFixed(1)}, z ${edge.z.toFixed(1)}) at ${pace.toFixed(1)} m/s; x ${x.toFixed(1)} z ${face.midZ.toFixed(2)} heading ${(placement.heading * deg).toFixed(0)}° ${placement.speed.toFixed(1)} m/s, face ${face.height.toFixed(2)} m in ${(face.troughZ - face.crestZ).toFixed(1)} m, slope ${(Math.atan(-sample.slopeZ) * deg).toFixed(0)}°, coming in at ${comesIn.toFixed(1)} m/s, flow ${sample.flowX.toFixed(2)}, ${sample.flowZ.toFixed(2)}`;
      if (Number.isNaN(pace)) console.log(`${name}; its pace not known yet, nobody put there`);
      else add('ride', name, 0, placement);
    });
  }
  // How long each wave's white runs along the arm.
  waves.forEach((wave, k) => {
    const edge = leading(wave);
    console.log(`wave ${k + 1}: first white at ${wave[0].t.toFixed(2)} s, x ${wave[0].x.toFixed(1)}, z ${wave[0].z.toFixed(1)}; farthest ${alongArm(edge.x).toFixed(1)} m along (x ${edge.x.toFixed(1)}, z ${edge.z.toFixed(1)}) at ${edge.t.toFixed(2)} s; ${wave.length} onsets; pace over its first 5 s ${paceOf((edges[k] ?? []).slice(0, 21)).toFixed(1)} m/s`);
  });
} else if (command === 'ridegrid') {
  // A population around the ride start: x ±1 m (along the arm), heading ±5°, speed ±0.5 m/s; each run from the recorded
  // start with no input, its fall time (cut off at `--seconds`).
  const config = gameConfig();
  const runner = new SurfZoneRunner(config, { rider: true });
  const { simulation } = runner;
  const start = simulation.exportState();
  const base = testWaveStart('ride').placement;
  const seconds = Number(option('seconds') ?? 4);
  const headings = (option('headings') ?? '-5,0,5').split(',').map(Number);
  const dxs = (option('dxs') ?? '-1,0,1').split(',').map(Number);
  const speeds = (option('speeds') ?? '-0.5,0,0.5').split(',').map(Number);
  const baseHeading = option('heading') !== undefined ? Number(option('heading')) : (base.heading * 180) / Math.PI;
  console.log(`ridegrid rider ${rider} (${search}): around ${JSON.stringify(base)} heading ${baseHeading}°`);
  for (const dh of headings) for (const dx of dxs) for (const dv of speeds) {
    simulation.importState(start);
    runner.invalidateTubeApproach();
    const placement: RiderPlacement = { ...base, x: base.x + dx, heading: ((baseHeading + dh) * Math.PI) / 180, speed: base.speed + dv };
    let fell = Number.NaN;
    let placed = '';
    for (let step = 0; step < Math.round(seconds / SURF_ZONE_STEP); step += 1) {
      runner.advance(1, { paddle: false, popUp: false, steer: 0, retry: false, ...(step === 0 ? { place: placement } : {}) });
      if (step === 0) placed = tilt(runner);
      if (runner.status().ride?.phase === 'fallen') { fell = (step + 1) * SURF_ZONE_STEP; break; }
    }
    console.log(`dh ${dh} dx ${dx} dv ${dv}: ${Number.isNaN(fell) ? `≥ ${seconds} s` : `fell at ${fell.toFixed(2)} s (${runner.status().ride?.separation})`} | after step 1: ${placed}`);
  }
} else if (command === 'runs') {
  const config = gameConfig();
  const runner = new SurfZoneRunner(config, { rider: true });
  const { simulation } = runner;
  const session = runner.session!;
  const { board } = session;
  const start = simulation.exportState();
  const startTime = simulation.seaTime;
  // `--place x,z,speed,heading` (heading in degrees from +z toward +x): another placement, to search for the start.
  const place = option('place')?.split(',').map(Number);
  const placement: RiderPlacement = place
    ? { x: place[0], z: place[1], speed: place[2], heading: (place[3] * Math.PI) / 180, phase: mode === 'ride' ? 'standing' : 'prone', followSurface: true }
    : testWaveStart(mode).placement;
  const runs = Number(option('n') ?? 10);
  const seconds = Number(option('seconds') ?? (mode === 'ride' ? 2 : 10));
  const standFor = 3;
  console.log(`runs ${mode}, rider ${rider} (${search}): start ${startTime.toFixed(2)} s; placement ${JSON.stringify(placement)}; config rider ${config.rider ?? 'old'} feltFrame ${config.feltFrame} riderBody ${config.riderBody} stanceReach ${config.stanceReach} deepen ${config.deepen} testFoam ${config.testFoam}`);
  const point = new Vector3();
  const signatures: string[] = [];
  const whiteGap = () => {
    const { felt, drawn } = whiteBehind(simulation, board.position);
    return `white ${felt.toFixed(1)} m behind (breaking), ${drawn.toFixed(1)} m (plume)`;
  };
  // The placement instant itself, before any step: the board's and the body's velocities against the water's.
  {
    simulation.importState(start);
    session.place(placement, runner.water);
    const surface = runner.water.surfaceAt(board.centerOfMass.x, board.centerOfMass.z);
    runner.water.sampleAt(board.centerOfMass.x, surface - 0.05, board.centerOfMass.z, sample);
    const rv = session.rider.velocity;
    const rel = new Vector3(board.velocity.x - sample.flowX, 0, board.velocity.z - sample.flowZ);
    console.log(`tilt at the placement, before a step: ${tilt(runner)}`);
    console.log(`at the placement, before a step: board v (${board.velocity.x.toFixed(3)}, ${board.velocity.y.toFixed(3)}, ${board.velocity.z.toFixed(3)}), body v (${rv.x.toFixed(3)}, ${rv.y.toFixed(3)}, ${rv.z.toFixed(3)}), |board − body| ${board.velocity.distanceTo(rv).toFixed(4)} m/s; water at the board (${sample.flowX.toFixed(3)}, ${sample.flowY.toFixed(3)}, ${sample.flowZ.toFixed(3)}); through the water ${rel.length().toFixed(2)} m/s along heading ${(Math.atan2(rel.x, rel.z) * 180 / Math.PI).toFixed(1)}°, board heading ${(session.heading * 180 / Math.PI).toFixed(1)}°; ${whiteGap()}`);
  }
  for (let run = 0; run < runs; run += 1) {
    // The game's restart (main.ts `restartTestWave`): the recorded sea, then the rider placed on the next step.
    simulation.importState(start);
    runner.invalidateTubeApproach();
    const delay = mode === 'catch' ? Math.round((0.1 * run) / SURF_ZONE_STEP) : 0;
    let cueAt = Number.NaN;
    let standAt = Number.NaN;
    let fellAt = Number.NaN;
    let atStand = '';
    let popped = false;
    let firstBoard = '';
    let first = '';
    const lines: string[] = [];
    let last = { phase: '', t: 0 };
    let atStandTilt = '';
    const whites: string[] = [];
    const total = Math.round(seconds / SURF_ZONE_STEP);
    for (let step = 0; step < total; step += 1) {
      const t = (step + 1) * SURF_ZONE_STEP;
      const status0 = runner.status().ride;
      const lying = status0 ? status0.phase === 'prone' : true;
      const cue = status0?.cue ?? false;
      if (mode === 'catch' && lying && cue && Number.isNaN(cueAt) && step > 0) cueAt = t - SURF_ZONE_STEP;
      const popUp = mode === 'catch' && !popped && !Number.isNaN(cueAt);
      if (popUp) popped = true;
      const request: RideRequest = {
        paddle: mode === 'catch' && lying && step >= delay && !popped, popUp, steer: 0, retry: false,
        ...(step === 0 ? { place: placement } : {}),
      };
      runner.advance(1, request);
      const status = runner.status().ride!;
      if (step === 0 || (step + 1) % 30 === 0) {
        const at = `${t.toFixed(2)} s: ${whiteGap()}`;
        if (step === 0) whites.length = 0;
        whites.push(at);
      }
      if (step === 0) {
        // The placement instant, after the step that placed him: the board's and the body's velocities against the water's.
        const surface = runner.water.surfaceAt(board.centerOfMass.x, board.centerOfMass.z);
        runner.water.sampleAt(board.centerOfMass.x, surface - 0.05, board.centerOfMass.z, sample);
        const rv = session.rider.velocity;
        firstBoard = `board (${board.position.x.toFixed(6)}, ${board.position.y.toFixed(6)}, ${board.position.z.toFixed(6)})`;
        first = `placed: board v (${board.velocity.x.toFixed(2)}, ${board.velocity.y.toFixed(2)}, ${board.velocity.z.toFixed(2)}) m/s, body v (${rv.x.toFixed(2)}, ${rv.y.toFixed(2)}, ${rv.z.toFixed(2)}), |board − body| ${board.velocity.distanceTo(rv).toFixed(3)} m/s, water flow (${sample.flowX.toFixed(2)}, ${sample.flowY.toFixed(2)}, ${sample.flowZ.toFixed(2)}), board ${(board.centerOfMass.y - surface).toFixed(3)} m from the surface; wave: face ${status.wave.faceHeight.toFixed(2)} m, ${status.wave.faceFraction.toFixed(2)} up it, ${status.wave.aheadOfCrest.toFixed(1)} m ahead of the crest, crest ${status.wave.crestSpeed.toFixed(1)} m/s, breaking at the crest ${status.wave.crestBreaking.toFixed(2)}, curl ${status.wave.curlDistance.toFixed(1)} m (side ${status.wave.curlSide}); phase ${status.phase}`;
      }
      const phase = status.phase;
      if (step === 0 && run === 0) console.log(`tilt after the first step: ${tilt(runner)}`);
      if (step === 5 && run === 0) console.log(`tilt after 0.1 s: ${tilt(runner)}`);
      if (phase === 'standing' && Number.isNaN(standAt)) {
        standAt = t;
        if (mode === 'catch') atStandTilt = tilt(runner);
        // The stand's numbers: speed through the water along the heading, the planing latch, the worst foot's height over the water.
        const surface = runner.water.surfaceAt(board.centerOfMass.x, board.centerOfMass.z);
        runner.water.sampleAt(board.centerOfMass.x, surface - 0.05, board.centerOfMass.z, sample);
        const heading = session.heading;
        const through = (board.velocity.x - sample.flowX) * Math.sin(heading) + (board.velocity.z - sample.flowZ) * Math.cos(heading);
        let worst = Infinity;
        for (const index of [5, 6]) {
          session.renderPoint(index, point);
          worst = Math.min(worst, point.y - runner.water.surfaceAt(point.x, point.z));
        }
        atStand = `through water ${through.toFixed(2)} m/s (rider's ${session.rider.leanProbe.speedThrough.toFixed(2)}), planing ${session.rider.leanProbe.planing}, worst foot ${worst >= 0 ? '+' : ''}${worst.toFixed(3)} m over the surface, ground ${status.speed.toFixed(2)} m/s, ${status.wave.faceFraction.toFixed(2)} up a ${status.wave.faceHeight.toFixed(2)} m face, ${status.wave.aheadOfCrest.toFixed(1)} m ahead of the crest`;
      }
      if (phase === 'fallen' && Number.isNaN(fellAt)) fellAt = t;
      if (phase !== last.phase) {
        lines.push(`${t.toFixed(2)} ${phase}`);
        last = { phase, t };
      }
      // A stand is followed for `standFor` s; a fall ends the run.
      if (!Number.isNaN(fellAt) || (!Number.isNaN(standAt) && t - standAt >= standFor)) break;
      if (mode === 'ride' && step % 30 === 29) lines.push(`${t.toFixed(2)} speed ${status.speed.toFixed(1)} up ${status.wave.faceFraction.toFixed(2)} ahead ${status.wave.aheadOfCrest.toFixed(1)} curl ${status.wave.curlDistance.toFixed(1)} balance ${status.balance.toFixed(2)}`);
    }
    const stood = Number.isNaN(standAt) ? '' : !Number.isNaN(fellAt) ? `stood ${(fellAt - standAt).toFixed(2)} s then fell (${runner.status().ride?.separation ?? '?'})` : `stood ≥ ${standFor} s (censored)`;
    signatures.push(firstBoard);
    console.log(`run ${run + 1} (paddle from ${(delay * SURF_ZONE_STEP).toFixed(1)} s): ${first}`);
    if (atStandTilt) console.log(`  tilt at the first standing frame: ${atStandTilt}`);
    if (mode === 'catch') console.log(`  cue ${Number.isNaN(cueAt) ? 'never' : `at ${cueAt.toFixed(2)} s`}; ${Number.isNaN(standAt) ? 'no stand' : `stood at ${standAt.toFixed(2)} s: ${atStand}`}; ${stood || (Number.isNaN(fellAt) ? 'no fall' : `fell at ${fellAt.toFixed(2)} s`)}`);
    else console.log(`  ${Number.isNaN(fellAt) ? `still standing at ${seconds} s` : `fell at ${fellAt.toFixed(2)} s (${runner.status().ride?.separation ?? '?'})`}`);
    console.log(`  ${lines.join(' | ')}`);
    if (run === 0) console.log(`  ${whites.join(' | ')}`);
  }
  console.log(`placement identical across runs: ${signatures.every((s) => s === signatures[0])} (${signatures[0]})`);
}
