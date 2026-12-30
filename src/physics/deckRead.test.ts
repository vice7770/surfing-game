import { readFileSync } from 'node:fs';
import { Quaternion, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { SurfZoneRunner } from '../wave/SurfZoneRunner';
import type { SurfZoneConfig } from '../wave/SurfZoneSimulation';
import { AttachedRider, type AttachedRiderOptions } from './AttachedRider';
import { BoardBody } from './BoardBody';
import { PlaneWater } from './PlaneWater';
import { RideSession, type RideInput, type RideSessionOptions } from './RideSession';

/**
 * **The deck read as the ankles feel it** (`?deckRead=board`; `docs/research/stability/right-reading/README.md`): the balance's reading of the deck's roll and of the ankle's angle
 * on the board itself, `rollRead` and `ankleRead` together. As it ships the roll is read from the level heading, which makes a deck rolled r with its nose up n read as atan(tan r / cos n).
 */
const RAD = Math.PI / 180;
const H = 1 / 960;
const STEP = 1 / 60;
const HIS: RideSessionOptions = {
  rider: 'new', feltFrame: 'deck', riderBody: 'two', stanceReach: 'keep', plantFloor: '6', flows: 'three', legTwist: 'braced', deckHollow: 'dry', frontPump: 'legs', reverseDip: 'sink-pace-compress',
  climbUnder: 'on', fastRail: 'on', bothHeld: 'deeper', waterPicture: 'face', legPace: 'feet', standRise: 'path', balanceKnees: 'off', comeUp: 'quick', leanIn: 'quick', slowBoard: 'square', climbWater: 'board', lying: 'body',
};
const DECK: RideSessionOptions = { ...HIS, deckRead: 'board' };
/** What the switch gives the surfer, no more: the first test holds it to this. */
const READS: Partial<AttachedRiderOptions> = { rollRead: 'board', ankleRead: 'board' };

interface Inner {
  readsRoll: boolean; readsAnkle: boolean; swingsOnBoard: boolean; readsBody: boolean; ownAnkle: number; heading: Quaternion; position: Vector3; baseWorld: Vector3;
  human: { startRest(rest: number): void };
  humanBank(h: number, roll: number, rail: number, rollRate: number): void;
  prepareBank(h: number, board: BoardBody): void;
  frame(board: BoardBody): void;
}
const innerOf = (rider: AttachedRider): Inner => rider as unknown as Inner;
const reads = (rider: AttachedRider): boolean[] => { const { readsRoll, readsAnkle, swingsOnBoard, readsBody } = innerOf(rider); return [readsRoll, readsAnkle, swingsOnBoard, readsBody]; };

/** What `prepareBank` hands the balance on a board whose nose points `nose` degrees up in the level direction `yaw`, rolled `roll` degrees about its own length (the +x rail down), the leg `across` degrees off the deck's normal. */
function read(options: Partial<AttachedRiderOptions>, nose: number, roll: number, across = 0, yaw = 40): { roll: number; ankle: number } {
  const turn = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), yaw * RAD)
    .multiply(new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), -nose * RAD))
    .multiply(new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), -roll * RAD));
  const board = new BoardBody();
  const rider = new AttachedRider(board.shape, { phase: 'standing', rider: 'new', feltFrame: 'deck', riderBody: 'two', stanceReach: 'keep', ...options });
  board.place(new Vector3(0, 0.1, 0), turn, new Vector3(0, 0, 6));
  board.attach(rider);
  const inner = innerOf(rider);
  rider.prepare(H, board, new PlaneWater());
  if (across !== 0) {
    const length = inner.position.distanceTo(inner.baseWorld);
    inner.position.copy(inner.baseWorld).addScaledVector(new Vector3(Math.tan(across * RAD), 1, 0).normalize().applyQuaternion(turn), length);
    inner.frame(board);
  }
  const said = { roll: Number.NaN, ankle: Number.NaN };
  const own = inner.humanBank.bind(rider);
  inner.humanBank = (h, r, rail, rate) => {
    said.roll = r / RAD;
    said.ankle = (options.ankleRead ? inner.ownAnkle : rider.bank.angle - r) / RAD;
    own(h, r, rail, rate);
  };
  inner.prepareBank(H, board);
  return said;
}

/** A ride on a sheet of water that slopes, slope and heading turned together by `turn` degrees: the phase, the readings of every tick (degrees), and the place in the turned frame. */
function ride(options: RideSessionOptions, turn: number, slope: [number, number], seconds: number, start: { speed: number; phase: 'prone' | 'standing' }, act: (t: number, s: RideSession) => Partial<RideInput>): { ticks: { phase: string; roll: number; ankle: number; nose: number; at: Vector3 }[]; rests: { rest: number; ankle: number; shipped: number }[] } {
  const c = Math.cos(turn * RAD), s = Math.sin(turn * RAD);
  const water = new PlaneWater({ slopeX: slope[0] * c + slope[1] * s, slopeZ: slope[1] * c - slope[0] * s });
  const session = new RideSession(options);
  session.place({ x: 0, z: 0, heading: turn * RAD, ...start }, water);
  const { rider, board } = session, inner = innerOf(rider);
  const said = { roll: 0, ankle: 0 };
  const own = inner.humanBank.bind(rider);
  inner.humanBank = (h, r, rail, rate) => { said.roll = r / RAD; said.ankle = (options.deckRead ? inner.ownAnkle : rider.bank.angle - r) / RAD; own(h, r, rail, rate); };
  const rests: { rest: number; ankle: number; shipped: number }[] = [];
  const human = inner.human, startRest = human.startRest.bind(human);
  human.startRest = (rest) => {
    const up = new Vector3(0, 1, 0).applyQuaternion(board.orientation), side = new Vector3(1, 0, 0).applyQuaternion(inner.heading);
    rests.push({ rest: rest / RAD, ankle: inner.ownAnkle / RAD, shipped: (rider.bank.angle - Math.atan2(up.dot(side), up.y)) / RAD });
    startRest(rest);
  };
  const back = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), -turn * RAD);
  const ticks = Array.from({ length: Math.round(seconds * 60) }, (_, n) => {
    session.step(STEP, water, { paddle: false, popUp: false, steer: 0, ...act(n * STEP, session) });
    const nose = Math.asin(new Vector3(0, 0, 1).applyQuaternion(board.orientation).y) / RAD;
    return { phase: session.phase, ...said, nose, at: board.position.clone().applyQuaternion(back) };
  });
  return { ticks, rests };
}
const at = (t: number, when: number): boolean => t >= when - 1e-9 && t < when + STEP - 1e-9;

describe('the deck read as the ankles feel it (`?deckRead=board`)', () => {
  it('reaches the surfer: the roll and the ankle on the board, and nothing else', () => {
    expect(reads(new RideSession(DECK).rider)).toEqual([true, true, false, false]);
    expect(reads(new RideSession(HIS).rider)).toEqual([false, false, false, false]);
    // The bench's own two options stay as they are, each alone.
    expect(reads(new RideSession({ ...HIS, rollRead: 'board' }).rider)).toEqual([true, false, false, false]);
    expect(reads(new RideSession({ ...HIS, ankleRead: 'board' }).rider)).toEqual([false, true, false, false]);
  });

  it("reaches the game's own surfer through the runner, and the stability report's", () => {
    const sea: SurfZoneConfig = {
      spot: 'canyon', seed: 3, significantHeight: 1.4, peakPeriod: 9, directionDegrees: 20, spreading: 24, tide: 0,
      componentCount: 12, alongShore: 40, dx: 1, fineSpacing: 1, coarseSpacing: 4, spinUpPeriods: 1, rider: 'new', waterPicture: 'face',
    };
    const of = (config: SurfZoneConfig): boolean[] => reads(new SurfZoneRunner(config, { rider: true }, 'warm').session!.rider);
    expect(of({ ...sea, deckRead: 'board' })).toEqual([true, true, false, false]);
    expect(of(sea)).toEqual([false, false, false, false]);
    // The report's rides on the Canyon hand their surfers the switches in RIDER_KEYS; one left out of it would ride without a word.
    const script = readFileSync(new URL('../../scripts/stability-ride.ts', import.meta.url), 'utf8'), keys = script.slice(script.indexOf('const RIDER_KEYS = ['));
    expect(keys.slice(0, keys.indexOf('] as const'))).toContain("'deckRead'");
  });

  for (const nose of [0, 20, 40]) {
    it(`reads a deck rolled r as r, to both sides, with the nose ${nose} degrees up`, () => {
      for (const roll of [-40, -25, -10, 0, 10, 25, 40]) {
        const own = read(READS, nose, roll), shipped = read({}, nose, roll);
        expect(own.roll, `${roll}`).toBeCloseTo(roll, 9);
        // As shipped: larger the further the nose is up, and the same with a level nose.
        expect(shipped.roll, `${roll}`).toBeCloseTo(Math.atan(Math.tan(roll * RAD) / Math.cos(nose * RAD)) / RAD, 9);
        if (nose === 0) expect(shipped.roll).toBeCloseTo(own.roll, 9);
        else if (roll !== 0) expect(Math.abs(shipped.roll) - Math.abs(own.roll)).toBeGreaterThan(0.5);
        // The ankle: none for a leg square to the deck, and a leg's lean off it as it is.
        expect(own.ankle, `${roll}`).toBeCloseTo(0, 6);
        for (const across of [-8, 5]) {
          expect(read(READS, nose, roll, across).ankle, `${roll}, ${across}`).toBeCloseTo(across, 6);
          if (nose === 0) expect(read({}, nose, roll, across).ankle, `${roll}, ${across}`).toBeCloseTo(across, 6);
        }
      }
    });
  }

  it('reads the same whichever way the board points', () => {
    for (const nose of [0, 20, 40]) for (const roll of [-25, 10]) for (const across of [0, 5]) {
      const one = read(READS, nose, roll, across, 40);
      for (const yaw of [130, -50, 220]) {
        const other = read(READS, nose, roll, across, yaw);
        expect(other.roll).toBeCloseTo(one.roll, 9);
        expect(other.ankle).toBeCloseTo(one.ankle, 9);
      }
    }
  });

  it('gives the same readings on the same ride turned by 90 degrees, and others than today where the nose is off level', () => {
    // Up a slope that also rises to one side, with a turn from half a second on: the nose goes 39 degrees up and the deck 34 over.
    const go = (options: RideSessionOptions, turn: number) => ride(options, turn, [0.05, 0.15], 1.5, { speed: 7, phase: 'standing' }, (t) => ({ steer: t > 0.5 ? 0.6 : 0 })).ticks;
    const straight = go(DECK, 0), turned = go(DECK, 90), today = go(HIS, 0);
    expect(straight.every(({ phase }) => phase === 'standing')).toBe(true);
    expect(Math.max(...straight.map(({ nose }) => nose))).toBeGreaterThan(30);
    expect(Math.max(...straight.map(({ roll }) => Math.abs(roll)))).toBeGreaterThan(25);
    for (let n = 0; n < straight.length; n += 1) {
      expect(turned[n].phase).toBe(straight[n].phase);
      expect(Math.abs(turned[n].roll - straight[n].roll), `roll, ${n}`).toBeLessThan(0.01);
      expect(Math.abs(turned[n].ankle - straight[n].ankle), `ankle, ${n}`).toBeLessThan(0.01);
      expect(turned[n].at.distanceTo(straight[n].at), `place, ${n}`).toBeLessThan(0.001);
    }
    expect(Math.max(...straight.map(({ roll }, n) => Math.abs(roll - today[n].roll)))).toBeGreaterThan(5);
  });

  it('lets the ankles take over at the stand from the angle the balance reads', () => {
    // Until the feet are down nothing of the balance has ridden: both surfers stand up in the same state, and only the angle taken over differs.
    const up = (options: RideSessionOptions) => ride(options, 0, [0.15, -0.35], 2.6, { speed: 5, phase: 'prone' }, (t) => ({ paddle: t < 1, popUp: at(t, 1) }));
    const own = up(DECK), today = up(HIS);
    const stood = (r: ReturnType<typeof up>): number => r.ticks.findIndex(({ phase }) => phase === 'standing');
    expect(stood(own)).toBeGreaterThan(60);
    expect(stood(own)).toBe(stood(today));
    expect([own.rests.length, today.rests.length]).toEqual([1, 1]);
    const [a] = own.rests, [b] = today.rests;
    expect(a.shipped).toBeCloseTo(b.shipped, 9);
    // The push the body was already being given is the same; the angle under it is the deck's own.
    expect(a.rest - a.ankle).toBeCloseTo(b.rest - b.shipped, 9);
    expect(Math.abs(a.ankle - a.shipped)).toBeGreaterThan(1e-3);
  });
});
