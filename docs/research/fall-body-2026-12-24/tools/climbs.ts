/**
 * Every climb onto the board after a recorded fall, and what the water does to it: why some roll over. One line a climb.
 * Env: DIRS, ARMS (as `rows.ts`), FOR (s after the fall, 12), ONLY, OUT (jsonl).
 */
import { appendFileSync, writeFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { createWaterSample } from '../../../../src/physics/SurfWater';
import { backKeys, STEP } from './common';
import { forEachFall } from './falls';

type Any = any;
const E = process.env, FOR = Number(E.FOR ?? 12), ARMS = Object.entries(JSON.parse(E.ARMS!)) as [string, Any][];
if (E.OUT) writeFileSync(E.OUT, '');
const D = 180 / Math.PI, up = new Vector3(), nose = new Vector3(), side = new Vector3(), at = createWaterSample();
/** `began`: the climb's start, s after the fall; `from`: the surfer's side of the board, 1 the wave's, -1 the shore's; `across`: the board to the wave's way, degrees (0: nose or tail to it, 90: side on); `slope`: the
 * surface's, degrees; `foam`: when white water reaches the board, s after `began` (absent: not within 3 s), and its height on the board then, m; `least`: the board's least up, `over`: when it is past 60 degrees. */
interface Climb { fall: string; arm: string; wave: string; n: number; began: number; from: number; across: number; slope: number; tilt: number; foam?: number; least: number; over?: number; acrossOver?: number; since: number; /** The chest was over the deck, not only by it for long enough; the body's centre from the board's: aside and over the deck, m; the trunk from the vertical, degrees; the body's speed against the board's, m/s; how fast the body turned just before, which the pair goes on with, and that about the board's length, the rail it climbs over going down, rad/s. */ joined: boolean; aside: number; high: number; lean: number; speed: number; spin: number; roll: number }
const all: Climb[] = [];
for (const [arm, extra] of ARMS) for (const dir of E.DIRS!.split(',')) forEachFall(dir, (f) => {
  const s = f.session, keys = backKeys(), b = s.board;
  let t = 0, n = 0, climb: Climb | undefined, held: number | undefined;
  const across = () => { nose.set(0, 0, 1).applyQuaternion(b.orientation); return Math.acos(Math.min(1, Math.abs(nose.z) / Math.hypot(nose.x, nose.z))) * D; };
  while (t < FOR && f.next([b.position, s.surfer.active ? s.surfer.nodes[0].position : b.position])) {
    const on0 = s.rider.attached, body = s.surfer.active ? s.surfer.centerOfMass(new Vector3()) : undefined;
    if (!on0 && s.recovery.state !== 'free') held ??= t;
    const joins = s.recovery.underReport.joins, q = b.orientation.clone().invert(), trunk = s.surfer.active ? s.surfer.nodes[1].position.clone().sub(s.surfer.nodes[0].position).normalize() : undefined, moved = s.surfer.active ? s.surfer.linearMomentum(new Vector3()).divideScalar(s.surfer.mass).sub(b.velocity).length() : 0, from = body?.clone().sub(b.position).applyQuaternion(q), from0 = q, turning: Vector3 = s.surfer.active ? s.surfer.spin(new Vector3()) : new Vector3();
    s.step(STEP, f.own, { paddle: false, popUp: false, steer: 0, ...keys(t, on0, s.recovery.state !== 'free') }); if (f.strikes) s.strike(f.lip); t += STEP;
    if (!s.rider.attached) { if (on0) { climb = undefined; held = undefined; } continue; }
    f.water.sampleAt(b.position.x, f.water.surfaceAt(b.position.x, b.position.z) - 0.05, b.position.z, at);
    up.set(0, 1, 0).applyQuaternion(b.orientation);
    if (!on0) {
      n += 1; side.copy(body!).sub(b.position);
      climb = { fall: `${dir.split('/').pop()} ${f.name} ${f.style}`, arm, wave: `${dir.split('/').pop()} ${f.n}`, n, began: t, from: Math.sign(-side.z), across: across(), slope: Math.atan(Math.hypot(at.slopeX, at.slopeZ)) * D, tilt: Math.acos(Math.min(1, up.y)) * D, least: 1, since: t - (held ?? t), joined: s.recovery.underReport.joins > joins, aside: Math.abs(from!.x), high: from!.y, lean: Math.acos(Math.min(1, trunk!.y)) * D, speed: moved, spin: turning.length(), roll: turning.clone().applyQuaternion(from0!).z * -Math.sign(from!.x) }; all.push(climb);
    }
    if (!climb || t - climb.began > 3) continue;
    if (climb.foam === undefined && (at.lensShare !== undefined || (at.voidFraction ?? 0) > 0.05)) climb.foam = t - climb.began;
    climb.least = Math.min(climb.least, up.y); if (up.y < 0.5 && climb.over === undefined) { climb.over = t - climb.began; climb.acrossOver = across(); }
  }
}, { extra, only: E.ONLY ? (name, style) => E.ONLY!.split(',').some((x) => x === name || x === style || x === `${name} ${style}`) : undefined });
if (E.OUT) for (const c of all) appendFileSync(E.OUT, `${JSON.stringify(c)}\n`);
