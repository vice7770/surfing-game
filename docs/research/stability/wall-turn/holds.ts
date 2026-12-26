/**
 * What holds a ride after its highest nose, and what a hand has to know for it. The board starts a hair aside; how far that ride then goes away from the found one is told at some moments (the board's place in cm, the way the nose points and
 * the line from the feet to the body in degrees), with the body's numbers alone, with a table of answers, and with a table from which some of what is felt was left out.
 *   env ADDRESS=<file> [WAVEGZ=<file.wave.gz> | SEA KEEPWAVE SWELL SEED (`exactSea.ts`)] RIDE=<jsonl>[:line] TABLES=<table.json>[,…] [SIZES=0.0001,0.001,0.01 (m)] [TIMES=0,0.2,0.4,0.6,0.8,1,1.5,2] [KNOWS=1 (every kind of thing left out once, and each alone)] [STILL=1] node dist/wall-turn/holds.mjs
 */
import { readFileSync } from 'node:fs';
import { ALL, Z, answered, type Answers } from './answers';
import { exactSea } from './exactSea';
import { snapOf, told } from './snap';
import { r, rideOf, wallOf, type Any, type Ride } from './wholeRide';
import type { Row } from '../../../../scripts/vertical-turn-free';

exactSea(); const E = process.env, [file, which] = E.RIDE!.split(':'), lines = readFileSync(file, 'utf8').trim().split('\n').map((l) => JSON.parse(l) as Any).filter((x) => x.spec), line = lines[Number(which ?? lines.length - 1)], o = rideOf(line.spec), w = wallOf(line), nums = (name: string, plain: string): number[] => (E[name] ?? plain).split(',').map(Number);
const tables = (E.TABLES ?? '').split(',').filter(Boolean).map((f): [string, Answers] => { const raw = JSON.parse(readFileSync(f, 'utf8')) as Any; return [f.replace(/^.*\//, '').replace('.table.json', ''), { ...raw, S: Float64Array.from(raw.S), K: Float64Array.from(raw.K), n: raw.n ?? Z } as Answers]; }), sizes = nums('SIZES', '0.0001,0.001,0.01'), times = nums('TIMES', '0,0.2,0.4,0.6,0.8,1,1.5,2');
/** What is felt, by kinds: a hand that lacks one of them doesn't look at it at all. */
const KINDS: Record<string, string[]> = { "the board's lie": ['pitch', 'yaw', 'roll'], "the board's turning": ['turnX', 'turnY', 'turnZ'], 'where the body is': ['bodyX', 'bodyY', 'bodyZ'], 'how the body moves': ['bodyVx', 'bodyVy', 'bodyVz'], 'the way through the water': ['waySide', 'wayUp', 'wayOn'], 'the weight on the feet': ['load', 'pushX', 'pushY', 'pushZ'], 'the place on the wall': ['along', 'up', 'ahead'],
  'its own muscles': ['swing', 'swingRate', 'twist', 'twistRate', 'ankleRest', 'swingTold', 'twistTold', 'legRest', 'pitchRest', 'soon', 'later', 'hip', 'hipRate', 'hipTold', 'legRate'] };
const less = (T: Answers, gone: (name: string) => boolean): Answers => { const K = T.K.slice(); for (let i = 0; i < K.length; i += 1) { const l = i % T.n; if (l < Z && gone(ALL[l][0])) K[i] = 0; } return { ...T, K }; };
const ways = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1]], put = (m: number, [a, b]: number[]): Ride => ({ ...o, start: { ...o.start, along: (o.start as Any).along + a * m, ahead: o.start.ahead + b * m } as Any }), ride = (x: Ride, T?: Answers): { rows: Row[]; fell?: number; why: string } => answered(x, w, T, { soft: true, stay: 2.4, still: !!E.STILL });
const found = ride(o), s0 = snapOf(found.rows, found.fell)!, high = 1.9; console.log(`the ride as found: ${told(s0)}${found.fell === undefined ? '' : `, falls ${r(found.fell - s0.t)} s after it (${found.why})`}`);
const DEG = 180 / Math.PI, angle = (a: number[], b: number[]): number => Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]))) * DEG, middle = (l: number[]): number => { const x = [...l].sort((a, b) => a - b); return x.length ? x[Math.floor(x.length / 2)] : NaN; };
function show(name: string, T?: Answers): void {
  for (const m of sizes) {
    const all = ways.map((d) => { const g = ride(put(m, d), T), s = snapOf(g.rows.filter((_, k) => g.fell === undefined || g.rows[k].t < g.fell - 1e-6), g.fell); return { g, up: s && s.t > s0.t - 0.4 && s.t < s0.t + 0.4 ? s.up : 0, turn: !!s && s.ok[1] && s.ok[2] && s.ok[4] }; });
    // Told while the fall hasn't begun: the middle one of those that still ride.
    const far = times.map((t) => { const k = Math.round((s0.t + t) * 60) - 1, at = all.filter((x) => x.g.rows[k] && found.rows[k] && !(x.g.fell! < found.rows[k].t)).map((x) => { const a = x.g.rows[k], b = found.rows[k]; return [Math.hypot(a.s - b.s, a.d - b.d, (a.high - b.high) * high) * 100, angle(a.n, b.n), Math.abs(a.lean - b.lean)]; }); return at.length ? `${[0, 1, 2].map((i) => { const x = middle(at.map((q) => q[i])); return x < 0.095 ? x.toFixed(2) : x.toFixed(1); }).join('/')}${at.length < all.length ? `(${at.length})` : ''}` : '-'; });
    console.log(`${name.padEnd(44)} ${String(m * 1000).padStart(4)} mm: stands 2 s ${all.filter((x) => x.up >= 2).length} of ${all.length}, turn ${all.filter((x) => x.turn).length} | off by cm/deg nose/deg body at ${times.map((t, i) => `${t}: ${far[i]}`).join('  ')} | stands ${all.map((x) => r(x.up, 1)).join(' ')}`);
  }
}
if (!E.QUIET) show('alone'); for (const [name, T] of tables) {
  show(name, T); if (!E.KNOWS) continue;
  for (const [kind, names] of Object.entries(KINDS)) show(`${name} without ${kind}`, less(T, (n) => names.includes(n)));
  for (const [kind, names] of Object.entries(KINDS)) show(`${name}, only ${kind}`, less(T, (n) => !names.includes(n)));
}
