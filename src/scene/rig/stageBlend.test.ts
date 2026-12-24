import { Matrix4, Quaternion, Vector3 } from 'three';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { STANCE_RECIPES, drawnRecipe, type StanceRecipe } from '../../dev/ridingPoses';
import { StageBlend, STAGE_READING } from './stageBlend';
import { createRiderVisualState } from './riderVisualState';
import { RIG_SWITCHES, stanceBlend } from './stanceBlend';
import { NO_STAGES, STAGE_POSES, blendPose, createStandingPose, stagePose, type StageWeights } from './stagePoses';

type Read = StageWeights & { clock: number };

/** The stages read through a recipe as the game draws it, frame by frame: each frame's weights. */
function read(recipe: StanceRecipe, side: 'regular' | 'goofy'): Read[] {
  const stages = new StageBlend();
  const out: Read[] = [];
  drawnRecipe(recipe, side, new Vector3(0, 0.03, 0), (state) => {
    if (state.phase !== 'standing') return;
    const weights = stages.update(state, stanceBlend(state));
    out.push({ ...weights, clock: state.clock });
  });
  return out;
}

describe('the stage reader (the animation-realism plan, §3.3)', () => {
  it.each(['regular', 'goofy'] as const)('reads the face\'s side in trim: frontside across a toes-side face, backside across a heels-side one (%s)', (side) => {
    expect(read(STANCE_RECIPES['trim-frontside'], side).at(-1)!.backside).toBeLessThan(0.05);
    expect(read(STANCE_RECIPES['trim-backside'], side).at(-1)!.backside).toBeGreaterThan(0.95);
  });

  it('keeps the last side on flat water, and reads no drop there', () => {
    const flat = read(STANCE_RECIPES.trim, 'regular');
    for (const weights of flat) {
      expect(weights.backside).toBe(0);
      expect(weights.drop).toBe(0);
    }
  });

  it('reads the drop going down the face', () => {
    expect(read(STANCE_RECIPES.drop, 'regular').at(-1)!.drop).toBeGreaterThan(0.95);
  });

  it('swings the side no faster than its rate: no pose flickers', () => {
    // Across a heels-side face from a frontside start: the side swings over `sideSwing`, eased.
    const frames = read(STANCE_RECIPES['trim-backside'], 'regular');
    for (let i = 1; i < frames.length; i += 1) {
      const dt = frames[i].clock - frames[i - 1].clock;
      // The ease's steepest is 1.5× the linear rate.
      expect(Math.abs(frames[i].backside - frames[i - 1].backside)).toBeLessThanOrEqual((1.5 * dt) / STAGE_READING.sideSwing + 1e-9);
    }
  });
});

describe('the key poses (the animation-realism plan, §3.1)', () => {
  it('blends one pose into another number by number', () => {
    const half = blendPose(STAGE_POSES.trimFrontside, STAGE_POSES.trimBackside, 0.5, createStandingPose());
    expect(half.chest).toBeCloseTo((STAGE_POSES.trimFrontside.chest + STAGE_POSES.trimBackside.chest) / 2, 9);
    expect(half.hands.trail.toes).toBeCloseTo((STAGE_POSES.trimFrontside.hands.trail.toes + STAGE_POSES.trimBackside.hands.trail.toes) / 2, 9);
  });

  it('stands trim frontside and backside on the same legs, with the backside chest open toward the wave', () => {
    const front = stagePose({ ...NO_STAGES }, createStandingPose());
    const back = stagePose({ ...NO_STAGES, backside: 1 }, createStandingPose());
    expect(back.foot).toEqual(front.foot);
    expect(back.kneeTall).toBe(front.kneeTall);
    expect(back.chest).toBeGreaterThanOrEqual(45);
    expect(back.chest).toBeLessThanOrEqual(70);
    expect(front.chest).toBeGreaterThanOrEqual(20);
    expect(front.chest).toBeLessThanOrEqual(40);
  });

  it('holds the feet to the owner\'s call: about 60° front and 80° back riding, 45° landing (§10.3)', () => {
    for (const [name, pose] of Object.entries(STAGE_POSES)) {
      expect(pose.foot.front, name).toBe(name === 'landing' ? 45 : 60);
      expect(pose.foot.rear, name).toBe(name === 'landing' ? 45 : 80);
    }
  });
});

// The animation-realism plan's phase 2 (§3.3, §6): a turn's rail is its side (a bottom turn frontside on the toes', a
// redirect frontside on the heels'), its kind read from the weight (and, on a wave, the face); the tube past Compress's
// depth under a curl; the kick-out climbing nose up with the weight back.
describe('the stage reader\'s turns, tube and kick-out (the animation-realism plan, phase 2)', () => {
  const last = (id: string, side: 'regular' | 'goofy') => read(STANCE_RECIPES[id], side).at(-1)!;

  it.each(['regular', 'goofy'] as const)('reads a compressed turn as a bottom turn on its rail, and the weight back as a redirect (%s)', (side) => {
    const front = last('compress-frontside', side);
    expect(front.turn).toBeGreaterThan(0.95);
    expect(front.rail).toBeGreaterThan(0.95);
    expect(front.redirect).toBeLessThan(0.05);
    const back = last('compress-backside', side);
    expect(back.rail).toBeLessThan(0.05);
    expect(back.redirect).toBeLessThan(0.05);
    const top = last('top-turn-frontside', side);
    expect(top.rail).toBeLessThan(0.05);
    expect(top.redirect).toBeGreaterThan(0.95);
    expect(top.cutback).toBeLessThan(0.05);
    const topBack = last('top-turn-backside', side);
    expect(topBack.rail).toBeGreaterThan(0.95);
    expect(topBack.redirect).toBeGreaterThan(0.95);
    // Low, crouched: the cutback.
    expect(last('cutback-frontside', side).cutback).toBeGreaterThan(0.3);
  });

  it('keeps a bottom turn carried on round with the weight going back a bottom turn (the climb), not a redirect', () => {
    // The surfer sheet's bottom turn: Compress on the toes' rail, let go with S at 1.7 s, still turning the same way.
    const recipe: StanceRecipe = {
      ...STANCE_RECIPES['extension-frontside'],
      controls: [{ at: 0, crouch: 0.6 }, { at: 0.4, steer: 1 }, { at: 0.7, compress: 1 }, { at: 1.7, compress: 0, crouch: 0, steer: 0.3, trim: -0.5 }],
      seconds: 2.3,
    };
    for (const frame of read(recipe, 'regular').filter((weights) => weights.clock > 1.2)) expect(frame.redirect, `${frame.clock.toFixed(2)} s`).toBeLessThan(0.05);
  });

  it('reads the tube in the deep tuck under a curl, on the face\'s side, and not in Compress', () => {
    for (const side of ['regular', 'goofy'] as const) {
      expect(last('tube-frontside', side).tube, side).toBeGreaterThan(0.95);
      const pig = last('tube-backside', side);
      expect(pig.tube, side).toBeGreaterThan(0.95);
      expect(pig.backside, side).toBeGreaterThan(0.95);
      expect(Math.max(...read(STANCE_RECIPES['compress-frontside'], side).map((weights) => weights.tube)), side).toBe(0);
    }
  });

  it('reads the kick-out climbing straight up nose high with the weight back, and not in a top turn', () => {
    for (const side of ['regular', 'goofy'] as const) {
      expect(last('kick-out', side).kickOut, side).toBeGreaterThan(0.95);
      expect(Math.max(...read(STANCE_RECIPES['top-turn-frontside'], side).map((weights) => weights.kickOut)), side).toBe(0);
    }
  });

  it('swings every stage no faster than its rate through a weave: no pose flickers', () => {
    const weave: StanceRecipe = { ...STANCE_RECIPES.trim, controls: [{ at: 0.3, trim: -1, steer: 1 }, { at: 1.1, steer: -1 }, { at: 1.9, steer: 1 }], seconds: 2.4 };
    const frames = read(weave, 'regular');
    const fastest = { turn: STAGE_READING.turnIn, rail: STAGE_READING.railSwing, redirect: STAGE_READING.kindSwing, cutback: STAGE_READING.kindSwing } as const;
    for (let i = 1; i < frames.length; i += 1) {
      const dt = frames[i].clock - frames[i - 1].clock;
      for (const [stage, time] of Object.entries(fastest) as [keyof typeof fastest, number][]) {
        expect(Math.abs(frames[i][stage] - frames[i - 1][stage]), `${stage} at ${frames[i].clock.toFixed(2)} s`).toBeLessThanOrEqual((1.5 * dt) / time + 1e-9);
      }
    }
  });
});

// `?bodyMoves=clips`: the kind of each turn is asked as it begins. It was asked once, at the landing, of a board still rocking from the push: a hair
// decided it, and it held for the whole ride, whatever the water did.
describe('a turn\'s kind, asked at each turn (?bodyMoves=clips)', () => {
  const was = RIG_SWITCHES.bodyMoves;
  beforeEach(() => { RIG_SWITCHES.bodyMoves = 'clips'; });
  afterEach(() => { RIG_SWITCHES.bodyMoves = was; });

  const DEG = Math.PI / 180;
  type Moment = { heading: number; turn?: number; roll?: number; back?: number; phase?: 'push' | 'standing' };
  type Water = { seconds?: number; steep?: number; stance?: 'regular' | 'goofy'; rate?: number; skip?: (t: number) => boolean };
  /** Rides a face of `steep` degrees falling toward +z, moment by moment: the heading from straight down it, + away from Regular's toes, degrees. */
  function ride(moment: (t: number) => Moment, { seconds = 1.5, steep = 15, stance = 'regular', rate = 60, skip = () => false }: Water) {
    const stages = new StageBlend();
    const state = createRiderVisualState();
    const water = new Vector3(0, Math.cos(steep * DEG), Math.sin(steep * DEG));
    const out: (StageWeights & { t: number })[] = [];
    for (let i = 0; i <= seconds * rate; i += 1) {
      const t = i / rate;
      if (skip(t)) continue;
      const { heading, turn = 0, roll = 0, back = 0, phase = 'standing' } = moment(t);
      const nose = new Vector3(Math.sin(heading * DEG), 0, Math.cos(heading * DEG)).projectOnPlane(water).normalize();
      const left = new Vector3().crossVectors(water, nose);
      state.boardQuaternion.setFromRotationMatrix(new Matrix4().makeBasis(left, water, nose)).multiply(new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), roll * DEG));
      state.phase = phase;
      state.clock = t;
      out.push({ ...stages.update(state, { stance, depth: 0, turn, back }), t });
    }
    return out;
  }
  /** Straight at `heading` for a second, then `turn` of a full turn for another half: the kind drawn at its end. */
  const kind = (heading: number, turn: number, back = 0, water: Water = {}) => {
    const onto = Math.sign(turn) * (water.stance === 'goofy' ? 1 : -1);
    return ride((t) => (t < 1 ? { heading } : { heading: heading + onto * 80 * (t - 1), turn, roll: 25 * Math.sign(turn), back }), water).at(-1)!.redirect;
  };

  it.each(['regular', 'goofy'] as const)('is a bottom turn where it points the nose up the face, a redirect where it points it down (%s)', (stance) => {
    const toes = stance === 'regular' ? 1 : -1;
    for (const turn of [0.6, -0.6]) {
      expect(kind(0, turn, 0, { stance }), 'straight down the face').toBeLessThan(0.05);
      expect(kind(180, turn, 0, { stance }), 'straight up it').toBeGreaterThan(0.95);
      expect(kind(-90 * toes, turn, 0, { stance }), 'across it, the face at the toes').toBeCloseTo(turn > 0 ? 0 : 1, 2);
      expect(kind(90 * toes, turn, 0, { stance }), 'across it, the face at the heels').toBeCloseTo(turn > 0 ? 1 : 0, 2);
    }
  });

  it('goes by the weight where the water is flat', () => {
    for (const heading of [0, 90, 180]) for (const turn of [0.6, -0.6]) {
      expect(kind(heading, turn, 0, { steep: 1 })).toBeLessThan(0.05);
      expect(kind(heading, turn, 0.6, { steep: 1 })).toBeGreaterThan(0.95);
    }
  });

  it('comes out the same however the push rocked the board, and with a picture late anywhere in it', () => {
    const late = [-1, ...Array.from({ length: 14 }, (_, i) => 0.1 * i)];
    for (const rock of [-17, 0, 17]) for (const gap of late) {
      const frames = ride((t) => (t < 0.5 ? { heading: 5, roll: rock, phase: 'push' } : t < 1.4 ? { heading: 5, roll: rock * Math.max(0, 1 - (t - 0.5) / 0.3) } : { heading: 5 - 90 * (t - 1.4), turn: 0.6, roll: 30 }),
        { seconds: 2.4, skip: (t) => t > gap && t < gap + 0.1 });
      for (const frame of frames.filter(({ t }) => t > 1.5)) expect(frame.redirect, `rocked ${rock}, late at ${gap.toFixed(1)}, ${frame.t.toFixed(2)} s`).toBeLessThan(0.05);
    }
  });

  it.each([60, 30, 20])('gives the next turn, taken straight over, its own kind, and blends into it (%i pictures a second)', (rate) => {
    // Down the face, round onto the toes till across it and up, straight over onto the heels, back down it.
    const moment = (t: number): Moment => {
      if (t < 1) return { heading: 0 };
      if (t < 2.4) return { heading: -80 * (t - 1), turn: Math.min(0.6, 6 * (t - 1), 4 * (2.4 - t)), roll: 30, back: t > 1.6 ? 0.8 : 0 };
      return { heading: -112 + 80 * (t - 2.4), turn: -Math.min(0.6, 4 * (t - 2.4)), roll: -30 };
    };
    const frames = ride(moment, { seconds: 3.4, rate });
    // The first keeps its own all the way, the weight going back in it.
    for (const frame of frames.filter(({ t }) => t > 1 && t < 2.35)) expect(frame.redirect, `${frame.t.toFixed(2)} s`).toBeLessThan(0.05);
    expect(frames.at(-1)!.redirect).toBeGreaterThan(0.95);
    // Over by its swing where the turn shows (the ease's steepest is 1.5 times the linear rate).
    for (let i = 1; i < frames.length; i += 1) if (frames[i - 1].turn > 0.05) expect(Math.abs(frames[i].redirect - frames[i - 1].redirect)).toBeLessThanOrEqual(1.5 / rate / STAGE_READING.kindSwing + 1e-9);
  });

  it('keeps a turn\'s kind to its end, past the top of the face and with the weight coming forward', () => {
    const round = ride((t) => (t < 1 ? { heading: 0 } : { heading: -90 * (t - 1), turn: 0.7, roll: 30 }), { seconds: 4 });
    for (const frame of round.filter(({ t }) => t > 1)) expect(frame.redirect).toBeLessThan(0.05);
    const top = ride((t) => (t < 1 ? { heading: 180, back: 0.8 } : { heading: 180 + 90 * (t - 1), turn: -0.7, roll: -30, back: 0.8 - 0.8 * Math.min(1, t - 1) }), { seconds: 3 });
    for (const frame of top.filter(({ t }) => t > 1.1)) expect(frame.redirect).toBeGreaterThan(0.95);
  });
});
