// node tilt.mjs <files of swap/tilt.ts>: how the falls go with the board's roll at the stand, and the line of "The board's tilt at the stand" (DESIGN.md): a tilted and a level start trade their roll and its rate.
import { readFileSync } from 'node:fs';
const seas = { big: [], medium: [] };
for (const file of process.argv.slice(2)) {
  const [, swell, seed] = file.match(/(big|medium)_s(\d+)/), list = readFileSync(file, 'utf8').split('\n').slice(0, -1).map((l) => JSON.parse(l));
  if (list.at(-1)?.kind !== 'end') { console.log(`not finished, left out: ${swell} ${seed}`); continue; }
  seas[swell].push({ seed: +seed, rides: list.filter((l) => l.kind === 'ride') });
}
const down = (r, by) => r.fall !== null && r.fall <= by;
for (const [swell, all] of Object.entries(seas)) {
  if (!all.length) continue;
  console.log(`\n${swell}: seas ${all.map((s) => s.seed).sort((a, b) => a - b).join(', ')}`);
  for (const body of ['N', 'T']) {
    const plain = all.flatMap(({ rides }) => rides.filter((r) => r.arm === 'plain' && r.body === body));
    const of = (from, to) => { const g = plain.filter((r) => Math.abs(r.roll) >= from && Math.abs(r.roll) < to); return `${g.filter((r) => down(r, 2)).length} of ${g.length}`; };
    console.log(`  ${body === 'N' ? 'the living body' : "today's surfer"}, down by 2 s with a roll under 1.5: ${of(0, 1.5)}, to 3: ${of(1.5, 3)}, to 6: ${of(3, 6)}, more: ${of(6, 99)}`);
  }
  for (const by of [2, 5]) for (const body of ['N', 'T']) for (const arm of ['r', 'cr']) for (const partner of ['other', 'near']) {
    const pairs = [];
    for (const { seed, rides } of all) {
      const plain = new Map(rides.filter((r) => r.arm === 'plain').map((r) => [`${r.wave}|${r.near}${r.body}|${r.d}`, r]));
      const swapped = new Map(rides.filter((r) => r.arm === arm && r.with === partner).map((r) => [`${r.was}|${r.wave}|${r.near}${r.body}|${r.from}|${r.d}`, r]));
      for (const t of rides.filter((r) => r.arm === arm && r.with === partner && r.was === 'tilted' && r.body === body)) {
        const me = `${t.near}${t.body}`, l = swapped.get(`level|${t.wave}|${t.from}|${me}|${t.d}`), a = plain.get(`${t.wave}|${me}|${t.d}`), b = plain.get(`${t.wave}|${t.from}|${t.d}`);
        if (l && a && b) pairs.push({ start: `${seed}/${t.wave}/${t.near}`, wave: `${seed}/${t.wave}`, a, b, t, l });
      }
    }
    if (!pairs.length) continue;
    const kinds = { both: 0, tiltedOnly: 0, levelOnly: 0, none: 0 };
    for (const p of pairs) kinds[down(p.a, by) ? (down(p.b, by) ? 'both' : 'tiltedOnly') : down(p.b, by) ? 'levelOnly' : 'none'] += 1;
    const count = pairs.filter((p) => down(p.a, by) && !down(p.b, by)), cured = count.filter((p) => !down(p.t, by)), thrown = count.filter((p) => down(p.l, by)), uniq = (k) => new Set(count.map((p) => p[k])).size;
    console.log(`  down by ${by} s, ${body === 'N' ? 'living' : 'today'}, ${arm}, partner ${partner}: ${pairs.length} pairs, only the tilted one down ${kinds.tiltedOnly}, only the level one ${kinds.levelOnly}, both ${kinds.both}, none ${kinds.none}`
      + ` | of the ${count.length} (${uniq('start')} starts, ${uniq('wave')} waves): the tilted one stays up with the level roll ${cured.length}, the level one falls with the tilted roll ${thrown.length}`);
  }
}
