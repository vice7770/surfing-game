// canyon-middle (round W4, 2026-12-12): the layouts side by side on one sea, one column a layout, B first.
//
//   node docs/research/canyon-middle-2026-12-12/his-table.mjs --frames B=<json,…> joined=<json,…> shifted=<…> whole=<…>
//       --bowls B=<json,…> joined=<json,…> shifted=<…> whole=<…> [--title "…"]
//
// `--frames`: `frame-probe.ts` runs (the solver's white per peak); `--bowls`: `bowl-probe.ts` runs (the waves at the
// bowl's foot and its onsets one by one). Every layout pools the same seeds as B. Pooled bins are count-weighted means
// of the runs' medians, as `pass-table.mjs` pools them; "same waves" pairs each of B's waves at a station (0.6 m or
// higher) with the layout's wave whose crest passes within 1.5 s, as `bowl-compare.mjs` pairs them. A crest break is a
// column's first white in a wave (onsets under 5 s apart are one wave) 35 m or more from the shore. "One line with the
// middle's": a frame (0.25 s) of a right-hand wave in which its white's main run and the middle region's main run are on
// one crest (within 6 m across shore) and touch or overlap along the shore, the middle's starting further −x (on B the
// middle region is the channel's floor and shore, so there it is the right-hand peak's white running on over the channel).
import { readFileSync } from 'node:fs';

const args = process.argv.slice(2);
const group = (name) => {
  const at = args.indexOf(`--${name}`);
  if (at < 0) return [];
  const list = [];
  for (let i = at + 1; i < args.length && !args[i].startsWith('--'); i += 1) {
    const k = args[i].indexOf('=');
    list.push([args[i].slice(0, k), args[i].slice(k + 1).split(',').map((file) => JSON.parse(readFileSync(file, 'utf8')))]);
  }
  return list;
};
const frames = group('frames');
const bowls = new Map(group('bowls'));
const title = args.includes('--title') ? args[args.indexOf('--title') + 1] : '';

const quantile = (list, q) => { const v = list.filter((x) => x !== null && Number.isFinite(x)).sort((a, b) => a - b); return v.length ? v[Math.min(v.length - 1, Math.floor(q * v.length))] : NaN; };
const mean = (list) => { const v = list.filter(Number.isFinite); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : NaN; };
const f = (v, d = 2) => (Number.isFinite(v) ? v.toFixed(d) : '—');
const sum = (list) => list.reduce((a, b) => a + b, 0);
const pct = (n, of) => (of > 0 ? (100 * n) / of : NaN);
const share = (n, of) => `${n} of ${of} (${f(pct(n, of), 0)} %)`;
const against = (v, base) => (v === base ? f(v) : `${f(v)} (${v >= base ? '+' : '−'}${f(Math.abs(100 * (v / base - 1)), 0)} %)`);

/** One layout's pooled frame-probe numbers (as `pass-table.mjs` reads them). */
function read(runs) {
  const region = (name) => {
    const all = runs.map((run) => run[`solver ${name}`]).filter(Boolean);
    const s = all.map((r) => r.summary);
    const end = (side) => {
      const ends = s.map((v) => v.ends.find((e) => e.side === side)).filter(Boolean);
      const fromTip = ends.flatMap((e) => e.fromTip);
      return { fromTip, peel: ends.flatMap((e) => e.peel).filter((v) => v !== null), reach: (m) => fromTip.filter((v) => v >= m).length };
    };
    return {
      waves: sum(s.map((v) => v.waves)), crests: sum(runs.map((r) => r.crests?.[name] ?? NaN)),
      nearTip: sum(s.map((v) => v.startsNearTip)), frames: sum(s.map((v) => v.framesBreaking)), patchFrames: sum(s.map((v) => v.framesWithPatches)),
      longest: s.flatMap((v) => v.longest), white: all.flatMap((r) => r.waves.map((w) => w.frames.length * 0.25)), plus: end(1), minus: end(-1),
      perSeed: s.map((v) => v.waves),
    };
  };
  const tip = (name) => runs.flatMap((run) => run.tips[name]?.waves ?? []);
  const bins = (name) => {
    const byU = new Map();
    for (const run of runs) for (const row of run.bins[name] ?? []) (byU.get(row.u) ?? byU.set(row.u, []).get(row.u)).push(row);
    return [...byU.entries()].sort((a, b) => a[0] - b[0]).map(([u, rows]) => {
      const n = sum(rows.map((r) => r.n));
      const weighted = (key) => sum(rows.map((r) => r[key] * r.n)) / n;
      return { u, n, xi: weighted('xi'), xis: rows.map((r) => r.xi), height: weighted('height'), depth: weighted('depth') };
    });
  };
  return {
    up: region('up'), down: region('down'), mid: region('mid'),
    upTip: tip('up'), downTip: tip('down'), midTip: tip('mid'), upBins: bins('up'), downBins: bins('down'),
    intoBowl: [55, 72.5, 80].map((u) => sum(runs.map((run) => run['solver up'].summary.ends.find((e) => e.side === 1).fromTip.filter((v) => v >= u).length))),
    doubled: sum(runs.map((r) => r.health.doubled)), steps: sum(runs.map((r) => r.health.steps)), fastest: Math.max(...runs.map((r) => r.health.fastest)),
    floorChannel: sum(runs.map((r) => r.floor.channelCellFrames)),
  };
}
const stretchHeight = (bins, from, to) => { const list = bins.filter((r) => r.u >= from && r.u < to); return sum(list.map((r) => r.height * r.n)) / sum(list.map((r) => r.n)); };
const plunging = (side, from = 60, to = 95) => side.upBins.filter((r) => r.u >= from && r.u < to && r.xis.every((v) => v >= 0.5) && r.depth >= 1);
const takeOff = (waves) => quantile(waves.map((w) => w.depth), 0.9);

/** The same waves at the bowl's foot, a layout's runs against B's (seed by seed), for u in [from, to). */
function paired(base, runs, from, to) {
  const perSeed = [];
  const all = [];
  for (const [k, b] of base.entries()) {
    const r = runs[k];
    if (!r) continue;
    const ratios = [];
    for (const s of b.stations.filter((st) => st.name === 'foot' && st.u >= from && st.u < to)) {
      const other = r.stations.find((o) => o.name === 'foot' && Math.abs(o.u - s.u) < 0.1);
      if (!other) continue;
      for (const w of s.waves) {
        if (w[1] < 0.6) continue;
        const match = other.waves.find((o) => Math.abs(o[0] - w[0]) <= 1.5);
        if (match) ratios.push(match[1] / w[1]);
      }
    }
    perSeed.push(mean(ratios));
    all.push(...ratios);
  }
  return { mean: mean(all), median: quantile(all, 0.5), n: all.length, perSeed };
}
/** Crest breaks on the bowl by half: a column's first white in each wave, 35 m or more from the shore. */
function crestBreaks(runs) {
  const halves = [0, 0];
  const perSeed = [];
  for (const j of runs) {
    const byCol = new Map();
    for (const o of j.onsets) if (o.u >= 65 && o.u < 85) (byCol.get(o.u) ?? byCol.set(o.u, []).get(o.u)).push(o);
    const seed = [0, 0];
    for (const [u, list] of byCol) {
      list.sort((a, b) => a.t - b.t);
      let last = -Infinity;
      for (const o of list) {
        if (o.t - last > 5 && -o.z >= 35) seed[u < 75 ? 0 : 1] += 1;
        last = o.t;
      }
    }
    halves[0] += seed[0]; halves[1] += seed[1];
    perSeed.push(seed);
  }
  return { halves, perSeed };
}

/** The right-hand peak's white and the middle region's as one line: frames, waves and the joined line's length. */
function joined(runs) {
  let waves = 0; let joinedWaves = 0; let frames = 0; let joinedFrames = 0;
  const widths = [];
  for (const j of runs) {
    const mid = new Map();
    for (const w of j['solver mid'].waves) {
      for (const [k, line] of w.frames.entries()) {
        const t = Math.round((w.start + 0.25 * k) * 4);
        (mid.get(t) ?? mid.set(t, []).get(t)).push(line);
      }
    }
    for (const w of j['solver down'].waves) {
      waves += 1;
      let hit = false;
      const seen = new Set();
      for (const [k, line] of w.frames.entries()) {
        const t = Math.round((w.start + 0.25 * k) * 4);
        if (!seen.has(t)) { seen.add(t); frames += 1; }
        let here = false;
        for (const other of [...(mid.get(t) ?? []), ...(mid.get(t - 1) ?? []), ...(mid.get(t + 1) ?? [])]) {
          if (Math.abs(other[2] - line[2]) <= 6 && line[0] <= other[1] + 1.5 && other[0] < line[0]) { here = true; widths.push(line[1] - other[0]); }
        }
        if (here) { joinedFrames += 1; hit = true; }
      }
      if (hit) joinedWaves += 1;
    }
  }
  return { waves, joinedWaves, frames, joinedFrames, width: quantile(widths, 0.5) };
}

const sides = frames.map(([name, runs]) => [name, read(runs), runs]);
const [, b] = sides[0];
const baseBowl = bowls.get(sides[0][0]);
const rows = [];
const row = (label, cell) => rows.push([label, ...sides.map(([name, a], k) => cell(a, name, k === 0) ?? '—')]);
const section = (label) => rows.push([`**${label}**`, ...sides.map(() => '')]);

section('The bowl (the upcoast bar\'s +x arm; its crest is u 65–85 m from the tip)');
if (baseBowl) {
  for (const [from, to] of [[55, 65], [65, 75], [75, 88]]) {
    row(`Same waves at the foot against B, u ${from}–${to}: mean (median; pairs); seed by seed`, (a, name, isB) => {
      if (isB) return '1 (itself)';
      const p = paired(baseBowl, bowls.get(name) ?? [], from, to);
      return p.n ? `**${f(p.mean, 3)}** (${f(p.median, 3)}; ${p.n}); ${p.perSeed.map((v) => f(v, 2)).join(', ')}` : '—';
    });
  }
}
row('Onset heights on the crest, u 65–85, m (against B); onsets', (a) => `${against(stretchHeight(a.upBins, 65, 85), stretchHeight(b.upBins, 65, 85))}; ${sum(a.upBins.filter((r) => r.u >= 65 && r.u < 85).map((r) => r.n))}`);
row('The same by 5 m (u 65, 70, 75, 80), against B', (a, name, isB) => (isB ? a.upBins.filter((r) => r.u >= 65 && r.u < 85).map((r) => `${f(r.height)} m`).join(', ')
  : a.upBins.filter((r) => r.u >= 65 && r.u < 85).map((r) => f(r.height / b.upBins.find((x) => x.u === r.u).height)).join(', ')));
row('ξb by 5 m (u 65, 70, 75, 80); the line is 0.50 or more', (a) => a.upBins.filter((r) => r.u >= 65 && r.u < 85).map((r) => f(r.xi)).join(', '));
row('Plunging stretch, u 60–95 (of the crest\'s 20 m)', (a) => `${plunging(a).length * 5} m (${plunging(a, 65, 85).length * 5} m)`);
row('Lines into the bowl, u 55 / 72.5 / 80 m, of the waves', (a) => `${a.intoBowl.join(' / ')} of ${a.up.waves}`);
// The line counts whole waves and the layouts count different numbers of waves, so the share of each layout's own waves is beside it.
row('The same at u 80 as a share of the layout\'s own waves', (a) => `${a.intoBowl[2]} of ${a.up.waves} (${f(pct(a.intoBowl[2], a.up.waves), 0)} %)`);
if (baseBowl) {
  const base = crestBreaks(baseBowl);
  row('Breaking section: crest breaks, near half (u 65–75) / far half (u 75–85); against B', (a, name, isB) => {
    const c = crestBreaks(bowls.get(name) ?? []);
    if (!(bowls.get(name) ?? []).length) return '—';
    return isB ? `${c.halves[0]} / ${c.halves[1]}` : `${c.halves[0]} / ${c.halves[1]} (${f(100 * (c.halves[0] / base.halves[0] - 1), 0)} % / ${f(100 * (c.halves[1] / base.halves[1] - 1), 0)} %)`;
  });
  row('The same, seed by seed (near + far)', (a, name) => crestBreaks(bowls.get(name) ?? []).perSeed.map((s) => `${s[0]} + ${s[1]}`).join('; '));
}
row('Upcoast take-off start depth, m (p90 of the tip\'s waves)', (a) => `${f(takeOff(a.upTip))}; ${a.upTip.length} waves`);

section('The middle (x 31 to 51 by layout; on B the channel there)');
row('Breaks on crests', (a) => share(a.mid.waves, a.mid.crests));
row('Starts within ±15 m of the tip', (a, name, isB) => (isB ? null : share(a.mid.nearTip, a.mid.waves)));
row('Longest white line per wave, m: median (p10–p90)', (a, name, isB) => (isB ? null : `${f(quantile(a.mid.longest, 0.5), 0)} (${f(quantile(a.mid.longest, 0.1), 0)}–${f(quantile(a.mid.longest, 0.9), 0)})`));
row('+x line reaches 25 m (the line is 55 % or more)', (a, name, isB) => (isB ? null : share(a.mid.plus.reach(25), a.mid.waves)));
row('+x end / −x end from the tip, median m', (a, name, isB) => (isB ? null : `${f(quantile(a.mid.plus.fromTip, 0.5), 0)} / ${f(quantile(a.mid.minus.fromTip, 0.5), 0)}`));
row('White for, s (median)', (a, name, isB) => (isB ? null : f(quantile(a.mid.white, 0.5), 1)));
row('Patch frames (the line is 25 % or less)', (a, name, isB) => (isB ? null : `${f(pct(a.mid.patchFrames, a.mid.frames), 0)} % of ${a.mid.frames}`));
row('Tip onsets: height m, face ° (medians)', (a, name, isB) => (isB ? null : `${f(quantile(a.midTip.map((w) => w.height), 0.5))}, ${f(quantile(a.midTip.map((w) => w.face), 0.5), 1)}`));
row('+x peel, median ° (the line is 40–60)', (a, name, isB) => (isB ? null : `${f(quantile(a.mid.plus.peel, 0.5), 0)} (n ${a.mid.plus.peel.length})`));

section('The right-hand peak (the downcoast bar, tip x 121)');
row('Tip onset heights, m (against B); waves', (a) => `${against(quantile(a.downTip.map((w) => w.height), 0.5), quantile(b.downTip.map((w) => w.height), 0.5))}; ${a.downTip.length}`);
row('+x arm onset heights, u 0–45, m (against B)', (a) => against(stretchHeight(a.downBins, 0, 45), stretchHeight(b.downBins, 0, 45)));
row('Longest white line per wave, m: median (p10–p90)', (a) => `${f(quantile(a.down.longest, 0.5), 0)} (${f(quantile(a.down.longest, 0.1), 0)}–${f(quantile(a.down.longest, 0.9), 0)})`);
row('Patch frames', (a) => `${f(pct(a.down.patchFrames, a.down.frames), 0)} % of ${a.down.frames}`);
row('−x line to 40 m: its exit to the channel (the line is 45 % or more)', (a) => share(a.down.minus.reach(40), a.down.waves));
row('+x line to 25 / 40 m, of the waves', (a) => `${a.down.plus.reach(25)} / ${a.down.plus.reach(40)} of ${a.down.waves}`);
row('One line with the middle\'s white: share of its breaking frames; waves; that line\'s length (median)', (a, name) => { const jn = joined(frames.find(([n]) => n === name)[1]); return `${f(pct(jn.joinedFrames, jn.frames), 0)} % of ${jn.frames}; ${jn.joinedWaves} of ${jn.waves}; ${f(jn.width, 0)} m`; });
row('Take-off start depth, m (p90 of the tip\'s waves)', (a) => `${f(takeOff(a.downTip))}; ${a.downTip.length} waves`);

section('Health');
row('Steps with a second substep', (a) => `${a.doubled} of ${a.steps} (${f(pct(a.doubled, a.steps), 1)} %)`);
row('Fastest water, m/s', (a) => f(a.fastest));

const first = sides[0][2];
console.log(`${title ? `### ${title}\n\n` : ''}Runs pooled per layout: ${first.map((r) => `${r.size} seed ${r.seed}, ${r.periods} periods`).join('; ')}. Addresses: ${sides.map(([name, , runs]) => `${name} \`${runs[0].search}\``).join('; ')}.\n`);
console.log(`| | ${sides.map(([name]) => name).join(' | ')} |\n| --- |${sides.map(() => ' --- |').join('')}`);
for (const r of rows) console.log(`| ${r.join(' | ')} |`);
