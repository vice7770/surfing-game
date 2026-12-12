import { Quaternion, Vector3 } from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { climbUnderSwitch, surfZoneConfigFor } from '../game/PhysicalMode';
import { physicalSettingsFor } from '../game/SurfConditions';
import { BoardRecovery } from './BoardRecovery';
import { DetachedSurfer, type BoardContactBody, type BodyWaterField } from './DetachedSurfer';

/** `BoardRecovery.test.ts`'s board in the hands. */
class ContactBoard implements BoardContactBody {
  readonly position = new Vector3();
  readonly orientation = new Quaternion();
  readonly halfExtents = new Vector3(0.23, 0.033, 0.89);
  readonly velocity = new Vector3();
  readonly angularVelocity = new Vector3();
  constructor(readonly inverseMass = 1 / 2.5) {}
  velocityAt(worldPoint: Readonly<Vector3>, out: Vector3): Vector3 {
    return out.copy(this.angularVelocity).cross(new Vector3().subVectors(worldPoint, this.position)).add(this.velocity);
  }
  inverseEffectiveMass(): number { return this.inverseMass; }
  applyImpulse(impulse: Readonly<Vector3>, _worldPoint: Readonly<Vector3>): void {
    this.velocity.addScaledVector(impulse, this.inverseMass);
  }
}

const calmWater: BodyWaterField = {
  sampleAt(_position, out): void {
    out.surfaceY = 1;
    out.bedY = -10;
    out.flow.set(0, 0, 0);
    out.wet = true;
    out.outsideDomain = false;
    out.breaking = 0;
  },
};

function swimmer(): DetachedSurfer {
  const body = new DetachedSurfer();
  body.start({ center: new Vector3(0, 0.3, 0), orientation: new Quaternion(), velocity: new Vector3(), angularVelocity: new Vector3() });
  for (let frame = 0; frame < 75; frame += 1) body.step(1 / 60, calmWater);
  return body;
}

/** A level, still board turned to the swimmer's heading, its centre `across` m to the side of the chest and `below` m under it. */
function boardBy(body: DetachedSurfer, across: number, below: number, inverseMass?: number): ContactBoard {
  const board = new ContactBoard(inverseMass);
  const chest = body.nodes[1].position;
  board.position.set(chest.x + across, chest.y - below, chest.z);
  board.orientation.setFromAxisAngle(new Vector3(0, 1, 0), body.heading);
  return board;
}

function momentum(body: DetachedSurfer, board: ContactBoard): Vector3 {
  const p = new Vector3().addScaledVector(board.velocity, 1 / board.inverseMass);
  for (const node of body.nodes) p.addScaledVector(node.velocity, node.mass);
  return p;
}

describe('step 3.9k part 7: the hands bring the board under the chest, then the climb (`?climbUnder=on`)', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('is read only as its value, off by default and pinned off online', () => {
    expect(climbUnderSwitch('?climbUnder=on')).toEqual({ climbUnder: 'on' });
    expect(climbUnderSwitch('?climbUnder=On')).toEqual({ climbUnder: 'on' });
    for (const search of ['', '?climbUnder', '?climbUnder=', '?climbUnder=off', '?climbUnder=1']) expect(climbUnderSwitch(search), search).toEqual({});
    const conditions = { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    const settings = physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' });
    vi.stubGlobal('location', { search: '?canyonWaves=true&climbUnder=on' });
    expect(surfZoneConfigFor(settings, 5, false).climbUnder).toBe('on');
    expect(surfZoneConfigFor(settings, 5, false, { climbUnder: undefined }).climbUnder).toBeUndefined();
    vi.stubGlobal('location', { search: '?canyonWaves=true' });
    expect(surfZoneConfigFor(settings, 5, false).climbUnder).toBeUndefined();
  });

  it('off, the climb starts from beside the board as it ships; on, it waits for the chest over the deck', () => {
    for (const [options, beside] of [[{}, 'climb-ready'], [{ climbUnder: true }, 'holding']] as const) {
      const body = swimmer();
      const board = boardBy(body, 0.6, 0);
      const recovery = new BoardRecovery(body, options);
      expect(recovery.tryGrab(board)).toBe(true);
      expect(recovery.step(1 / 60, board)).toBe(beside);
    }
    const body = swimmer();
    const center = body.centerOfMass(new Vector3());
    const board = boardBy(body, center.x - body.nodes[1].position.x + 0.02, 0.25);
    const recovery = new BoardRecovery(body, { climbUnder: true });
    expect(recovery.tryGrab(board)).toBe(true);
    expect(recovery.step(1 / 60, board)).toBe('climb-ready');
    expect(recovery.underReport.joins).toBe(1);
    expect(recovery.underReport.fallbacks).toBe(0);
  });

  it('on, the pull moves the board toward and under the chest, within the hold\'s cap, and adds no momentum', () => {
    const body = swimmer();
    const board = boardBy(body, 0.6, 0);
    const recovery = new BoardRecovery(body, { climbUnder: true });
    expect(recovery.tryGrab(board)).toBe(true);
    const before = momentum(body, board);
    recovery.step(1 / 60, board);
    const after = momentum(body, board);
    expect(after.distanceTo(before)).toBeLessThan(1e-9);
    // The board, to the chest's +x side, comes back across (−x), level (the pull is in the horizontal plane).
    expect(board.velocity.x).toBeLessThan(0);
    expect(Math.abs(board.velocity.y)).toBeLessThan(1e-12);
    expect(recovery.underReport.pull).toBeGreaterThan(0);
    expect(recovery.underReport.pull).toBeLessThanOrEqual(4 + 1e-12);
  });

  it('on, a board the hands cannot bring under in half a second is climbed as it ships, and counted', () => {
    const body = swimmer();
    // A board held fast (a tonne: the pull cannot bring it, and its kick never takes it out of reach).
    const board = boardBy(body, 0.6, 0, 1 / 1000);
    const recovery = new BoardRecovery(body, { climbUnder: true });
    expect(recovery.tryGrab(board)).toBe(true);
    let frames = 0;
    let state = 'holding';
    // The board and body held where they are: the wait runs out.
    while (state === 'holding' && frames < 600) {
      board.velocity.set(0, 0, 0);
      for (const node of body.nodes) node.velocity.set(0, 0, 0);
      state = recovery.step(1 / 60, board);
      frames += 1;
    }
    expect(state).toBe('climb-ready');
    expect(frames).toBeGreaterThanOrEqual(29);
    expect(frames).toBeLessThanOrEqual(31);
    expect(recovery.underReport.fallbacks).toBe(1);
    expect(recovery.underReport.joins).toBe(0);
  });
});
