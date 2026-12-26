/** Dev only: plans the surf film's cameras for one scouted ride. Args: the ride's file, the `movie.json` to write, and a small JSON: {name, lead, until or tail (s after the film's own end, `endOf`), views: {channel: {…wishes}, drone: {}, play: true}, …the movie's own fields}. */
import { readFileSync, writeFileSync } from 'node:fs';
import { CHANNEL, DRONE, endOf, planCamera, type CameraWish } from '../../src/dev/surfCamera';

const [, , file, out, wishes = '{}'] = process.argv, ride = JSON.parse(readFileSync(file, 'utf8')), { lead = 2.5, tail = 0, until, views = { channel: {} }, ...rest } = JSON.parse(wishes);
const at = (s: number) => Math.round(s * 60), last = ride.rows.length - 1;
const from = Math.max(0, at(ride.stand - lead)), to = Math.min(last, until !== undefined ? at(ride.stand + until) : endOf(ride) + at(tail));
const shots = Object.fromEntries(Object.entries(views as Record<string, Partial<CameraWish> | true>).map(([key, wish]) => {
  if (key === 'play') return [key, 'play'];
  const plan = planCamera(ride, { ...(key.startsWith('drone') ? DRONE : CHANNEL), ...(wish as Partial<CameraWish>) }, from, to);
  const jerk = plan.shots.slice(2).map((s, i) => Math.hypot(...[0, 1, 2].map((k) => s[k] - 2 * plan.shots[i + 1][k] + plan.shots[i][k])) * 3600);
  console.log(key, JSON.stringify({ ...plan.note, clear: plan.worst.over, atSecondAfterStand: (plan.worst.step / 60 - ride.stand), hardestPull: Math.max(...jerk) }, (_, v) => (typeof v === 'number' ? +v.toFixed(2) : v)));
  return [key, plan.shots.map((s) => s.map((v) => +v.toFixed(4)))];
}));
writeFileSync(out, JSON.stringify({ name: 'ride', from, to, ...rest, views: shots }));
console.log(`steps ${from} to ${to}, ${((to - from) / 60).toFixed(1)} s`);
