/**
 * **Two runs of the stability report side by side, by the balance's own parts** (`npm run report:parts -- <old run's folder> <new run's folder>`; docs/research/stability/README.md §16).
 *
 * With `turnForce=on` the number the report calls "lowest reserve" is the turn's own bar (`src/physics/turnForce.ts`, `bar`): it shows how near the lean is to the deepest one a board of
 * that speed brings up again, and reads 0.16 at full stick by design. Laid beside a run without the switch it makes a fault of every full turn. The balance's own parts mean the same on
 * both sides: the least of the feet's margin, the grip, the knee, the posture and the flight. Without the switch the bar is that least part.
 *
 * - **Worse:** lasted 5 s and falls now; falls 0.25 s or more sooner; or stays up about as long and has its least part more than 0.10 lower. **Better:** the same the other way.
 * - Every sooner fall counts here, whatever its cause; the report's own rule (§5) takes only those of the balance. A ride that stays up longer is never worse here for a lower part.
 * - A ride is followed for 5 s on both sides: the report reads the one row some rides have after that too.
 *
 * Plain functions; `stability-parts-report.ts` reads the folders.
 */
const HOLD = 5;
const LATER = 0.25;
const DROP = 0.1;
/** The rows' times are rounded to 0.0001 s. */
const NEAR = 1e-3;

/** A run's file: `big_s1.jsonl` holds every ride of that sea, `tw-ride_snap_left.jsonl` one. */
export interface RideFile { name: string; text: string }
export type Part = 'margin' | 'grip' | 'knee' | 'posture' | 'flight';
/** One ride, read to 5 s after the stand or to the fall. `whole`: it got to either. */
export interface Read { id: string; group: string; hand: string; fell: number | null; last: number; whole: boolean; low: number; at: number; part: Part; bar: number }
/** `finished`: the files ridden to their end. `apart`: how far the bar lies from the least part at most, and on how many rows that was looked at. `switches`: the address ridden, as asked. */
export interface Side { rides: Map<string, Read>; finished: Set<string>; apart: number; rows: number; switches: Record<string, string> }

/** What a standing row says of the balance: the bar and its parts. The last two only `flows=three` has; a run from before them has the bar alone. */
export interface PartRow { res?: number; mg?: number; gr?: number; kn?: number; ps?: number; fl?: number }
interface Row extends PartRow { kind: string; tS: number; at: number; wave?: number; script?: string; switches?: Record<string, { asked: string }> }
const PARTS: readonly [Part, 'mg' | 'gr' | 'kn' | 'ps' | 'fl'][] = [['margin', 'mg'], ['grip', 'gr'], ['knee', 'kn'], ['posture', 'ps'], ['flight', 'fl']];
/** Further than this from the least part the bar is another number (`turnForce=on`); nearer, the two are rounded differently. */
const APART = 1e-3;

/** The least of a row's parts and which one it is. */
function leastPart(row: PartRow): { part: Part; value: number } {
  let least: { part: Part; value: number } = { part: 'margin', value: Infinity };
  for (const [part, key] of PARTS) if ((row[key] ?? Infinity) < least.value) least = { part, value: row[key]! };
  return least;
}

/** A ride's lowest bar and the least of its parts at its lowest, both to 0.0001. Where the bar is the least part they are one number, to the digit: every ride without `turnForce=on`. */
export interface Reserve { lowest: number | null; least?: number | null }
export function lowestOf(rows: readonly PartRow[]): { lowest: number | null; least: number | null } {
  const round = (x: number): number | null => (Number.isFinite(x) ? Number(x.toFixed(4)) : null);
  let bar = Infinity, least = Infinity, apart = false;
  for (const row of rows) {
    const { value } = leastPart(row);
    bar = Math.min(bar, row.res ?? Infinity);
    least = Math.min(least, value);
    apart ||= row.res !== undefined && value < Infinity && Math.abs(row.res - value) > APART;
  }
  return { lowest: round(bar), least: round(apart ? least : bar) };
}

/** The report's rule of the reserve (README §5), read by the least part (§16): lower or higher than the baseline's by more than 0.10. A baseline from before `least` has `lowest` alone, and there it is the same number. */
export function reserveChange(now: Reserve, base: Reserve): { lower: boolean; text: string } | undefined {
  const a = now.least ?? now.lowest, b = base.least ?? base.lowest;
  if (a === null || b === null || (a >= b - DROP && a <= b + DROP)) return undefined;
  const name = a === now.lowest && b === base.lowest ? 'lowest reserve' : 'least part';
  return { lower: a < b, text: `${name} ${a.toFixed(3)}, baseline ${b.toFixed(3)}${a < b ? ` (−${(b - a).toFixed(3)})` : ''}` };
}

/** A line of a file still being written may be half there. */
const parse = (line: string): Row | undefined => { try { return JSON.parse(line) as Row; } catch { return undefined; } };

export function readSide(files: Iterable<RideFile>): Side {
  const side: Side = { rides: new Map(), finished: new Set(), apart: 0, rows: 0, switches: {} };
  for (const { name, text } of files) {
    if (!/^(tw-|big_|med_).*\.jsonl$/.test(name) || /_twin\.jsonl$/.test(name)) continue;
    const base = name.replace(/\.jsonl$/, ''), sea = /^(big|med)_s(\d+)$/.exec(base);
    for (const line of text.split('\n')) {
      if (line.startsWith('{"kind":"done"')) side.finished.add(base);
      if (line.startsWith('{"kind":"built"')) for (const [key, { asked }] of Object.entries(parse(line)?.switches ?? {})) if (key !== 'testWave') side.switches[key] = asked;
      const row = line.startsWith('{"kind":"f"') ? parse(line) : undefined;
      if (!row) continue;
      const id = sea ? `${sea[1]}:s${sea[2]}:w${row.wave}:${row.script}` : base.replaceAll('_', ':');
      const [group, hand] = sea ? [`${sea[1]} s${sea[2]}`, row.script!] : [id.split(':')[0], id.split(':').slice(1).join(':')];
      let ride = side.rides.get(id);
      if (!ride) side.rides.set(id, ride = { id, group, hand: hand.replaceAll(':', ' '), fell: null, last: 0, whole: false, low: Infinity, at: 0, part: 'margin', bar: Infinity });
      if (row.tS > HOLD + NEAR || ride.fell !== null) continue;
      ride.last = row.tS;
      ride.whole = !row.at || row.tS >= HOLD - NEAR;
      if (!row.at) { ride.fell = row.tS; continue; }
      const { part, value } = leastPart(row);
      if (value < ride.low) Object.assign(ride, { low: value, at: row.tS, part });
      if (row.res === undefined || value === Infinity) continue;
      side.rows += 1;
      side.apart = Math.max(side.apart, Math.abs(row.res - value));
      ride.bar = Math.min(ride.bar, row.res);
    }
  }
  return side;
}

/** A ride on both sides that isn't as it was, and why. */
export interface Changed { old: Read; now: Read; why: string[] }
/** `both`: whole on both sides. `onlyOld`, `onlyNew`: stood on one side only, in a sea both have ridden to its end. `cut`: ended before 5 s without a fall in such a sea, on either side. */
export interface Compared { both: { old: Read; now: Read }[]; worse: Changed[]; better: Changed[]; onlyOld: string[]; onlyNew: string[]; cut: string[] }

const fileOf = (ride: Read): string => (/^(big|med) /.test(ride.group) ? ride.group.replace(' ', '_') : ride.id.replaceAll(':', '_'));

export function compareSides(old: Side, now: Side): Compared {
  const out: Compared = { both: [], worse: [], better: [], onlyOld: [], onlyNew: [], cut: [] };
  const ended = (ride: Read): boolean => old.finished.has(fileOf(ride)) && now.finished.has(fileOf(ride));
  for (const x of old.rides.values()) {
    const y = now.rides.get(x.id);
    if (!y) { if (ended(x)) out.onlyOld.push(x.id); continue; }
    if (!x.whole || !y.whole) { if (ended(x)) out.cut.push(x.id); continue; }
    out.both.push({ old: x, now: y });
    const later = (y.fell ?? HOLD) - (x.fell ?? HOLD), sooner = -later >= LATER - 1e-6, longer = later >= LATER - 1e-6, worse: string[] = [], better: string[] = [];
    if (x.fell === null && y.fell !== null) worse.push('lasted, falls now');
    else if (sooner) worse.push(`${(-later).toFixed(2)} s sooner`);
    if (x.fell !== null && y.fell === null) better.push('fell, lasts now');
    else if (longer) better.push(`${later.toFixed(2)} s later`);
    const parts = `least part ${x.low.toFixed(2)} to ${y.low.toFixed(2)}`;
    if (y.low < x.low - DROP && !better.length) worse.push(`${parts} (${y.part}, at ${y.at.toFixed(2)} s)`);
    if (y.low > x.low + DROP && !worse.length) better.push(parts);
    if (worse.length) out.worse.push({ old: x, now: y, why: worse });
    if (better.length) out.better.push({ old: x, now: y, why: better });
  }
  for (const y of now.rides.values()) if (!old.rides.has(y.id) && ended(y)) out.onlyNew.push(y.id);
  return out;
}

const fall = (ride: Read): string => (ride.fell === null ? 'lasts' : `falls at ${ride.fell.toFixed(2)} s`);
const table = (head: string[], rows: string[][]): string => [head, head.map(() => '---'), ...rows].map((cells) => `| ${cells.join(' | ')} |`).join('\n');

/** The page. `every`: with a table of all rides behind it. */
export function partsReport(old: Side, now: Side, every = false): string {
  const found = compareSides(old, now), { both, worse, better } = found, out: string[] = [];
  const keys = [...new Set([...Object.keys(old.switches), ...Object.keys(now.switches)])].filter((key) => old.switches[key] !== now.switches[key]);
  if (keys.length) out.push(table(['switch', 'old', 'new'], keys.map((key) => [key, old.switches[key] ?? 'not set', now.switches[key] ?? 'not set'])));
  out.push(`The bar against the least part, largest difference in a row: old side ${old.apart.toFixed(4)} (${old.rows} rows), new side ${now.apart.toFixed(4)} (${now.rows} rows).`);
  const own = ([['old', old], ['new', now]] as const).filter(([, side]) => side.apart > APART).map(([name]) => name);
  if (own.length === 1) out.push(`**On the ${own[0]} side the bar is not the least part** (\`turnForce=on\`): what the report calls "lowest reserve" can't be laid beside the other side's.`);
  const counts = (of: (ride: Read) => string): string[][] => [...new Set(both.map(({ old: x }) => of(x))), 'all'].map((name) => {
    const mine = (ride: Read): boolean => name === 'all' || of(ride) === name, pairs = both.filter(({ old: x }) => mine(x));
    return [name, pairs.length, pairs.filter(({ old: x }) => x.fell === null).length, pairs.filter(({ now: y }) => y.fell === null).length, worse.filter(({ old: x }) => mine(x)).length, better.filter(({ old: x }) => mine(x)).length].map(String);
  });
  const head = ['rides on both sides', 'last 5 s, old', 'last 5 s, new', 'worse', 'better'];
  out.push(table(['group', ...head], counts((ride) => ride.group)), table(['by the hand', ...head], counts((ride) => ride.hand)));
  for (const [title, list] of [['Worse', worse], ['Better', better]] as const) {
    out.push(`**${title}, ${list.length}:**`);
    if (list.length) out.push(table(['ride', 'old', 'new', 'why'], list.map(({ old: x, now: y, why }) => [x.id, fall(x), fall(y), why.join('; ')])));
  }
  for (const [title, ids] of [['Stood on the old side only', found.onlyOld], ['Stood on the new side only', found.onlyNew], ['Cut short on one side or both, not compared', found.cut]] as const) if (ids.length) out.push(`**${title}, ${ids.length}:** ${ids.join(', ')}.`);
  if (every) out.push(table(['ride', 'old: least part, at', 'new: least part, at', 'new: lowest bar'], both.map(({ old: x, now: y }) => [x.id, ...[x, y].map((r) => `${r.low.toFixed(3)} ${r.part}, ${r.at.toFixed(2)} s`), y.bar.toFixed(3)])));
  return out.join('\n\n');
}
