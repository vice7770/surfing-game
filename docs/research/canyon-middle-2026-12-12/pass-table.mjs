// canyon-middle (round W4, 2026-12-12): the ruling's pass lines (advisor-ruling.md §4) read off `frame-probe.ts`'s JSON.
//
//   node docs/research/canyon-middle-2026-12-12/pass-table.mjs --b <B.json>[,<B.json>…] --arm <name>=<arm.json>[,…] [--arm …] [--big]
//
// Each side may pool several runs (seeds): the waves, onsets and crests are added, and B's runs are the same seeds.
// The lines are the ruling's, never moved: a row is `pass` or `FAIL` with its number and B's beside it. The solver's
// view (breaking strength over 0.3, canyon-b's) is the one judged; the lines the frame probe can't read (the catch, the
// chevrons, the flow, the step's cost, the fps) are in the README from their own probes.
import { readFileSync } from 'node:fs';

const args = process.argv.slice(2);
const values = (name) => args.flatMap((a, i) => (a === `--${name}` ? [args[i + 1]] : []));
const load = (list) => list.split(',').map((file) => JSON.parse(readFileSync(file, 'utf8')));
const B = load(values('b')[0]);
const arms = values('arm').map((spec) => { const at = spec.indexOf('='); return [spec.slice(0, at), load(spec.slice(at + 1))]; });
const BIG = args.includes('--big');

const quantile = (list, q) => { const v = list.filter(Number.isFinite).sort((a, b) => a - b); return v.length ? v[Math.min(v.length - 1, Math.floor(q * v.length))] : NaN; };
const f = (v, d = 2) => (Number.isFinite(v) ? v.toFixed(d) : '—');
const sum = (list) => list.reduce((a, b) => a + b, 0);
const pct = (n, of) => (of > 0 ? (100 * n) / of : NaN);
const share = (n, of) => `${n} of ${of} (${f(pct(n, of), 0)} %)`;

/** One side's pooled numbers. */
function read(runs) {
  const region = (name) => {
    const all = runs.map((run) => run[`solver ${name}`]).filter(Boolean);
    const s = all.map((r) => r.summary);
    const end = (side) => {
      const ends = s.map((v) => v.ends.find((e) => e.side === side)).filter(Boolean);
      const fromTip = ends.flatMap((e) => e.fromTip);
      const peel = ends.flatMap((e) => e.peel).filter((v) => v !== null);
      return { fromTip, peel, reach: (m) => fromTip.filter((v) => v >= m).length };
    };
    return {
      waves: sum(s.map((v) => v.waves)), crests: sum(all.map((r) => r.crests ?? NaN)),
      nearTip: sum(s.map((v) => v.startsNearTip)), frames: sum(s.map((v) => v.framesBreaking)), patchFrames: sum(s.map((v) => v.framesWithPatches)),
      patchyPerWave: s.flatMap((v) => v.patchyPerWave), sections: s.flatMap((v) => v.sections), plus: end(1), minus: end(-1),
    };
  };
  const tip = (name) => runs.flatMap((run) => run.tips[name]?.waves ?? []);
  // Bins pooled by onset count (a pooled median is not kept: the count-weighted mean of the runs' medians is given).
  const bins = (name) => {
    const byU = new Map();
    for (const run of runs) for (const row of run.bins[name] ?? []) (byU.get(row.u) ?? byU.set(row.u, []).get(row.u)).push(row);
    return [...byU.entries()].sort((a, b) => a[0] - b[0]).map(([u, rows]) => {
      const n = sum(rows.map((r) => r.n));
      const mean = (key) => sum(rows.map((r) => r[key] * r.n)) / n;
      return { u, n, xi: mean('xi'), xis: rows.map((r) => r.xi), height: mean('height'), face: mean('face'), depth: mean('depth'), rock: mean('rock'), plunging: mean('plunging') };
    });
  };
  return {
    up: region('up'), down: region('down'), mid: region('mid'), bowl: region('bowl'),
    upTip: tip('up'), downTip: tip('down'), midTip: tip('mid'), upBins: bins('up'), downBins: bins('down'), midBins: bins('mid'),
    floor: { cells: sum(runs.map((r) => r.floor.cellFrames)), channel: sum(runs.map((r) => r.floor.channelCellFrames)), run: Math.max(...runs.map((r) => r.floor.longestRun)) },
    health: {
      fastest: Math.max(...runs.map((r) => r.health.fastest)), capsInWater: sum(runs.map((r) => r.health.capsInWater)), caps: sum(runs.map((r) => r.health.caps)),
      doubled: sum(runs.map((r) => r.health.doubled)), steps: sum(runs.map((r) => r.health.steps)), finite: runs.every((r) => r.health.finite),
    },
    intoBowl: [55, 72.5, 80].map((u) => sum(runs.map((run) => run['solver up'].summary.ends.find((e) => e.side === 1).fromTip.filter((v) => v >= u).length))),
  };
}

const b = read(B);
const rows = [];
const row = (line, ok, number, base) => rows.push([line, ok === null ? '—' : ok ? 'pass' : 'FAIL', number, base]);
const bowlBins = (side) => side.upBins.filter((r) => r.u >= 65 && r.u < 85);
// The bowl's plunging stretch as canyon-b counts it: bins on the bowl (u 60 to 95: its ramp's end, its crest and its
// back-off) whose median ξb is 0.5 or more in every run pooled, their onsets on the bowl (1.0 m deep or more at the
// median: shallower onsets there are the beach's face inshore of it). canyon-b's README counts u 65–85 at Medium
// (20 m, the crest's four bins) and u 60–95 at Big; both are printed.
const plungingBins = (side, from = 60, to = 95) => side.upBins.filter((r) => r.u >= from && r.u < to && r.xis.every((v) => v >= 0.5) && r.depth >= 1);
const takeOff = (tipWaves) => quantile(tipWaves.map((w) => w.depth), 0.9);
const tipHeight = (tipWaves) => quantile(tipWaves.map((w) => w.height), 0.5);
const stretchHeight = (binsOf, from, to) => { const list = binsOf.filter((r) => r.u >= from && r.u < to); return sum(list.map((r) => r.height * r.n)) / sum(list.map((r) => r.n)); };

for (const [name, runs] of arms) {
  rows.length = 0;
  const a = read(runs);
  console.log(`\n### ${name} against B (${runs.map((r) => `${r.size} seed ${r.seed}, ${r.periods} periods`).join('; ')}; ${runs[0].search}${runs[0].sweep ? `, swept to ${runs[0].sweep}` : ''})\n`);
  // Neighbours.
  const dUp = takeOff(a.upTip) - takeOff(b.upTip);
  row('Upcoast take-off start depth within 0.05 m', Math.abs(dUp) <= 0.05, `${f(takeOff(a.upTip))} m (${dUp >= 0 ? '+' : ''}${f(dUp)}); ${a.upTip.length} waves`, `${f(takeOff(b.upTip))} m; ${b.upTip.length} waves`);
  row('Line counts into the bowl (u 55 / 72.5 / 80 m) within 3 waves', a.intoBowl.every((v, k) => Math.abs(v - b.intoBowl[k]) <= 3), `${a.intoBowl.join(' / ')} of ${a.up.waves}`, `${b.intoBowl.join(' / ')} of ${b.up.waves}`);
  const [ax, bx] = [bowlBins(a), bowlBins(b)];
  row('Bowl ξb ≥ 0.50 over u 65–85', ax.length === 4 && ax.every((r) => r.xi >= 0.5), `${f(Math.min(...ax.map((r) => r.xi)))}–${f(Math.max(...ax.map((r) => r.xi)))} (${ax.map((r) => f(r.xi)).join(', ')})`, `${f(Math.min(...bx.map((r) => r.xi)))}–${f(Math.max(...bx.map((r) => r.xi)))}`);
  const need = BIG ? 25 : 20;
  const stretch = (side) => `${plungingBins(side).length * 5} m over u 60–95 (${plungingBins(side).map((r) => `${r.u}–${r.u + 5}`).join(', ') || 'none'}); ${plungingBins(side, 65, 85).length * 5} m of the crest's 20 (u 65–85)`;
  row(`Bowl plunging ≥ ${need} m`, plungingBins(a).length * 5 >= need, stretch(a), stretch(b));
  const [ah, bh] = [stretchHeight(a.upBins, 65, 85), stretchHeight(b.upBins, 65, 85)];
  row('Bowl onset heights no more than 5 % lower', ah >= 0.95 * bh, `${f(ah)} m (${f(100 * (ah / bh - 1), 0)} %); ${sum(ax.map((r) => r.n))} onsets`, `${f(bh)} m; ${sum(bx.map((r) => r.n))} onsets`);
  const dDown = takeOff(a.downTip) - takeOff(b.downTip);
  row('Downcoast take-off start depth within 0.05 m', Math.abs(dDown) <= 0.05, `${f(takeOff(a.downTip))} m (${dDown >= 0 ? '+' : ''}${f(dDown)}); ${a.downTip.length} waves`, `${f(takeOff(b.downTip))} m; ${b.downTip.length} waves`);
  const [adh, bdh] = [tipHeight(a.downTip), tipHeight(b.downTip)];
  row('Downcoast tip onset heights no more than 5 % lower', adh >= 0.95 * bdh, `${f(adh)} m (${f(100 * (adh / bdh - 1), 0)} %)`, `${f(bdh)} m`);
  const [aph, bph] = [stretchHeight(a.downBins, 0, 45), stretchHeight(b.downBins, 0, 45)];
  row('Downcoast +x arm onset heights no more than 5 % lower', aph >= 0.95 * bph, `${f(aph)} m (${f(100 * (aph / bph - 1), 0)} %)`, `${f(bph)} m`);
  row('Downcoast +x line counts (25 / 40 m) within 3 waves', [25, 40].every((m) => Math.abs(a.down.plus.reach(m) - b.down.plus.reach(m)) <= 3), `${a.down.plus.reach(25)} / ${a.down.plus.reach(40)} of ${a.down.waves}`, `${b.down.plus.reach(25)} / ${b.down.plus.reach(40)} of ${b.down.waves}`);
  row('Downcoast −x line to 40 m on ≥ 45 % of waves', pct(a.down.minus.reach(40), a.down.waves) >= 45, share(a.down.minus.reach(40), a.down.waves), share(b.down.minus.reach(40), b.down.waves));
  // The middle.
  const m = a.mid;
  row('Middle breaks on ≥ 80 % of crests', pct(m.waves, m.crests) >= 80, share(m.waves, m.crests), `the channel: ${share(b.mid.waves, b.mid.crests)}`);
  row('≥ 55 % start within ±15 m of the tip', pct(m.nearTip, m.waves) >= 55, share(m.nearTip, m.waves), '');
  row('Patch frames ≤ 25 %', pct(m.patchFrames, m.frames) <= 25, `${f(pct(m.patchFrames, m.frames), 0)} % of ${m.frames} frames (per wave, median ${f(100 * quantile(m.patchyPerWave, 0.5), 0)} %)`, `B's bars: up ${f(pct(b.up.patchFrames, b.up.frames), 0)} %, down ${f(pct(b.down.patchFrames, b.down.frames), 0)} %`);
  row('+x line reaches 25 m on ≥ 55 % of waves', pct(m.plus.reach(25), m.waves) >= 55, share(m.plus.reach(25), m.waves), '');
  const wide = m.sections.filter((v) => v >= 40).length;
  row('≤ 50 % of waves 40 m wide after 2 s', pct(wide, m.sections.length) <= 50, share(wide, m.sections.length), `B's bars: up ${share(b.up.sections.filter((v) => v >= 40).length, b.up.sections.length)}, down ${share(b.down.sections.filter((v) => v >= 40).length, b.down.sections.length)}`);
  for (const [label, end] of [['+x', m.plus], ['−x', m.minus]]) {
    const median = quantile(end.peel, 0.5);
    const under = end.peel.filter((v) => v < 30).length;
    row(`Curl peel 40–60°, none under 30° (${label})`, median >= 40 && median <= 60 && under === 0, `median ${f(median, 0)}°, lowest ${f(Math.min(...end.peel), 0)}°, ${under} of ${end.peel.length} under 30°`, '');
  }
  const face = quantile(a.midTip.map((w) => w.face), 0.5);
  const armFaces = a.midBins.filter((r) => r.u >= 0 && r.u < 30);
  row('Onset faces ≥ 17° (the tip\'s take-off)', face >= 17, `${f(face, 1)}° (median of ${a.midTip.length} waves); along the +x arm u 0–30: ${armFaces.map((r) => f(r.face, 0)).join(', ')}°`, `B's tips: up ${f(quantile(b.upTip.map((w) => w.face), 0.5), 1)}°, down ${f(quantile(b.downTip.map((w) => w.face), 0.5), 1)}°`);
  // The channel and health.
  row('No breaking in the channel seaward of z −60', a.floor.channel === 0, `${a.floor.channel} cell-frames in the channel; ${a.floor.cells} on any floor`, `${b.floor.cells} on any floor`);
  row('Fastest water within 1 m/s of B\'s', a.health.fastest - b.health.fastest <= 1, `${f(a.health.fastest)} m/s (${a.health.fastest >= b.health.fastest ? '+' : ''}${f(a.health.fastest - b.health.fastest)})`, `${f(b.health.fastest)} m/s`);
  row('No Froude caps in water', a.health.capsInWater === 0 && a.health.finite, `${a.health.capsInWater} (finite ${a.health.finite})`, `${b.health.capsInWater}`);
  row(`No second substep${BIG ? '' : ' at Medium'}`, a.health.doubled === 0, `${a.health.doubled} of ${a.health.steps} steps (${f(pct(a.health.doubled, a.health.steps), 1)} %)`, `${b.health.doubled} of ${b.health.steps} (${f(pct(b.health.doubled, b.health.steps), 1)} %)`);
  console.log('| Pass line | Result | This arm | B, same runs |\n| --- | --- | --- | --- |');
  for (const r of rows) console.log(`| ${r[0]} | ${r[1] === 'FAIL' ? '**FAIL**' : r[1]} | ${r[2]} | ${r[3]} |`);
  console.log(`\n${rows.filter((r) => r[1] === 'pass').length} pass, ${rows.filter((r) => r[1] === 'FAIL').length} fail of ${rows.length} lines read here.`);
}
