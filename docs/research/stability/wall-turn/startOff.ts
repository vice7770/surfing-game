/**
 * How far the start of a snap may be off before the turn or the landing is lost: the same numbers of the body, or with the ride's table of answers, from starts that are a little faster, turned a little further, nearer to the crest or to the white.
 *   env ADDRESS=<file> [WAVEGZ=<file.wave.gz> | SEA KEEPWAVE SWELL SEED (`exactSea.ts`)] RIDE=<jsonl>[:line] [TABLE=<table.json>] [OUT=<jsonl>] [SPEED=0.5,1,2 (percent) WAY=0.5,1,2 (degrees) AHEAD=0.05,0.1,0.2 (m) ALONG=0.05,0.1,0.2 (m)] node dist/wall-turn/startOff.mjs
 *   CAUSES=1: one cause at a time, ten rides each up to SPEED (1 percent), WAY (1 degree), ALONG (0.1 m), LATE (the body's numbers so many ticks late or soon, 1), AHEAD (0.1 m), and the first four at once within a third of each; told as "stands of tried". With SMALL=1 only 0.1 mm, 1 mm and 1 cm aside, six rides each. EACH: the shares of the amount.
 * With WAKES or WOKEN (`answers.ts`) OUT tells for each ride also every moment at which the feet carried weight again, and tick by tick after the highest nose the lean, the deck, the balance left and the load.
 * STAY=<s after the highest nose the rides are watched to, 2.4>.
 * The start is where the ride begins on the wave: until the plan takes over (from its first tick on) the game's own balance rides, and its mistakes are in these numbers too.
 */
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { WOKE, answered, type Answers } from './answers';
import { exactSea } from './exactSea';
import { snapOf, told } from './snap';
import { r, rideOf, wallOf, type Any, type Ride } from './wholeRide';

exactSea(); const E = process.env, STAY = Number(E.STAY ?? 2.4), [file, which] = E.RIDE!.split(':'), lines = readFileSync(file, 'utf8').trim().split('\n').map((l) => JSON.parse(l) as Any).filter((x) => x.spec), line = lines[Number(which ?? lines.length - 1)], o = rideOf(line.spec), w = wallOf(line);
const raw = E.TABLE ? (JSON.parse(readFileSync(E.TABLE, 'utf8')) as Any) : undefined, T = raw && ({ ...raw, S: Float64Array.from(raw.S), K: Float64Array.from(raw.K), n: raw.n ?? 37 } as Answers), list = (name: string, plain: string): number[] => (E[name] ?? plain).split(',').filter(Boolean).map(Number).flatMap((x) => [-x, x]).sort((a, b) => a - b);
const off: [string, Partial<Ride['start']> & Any][] = [['as found', {}], ...list('SPEED', '0.5,1,2').map((x): [string, Any] => [`${x} % faster`, { speed: o.start.speed * (1 + x / 100) }]), ...list('WAY', '0.5,1,2').map((x): [string, Any] => [`${x} deg further round`, { heading: o.start.heading + x }]),
  ...list('AHEAD', '0.05,0.1,0.2').map((x): [string, Any] => [`${x} m further ahead`, { ahead: o.start.ahead + x }]), ...list('ALONG', '0.05,0.1,0.2').map((x): [string, Any] => [`${x} m further from the white`, { along: o.start.along + x }])];
/** The body's numbers `f` ticks later than found (less than 0: sooner), between two ticks in between. */
const later = (plan: Any, f: number): Any => Object.fromEntries(Object.entries(plan).map(([k, l]) => [k, Array.isArray(l) ? (l as number[]).map((_, j) => { const u = Math.max(0, Math.min(l.length - 1, j - f)), a = Math.floor(u), b = Math.min(l.length - 1, a + 1); return l[a] + (l[b] - l[a]) * (u - a); }) : l]));
/** `CAUSES=1`: one cause at a time, ten rides each, spread evenly up to its whole amount to both sides; then all at once, `ALL` rides (24), each cause anywhere within a third of its amount. Told as "stands of tried". */
if (E.CAUSES) {
  type Off = { speed?: number; heading?: number; along?: number; ahead?: number; step?: number }; const { start } = o, amount: Required<Off> = { speed: Number(E.SPEED ?? 1), heading: Number(E.WAY ?? 1), along: Number(E.ALONG ?? 0.1), ahead: Number(E.AHEAD ?? 0.1), step: Number(E.LATE ?? 1) };
  const put = (x: Off): Ride => ({ ...o, start: { ...start, speed: start.speed * (1 + ((x.speed ?? 0) * amount.speed) / 100), heading: start.heading + (x.heading ?? 0) * amount.heading, along: (start as Any).along + (x.along ?? 0) * amount.along, ahead: start.ahead + (x.ahead ?? 0) * amount.ahead } as Any, plan: x.step ? (later(o.plan, x.step * amount.step) as Ride['plan']) : o.plan });
  let seed = 7; const even = (): number => { seed = (seed + 0x6d2b79f5) >>> 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const each = (E.EACH ?? '-1,-0.8,-0.6,-0.4,-0.2,0.2,0.4,0.6,0.8,1').split(',').map(Number), third = (): number => (2 * even() - 1) / 3, named: [string, Off[]][] = [['as found', [{}]], [`${amount.speed} % of the speed`, each.map((x) => ({ speed: x }))], [`${amount.heading} deg of the way`, each.map((x) => ({ heading: x }))], [`${amount.along} m along the wave`, each.map((x) => ({ along: x }))], [`the hand ${amount.step} step late or soon`, each.map((x) => ({ step: x }))],
    ['these four at once, a third of each', Array.from({ length: Number(E.ALL ?? 24) }, () => ({ speed: third(), heading: third(), along: third(), step: third() }))], [`${amount.ahead} m from the crest`, each.map((x) => ({ ahead: x }))]];
  // `SMALL=1`: only the board a hair aside: 0.1 mm, 1 mm and 1 cm along the wave, across it and both, each to both sides (the coordinator, 26 December, 13:00 UTC: only a ride that bears these has landed).
  if (E.SMALL) named.splice(0, named.length, ['as found', [{}]], ...[0.0001, 0.001, 0.01].map((m): [string, Off[]] => [`${m * 1000} mm aside`, ([[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1]] as const).map(([a, b]) => ({ along: (a * m) / amount.along, ahead: (b * m) / amount.ahead }))]));
  if (E.OUT) writeFileSync(E.OUT, '');
  for (const [name, list] of named) for (const [how, t] of (T ? [['alone', undefined], ['with its table', T]] : [['alone', undefined]]) as [string, Answers | undefined][]) {
    let stands = 0, turns = 0; const said: string[] = [];
    for (const x of list) { WOKE.length = 0; const g = answered(put(x), w, t, { soft: true, stay: STAY }), s = snapOf(g.rows.filter((_, k) => g.fell === undefined || g.rows[k].t < g.fell - 1e-6), g.fell), up = !!s && s.up >= 2, turn = !!s && s.ok[1] && s.ok[2] && s.ok[4]; if (up) stands += 1; if (turn) turns += 1; said.push(`${s?.nose ?? '-'}/${s?.to45 ?? '-'}/${s?.up ?? '-'}`); if (E.OUT) appendFileSync(E.OUT, `${JSON.stringify({ name, how, x, snap: s, fell: g.fell, why: g.why, ...(process.env.WAKES || process.env.WOKEN ? { woke: WOKE.filter((q) => q.t > (s?.t ?? 0) && q.t < (s?.t ?? 0) + 2), after: g.rows.filter((q) => q.t >= (s?.t ?? 0)).map((q) => [r(q.t - (s?.t ?? 0), 3), r(q.lean, 1), r(q.deck, 1), r(q.left, 3), r(q.load, 2)]) } : {}) })}\n`); }
    console.log(`${name.padEnd(38)} ${how.padEnd(15)} stands ${stands} of ${list.length}, the turn (lines 2, 3, 5) ${turns} of ${list.length} | nose/45 below after/stands: ${said.join(' ')}`);
  }
  process.exit(0);
}
if (E.OUT) writeFileSync(E.OUT, '');
for (const [name, change] of off) for (const [how, t] of (T ? [['alone', undefined], ['with its table', T]] : [['alone', undefined]]) as [string, Answers | undefined][]) {
  const g = answered({ ...o, start: { ...o.start, ...change } }, w, t, { soft: true, stay: STAY }), s = snapOf(g.rows.filter((_, k) => g.fell === undefined || g.rows[k].t < g.fell - 1e-6), g.fell);
  if (E.OUT) appendFileSync(E.OUT, `${JSON.stringify({ name, how, change, snap: s, fell: g.fell, why: g.why })}\n`); console.log(`${name.padEnd(30)} ${how.padEnd(15)} ${told(s)}${g.fell === undefined ? '' : `, falls ${r(g.fell - (s?.t ?? 0))} s after it (${g.why})`}`);
}
