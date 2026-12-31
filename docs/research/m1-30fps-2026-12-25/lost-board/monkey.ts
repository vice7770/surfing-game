/** Random hands on a surfer, for hours of the game: is every number of the ride one, at every step (`RideSession.sound`)? node monkey.mjs <address> <spot> <size> <minutes> <salt> [plain] */
import { configAt } from './m1-cpu-drive';
import './stability-location';
import { Vector3 } from 'three';
import { PlaneWater } from '../src/physics/PlaneWater';
import { RideSession } from '../src/physics/RideSession';
import { SwellWater } from '../src/physics/SwellWater';
import { SurfZoneRunner } from '../src/wave/SurfZoneRunner';
type Any = any;
const [address, spot, size, minutes, salt, plain] = process.argv.slice(2);
let options: Any = {};
if (!plain) { new SurfZoneRunner({ ...configAt(address, spot as Any, size as Any, 2, 7232), compute: 'cpu' } as Any, { rider: true }, 'warm'); options = (globalThis as Any).__ride; }
let seed = Number(salt) * 7919 + 1; const chance = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }, of = <T,>(list: readonly T[]) => list[Math.floor(chance() * list.length)];
const phases: Record<string, number> = {}, told: string[] = []; let steps = 0, unsound = 0, falls = 0, sessions = 0, climbs = 0; const until = Number(minutes) * 3600, from = performance.now();
const holds: Record<string, { times: number; most: number; tops: number[] }> = {}; let had = '';
const count = (name: string) => { phases[name] = (phases[name] ?? 0) + 1; };
while (steps < until) {
  sessions += 1;
  const session = new RideSession({ ...options, stance: of(['regular', 'goofy'] as const) }) as Any, still = chance() < 0.25;
  const water: Any = still ? new PlaneWater({ slopeZ: chance() * 0.7 - 0.2, slopeX: chance() * 0.2 - 0.1, depth: 1 + 4 * chance(), flow: { x: 0, y: chance() - 0.3, z: 3 * chance() } }) : new SwellWater({ height: 0.6 + 2.6 * chance(), period: 8 + 7 * chance(), depth: 2 + 5 * chance(), direction: chance() * 0.6 - 0.3 });
  if (chance() < 0.5) session.rider.setSlowBoard(chance() < 0.5); if (chance() < 0.5) session.rider.setQuickHands(of(['off', 'on', 'late'] as const));
  session.reset(new Vector3(0, 0, 0), chance() * 1 - 0.5, water);
  let input: Any = { paddle: false, popUp: false, steer: 0 }, change = 0, was = session.phase, climbing = false;
  for (let n = 0; n < 60 * 45 && steps < until; n += 1, steps += 1) {
    if (n >= change) {
      change = n + 6 + Math.floor(80 * chance() ** 2);
      input = { paddle: chance() < 0.55, sprint: chance() < 0.3, popUp: chance() < 0.2, steer: of([-1, -0.5, 0, 0, 0.5, 1]), trim: of([-1, 0, 0, 1]), crouch: of([0, 0, 1, chance()]), compress: of([0, 0, 1, chance()]), snap: of([0, 0, 0, 1, chance()]), hand: chance() < 0.15,
        ...(chance() < 0.2 ? { rotate: 2 * chance() - 1 } : {}), duckDive: of([0, 0, 0, 1, chance()]), reel: chance() < 0.45, frontPump: chance() < 0.25, backFoot: chance() < 0.2 };
      const dice = chance();
      if (dice < 0.05) session.place({ x: 4 * chance(), z: 40 * chance() - 20, heading: 2.4 * chance() - 1.2, speed: 10 * chance(), phase: chance() < 0.85 ? 'standing' : 'prone', followSurface: chance() < 0.6, ...(chance() < 0.5 ? { posture: 'plumb' } : {}) }, water);
      else if (dice < 0.06 || (session.phase === 'fallen' && dice < 0.12) || session.breath.empty) session.reset(new Vector3(0, 0, 0), chance() - 0.5, water);
      if (!session.rider.attached && chance() < 0.3) session.rider.stance = of(['regular', 'goofy'] as const);
    }
    session.step(1 / 60, water, input); water.advance?.(1 / 60); input = { ...input, popUp: false, frontPump: false };
    { const hands = session.ducking ? 'dive' : session.recovery.state !== 'free' ? 'swimmer' : session.rider.attached ? '' : 'loose', turns = session.board.angularVelocity.length(); if (hands) { const h = holds[hands] ??= { times: 0, most: 0, tops: [] }; if (hands !== had) { h.times += 1; h.tops.push(0); } h.most = Math.max(h.most, turns); h.tops[h.tops.length - 1] = Math.max(h.tops[h.tops.length - 1], turns); } had = hands; }
    const { phase } = session; count(phase); if (session.ducking) count('(ducking)'); if (session.rider.climbingOn) { count('(climbing on)'); if (!climbing) climbs += 1; } climbing = Boolean(session.rider.climbingOn); if (session.rider.frontPumpProbe?.on) count('(pumping)');
    if (phase === 'fallen' && was !== 'fallen') falls += 1; was = phase;
    if ('sound' in session && !session.sound) {
      unsound += 1; const { board, rider, surfer } = session, bad: string[] = [], look = (name: string, v: Any) => { if (![v.x, v.y, v.z, v.w ?? 0].every(Number.isFinite)) bad.push(name); };
      look('board place', board.position); look('board speed', board.velocity); look('board turning', board.angularVelocity); look('board lie', board.orientation); look('rider speed', rider.velocity); look('rider turning', rider.angularVelocity);
      for (const [name, v] of Object.entries({ twist: rider.twist.angle, hip: rider.hip.angle, trunk: rider.trunk.angle, swing: rider.swing.angle, drawnTwist: rider.drawnTwist })) if (!Number.isFinite(v as number)) bad.push(name);
      for (let part = 0; part < 7; part += 1) look(`drawn ${part}`, rider.renderPoint(part, board, new Vector3()));
      surfer.nodes.forEach((node: Any, k: number) => { look(`node ${k}`, node.position); look(`node ${k} speed`, node.velocity); });
      if (told.length < 6) told.push(`ride ${sessions}, step ${n}, ${phase}, surfer in the water ${surfer.active}, ducking ${Boolean(session.ducking)}: ${bad.join(', ')}`); break;
    }
  }
}
console.log(`${plain ? 'a surfer without switches' : `${spot} ${size}`}, salt ${salt}: ${(steps / 3600).toFixed(0)} minutes of the game in ${((performance.now() - from) / 1000).toFixed(0)} s, ${sessions} surfers, ${falls} falls, ${climbs} times climbed on; NOT SOUND ${unsound} times; steps in ${Object.entries(phases).map(([k, v]) => `${k} ${v}`).join(', ')}`);
for (const [name, h] of Object.entries(holds)) { const s = [...h.tops].sort((x, y) => x - y), q = (p: number) => s[Math.min(s.length - 1, Math.floor(p * s.length))].toFixed(1); console.log(`   board ${name}: ${h.times} times, turned at most (half, 9 of 10, 99 of 100, the most) ${q(0.5)} ${q(0.9)} ${q(0.99)} ${h.most.toFixed(1)} rad/s`); }
for (const line of told) console.log('  ', line);
