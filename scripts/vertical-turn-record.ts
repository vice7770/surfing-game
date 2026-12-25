/**
 * Dev only: a ride on the steep test face, step by step, in the format of `record-rides.ts` (the human-movement study's), so that the drawn body can be looked at on it.
 *   env ADDRESS=<file> OUT=<file.json> node dist/scripts/vertical-turn-record.mjs <name>=<spec.json> …   (a name that starts with `stiff` is the surfer who can't fall, a body held still in Compress)
 */
import './stability-location';
import { readAddress } from './stability-address';
import { readFileSync, writeFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { surfZoneConfigFor } from '../src/game/PhysicalMode';
import { physicalSettingsFor } from '../src/game/SurfConditions';
import { RIDER_SNAPSHOT, writeRiderSnapshot } from '../src/wave/SurfZoneRunner';
import { FaceRide, RIDER_KEYS } from '../src/dev/faceRide';
import { StiffRide } from '../src/dev/stiffRide';

const search = readAddress(process.env.ADDRESS!, process.env.EXTRA ?? '');
(globalThis as { location?: { search: string } }).location = { search };
const config = surfZoneConfigFor(physicalSettingsFor('canyon', { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' }), 1, false) as unknown as Record<string, unknown>;
const options = Object.fromEntries(RIDER_KEYS.filter((k) => config[k] !== undefined).map((k) => [k, config[k]]));
const round = (x: number): number | null => (Number.isFinite(x) ? Number(x.toFixed(5)) : null), point = new Vector3();
const rides = process.argv.slice(2).map((arg) => {
  const [name, file] = arg.split('='), spec = JSON.parse(readFileSync(file, 'utf8')), stiff = name.startsWith('stiff') ? new StiffRide(spec, options) : undefined, ride = stiff ? undefined : new FaceRide(spec, config);
  const session = ride?.session ?? stiff!.session, frames: unknown[] = [];
  let fell: number | null = null;
  for (let n = 1; n <= 360 && (fell === null || n / 60 < fell + 0.5); n += 1) {
    (ride ?? stiff!).step();
    const { board } = session, t = n / 60, rider = new Float64Array(RIDER_SNAPSHOT.length), p = board.position, q = board.orientation, held = ride ? ride.input : { compress: 1 };
    writeRiderSnapshot(session, false, rider, point);
    if (fell === null && !session.rider.attached) fell = t;
    frames.push({ t, rider: [...rider].map(round), board: [p.x, p.y, p.z, q.x, q.y, q.z, q.w, 1].map(round), look: session.rider.attached ? round(session.rider.flowLook) : 0,
      input: { trim: 0, crouch: 0, compress: 0, ...held, steer: ride?.steer ?? 0 }, reserve: round(session.rider.balanceReserve), speed: round(Math.hypot(board.velocity.x, board.velocity.z)),
      sea: Array.from({ length: 121 }, (_, i) => Number((ride ?? stiff!).water.surfaceAt(p.x + ((i % 11) - 5) * 0.5, p.z + (Math.floor(i / 11) - 5) * 0.5).toFixed(3))) });
  }
  console.log(name, frames.length, 'steps', fell === null ? 'still up' : `fell at ${fell.toFixed(2)} s`);
  return { script: name, wave: 1, stand: 0, pop: 0, fell, cause: session.separation ?? null, spec, frames };
});
writeFileSync(process.env.OUT!, JSON.stringify({ search, swell: 'steep test strip', seed: 0, options, wall: 0, rides }));
