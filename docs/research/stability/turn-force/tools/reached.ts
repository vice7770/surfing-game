/** `reached.mjs <run.jsonl>…`: builds the surfer from each run's own address the way the bench does, and prints which switches of the turn's force reached them. */
import { readFileSync } from 'node:fs';
import { RideSession } from '../../../../../src/physics/RideSession';
import { configOf } from '../../../../../scripts/timing-ride';
import type { Any } from './sea';

const keys = [...readFileSync('scripts/stability-ride.ts', 'utf8').split('const RIDER_KEYS = [')[1].split('] as const')[0].replace(/\/\/.*$/gm, '').matchAll(/'(\w+)'/g)].map((m) => m[1]);

for (const file of process.argv.slice(2)) {
  const head = JSON.parse(readFileSync(file, 'utf8').split('\n')[0]), config = configOf(head.address, head.swell, head.seed) as Any, options: Any = Object.fromEntries(keys.filter((k) => config[k] !== undefined).map((k) => [k, config[k]])), force = new RideSession(options).rider.turnForce;
  console.log(file.split('/').pop(), 'turnHold', options.turnHold ?? '-', '| turnForce', force ? `on, free ${force.free}` : 'off');
}
