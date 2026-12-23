/**
 * The Wave Pool's tube by the numbers (part 4, docs/research/foam-engine/TUBE.md), without a page: the power and the energy
 * along the crest at one moment, a section's whole account beside what its wave lost, and how high the splash, the roller
 * and the white stand beside the wave. `OUT`: the file. Build: rolldown tube.ts -o <out>.mjs --format esm --platform node.
 */
import { writeFileSync } from 'node:fs';
import { FOAM_SECTION_STRIDE, FOAM_STAGE } from '../../../src/wave/foamEngine/foamSections';
import { HEAD_PIECE_STRIDE, layHeadPieces, SectionRows } from '../../../src/wave/foamEngine/headPieces';
import { COLUMN_FOAM, ColumnSections, fullOf } from '../../../src/wave/foamEngine/columnSections';
import { pulseEnergy, TubePower } from '../../../src/wave/foamEngine/tubePower';
import { poolStraightDepth } from '../../../src/wave/pool';
import { PoolWave } from '../../../src/wave/pool/PoolWave';

const DT = 1 / 60;
const round = (v: number, n = 3) => +v.toFixed(n);
const said: Record<string, unknown> = {};
for (const height of [1.8, 1.5]) {
  // Where the game's own take-off puts the wave (`SurfZoneSimulation.breakPoint`).
  const focus = { x: 84.358, z: height === 1.8 ? -200 : -195.5 };
  const wave = new PoolWave(focus, height);
  const power = new TubePower(wave, poolStraightDepth);
  const sections = new ColumnSections(power);
  const { grid } = sections;
  const at = (along: number) => Math.round((focus.x + along - grid.xCenters[0]) / grid.dx);
  const lives = Object.fromEntries([-110, -90, -70, -50, -40, -30, -20, -10, 0, 10, 20].map((x) => [x, { c: at(x), curve: [] as Record<string, number>[], account: {} as Record<string, number> }]));
  let snapshot: unknown;
  // Every lane's whole life, along the crest: what its lip brought, what it gave in all, what its wave lost by breaking, and
  // its tallest white while the lip feeds it, as built and as if a thin lip covered its landing wholly.
  const along = Array.from({ length: grid.nx }, (_, c) => ({ x: round(grid.xCenters[c] - focus.x), lip: 0, gave: 0, loses: 0, tall: 0, whole: 0 }));
  let input = 0, steps = 0, landings = 0, late = 0, most = 0, cost = 0;
  const seen = new Uint8Array(grid.nx);
  const pieces = new Float32Array(420 * HEAD_PIECE_STRIDE);
  const rows = new Float32Array(grid.nx * FOAM_SECTION_STRIDE);
  for (let time = 15; time < 65; time += DT) {
    const t0 = performance.now();
    sections.update(time, DT);
    cost += performance.now() - t0;
    steps += 1;
    for (let c = 0; c < grid.nx; c += 1) {
      input += (power.lip[c] + power.pulse[c]) * DT * grid.dx;
      const landed = sections.stage[c] === FOAM_STAGE.impact;
      if (landed && !seen[c] && time > 16) { landings += 1; if (time - sections.landedAt[c] > DT + 1e-9) late += 1; }
      seen[c] = landed ? 1 : 0;
      const since = time - sections.landedAt[c];
      if (sections.landedAt[c] < 26 || sections.landedAt[c] > 58 || sections.stage[c] === FOAM_STAGE.none) continue;
      const lane = along[c];
      if (since < 1.5 * DT) lane.tall = lane.whole = 0;
      if (since < COLUMN_FOAM.law) {
        lane.tall = Math.max(lane.tall, round(sections.white(c, since)));
        lane.whole = Math.max(lane.whole, round(power.splash(c, since)));
      }
      Object.assign(lane, { lip: round(power.landed[c], 0), gave: round(power.landed[c] + power.given[c], 0), loses: round(power.loses[c], 0) });
    }
    if (steps % 6 === 0) most = Math.max(most, layHeadPieces(new SectionRows(rows, sections.write(rows, time), grid.dx), pieces));
    // One whole section at each of these lanes, landed after the start.
    for (const life of Object.values(lives)) {
      const { c, curve } = life;
      const since = time - sections.landedAt[c];
      if (sections.stage[c] === FOAM_STAGE.none || sections.landedAt[c] < 26 || since > 9 || (curve.length && curve[curve.length - 1].since > since)) continue;
      const energy = (t: number) => { const p = wave.sectionAt(grid.xCenters[c], t); return pulseEnergy(p.height, p.depression); };
      curve.push({ since: round(since), lost: round(energy(sections.landedAt[c]) - energy(time), 0), wave: round(power.height[c]), splash: round(power.splash(c, since)), roller: round(sections.roller(c)), white: round(sections.white(c, since)), cover: round(power.cover[c]),
        lip: round(power.lip[c], 0), pulse: round(power.pulse[c], 0), fast: round(sections.fast[c], 0), slow: round(sections.slow[c], 0), spent: round(sections.spent[c], 0), over: round(sections.over[c], 0), burst: round(sections.burst(c), 0),
        full: round(fullOf(power.height[c]), 0), stage: sections.stage[c], back: round(power.back[c]), foot: round(power.foot[c]), under: round(power.under(c, sections.z[c] + 0.5 * Math.max(1, sections.foot[c]), time)) });
      life.account = { loses: round(power.loses[c], 0), lip: round(power.landed[c], 0), pulse: round(power.given[c], 0), share: round(power.share[c]), breaks: round(power.endsAt[c] - power.landedAt[c]), stored: round(sections.fast[c] + sections.slow[c], 0), spent: round(sections.spent[c], 0), over: round(sections.over[c], 0) };
    }
    // One moment: the lip has just landed 70 m along from the wave's focus.
    if (!snapshot && time > 26 && sections.stage[at(-70)] === FOAM_STAGE.impact) {
      snapshot = Array.from({ length: grid.nx }, (_, n) => ({ x: round(grid.xCenters[n] - focus.x), lip: round(power.lip[n], 0), pulse: round(power.pulse[n], 0), fast: round(sections.fast[n], 0), slow: round(sections.slow[n], 0),
        white: sections.stage[n] === FOAM_STAGE.none ? 0 : round(sections.white(n, time - sections.landedAt[n])), wave: round(power.height[n]), stage: sections.stage[n], since: round(time - sections.landedAt[n]) }));
    }
  }
  said[height] = { snapshot, along, lives, input, taken: sections.taken, stored: sections.stored(), settled: sections.settled, landings, late, pieces: most, columns: grid.nx, msAStep: round(cost / steps) };
  console.log(height, 'balance', round((sections.stored() + sections.settled) / input, 6), 'landings', landings, 'late', late, 'most pieces', most, 'ms a step', round(cost / steps));
  for (const [x, life] of Object.entries(lives)) console.log(' ', x, JSON.stringify(life.account));
}
writeFileSync(process.env.OUT ?? 'tube.json', JSON.stringify(said));
