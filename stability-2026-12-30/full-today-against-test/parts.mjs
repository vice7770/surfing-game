// parts.mjs <old folder> <new folder> [table]: two sides of the stability report by the balance's own parts, read from the rides' rows (tw-*.jsonl, big_s1.jsonl …).
// With `turnForce=on` the number the report calls "lowest reserve" is the turn's own bar: 0.16 at full stick, by design. The parts (the least of margin, grip, knee, posture and flight) mean the same on both sides.
// Worse: falls 0.25 s or more sooner, lasted and falls now, or the least part lower by more than 0.10 at its lowest (only where the new ride did not fall later). Better: the same the other way. A ride counts until 5 s after the stand.
import { readFileSync, readdirSync } from 'node:fs';
const [oldAt, newAt, more] = process.argv.slice(2), HOLD = 5;
const read = (dir) => { const rides = new Map(); let worst = 0, rows = 0;
  for (const file of readdirSync(dir).filter((f) => /^(tw-|big_|med_).*\.jsonl$/.test(f) && !/twin/.test(f)).sort()) {
    const base = file.replace(/\.jsonl$/, ''), sea = /^(big|med)_s(\d)$/.exec(base);
    for (const line of readFileSync(`${dir}/${file}`, 'utf8').split('\n')) { if (!line.startsWith('{"kind":"f"')) continue; let r; try { r = JSON.parse(line); } catch { continue; }
      const id = sea ? `${sea[1]}:s${sea[2]}:w${r.wave}:${r.script}` : base.replaceAll('_', ':'), q = rides.get(id) ?? rides.set(id, { id, low: 9, bar: 9, at: 0, by: '', fell: null, last: 0 }).get(id);
      if (r.tS > HOLD + 1e-3 || q.fell !== null) continue; q.last = r.tS;
      if (!r.at) { q.fell = r.tS; continue; }
      const parts = { margin: r.mg, grip: r.gr, knee: r.kn, posture: r.ps, flight: r.fl }, [by, least] = Object.entries(parts).filter(([, v]) => v != null).reduce((a, b) => (b[1] < a[1] ? b : a));
      if (r.res != null) { rows += 1; worst = Math.max(worst, Math.abs(r.res - least)); q.bar = Math.min(q.bar, r.res); }
      if (least < q.low) Object.assign(q, { low: least, at: r.tS, by }); } }
  for (const q of rides.values()) q.done = q.fell !== null || q.last >= HOLD - 1e-3;
  return { rides, worst, rows }; };
const a = read(oldAt), b = read(newAt), both = [...a.rides.values()].filter((q) => q.done && b.rides.get(q.id)?.done);
console.log(`The bar against the least part, largest difference in a row: old side ${a.worst.toFixed(4)} (${a.rows} rows), new side ${b.worst.toFixed(4)} (${b.rows} rows).\n`);
const fall = (q) => (q.fell === null ? 'lasts' : `falls at ${q.fell.toFixed(2)} s`), worse = [], better = [];
for (const x of both) { const y = b.rides.get(x.id), X = x.fell ?? HOLD, Y = y.fell ?? HOLD, why = [], good = [];
  if (x.fell === null && y.fell !== null) why.push('lasted, falls now'); else if (Y <= X - 0.25 + 1e-6) why.push(`${(X - Y).toFixed(2)} s sooner`);
  if (x.fell !== null && y.fell === null) good.push('fell, lasts now'); else if (Y >= X + 0.25 - 1e-6) good.push(`${(Y - X).toFixed(2)} s later`);
  if (y.low < x.low - 0.1 && !good.length) why.push(`least part ${x.low.toFixed(2)} to ${y.low.toFixed(2)} (${y.by}, at ${y.at.toFixed(2)} s)`);
  if (y.low > x.low + 0.1 && !why.length) good.push(`least part ${x.low.toFixed(2)} to ${y.low.toFixed(2)}`);
  if (why.length) worse.push([x, y, why]); if (good.length) better.push([x, y, good]); }
const groups = new Map(); for (const x of both) { const g = x.id.split(':').slice(0, /^(big|med)/.test(x.id) ? 2 : 1).join(' '); (groups.get(g) ?? groups.set(g, []).get(g)).push(x); }
const line = (name, rows) => { const ids = new Set(rows.map((q) => q.id)); return `| ${name} | ${rows.length} | ${rows.filter((q) => q.fell === null).length} | ${rows.filter((q) => b.rides.get(q.id).fell === null).length} | ${worse.filter((w) => ids.has(w[0].id)).length} | ${better.filter((w) => ids.has(w[0].id)).length} |`; };
console.log('| group | rides on both sides | last 5 s, old | last 5 s, new | worse | better |\n| --- | --- | --- | --- | --- | --- |'); for (const [g, rows] of groups) console.log(line(g, rows)); console.log(line('all', both));
const kinds = new Map(); for (const x of both) { const k = x.id.split(':').slice(/^(big|med)/.test(x.id) ? 3 : 1).join(' '); (kinds.get(k) ?? kinds.set(k, []).get(k)).push(x); }
console.log('\n| by the hand | rides | last 5 s, old | last 5 s, new | worse | better |\n| --- | --- | --- | --- | --- | --- |'); for (const [g, rows] of kinds) console.log(line(g, rows));
const list = (title, rows) => { console.log(`\n**${title}, ${rows.length}:**\n`); if (rows.length) console.log('| ride | old | new | why |\n| --- | --- | --- | --- |'); for (const [x, y, why] of rows) console.log(`| ${x.id} | ${fall(x)} | ${fall(y)} | ${why.join('; ')} |`); };
list('Worse', worse); list('Better', better);
if (more === 'table') { console.log('\n| ride | old: least part, at | new: least part, at | new: lowest bar |\n| --- | --- | --- | --- |'); for (const x of both) { const y = b.rides.get(x.id); console.log(`| ${x.id} | ${x.low.toFixed(3)} ${x.by}, ${x.at.toFixed(2)} s | ${y.low.toFixed(3)} ${y.by}, ${y.at.toFixed(2)} s | ${y.bar.toFixed(3)} |`); } }
