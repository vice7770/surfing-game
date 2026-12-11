import { Quaternion, Vector3 } from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { climbLevelSwitch, surfZoneConfigFor } from '../game/PhysicalMode';
import { physicalSettingsFor } from '../game/SurfConditions';
import { BoardRecovery } from './BoardRecovery';
import { DetachedSurfer, type BoardContactBody, type BodyWaterField } from './DetachedSurfer';
import { WOBBLE } from './wobbleKnobs';

/** `BoardRecovery.test.ts`'s board in the hands. */
class ContactBoard implements BoardContactBody {
  readonly position = new Vector3();
  readonly orientation = new Quaternion();
  readonly halfExtents = new Vector3(0.55, 0.05, 1.1);
  readonly velocity = new Vector3();
  readonly angularVelocity = new Vector3();
  readonly inverseMass = 1 / 3;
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

/** The first step's state with the board in reach, turned, still, and rolled `degrees` about its length. */
function firstStep(degrees: number, options: ConstructorParameters<typeof BoardRecovery>[1], waterUp?: Vector3): string {
  const board = new ContactBoard();
  board.orientation.setFromAxisAngle(new Vector3(0, 0, 1), (degrees * Math.PI) / 180);
  const recovery = new BoardRecovery(swimmer(), options);
  expect(recovery.tryGrab(board)).toBe(true);
  return recovery.step(1 / 60, board, waterUp);
}

describe('step 3.9k part 5: the climb waits for a level deck (`?climbLevel=world|water|rail`)', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    WOBBLE.climbLevelDeg = -1;
  });

  it('is read only as its three values, off by default and pinned off online', () => {
    expect(climbLevelSwitch('?climbLevel=world')).toEqual({ climbLevel: 'world' });
    expect(climbLevelSwitch('?climbLevel=rail')).toEqual({ climbLevel: 'rail' });
    expect(climbLevelSwitch('?climbLevel=Water')).toEqual({ climbLevel: 'water' });
    for (const search of ['', '?climbLevel', '?climbLevel=', '?climbLevel=on', '?climbLevel=8']) expect(climbLevelSwitch(search), search).toEqual({});
    const conditions = { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' } as const;
    const settings = physicalSettingsFor('canyon', conditions, { stage: 2, compute: 'cpu' });
    vi.stubGlobal('location', { search: '?canyonWaves=true&climbLevel=water' });
    expect(surfZoneConfigFor(settings, 5, false).climbLevel).toBe('water');
    // An online room's overrides pin it off (`main.ts`).
    expect(surfZoneConfigFor(settings, 5, false, { climbLevel: undefined }).climbLevel).toBeUndefined();
    vi.stubGlobal('location', { search: '?canyonWaves=true' });
    expect(surfZoneConfigFor(settings, 5, false).climbLevel).toBeUndefined();
  });

  it('off, a deck up within 32 degrees is climbed at once, as it ships', () => {
    for (const degrees of [0, 5, 14, 30]) expect(firstStep(degrees, {}), `${degrees}`).toBe('climb-ready');
    expect(firstStep(35, {})).toBe('holding');
  });

  it('on, the climb waits until the deck is within 8 degrees of level', () => {
    for (const reference of ['world', 'water'] as const) {
      for (const degrees of [0, 5, -7]) expect(firstStep(degrees, { climbLevel: reference }, new Vector3(0, 1, 0)), `${reference} ${degrees}`).toBe('climb-ready');
      for (const degrees of [9, 14, -14, 30]) expect(firstStep(degrees, { climbLevel: reference }, new Vector3(0, 1, 0)), `${reference} ${degrees}`).toBe('holding');
    }
  });

  it('`water` reads the level from the water\'s surface under the board, `world` from the horizontal', () => {
    // A surface sloping 12 degrees across the board, the deck lying on it: level with the water, 12 degrees off the horizontal.
    const slope = (12 * Math.PI) / 180;
    const waterUp = new Vector3(-Math.sin(slope), Math.cos(slope), 0);
    expect(firstStep(12, { climbLevel: 'water' }, waterUp)).toBe('climb-ready');
    expect(firstStep(12, { climbLevel: 'world' }, waterUp)).toBe('holding');
    // Level with the horizontal on that slope: 12 degrees off the water.
    expect(firstStep(0, { climbLevel: 'water' }, waterUp)).toBe('holding');
    expect(firstStep(0, { climbLevel: 'world' }, waterUp)).toBe('climb-ready');
    // No surface given: the horizontal.
    expect(firstStep(5, { climbLevel: 'water' })).toBe('climb-ready');
  });

  it('`rail` reads only the rail on the swimmer\'s side, and only while the chest is beside the board', () => {
    // The swimmer floats at x = 0; the board's centre is put to one side of the chest, further than its half width (0.55 m).
    const beside = (x: number, degrees: number, pitch = 0): string => {
      const board = new ContactBoard();
      board.position.set(x, 0, 0);
      board.orientation.setFromAxisAngle(new Vector3(0, 0, 1), (degrees * Math.PI) / 180).multiply(new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), (pitch * Math.PI) / 180));
      const recovery = new BoardRecovery(swimmer(), { climbLevel: 'rail' });
      expect(recovery.tryGrab(board)).toBe(true);
      return recovery.step(1 / 60, board, new Vector3(0, 1, 0));
    };
    // The board to the swimmer's +x: the swimmer is on its -x side. A positive roll (the +x rail up) puts the near rail down.
    expect(beside(0.8, 14)).toBe('holding');
    expect(beside(0.8, 5)).toBe('climb-ready');
    expect(beside(0.8, -14)).toBe('climb-ready');
    // The board to the swimmer's -x: the signs swap.
    expect(beside(-0.8, -14)).toBe('holding');
    expect(beside(-0.8, 14)).toBe('climb-ready');
    // Pitch is not read.
    expect(beside(0.8, 0, 14)).toBe('climb-ready');
    // The chest over the deck: no near rail.
    expect(beside(0.3, 14)).toBe('climb-ready');
  });

  it('the probes\' knob moves the angle, only where the switch is on', () => {
    WOBBLE.climbLevelDeg = 16;
    expect(firstStep(14, { climbLevel: 'world' })).toBe('climb-ready');
    expect(firstStep(14, {})).toBe('climb-ready');
    WOBBLE.climbLevelDeg = 3;
    expect(firstStep(5, { climbLevel: 'world' })).toBe('holding');
    expect(firstStep(5, {})).toBe('climb-ready');
  });
});
