/**
 * The count of `REGISTRATION.md`: node count.mjs <run.jsonl[.gz] ...> [--json <file>]. Reads the runs of `press.ts`; first the four lines for each later press, then what is told beside them.
 * The lines are counted for the game's own start alone. The two starts beside it come last.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';

const NEED = { more: 5, chance: 0.05, size: -2, turns: -3, speed: 0.97, hand: -4 }, TURNS = ['r2-1', 'p3i-1', 'l2-0.5', 'none-1'];
/** The own wave: its crest, run back from the cue at the pace it has there, was over the line 36 m seaward of the start less than so many s after the surfer was put in. (On the first six seas, before any outcome was read: 87 of 100 cues lie between -3.1 and 2.0 s and came 5 to 11 s after the put-in, the other 13 at 4.2 s and later, and came after 14 to 16 s.) */
const OWN = 3;
export const mean = (v) => v.reduce((a, b) => a + b, 0) / v.length;
export const mid = (v) => { const s = v.filter((x) => Number.isFinite(x)).sort((a, b) => a - b), n = s.length; return n ? (n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2) : NaN; };
export const group = (list, key) => { const m = new Map(); for (const o of list) { const k = key(o); (m.get(k) ?? m.set(k, []).get(k)).push(o); } return m; };
/** How often numbers of this size add up to at least as much, either way, if each one's sign were a coin's: all ways up to 20 that aren't 0, else 100,000 draws. */
export function signs(values) {
  const v = values.filter((x) => Math.abs(x) > 1e-9), n = v.length; if (!n) return 1;
  const goal = Math.abs(v.reduce((a, b) => a + b, 0)) - 1e-9; let hit = 0;
  if (n <= 20) { for (let m = 0; m < 2 ** n; m += 1) { let s = 0; for (let i = 0; i < n; i += 1) s += (m >> i) & 1 ? v[i] : -v[i]; if (Math.abs(s) >= goal) hit += 1; } return hit / 2 ** n; }
  let seed = 20261225; const next = () => { seed = (seed + 0x6d2b79f5) >>> 0; let t = seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; };
  for (let k = 0; k < 100000; k += 1) { let s = 0; for (const x of v) s += next() < 0.5 ? x : -x; if (Math.abs(s) >= goal) hit += 1; }
  return hit / 100000;
}

/** The log's times are hundredths of a second. They are compared as such, so that a ride that ends on the very hundredth is down, however its sum rounds. */
const cs = (t) => Math.round(100 * t);

/** One run: its cues, each with every press and all hands. */
export function readRun(file) {
  const raw = readFileSync(file), L = (file.endsWith('.gz') ? gunzipSync(raw) : raw).toString().trim().split('\n').map((l) => JSON.parse(l)), H = L[0], I = Object.fromEntries(H.cols.map((c, i) => [c, i])), U = Object.fromEntries(H.upCols.map((c, i) => [c, i]));
  if (L.at(-1).kind !== 'done') throw new Error(`${file}: the run has no end`);
  for (const o of L) if (o.kind === 'oops') console.log(`${file}: the log failed once: ${o.why}`);
  const key = (o) => `${o.start}|${o.wave}|${o.wait}|${o.style}`, ends = new Map(), rows = group(L.filter((o) => o.kind === 'p'), key), press = new Map(), ups = group(L.filter((o) => o.kind === 'u'), key);
  for (const o of L) if (o.kind === 'end') ends.set(key(o), o); else if (o.kind === 'press') press.set(key(o), o);
  const cues = [];
  for (const [i, at] of H.starts.entries()) for (const lead of L.filter((o) => o.kind === 'end' && o.start === i && o.wait === H.waits[0] && o.style === H.hands[0])) {
    if (lead.cue === null) continue;
    const id = { size: H.swell, sea: H.seed, start: i, put: lead.wave }, told = press.get(key({ ...lead })), z = told.p[U.z], crest = z - (told.p[U.ahead] ?? 3.7), pace = told.p[U.crestSpeed] ?? 8;
    const cue = { ...id, placed: lead.placed, cue: lead.cue, pass: told.at + (-200 - crest) / pace, own: told.at + (at.z - 36 - crest) / pace - lead.placed < OWN, presses: {} };
    for (const wait of H.waits) {
      const head = ends.get(key({ start: i, wave: lead.wave, wait, style: H.hands[0] })); if (!head) throw new Error(`${file}: a press without an end`);
      const p = press.get(key(head))?.p, up = (ups.get(key(head)) ?? []).map((o) => o.p), late = up.filter((o) => o[U.tS] >= up.at(-1)[U.tS] - 0.3 - 1e-6);
      const how = head.stand !== null ? 'stood' : head.pop === null ? 'lost before the press' : head.cause === null ? 'lay down again' : [p, ...late].some((o) => (o === p ? up.at(-1)[U.tS] <= 0.3 : true) && o[U.noseOver] < 0) ? 'nose under' : head.cause === 'lost board' ? 'board lost' : 'thrown';
      const tries = H.hands.map((style) => {
        const e = ends.get(key({ ...head, style })); if (!e && head.pop !== null) throw new Error(`${file}: hands without an end`);
        const stood = (e ?? head).stand !== null, over = stood ? Math.min(e.fell ?? Infinity, e.lost ?? Infinity) : -Infinity, mine = rows.get(key({ ...head, style })) ?? [], T = (s) => { if (!(over > s)) return null; const o = mine.find((q) => Math.abs(q.p[I.tS] - s) < 0.02)?.p; return o ? { v: o[I.v], ahead: o[I.ahead], high: o[I.high], gap: o[I.gap] } : null; };
        return { style, stood, over, up3: over > 3, up5: over > 5, up8: over > 8, ride5: stood && cs(e.stand) + cs(over) > cs(e.cue) + 500, turned: stood && e.turned !== null && cs(over) > cs(e.turned) + 50, at: [2, 3, 4, 5].map(T), why: stood ? ((e.lost ?? Infinity) < (e.fell ?? Infinity) ? 'wave lost' : e.cause) : null };
      });
      const meanwhile = wait && head.stand !== null && cue.presses[0].stood && cue.presses[0].tries[0].over > wait ? rows.get(key(lead)).find((o) => Math.abs(o.p[I.tS] - (head.stand - lead.stand)) < 0.02)?.p[I.ahead] ?? null : null;
      cue.presses[wait] = { stood: head.stand !== null, after: head.stand === null ? null : head.stand - head.cue, meanwhile, how, lit: press.get(key(head))?.lit ?? null, against: p ? p[U.beach] - p[U.crestSpeed] : NaN, through: p ? p[U.throughWater] : NaN, steep: p ? p[U.steep] : NaN, slope: p ? p[U.slope] : NaN, ahead: p?.[U.ahead] ?? NaN, stand: ((o) => (o ? { ahead: o[I.ahead] ?? NaN, faster: o[I.beach] - (o[I.crestSpeed] ?? NaN), through: o[I.throughWater] } : null))(rows.get(key(head))?.[0]?.p), tries };
    }
    cues.push(cue);
  }
  return { H, cues };
}
/** Which cues are on one wave: their crests pass the line 200 m out within 3 s of the first of them. */
export function waves(cues) { for (const v of group(cues, (o) => `${o.size}|${o.sea}`).values()) { let n = 0, first = -Infinity; for (const o of v.sort((a, b) => a.pass - b.pass)) { if (o.pass - first > 3) { n += 1; first = o.pass; } o.wave = `${o.size} ${o.sea} ${n}`; } } return cues; }

/** A later press against today's over these cues: how many more of 100 tries, and the numbers of the waves. */
export function against(cues, wait, what, hands) {
  const of = (c, w) => c.presses[w].tries.filter((t) => !hands || hands.includes(t.style)).map((t) => Number(t[what]));
  const now = cues.flatMap((c) => of(c, 0)), then = cues.flatMap((c) => of(c, wait)), each = [...group(cues, (c) => c.wave).values()].map((v) => mean(v.flatMap((c) => of(c, wait).map((x, i) => x - of(c, 0)[i]))));
  return { n: now.length, now: now.reduce((a, b) => a + b, 0), then: then.reduce((a, b) => a + b, 0), more: 100 * (mean(then) - mean(now)), each };
}
export function speeds(cues, wait) { const pairs = cues.flatMap((c) => c.presses[wait].tries.map((t, i) => [t.at[3]?.v, c.presses[0].tries[i].at[3]?.v])).filter(([a, b]) => Number.isFinite(a) && Number.isFinite(b)); return { pairs: pairs.length, then: mean(pairs.map((p) => p[0])), now: mean(pairs.map((p) => p[1])) }; }
export function lines(cues, wait) {
  const sizes = [...new Set(cues.map((c) => c.size))], hands = cues[0].presses[0].tries.map((t) => t.style), a = against(cues, wait, 'up5'), chance = signs(a.each), size = Object.fromEntries(sizes.map((s) => [s, against(cues.filter((c) => c.size === s), wait, 'up5')]));
  const b = against(cues, wait, 'ride5'), c = against(cues, wait, 'turned', TURNS), v = speeds(cues, wait), d = sizes.flatMap((s) => hands.map((h) => ({ size: s, hand: h, ...against(cues.filter((o) => o.size === s), wait, 'up5', [h]) })));
  const holds = { a: a.more >= NEED.more - 1e-9 && chance <= NEED.chance && Object.values(size).every((o) => o.more >= NEED.size - 1e-9), b: b.then >= b.now, c: c.more >= NEED.turns - 1e-9 && !(v.then / v.now < NEED.speed), d: d.every((o) => o.more >= NEED.hand - 1e-9) };
  return { wait, a, chance, size, b, chanceB: signs(b.each), c, v, d, holds, all: Object.values(holds).every(Boolean) };
}

/** Added after the count, deciding nothing. On the own wave, from the cues that stand with both presses: when the rides end on the cue's clock (same cue, same hands), and how far ahead of the crest today's surfer is in the moment in which the later one stands up (the first hands). */
export function beside(cues, size, wait) {
  const c = cues.filter((o) => o.size === size && o.own && o.presses[0].stood && o.presses[wait].stood), on = (v) => [...group(v, (o) => o.wave).values()].map((g) => mean(g.map((o) => o.d)));
  const all = c.flatMap((o) => o.presses[wait].tries.map((t, i) => ({ wave: o.wave, d: t.over + o.presses[wait].after - o.presses[0].tries[i].over - o.presses[0].after }))), ends = all.filter((o) => Number.isFinite(o.d));
  const place = c.map((o) => ({ wave: o.wave, now: o.presses[wait].meanwhile ?? NaN, then: o.presses[wait].stand?.ahead ?? NaN })).map((o) => ({ ...o, d: o.then - o.now })).filter((o) => Number.isFinite(o.d));
  const tell = (v) => { const w = on(v); return { pairs: v.length, middle: mid(v.map((o) => o.d)), mean: mean(w), more: w.filter((x) => x > 0.005).length, less: w.filter((x) => x < -0.005).length, chance: signs(w) }; };
  return { ends: { ...tell(ends), goOn: all.length - ends.length }, place: { ...tell(place), now: mid(place.map((o) => o.now)), then: mid(place.map((o) => o.then)) } };
}

if (process.argv[1]?.endsWith('later-press/count.mjs')) {
  const args = process.argv.slice(2), json = args.includes('--json') ? args.splice(args.indexOf('--json'), 2)[1] : undefined, all = waves(args.flatMap((f) => readRun(f).cues)), own = all.filter((c) => c.start === 0), sizes = [...new Set(all.map((c) => c.size))].sort().reverse(), waits = Object.keys(own[0].presses).map(Number).sort((a, b) => a - b), later = waits.filter((w) => w), hands = own[0].presses[0].tries.map((t) => t.style);
  if (json) writeFileSync(json, [...all, ...[['one', own], ['all', all]].flatMap(([k, v]) => later.map((w) => ({ kind: 'lines', starts: k, ...lines(v, w) }))), ...sizes.flatMap((s) => later.map((w) => ({ kind: 'beside', size: s, wait: w, ...beside(own, s, w) })))].map((c) => JSON.stringify(c, (k, v) => (v === Infinity ? 'inf' : v === -Infinity ? '-inf' : v))).join('\n') + '\n');
  const f = (v, n = 1) => (Number.isFinite(v) ? v.toFixed(n) : '-'), sign = (v, n = 1) => (Number.isFinite(v) ? `${v >= 0 ? '+' : ''}${v.toFixed(n)}` : '-'), name = (w) => (w ? `${w} s` : "0 s, today's"), of = (s) => own.filter((c) => c.size === s), on = (v) => new Set(v.map((c) => c.wave)).size, sum = (v) => v.reduce((a, b) => a + b, 0), yes = (b) => (b ? 'holds' : '**misses**');
  const half = (v, n = 1) => { const s = v.filter((x) => Number.isFinite(x)).sort((a, b) => a - b); return s.length ? `${f(mid(s), n)} (${f(s[Math.floor((s.length - 1) / 4)], n)} to ${f(s[Math.ceil((3 * (s.length - 1)) / 4)], n)})` : '-'; };
  console.log(`Seas: ${sizes.map((s) => `${s} ${[...new Set(of(s).map((c) => c.sea))].sort((a, b) => a - b).join(', ')} (${of(s).length} cues on ${on(of(s))} waves)`).join('; ')}`);

  console.log(`\n## The lines, the game's own start, ${own.length} cues on ${on(own)} waves\n\n| Line | ${later.map(name).join(' | ')} |\n| --- | ${later.map(() => '---').join(' | ')} |`);
  const V = later.map((w) => lines(own, w)), row = (t, g) => console.log(`| ${t} | ${V.map(g).join(' | ')} |`);
  row('(a) up 5 s after the stand, all hands: today, then', (o) => `${o.a.now}, ${o.a.then} of ${o.a.n}: ${sign(o.a.more)} of 100, chance ${f(o.chance, 3)}`);
  for (const s of sizes) row(`... on ${s}`, (o) => `${o.size[s].now}, ${o.size[s].then} of ${o.size[s].n}: ${sign(o.size[s].more)}`);
  row('(a)', (o) => yes(o.holds.a));
  row('(b) riding 5 s after the cue', (o) => `${o.b.now}, ${o.b.then}: ${sign(o.b.more)}, chance ${f(o.chanceB, 3)}`); row('(b)', (o) => yes(o.holds.b));
  row('(c) finished turns, four hands', (o) => `${o.c.now}, ${o.c.then} of ${o.c.n}: ${sign(o.c.more)}`); row('... speed at 5 s, in pairs', (o) => `${f(o.v.now, 2)}, ${f(o.v.then, 2)} m/s in ${o.v.pairs}: ${sign(100 * (o.v.then / o.v.now - 1))} %`); row('(c)', (o) => yes(o.holds.c));
  for (const [i, d] of V[0].d.entries()) row(`(d) ${d.size}, ${d.hand}`, (o) => `${o.d[i].now}, ${o.d[i].then} of ${o.d[i].n}: ${sign(o.d[i].more)}`);
  row('(d)', (o) => yes(o.holds.d)); row('**All four**', (o) => (o.all ? '**holds**' : 'no'));
  const best = V.filter((o) => o.all).sort((x, y) => y.a.more - x.a.more || x.wait - y.wait)[0]; console.log(`\n${best ? `The best press: ${name(best.wait)}` : `No press holds all four lines: ${V.map((o) => `${name(o.wait)} misses ${Object.entries(o.holds).filter(([, h]) => !h).map(([k]) => `(${k})`).join(', ')}`).join('; ')}.`}`);
  /** The gains the count doesn't rule out: those whose signs, taken away from every wave, are not beyond chance (95 of 100). */
  const range = (each) => { const m = mean(each); let lo = m, hi = m; for (let g = 0; g <= 0.6; g += 0.005) { if (signs(each.map((x) => x - (m - g))) > 0.05) lo = m - g; if (signs(each.map((x) => x - (m + g))) > 0.05) hi = m + g; } return `${sign(100 * lo, 0)} to ${sign(100 * hi, 0)}`; };
  console.log(`\nNot ruled out in (a), by the wave (95 of 100): ${V.map((o) => `${name(o.wait)} ${range(o.a.each)} of 100`).join('; ')}.`);

  console.log('\n## Who stands, and how the others end\n\n| Size | Pressed after the cue | Cues | Stood | On the own wave | On the next | Lost before the press | Nose under | Board lost | Thrown | Lay down again |\n| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |');
  for (const s of sizes) for (const w of waits) { const c = of(s), k = (h) => c.filter((o) => o.presses[w].how === h).length, st = (v) => `${v.filter((o) => o.presses[w].stood).length} of ${v.length}`; console.log(`| ${s} | ${name(w)} | ${c.length} | ${k('stood')} | ${st(c.filter((o) => o.own))} | ${st(c.filter((o) => !o.own))} | ${k('lost before the press')} | ${k('nose under')} | ${k('board lost')} | ${k('thrown')} | ${k('lay down again')} |`); }
  console.log('\n## At the press, the middle and the middle half\n\n| Size | Pressed after the cue | Board against the crest, over the ground, m/s | Through the water, m/s | Crest behind them, m | The front\'s steepest metre, degrees | Slope under the board, degrees | The cue still stands |\n| --- | --- | --- | --- | --- | --- | --- | --- |');
  for (const s of sizes) for (const w of waits) { const v = of(s).map((c) => c.presses[w]).filter((o) => o.lit !== null); console.log(`| ${s} | ${name(w)} | ${half(v.map((o) => o.against), 2)} | ${half(v.map((o) => o.through))} | ${half(v.map((o) => o.ahead))} | ${half(v.map((o) => o.steep), 0)} | ${half(v.map((o) => o.slope), 0)} | ${v.filter((o) => o.lit).length} of ${v.length} |`); }
  console.log('\n## At the stand, the middle and the middle half. The pairs: cues that stand with both presses\n\n| Size | Pressed after the cue | Stands | Ahead of the crest, m | Faster than the crest, m/s | Through the water, m/s | Further ahead than with today\'s press, m (pairs) | On more waves, on fewer | Chance |\n| --- | --- | --- | --- | --- | --- | --- | --- | --- |');
  for (const s of sizes) for (const w of waits) { const c = of(s).filter((o) => o.presses[w].stand), v = c.map((o) => o.presses[w].stand), both = c.filter((o) => o.presses[0].stand && Number.isFinite(o.presses[w].stand.ahead - o.presses[0].stand.ahead)), d = [...group(both, (o) => o.wave).values()].map((g) => mean(g.map((o) => o.presses[w].stand.ahead - o.presses[0].stand.ahead))); console.log(`| ${s} | ${name(w)} | ${v.length} | ${half(v.map((o) => o.ahead))} | ${half(v.map((o) => o.faster))} | ${half(v.map((o) => o.through))} | ${w ? `${sign(mid(both.map((o) => o.presses[w].stand.ahead - o.presses[0].stand.ahead)))} (${both.length})` : '-'} | ${w ? `${d.filter((x) => x > 0.005).length}, ${d.filter((x) => x < -0.005).length}` : '-'} | ${w ? f(signs(d), 3) : '-'} |`); }
  console.log('\n## All five hands together, by the wave they stand on\n\n| Size | Wave | Pressed after the cue | Tries | Stood | Up 3 s after the stand | 5 s | 8 s | Riding 5 s after the cue |\n| --- | --- | --- | --- | --- | --- | --- | --- | --- |');
  for (const s of sizes) for (const [k, v] of [['own', of(s).filter((c) => c.own)], ['next', of(s).filter((c) => !c.own)]]) for (const w of waits) { const t = v.flatMap((c) => c.presses[w].tries), n = (x) => t.filter((o) => o[x]).length; if (t.length) console.log(`| ${s} | ${k} | ${name(w)} | ${t.length} | ${n('stood')} | ${n('up3')} | ${n('up5')} | ${n('up8')} | ${n('ride5')} |`); }
  console.log('\n## 2, 3, 4 and 5 s after the stand: metres ahead of the crest; how high up the front (1: the crest); m/s over the ground. The middle of those still up\n\n| Size | Hands | Pressed after the cue | Stood | 2 s | 3 s | 4 s | 5 s | Finished turns |\n| --- | --- | --- | --- | --- | --- | --- | --- | --- |');
  for (const s of sizes) for (const h of hands) for (const w of waits) { const t = of(s).map((c) => c.presses[w].tries.find((o) => o.style === h)); console.log(`| ${s} | \`${h}\` | ${name(w)} | ${t.filter((o) => o.stood).length} | ${[0, 1, 2, 3].map((k) => { const v = t.map((o) => o.at[k]).filter(Boolean); return v.length ? `${f(mid(v.map((o) => o.ahead ?? NaN)))} m; ${f(mid(v.map((o) => o.high ?? NaN)), 2)}; ${f(mid(v.map((o) => o.v)))} (${v.length})` : '-'; }).join(' | ')} | ${t.filter((o) => o.turned).length} |`); }
  const why = (s, w) => [...group(of(s).flatMap((c) => c.presses[w].tries).filter((t) => t.stood && t.over <= 5), (t) => t.why)].sort((a, b) => b[1].length - a[1].length).map(([k, v]) => `${k} ${v.length}`).join(', ');
  console.log(`\n## How the rides end that end within 5 s of the stand\n`); for (const s of sizes) for (const w of waits) console.log(`- ${s}, ${name(w)}: ${why(s, w) || 'none'}`);

  console.log('\n## Added after the count: the end of the ride on the cue\'s clock. The own wave, the same cue and hands with both presses\n\n| Size | Pressed after the cue | Pairs that end while they are watched | Go on | Later than with today\'s press, s: the middle | The mean by the wave | Later on waves, earlier on | Chance |\n| --- | --- | --- | --- | --- | --- | --- | --- |');
  for (const s of sizes) for (const w of later) { const { ends: e } = beside(own, s, w); console.log(`| ${s} | ${name(w)} | ${e.pairs} | ${e.goOn} | ${sign(e.middle, 2)} | ${sign(e.mean, 2)} | ${e.more}, ${e.less} | ${f(e.chance, 3)} |`); }
  console.log('\n## Added after the count: metres ahead of the crest in the moment in which the later one stands up. The own wave, the hands `r2-1`\n\n| Size | Pressed after the cue | Pairs | Today\'s surfer, who stands already | The later one | Further, the middle | Further on waves, nearer on | Chance |\n| --- | --- | --- | --- | --- | --- | --- | --- |');
  for (const s of sizes) for (const w of later) { const { place: p } = beside(own, s, w); console.log(`| ${s} | ${name(w)} | ${p.pairs} | ${f(p.now)} | ${f(p.then)} | ${sign(p.middle, 2)} | ${p.more}, ${p.less} | ${f(p.chance, 3)} |`); }

  if (all.some((c) => c.start)) {
    console.log(`\n## Beside it: the same with the starts 6 m to either side, ${all.length} cues on ${on(all)} waves\n\n| | ${later.map(name).join(' | ')} |\n| --- | ${later.map(() => '---').join(' | ')} |`);
    const X = later.map((w) => lines(all, w)), more = (t, g) => console.log(`| ${t} | ${X.map(g).join(' | ')} |`);
    more('Stood', (o) => { const n = (w) => all.filter((c) => c.presses[w].stood).length; return `${n(0)}, ${n(o.wait)} of ${all.length}`; }); more('(a)', (o) => `${o.a.now}, ${o.a.then} of ${o.a.n}: ${sign(o.a.more)}, chance ${f(o.chance, 3)}`); for (const s of sizes) more(`... on ${s}`, (o) => `${sign(o.size[s].more)}, chance ${f(signs(o.size[s].each), 3)}`);
    more('(b)', (o) => `${o.b.now}, ${o.b.then}: ${sign(o.b.more)}, chance ${f(o.chanceB, 3)}`); more('(c) turns', (o) => `${o.c.now}, ${o.c.then}: ${sign(o.c.more)}`); more('... speed', (o) => `${sign(100 * (o.v.then / o.v.now - 1))} % in ${o.v.pairs}`); more('(d) the worst', (o) => { const d = [...o.d].sort((a, b) => a.more - b.more)[0]; return `${d.size}, ${d.hand}: ${sign(d.more)}`; }); more('Holds', (o) => (o.all ? 'all four' : `not ${Object.entries(o.holds).filter(([, h]) => !h).map(([k]) => `(${k})`).join(', ')}`));
  }
}
