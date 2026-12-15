/**
 * R1 (the work order's §3), no sea: every switch of the address as asked and as built, and the rider options the report's
 * Canyon rides hand to `RideSession` against the game's own, key by key. The game's are its own expression: the argument
 * of `new RideSession(...)` in `SurfZoneRunner.ts`, evaluated on the same config.
 *
 *   rolldown <this> -o <scratch>/sd1/bin/r1-built.mjs --format esm --platform node; node <scratch>/sd1/bin/r1-built.mjs [ride file of a Canyon process]
 */
import '../../../../../scripts/stability-location';
import { readFileSync } from 'node:fs';
import { ADDRESS_FILE, PAGE_ONLY, readAddress, switchesOf } from '../../../../../scripts/stability-address';
import { surfZoneConfigFor } from '../../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../../src/game/SurfConditions';

const address = readAddress(process.env.ADDRESS ?? ADDRESS_FILE, process.env.EXTRA ?? '');
(globalThis as { location?: { search: string } }).location = { search: address };
const runnerSource = readFileSync('src/wave/SurfZoneRunner.ts', 'utf8');
const from = runnerSource.indexOf('new RideSession(') + 'new RideSession('.length;
const expression = runnerSource.slice(from, runnerSource.indexOf('\n      });', from) + '\n      }'.length);
const gameKeys = [...new Set([...expression.matchAll(/config\.(\w+)/g)].map((m) => m[1]))];
const rideSource = readFileSync('scripts/stability-ride.ts', 'utf8');
const list = rideSource.slice(rideSource.indexOf('const RIDER_KEYS = ['), rideSource.indexOf('] as const;', rideSource.indexOf('const RIDER_KEYS = [')));
const reportKeys = [...list.replace(/\/\/.*$/gm, '').matchAll(/'(\w+)'/g)].map((m) => m[1]);
console.log(`keys: the game ${gameKeys.length}, the report ${reportKeys.length}; the game's that the report lacks: ${gameKeys.filter((k) => !reportKeys.includes(k)).join(' ') || 'none'}; the report's that the game does not pass: ${reportKeys.filter((k) => !gameKeys.includes(k)).join(' ') || 'none'}`);

let bad = 0;
for (const swell of ['big', 'medium'] as const) {
  const settings = physicalSettingsFor('canyon', { swell, tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'auto' });
  const config = surfZoneConfigFor(settings, 1, true) as unknown as Record<string, unknown>;
  let same = 0;
  for (const [key, asked] of switchesOf(address)) {
    const built = key === 'canyonWaves' ? (config.canyonBed === 'b' ? 'true' : String(config.canyonBed)) : config[key] == null ? null : String(config[key]);
    if (built === asked) same += 1;
    else { if (!(key in PAGE_ONLY)) bad += 1; console.log(`${swell}: ${key} asked ${asked}, built ${built}: ${key in PAGE_ONLY ? `page only (${PAGE_ONLY[key]})` : 'NOT BUILT, refuses the ride'}`); }
  }
  console.log(`${swell}: ${same} of ${switchesOf(address).size} built as asked`);
  const game = new Function('config', 'options', `return (${expression});`).call({ simulation: {} }, config, { rider: true }) as Record<string, unknown>;
  const report = process.argv[2] && swell === 'big'
    ? (JSON.parse(readFileSync(process.argv[2], 'utf8').split('\n')[0]) as { riderOptions: Record<string, unknown> }).riderOptions
    : Object.fromEntries(reportKeys.filter((k) => config[k] !== undefined).map((k) => [k, config[k]]));
  const keys = [...new Set([...Object.keys(game), ...Object.keys(report)])].filter((k) => game[k] !== undefined || report[k] !== undefined);
  const differ = keys.filter((k) => game[k] !== report[k]);
  console.log(`${swell}: the game's rider options ${JSON.stringify(game)}`);
  console.log(`${swell}: ${keys.length - differ.length} of ${keys.length} the same${process.argv[2] && swell === 'big' ? ' (the ride\'s printed ones)' : ''}; differ: ${differ.map((k) => `${k} (game ${String(game[k])}, report ${String(report[k])})`).join(', ') || 'none'}`);
}
console.log(`not built and not page only: ${bad}`);
