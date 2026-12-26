/**
 * How far the start of a snap may be off before the turn or the landing is lost: the same numbers of the body, or with the ride's table of answers, from starts that are a little faster, turned a little further, nearer to the crest or to the white.
 *   env ADDRESS=<file> [WAVEGZ=<file.wave.gz> | SEA KEEPWAVE SWELL SEED (`exactSea.ts`)] RIDE=<jsonl>[:line] [TABLE=<table.json>] [OUT=<jsonl>] [SPEED=0.5,1,2 (percent) WAY=0.5,1,2 (degrees) AHEAD=0.05,0.1,0.2 (m) ALONG=0.05,0.1,0.2 (m)] node dist/wall-turn/startOff.mjs
 * The start is where the ride begins on the wave: until the plan takes over (from its first tick on) the game's own balance rides, and its mistakes are in these numbers too.
 */
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { answered, type Answers } from './answers';
import { exactSea } from './exactSea';
import { snapOf, told } from './snap';
import { r, rideOf, wallOf, type Any, type Ride } from './wholeRide';

exactSea(); const E = process.env, [file, which] = E.RIDE!.split(':'), lines = readFileSync(file, 'utf8').trim().split('\n').map((l) => JSON.parse(l) as Any).filter((x) => x.spec), line = lines[Number(which ?? lines.length - 1)], o = rideOf(line.spec), w = wallOf(line);
const raw = E.TABLE ? (JSON.parse(readFileSync(E.TABLE, 'utf8')) as Any) : undefined, T = raw && ({ ...raw, S: Float64Array.from(raw.S), K: Float64Array.from(raw.K), n: raw.n ?? 37 } as Answers), list = (name: string, plain: string): number[] => (E[name] ?? plain).split(',').filter(Boolean).map(Number).flatMap((x) => [-x, x]).sort((a, b) => a - b);
const off: [string, Partial<Ride['start']> & Any][] = [['as found', {}], ...list('SPEED', '0.5,1,2').map((x): [string, Any] => [`${x} % faster`, { speed: o.start.speed * (1 + x / 100) }]), ...list('WAY', '0.5,1,2').map((x): [string, Any] => [`${x} deg further round`, { heading: o.start.heading + x }]),
  ...list('AHEAD', '0.05,0.1,0.2').map((x): [string, Any] => [`${x} m further ahead`, { ahead: o.start.ahead + x }]), ...list('ALONG', '0.05,0.1,0.2').map((x): [string, Any] => [`${x} m further from the white`, { along: o.start.along + x }])];
if (E.OUT) writeFileSync(E.OUT, '');
for (const [name, change] of off) for (const [how, t] of (T ? [['alone', undefined], ['with its table', T]] : [['alone', undefined]]) as [string, Answers | undefined][]) {
  const g = answered({ ...o, start: { ...o.start, ...change } }, w, t, { soft: true, stay: 2.4 }), s = snapOf(g.rows.filter((_, k) => g.fell === undefined || g.rows[k].t < g.fell - 1e-6), g.fell);
  if (E.OUT) appendFileSync(E.OUT, `${JSON.stringify({ name, how, change, snap: s, fell: g.fell, why: g.why })}\n`); console.log(`${name.padEnd(30)} ${how.padEnd(15)} ${told(s)}${g.fell === undefined ? '' : `, falls ${r(g.fell - (s?.t ?? 0))} s after it (${g.why})`}`);
}
