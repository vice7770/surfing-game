/**
 * What the readout says at each of the Canyon's peaks (canyon-middle W4, 2026-12-12): the middle peak adds a third stretch
 * of shore to the readout that follows the view (the Wave Lab's card, `SurfZoneSimulation.readoutPeaks`). This steps the
 * sea and, once a second after the first SKIP periods, reads each peak's breaker and peel and words the peel as the card
 * does (`waveInfo.ts`'s `peelText`): waiting, closes out (under 27°), mixed (a fit under MIXED_PEAK_FIT), a peak (both arms
 * read), a left (toward +x) or a right (toward −x).
 *
 *   npx --no-install rolldown docs/research/canyon-middle-2026-12-12/readout-probe.ts -o <scratch>/readout-probe.mjs --format esm --platform node
 *   node <scratch>/readout-probe.mjs [--size medium] [--seed 1] [--periods 12] [--middle joined|rips|shifted|whole] [--bar-break vb] [--json <file>]
 */
import { writeFileSync } from 'node:fs';
import { surfZoneConfigFor } from '../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../src/game/SurfConditions';
import { MIXED_PEAK_FIT, skillForPeel } from '../../../src/wave/Breaking';
import { SurfZoneSimulation, type SurfZoneConfig } from '../../../src/wave/SurfZoneSimulation';

const option = (name: string) => { const i = process.argv.indexOf(`--${name}`); return i >= 0 ? process.argv[i + 1] : undefined; };
const size = option('size') ?? 'medium';
const seed = Number(option('seed') ?? 1);
const periods = Number(option('periods') ?? 12);
const middle = option('middle');
const barBreak = option('bar-break');
const SKIP = 3;

const SEARCH = `?canyonWaves=true${middle ? `&canyonMiddle=${middle}` : ''}${barBreak ? `&barBreak=${barBreak}` : ''}`;
(globalThis as unknown as { location: { search: string } }).location = { search: SEARCH };
const settings = physicalSettingsFor('canyon', { swell: size, tide: 'mid', wind: 'calm', time: 'midday' } as never, { stage: 2, compute: 'cpu' } as never);
const config = surfZoneConfigFor(settings as never, seed, false, { stage: 2, compute: 'cpu' }) as SurfZoneConfig;
if (config.canyonBed !== 'b' || config.canyonMiddle !== middle || config.barBreak !== barBreak) throw new Error(`config: canyonBed ${config.canyonBed}, canyonMiddle ${config.canyonMiddle}, barBreak ${config.barBreak}`);
const sim = new SurfZoneSimulation(config);

type Reading = 'waiting' | 'closes out' | 'mixed' | 'a peak' | 'a left' | 'a right';
const READINGS: Reading[] = ['a peak', 'a left', 'a right', 'closes out', 'mixed', 'waiting'];
interface Tally { from: number; to: number; breaker: Map<string, number>; counts: Map<Reading, number>; angles: Map<Reading, number[]>; arms: { left: number[]; right: number[] }; samples: number }
const tallies: Tally[] = [];

function read(): void {
  const peaks = sim.readoutPeaks() ?? [];
  for (const [k, peak] of peaks.entries()) {
    const tally = tallies[k] ?? (tallies[k] = { from: peak.from, to: peak.to, breaker: new Map(), counts: new Map(), angles: new Map(), arms: { left: [], right: [] }, samples: 0 });
    tally.samples += 1;
    tally.breaker.set(peak.breaker.type, (tally.breaker.get(peak.breaker.type) ?? 0) + 1);
    const peel = peak.peel;
    let reading: Reading;
    if (!peel) reading = 'waiting';
    else if (skillForPeel(peel.angleDegrees) === 'closeout') reading = 'closes out';
    else if (peel.fit < MIXED_PEAK_FIT) reading = 'mixed';
    else if (peel.peak) reading = 'a peak';
    else reading = peel.direction > 0 ? 'a left' : 'a right';
    tally.counts.set(reading, (tally.counts.get(reading) ?? 0) + 1);
    if (peel) (tally.angles.get(reading) ?? tally.angles.set(reading, []).get(reading)!).push(peel.angleDegrees);
    if (peel?.peak) { tally.arms.left.push(peel.peak.left); tally.arms.right.push(peel.peak.right); }
  }
}

const step = 1 / 30;
const steps = Math.round((periods * config.peakPeriod) / step);
const from = Math.round((SKIP * config.peakPeriod) / step);
const t0 = Date.now();
for (let n = 1; n <= steps; n += 1) {
  sim.step(step);
  if (n > from && n % 30 === 0) read();
}

const median = (values: number[]) => { if (!values.length) return NaN; const s = [...values].sort((a, b) => a - b); return s[Math.floor(s.length / 2)]; };
const f = (value: number, digits = 0) => (Number.isFinite(value) ? value.toFixed(digits) : '-');
console.log(`readout probe: canyon b${middle ? ` + middle ${middle}` : ''}${barBreak ? ` + barBreak ${barBreak}` : ''} ${size} (Hs ${config.significantHeight} m, Tp ${config.peakPeriod} s) seed ${seed}, ${periods} periods, read once a second after the first ${SKIP} (${((Date.now() - t0) / 1000).toFixed(0)} s wall); search ${SEARCH}`);
for (const tally of tallies) {
  const breaker = [...tally.breaker.entries()].sort((a, b) => b[1] - a[1]).map(([type, n]) => `${type} ${Math.round((100 * n) / tally.samples)} %`).join(', ');
  console.log(`peak x ${f(tally.from)} to ${f(tally.to)} (${tally.samples} readings): breaker ${breaker}`);
  for (const reading of READINGS) {
    const n = tally.counts.get(reading) ?? 0;
    if (!n) continue;
    const angles = tally.angles.get(reading) ?? [];
    const arms = reading === 'a peak' ? `; arms left ${f(median(tally.arms.left))}°, right ${f(median(tally.arms.right))}° (medians)` : '';
    console.log(`  ${reading.padEnd(10)} ${String(Math.round((100 * n) / tally.samples)).padStart(3)} % (${n})${angles.length ? `; angle median ${f(median(angles))}°` : ''}${arms}`);
  }
}
const json = option('json');
if (json) {
  writeFileSync(json, JSON.stringify({
    search: SEARCH, size, seed, periods, skip: SKIP,
    peaks: tallies.map((tally) => ({
      from: tally.from, to: tally.to, samples: tally.samples, breaker: Object.fromEntries(tally.breaker), counts: Object.fromEntries(tally.counts),
      angles: Object.fromEntries([...tally.angles].map(([reading, values]) => [reading, median(values)])), arms: { left: median(tally.arms.left), right: median(tally.arms.right) },
    })),
  }));
}
