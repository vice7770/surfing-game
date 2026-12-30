/**
 * Rides a stored ride's own keys again on the game's surf zone, from its kept sea, the way the page does, and says how far apart they are and from which step on.
 * Env: ADDRESS (the game's address), RIDE (`….ride.json`), SEAS (folder), STEPS (`….steps.json`, for KEYS=exact), KEYS: `file` (as written), `exact` (the hand's own numbers, not rounded).
 */
import '../../../../../scripts/stability-location';
import { readFileSync } from 'node:fs';
import { SurfZoneRunner } from '../../../../../src/wave/SurfZoneRunner';
import { decodeSurfZoneState } from '../../../../../src/wave/surfZoneState';
import { SurfHand } from '../../../../../src/dev/surfHand';
type Any = any;
const E = process.env, WAY = -1, STEP = 1 / 60;
(globalThis as Any).location = { search: readFileSync(E.ADDRESS!, 'utf8').trim() };
const ride = JSON.parse(readFileSync(E.RIDE!, 'utf8')), steps = JSON.parse(readFileSync(E.STEPS!, 'utf8')), at = (n: string): number => steps.columns.indexOf(n);
const bytes = new Uint8Array(Buffer.from(JSON.parse(readFileSync(`${E.SEAS}/${ride.sea}`, 'utf8')).sea, 'base64'));
for (const kind of E.KEYS!.split(',')) {
  const runner = new SurfZoneRunner(ride.config, { rider: true, stance: 'regular' } as Any) as Any; runner.simulation.importState(decodeSurfZoneState(bytes));
  const IDLE = { paddle: false, popUp: false, steer: 0, retry: false }, place = Math.round(ride.placed / STEP);
  while (Math.round(runner.simulation.solver.time / STEP) < place - 1) runner.advance(1, IDLE);
  const hand = new SurfHand(runner, { placed: ride.placed, start: ride.start, hand: { keys: [] } }) as Any, own = hand.decide.bind(hand);
  hand.decide = (s: Any, water: Any) => {
    const input = own(s, water); if (s.phase !== 'standing' || !s.rider.attached) return input;
    const since = hand.standAt === undefined ? -1 : hand.time - hand.standAt, key = kind === 'file' ? ride.hand.keys.filter((k: number[]) => since >= k[0] - 1e-9).at(-1) : undefined;
    const row = kind === 'exact' ? steps.rows[Math.round(since / STEP)] : undefined, k = key ? key.slice(1, 5) : row ? [row[at('stick')], row[at('l2')], row[at('r2')], row[at('snap')]] : undefined;
    return k ? { ...input, steer: WAY * k[0], ...(k[1] ? { crouch: k[1] } : {}), ...(k[2] ? { compress: k[2] } : {}), ...(k[3] ? { snap: k[3] } : {}) } : input;
  };
  let first = true, far = 0, from: number | undefined; const marks: string[] = [];
  for (let n = 0; n < ride.rows.length && hand.fellAt === undefined; n += 1) {
    runner.advance(1, { ...IDLE, ...(first ? { place: hand.placement } : {}) }); first = false;
    const a = hand.rows[n], b = ride.rows[n], mm = 1000 * Math.hypot(a[2] - b[2], a[3] - b[3], a[4] - b[4]);
    if (mm > 0.05) from ??= n; far = Math.max(far, mm); if (n % 6 === 0 && n >= 1110) marks.push(`${n}:${mm.toFixed(2)}`);
  }
  console.log(`${E.RIDE!.split('/').at(-1)} keys ${kind}: stand ${hand.standAt?.toFixed(3)} (${ride.stand.toFixed(3)}), fell ${hand.fellAt === undefined ? 'no' : (hand.fellAt - hand.standAt).toFixed(2)} (${(ride.fell - ride.stand).toFixed(2)}), farthest ${far.toFixed(3)} mm, first over 0.05 mm at step ${from ?? 'none'}; ${marks.join(' ')}`);
}
