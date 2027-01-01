/**
 * How deep and how hard board and body go in a turn back on level water and on a tilted face, whatever the rule asks: the lean asked is set from outside (`lift.ts`), the rest is the game's. One line a ride.
 * A low turn to one side (`OUT1` s of the full stick, 0: none, from riding straight), then the stick over until the body has hung within 5 deg of its deepest lean for so many s (HOLDS), then let go and 2.5 s more.
 * SLOPE: the face, deg, falling to +z, with the water running up it at FLOW m/s: a wave in its own frame; the board begins along it, the low side on the turn back's inside.
 *   env ADDRESS OUT SPEEDS STANCES=tall,crouch,low LEANS (deg; 0: the game's own ask) HOLDS LIFT (json, `lift.ts`) SLOPE FLOW OUT1 ROWS=1 (every step of every ride)
 */
import '../../../../../scripts/stability-location';
import { readFileSync, writeFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { surfZoneConfigFor } from '../../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../../src/game/SurfConditions';
import { PlaneWater } from '../../../../../src/physics/PlaneWater';
import { RideSession } from '../../../../../src/physics/RideSession';
import { lift } from './lift';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const E = process.env, G = 9.81, STEP = 1 / 60, DEG = 180 / Math.PI, HAND = 0.1, nums = (v: string): number[] => v.split(',').map(Number);
const search = `?${readFileSync(E.ADDRESS!, 'utf8').trim().replace(/^\?/, '')}${E.EXTRA ?? ''}`;
(globalThis as Any).location = { search };
const config = surfZoneConfigFor(physicalSettingsFor('canyon', { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'auto' }), 1, true) as Any;
const list = readFileSync('scripts/stability-ride.ts', 'utf8'), from = list.indexOf('const RIDER_KEYS = ['), options: Any = {};
for (const m of list.slice(from, list.indexOf('] as const;', from)).replace(/\/\/.*$/gm, '').matchAll(/'([A-Za-z]+)'/g)) if (config[m[1]] !== undefined) options[m[1]] = config[m[1]];
const slope = Number(E.SLOPE ?? 0) / DEG, flow = Number(E.FLOW ?? 0), f = new Vector3(), side = new Vector3(), up = new Vector3();
const water = new PlaneWater({ depth: 6, slopeZ: -Math.tan(slope), flow: { x: 0, y: flow * Math.sin(slope), z: -flow * Math.cos(slope) } });
const SPEEDS = nums(E.SPEEDS ?? '5,6,7,8,9,10'), STANCES = (E.STANCES ?? 'tall,crouch,low').split(','), LEANS = nums(E.LEANS ?? '0,40,45,50,55,60'), HOLDS = nums(E.HOLDS ?? '0.3,0.5,1'), FIRST = Number(E.OUT1 ?? 0), LIFT = JSON.parse(E.LIFT ?? '{}') as Any;
const best = (n: number, of: number[]): number => { let m = -9; for (let i = 0; i + n <= of.length; i += 1) m = Math.max(m, of.slice(i, i + n).reduce((s, v) => s + v, 0) / n); return m; };
const two = (v: number): number => Math.round(v * 100) / 100;
function ride(speed: number, stance: string, lean: number, hold: number): Any {
  const s = new RideSession(options), hands = { stick: 0, l2: stance === 'crouch' ? 1 : 0, r2: stance === 'low' ? 1 : 0 };
  s.place({ x: 0, z: 0, heading: slope ? -Math.PI / 2 : 0, speed, phase: 'standing', ...(slope ? { followSurface: true } : {}) } as Any, water);
  const r = s.rider as Any, b = s.board, input = (): Any => ({ paddle: false, steer: hands.stick, ...(hands.l2 > 0 ? { crouch: 1 } : {}), ...(hands.r2 > 0 ? { compress: 1 } : {}) });
  if (r.turnForce) { r.turnForce.first = -1; }
  lift(r, { ...LIFT, ...(lean > 0 ? { lean } : {}) });
  let push = 0;
  // On level water the speed is kept for a second and the push it took goes on through the turn, in the place of the wave's.
  for (let i = 0; i < (slope ? 30 : 60); i += 1) {
    s.step(STEP, water, input()); if (!r.attached) return { before: true };
    if (slope) continue;
    f.set(0, 0, 1).applyQuaternion(r.heading);
    const miss = speed - (b.mass * b.velocity.dot(f) + r.mass * r.velocity.dot(f)) / (b.mass + r.mass); b.velocity.addScaledVector(f, miss); r.velocity.addScaledVector(f, miss); if (i >= 40) push += miss / STEP / 20;
  }
  // The turn back goes to +x of the board when it runs along -x with the beach on its left.
  const way = 1, rows: number[][] = []; let t = 0, over = Number.NaN, deep = 0, at = 0, home = Number.NaN, end = 0, wayRound = 0;
  for (let i = 1; i <= 60 * 9; i += 1) {
    t = i * STEP;
    const first = t <= FIRST, to = first ? -1 : Number.isNaN(home) ? 1 : 0;
    if (!first && Number.isNaN(over)) over = t;
    hands.stick += Math.max(-STEP / HAND, Math.min(STEP / HAND, to * way - hands.stick));
    s.step(STEP, water, input()); if (!r.attached) break;
    if (!slope) { f.set(0, 0, 1).applyQuaternion(r.heading).multiplyScalar(push * STEP); b.velocity.add(f); r.velocity.add(f); }
    const u = water.sampleAt(b.position.x, 0, b.position.z, {} as Any), v = Math.hypot(b.velocity.x, b.velocity.z), through = Math.hypot(b.velocity.x - u.flowX, b.velocity.y - u.flowY, b.velocity.z - u.flowZ), yaw = way * (b.angularVelocity.y as number);
    side.set(1, 0, 0).applyQuaternion(r.heading); up.set(0, 1, 0).applyQuaternion(b.orientation);
    const body = way * r.bank.angle * DEG, roll = way * Math.atan2(up.dot(side), up.y) * DEG, tilt = way * Math.atan2(r.waterUp.dot(side), r.waterUp.y) * DEG, load = r.contact.force.length() / (r.mass * G), press = way * r.contact.centreOfPressure.x * 1000, p = r.waterBalance.planner;
    end = t; if (!Number.isNaN(over)) wayRound += yaw * STEP * DEG;
    rows.push([t - (Number.isNaN(over) ? 99 : over), v, through, hands.stick, r.leanAsked * DEG * way, p?.at ? -way * p.at[2] * DEG : Number.NaN, body, roll, roll - tilt, press, load, r.kneeUsed, r.balanceReserve, r.human.state.margin, p?.go ?? 1, yaw * DEG, (yaw * v) / G, (yaw * through) / G, wayRound, r.legLength]);
    if (!Number.isNaN(over) && Number.isNaN(home)) {
      if (body > deep + 0.01) { if (body > deep) deep = body; }
      at = body > deep - 5 && body > 20 ? at + STEP : 0;
      if (at >= hold || t - over >= 3.5) home = t;
    } else if (!Number.isNaN(home) && t - home >= 2.5) break;
  }
  const on = rows.filter((x) => x[0] >= 0), fell = !r.attached, c = (k: number): number[] => on.map((x) => x[k]), peak = Math.max(...c(6)), i = c(6).indexOf(peak);
  const first = (k: number, test: (x: number) => boolean): number | null => { const q = on.findIndex((x) => test(x[k])); return q < 0 ? null : two(on[q][0]); };
  const turn = on.filter((x) => Number.isNaN(home) || x[0] <= home - over);
  return { up: first(6, (x) => x >= 0), in30: first(6, (x) => x >= 30), deep: Math.round(peak), at: two(on[i]?.[0] ?? 0), lean5: Math.round(best(30, c(6))), lean10: Math.round(best(60, c(6))), b3: two(best(18, c(16))), b5: two(best(30, c(16))), b10: two(best(60, c(16))), w3: two(best(18, c(17))), rate3: Math.round(best(18, c(15))), v: on[0] ? [two(on[0][1]), two(on[i][1]), two(on[i][2])] : null,
    roll: Math.round(Math.max(...c(7))), rail: Math.round(Math.max(...c(8))), press: Math.round(Math.max(...turn.map((x) => x[9]))), load: two(best(18, c(10))), knee: two(Math.max(...c(11))), asked: Math.round(Math.max(...c(4))), plan: Math.round(Math.max(...c(5).filter(Number.isFinite), 0)), go: two(Math.min(...turn.map((x) => x[14]))), round: Math.round(wayRound), held: Number.isNaN(home) ? null : two(home - over),
    fell: fell ? two(end - (Number.isNaN(over) ? 0 : over)) : null, after: fell && !Number.isNaN(home) ? two(end - home) : null, test: fell ? r.fallTest ?? s.separation : null, ...(E.ROWS ? { rows: rows.map((x) => x.map(two)) } : {}) };
}
const lines: string[] = [];
for (const speed of SPEEDS) for (const stance of STANCES) for (const lean of LEANS) for (const hold of HOLDS) lines.push(JSON.stringify({ speed, stance, lean, hold, ...ride(speed, stance, lean, hold) }));
writeFileSync(E.OUT!, `${lines.join('\n')}\n`);
