/**
 * The pop-ups: how each ends, and what the wave was like at the press of the button, by the words of `LINE.md` (25 December 2026, "the pop-ups on Big that end without a stand"). It describes and decides nothing.
 * node popups.mjs <run.jsonl[.gz] ...> [--json <file>] [--each]. Only runs with `press` and `u` rows (the program of 25 December). Left and right foot forward are told apart, and so are the sizes and the stands.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { group, mid } from './count.mjs';

const HOWS = ['stood', 'lay down again', 'nose under', 'board lost', 'thrown'];
export function readPops(file) {
  const raw = readFileSync(file), L = (file.endsWith('.gz') ? gunzipSync(raw) : raw).toString().trim().split('\n').map((l) => JSON.parse(l)), control = L[0];
  if (!control.upCols) throw new Error(`${file}: a run without the rows of the way up`);
  for (const o of L) if (o.kind === 'oops') console.log(`${file}: the log failed: ${o.why}`);
  const I = Object.fromEntries(control.upCols.map((c, i) => [c, i])), pops = [];
  for (const press of L.filter((o) => o.kind === 'press' && o.side === 'on')) {
    const same = (o) => o.start === press.start && o.wave === press.wave && o.side === 'on' && o.style === press.style && o.wait === press.wait, end = L.find((o) => o.kind === 'end' && same(o)), rows = L.filter((o) => o.kind === 'u' && same(o)).map((o) => o.p);
    if (!end || !rows.length) { console.log(`${file}: a press without its end, start ${press.start}, put-in ${press.wave}`); continue; }
    const p = press.p, last = rows.at(-1), late = (s) => [p, ...rows].filter((o) => o[I.tS] >= last[I.tS] - s - 1e-6), stood = end.stand !== null, behind = p[I.ahead] ?? 3.7;
    pops.push({
      size: control.swell, sea: control.seed, out: -control.starts[press.start].z, x: control.starts[press.start].x, put: press.wave, wait: press.wait, foot: press.style.includes('@') ? 'right' : 'left', cause: stood ? null : end.cause,
      how: stood ? 'stood' : end.cause === null ? 'lay down again' : late(0.3).some((o) => o[I.noseOver] < 0) ? 'nose under' : end.cause === 'lost board' ? 'board lost' : 'thrown',
      slope: p[I.slopeBeach], ahead: p[I.ahead], speed: p[I.throughWater], pitch: p[I.pitch], took: last[I.tS], part: control.parts[last[I.part]], white: late(0.6).some((o) => o[I.white] > 0.5), pass: press.at + (-160 - (p[I.z] - behind)) / 5.6,
    });
  }
  return pops;
}
/** Whoever's crest passes 160 m out within 3 s of the first of them is on the same wave. */
export function waves(pops) { for (const v of group(pops, (o) => `${o.size}|${o.sea}|${o.out}|${o.foot}|${o.wait ?? 0}`).values()) { let n = 0, first = -Infinity; for (const o of v.sort((a, b) => a.pass - b.pass)) { if (o.pass - first > 3) { n += 1; first = o.pass; } o.wave = n; } } return pops; }

if (process.argv[1]?.endsWith('popups.mjs')) {
  const args = process.argv.slice(2), json = args.includes('--json') ? args.splice(args.indexOf('--json'), 2)[1] : undefined, each = args.includes('--each'), all = waves(args.filter((a) => a !== '--each').flatMap(readPops));
  const f = (v, n = 1) => (Number.isFinite(v) ? v.toFixed(n) : '-'), spread = (v, n = 1) => { const w = v.filter((x) => x !== null); return w.length ? `${f(mid(w), n)} (${f(Math.min(...w), n)} to ${f(Math.max(...w), n)})` : '-'; }, on = (v) => new Set(v.map((o) => `${o.sea}|${o.wave}`)).size;
  if (json) writeFileSync(json, all.map((o) => JSON.stringify(o)).join('\n') + '\n');
  for (const [name, set] of group(all, (o) => `${o.size}, ${o.foot} foot forward, ${o.out} m out${o.wait ? `, pressed ${o.wait} s after the cue` : ''}`)) {
    console.log(`\n### ${name}: ${set.length} pop-ups on ${on(set)} waves, ${set.filter((o) => o.how !== 'stood').length} without a stand on ${on(set.filter((o) => o.how !== 'stood'))}\n`);
    console.log('| How it ends | Pop-ups | Waves | Front under the board at the press, degrees | Crest behind them then, m | Through the water then, m/s | Nose then, degrees | Ends, s after the press | In the part | White water at the board |\n| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |');
    for (const how of HOWS) { const v = set.filter((o) => o.how === how); if (v.length) console.log(`| ${how} | ${v.length} | ${on(v)} | ${spread(v.map((o) => o.slope))} | ${spread(v.map((o) => o.ahead))} | ${spread(v.map((o) => o.speed))} | ${spread(v.map((o) => o.pitch))} | ${spread(v.map((o) => o.took), 2)} | ${[...group(v, (o) => o.part)].map(([p, w]) => `${p} ${w.length}`).join(', ')} | ${v.filter((o) => o.white).length} |`); }
    const split = [...group(set, (o) => `${o.sea}|${o.wave}`).values()]; console.log(`\nOf ${split.length} waves, ${split.filter((v) => v.every((o) => o.how === 'stood')).length} let everybody stand, ${split.filter((v) => v.every((o) => o.how !== 'stood')).length} nobody, ${split.filter((v) => v.some((o) => o.how === 'stood') && v.some((o) => o.how !== 'stood')).length} some of them.`);
    if (each) { console.log('\n| Sea, wave | Put-in, x | How | Cause | Front, degrees | Crest behind, m | Speed, m/s | Nose, degrees | Ends, s | Part | White |\n| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |'); for (const o of [...set].sort((a, b) => a.sea - b.sea || a.pass - b.pass)) console.log(`| ${o.sea}, ${o.wave} | ${o.put}, ${o.x} | ${o.how} | ${o.cause ?? '-'} | ${f(o.slope)} | ${f(o.ahead ?? NaN)} | ${f(o.speed)} | ${f(o.pitch)} | ${f(o.took, 2)} | ${o.part} | ${o.white ? 'yes' : 'no'} |`); }
  }
}
