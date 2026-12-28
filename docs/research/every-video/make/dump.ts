// Every example of every clip with its numbers, as the time map's program reads them, for the page. Bundle and run it in a checkout that has scripts/timing-water.ts (README.md).
import { writeFileSync } from 'node:fs';
import { middleLines, readWater } from '../../../../scripts/timing-kinds';
import { LINES_AT } from '../../../../scripts/timing-water';
import { readStored } from '../../../../scripts/timing-stored';
import type { OurWater } from '../../../../scripts/timing-water-ours';
import { KINDS, MEASURES, likelyReal } from '../../../../scripts/timing-water';
import { clockOf } from '../../../../scripts/timing-clips';
const [folder, clips, out, ...own] = process.argv.slice(2);
const mine: OurWater[] = own.flatMap((f) => readStored(f).ride.water ?? []);
const r = readWater(folder, clips || undefined, true);
writeFileSync(out, JSON.stringify({
  kinds: KINDS, measures: MEASURES,
  at: LINES_AT, ours: Object.fromEntries([...new Set(mine.map((w) => w.kind))].map((k) => [k, { n: mine.filter((w) => w.kind === k).length, lines: middleLines(mine.filter((w) => w.kind === k).map((w) => w.lines)) }])),
  examples: r.examples,
  clips: r.clips.map((c) => ({ clip: c.clip, reader: (c as { reader?: string }).reader, speed: c.speed, clock: ((k) => ({ factor: k.factor, likely: likelyReal(c.speed) && (k.factor === null || k.factor === 1) }))(clockOf(c.speed)), camera: (c as { camera?: string }).camera, cuts: c.cuts, list: c.list ?? [], moves: c.moves.map((m) => ({ move: m.move, side: (m as { side?: string }).side, words: (m as { words?: string }).words, span: ((v) => (v.length ? [Math.min(...v), Math.max(...v)] : null))(Object.entries(m.moments ?? {}).flatMap(([k, q]) => (q && Number.isFinite(q.t) && !/^A/.test(k) ? [q.t] : []))) })) })),
}));
console.log('examples', r.examples.length, 'clips', r.clips.length);
