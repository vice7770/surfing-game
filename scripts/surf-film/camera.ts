/** Dev only: plans the surf film's cameras for one scouted ride. Args: the ride's file, the `movie.json` to write, and a small JSON: {name, lead, until or tail (s after the film's own end, `endOf`), views: {channel: {…wishes}, drone: {}, play: true}, …the movie's own fields}. */
import { readFileSync, writeFileSync } from 'node:fs';
import { CHANNEL, DRONE, endOf, planCamera, smooth, type CameraWish, type Ride, type Shot } from '../../src/dev/surfCamera';

const [, , file, out, wishes = '{}'] = process.argv, ride = JSON.parse(readFileSync(file, 'utf8')), { lead = 2.5, tail = 0, until, views = { channel: {} }, ...rest } = JSON.parse(wishes);
const at = (s: number) => Math.round(s * 60), last = ride.rows.length - 1;
const from = Math.max(0, at(ride.stand - lead)), to = Math.min(last, until !== undefined ? at(ride.stand + until) : endOf(ride) + at(tail));
/**
 * `close`: the camera stays where it was planned; its lens and aim are set anew at every step, so that the surfer is 0.24 (crouched)
 * to 0.34 (standing) of the picture's height, the middle of the body 0.545 from the top, and 0.07 of the width behind the middle
 * of the picture, with the room in front.
 */
function close(ride: Ride, shots: Shot[], from: number): void {
  const rows = shots.map((_, i) => ride.rows[Math.min(from + i, ride.rows.length - 1)]), clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
  const tall = smooth(rows.map((r) => clamp(r[16] + 0.13 - r[3], 0.8, 1.75)), 0.6), mid = [0, 1, 2].map((k) => smooth(rows.map((r) => (r[2 + k] + r[15 + k]) / 2 + (k === 1 ? 0.06 : 0)), 0.14));
  const way = smooth(shots.map((s, i) => { const fx = s[3] - s[0], fz = s[5] - s[2]; return clamp((rows[i][11] * fx - rows[i][9] * fz) / Math.hypot(fx, fz) / 3, -1, 1); }), 0.9);
  const lens = smooth(shots.map((s, i) => { const d = Math.hypot(mid[0][i] - s[0], mid[1][i] - s[1], mid[2][i] - s[2]), share = 0.245 + clamp((tall[i] - 0.95) / 0.6, 0, 1) * 0.095; return tall[i] / (share * d); }), 0.5);
  shots.forEach((s, i) => {
    const fx = mid[0][i] - s[0], fz = mid[2][i] - s[2], flat = Math.hypot(fx, fz), high = Math.hypot(flat, mid[1][i] - s[1]) * lens[i], aside = 0.07 * way[i] * high * (16 / 9);
    s[3] = mid[0][i] - (fz / flat) * aside; s[4] = mid[1][i] + 0.045 * high; s[5] = mid[2][i] + (fx / flat) * aside;
    s[6] = 2 * Math.atan(lens[i] / 2) * 180 / Math.PI;
  });
}
const shots = Object.fromEntries(Object.entries(views as Record<string, Partial<CameraWish> | true>).map(([key, wish]) => {
  if (key === 'play') return [key, 'play'];
  const plan = planCamera(ride, { ...(key.startsWith('drone') ? DRONE : CHANNEL), ...(wish as Partial<CameraWish>) }, from, to);
  const jerk = plan.shots.slice(2).map((s, i) => Math.hypot(...[0, 1, 2].map((k) => s[k] - 2 * plan.shots[i + 1][k] + plan.shots[i][k])) * 3600);
  if ((wish as { close?: boolean }).close) close(ride, plan.shots, from);
  console.log(key, JSON.stringify({ ...plan.note, clear: plan.worst.over, atSecondAfterStand: (plan.worst.step / 60 - ride.stand), hardestPull: Math.max(...jerk) }, (_, v) => (typeof v === 'number' ? +v.toFixed(2) : v)));
  return [key, plan.shots.map((s) => s.map((v) => +v.toFixed(4)))];
}));
writeFileSync(out, JSON.stringify({ name: 'ride', from, to, ...rest, views: shots }));
console.log(`steps ${from} to ${to}, ${((to - from) / 60).toFixed(1)} s`);
