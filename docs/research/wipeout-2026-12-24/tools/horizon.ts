/**
 * How far the picture moves from one to the next at a fall (`?fallView=steady`). The film's own falls (`surferFilm.ts`, `"back": true`),
 * ridden without a page: `PhysicalMode` itself makes every picture's camera from the surf zone's snapshots, at 16 to 9 and
 * 1600 by 900. One ride, several cameras that look at it: today's, today's with only the false speed taken out
 * (`nospeed`), and the switch's; each at 60 pictures a second, at 30, and with one picture 50 ms late at the fall and one at the way back.
 * A picture's move: how far the horizon in its middle stands from where the last picture had it, up and across, pixels.
 * `VIEW=steady` lets the switch's camera be the one that passes the keys on, `today` the other: with the same digest of
 * every step the ride and the physics are the same to the bit. `RETRY=1`: R two seconds after the fall. `MENU=1`: the picture's size changes at the fall.
 * `FOLLOW=1`: `steady` beside `follow` and `follow30` instead, with the camera's height over the water, whether hips and
 * board are in the picture, and the next wave: the first crest seaward of the surfer that stands a metre over the trough before it, how far
 * off, and whether it can be seen (in the picture, no water before it) right behind the surfer, or up to 15 m to either side.
 * Env: RIDE (the film's JSON) ADDRESS OUT [VIEW] [RETRY] [MENU] [AFTER].
 */
import '../../../../scripts/stability-location';
import { createHash } from 'node:crypto';
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { Scene, Vector3, type PerspectiveCamera } from 'three';
import { PhysicalMode } from '../../../../src/game/PhysicalMode';
import { LocalSurfZone } from '../../../../src/game/SurfZoneHost';
import { physicalSettingsFor } from '../../../../src/game/SurfConditions';
import { backKeys } from '../../../../src/dev/filmKeys';
import { createWaterSample } from '../../../../src/physics/SurfWater';
import { inTakeOffWindow, playerCue, speedThroughWater } from '../../../../src/physics/takeOffCue';
import { WaveFrameGauge } from '../../../../src/physics/waveFrame';
import { FlatSurfaceSource } from '../../../../src/scene/FlatSurfaceSource';
import { WaterSurface } from '../../../../src/scene/WaterSurface';

type Any = any;
const E = process.env, STEP = 1 / 60, DEG = 180 / Math.PI, HIGH = 900, emit = (o: unknown) => appendFileSync(E.OUT!, `${JSON.stringify(o)}\n`);
const r = (v: number, n = 2) => Number(v.toFixed(n));
writeFileSync(E.OUT!, '');
(globalThis as Any).location = { search: readFileSync(E.ADDRESS!, 'utf8').trim() };
const film = JSON.parse(readFileSync(E.RIDE!, 'utf8')) as Any, settings = physicalSettingsFor('canyon', { swell: film.swell, tide: 'mid', wind: 'calm', time: 'midday' } as Any, { stage: 2, compute: 'cpu' } as Any);

/** `FOLLOW=1`: hips and board in the picture; the next crest's distance (0, none), whether it is seen straight behind the surfer, and at all; the same again with the look raised by 12 degrees. */
function inPicture(mode: PhysicalMode, camera: PerspectiveCamera, raised = false): number[] {
  camera.updateMatrixWorld();
  const { rider, board } = mode.host!.snapshot, at = (x: number, z: number) => mode.host!.heightAt(x, z), p = new Vector3();
  const inside = (x: number, y: number, z: number) => { p.set(x, y, z).project(camera); return Math.abs(p.x) < 1 && Math.abs(p.y) < 1 && p.z < 1; };
  const crest = (x: number, z0: number): Vector3 | undefined => {
    let low = at(x, z0), top = -Infinity, topZ = z0;
    for (let z = z0 - 1; z > z0 - 90; z -= 0.5) {
      const h = at(x, z);
      if (top === -Infinity) { if (h > low + 1) { top = h; topZ = z; } else low = Math.min(low, h); } else if (h > top) { top = h; topZ = z; } else if (h < top - 0.5) return new Vector3(x, top, topZ);
    }
    return undefined;
  };
  const seen = (c: Vector3 | undefined) => {
    if (!c || !inside(c.x, c.y, c.z)) return false;
    for (let s = 0.02; s < 0.985; s += 0.02) { p.copy(camera.position).lerp(c, s); if (p.y < at(p.x, p.z) - 0.05) return false; }
    return true;
  };
  const [x, , z] = rider, own = crest(x, z); let any = seen(own);
  for (let side = -15; side <= 15 && !any; side += 3) any = seen(crest(x + side, z));
  return [inside(rider[0], rider[1], rider[2]) ? 1 : 0, inside(board[0], board[1], board[2]) ? 1 : 0, own ? r(z - own.z) : 0, own ? r(own.y - at(x, z)) : 0, seen(own) ? 1 : 0, any ? 1 : 0, ...(raised ? [] : inPicture(mode, camera.clone().rotateX(12 / DEG), true).filter((_, i) => i !== 2 && i !== 3))];
}

/** One camera on the ride: the game's page code, its pictures at its own times. */
class Watcher {
  readonly mode = new PhysicalMode(new Scene());
  private readonly look = new Vector3();
  private last?: { pitch: number; yaw: number };
  private waiting = 0;
  readonly rows: Any[] = [];
  constructor(readonly name: string, readonly kind: 'today' | 'nospeed' | 'steady' | 'follow' | 'follow30', readonly rate: 60 | 30 | 'late') {}
  async start(host: LocalSurfZone | undefined): Promise<void> {
    const { mode, kind } = this, water = new WaterSurface(new FlatSurfaceSource());
    // The first makes the sea; the others only look at it.
    await mode.start(settings, film.seed, water, { componentCount: 64 }, host && (() => Object.create(host, { advance: { value: () => {} }, dispose: { value: () => {} } }) as LocalSurfZone));
    mode.setFallView(kind === 'today' || kind === 'nospeed' ? undefined : kind);
    // Only the camera is asked: what else a picture draws is left out.
    for (const part of [mode.farField, mode.lipSheet, mode.bubbles, mode.spray] as Any[]) part.update = () => {};
    mode.camera.resize(16 / 9);
    if (kind === 'nospeed') {
      const m = mode as Any, was = m.followMotion.bind(m); let before = false;
      m.followMotion = (h: Any, t: number, fallen: boolean) => {
        const { followedAt: at, follow } = m, gap = t - at.seaTime;
        if (fallen !== before && gap > 0) for (const axis of ['x', 'y', 'z']) at[axis] = follow.position[axis] - follow.velocity[axis] * gap;
        before = fallen; was(h, t, fallen);
      };
    }
  }
  /** After a step of the sea: a picture, if one is due. `hold`: steps the late picture leaves out. */
  picture(t: number, fell: number | undefined, on: boolean, late: boolean): void {
    this.waiting += 1;
    if (this.rate === 30 ? this.waiting < 2 : this.rate === 'late' && late) return;
    const dt = this.waiting * STEP; this.waiting = 0;
    this.mode.update(dt);
    const camera = this.mode.camera.camera as PerspectiveCamera; camera.updateMatrixWorld(); camera.getWorldDirection(this.look);
    const pitch = Math.asin(this.look.y), yaw = Math.atan2(this.look.x, this.look.z), focal = HIGH / 2 / Math.tan(camera.fov / 2 / DEG), before = this.last;
    if (before) {
      const turn = Math.atan2(Math.sin(yaw - before.yaw), Math.cos(yaw - before.yaw)), lead = (this.mode as Any).follow.velocity, up = focal * (Math.tan(pitch) - Math.tan(before.pitch)), across = focal * Math.tan(turn);
      this.rows.push([r(t, 4), r(up, 3), r(across, 3), on ? 1 : 0, r(camera.position.x, 4), r(camera.position.y, 4), r(camera.position.z, 4), r(pitch * DEG, 4), r(yaw * DEG, 4), r(lead.x), r(lead.y), r(lead.z), (this.mode as Any).steadyFollow?.easing ? 1 : 0, r(camera.position.y - this.mode.host!.heightAt(camera.position.x, camera.position.z)), r((this.mode as Any).follow.fall?.share ?? 0), ...(E.FOLLOW && fell !== undefined ? inPicture(this.mode, camera) : [])]);
    }
    this.last = { pitch, yaw };
  }
}

const watchers = E.FOLLOW ? [new Watcher('steady60', 'steady', 60), new Watcher('follow60', 'follow', 60), new Watcher('up30', 'follow30', 60), new Watcher('follow30', 'follow', 30), new Watcher('up3030', 'follow30', 30), new Watcher('followlate', 'follow', 'late')] : [E.VIEW === 'steady' ? new Watcher('steady60', 'steady', 60) : new Watcher('today60', 'today', 60), E.VIEW === 'steady' ? new Watcher('today60', 'today', 60) : new Watcher('steady60', 'steady', 60),
  new Watcher('nospeed60', 'nospeed', 60), new Watcher('today30', 'today', 30), new Watcher('steady30', 'steady', 30), new Watcher('todaylate', 'today', 'late'), new Watcher('steadylate', 'steady', 'late')];
const [first] = watchers; await first.start(undefined);
const host = first.mode.host as LocalSurfZone; for (const other of watchers.slice(1)) await other.start(host);
const runner = host.runner as Any, sim = runner.simulation, { solver } = sim, { water, session } = runner, { config } = sim;
runner.setSprayEnabled?.(false);
const direction = (config.directionDegrees * Math.PI) / 180, gauge = new WaveFrameGauge({ directionX: Math.sin(direction), directionZ: Math.cos(direction) });
const sample = createWaterSample(), CUE = config.cueLater === 'on', way = film.way ?? -1, keys = backKeys(), nose = new Vector3(), digest = createHash('sha256');
let standAt: number | undefined, popAt: number | undefined, fell: number | undefined, lay: number | undefined, climbs: number | undefined, seen = false, sprint = false, trimmed = false, retried = false, lateFor = 0, steps = 0, before = '';
const tick = () => Math.round(solver.time / STEP), placed = Math.round(film.placed / STEP);
while (tick() < placed - 1) first.mode.advance(Math.min(12, placed - 1 - tick()), { paddle: false, popUp: false, steer: 0 });
first.mode.place(film.placement);

while (solver.time < (retried ? fell! + 6 : lay !== undefined ? lay + 1.5 : fell !== undefined ? fell + 25 : film.placed + 40)) {
  const t = solver.time + STEP, { board, rider } = session, since = t - (standAt ?? t); let input: Any = { paddle: false, sprint: false, popUp: false, steer: 0 };
  const f = gauge.update(water, board.centerOfMass, board.velocity, STEP, 55);
  if (fell !== undefined) input = retried ? input : { ...input, ...keys({ since: solver.time - fell, attached: rider.attached, holding: session.recovery.state !== 'free' }) };
  else if (session.phase === 'standing') {
    nose.set(0, 0, 1).applyQuaternion(board.orientation); const off = way * Math.atan2(nose.x, nose.z) * DEG;
    input.steer = since < 1 ? 0 : off < film.along - 8 ? way : off > film.along + 12 ? -way : 0; if (film.steer) { let v = 0; for (const [from, value] of film.steer) if (since >= from) v = value; input.steer = way * v; } input.steer += 0;
    if (since >= 0.2) input.compress = 1;
    if (!trimmed && speedThroughWater(board, water, sample) >= 4.4) trimmed = true; if (!trimmed) input.trim = 1;
  } else if (session.phase === 'prone') {
    if (f.valid && f.aheadOfCrest > 3 && f.crestSpeed > 2) seen = true;
    const closing = f.crestSpeed - f.speedShoreward, to = seen && f.valid && f.aheadOfCrest > 0 && closing > 0.5 ? f.aheadOfCrest / closing : Infinity;
    const today = rider.popUpCue || inTakeOffWindow(f), cue = playerCue(today, today && CUE ? speedThroughWater(board, water, sample) : 0, CUE);
    if (popAt === undefined && seen && !sprint && to <= 2) sprint = true;
    const pop = popAt === undefined && seen && cue; if (pop) popAt = t;
    input = { paddle: !pop && popAt === undefined, sprint: sprint && !pop, popUp: pop, steer: 0 };
  }
  if (E.RETRY && fell !== undefined && !retried && solver.time - fell >= 2) { retried = true; emit({ kind: 'retry', t: solver.time }); first.mode.retry(); }
  first.mode.advance(1, input);
  const was = fell === undefined, wasOn = climbs !== undefined;
  if (session.phase === 'standing' && standAt === undefined) standAt = solver.time;
  // As the film: a fall on the way up counts too.
  if ((standAt ?? popAt) !== undefined && fell === undefined && !rider.attached) { fell = solver.time; if (E.MENU) for (const w of watchers) w.mode.camera.resize(4 / 3); }
  if (fell !== undefined && !retried) { if (climbs === undefined && rider.attached) climbs = solver.time; if (climbs !== undefined && lay === undefined && rider.attached && rider.phase === 'prone' && !rider.climbingOn) lay = solver.time; }
  // The late picture: 50 ms, over the fall and over the start of the climb.
  if ((was && fell !== undefined) || (!wasOn && climbs !== undefined)) lateFor = 3;
  steps += 1; digest.update(JSON.stringify([board.centerOfMass, board.velocity, board.orientation, board.angularVelocity, session.surfer.active ? session.surfer.nodes.map((n: Any) => [n.position, n.velocity]) : rider.phase, session.leash.tension, input]));
  if (was && fell !== undefined) before = digest.copy().digest('hex').slice(0, 16);
  lateFor = Math.max(0, lateFor - 1);
  for (const w of watchers) w.picture(solver.time, fell, rider.attached, lateFor > 0);
}
emit({ kind: 'ride', version: 8, name: film.name, view: E.VIEW ?? 'today', pop: popAt, stand: standAt ?? null, fell, climbs, lay, steps, upToTheFall: before, whole: digest.digest('hex').slice(0, 16) });
for (const w of watchers) emit({ kind: 'pictures', watcher: w.name, columns: ['t', 'up', 'across', 'on', 'x', 'y', 'z', 'pitch', 'yaw', 'leadX', 'leadY', 'leadZ', 'eased', 'overWater', 'share', 'hips', 'board', 'crestOff', 'crestUp', 'crestSeen', 'crestAnywhere', 'hips12', 'board12', 'crestSeen12', 'crestAnywhere12'], rows: w.rows });
