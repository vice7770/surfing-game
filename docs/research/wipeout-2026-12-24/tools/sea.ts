/**
 * The two filmed falls again outside the page, on the game's own runner, with copies of the fallen surfer that go on under other conditions from the same moment.
 * Env: OUT, KEYS, ADDRESS, SECOND=1 (the second set of copies), FIRST=1 (see below; the unchanged copy and the built switch), RIDES (files, by comma), LYINGCODE=1 (the living body's code: copies with it too).
 */
import '../../../../scripts/stability-location';
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { surfZoneConfigFor } from '../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../src/game/SurfConditions';
import { RideSession } from '../../../../src/physics/RideSession';
import { createWaterSample } from '../../../../src/physics/SurfWater';
import { inTakeOffWindow, playerCue, speedThroughWater } from '../../../../src/physics/takeOffCue';
import { WaveFrameGauge } from '../../../../src/physics/waveFrame';
import { SurfZoneRunner } from '../../../../src/wave/SurfZoneRunner';
import { backKeys, copyFall, likeTheDive, makeWater, moveForward, noAir, Reader, STEP, trueSlice, waitForSurface, watchHands } from './common';

type Any = any;
const E = process.env, DEG = 180 / Math.PI, out = (o: unknown) => appendFileSync(E.OUT!, `${JSON.stringify(o)}\n`);
writeFileSync(E.OUT!, '');
(globalThis as Any).location = { search: readFileSync(E.ADDRESS!, 'utf8').trim() };
const rides = E.RIDES!.split(',').map((f) => JSON.parse(readFileSync(f, 'utf8')) as Any).sort((p, q) => p.placed - q.placed);
const config: Any = { ...(surfZoneConfigFor(physicalSettingsFor('canyon', { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' } as Any, { stage: 2, compute: 'auto' } as Any) as Any, 1, true) as Any), compute: 'cpu', seed: rides[0].seed };
const opts: Any = {}; for (const key of readFileSync(E.KEYS!, 'utf8').trim().split(',')) if (config[key] !== undefined) opts[key] = config[key];
const runner: Any = new SurfZoneRunner(config, { rider: true }), solver = runner.simulation.solver, main: Any = runner.session;
runner.setSprayEnabled?.(false);
const water = makeWater(runner.water), clear = noAir(water), CUE = config.cueLater === 'on', way = -1;
out({ kind: 'control', t: solver.time, seed: config.seed, opts: Object.keys(opts).length, code: E.LYINGCODE ? 'lying' : 'now' });
const vs = createWaterSample(), nose = new Vector3();
const wall = Date.now(), watched = watchHands(main);
interface Copy { name: string; session: Any; reader: Reader; water: Any; keys: ReturnType<typeof backKeys>; paddleAfter?: boolean; rest?: 'idle' | 'paddle'; swims?: boolean }
for (const ride of rides) {
  const placeTick = Math.round(ride.placed / STEP), tick = () => Math.round(solver.time / STEP);
  while (tick() < placeTick - 1) runner.advance(1, { paddle: false, popUp: false, steer: 0, retry: false });
  const gauge = new WaveFrameGauge({ directionX: Math.sin((config.directionDegrees * Math.PI) / 180), directionZ: Math.cos((config.directionDegrees * Math.PI) / 180) });
  let place: Any = ride.placement, standAt: number | undefined, popAt: number | undefined, fell: number | undefined, seen = false, sprint = false, trimmed = false, lay: number | undefined;
  const reader = new Reader(main, runner.water, watched), keys = backKeys(), copies: Copy[] = [];
  const add = (name: string, session: Any, w: Any = water, more: Partial<Copy> = {}) => copies.push({ name, session, water: w, reader: new Reader(session, w), keys: backKeys(), ...more });
  const fresh = (name: string, x: number, z: number, more: Partial<Copy>, extra: Any = {}, w: Any = water) => { const s: Any = new RideSession({ ...opts, ...extra }); s.place({ x, z, heading: 0, speed: 0, phase: 'prone' }, w); add(name, s, w, more); };
  const stepCopies = () => { for (const c of copies) {
      const since = solver.time - STEP - fell!, on = c.session.rider.attached, lies = on && c.session.phase === 'prone' && !c.session.rider.climbingOn;
      const k: Any = c.rest ? { popUp: false, reel: false } : c.keys(since, on, c.session.recovery.state !== 'free');
      c.session.step(STEP, c.water, { paddle: c.rest === 'paddle' || Boolean(c.swims && since >= 1 && !lies) || Boolean(c.paddleAfter && lies), steer: 0, ...k });
  } };
  // FIRST=1: the copies step just before the game's surfer, inside the same call: on the water as that surfer finds it, not as it is once pushed by that surfer.
  if (E.FIRST) { const ship = main.step.bind(main); main.step = (dt: number, w: Any, input: Any) => { if (fell !== undefined) stepCopies(); ship(dt, w, input); };
    const strike = main.strike.bind(main); main.strike = (lip: Any) => { strike(lip); if (fell !== undefined) for (const c of copies) c.session.strike(lip); }; }
  const until = ride.placed + 40;
  while (solver.time < until && !(fell !== undefined && solver.time > fell + 13)) {
    const t = solver.time + STEP, { board } = main;
    const frame = gauge.update(runner.water, board.centerOfMass, board.velocity, STEP, 55);
    let input: Any = { paddle: false, sprint: false, popUp: false, steer: 0 };
    if (fell !== undefined) input = { ...input, ...keys(solver.time - fell, main.rider.attached, main.recovery.state !== 'free') };
    else if (main.phase === 'standing') {
      const s = Math.max(0, t - (standAt ?? t)); nose.set(0, 0, 1).applyQuaternion(board.orientation); const off = way * Math.atan2(nose.x, nose.z) * DEG;
      input.steer = way * (s < 1 ? 0 : off < ride.along - 8 ? 1 : off > ride.along + 12 ? -1 : 0);
      for (const [from, value] of ride.compress ?? []) if (s >= from && value > 0) input.compress = value;
      if (ride.trim) { if (!trimmed && speedThroughWater(board, runner.water, vs) >= 4.4) trimmed = true; if (!trimmed) input.trim = 1; }
    } else if (main.phase === 'prone' && !place) {
      if (frame.valid && frame.aheadOfCrest > 3 && frame.crestSpeed > 2) seen = true;
      const closing = frame.crestSpeed - frame.speedShoreward, to = seen && frame.valid && frame.aheadOfCrest > 0 && closing > 0.5 ? frame.aheadOfCrest / closing : Infinity;
      const today = main.rider.popUpCue || inTakeOffWindow(frame), cue = playerCue(today, today && CUE ? speedThroughWater(board, runner.water, vs) : 0, CUE);
      if (popAt === undefined && seen && !sprint && to <= 2) sprint = true;
      const pop = popAt === undefined && seen && cue; if (pop) popAt = t;
      input = { paddle: !pop && popAt === undefined, sprint: sprint && !pop, popUp: pop, steer: 0 };
    } else if (place) input = { paddle: true, sprint: false, popUp: false, steer: 0 };
    runner.advance(1, { ...input, retry: false, ...(place ? { place } : {}), seesWhite: true }); place = undefined;
    if (main.phase === 'standing' && standAt === undefined) standAt = solver.time;
    // The copies step on the same water, before a new one is made from this step's fall. With FIRST=1 they already have, in the game's own step (below).
    if (!E.FIRST) stepCopies();
    if ((standAt !== undefined || popAt !== undefined) && fell === undefined && !main.rider.attached) {
      fell = solver.time;
      out({ kind: 'fell', ride: ride.name, t: fell, stand: standAt, pop: popAt, cause: main.separation });
      const copy = (name: string, w: Any = water, extra: Any = {}, more: Partial<Copy> = {}) => { const s: Any = new RideSession({ ...opts, ...extra }); copyFall(main, s, water); add(name, s, w, more); };
      if (E.FIRST) { copy('same'); copy('climbWater=board', water, { climbWater: 'board' }); }
      else if (E.SECOND) {
        const last = () => copies[copies.length - 1].session;
        copy('same'); copy('depth 0.45'); likeTheDive(last(), water, false); copy('like the dive'); likeTheDive(last(), water, true);
        copy('like the dive, slice in the climb'); likeTheDive(last(), water, true); trueSlice(last(), true); copy('slice in the climb'); trueSlice(last(), true);
        copy('swims, slice in the climb', water, {}, { swims: true }); trueSlice(last(), true);
      } else {
      copy('same'); copy('no air', clear); copy('swims too', water, {}, { swims: true });
      copy('true slice'); trueSlice(copies[copies.length - 1].session); copy('forward 20 cm'); moveForward(copies[copies.length - 1].session, 0.2);
      copy('true slice, forward 20 cm'); trueSlice(copies[copies.length - 1].session); moveForward(copies[copies.length - 1].session, 0.2);
      copy('paddles on', water, {}, { paddleAfter: true });
      copy('slice in the climb'); trueSlice(copies[copies.length - 1].session, true); copy('waits'); waitForSurface(copies[copies.length - 1].session, water);
      copy('waits, slice in the climb'); trueSlice(copies[copies.length - 1].session, true); waitForSurface(copies[copies.length - 1].session, water);
      if (E.LYINGCODE) { copy('living', water, { lying: 'body' }); copy('living, no air', clear, { lying: 'body' }); copy('living, paddles on', water, { lying: 'body' }, { paddleAfter: true }); }
      }
      // Never fallen: lying still and paddling 20 m out behind the place where a ride starts.
      fresh('rest outside', ride.placement.x, ride.placement.z - 20, { rest: 'idle' }); fresh('paddling outside', ride.placement.x + 4, ride.placement.z - 20, { rest: 'paddle' });
    }
    if (fell !== undefined && lay === undefined && main.rider.attached && !main.rider.climbingOn) {
      lay = solver.time;
      // Never fallen, set down level at the same place at the moment the fallen surfer lies again.
      const p = main.board.centerOfMass; fresh('set down here', p.x, p.z, { rest: 'idle' }); fresh('set down here, no air', p.x, p.z, { rest: 'idle' }, {}, clear);
    }
    if (fell === undefined) { if (Math.round(t * 60) % 6 === 0) { const p = main.rider.attached ? board.centerOfMass : main.surfer.nodes[0].position; out({ kind: 'way', ride: ride.name, t: +solver.time.toFixed(4), x: +p.x.toFixed(3), y: +p.y.toFixed(3), z: +p.z.toFixed(3), phase: main.phase, v: +Math.hypot(board.velocity.x, board.velocity.z).toFixed(2) }); } reader.read(0); continue; }
    const since = solver.time - fell;
    out({ kind: 'row', ride: ride.name, who: 'game', ...reader.read(since) });
    for (const c of copies) out({ kind: 'row', ride: ride.name, who: c.name, ...c.reader.read(since) });
  }
  out({ kind: 'end', ride: ride.name, wall: (Date.now() - wall) / 1000 });
}
