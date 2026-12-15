/** Replay the takeoff comparison and both earlier runs from the regular lineup. The stick mapping
 * here is Front, with the nose facing shore. No placement, assist or forced cue. */
import { Vector3 } from 'three';
import { DEFAULT_BINDINGS } from '../../src/game/Bindings';
import { Controls } from '../../src/game/Controls';
import { surfZoneConfigFor } from '../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../src/game/SurfConditions';
import { SURF_ZONE_STEP, SurfZoneRunner } from '../../src/wave/SurfZoneRunner';

const settings = physicalSettingsFor('pool', {
  swell: 'big', tide: 'mid', wind: 'calm', time: 'midday', waves: 'peeling',
}, { stage: 2, compute: 'cpu' });

function play(line: 'exit' | 'comparison' | 'delayed' | 'first' | 'retry') {
  const second = line === 'retry';
  const delayed = line === 'delayed';
  const config = surfZoneConfigFor(settings, 1, false, { stage: 2, compute: 'cpu' });
  const runner = SurfZoneRunner.forWorker(config, { rider: true });
  const session = runner.session!;
  const face = runner.simulation.poolWave!;
  const point = new Vector3();
  const buttons = Array<boolean>(17).fill(false);
  const axes = [0, 0, 0, 0];
  let retry = false;
  const controls = new Controls(() => DEFAULT_BINDINGS, {
    retry() { retry = true; }, camera() {}, pause() {},
  }, { target: new EventTarget(), pads: () => [{ kind: 'dualsense', buttons, axes }] });

  // One observation per physics step, including the release between trigger presses.
  // Historical runner-only retry. The solo app starts a fresh pool session.
  const wait = second ? 530 : 0;
  if (wait) runner.advance(wait);
  // Fixed Cross timing for an identical replay even on revisions with no cue.
  // The delayed line has a 100 ms trigger release and ten steps to react.
  const pop = { exit: 223, comparison: 223, delayed: 234, first: 224, retry: 326 }[line];
  const last = { exit: 934, comparison: 660, delayed: 660, first: 606, retry: 524 }[line];
  let cue = false, popSpeed = 0, standing = 0, covered = 0, inside = 0, consecutive = 0, longest = 0;
  let lastCover: number | undefined;
  let firstCue: number | undefined, firstStand: number | undefined, fall: number | undefined;
  for (let frame = 0; frame <= last; frame++) {
    if (runner.cue) firstCue ??= frame;
    const sincePop = frame - pop;
    buttons[3] = second && frame === 0;
    buttons[0] = frame === pop;
    if (line === 'exit' || line === 'comparison' || delayed) {
      const turn = delayed ? 314 : 308;
      buttons[7] = frame < (delayed ? 30 : 35) || (frame >= 36 && frame <= pop) || frame >= turn;
      axes[0] = 0;
      if (frame >= turn && frame < turn + 33) axes[0] = delayed ? -0.30 : -0.354;
      if (frame >= 405 && frame < 497) axes[0] = delayed ? -0.45 : -0.473;
      if (frame >= 497 && frame < 531) axes[0] = 0.303;
      if (line === 'exit') {
        if (frame >= 620 && frame < 700) axes[0] = 0.45;
        if (frame >= 710) buttons[7] = false;
      }
    } else {
      buttons[7] = session.phase === 'prone' ? frame !== (second ? 4 : 35) : sincePop >= 84;
      axes[0] = second && frame >= 5 && frame < 165 ? 0.65
        : sincePop >= 84 && sincePop < 117 ? -0.354
          : second && sincePop >= 181 ? -0.473
            : !second && frame >= 394 ? (frame < 468 ? -0.47 : 0.28) : 0;
    }
    axes[3] = second && sincePop < 133 ? -0.52 : 0;

    controls.poll();
    const input = controls.rideRequest(SURF_ZONE_STEP, session.phase === 'standing');
    if (input.popUp) {
      cue = runner.cue;
      const { x, z } = session.board.velocity;
      popSpeed = Math.hypot(x, z);
      controls.consumeGetUp();
    }
    runner.advance(1, { ...input, retry, pocketReflex: false });
    retry = false;
    if (session.phase === 'fallen') {
      fall = frame;
      break;
    }
    if (session.phase !== 'standing') continue;
    firstStand ??= frame;
    standing++;
    if (session.rider.covered) {
      covered++;
      lastCover = frame;
    }
    // One arm can trip rider.covered. Check the three drawn points against
    // both surfaces before calling it a ride inside the air pocket.
    const clear = session.rider.covered && [0, 1, 2].every(i => {
      const { x, y, z } = session.renderPoint(i, point);
      return y > face.surfaceAt(x, z) && face.curtain.covers(x, y, z);
    });
    if (clear) inside++;
    consecutive = clear ? consecutive + 1 : 0;
    longest = Math.max(longest, consecutive);
  }
  return {
    line, wait, firstCue, pop, cue,
    popSpeedMps: +popSpeed.toFixed(3), firstStand, fall, reason: session.separation,
    lastCover, standing, covered, inside, longest, longestSeconds: +(longest * SURF_ZONE_STEP).toFixed(3),
  };
}

console.log('Wave Pool · 1.8 m · 60 Hz · Front · stock DualSense bindings · CPU');
console.table([play('exit'), play('comparison'), play('delayed'), play('first'), play('retry')]);
