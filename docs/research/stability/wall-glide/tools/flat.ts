/**
 * A surfer standing on still, flat water (no wave): what a hull law does to plain riding. From 6 to 13 m/s, stick in the middle, Crouch, Low or tall: the board's trim, the length wet, the tail under, the speed after 1 and 3 s,
 * and with the stick over (0.8, in Low) the way turned after 1 and 2 s and the speed kept. Real boards: trim 5 to 7.5 degrees at 9 m/s, 9 to 12 at 6 (`../../pitch-ledger/README.md`), and the length wet 0.55 to 0.70 (clips, at the foot of the wall).
 *   node_modules/.bin/rolldown docs/research/stability/wall-glide/tools/flat.ts -o <out>/flat.mjs --format esm --platform node && ARMS='["","wallGlide=on"]' node <out>/flat.mjs
 */
import '../../../../../scripts/stability-location';
import { readFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { surfZoneConfigFor } from '../../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../../src/game/SurfConditions';
import { BoardBody } from '../../../../../src/physics/BoardBody';
import { PlaneWater } from '../../../../../src/physics/PlaneWater';
import { RideSession, type RideSessionOptions } from '../../../../../src/physics/RideSession';
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const D = 180 / Math.PI, ADDRESS = readFileSync(process.env.ADDRESS!, 'utf8').trim().replace(/^.*\?/, ''), ARMS = JSON.parse(process.env.ARMS ?? '["","wallGlide=on"]') as string[];
const KEYS = ['rider', 'feltFrame', 'riderBody', 'stanceReach', 'cueLater', 'plantFloor', 'flows', 'legTwist', 'deckHollow', 'frontPump', 'reverseDip', 'climbUnder', 'fastRail', 'bothHeld', 'waterPicture', 'legPace', 'standRise', 'balanceKnees', 'comeUp', 'leanIn', 'slowBoard', 'quickHands', 'turnForce', 'snapMove', 'wallGlide'];
function options(extra: string): RideSessionOptions {
  (globalThis as Any).location = { search: `?${ADDRESS}${extra ? `&${extra}` : ''}` };
  const config = surfZoneConfigFor(physicalSettingsFor('canyon', { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' }), 1, true) as Any;
  return Object.fromEntries(KEYS.filter((key) => config[key] !== undefined).map((key) => [key, config[key]])) as RideSessionOptions;
}
BoardBody.pitchLedger = true;
const nose = new Vector3(), f = (x: number, n = 1): string => x.toFixed(n);
for (const hand of ['tall', 'crouch', 'compress', 'turn'] as const) for (const speed of [6, 8, 10, 13]) for (const arm of ARMS) {
  const water = new PlaneWater({ depth: 3 }), session = new RideSession(options(arm)), board = session.board as Any; session.place({ x: 0, z: 0, heading: 0, speed, phase: 'standing' }, water);
  const at: number[] = [], way: number[] = []; let trim = 0, wet = 0, tail = 0, n = 0, fell = 0, v1 = 0, press = 0;
  for (let i = 0; i < 240; i += 1) {
    session.step(1 / 60, water, { paddle: false, popUp: false, steer: hand === 'turn' && i >= 60 ? 0.8 : 0, ...(i >= 12 && (hand === 'compress' || hand === 'turn') ? { compress: 1 } : {}), ...(i >= 12 && hand === 'crouch' ? { crouch: 1 } : {}) } as Any);
    const v = Math.hypot(board.velocity.x, board.velocity.z); at.push(v); way.push(Math.atan2(board.velocity.x, board.velocity.z) * D); if (!fell && !session.rider.attached) fell = (i + 1) / 60;
    if (i >= 60 && i < 120 && !fell) { nose.set(0, 0, 1).applyQuaternion(board.orientation); trim += Math.asin(nose.y) * D; wet += board.pitchCentres.wetFore / 1.778; press += board.pitchCentres.liftAt; tail += -(board.position.y - 0.889 * nose.y); v1 += v; n += 1; }
  }
  const turned = (i: number): number => Math.abs(way[i] - way[59]);
  console.log(`${hand.padEnd(8)} ${String(speed).padStart(2)} m/s ${arm.replace(/.*wallGlide=/, '').slice(0, 14).padEnd(14)} | second 1 to 2: ${f(v1 / n)} m/s, trim ${f(trim / n)}, wet to ${f(wet / n, 2)}, tail ${f(100 * tail / n, 0)} cm, press at ${f(press / n, 2)} m | after 1 s ${f(at[59])} 2 s ${f(at[119])} 4 s ${f(at[239])} m/s${hand === 'turn' ? ` | round after 0.5, 1, 2 s ${f(turned(89), 0)} ${f(turned(119), 0)} ${f(turned(179), 0)}` : ''}${fell ? ` | fell ${f(fell, 2)}` : ''}`);
}
