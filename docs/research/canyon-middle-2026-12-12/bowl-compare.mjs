// canyon-middle (round W4, 2026-12-12): two or more `bowl-probe.ts` runs of one sea side by side, the first being B.
//
//   node bowl-compare.mjs --runs "B=<b.json>" "joined=<joined.json>" ["probe=<probe.json>" …]
//
// Prints markdown: the waves arriving at the bowl (height and crest angle at the two stations, by 5 m of u, and the
// same waves paired by their crest's time), the time-averaged level, flow and wave energy flux per region, the rows
// along shore, and where the bowl's onsets happen.
import { readFileSync } from 'node:fs';

const at = process.argv.indexOf('--runs');
const runs = process.argv.slice(at + 1).filter((a) => !a.startsWith('--')).map((a) => {
  const k = a.lastIndexOf('=');
  return { name: a.slice(0, k), ...JSON.parse(readFileSync(a.slice(k + 1), 'utf8')) };
});
const [base] = runs;
const f = (v, d = 2) => (Number.isFinite(v) ? v.toFixed(d) : '—');
const signed = (v, d = 2) => (Number.isFinite(v) ? `${v >= 0 ? '+' : '−'}${Math.abs(v).toFixed(d)}` : '—');
const mean = (values) => { const v = values.filter(Number.isFinite); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : NaN; };
const quantile = (values, q) => { const v = values.filter(Number.isFinite).sort((a, b) => a - b); return v.length ? v[Math.min(v.length - 1, Math.floor(q * v.length))] : NaN; };
const head = (cells) => `| ${cells.join(' | ')} |\n|${cells.map(() => '---').join('|')}|`;
const row = (cells) => `| ${cells.join(' | ')} |`;

console.log(`Runs: ${runs.map((r) => `${r.name} (${r.search}${r.sweep ? `, sweep ${r.sweep}` : ''}; ${r.size}, seed ${r.seed}, ${r.periods} periods)`).join('; ')}.\n`);

// 1. The waves arriving.
const BINS = [[55, 65], [65, 75], [75, 88]];
for (const station of ['outer', 'foot']) {
  console.log(`**Waves arriving, station \`${station}\`** (each bowl column's ${station === 'outer' ? 'last cell 4.0 m deep or more' : 'last cell 2.9 m deep or more: the foot of the face'}; a wave = one zero up-crossing to the next):\n`);
  console.log(head(['u from the tip, m', 'still depth m', ...runs.flatMap((r) => [`${r.name}: waves`, 'H mean m', 'H top third m', 'crest angle ° (n)']), ...runs.slice(1).map((r) => `${r.name} / ${base.name}, same waves (n)`)]));
  for (const [from, to] of BINS) {
    const pick = (r) => r.stations.filter((s) => s.name === station && s.u >= from && s.u < to);
    const cells = [`${from}–${to}`, f(mean(pick(base).map((s) => s.depth)))];
    for (const r of runs) {
      const waves = pick(r).flatMap((s) => s.waves);
      const heights = waves.map((w) => w[1]).sort((a, b) => b - a);
      const angles = waves.map((w) => w[3]).filter((a) => a !== null);
      cells.push(String(waves.length), f(mean(heights)), f(mean(heights.slice(0, Math.max(1, Math.round(heights.length / 3))))), `${f(mean(angles), 1)} (${angles.length})`);
    }
    for (const r of runs.slice(1)) {
      // The same waves: per station, crests within 1.5 s of each other and 0.6 m or more high on B.
      const ratios = [];
      for (const s of pick(base)) {
        const other = r.stations.find((o) => o.name === station && Math.abs(o.u - s.u) < 0.1);
        if (!other) continue;
        for (const w of s.waves) {
          if (w[1] < 0.6) continue;
          const match = other.waves.find((o) => Math.abs(o[0] - w[0]) <= 1.5);
          if (match) ratios.push(match[1] / w[1]);
        }
      }
      cells.push(`${f(mean(ratios), 3)}, median ${f(quantile(ratios, 0.5), 3)} (${ratios.length})`);
    }
    console.log(row(cells));
  }
  console.log('');
}

// 2. Regions.
console.log('**The time-averaged water over each region** (level above still water; mean flow = mean flux over mean depth, u along +x, w toward the beach; Hs = 4 σ of the level; the wave energy flux and its heading, 0° straight at the beach, + toward +x):\n');
console.log(head(['Region', 'Run', 'Cells', 'Still depth m', 'Level cm', 'Hs m', 'Flow u m/s', 'Flow w m/s', 'Speed m/s', 'Flow heading °', 'Flux kW/m', 'Flux to the beach kW/m', 'Flux heading °']));
for (const name of Object.keys(base.regions)) {
  for (const r of runs) {
    const s = r.regions[name];
    if (!s) continue;
    console.log(row([name, r.name, s.cells, f(s.depth), f(100 * s.level, 1), f(s.hs), f(s.u), f(s.w), f(s.speed), f(s.direction, 0), f(s.flux, 1), f(s.fluxZ, 1), f(s.fluxDirection, 1)]));
  }
}
console.log('\n**Every two periods** (level cm; flow u, w m/s):\n');
console.log(head(['Region', 'Run', ...base.windows.map((w) => `${f(w.from, 0)} s`)]));
for (const name of ['bowl face', 'bowl crest', 'channel', 'middle']) {
  for (const r of runs) console.log(row([name, r.name, ...r.windows.map((w) => `${f(100 * w.regions[name].level, 1)}; ${f(w.regions[name].u)}, ${f(w.regions[name].w)}`)]));
}

// 2b. The wave energy crossing two rows toward the beach, by x: each run against B, and where its heading turns.
for (const z of [-150, -100]) {
  const cellsOf = (r) => r.profiles.find((q) => q.z === z).cells;
  const xs = cellsOf(base).map((s) => s.x).filter((x) => x >= -60 && x <= 44 && (x + 60) % 8 === 0);
  console.log(`\n**Wave energy crossing the row ${-z} m from the shore, toward the beach** (kW per m of crest; against ${base.name} in brackets; then its heading, 0° straight in, − toward the bowl's side):\n`);
  console.log(head(['x m', ...runs.flatMap((r) => [`${r.name}: flux`, 'heading °'])]));
  for (const x of xs) {
    const b = cellsOf(base).find((s) => s.x === x);
    console.log(row([String(x), ...runs.flatMap((r) => { const s = cellsOf(r).find((q) => q.x === x); return [`${f(s.fluxZ, 1)}${r === base ? '' : ` (${signed(100 * (s.fluxZ / b.fluxZ - 1), 0)} %)`}`, f(s.fluxDirection, 0)]; })]));
  }
  // The divide: the first x past the bowl's end (x −24) where the heading turns from − to +.
  console.log(`\nThe divide (where the heading turns from the bowl's side to the other, x from −24): ${runs.map((r) => {
    const list = cellsOf(r).filter((s) => s.x >= -24);
    const k = list.findIndex((s, j) => j > 0 && list[j - 1].fluxDirection < 0 && s.fluxDirection >= 0);
    if (k < 0) return `${r.name} none`;
    const [a, b] = [list[k - 1], list[k]];
    return `${r.name} x ${f(a.x + ((b.x - a.x) * -a.fluxDirection) / (b.fluxDirection - a.fluxDirection), 0)}`;
  }).join('; ')}.`);
}

// 3. Rows along shore.
for (const p of base.profiles) {
  console.log(`\n**Row z ${p.z}** (${-p.z} m from the shore; 4 m cells): Hs m, level cm, flow u / w m/s, flux to the beach kW/m, flux heading °:\n`);
  console.log(head(['x m', ...runs.flatMap((r) => [`${r.name}: Hs`, 'level', 'u / w', 'flux', 'heading'])]));
  for (const [k, cell] of p.cells.entries()) {
    if (k % 2 || cell.x < -124 || cell.x > 84) continue;
    const cells = [String(cell.x)];
    for (const r of runs) {
      const s = r.profiles.find((q) => q.z === p.z).cells[k];
      cells.push(f(s.hs), f(100 * s.level, 1), `${f(s.u)} / ${f(s.w)}`, f(s.fluxZ, 1), f(s.fluxDirection, 0));
    }
    console.log(row(cells));
  }
}

// 4. Onsets.
console.log('\n**Where the bowl\'s waves start to break** (the first white of each wave in each column, the solver\'s white; medians):\n');
console.log(head(['u from the tip, m', 'Run', 'Onsets', 'm from the shore', 'Still depth m', 'Bed slope 1:n', 'H m', 'Face °', 'ξb', 'ξb ≥ 0.5', 'On rock', 'Depth ≥ 1.6 m (the face)']));
for (let u = 55; u < 100; u += 5) {
  for (const r of runs) {
    const list = r.onsets.filter((o) => o.u >= u && o.u < u + 5);
    if (!list.length) continue;
    const q = (key) => quantile(list.map((o) => o[key]), 0.5);
    console.log(row([`${u}–${u + 5}`, r.name, list.length, f(-q('z'), 0), f(q('depth')), f(1 / q('slope'), 0), f(q('height')), f(q('face'), 0), f(q('xi')),
      `${f((100 * list.filter((o) => o.xi >= 0.5).length) / list.length, 0)} %`, `${f((100 * list.filter((o) => o.rock).length) / list.length, 0)} %`, `${f((100 * list.filter((o) => o.depth >= 1.6).length) / list.length, 0)} %`]));
  }
}
// The same waves' onsets, paired by column and time (within 2 s): how far the onset moved.
console.log('\n**The same wave in the same column** (onsets within 2 s of each other; + = further shoreward or shallower than B):\n');
console.log(head(['u from the tip, m', 'Run', 'Pairs', 'Onset moved shoreward m (median)', 'Depth change m', 'H change m', 'Only on B', `Only on the arm`]));
for (const r of runs.slice(1)) {
  for (const [from, to] of [[60, 65], [65, 75], [75, 85], [85, 95]]) {
    const mine = r.onsets.filter((o) => o.u >= from && o.u < to);
    const theirs = base.onsets.filter((o) => o.u >= from && o.u < to);
    const used = new Set();
    const pairs = [];
    for (const o of theirs) {
      const k = mine.findIndex((m, j) => !used.has(j) && Math.abs(m.u - o.u) < 0.1 && Math.abs(m.t - o.t) <= 2);
      if (k >= 0) { used.add(k); pairs.push([o, mine[k]]); }
    }
    console.log(row([`${from}–${to}`, r.name, pairs.length, signed(quantile(pairs.map(([a, b]) => b.z - a.z), 0.5), 1), signed(quantile(pairs.map(([a, b]) => b.depth - a.depth), 0.5)), signed(quantile(pairs.map(([a, b]) => b.height - a.height), 0.5)),
      theirs.length - pairs.length, mine.length - pairs.length]));
  }
}
