/** Snap film only: the camera for a ride with a Snap at the top, from the beach side a little ahead, near enough for the surfer's legs to read. Args: ride file, movie.json out, from and to (s after the stand). Env: DIST, ANGLE, FOV, HIGH, LEAST, MOST, TIME, WIDTH, PLAY, EVERY. */
import { readFileSync, writeFileSync } from 'node:fs';
import { planCamera } from '../../src/dev/surfCamera';

const [, , file, out, a, b] = process.argv, E = process.env, ride = JSON.parse(readFileSync(file, 'utf8')), num = (k: string, v: number): number => Number(E[k] ?? v);
const at = (s: number): number => Math.round((ride.stand + s) * 60), from = Math.max(0, at(+a)), to = Math.min(ride.rows.length - 1, at(+b)), angle = num('ANGLE', 58), fov = num('FOV', 34), width = num('WIDTH', 1600);
const plan = planCamera(ride, { distance: num('DIST', 9), angle, height: num('HIGH', 1.1), fov, wide: fov, lead: num('LEAD', 0.5), up: num('UP', 0.1), place: num('PLACE', 0.45), aim: num('AIM', 0.22), least: num('LEAST', 30), most: num('MOST', 88), top: num('TOP', 6) }, from, to);
const near = plan.shots.map((s) => s.map((v) => +v.toFixed(4)));
writeFileSync(out, JSON.stringify({ name: 'c', every: num('EVERY', 1), scale: 1, warm: 6, time: E.TIME ?? 'midday', bigWaveLight: true, stills: 1, quality: 0.95, views: { near, ...(E.PLAY ? { play: 'play' } : {}) }, from, to, size: [width, Math.round((width * 9) / 16)] }));
console.log(`steps ${from} to ${to} of ${ride.rows.length}; sight clear by ${plan.worst.over.toFixed(2)} m at ${(plan.worst.step / 60 - ride.stand).toFixed(2)} s; ${JSON.stringify(plan.note)}`);
