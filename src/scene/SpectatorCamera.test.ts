import { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import {
  AHEAD, LIFT_CLEARANCE, LIFT_HIGHEST, LIFT_LOWEST, LIFT_PIVOT, LIFT_RATE, SWING_EASE, SWING_RATE, SpectatorCamera, liftRate, swingRate,
  type FollowTarget, type SpectatorScene,
} from './SpectatorCamera';

const scene = { heightAt: () => 0.2, bedAt: () => -3 };

describe('SpectatorCamera', () => {
  it('frames the break from the cliff, at the water line, and from below the surface', () => {
    const spectator = new SpectatorCamera();
    const focus = { x: 5, z: -60 };
    spectator.update(scene, focus, 1 / 60);
    expect(spectator.camera.position.y).toBeGreaterThan(10);
    spectator.setView('profile');
    spectator.update(scene, focus, 1 / 60);
    expect(spectator.camera.position.y).toBeCloseTo(1.4, 9);
    spectator.setView('below');
    spectator.update(scene, focus, 1 / 60);
    expect(spectator.camera.position.y).toBeLessThan(0.2 - 0.5);
    expect(spectator.camera.position.y).toBeGreaterThan(-3);
  });

  it('drifts along the break in the cinematic view, above the water and looking out to sea', () => {
    const spectator = new SpectatorCamera();
    const focus = { x: 5, z: -60 };
    spectator.setView('cinematic');
    spectator.update(scene, focus, 1 / 60);
    const first = spectator.camera.position.clone();
    expect(first.y).toBeGreaterThan(0.2 + 5);
    for (let i = 0; i < 600; i += 1) spectator.update(scene, focus, 1 / 60);
    expect(spectator.camera.position.distanceTo(first)).toBeGreaterThan(1);
    expect(spectator.camera.position.y).toBeGreaterThan(0.2 + 5);
    expect(spectator.camera.getWorldDirection(new Vector3()).z).toBeLessThan(0);
  });

  it('holds the cinematic view still under reduced motion', () => {
    const spectator = new SpectatorCamera();
    const focus = { x: 5, z: -60 };
    spectator.setReducedMotion(true);
    spectator.setView('cinematic');
    spectator.update(scene, focus, 1 / 60);
    const first = spectator.camera.position.clone();
    for (let i = 0; i < 600; i += 1) spectator.update(scene, focus, 1 / 60);
    expect(spectator.camera.position.distanceTo(first)).toBeLessThan(1e-9);
  });
});

describe('SpectatorCamera front ride view', () => {
  const focus = { x: 0, z: -60 };
  const offset = (spectator: SpectatorCamera, position: { x: number; y: number; z: number }) =>
    ({ x: spectator.camera.position.x - position.x, y: spectator.camera.position.y - position.y, z: spectator.camera.position.z - position.z });

  it('keeps up with a fast rider instead of trailing it', () => {
    const spectator = new SpectatorCamera();
    spectator.setView('front');
    const position = { x: 0, y: 0, z: -50 };
    for (let i = 0; i < 120; i += 1) spectator.update(scene, focus, 1 / 60, { position, heading: 0, velocity: { x: 0, y: 0, z: 0 } });
    const rest = offset(spectator, position);
    const velocity = { x: 10, y: 0, z: 0 };
    for (let i = 0; i < 300; i += 1) {
      position.x += velocity.x / 60;
      spectator.update(scene, focus, 1 / 60, { position, heading: 0, velocity });
    }
    const moving = offset(spectator, position);
    expect(Math.hypot(moving.x - rest.x, moving.y - rest.y, moving.z - rest.z)).toBeLessThan(0.5);
  });

  it('holds its height while the rider drops down a face', () => {
    const spectator = new SpectatorCamera();
    spectator.setView('front');
    const position = { x: 0, y: 1, z: -50 };
    for (let i = 0; i < 120; i += 1) spectator.update(scene, focus, 1 / 60, { position, heading: 0 });
    const before = spectator.camera.position.y;
    for (let i = 0; i < 60; i += 1) {
      position.y -= 2 / 60;
      spectator.update(scene, focus, 1 / 60, { position, heading: 0, velocity: { x: 0, y: -2, z: 0 } });
    }
    expect(before - spectator.camera.position.y).toBeLessThan(0.8);
  });

  it('looks up toward a crest above the rider, keeping the lip in frame', () => {
    const look = (crest?: { x: number; y: number; z: number }) => {
      const spectator = new SpectatorCamera();
      spectator.setView('front');
      const position = { x: 0, y: 0, z: -50 };
      for (let i = 0; i < 120; i += 1) spectator.update(scene, focus, 1 / 60, { position, heading: 0, crest });
      return spectator.camera.getWorldDirection(new Vector3());
    };
    expect(look({ x: 0, y: 1.8, z: -54 }).y).toBeGreaterThan(look().y);
  });

  it('holds its aim steady while waves pass a rider waiting in the lineup', () => {
    // The wave gauge reports a crest only from 40 m seaward of the rider to 12 m shoreward of it:
    // each wave appears at one end of that window and disappears at the other.
    const spectator = new SpectatorCamera();
    spectator.setView('front');
    const position = { x: 0, y: 0, z: -50 };
    const direction = new Vector3();
    const previous = new Vector3();
    let steepest = 0;
    for (let frame = 0; frame < 60 * 30; frame += 1) {
      const t = frame / 60;
      // A wave every 10 s, its crest travelling shoreward (+z) at 5 m/s.
      const crestZ = position.z - 45 + 5 * (t % 10);
      const seen = crestZ >= position.z - 40 && crestZ <= position.z + 12;
      const crest = seen ? { x: 0, y: 1.5, z: crestZ } : undefined;
      spectator.update(scene, focus, 1 / 60, { position, heading: 0, velocity: { x: 0, y: 0, z: 0 }, crest });
      spectator.camera.getWorldDirection(direction);
      if (frame > 0) steepest = Math.max(steepest, (direction.angleTo(previous) * 180) / Math.PI);
      previous.copy(direction);
    }
    expect(steepest).toBeLessThan(0.5);
  });

  it('eases off a crest the gauge stops seeing, instead of cutting away from it', () => {
    // A face that shrinks below the gauge's least wave height vanishes wherever it is.
    const spectator = new SpectatorCamera();
    spectator.setView('front');
    const position = { x: 0, y: 0, z: -50 };
    const direction = new Vector3();
    const previous = new Vector3();
    let steepest = 0;
    for (let frame = 0; frame < 240; frame += 1) {
      const crest = frame < 120 ? { x: 0, y: 0.6, z: position.z - 1.5 } : undefined;
      spectator.update(scene, focus, 1 / 60, { position, heading: 0, velocity: { x: 0, y: 0, z: 0 }, crest });
      spectator.camera.getWorldDirection(direction);
      if (frame > 0) steepest = Math.max(steepest, (direction.angleTo(previous) * 180) / Math.PI);
      previous.copy(direction);
    }
    expect(steepest).toBeLessThan(0.5);
  });
});

describe('SpectatorCamera free view', () => {
  it('leaves the camera where its owner put it', () => {
    const spectator = new SpectatorCamera();
    spectator.setView('free');
    spectator.camera.position.set(3, 4, 5);
    spectator.update(scene, { x: 0, z: 0 }, 1 / 60);
    expect(spectator.camera.position.toArray()).toEqual([3, 4, 5]);
  });

  it('still cuts straight to a jump point', () => {
    const spectator = new SpectatorCamera();
    spectator.setView('overview');
    spectator.update(scene, { x: 0, z: 0 }, 1 / 60);
    expect(spectator.camera.position.toArray()).toEqual([70, 16, 95]);
  });
});

describe('SpectatorCamera swing (the owner, 2026-10-22: the right stick across)', () => {
  const focus = { x: 0, z: -60 };
  const degrees = (radians: number) => (radians * 180) / Math.PI;
  /** Horizontal distance from the camera to a point. */
  const across = (spectator: SpectatorCamera, point: { x: number; z: number }) =>
    Math.hypot(spectator.camera.position.x - point.x, spectator.camera.position.z - point.z);
  /** A camera settled on a rider still at `position` in `view`. */
  const settledOn = (view: 'front' | 'behind' | 'side', target: FollowTarget, ground: SpectatorScene = scene) => {
    const spectator = new SpectatorCamera();
    spectator.setView(view);
    for (let i = 0; i < 240; i += 1) spectator.update(ground, focus, 1 / 60, target);
    return spectator;
  };
  /** Frames of real time with the stick held at `stick`: the swing steered, then the camera updated. */
  const hold = (spectator: SpectatorCamera, stick: number, seconds: number, target?: FollowTarget, ground: SpectatorScene = scene) => {
    for (let i = 0; i < Math.round(seconds * 60); i += 1) {
      spectator.steerSwing(stick, 1 / 60);
      spectator.update(ground, focus, 1 / 60, target);
    }
  };

  it('maps the stick to a swing rate: about 90°/s at full stick, proportional below, nothing at rest', () => {
    expect(degrees(SWING_RATE)).toBeCloseTo(90, 9);
    expect(degrees(SWING_RATE)).toBeGreaterThanOrEqual(60);
    expect(degrees(SWING_RATE)).toBeLessThanOrEqual(120);
    expect(swingRate(1)).toBeCloseTo(SWING_RATE, 12);
    expect(swingRate(-0.5)).toBeCloseTo(-SWING_RATE / 2, 12);
    expect(swingRate(0)).toBe(0);
    expect(swingRate(3)).toBeCloseTo(SWING_RATE, 12);
    expect(swingRate(Number.NaN)).toBe(0);
  });

  it('swings at the stick\'s rate, easing in and out over about 0.15 s', () => {
    const target = { position: { x: 0, y: 0, z: -50 }, heading: 0 };
    const spectator = settledOn('front', target);
    hold(spectator, 1, 1, target);
    // The ramp loses about half the ease's time: 90°/s × (1 − 0.075) s, to a frame's stepping.
    expect(Math.abs(degrees(spectator.swing) - 90 * (1 - SWING_EASE / 2))).toBeLessThan(1.5);
    const before = spectator.swing;
    hold(spectator, 1, 0.5, target);
    expect(degrees(spectator.swing - before)).toBeCloseTo(45, 6);
    // Half stick, half the rate (after the ease down).
    hold(spectator, 0.5, 0.5, target);
    const half = spectator.swing;
    hold(spectator, 0.5, 0.5, target);
    expect(degrees(spectator.swing - half)).toBeCloseTo(22.5, 6);
    // Let go: it slows to a stop within the ease, and then holds.
    hold(spectator, 0, SWING_EASE + 1 / 60, target);
    const stopped = spectator.swing;
    hold(spectator, 0, 1, target);
    expect(spectator.swing).toBe(stopped);
    // No jerk: one frame's step never jumps by more than the full rate allows.
    const fresh = settledOn('front', target);
    fresh.steerSwing(1, 1 / 60);
    expect(degrees(fresh.swing)).toBeLessThan(90 / 60 / 4);
  });

  it('moves the camera to its right for a push right, round the rider at the view\'s distance and height', () => {
    for (const view of ['front', 'behind', 'side'] as const) {
      const target = { position: { x: 0, y: 0, z: -50 }, heading: 0.4 };
      const spectator = settledOn(view, target);
      spectator.camera.updateMatrixWorld();
      const right = new Vector3().setFromMatrixColumn(spectator.camera.matrixWorld, 0);
      const start = spectator.camera.position.clone();
      const distance = across(spectator, target.position);
      const height = start.y;
      spectator.steerSwing(1, 0.2);
      spectator.update(scene, focus, 1 / 60, target);
      expect(spectator.camera.position.clone().sub(start).dot(right), view).toBeGreaterThan(0);
      // Swung a quarter turn and settled: the same distance and height, the rider still where the view looks.
      const quarter = settledOn(view, target);
      hold(quarter, 1, 0.98 + SWING_EASE / 2, target);
      hold(quarter, 0, 2, target);
      expect(degrees(quarter.swing), view).toBeGreaterThan(80);
      expect(across(quarter, target.position), view).toBeCloseTo(distance, 3);
      expect(quarter.camera.position.y, view).toBeCloseTo(height, 6);
      const toRider = new Vector3(target.position.x, target.position.y, target.position.z).sub(quarter.camera.position).normalize();
      const look = quarter.camera.getWorldDirection(new Vector3());
      expect(degrees(look.angleTo(toRider)), view).toBeLessThan(30);
    }
  });

  it('holds the view\'s distance while swinging, instead of cutting inside the circle', () => {
    const target = { position: { x: 0, y: 0, z: -50 }, heading: 0 };
    const spectator = settledOn('side', target);
    const distance = across(spectator, target.position);
    let nearest = distance;
    for (let i = 0; i < 180; i += 1) {
      hold(spectator, 1, 1 / 60, target);
      nearest = Math.min(nearest, across(spectator, target.position));
    }
    expect(nearest).toBeGreaterThan(distance * 0.999);
  });

  it('wraps round the full circle without a jump, the framing following the wrapped angle', () => {
    const target = { position: { x: 0, y: 0, z: -50 }, heading: 0 };
    const spectator = settledOn('front', target);
    const previous = spectator.camera.position.clone();
    let biggestStep = 0;
    let sawHalfTurn = false;
    let sawWrap = false;
    // 5 s at full stick: more than a whole turn.
    for (let i = 0; i < 300; i += 1) {
      hold(spectator, 1, 1 / 60, target);
      expect(Math.abs(spectator.swing)).toBeLessThanOrEqual(Math.PI);
      if (spectator.swing > 3) sawHalfTurn = true;
      if (sawHalfTurn && spectator.swing < -3) sawWrap = true;
      biggestStep = Math.max(biggestStep, spectator.camera.position.distanceTo(previous));
      previous.copy(spectator.camera.position);
    }
    expect(sawWrap).toBe(true);
    // 1.5° a frame on the front view's 10.3 m arm: about 0.27 m.
    expect(biggestStep).toBeLessThan(0.3);
    hold(spectator, 0, 2, target);
    // Its arm from the rider (5 m aside, 9 m shoreward), turned by the wrapped swing.
    const angle = spectator.swing;
    expect(spectator.camera.position.x).toBeCloseTo(target.position.x - 5 * Math.cos(angle) + 9 * Math.sin(angle), 2);
    expect(spectator.camera.position.z).toBeCloseTo(target.position.z + 5 * Math.sin(angle) + 9 * Math.cos(angle), 2);
  });

  it('keeps clear of the water where the swung camera stands', () => {
    // A wave face standing up seaward of the rider: 4 m high wherever z < −52.
    const wave = { heightAt: (_x: number, z: number) => (z < -52 ? 4 : 0.2), bedAt: () => -3 };
    const target = { position: { x: 0, y: 0, z: -50 }, heading: 0 };
    const spectator = settledOn('front', target, wave);
    expect(spectator.camera.position.y).toBeLessThan(4);
    // Swung half a turn, the front view stands seaward of the rider, over the face.
    hold(spectator, 1, 2 + SWING_EASE / 2, target, wave);
    hold(spectator, 0, 3, target, wave);
    expect(Math.abs(degrees(spectator.swing))).toBeGreaterThan(150);
    expect(spectator.camera.position.z).toBeLessThan(-52);
    expect(spectator.camera.position.y).toBeGreaterThan(4 + 1.4);
  });

  it('holds the swing through every stage, until the view changes, where each view starts from its own framing', () => {
    const paddling = { position: { x: 0, y: 0, z: -50 }, heading: 0 };
    const spectator = settledOn('behind', paddling);
    hold(spectator, -1, 0.6, paddling);
    hold(spectator, 0, 0.5, paddling);
    const swung = spectator.swing;
    expect(degrees(swung)).toBeLessThan(-30);
    // Riding fast, a fall (the body in the water a few metres off), no board for a moment, back in the lineup:
    // the stages change what the view follows, never the swing.
    hold(spectator, 0, 1, { position: { x: 4, y: 0.8, z: -44 }, heading: 1.2, velocity: { x: 6, y: 0, z: 4 } });
    hold(spectator, 0, 1, { position: { x: 7, y: -0.3, z: -42 }, heading: 2.5 });
    // With no board to follow, the stick does nothing.
    spectator.update(scene, focus, 1 / 60);
    hold(spectator, 0.7, 0.5);
    hold(spectator, 0, 1, paddling);
    expect(spectator.swing).toBe(swung);
    // The camera button: the next view starts unswung, at its own framing, and so does the one after.
    spectator.setView('side');
    expect(spectator.swing).toBe(0);
    spectator.update(scene, focus, 1 / 60, paddling);
    expect(spectator.camera.position.x).toBeCloseTo(paddling.position.x - 14, 9);
    expect(spectator.camera.position.z).toBeCloseTo(paddling.position.z, 9);
    hold(spectator, 1, 0.5, paddling);
    spectator.setView('overview');
    expect(spectator.swing).toBe(0);
  });

  it('leaves the views that do not follow the rider alone', () => {
    const spectator = new SpectatorCamera();
    spectator.setView('overview');
    hold(spectator, 1, 1, { position: { x: 0, y: 0, z: -50 }, heading: 0 });
    expect(spectator.swing).toBe(0);
    expect(spectator.camera.position.toArray()).toEqual([70, 16, 35]);
  });
});

describe('SpectatorCamera lift (the owner, 2026-12-14: the right stick up and down, with trim on the left stick)', () => {
  const focus = { x: 0, z: -60 };
  const degrees = (radians: number) => (radians * 180) / Math.PI;
  const rider: FollowTarget = { position: { x: 0, y: 0, z: -50 }, heading: 0 };
  /** What the lift turns round for a still rider in every ride view: LIFT_PIVOT m above the board. */
  const pivot = new Vector3(0, LIFT_PIVOT, -50);
  const offset = (spectator: SpectatorCamera) => spectator.camera.position.clone().sub(pivot);
  const elevation = (spectator: SpectatorCamera) => {
    const arm = offset(spectator);
    return Math.atan2(arm.y, Math.hypot(arm.x, arm.z));
  };
  const reach = (spectator: SpectatorCamera) => offset(spectator).length();
  const bearing = (spectator: SpectatorCamera) => Math.atan2(offset(spectator).x, offset(spectator).z);
  const settledOn = (view: 'front' | 'behind' | 'side', ground: SpectatorScene = scene) => {
    const spectator = new SpectatorCamera();
    spectator.setView(view);
    for (let i = 0; i < 240; i += 1) spectator.update(ground, focus, 1 / 60, rider);
    return spectator;
  };
  /** Frames of real time with the stick held at `stick`: the lift steered, then the camera updated (`null`: no rider). */
  const hold = (spectator: SpectatorCamera, stick: number, seconds: number, target: FollowTarget | null = rider, ground: SpectatorScene = scene) => {
    for (let i = 0; i < Math.round(seconds * 60); i += 1) {
      spectator.steerLift(stick, 1 / 60);
      spectator.update(ground, focus, 1 / 60, target ?? undefined);
    }
  };

  it('maps the stick to a lift rate: about 60°/s at full stick, proportional below, nothing at rest', () => {
    expect(degrees(LIFT_RATE)).toBeCloseTo(60, 9);
    expect(liftRate(1)).toBeCloseTo(LIFT_RATE, 12);
    expect(liftRate(-0.5)).toBeCloseTo(-LIFT_RATE / 2, 12);
    expect(liftRate(0)).toBe(0);
    expect(liftRate(3)).toBeCloseTo(LIFT_RATE, 12);
    expect(liftRate(Number.NaN)).toBe(0);
  });

  it('raises and lowers each ride view round the rider at its own distance and bearing, easing in and out', () => {
    for (const view of ['front', 'behind', 'side'] as const) {
      const spectator = settledOn(view);
      const start = { elevation: elevation(spectator), reach: reach(spectator), bearing: bearing(spectator), y: spectator.camera.position.y };
      // Half a second at full stick up, then let go: 60°/s less the ease in and out, about 30°.
      hold(spectator, 1, 0.5);
      hold(spectator, 0, 0.5);
      expect(Math.abs(degrees(spectator.lift) - 30), view).toBeLessThan(1);
      expect(degrees(elevation(spectator) - start.elevation), view).toBeCloseTo(degrees(spectator.lift), 6);
      expect(reach(spectator), view).toBeCloseTo(start.reach, 6);
      expect(bearing(spectator), view).toBeCloseTo(start.bearing, 6);
      expect(spectator.camera.position.y, view).toBeGreaterThan(start.y + 2);
      // It looks down more steeply from up there.
      const look = spectator.camera.getWorldDirection(new Vector3());
      expect(look.y, view).toBeLessThan(-0.3);
      // Back down the same way, to where it started.
      hold(spectator, -1, 0.5);
      hold(spectator, 0, 0.5);
      expect(Math.abs(degrees(spectator.lift)), view).toBeLessThan(0.5);
      expect(Math.abs(spectator.camera.position.y - start.y), view).toBeLessThan(0.15);
      expect(reach(spectator), view).toBeCloseTo(start.reach, 6);
      expect(bearing(spectator), view).toBeCloseTo(start.bearing, 6);
    }
  });

  it('stops at the top and bottom with no travel to unwind, and never takes the camera under the water', () => {
    // Deep water far below: the bottom stop is the elevation's.
    const deep: SpectatorScene = { heightAt: () => -40, bedAt: () => -50 };
    for (const view of ['front', 'behind', 'side'] as const) {
      const spectator = settledOn(view, deep);
      const start = { reach: reach(spectator), bearing: bearing(spectator) };
      hold(spectator, 1, 3, rider, deep);
      expect(degrees(elevation(spectator)), view).toBeCloseTo(degrees(LIFT_HIGHEST), 6);
      expect(reach(spectator), view).toBeCloseTo(start.reach, 6);
      expect(bearing(spectator), view).toBeCloseTo(start.bearing, 6);
      // Pushed down from the top, it comes down at once.
      hold(spectator, -1, 0.25, rider, deep);
      expect(degrees(elevation(spectator)), view).toBeLessThan(degrees(LIFT_HIGHEST) - 5);
      hold(spectator, -1, 4, rider, deep);
      expect(degrees(elevation(spectator)), view).toBeCloseTo(degrees(LIFT_LOWEST), 6);
      expect(reach(spectator), view).toBeCloseTo(start.reach, 6);
      expect(bearing(spectator), view).toBeCloseTo(start.bearing, 6);
      hold(spectator, 1, 0.25, rider, deep);
      expect(degrees(elevation(spectator)), view).toBeGreaterThan(degrees(LIFT_LOWEST) + 5);
    }
    // The water at 0.2 m: lowered, the camera stays LIFT_CLEARANCE above it, and pushing on there winds nothing up.
    for (const view of ['front', 'behind', 'side'] as const) {
      const spectator = settledOn(view);
      hold(spectator, -1, 4);
      expect(spectator.camera.position.y, view).toBeCloseTo(0.2 + LIFT_CLEARANCE, 6);
      hold(spectator, 1, 0.25);
      expect(spectator.camera.position.y, view).toBeGreaterThan(0.2 + LIFT_CLEARANCE + 0.5);
    }
  });

  it('turns the look with the camera, so the rider stays in the frame from above and from low down', () => {
    const deep: SpectatorScene = { heightAt: () => -40, bedAt: () => -50 };
    const rider3d = new Vector3(rider.position.x, rider.position.y + 0.5, rider.position.z);
    const onScreen = (spectator: SpectatorCamera) => {
      spectator.camera.updateMatrixWorld();
      return rider3d.clone().project(spectator.camera);
    };
    for (const view of ['front', 'behind', 'side'] as const) {
      const spectator = settledOn(view, deep);
      spectator.resize(16 / 9);
      spectator.update(deep, focus, 1 / 60, rider);
      const start = onScreen(spectator);
      hold(spectator, 1, 3, rider, deep);
      const top = onScreen(spectator);
      expect(degrees(elevation(spectator)), view).toBeCloseTo(degrees(LIFT_HIGHEST), 6);
      expect(Math.abs(top.x), view).toBeLessThan(0.8);
      expect(Math.abs(top.y), view).toBeLessThan(0.8);
      expect(Math.hypot(top.x - start.x, top.y - start.y), view).toBeLessThan(0.3);
      hold(spectator, -1, 4, rider, deep);
      const low = onScreen(spectator);
      expect(degrees(elevation(spectator)), view).toBeCloseTo(degrees(LIFT_LOWEST), 6);
      expect(Math.abs(low.x), view).toBeLessThan(0.8);
      expect(Math.abs(low.y), view).toBeLessThan(0.8);
      expect(Math.hypot(low.x - start.x, low.y - start.y), view).toBeLessThan(0.3);
    }
  });

  it('lifts a swung view round the same rider, keeping its swing', () => {
    const spectator = settledOn('behind');
    for (let i = 0; i < 60; i += 1) {
      spectator.steerSwing(1, 1 / 60);
      spectator.update(scene, focus, 1 / 60, rider);
    }
    for (let i = 0; i < 30; i += 1) spectator.update(scene, focus, 1 / 60, rider);
    const swung = { reach: reach(spectator), bearing: bearing(spectator) };
    hold(spectator, 1, 0.5);
    hold(spectator, 0, 0.5);
    expect(reach(spectator)).toBeCloseTo(swung.reach, 6);
    expect(bearing(spectator)).toBeCloseTo(swung.bearing, 6);
    expect(degrees(spectator.lift)).toBeGreaterThan(25);
  });

  it('holds the lift through every stage, until the view changes, where each view starts unlifted', () => {
    const spectator = settledOn('behind');
    hold(spectator, 1, 0.4);
    hold(spectator, 0, 0.5);
    const lifted = spectator.lift;
    expect(degrees(lifted)).toBeGreaterThan(15);
    hold(spectator, 0, 1, { position: { x: 4, y: 0.8, z: -44 }, heading: 1.2, velocity: { x: 6, y: 0, z: 4 } });
    hold(spectator, 0, 1, { position: { x: 7, y: -0.3, z: -42 }, heading: 2.5 });
    // With no board to follow, the stick does nothing.
    spectator.update(scene, focus, 1 / 60);
    hold(spectator, -0.7, 0.5, null);
    hold(spectator, 0, 1);
    expect(spectator.lift).toBe(lifted);
    spectator.setView('side');
    expect(spectator.lift).toBe(0);
    spectator.update(scene, focus, 1 / 60, rider);
    expect(spectator.camera.position.y).toBeCloseTo(1.8, 9);
    hold(spectator, 1, 0.5);
    spectator.setView('overview');
    expect(spectator.lift).toBe(0);
    hold(spectator, 1, 1);
    expect(spectator.lift).toBe(0);
    expect(spectator.camera.position.toArray()).toEqual([70, 16, 35]);
  });

  it('places every view exactly as before while the stick rests', () => {
    for (const view of ['front', 'behind', 'side'] as const) {
      const steered = new SpectatorCamera();
      const plain = new SpectatorCamera();
      steered.setView(view);
      plain.setView(view);
      for (let i = 0; i < 180; i += 1) {
        const t = i / 60;
        const target: FollowTarget = {
          position: { x: 3 * t, y: 1.2 * Math.sin(2 * t), z: -50 + 2 * t }, heading: 0.4 * t,
          velocity: { x: 3, y: 2.4 * Math.cos(2 * t), z: 2 }, crest: { x: 3 * t, y: 2, z: -58 + 2 * t },
        };
        steered.steerLift(0, 1 / 60);
        steered.update(scene, focus, 1 / 60, target);
        plain.update(scene, focus, 1 / 60, target);
        expect(steered.camera.position.toArray(), view).toEqual(plain.camera.position.toArray());
        expect(steered.camera.quaternion.toArray(), view).toEqual(plain.camera.quaternion.toArray());
      }
    }
  });
});

describe('SpectatorCamera ahead view (`?rideCamera=ahead`: a second ride camera beside the front view, to compare)', () => {
  const focus = { x: 0, z: -60 };
  const dt = 1 / 60;
  /** A wave whose crest runs along x, `CREST` m seaward of the rider's line, 3 m over the water in front of it. */
  const CREST = 4;
  const wave = (line: number): SpectatorScene => ({ heightAt: (_x, z) => 3 * Math.exp(-(((z - line) / 3) ** 2)), bedAt: () => -3 });
  const cameraIn = (view: 'front' | 'ahead', aspect = 16 / 9) => {
    const spectator = new SpectatorCamera();
    spectator.camera.aspect = aspect;
    spectator.camera.updateProjectionMatrix();
    spectator.setView(view);
    return spectator;
  };
  /** Ride along the crest for `seconds` and give the rider's last place; `each` sees every picture. */
  const ride = (spectator: SpectatorCamera, seconds: number, how: { along?: number; standing?: boolean; white?: number }, from = { x: 0, y: 0.5, z: -50 }, each?: () => void) => {
    const position = { ...from }, velocity = { x: how.along ?? 0, y: 0, z: 0 };
    for (let n = Math.round(seconds * 60); n > 0; n -= 1) {
      position.x += velocity.x * dt;
      const follow: FollowTarget = { position, velocity, heading: 0, crest: { x: position.x, y: 3, z: position.z - CREST }, standing: how.standing, white: how.white };
      spectator.update(wave(position.z - CREST), focus, dt, follow);
      spectator.camera.updateMatrixWorld();
      each?.();
    }
    return position;
  };
  const inPicture = (spectator: SpectatorCamera, x: number, y: number, z: number) => {
    const seen = new Vector3(x, y, z).project(spectator.camera);
    return Math.abs(seen.x) < 1 && Math.abs(seen.y) < 1 && seen.z < 1;
  };
  const numbers = ({ camera }: SpectatorCamera) => [...camera.position.toArray(), ...camera.quaternion.toArray(), camera.fov, ...camera.projectionMatrix.elements];

  it('leaves the front view as it was before it, to the last digit', () => {
    // Written down from the camera of 00d984549, before this view was there.
    const before: [number, number[], number[]][] = [
      [80, [-15.78285072215142, 4, -38.13613854926042], [-0.07698886714635063, -0.10982219678577816, -0.008532490278307712, 0.9909283506078115]],
      [160, [-26.400361585134483, 4, -40.41368471050224], [-0.07346856167430553, -0.10300532403778681, -0.007629186137677648, 0.9919345085156862]],
      [240, [-37.06612793185155, 4, -39.23838498941962], [-0.07971920947252387, -0.11207265433443055, -0.009020433920045985, 0.9904560563515199]],
    ];
    const spectator = cameraIn('front'), position = { x: 0, y: 0.5, z: -50 };
    for (let n = 1; n <= 240; n += 1) {
      const velocity = { x: -8, y: 0, z: 3 * Math.sin(n / 30) };
      position.x += velocity.x / 60;
      position.z += velocity.z / 60;
      spectator.update(scene, focus, 1 / 60, { position, heading: 0, velocity, crest: { x: position.x, y: 3.5, z: position.z - 5 }, standing: true, white: 6 });
      const was = before.find(([picture]) => picture === n);
      if (!was) continue;
      was[1].forEach((value, k) => expect(spectator.camera.position.toArray()[k]).toBeCloseTo(value, 12));
      was[2].forEach((value, k) => expect(spectator.camera.quaternion.toArray()[k]).toBeCloseTo(value, 12));
      expect(spectator.camera.fov).toBe(52);
    }
  });

  it('is the front view while the surfer lies, swims or has fallen', () => {
    const front = cameraIn('front'), ahead = cameraIn('ahead');
    for (const how of [{ along: 0 }, { along: -3 }, { along: 5, white: -4 }]) {
      ride(front, 1.5, how);
      ride(ahead, 1.5, how);
      expect(numbers(ahead)).toEqual(numbers(front));
    }
    // And again a few seconds after a fall.
    ride(ahead, 4, { along: -8, standing: true });
    ride(front, 4, { along: -8 });
    expect(numbers(ahead)).not.toEqual(numbers(front));
    ride(ahead, 12, { along: 0 });
    ride(front, 12, { along: 0 });
    numbers(ahead).forEach((value, k) => expect(value).toBeCloseTo(numbers(front)[k], 8));
    expect(ahead.camera.fov).toBe(52);
  });

  it.each([-1, 1])('keeps the next 10 m of the crest and the white 8 m behind in the picture, nearer than the front view (going to %i x)', (way) => {
    for (const aspect of [16 / 9, 16 / 10, 21 / 9]) {
      const ahead = cameraIn('ahead', aspect), front = cameraIn('front', aspect);
      const at = ride(ahead, 5, { along: 7 * way, standing: true, white: -7 * way });
      ride(front, 5, { along: 7 * way });
      for (const along of [10, 5, 0, -5, -8]) expect(inPicture(ahead, at.x + way * along, 3, at.z - CREST), `${along} m`).toBe(true);
      expect(inPicture(ahead, at.x, 0, at.z) && inPicture(ahead, at.x, 2.2, at.z)).toBe(true);
      const away = (spectator: SpectatorCamera) => spectator.camera.position.distanceTo(new Vector3(at.x, at.y, at.z));
      expect(away(ahead)).toBeLessThan(away(front));
      expect(ahead.camera.position.y).toBeGreaterThan(wave(at.z - CREST).heightAt(ahead.camera.position.x, ahead.camera.position.z) + 1);
    }
  });

  it('reaches back to the white while it is behind the surfer, and comes nearer again without it', () => {
    const seen = (white?: number) => {
      const spectator = cameraIn('ahead'), at = ride(spectator, 6, { along: -7, standing: true, white });
      return { at, spectator, away: spectator.camera.position.z - at.z };
    };
    for (const white of [2, 5, 8, 10]) {
      const { at, spectator } = seen(white);
      expect(inPicture(spectator, at.x + white + 1, 3, at.z - CREST), `the white ${white} m behind`).toBe(true);
      expect(inPicture(spectator, at.x - 10, 3, at.z - CREST)).toBe(true);
    }
    expect(seen().away).toBeLessThan(seen(5).away);
    expect(seen(9).away).toBeGreaterThan(seen(5).away);
    expect(seen(20).away).toBeCloseTo(seen().away, 6);
  });

  it('is the same for both ways along the crest, mirrored', () => {
    const left = cameraIn('ahead'), right = cameraIn('ahead');
    const a = ride(left, 4, { along: -8, standing: true, white: 6 }), b = ride(right, 4, { along: 8, standing: true, white: -6 });
    expect(left.camera.position.x - a.x).toBeCloseTo(b.x - right.camera.position.x, 9);
    expect(left.camera.position.y).toBeCloseTo(right.camera.position.y, 9);
    expect(left.camera.position.z).toBeCloseTo(right.camera.position.z, 9);
    expect(left.camera.fov).toBeCloseTo(right.camera.fov, 9);
  });

  it('widens its lens with speed inside its two ends, and gives it back to every other view', () => {
    const slow = cameraIn('ahead'), fast = cameraIn('ahead');
    ride(slow, 6, { along: -2, standing: true });
    ride(fast, 6, { along: -12, standing: true });
    expect(slow.camera.fov).toBeCloseTo(AHEAD.lens[0], 1);
    expect(fast.camera.fov).toBeCloseTo(AHEAD.lens[1], 1);
    for (const view of ['front', 'behind', 'side', 'overview', 'profile', 'below', 'cinematic', 'free'] as const) {
      const spectator = cameraIn('ahead'), plain = cameraIn('front');
      ride(spectator, 3, { along: -12, standing: true });
      spectator.setView(view);
      expect(spectator.camera.projectionMatrix.elements, view).toEqual(plain.camera.projectionMatrix.elements);
    }
    // No rider left in the water: the break from the cliff, with its own lens.
    fast.update(scene, focus, dt);
    expect(fast.camera.fov).toBe(52);
    for (let n = 0; n < 300; n += 1) fast.update(scene, focus, dt);
    expect(fast.camera.position.y).toBeGreaterThan(10);
  });

  it('holds its lens still under reduced motion', () => {
    const spectator = cameraIn('ahead');
    spectator.setReducedMotion(true);
    let at = ride(spectator, 6, { along: -2, standing: true });
    const { fov } = spectator.camera;
    at = ride(spectator, 3, { along: -12, standing: true }, at);
    expect(spectator.camera.fov).toBeCloseTo(fov, 3);
  });

  it('is calm: standing up, turning round, the white coming and going and a fall never move it with a jerk', () => {
    const spectator = cameraIn('ahead'), { camera } = spectator;
    const place = new Vector3(), look = new Vector3(), lastLook = new Vector3();
    let last: number[] | undefined, lens = 0, x = 0, at = { x: 0, y: 0.5, z: -50 };
    let step = 0, turn = 0, zoom = 0;
    for (const how of [
      { along: -6 }, { along: -6, standing: true }, { along: -8, standing: true, white: 6 }, { along: -8, standing: true },
      { along: 4, standing: true, white: 3 }, { along: -8, standing: true, white: 12 }, { along: 0 },
    ]) {
      // The rider's own path is no jerk of the camera: count its place from the led point it follows.
      at = ride(spectator, 2.5, { ...how, along: 0 }, at, () => {
        camera.getWorldDirection(look);
        if (last) {
          step = Math.max(step, place.fromArray(last).distanceTo(camera.position));
          turn = Math.max(turn, lastLook.angleTo(look) * 180 / Math.PI);
          zoom = Math.max(zoom, Math.abs(camera.fov - lens));
        }
        last = camera.position.toArray();
        lastLook.copy(look);
        lens = camera.fov;
      });
      x = at.x;
    }
    expect(x).toBe(0);
    // Per picture at 60 a second: 5 m/s, 30 degrees/s and 10 degrees/s of lens.
    expect(step).toBeLessThan(5 / 60);
    expect(turn).toBeLessThan(30 / 60);
    expect(zoom).toBeLessThan(10 / 60);
    // The horizon stays level.
    expect(Math.abs(new Vector3(1, 0, 0).applyQuaternion(camera.quaternion).y)).toBeLessThan(1e-9);
  });

  it('starts at once in its own framing when it is chosen in the middle of a ride, and swings and lifts like the others', () => {
    const long = cameraIn('ahead'), chosen = cameraIn('front');
    const at = ride(long, 8, { along: -8, standing: true });
    ride(chosen, 7.5, { along: -8, standing: true });
    chosen.setView('ahead');
    ride(chosen, 0.5, { along: -8, standing: true }, { x: -60, y: 0.5, z: -50 });
    expect(chosen.camera.position.distanceTo(long.camera.position)).toBeLessThan(1);
    const before = Math.hypot(long.camera.position.x - at.x, long.camera.position.z - at.z);
    for (let n = 0; n < 60; n += 1) {
      long.steerSwing(1, dt);
      ride(long, dt, { standing: true }, at);
    }
    expect(long.swing).toBeGreaterThan(1);
    expect(Math.hypot(long.camera.position.x - at.x, long.camera.position.z - at.z)).toBeGreaterThan(0.5 * before);
  });
});
