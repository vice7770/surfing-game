import { SeaState, bandwidthWindow, drawDirections, jonswapShape, SPECTRUM_RANGE, type SpectrumParams, type WaveComponent } from './SeaState';
import { exactWaveNumber, type WaveNumberFunction } from './dispersion';
import { seededRandom } from './random';
import type { ShallowWaterSolver } from './ShallowWaterSolver';
import { planSetRun, transformedSea, type SetRunPlan } from './warmStart';

/**
 * The Canyon's waves in sets (`?seaSets=on`, docs/research/wave-sets-2026-12-31/README.md). Lengths of time are counted in the sea's own
 * waves, so that Small, Medium and Big come in the same order at their own pace.
 */
export const SEA_SETS = {
  /** Good waves in a set, and small ones' time between two sets, from and to. */
  waves: [4, 7], rest: [3, 5],
  /** The time from one good wave to the next, in peak periods: 13.0 s on Big's 14, 10.2 on Medium's 11, 8.4 on Small's 9, as counted at the tank's edge. */
  pace: 0.92,
  /** How much a set may be stronger or weaker than the middle one: which one holds the highest waves, not how high they are. */
  vary: 0.2,
  /** After so many peak periods the same waves come again: 25.7 minutes on Big, 20.2 on Medium, 16.5 on Small. */
  cycle: 110,
  /** The parts of the sea that is told in `cycle`; with fewer parts it comes round sooner by as much, or they couldn't hold the sets. */
  parts: 64,
  /** Rounds of the fitting, and how many of them hold the drawn hump before the waves inside a set may stand in any order. */
  rounds: 200, hump: 100,
  /** A wave is good from this share of the sea's height (Hs) where it is met. */
  good: 0.55,
} as const;

/** One part of the sea before its starting point is known: which whole part of the cycle its period is, and how high it is. */
interface Part { n: number; amplitude: number }

/** Where a cycle's set stands, s from the cycle's start. */
export interface PlannedSet { at: number; long: number; rest: number; strength: number }

/** After how many seconds a sea of `count` parts comes again. */
export function setsCycle(peakPeriod: number, count: number): number {
  return SEA_SETS.cycle * peakPeriod * Math.min(1, count / SEA_SETS.parts);
}

/**
 * The spectrum on the whole parts of the cycle. A harmonic that holds more than one part's share of the energy is a part by itself; the
 * others go in groups of neighbours with one share each, and one of a group stands for it (drawn by its energy, as `fromSpectrum` draws
 * a frequency inside its bin). So no two parts have the same period, and every stretch of the spectrum keeps its energy.
 */
function partsOf(params: SpectrumParams, count: number, cycle: number, random: () => number): Part[] {
  const peak = (2 * Math.PI) / params.peakPeriod, step = (2 * Math.PI) / cycle;
  const lowest = Math.max(1, Math.ceil((SPECTRUM_RANGE.low * peak) / step)), highest = Math.max(lowest, Math.floor((SPECTRUM_RANGE.high * peak) / step));
  // Each harmonic's energy, over the stretch nearest to it (eight steps of the trapezoid rule: the peak is about ten harmonics wide).
  const energy: number[] = [];
  for (let n = lowest; n <= highest; n += 1) {
    let sum = 0;
    for (let j = 0; j <= 8; j += 1) {
      const omega = (n - 0.5 + j / 8) * step;
      sum += (j === 0 || j === 8 ? 0.5 : 1) * jonswapShape(omega, peak) * bandwidthWindow(omega, peak, params.bandwidth);
    }
    energy.push(sum / 8);
  }
  const total = energy.reduce((sum, e) => sum + e, 0);
  const groupsAt = (share: number) => {
    const groups: { from: number; to: number; energy: number }[] = [];
    energy.forEach((e, i) => {
      const last = groups.at(-1);
      if (last && last.energy + e <= share) { last.to = i; last.energy += e; } else groups.push({ from: i, to: i, energy: e });
    });
    return groups;
  };
  // The least share that leaves no more than `count` groups.
  let low = 0, high = total;
  for (let i = 0; i < 40; i += 1) {
    const share = (low + high) / 2;
    if (groupsAt(share).length > count) low = share;
    else high = share;
  }
  return groupsAt(high).filter((group) => group.energy > 0).map((group) => {
    let left = random() * group.energy, i = group.from;
    while (i < group.to && left > energy[i]) { left -= energy[i]; i += 1; }
    return { n: lowest + i, amplitude: (params.significantHeight / 4) * Math.sqrt((2 * group.energy) / total) };
  });
}

/** The sets of one cycle, one behind the other with their rests, stretched a little to fill it. */
export function planSets(peakPeriod: number, cycle: number, random: () => number): PlannedSet[] {
  const { waves: [few, many], rest: [short, long], pace, vary } = SEA_SETS, wave = pace * peakPeriod;
  const count = Math.max(1, Math.round(cycle / (((few + many) / 2 + (short + long) / 2) * wave)));
  const sets: PlannedSet[] = [];
  for (let i = 0; i < count; i += 1) {
    sets.push({ at: 0, long: (few + Math.floor(random() * (many - few + 1))) * wave, rest: (short + (long - short) * random()) * wave, strength: 1 + vary * (2 * random() - 1) });
  }
  const stretch = cycle / sets.reduce((sum, set) => sum + set.long + set.rest, 0);
  let at = random() * cycle;
  for (const set of sets) {
    set.at = at % cycle;
    set.long *= stretch;
    set.rest *= stretch;
    at += set.long + set.rest;
  }
  return sets;
}

/**
 * How much of a set a moment is: 0 to about 1 inside one, highest in its middle, and 0 to -1 between two, lowest in the middle. Only the order of
 * these numbers is used.
 */
function setness(sets: readonly PlannedSet[], cycle: number, t: number): number {
  for (const set of sets) {
    const since = (((t - set.at) % cycle) + cycle) % cycle;
    if (since < set.long) return set.strength * Math.sin((Math.PI * since) / set.long);
    if (since < set.long + set.rest) return -Math.sin((Math.PI * (since - set.long)) / set.rest);
  }
  return 0;
}

/**
 * The parts' starting points, rad, for a sea whose waves come in these sets. The sea's own heights are not touched: a random sea's envelope has
 * a known distribution (Rayleigh's), and each moment of the cycle is given one of exactly those heights, the high ones inside the sets, the
 * low ones between them. The parts are then fitted to that envelope back and forth (Gerchberg and Saxton 1972): the envelope they make
 * takes the wanted height and keeps its phase, and is taken apart again, of which each part keeps the phase and its own height.
 */
function startingPoints(parts: readonly Part[], sets: readonly PlannedSet[], cycle: number, sigma: number, random: () => number): Float64Array {
  const count = parts.length, lowest = parts[0].n;
  // As many moments as there are harmonics between the first part and the last, and a few: the least that holds the envelope whole.
  const moments = parts[count - 1].n - lowest + 8;
  const cosine = new Float64Array(moments * count), sine = new Float64Array(moments * count);
  for (let i = 0; i < moments; i += 1) {
    for (let c = 0; c < count; c += 1) {
      const turn = (-2 * Math.PI * (((parts[c].n - lowest) * i) % moments)) / moments;
      cosine[i * count + c] = Math.cos(turn);
      sine[i * count + c] = Math.sin(turn);
    }
  }
  const heights = Float64Array.from({ length: moments }, (_, k) => sigma * Math.sqrt(-2 * Math.log(1 - (k + 0.5) / moments)));
  const order = Float64Array.from({ length: moments }, (_, i) => setness(sets, cycle, (i * cycle) / moments));
  const between: number[] = [], inside: number[] = [];
  order.forEach((s, i) => (s > 0 ? inside : between).push(i));
  const wanted = new Float64Array(moments), made = new Float64Array(moments);
  const give = (by: Float64Array) => {
    between.sort((a, b) => by[a] - by[b] || a - b).forEach((i, k) => { wanted[i] = heights[k]; });
    inside.sort((a, b) => by[a] - by[b] || a - b).forEach((i, k) => { wanted[i] = heights[between.length + k]; });
  };
  give(order);
  const real = new Float64Array(count), imaginary = new Float64Array(count);
  parts.forEach((part, c) => {
    const phase = 2 * Math.PI * random();
    real[c] = part.amplitude * Math.cos(phase);
    imaginary[c] = part.amplitude * Math.sin(phase);
  });
  const re = new Float64Array(moments), im = new Float64Array(moments), sumRe = new Float64Array(count), sumIm = new Float64Array(count);
  for (let round = 0; round < SEA_SETS.rounds; round += 1) {
    for (let i = 0; i < moments; i += 1) {
      const row = i * count;
      let x = 0, y = 0;
      for (let c = 0; c < count; c += 1) {
        x += real[c] * cosine[row + c] - imaginary[c] * sine[row + c];
        y += real[c] * sine[row + c] + imaginary[c] * cosine[row + c];
      }
      re[i] = x;
      im[i] = y;
      made[i] = Math.max(1e-9, Math.hypot(x, y));
    }
    // First the drawn hump, low, high, low; then any order inside a set, and inside a rest, that the parts come to by themselves.
    if (round >= SEA_SETS.hump) give(made);
    sumRe.fill(0);
    sumIm.fill(0);
    for (let i = 0; i < moments; i += 1) {
      const row = i * count, scale = wanted[i] / made[i], x = re[i] * scale, y = im[i] * scale;
      for (let c = 0; c < count; c += 1) {
        sumRe[c] += x * cosine[row + c] + y * sine[row + c];
        sumIm[c] += y * cosine[row + c] - x * sine[row + c];
      }
    }
    for (let c = 0; c < count; c += 1) {
      const scale = parts[c].amplitude / Math.max(1e-9, Math.hypot(sumRe[c], sumIm[c]));
      real[c] = sumRe[c] * scale;
      imaginary[c] = sumIm[c] * scale;
    }
  }
  return Float64Array.from({ length: count }, (_, c) => Math.atan2(imaginary[c], real[c]));
}

/**
 * The sea of `SeaState.fromSpectrum`, its waves in sets where they enter (`at`): the same spectrum, heights, periods and directions; only the
 * parts' periods, moved to whole parts of one long cycle (by less than half a hundredth of themselves near the peak), and their starting points
 * are chosen instead of drawn. The same seed always gives the same sea, and it comes again after `setsCycle`.
 */
export function seaInSets(params: SpectrumParams, seed: number, at: { x: number; z: number }, waveNumberAt: WaveNumberFunction = exactWaveNumber): SeaState {
  const count = Math.max(1, Math.floor(params.componentCount)), cycle = setsCycle(params.peakPeriod, count);
  const random = seededRandom(seed, 0x5e75ea);
  const parts = partsOf(params, count, cycle, random);
  const phases = startingPoints(parts, planSets(params.peakPeriod, cycle, random), cycle, params.significantHeight / 4, random);
  const directionOf = drawDirections(params);
  const components = parts.map((part, c): WaveComponent => {
    const omega = (2 * Math.PI * part.n) / cycle, direction = directionOf(random), k = waveNumberAt(omega, params.depth);
    return { amplitude: part.amplitude, omega, direction, phase: phases[c] - k * (Math.sin(direction) * at.x + Math.cos(direction) * at.z) };
  });
  return new SeaState(components, params.depth, waveNumberAt);
}

/** Where a ride of `planFirstSet` begins. */
const FIRST_SET = {
  /**
   * The first good wave's crest is at the surfer so long after the start, s. The solver's waves are there 1 to 2 s before the linear sea's
   * (six seas on the page, 200 waves: 0.8 to 2.2 s in the middle of a sea, higher waves more), which `ahead` takes off.
   */
  after: 15, ahead: 1.6,
  /**
   * How surely the set begins with its first wave. At the surfer the solver's first wave has 0.85 of its height on the linear sea in the middle (41 starts
   * on the page: 0.7 in the lowest tenth, 0.5 at the least, whatever its neighbours), so that it is good and the ones before it are not is as sure as
   * `middle` times it is over the line, and they under it; from `sure` times on, one set is as clear as another.
   */
  middle: 0.85, sure: 1.3,
  /** A set is whole from so many good waves on; the start takes the first of the clear ones that reaches this share of the highest wave in any of them. */
  whole: 4, strong: 0.85,
  /** With the waves told as they will come (`swellForm=whole`): the start stays where it is while the first clearly good one of them (so many times the
   * line: they come within a tenth of what is told) is no further than `near` s from `after`. */
  clearly: 1.1, near: 5,
} as const;

/** The waves of the linear sea at one place between two times, s: when their crests are there, and how high they are, m. */
export function linearWaves(omega: Float64Array, amplitude: Float64Array, phase: Float64Array, from: number, to: number): { crest: number; height: number }[] {
  const dt = 0.25, count = omega.length, out: { crest: number; height: number }[] = [];
  const re = new Float64Array(count), im = new Float64Array(count), turnRe = new Float64Array(count), turnIm = new Float64Array(count);
  for (let c = 0; c < count; c += 1) {
    re[c] = amplitude[c] * Math.cos(phase[c] - omega[c] * from);
    im[c] = amplitude[c] * Math.sin(phase[c] - omega[c] * from);
    turnRe[c] = Math.cos(omega[c] * dt);
    turnIm[c] = -Math.sin(omega[c] * dt);
  }
  let before = 0, begun = false, crest = 0, high = 0, low = 0;
  for (let i = 0, t = from; t <= to; i += 1, t = from + i * dt) {
    let now = 0;
    for (let c = 0; c < count; c += 1) {
      now += re[c];
      const x = re[c] * turnRe[c] - im[c] * turnIm[c];
      im[c] = re[c] * turnIm[c] + im[c] * turnRe[c];
      re[c] = x;
    }
    if (i > 0 && before < 0 && now >= 0) {
      if (begun) out.push({ crest, height: high - low });
      begun = true; high = 0; low = 0;
    }
    if (now > high) { high = now; crest = t; }
    low = Math.min(low, now);
    before = now;
  }
  return out;
}

/**
 * The start of a ride on a sea in sets: the surfer has 15 s, and then the first good wave of a whole set is with them, after a rest. `planSetRun` starts so
 * that a high wave enters the tank after `lead` seconds, wherever in its set. The sea is told where the surfer waits (`place`), shoaled along
 * their column as the warm start has it; a set that begins clearly goes before one that doesn't, and among those the first that is nearly as strong as the strongest.
 * `arriving`: the waves as they will be with the surfer between two sea times, where they are told one by one. A start whose first good wave is none of them is chosen again among them.
 */
export function planFirstSet(
  solver: ShallowWaterSolver, sea: SeaState, place: { x: number; z: number }, referenceZ: number, peakPeriod: number, spinUp: number,
  arriving?: (from: number, to: number) => { crest: number; height: number }[],
): SetRunPlan {
  const count = sea.components.length, column = Math.min(solver.nx - 1, Math.max(0, Math.round((place.x - solver.xCenters[0]) / solver.dx)));
  const omega = Float64Array.from(sea.components, (c) => c.omega), amplitude = new Float64Array(count), phase = new Float64Array(count);
  transformedSea(solver, sea, referenceZ, column, 0.78, (iz, row) => {
    if (solver.zCenters[iz] > place.z) return;
    amplitude.set(row.amplitude);
    phase.set(row.phase);
  });
  let energy = 0;
  for (const a of amplitude) energy += 8 * a * a;
  const height = Math.sqrt(energy), cycle = setsCycle(peakPeriod, SEA_SETS.parts), first = spinUp + FIRST_SET.after, good = SEA_SETS.good * height;
  /** The start among these waves: the one a set begins with is at the surfer `seen` s after it, and as high as `middle` of what is told. */
  const choose = (waves: readonly { crest: number; height: number }[], middle: number, seen: number): number | undefined => {
    const sets: { crest: number; sure: number; highest: number }[] = [];
    for (let i = 1; i < waves.length; i += 1) {
      if (waves[i].height < good || waves[i - 1].height >= good || waves[i].crest < first) continue;
      let end = i, highest = 0, before = 0;
      while (end < waves.length && waves[end].height >= good) { highest = Math.max(highest, waves[end].height); end += 1; }
      for (let j = i - 1; j >= 0 && waves[j].crest > waves[i].crest - seen; j -= 1) before = Math.max(before, waves[j].height);
      const sure = Math.min((middle * waves[i].height) / good, good / (middle * before), FIRST_SET.sure);
      if (end - i >= FIRST_SET.whole) sets.push({ crest: waves[i].crest, sure, highest });
    }
    if (!sets.length) return undefined;
    const surest = Math.max(...sets.map((set) => set.sure)), clear = sets.filter((set) => set.sure === surest), strongest = Math.max(...clear.map((set) => set.highest));
    return clear.find((set) => set.highest >= FIRST_SET.strong * strongest)!.crest - seen;
  };
  const { after, ahead, clearly, near } = FIRST_SET;
  let handOverSeaTime = choose(linearWaves(omega, amplitude, phase, first - (after + ahead) - peakPeriod, first + cycle), FIRST_SET.middle, after + ahead);
  if (handOverSeaTime !== undefined && arriving) {
    const from = handOverSeaTime, met = arriving(from, from + 3 * after).find((wave) => wave.height >= clearly * good);
    if (!met || Math.abs(met.crest - from - after) > near) handOverSeaTime = choose(arriving(first - after - peakPeriod, first + cycle), 1, after) ?? from;
  }
  if (handOverSeaTime !== undefined) return { warmStartSeaTime: handOverSeaTime - spinUp, handOverSeaTime, setPeakSeaTime: sea.nextSetPeak(0, referenceZ, handOverSeaTime, 6 * peakPeriod) };
  // A sea without a whole set (a few parts, or one): as every other sea starts.
  return planSetRun(sea, 0, referenceZ, 0, 25, spinUp);
}
