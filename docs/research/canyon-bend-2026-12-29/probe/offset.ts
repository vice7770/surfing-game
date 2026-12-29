/** The sea's own clock against the solver's (`seaTimeOffset`), for each size and seed: the page tells the first, the recordings the second. ADDRESS, SEAS=medium1,big1,… */
import '../../../../scripts/stability-location';
import { readFileSync } from 'node:fs';
import { configOf } from '../../../../scripts/timing-ride';
import { SurfZoneSimulation } from '../../../../src/wave/SurfZoneSimulation';
const address = readFileSync(process.env.ADDRESS!, 'utf8').trim();
console.log(JSON.stringify(Object.fromEntries((process.env.SEAS ?? '').split(',').map((name) => [name, (new SurfZoneSimulation(configOf(address, name.replace(/\d+$/, '') as 'medium' | 'big', Number(name.match(/\d+$/)![0])), 'warm') as unknown as { seaTimeOffset: number }).seaTimeOffset]))));
