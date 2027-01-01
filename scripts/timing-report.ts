/**
 * **The time map** (`docs/research/timing/README.md`): `npm run report:timing [-- --mode full]`.
 *
 * Rides today's game (`timing-ride.ts`, one process a sea) with a player's hands, reads the moments of every move from the rides (`timing-moments.ts`) and from the owner's clips
 * (`timing-clips.ts`) by the same rules, and says how many seconds lie between them, how fast the surfer goes up the wave and how hard they push, and where ours is furthest from the real one.
 * Writes report.md, report.json, turn.svg, moves.md (one table for each kind of move, with its water: `timing-kinds.ts`) and a picture of every clip, clip-<NN>.svg. Read only: nothing here reaches the game.
 *
 *   --mode quick|full   quick: one sea a size; full: three (default quick)
 *   --b '&a=x&c='       a second list of switches, laid over today's and ridden on the same waves: a value replaces or adds a switch, an empty one takes it out
 *   --against <file>    an older report.json in the place of the second list (its rides are paired by sea, wave and hands)
 *   --rides <f,f,…>     read these stored rides in the place of riding (`film.ride.json`; `timing-stored.ts`)
 *   --reuse             read the rides already in --out      --out <folder>   (default dist/timing/<mode>)
 *   --jobs <1-4>        processes at once (default 2)        --seeds 1,2 --sizes medium,big --periods 8 --hold 8   other seas than the mode's
 *   --clips <folder>    clips from another folder            --unchecked      count clips nobody has checked too
 *   --address <file>    another list than the game's own (default: `breakline-switches` in index.html)
 *   --sets              ride the seas with their sets, as the game has them (default: without, so that the waves are those of the older reports)
 */
import './stability-location';
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, openSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PAGE_ONLY, misbuilt, withExtra, withoutSets } from './stability-address';
import { middle, readReal } from './timing-clips';
import { HANDS } from './timing-hands';
import { HOW_FEET, bestNose, legsOf, secondsToNext, type MoveName, type Row } from './timing-moments';
import { clipPicture, kindTables, middleLines, readWater, type OurSide } from './timing-kinds';
import { picture, type Legs } from './timing-picture';
import { readStored, rowsOf } from './timing-stored';
import type { OurWater } from './timing-water-ours';
import { movesIn } from './timing-tries';
import { OURS_ONLY, apartRides, gaps, linesFor, table, withUnit, titleOf, type Often, type OurMove } from './timing-table';

const argv = process.argv.slice(2);
const option = (name: string): string | undefined => { const i = argv.indexOf(`--${name}`); return i >= 0 ? argv[i + 1] : undefined; };
const flag = (name: string): boolean => argv.includes(`--${name}`);
const MODE = (option('mode') ?? 'quick') as 'quick' | 'full';
if (MODE !== 'quick' && MODE !== 'full') throw new Error(`--mode quick|full, not ${MODE}`);
const SIZES = (option('sizes') ?? 'medium,big').split(','), SEEDS = (option('seeds') ?? (MODE === 'full' ? '1,2,3' : '1')).split(',').map(Number);
/** How long each sea is watched for waves, in wave periods. The quick run is to end in ten minutes on two processes while the machine is busy. */
const PERIODS = (size: string): number => Number(option('periods') ?? (MODE === 'full' ? 12 : size === 'big' ? 5 : 7)), HOLD = Number(option('hold') ?? 8), JOBS = Math.max(1, Math.min(4, Number(option('jobs') ?? 2)));
const OUT = option('out') ?? join('dist', 'timing', MODE), FOLDER = join('docs', 'research', 'timing');
const RIDE = option('ride-bundle') ?? join(dirname(fileURLToPath(import.meta.url)), 'stability-ride.mjs');
/** Switches of today's list that only the page draws with, beside the ones the stability report knows. Any other one that a ride is not built with stops the run. */
const DRAWN: readonly string[] = [...Object.keys(PAGE_ONLY), 'backShape', 'fallView', 'foamSlide', 'duckDrawn', 'surfers', 'mediumLight', 'lightThrift', 'steadyMedium', 'poolSea', 'fallStart', 'menuLook'];

/** The game's own list of switches, as its page has it. */
export function todaysList(): string {
  const found = /name="breakline-switches"\s+content="([^"]*)"/.exec(readFileSync('index.html', 'utf8'));
  if (!found) throw new Error('index.html has no breakline-switches');
  return `?${found[1].trim().split(/\s+/).join('&')}`;
}

interface Ridden { list: 'a' | 'b'; ride: string; size: string; hand: string; rows: Row[]; way: number; stood: boolean; water?: OurWater[]; ordinary?: { height: number; kg: number } | null }
async function rideAll(address: string, second: string | null): Promise<string[]> {
  mkdirSync(OUT, { recursive: true });
  writeFileSync(join(OUT, 'list-a.txt'), `${address}\n`);
  if (second) writeFileSync(join(OUT, 'list-b.txt'), `${second}\n`);
  const jobs = SEEDS.flatMap((seed) => SIZES.map((size) => ({ seed, size, file: join(OUT, `${size}-${seed}.jsonl`) })));
  if (flag('reuse')) return jobs.map((j) => j.file).filter((f) => existsSync(f));
  // The big seas take longest: they start first.
  const queue = [...jobs].sort((a, b) => Number(b.size === 'big') - Number(a.size === 'big'));
  let failed = 0;
  await Promise.all(Array.from({ length: Math.min(JOBS, queue.length) }, async () => {
    for (let job = queue.shift(); job; job = queue.shift()) {
      const { seed, size, file } = job, began = Date.now(), log = openSync(file.replace(/\.jsonl$/, '.log'), 'w');
      const code = await new Promise<number | null>((done) => {
        spawn(process.execPath, ['--max-old-space-size=3200', RIDE], {
          env: { ...process.env, MODE: 'timing', ADDRESS: join(OUT, 'list-a.txt'), ...(second ? { ADDRESS_B: join(OUT, 'list-b.txt') } : { ADDRESS_B: '' }), EXTRA: '', SWELL: size, SEED: String(seed), PERIODS: String(PERIODS(size)), HOLD: String(HOLD), HANDS: Object.keys(HANDS).join(','), OUT: file },
          stdio: ['ignore', log, log],
        }).on('exit', done);
      });
      process.stderr.write(`  ${size}, sea ${seed}: ${code === 0 ? 'done' : `failed (${code}), see ${file.replace(/\.jsonl$/, '.log')}`} in ${((Date.now() - began) / 1000).toFixed(0)} s\n`);
      if (code !== 0) failed += 1;
    }
  }));
  if (failed) { process.stderr.write(`${failed} seas failed; no report\n`); process.exit(2); }
  return jobs.map((j) => j.file);
}
function readRides(files: readonly string[]): Ridden[] {
  const out: Ridden[] = [];
  for (const file of files) {
    let columns: string[] | undefined, sea = '', size = '';
    for (const line of readFileSync(file, 'utf8').split('\n').filter(Boolean)) {
      const d = JSON.parse(line);
      if (d.kind === 'built') {
        const wrong = misbuilt(d.switches).filter(([key]) => !DRAWN.includes(key));
        if (wrong.length) { process.stderr.write(`refused: the rides are not built with ${wrong.map(([k, v]) => `${k}=${v.asked} (${v.built})`).join(', ')}\n`); process.exit(2); }
      } else if (d.kind === 'sea') { columns = d.columns; size = d.swell; sea = `${d.swell}-${d.seed}`; }
      else if (d.kind === 'ride') out.push({ list: d.list, ride: `${sea}-w${d.wave}-${d.hand}`, size, hand: d.hand, rows: rowsOf({ way: d.way, columns, rows: d.rows }), way: d.way, stood: d.stand !== null, water: d.water, ordinary: d.ordinary });
    }
  }
  return out;
}

const round = (x: number | null): number | null => (x === null || !Number.isFinite(x) ? null : Math.round(x * 1e4) / 1e4);
const LEGS_AT = Array.from({ length: 45 }, (_, i) => Math.round((-1.2 + i * 0.05) * 100) / 100);
function movesOf(r: Ridden): { moves: OurMove[]; legs: Legs[]; gapsBetween: number[] } {
  const all = movesIn(r.rows, r.way, r.hand);
  const t0 = r.rows.find((q) => q.phase === 'standing')?.t ?? r.rows[0]?.t ?? 0, tops = all.filter((m) => m.move === 'bottom-top' && m.moments.T1);
  const legs = tops.map((m) => {
    const standing = r.rows.filter((q) => q.phase === 'standing');
    return { at: LEGS_AT, m: LEGS_AT.map((s) => { const t = m.moments.T1!.t + s, near = standing.filter((q) => Math.abs(q.t - t) <= 0.02)[0]; return near ? legsOf(near) : Number.NaN; }) };
  });
  return {
    legs, gapsBetween: secondsToNext(tops),
    moves: all.map((m) => ({ ...m, list: r.list, ride: r.ride, size: r.size, moments: Object.fromEntries(Object.entries(m.moments).map(([k, v]) => [k, v && { t: round(v.t - t0)!, ...(v.angle === undefined ? {} : { angle: round(v.angle)! }) }])), measures: Object.fromEntries(Object.entries(m.measures).map(([k, v]) => [k, round(v)])) })),
  };
}
function oftenIn(rides: readonly Ridden[], moves: readonly OurMove[], list: 'a' | 'b'): Often[] {
  const tried = (which: (hand: string) => boolean): Ridden[] => rides.filter((r) => r.list === list && r.stood && which(r.hand)), did = (rows: readonly Ridden[], ok: (m: OurMove) => boolean): number => rows.filter((r) => moves.some((m) => m.list === list && m.ride === r.ride && ok(m))).length;
  const top = tried((h) => h.startsWith('top')), back = tried((h) => h === 'back'), pump = tried((h) => h === 'pump'), stand = tried((h) => h === 'stand' || h === 'own');
  return [
    { move: 'bottom-top' as const, words: 'The nose comes 20 or more up, after a climb of 0.4 m or more', did: did(top, (m) => m.move === 'bottom-top'), of: top.length },
    { move: 'bottom-top' as const, words: 'It gets to its highest and turns down again before a fall', did: did(top, (m) => m.move === 'bottom-top' && !!m.moments.T1), of: top.length },
    { move: 'bottom-top' as const, words: 'The whole turn at the top, on to 45 below', did: did(top, (m) => m.move === 'bottom-top' && !!m.moments.T5), of: top.length },
    { move: 'cutback' as const, words: 'The turn back until the nose points at the white water', did: did(back, (m) => m.move === 'cutback' && !!m.moments.K2), of: back.length },
    { move: 'pump' as const, words: 'A pump\'s whole stroke', did: did(pump, (m) => m.move === 'pump'), of: pump.length },
    { move: 'stand-up' as const, words: 'Still on their feet two seconds after the stand, with no turn', did: stand.filter((r) => { const on = r.rows.filter((q) => q.phase === 'standing'); return on.length > 0 && on[on.length - 1].t - on[0].t >= 2; }).length, of: stand.length },
  ].filter((o) => o.of > 0);
}

async function main(): Promise<void> {
  const own = option('address') ? readFileSync(option('address')!, 'utf8').trim() : todaysList(), base = flag('sets') ? own : withoutSets(own), b = option('b'), second = b === undefined ? null : b ? withExtra(base, b) : base, older = option('against'), stored = option('rides')?.split(',');
  if (older && second) throw new Error('--b or --against, not both');
  mkdirSync(OUT, { recursive: true });
  const rides: Ridden[] = stored ? stored.map((file) => { const { ride, rows } = readStored(file); return { list: 'a', ride: basename(file) === 'film.ride.json' ? basename(dirname(file)) : basename(file, '.json'), size: 'stored', hand: 'stored', rows, way: ride.way, stood: true, water: ride.water }; }) : readRides(await rideAll(base, second));
  const read = rides.map(movesOf), moves = read.flatMap((r) => r.moves), real = readReal(FOLDER, option('clips'), flag('unchecked')), with2 = !!second || !!older;
  const legs = { a: read.flatMap((r, i) => (rides[i].list === 'a' ? r.legs : [])), b: read.flatMap((r, i) => (rides[i].list === 'b' ? r.legs : [])) };
  const often = { a: oftenIn(rides, moves, 'a'), b: oftenIn(rides, moves, 'b') };
  if (older) {
    const was = JSON.parse(readFileSync(older, 'utf8')) as { moves: OurMove[]; often: { a: Often[] }; legs?: Legs[] };
    moves.push(...was.moves.filter((m) => m.list === 'a').map((m) => ({ ...m, list: 'b' as const }))); often.b = was.often.a; legs.b = (was.legs ?? []).map((l) => ({ at: l.at, m: l.m.map((x) => x ?? Number.NaN) }));
  }
  const lines = linesFor({ clips: real.moves, published: real.published, older: real.older, ours: moves }), three = gaps(lines, often.a), waves = (list: string): number => new Set(rides.filter((r) => r.list === list).map((r) => r.ride.replace(/-w(\d+)-.*/, '-w$1'))).size;
  const say = (o: Often, i: number): string => `- ${o.words}: **${o.did} of ${o.of}** tries${with2 && often.b[i] ? `; the other list ${often.b[i].did} of ${often.b[i].of}` : ''}.`;
  const best = rides.filter((r) => r.list === 'a' && r.hand.startsWith('top') && r.stood).map((r) => bestNose(r.rows, r.way, 0.6)).filter((x): x is number => x !== null);
  const md: string[] = ['# The time map', '', stored ? `Ours: ${rides.length} stored rides (${rides.map((r) => r.ride).join(', ')}).` : `Ours: today's game on the Canyon, ${SIZES.join(' and ')}, ${SEEDS.length} ${SEEDS.length === 1 ? 'sea' : 'seas'} each; ${waves('a')} waves caught, ${rides.filter((r) => r.list === 'a').length} rides, every wave with the same ${Object.keys(HANDS).length} hands.`];
  if (base !== own) md.push('Ridden without the sets (`seaSets`), which only change which waves come: these are the waves of the older reports.');
  if (second) md.push(`The other list: ${b ? `today's with \`${b}\`` : 'today\'s own again'}.`); if (older) md.push(`The other list: \`${basename(dirname(older))}/${basename(older)}\`.`);
  md.push(`Real: ${real.clips.map((c) => `clip ${c.clip} (${c.clock.factor === null ? 'no seconds: ' : ''}${c.clock.how})`).join('; ') || 'no checked clip'}.${flag('unchecked') ? ' **Some of these clips nobody has checked.**' : ''}${real.waiting.length ? ` Waiting: ${real.waiting.map((w) => `${w.file} (${w.why})`).join(', ')}.` : ''}`, '',
    'Every cell: **middle** (from the lowest to the highest; with ten or more, from the tenth to the ninetieth of a hundred; how many). ° read once from the clip, not looked at again; ² from our older notes, not read again at the source.', '');
  const change = (which: MoveName): string[] => {
    if (!with2) return [];
    const all = apartRides(moves).filter((d) => d.move === which), other = all.filter((d) => d.same < d.pairs);
    // The six that moved most, against today's own size, in the table's words.
    const tell = other.flatMap((d) => { const line = lines.find((l) => l.move === which && l.key === d.key); return line?.ours && !OURS_ONLY.has(d.key) ? [{ d, line, by: Math.abs(d.middle) / Math.max(0.05, Math.abs(line.ours.middle)) }] : []; }).sort((p, q) => q.by - p.by).slice(0, 6);
    return [all.length === 0 ? (moves.some((m) => m.move === which) ? 'No ride of the one list has its like in the other here.' : 'Neither list has one.') : other.length === 0 ? `**No difference** in any number of the ${Math.max(...all.map((d) => d.pairs))} pairs of the same wave and hands.` : `Ride by ride (the same wave and hands), the other list less today: ${tell.length ? '' : 'only numbers of the last table differ.'}`, ...tell.map(({ d, line }) => `- ${line.words}: ${d.middle > 0 ? '+' : ''}${withUnit(d.middle, line.unit)} in the middle (${d.pairs - d.same} of ${d.pairs} pairs differ)`), ''];
  };
  for (const move of ['bottom-top', 'from-above', 'stand-up', 'cutback', 'pump'] as const) {
    const n = moves.filter((m) => m.move === move && m.list === 'a'), by = [...new Set(n.map((m) => m.size))].map((size) => `${size} ${n.filter((m) => m.size === size).length}`).join(', '), have = (l: (typeof lines)[number]): boolean => !!(l.real || l.sensors.length || l.ours || l.other || l.older);
    md.push(`## ${titleOf(move)}`, '', ...often.a.map((o, i) => (o.move === move ? say(o, i) : '')).filter(Boolean));
    if (move === 'bottom-top' && best.length) md.push(`- The highest the nose got in those tries: **${middle(best).toFixed(0)}** degrees in the middle, ${Math.max(...best).toFixed(0)} at the most.`);
    if (move !== 'from-above' || n.length) md.push(`- Ours below: ${n.length} ${move === 'pump' ? 'stroke' : move === 'stand-up' ? 'time' : 'turn'}${n.length === 1 ? '' : 's'}${by ? ` (${by})` : ''}.`);
    if (move === 'stand-up' && !stored) md.push('- The hands and the feet are the drawing\'s fixed times, the same on every wave; only the deepest crouch and the way up from it are the riding body\'s.');
    if (move === 'pump' && !stored) md.push('- The hand sets this rhythm: R2 half a second on, half a second off.');
    md.push('');
    if (move !== 'from-above') md.push(...table(lines, (l) => l.move === move && l.unit === 's' && l.key.includes('-') && have(l), with2), '');
    if (move === 'bottom-top') {
      const next = read.flatMap((r) => r.gapsBetween);
      md.push(`From the end of one such turn to the beginning of the next low turn: ours ${next.length ? `${middle(next).toFixed(2)} s (${next.length})` : 'never two in one ride'}. In the clips, between their moves:`, '', ...real.clips.flatMap((c) => c.between.map((x) => `- clip ${c.clip}: ${x.seconds.toFixed(1)} s, ${x.what}`)), ''); 
      md.push('**Speed and push** (up and down only: that is all a clip from the beach shows)', '', ...table(lines, (l) => l.move === move && !(l.unit === 's' && l.key.includes('-') && !l.key.startsWith('up')) && !OURS_ONLY.has(l.key) && have(l), with2, 'what'), '');
      const hang = lines.find((l) => l.key === 'seenT5')!, space = lines.find((l) => l.key === 'hangT5')!;
      if (hang.real) md.push(`${HOW_FEET}${space.ours ? ` Ours in space, with the nose 45 below: ${space.ours.middle.toFixed(0)} degrees (${space.ours.low.toFixed(0)} to ${space.ours.high.toFixed(0)}; ${space.ours.n}).` : ''}`, '');
    }
    if (move === 'from-above') {
      const get = (key: string): (typeof lines)[number] => lines.find((l) => l.move === move && l.key === key)!;
      for (const [key, words] of [['low', 'The low turn'], ['top', 'The turn at the top']] as const) {
        const deg = get(`${key}Deg`), sec = get(`${key}Sec`), part = (d: number | undefined, t: number | undefined): string => (d === undefined ? 'never' : `**${d.toFixed(0)} degrees${t === undefined ? '**, never finished' : ` in ${t.toFixed(2)} s**`}`);
        md.push(`- ${words}: real ${part(deg.sensors[0]?.value, sec.sensors[0]?.value)}, ours ${part(deg.ours?.middle, sec.ours?.middle)}.`);
      }
      const cutBy = (side: 'low' | 'top'): string => { const all = moves.filter((m) => m.move === move && m.list === 'a' && typeof m.measures[`${side}Deg`] === 'number'), cut = all.filter((m) => typeof m.measures[`${side}Sec`] !== 'number'); return `${cut.length} of ${all.length}${cut.length ? ` (after ${middle(cut.map((m) => m.measures[`${side}Deg`] as number)).toFixed(0)} degrees in the middle)` : ''}`; };
      md.push(`- Only finished turns are counted here. A fall or the ride's end cut off ${cutBy('low')} of our low turns and ${cutBy('top')} of our turns at the top.`);
      if (!stored) md.push('- How far the low turn goes is the hand\'s: it lets go 45 or 20 degrees before the board points along the wave. How fast it goes is the game\'s.');
      md.push('- The low turn ends, and the turn at the top begins, where the nose stops coming round toward the wave.', '');
    }
    if (move === 'from-above') md.push(...table(lines, (l) => l.move === move && !OURS_ONLY.has(l.key) && have(l), with2, 'what'), '');
    if (move === 'pump') md.push(...table(lines, (l) => l.move === move && l.key === 'depth' && have(l), with2, 'what'), '');
    md.push(...change(move));
  }
  md.push('## Only our rides can tell', '', 'No clip from the beach shows these: the water\'s own speed, what goes toward the beach, what the feet carry in all directions together.', '', ...table(lines.map((l) => ({ ...l, real: null, sensors: [], older: null })), (l) => OURS_ONLY.has(l.key) && !!(l.ours || l.other), with2, 'what'), '');
  md.push('## The three biggest gaps', '', ...(three.length ? three.map((g, i) => `${i + 1}. ${g}`) : ['None that three of our rides and a checked clip can show.']), '');
  writeFileSync(join(OUT, 'report.md'), md.join('\n'));
  writeFileSync(join(OUT, 'report.json'), `${JSON.stringify({ lists: { a: stored ? null : base, b: second }, seas: stored ? stored.map((f) => basename(dirname(f))) : SEEDS.flatMap((s) => SIZES.map((z) => `${z}-${s}`)), periods: Object.fromEntries(SIZES.map((size) => [size, PERIODS(size)])), hold: HOLD, often, gaps: three, lines, moves, legs: legs.a.map((l) => ({ at: l.at, m: l.m.map(round) })) })}\n`);
  const top = often.a.filter((o) => o.move === 'bottom-top')[1];
  writeFileSync(join(OUT, 'turn.svg'), picture({ clips: real.moves, published: real.published, older: real.older, ours: moves, legs, tries: { did: top?.did ?? 0, of: top?.of ?? 0 }, other: with2 ? 'the other list' : null }));
  // Every kind of move with its water, and every clip's picture. Our best snaps, stored with their water, stand beside today's game.
  const water = readWater(FOLDER, option('clips'), flag('unchecked')), known = join(FOLDER, 'known'), snaps = readdirSync(known).filter((f) => f.endsWith('.json')).map((f) => ({ f, ride: readStored(join(known, f)).ride })).filter((q) => q.ride.water), today = rides.filter((r) => r.list === 'a').flatMap((r) => r.water ?? []);
  const sides: OurSide[] = [{ name: stored ? 'our test snaps (not in the game yet)' : 'ours today', note: stored ? rides.map((r) => r.ride).join(', ') : `${SIZES.join(' and ')}, ${SEEDS.length === 1 ? 'sea' : 'seas'} ${SEEDS.join(', ')}, a player's hands`, water: today }, ...(second ? [{ name: 'the other list', note: b || 'today\'s own again', water: rides.filter((r) => r.list === 'b').flatMap((r) => r.water ?? []) }] : []), ...(snaps.length && !stored ? [{ name: 'our test snaps (not in the game yet)', note: snaps.map((q) => q.f.replace(/\.json$/, '')).join(', '), water: snaps.flatMap((q) => q.ride.water!.filter((w) => w.kind === 'top')) }] : [])];
  writeFileSync(join(OUT, 'moves.md'), `${kindTables({ examples: water.examples, clips: water.clips, ours: sides, ordinary: { real: water.ordinary, ours: rides.filter((r) => r.list === 'a').flatMap((r) => (r.ordinary ? [r.ordinary] : [])) } }).join('\n')}\n`);
  for (const clip of new Set(water.examples.map((e) => e.clip))) {
    const svg = clipPicture(water.examples.filter((e) => e.clip === clip), (kind) => { const best = kind === 'top' && sides.length > 1 ? sides[sides.length - 1] : sides[0], own = best.water.filter((w) => w.kind === kind); return { lines: middleLines(own.map((w) => w.lines)), words: best === sides[0] && !stored ? `ours: the middle of ${own.length} in today's game` : `ours: ${own.length} test snaps, not in the game yet` }; });
    if (svg) writeFileSync(join(OUT, `clip-${String(clip).padStart(2, '0')}.svg`), svg);
  }
  console.log(md.join('\n')); process.stderr.write(`\nwritten: ${join(OUT, 'report.md')}, report.json, turn.svg, moves.md, clip-*.svg\n`);
}
await main();
