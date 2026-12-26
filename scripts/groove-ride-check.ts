/**
 * `?boardGroove=on` and `?boardSplash=engine` (SPLASH=engine) only read the hull: the same rides with the switch on and off, to the bit
 * (`docs/research/board-splash-2026-12-23`). One process an arm, on the game's own `SurfZoneRunner` and the test wave:
 *
 *   ./node_modules/.bin/rolldown scripts/groove-ride-check.ts -o dist/scripts/groove-ride-check.mjs --format esm --platform node
 *   env GROOVE=on OUT=<file> RIDES=60 node --max-old-space-size=3200 dist/scripts/groove-ride-check.mjs      (and GROOVE=off; and with SPLASH=engine)
 *
 * A line a ride: its script, how it ended, and a hash over the board's place, turn and speeds and the drawn surfer after
 * every step, with the whole water's state at its end. With the switch on also how deep the groove was, by speed.
 *
 * Both arms whole, in the same order, each in one fresh process: a ride depends on the rides before it in its process,
 * so an arm that was restarted halfway differs without the switch having done anything.
 */
import './stability-location';
import { ADDRESS_FILE, readAddress, withExtra } from './stability-address';
import { createHash } from 'node:crypto';
import { appendFileSync, writeFileSync } from 'node:fs';
import { surfZoneConfigFor } from '../src/game/PhysicalMode';
import { physicalSettingsFor } from '../src/game/SurfConditions';
import { testWaveOverrides, testWaveStart } from '../src/game/testWave';
import { GROOVE_STRIDE } from '../src/wave/boardGroove';
import { SPLASH_AT, SPLASH_STRIDE } from '../src/wave/boardSplash';
import { SURF_ZONE_STEP, SurfZoneRunner, type RideRequest } from '../src/wave/SurfZoneRunner';
import { TEST_WAVE, type TestWaveMode } from '../src/wave/testWave';

const OUT = process.env.OUT!;
const ON = process.env.GROOVE === 'on';
/** The splash's amounts (`&splashAmount`) are the page's alone: they never reach the ride. */
const SPLASH = process.env.SPLASH === 'engine';
const RIDES = Number(process.env.RIDES ?? 60);
const HOLD = Number(process.env.HOLD ?? 4);

const scripts: { tw: TestWaveMode; stance: string; steer: number; from: number; till: number }[] = [];
for (const [from, till] of [[1, 2], [0.5, 2.5], [1.5, 1.9]]) for (const tw of ['ride', 'catch'] as const)
  for (const stance of ['none', 'crouch', 'compress', 'snap']) for (const steer of [1, -1, 0]) scripts.push({ tw, stance, steer, from, till });

writeFileSync(OUT, '');
let left = RIDES;
for (const tw of ['ride', 'catch'] as const) {
  const mine = scripts.slice(0, RIDES).filter((s) => s.tw === tw);
  const search = withExtra(readAddress(process.env.ADDRESS ?? ADDRESS_FILE, ''), `&testWave=${tw}${ON ? '&boardGroove=on' : ''}${SPLASH ? '&boardSplash=engine' : ''}`);
  (globalThis as { location?: { search: string } }).location = { search };
  const settings = { ...physicalSettingsFor('canyon', { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' }), tide: 0, windSpeed: 0 };
  const config = surfZoneConfigFor(settings, TEST_WAVE.seed, false, testWaveOverrides(tw, undefined));
  if ((config.boardGroove === 'on') !== ON || (config.boardSplash === 'engine') !== SPLASH) throw new Error('the switch did not arrive');
  const runner = new SurfZoneRunner(config, { rider: true });
  const { simulation } = runner;
  const start = simulation.exportState();
  const buffers = runner.createBuffers();
  for (const script of mine) {
    if (left-- <= 0) break;
    simulation.importState(start);
    runner.invalidateTubeApproach();
    const hash = createHash('sha1');
    let stood = Number.NaN;
    let popped = false;
    let end = 'held';
    const deep: Record<string, number> = {};
    let thrown = 0;
    let step = 0;
    for (; step < 12 / SURF_ZONE_STEP; step += 1) {
      const t = step * SURF_ZONE_STEP;
      const ride = runner.status().ride;
      const lying = step === 0 || ride?.phase === 'prone';
      const since = Number.isNaN(stood) ? -1 : t - stood;
      const popUp = tw === 'catch' && step > 0 && lying && !popped && !!ride?.cue;
      popped ||= popUp;
      const request: RideRequest = {
        paddle: tw === 'catch' && lying && !popped, popUp, retry: false, steer: since >= script.from && since < script.till ? script.steer : 0,
        ...(script.stance !== 'none' && since >= 0.2 ? { [script.stance]: 1 } : {}), ...(step === 0 ? { place: testWaveStart(tw).placement } : {}),
      };
      runner.advance(1, request);
      runner.fill(buffers);
      const board = runner.session!.board;
      const v = board.velocity;
      const w = board.angularVelocity;
      hash.update(new Uint8Array(buffers.board.buffer)).update(new Uint8Array(buffers.rider.buffer)).update(new Uint8Array(Float64Array.of(v.x, v.y, v.z, w.x, w.y, w.z).buffer));
      if (buffers.groove && buffers.grooveCount) {
        const speed = Math.round(Math.hypot(v.x, v.z));
        for (let n = 0; n < buffers.grooveCount; n += 1) {
          if (buffers.groove[n * GROOVE_STRIDE + 11] >= 0) break;
          deep[speed] = Math.max(deep[speed] ?? 0, Math.round(100 * Math.max(buffers.groove[n * GROOVE_STRIDE + 4], buffers.groove[n * GROOVE_STRIDE + 5])));
        }
      }
      if (buffers.splash && buffers.splashCount) thrown += buffers.splash[(buffers.splashCount - 1) * SPLASH_STRIDE + SPLASH_AT.sheets];
      const phase = runner.status().ride?.phase;
      if (phase === 'standing' && Number.isNaN(stood)) stood = t;
      if (phase === 'fallen') { end = `fell ${(t - stood).toFixed(2)}`; break; }
      if (since >= HOLD) break;
    }
    hash.update(new Uint8Array(buffers.surface.buffer)).update(new Uint8Array(buffers.flow.buffer));
    appendFileSync(OUT, `${JSON.stringify({ ...script, end, steps: step, hash: hash.digest('hex'), ...(ON ? { deep } : {}), ...(SPLASH ? { thrown } : {}) })}\n`);
  }
}
