/** After a rescue: is anything inside the surfer, the board or the water still no number? node left-in.mjs <address> <size> <seed> <sea> */
import './stability-location';
import { readFileSync } from 'node:fs';
import { configAt } from './m1-cpu-drive';
import { SurfZoneRunner } from '../src/wave/SurfZoneRunner';
import { STEEP_SLOTS, STEEP_SLOT_FLOATS, SteepMap, emptyLane, steepFoot, steepForward } from '../src/wave/steepMap';
import { decodeSurfZoneState } from '../src/wave/surfZoneState';
type Any = any;
const [, , address, size, seed, sea] = process.argv, config = { ...configAt(address, 'canyon', size as Any, 2, Number(seed)), compute: 'cpu', componentCount: undefined } as Any;
const odd = (thing: Any, path: string, out: Set<string>, seen: Set<unknown>, deep = 0): void => {
  if (/\.quarters$|steepCells\.\d+\.[ijk]$|leftFeetAt$/.test(path)) return;
  if (typeof thing === 'number') { if (Number.isNaN(thing)) out.add(path); return; }
  if (!thing || typeof thing !== 'object' || seen.has(thing) || deep > 9) return;
  seen.add(thing);
  if (ArrayBuffer.isView(thing)) { const a = thing as unknown as ArrayLike<number>; let n = 0; for (let i = 0; i < a.length; i += 1) if (Number.isNaN(a[i])) n += 1; if (n) out.add(`${path}[${n} of ${a.length}]`); return; }
  if (thing instanceof Map) { for (const [key, value] of thing) odd(value, `${path}<${String(key)}>`, out, seen, deep + 1); return; }
  for (const key of Object.keys(thing)) odd(thing[key], `${path}.${key}`, out, seen, deep + 1);
};
const runner = new SurfZoneRunner(config, { rider: true, spray: true } as Any, 'warm') as Any, sim = runner.simulation;
sim.importState(decodeSurfZoneState(new Uint8Array(readFileSync(sea))));
await runner.spinUp();
const idle = { paddle: false, popUp: false, steer: 0, retry: false } as Any, lane = emptyLane();
let s = runner.session;
const stand = (): Any => {
  const map = new SteepMap(sim.steep.lanes);
  for (let slot = 0; slot < STEEP_SLOTS; slot += 1) for (const ahead of [6, 8, 4, 10]) {
    if (!(map.count(slot) > 0)) continue;
    const o = slot * STEEP_SLOT_FLOATS, way = map.data[o + 5], x = map.data[o + 4] + way * ahead;
    if (!map.laneAt(slot, x, lane) || lane.g < 0.4) continue;
    lane.d = steepForward(lane, 1);
    return { ...idle, place: { x, z: lane.zc + lane.d + 0.4 * steepFoot(lane), heading: (way * 60 * Math.PI) / 180, speed: 6.9, phase: 'standing', followSurface: true, posture: 'plumb' } };
  }
  return undefined;
};
const resets = () => runner.status().ride.resets as number, buffers = runner.createBuffers();
const cases: [string, (s: Any) => void][] = [
  ['nothing', () => {}],
  ['a new surfer, nothing lost', () => { runner.session = runner.newSession('regular', undefined, undefined); runner.board = runner.session.board; runner.launchRide(); }],
  ['standing: the board, across', () => { s.board.velocity.x = NaN; }], ['standing: the board, up', () => { s.board.position.y = NaN; }], ['standing: the board turns', () => { s.board.angularVelocity.z = NaN; }],
  ['standing: the surfer, speed', () => { s.rider.velocity.x = NaN; }], ['standing: the surfer, place', () => { s.rider.position.y = NaN; }], ['standing: the surfer turns', () => { s.rider.angularVelocity.x = NaN; }], ['standing: the trunk', () => { s.rider.trunk.angle = NaN; }], ['standing: the trunk\'s rate', () => { s.rider.trunk.rate = NaN; }], ['standing: the hips', () => { s.rider.hip.angle = NaN; }], ['standing: the lie', () => { s.rider.orientation.x = NaN; }], ['standing: the board\'s lie', () => { s.board.orientation.w = NaN; }],
  ['fallen: the board', () => { s.separate('balance'); s.board.velocity.z = NaN; }],
  ['fallen a while: the board', () => { s.separate('balance'); runner.advance(20, idle); s.board.velocity.z = NaN; }],
  ['fallen a while: the board, up', () => { s.separate('balance'); runner.advance(20, idle); s.board.position.y = NaN; }],
  ['fallen a while: the surfer', () => { s.separate('balance'); runner.advance(20, idle); s.surfer.nodes[3].velocity.y = NaN; }],
];
let plain = new Set<string>();
for (const [what, inject] of cases) {
  let start = stand();
  for (let n = 0; n < 1500 && !start; n += 1) { runner.advance(1, idle); start = stand(); }
  if (!start) { console.log(`${what}: no wall`); break; }
  const steps: string[] = [];
  runner.advance(1, start); runner.advance(6, idle); s = runner.session;
  const were = resets(), was = s.phase; inject(s);
  const drawn: number[] = [];
  for (let n = 0; n < 3; n += 1) { try { runner.advance(1, idle); runner.fill(buffers); drawn.push([...buffers.rider.slice(0, 33), ...buffers.board].filter(Number.isNaN).length); s = runner.session; steps.push(`rides +${resets() - were} ${s.phase}, ${drawn[n]} drawn numbers lost`); } catch (error) { steps.push(`ERROR ${(error as Error).message}`); break; } }
  const first = new Set<string>(); odd(s, 'session', first, new Set()); odd(runner.water, 'water', first, new Set()); runner.fill(buffers); odd(buffers, 'picture', first, new Set()); odd(JSON.parse(JSON.stringify(runner.status(), (_, v) => (typeof v === 'number' && Number.isNaN(v) ? 'NONE' : v)), (_, v) => (v === 'NONE' ? NaN : v)), 'status', first, new Set());
  // Another ride: stood up, steered, fallen, in the water.
  let then = stand();
  for (let n = 0; n < 1500 && !then; n += 1) { runner.advance(1, idle); then = stand(); }
  const again = resets();
  try { runner.advance(1, then ?? idle); runner.advance(20, { ...idle, steer: 0.5 }); s = runner.session; steps.push(`then ${s.phase}, rides +${resets() - again}`); if (s.rider.attached) s.separate('balance'); runner.advance(30, idle); s = runner.session; steps.push(`then ${s.phase}, rides +${resets() - again}`); } catch (error) { steps.push(`ERROR ${(error as Error).message}`); }
  const last = new Set<string>(); odd(s, 'session', last, new Set()); odd(runner.water, 'water', last, new Set()); runner.fill(buffers); odd(buffers, 'picture', last, new Set());
  if (what === 'nothing' || what === 'a new surfer, nothing lost') for (const p of [...first, ...last]) plain.add(p);
  const more = (v: Set<string>) => { const n = [...v].filter((p) => !plain.has(p)); return n.length ? n.slice(0, 12).join(' ') : 'nothing'; };
  console.log(`${what} (${was}): ${steps.join('; ')}\n   no number 3 steps later: ${more(first)}\n   after another ride and fall: ${more(last)}`);
}
console.log(`always there: ${[...plain].slice(0, 10).join(' ')}`);
