import { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { DEFAULT_BINDINGS } from '../../game/Bindings';
import { Controls } from '../../game/Controls';
import { surfZoneConfigFor } from '../../game/PhysicalMode';
import { physicalSettingsFor } from '../../game/SurfConditions';
import { POOL_STRAIGHT_EDGE_HEIGHT, regularSignificantHeight } from '../poolSizes';
import { SurfZoneRunner } from '../SurfZoneRunner';

function startPool(small: boolean) {
  const settings = { ...physicalSettingsFor('pool', {
    swell: 'big', tide: 'mid', wind: 'calm', time: 'midday', waves: 'peeling',
  }, { stage: 2, compute: 'cpu' }), significantHeight: regularSignificantHeight(POOL_STRAIGHT_EDGE_HEIGHT[small ? 'small' : 'big']) };
  const config = surfZoneConfigFor(settings, 1, false, { stage: 2, compute: 'cpu' });
  const runner = SurfZoneRunner.forWorker(config, { rider: true });
  runner.setSprayEnabled(false);
  return runner;
}

// Play through the catch at 60 Hz with game inputs. Measure the drawn body
// against the wet face, independently of the lip passing overhead.
function ride(line: 'crouch' | 'straight' | 'roll' | 'draw' | 'small') {
  const small = line === 'small';
  const runner = startPool(small);
  const session = runner.session!;
  const face = runner.simulation.poolWave!;
  const point = new Vector3();
  const clearance = (p: Vector3) => p.y - face.surfaceAt(p.x, p.z);
  const pop = small ? 229 : 224;
  const turn = small ? 325 : 308;
  const hard = line === 'crouch';
  let riding = 0, covered = 0, bottomTurn = false;
  let minHip = Infinity, minChest = Infinity, minHead = Infinity, minBoard = Infinity;
  for (let f = 0; f <= pop + 372; f++) {
    let steer = 0;
    if (f >= turn && f < turn + 33) steer = hard ? -0.8 : small ? -0.26 : -0.24;
    if (line === 'roll' && f >= 410 && f < 475) steer = -0.4;
    if (line === 'draw' && f >= 405) steer = f < 497 ? -0.38 : 0.18;
    runner.advance(1, {
      paddle: f < pop, sprint: f >= (small ? 37 : 36) && f < pop, popUp: f === pop,
      steer, trim: 0, crouch: hard && f > 296 ? 0.65 : 0,
      compress: !hard && f >= pop + 84 ? 1 : 0, retry: false,
    });
    if (session.phase === 'fallen') {
      expect(session.surfer.active).toBe(true);
      expect(runner.status().ride?.live).toBeUndefined();
      // Keep simulating beyond the false second turn on the old line.
      runner.advance(pop + 372 - f);
      break;
    }
    if (session.phase !== 'standing') continue;
    riding++;
    if (session.rider.covered) covered++;
    if (hard && f === 381) bottomTurn = runner.status().ride?.live?.kind === 'bottom turn';
    minHip = Math.min(minHip, clearance(session.renderPoint(0, point)));
    minChest = Math.min(minChest, clearance(session.renderPoint(1, point)));
    minHead = Math.min(minHead, clearance(session.renderPoint(2, point)));
    minBoard = Math.min(minBoard, clearance(session.board.position));
  }
  return { status: runner.status().ride!, swimming: session.surfer.active, riding, covered, bottomTurn, minHip, minChest, minHead, minBoard };
}

describe('riding the peeling pool', () => {
  it.each(['hold', 'exit'] as const)('rides the big wave with a manual sprint, pop-up on cue and fresh compression (%s)', line => {
    const exit = line === 'exit';
    const runner = startPool(false);
    const buttons = Array<boolean>(17).fill(false);
    const axes = [0, 0, 0, 0];
    const controls = new Controls(() => DEFAULT_BINDINGS, { retry() {}, camera() {}, pause() {} }, {
      target: new EventTarget(), pads: () => [{ kind: 'dualsense', buttons, axes }],
    });
    const face = runner.simulation.poolWave!;
    const point = new Vector3();
    let pops = 0, standing = 0, covered = 0, inside = 0, longest = 0;
    let exitZ = 0;
    for (let f = 0; f <= (exit ? 820 : 640); f++) {
      const ride = runner.status().ride!;
      // Double press R2 for sprint. Release it to stand, then press again for compression.
      buttons[7] = (ride.phase === 'prone' && f !== 35) || (f >= 308 && (!exit || f < 710));
      buttons[0] = ride.cue && pops === 0;
      axes[0] = f >= 308 && f < 341 ? -0.354 : f >= 405 && f < 497 ? -0.473 : f >= 497 && f < 531 ? 0.303 : 0;
      // Turn back down the shoulder, centre the stick, then release R2.
      if (exit && f >= 620 && f < 700) axes[0] = 0.45;
      controls.poll();
      const request = controls.rideRequest(1 / 60, ride.phase === 'standing');
      if (request.popUp) {
        expect(ride.cue).toBe(true);
        pops++;
        controls.consumeGetUp();
      }
      runner.advance(1, { ...request, retry: false, pocketReflex: !exit });
      const session = runner.session!;
      if (session.phase === 'standing') standing++;
      if (session.phase === 'standing' && session.rider.covered) covered++;
      // A single arm can register cover. Require an unbroken run with
      // all three rendered points in the air pocket above the wet face.
      const tucked = session.phase === 'standing' && session.rider.covered && [0, 1, 2].every(i => {
        const { x, y, z } = session.renderPoint(i, point);
        return y > face.surfaceAt(x, z) && face.curtain.covers(x, y, z);
      });
      inside = tucked ? inside + 1 : 0;
      longest = Math.max(longest, inside);
      if (exit && f >= 650) {
        if (f === 650) exitZ = session.board.position.z;
        expect(session.phase).toBe('standing');
        expect(session.rider.covered).toBe(false);
        expect(session.rider.balanceReserve).toBeGreaterThan(0.25);
        expect(point.set(0, 1, 0).applyQuaternion(session.board.orientation).y).toBeGreaterThan(0.5);
      }
    }
    // The old loss of balance was at step 642. Verify real shoreward
    // travel well past that point, including 110 steps with both inputs up.
    if (exit) expect(runner.session!.board.position.z - exitZ).toBeGreaterThan(12);
    expect(pops).toBe(1);
    expect(standing).toBeGreaterThan(330);
    expect(covered).toBeGreaterThan(180);
    expect(longest).toBeGreaterThanOrEqual(150); // 2.5 seconds at 60 Hz
    expect(runner.session!.phase).toBe('standing');
  }, 30_000);

  it.each(['crouch', 'straight', 'roll'] as const)('hands off the stalled %s line to the swimmer', line => {
    const run = ride(line);
    expect(run.riding).toBeGreaterThan(60);
    if (line === 'crouch') expect(run.bottomTurn).toBe(true);
    if (line === 'straight') expect(run.covered).toBeGreaterThan(60);
    // A rider over the rail can go under even when the board stays up.
    if (line === 'roll') expect(run.minBoard).toBeGreaterThan(-0.15);
    expect(run.minChest).toBeGreaterThan(-0.10);
    expect(run.minHead).toBeGreaterThan(-0.20);
    expect(run.status.phase).toBe('fallen');
    expect(run.status.separation).toBe('lost board');
    expect(run.status.live).toBeUndefined();
    expect(run.swimming).toBe(true);
  }, 30_000);

  it.each(['small', 'draw'] as const)('keeps the %s line riding under the lip for a full five-second run', line => {
    const run = ride(line);
    expect(run.riding).toBeGreaterThanOrEqual(300);
    expect(run.covered).toBeGreaterThan(line === 'draw' ? 150 : 60);
    expect(run.minHip).toBeGreaterThan(0);
    expect(run.minBoard).toBeGreaterThan(-0.25);
    expect(run.minChest).toBeGreaterThan(0.1);
    expect(run.minHead).toBeGreaterThan(0.4);
    expect(run.status.phase).toBe('standing');
    expect(run.swimming).toBe(false);
  }, 30_000);
});
