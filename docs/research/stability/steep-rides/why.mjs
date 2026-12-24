/** What ended the rides of the surfers who go along the wave, with and without the wall: node why.mjs <run.jsonl[.gz] ...>. One cause a ride, the first of these that fits:
 *  white water: at the board (breaking strength over 0.5) at some moment of the last 0.6 s; the wall: on it at some moment of the last 0.3 s (that surfer or, without the wall, where it would have stood);
 *  first turn: down within 2.5 s after the stick goes over (within 3 s of the stand with today's hands, stick at 0.5 s); past 90 degrees: the nose more than 90 degrees off the beach at some moment of the last 1.5 s; else: something else. */
import { readRun, onWall, startOf, group, mid } from './count.mjs';

const CAUSES = ['white water', 'first turn', 'past 90 degrees', 'the wall', 'something else'], names = { 1: "the game's own start", 2: 'corner, first distance', 3: 'corner, second distance' };
export function cause({ q, I }, stickAt = 0.5) {
  const last = (s) => q.live.filter((o) => o[I.tS] >= q.end - s - 1e-6);
  if (!Number.isFinite(q.end)) return 'still riding';
  if (last(0.3).some((o) => onWall(o, I)) && q.side === 'on' && !last(0.6).some((o) => o[I.white] > 0.5)) return 'the wall';
  if (last(0.6).some((o) => o[I.white] > 0.5)) return 'white water';
  if (q.end < stickAt + 2.5) return 'first turn';
  return last(1.5).some((o) => o[I.nose] > 90) ? 'past 90 degrees' : 'something else';
}
if (process.argv[1]?.endsWith('why.mjs')) {
const all = process.argv.slice(2).filter((a) => !a.startsWith('--')).flatMap((file) => { const { surfers, I } = readRun(file); return surfers.filter((q) => q.stood && q.style.endsWith('-along')).map((q) => ({ q, I })); });
console.log(`| Start, size | Wall | Rides | ${CAUSES.join(' | ')} | end, s, middle |\n| --- | --- | --- | ${CAUSES.map(() => '---').join(' | ')} | --- |`);
for (const [, v] of group(all, ({ q }) => `${startOf(q)} ${q.size}`)) for (const side of ['off', 'on']) {
  const w = v.filter(({ q }) => q.side === side), got = w.map((o) => cause(o)); console.log(`| ${names[startOf(v[0].q)]}, ${v[0].q.size} | ${side === 'on' ? 'with' : 'without'} | ${w.length} | ${CAUSES.map((c) => got.filter((x) => x === c).length).join(' | ')} | ${mid(w.map(({ q }) => q.end)).toFixed(1)} |`);
}
if (process.argv.includes('--rides')) for (const o of all) console.log(o.q.size, o.q.sea, 'wave', o.q.wave, 'x', o.q.startX, 'out', o.q.startOut, o.q.style, o.q.side, o.q.end.toFixed(2), cause(o));
}
