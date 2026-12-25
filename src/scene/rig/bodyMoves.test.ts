import { expect, it } from 'vitest';
import { BodyMoves, MOVEMENTS, POSES, DEEP, REST_FOLD, ROUND, TOP, WIDE, channelsOf, type BodyPose, type HeldInput } from './bodyMoves';
import { RIG_SWITCHES } from './stanceBlend';
import { inBothRests as describe } from './testRestPoses';

type Hold = (t: number) => Partial<HeldInput>;
interface Frame { t: number; all: number[]; pose: BodyPose }
/** The upper body every frame for what is held, from 0 s. */
function play(hold: Hold, seconds: number, { stance = 'regular' as 'regular' | 'goofy', rate = 120 } = {}): Frame[] {
  const body = new BodyMoves();
  const out: Frame[] = [];
  for (let n = 0; n <= Math.round(seconds * rate); n += 1) {
    const t = n / rate;
    const pose = structuredClone(body.update(t, { stick: 0, crouch: 0, compress: 0, ...hold(t) }, stance));
    out.push({ t, pose, all: channelsOf(pose) });
  }
  return out;
}
/** When a number has made `share` of its way from its first value to its furthest one, s. */
function reached(frames: Frame[], of: (pose: BodyPose) => number, share: number): number {
  const first = of(frames[0].pose);
  const far = frames.reduce((best, f) => (Math.abs(of(f.pose) - first) > Math.abs(best - first) ? of(f.pose) : best), first);
  return frames.find((f) => (of(f.pose) - first) / (far - first) >= share)!.t;
}
const last = (frames: Frame[]) => frames.at(-1)!.pose;
/** How far the trunk is from upright on a level board, the resting fold with it, degrees. */
const bent = ({ trunk, fold = 0 }: BodyPose) => Math.hypot(trunk.nose + fold * REST_FOLD.nose, trunk.toes + fold * REST_FOLD.toes);
const R2: Hold = (t) => (t >= 0.5 ? { compress: 1 } : {});

describe('the upper body from what is held', (REST) => {
  it('holds each stance\'s own shape, still', () => {
    for (const [held, pose] of [[{}, REST], [{ crouch: 1 }, POSES.crouch], [{ compress: 1 }, POSES.compress]] as const) {
      const frames = play(() => held, 2);
      expect(channelsOf(last(frames))).toEqual(channelsOf(pose));
      expect(channelsOf(frames[10].pose)).toEqual(channelsOf(pose));
    }
  });
  it('a button half down folds half as far', () => {
    const half = last(play((t) => (t >= 0.5 ? { compress: 0.5 } : {}), 3));
    expect(half.trunk.nose).toBeCloseTo((REST.trunk.nose + POSES.compress.trunk.nose) / 2, 6);
  });
  it('half the stick turns half as far', () => {
    const half = last(play((t) => ({ compress: 1, stick: t >= 0.5 ? -0.5 : 0 }), 3));
    expect(half.trunk.toes).toBeCloseTo((POSES.compress.trunk.toes + POSES.toesDeep.trunk.toes) / 2, 6);
  });
  it('is the same body for both stances, the stick the other way', () => {
    const regular = play((t) => ({ compress: 1, stick: t >= 0.5 && t < 1.4 ? -1 : 0 }), 3);
    const goofy = play((t) => ({ compress: 1, stick: t >= 0.5 && t < 1.4 ? 1 : 0 }), 3, { stance: 'goofy' });
    regular.forEach((f, i) => expect(goofy[i].all).toEqual(f.all));
  });
  it('toward the heels the trunk never folds away from the turn', () => {
    const frames = play((t) => ({ compress: 1, stick: t >= 0.5 ? 1 : 0 }), 2);
    const { trunk } = last(frames);
    // Toward the toes (+) is away from this turn; the ride leans 45 deg into it (−), and the trunk comes up within that.
    expect(-45 * trunk.lean + trunk.toes).toBeLessThan(-10);
    expect(Math.hypot(-45 * trunk.lean + trunk.toes, trunk.nose)).toBeLessThan(30);
    // As the turn begins it goes into it at once, not up out of the fold first.
    const early = frames.filter((f) => f.t > 0.5 && f.t < 0.9);
    early.slice(1).forEach((f, i) => expect(f.pose.trunk.toes).toBeLessThanOrEqual(early[i].pose.trunk.toes + 1e-6));
  });
});

describe('each part at its own time', (REST) => {
  const from = 0.5;
  const half = (frames: Frame[], of: (pose: BodyPose) => number) => reached(frames, of, 0.5) - from;
  /** From a tenth to nine tenths of its way, s. */
  const span = (frames: Frame[], of: (pose: BodyPose) => number) => reached(frames, of, 0.9) - reached(frames, of, 0.1);
  it('going down: the front hand before the hips, the trunk and the chest after them', () => {
    const frames = play(R2, 3);
    // The ride's hips are half way 0.44 s after the button (48 recorded rides); clip 43's trunk 0.07 after its hips, its front hand 0.03 before.
    expect(half(frames, (p) => p.front.nose)).toBeCloseTo(MOVEMENTS.down.front[0].half, 1);
    expect(half(frames, (p) => p.front.nose)).toBeLessThan(0.44);
    expect(half(frames, (p) => p.trunk.toes)).toBeCloseTo(MOVEMENTS.down.trunk[0].half, 1);
    expect(half(frames, (p) => p.trunk.toes)).toBeGreaterThan(0.44);
    expect(span(frames, (p) => p.trunk.toes)).toBeGreaterThan(0.35);
    expect(span(frames, (p) => p.trunk.toes)).toBeLessThan(0.6);
  });
  it('going down the rear elbow goes up and back, the arm bent, before the hand comes in front', () => {
    const frames = play(R2, 3);
    const bent = Math.min(...frames.map((f) => f.pose.rear.reach));
    expect(bent).toBeLessThan(0.8);
    expect(last(frames).rear.reach).toBeCloseTo(POSES.compress.rear.reach, 6);
  });
  it('coming up: everything within a few hundredths of the legs, the rear arm last', () => {
    const frames = play((t) => (t < from ? { compress: 1 } : {}), 3);
    const trunk = half(frames, (p) => p.trunk.toes);
    expect(trunk).toBeGreaterThan(0.36);
    expect(trunk).toBeLessThan(0.5);
    expect(half(frames, (p) => p.rear.toes)).toBeGreaterThan(trunk);
  });
  it('into a turn: head, then chest and trunk, before the board is half over', () => {
    for (const [stick, held] of [[1, { compress: 1 }], [-1, { compress: 1 }], [-1, { crouch: 1 }]] as const) {
      // Its first second: held on toward the heels, it is another movement (`WIDE`).
      const frames = play((t) => ({ ...held, stick: t >= from ? stick : 0 }), from + 0.95);
      const head = half(frames, (p) => p.head);
      const chest = half(frames, (p) => p.chest);
      expect(head).toBeLessThan(0.16);
      expect(chest).toBeGreaterThan(head);
      expect(chest).toBeLessThan(0.42);
    }
  });
  it('toward the toes from Crouch the rear hand swings out behind last, once the chest is down', () => {
    const frames = play((t) => ({ crouch: 1, stick: t >= from ? -1 : 0 }), 3);
    expect(half(frames, (p) => p.rear.nose)).toBeGreaterThan(half(frames, (p) => p.front.nose) + 0.2);
  });
  it('toward the toes the rear hand comes in under its shoulder only as the board goes over: flat, or still over the heels, it would hang in the thigh', () => {
    const board = (toes: number) => ({ climb: 0, heading: -1, points: -1, nose: 5, lean: -toes, out: 0, legs: 0.6, hang: 0 });
    for (const held of [{ compress: 1 }, { crouch: 1 }]) {
      const rear = (toes: number) => last(play(() => ({ ...held, stick: -1, board: board(toes) }), 2)).rear;
      expect(rear(0).toes - rear(35).toes).toBeGreaterThan(15);
      expect(rear(0).nose - rear(35).nose).toBeGreaterThan(10);
      expect(rear(-40).toes).toBeCloseTo(rear(0).toes, 6);
      for (let toes = -5; toes < 30; toes++) expect(Math.abs(rear(toes + 1).toes - rear(toes).toes)).toBeLessThan(1.5);
    }
  });
  it('toward the heels the rear arm goes high and the front hand down on that side', () => {
    const { rear, front } = last(play((t) => ({ compress: 1, stick: t >= from ? 1 : 0 }), from + 0.98));
    // Both out to the sides at the chest's height, and with the ride's deep lean the rear one over the head, the front one down.
    expect(Math.hypot(rear.nose, rear.toes)).toBeGreaterThan(75);
    expect(front.toes).toBeLessThan(-45);
    expect(Math.hypot(rear.nose + DEEP.rear.nose * rear.deep!, rear.toes + DEEP.rear.toes * rear.deep!)).toBeGreaterThan(120);
    expect(Math.hypot(front.nose + DEEP.front.nose * front.deep!, front.toes + DEEP.front.toes * front.deep!)).toBeLessThan(25);
  });
  it('out of a turn: the rear arm first, the trunk part of the way, a wait, then upright', () => {
    const frames = play((t) => (t < from ? { compress: 1, stick: -1 } : {}), 3);
    const at = (t: number) => frames[Math.round(t * 120)].pose;
    const lean = (t: number) => (at(t).trunk.toes - POSES.toesDeep.trunk.toes) / (REST.trunk.toes - POSES.toesDeep.trunk.toes);
    expect(lean(1.02)).toBeGreaterThan(0.3);
    expect(lean(1.02)).toBeLessThan(0.7);
    expect(lean(1.8)).toBeGreaterThan(0.95);
    // About level a quarter of a second after the stick is let go, and in again by a second and a half.
    expect(Math.hypot(at(0.95).rear.nose, at(0.95).rear.toes)).toBeGreaterThan(65);
    expect(Math.hypot(at(2.2).rear.nose, at(2.2).rear.toes)).toBeLessThan(Math.hypot(REST.rear.nose, REST.rear.toes) + 2);
  });
});

describe('nothing waits, nothing jumps, nothing is random', () => {
  it('a new button takes over at once', () => {
    const body = new BodyMoves();
    const none = { stick: 0, crouch: 0, compress: 0 };
    body.update(0, none, 'regular');
    body.update(0.01, { ...none, compress: 1 }, 'regular');
    for (let t = 0.02; t < 0.4; t += 0.01) body.update(t, { ...none, compress: 1 }, 'regular');
    expect(body.movement).toBe('down');
    body.update(0.4, { ...none, compress: 1, stick: -1 }, 'regular');
    expect(body.movement).toBe('turn');
    expect(body.since).toBe(0.4);
  });
  it('the stick and the button let go some frames apart are one movement', () => {
    const together = play((t) => (t < 0.5 ? { compress: 1, stick: -1 } : {}), 3);
    const apart = play((t) => ({ compress: t < 0.55 ? 1 : 0, stick: t < 0.5 ? -1 : 0 }), 3);
    // The rear arm still swings through at shoulder height.
    const most = (frames: Frame[]) => Math.max(...frames.filter((f) => f.t > 0.7).map((f) => Math.hypot(f.pose.rear.nose, f.pose.rear.toes)));
    expect(most(apart)).toBeGreaterThan(0.8 * most(together));
  });
  it('a trigger pressed over a tenth of a second is one movement, as long as a full press', () => {
    const quick = reached(play(R2, 3), (p) => p.trunk.nose, 0.98);
    const eased = reached(play((t) => ({ compress: Math.max(0, Math.min(1, (t - 0.5) / 0.1)) }), 3), (p) => p.trunk.nose, 0.98);
    expect(Math.abs(eased - quick)).toBeLessThan(0.06);
  });
  it('whatever is pressed and whenever, every number moves without a jump, and twice the same is the same', () => {
    // A fixed list of presses at odd times, some within a movement (a small generator, not chance).
    let x = 1234;
    const next = () => (x = (x * 1103515245 + 12345) % 2147483648) / 2147483648;
    const presses = Array.from({ length: 60 }, (_, i) => ({ t: 0.3 + i * 0.21 + 0.15 * next(), stick: [0, 0, 1, -1, 0.5, -0.5][Math.floor(6 * next())], crouch: next() > 0.7 ? 1 : 0, compress: next() > 0.5 ? 1 : 0 }));
    const hold: Hold = (t) => presses.filter((p) => p.t <= t).at(-1) ?? {};
    const frames = play(hold, 14);
    expect(play(hold, 14).at(-1)!.all).toEqual(frames.at(-1)!.all);
    const h = 1 / 120;
    for (let i = 2; i < frames.length; i += 1) {
      for (const [n, value] of frames[i].all.entries()) {
        const speed = (value - frames[i - 1].all[n]) / h;
        const before = (frames[i - 1].all[n] - frames[i - 2].all[n]) / h;
        const scale = [1, 1, 35, 1, 1, 1, 1, 100, 1, 1, 100, 45, 40, 70, 1, 1, 1, 25, 25, 1, 1, 1, 25, 25, 40, 40, 40, 40, 40, 40, 200, 23, 60, 60, 60, 60][n];
        expect(Math.abs(speed) * scale, `${n} at ${frames[i].t}`).toBeLessThan(1100);
        // A frame at 120 a second changes no part's speed by more than the clips' quickest arm does (90 deg in 0.24 s).
        expect(Math.abs(speed - before) * scale, `${n} at ${frames[i].t}`).toBeLessThan(170);
      }
    }
  });
});

describe('the turn off the top, the board standing on its tail', () => {
  const turning = (stick: number, compress = 1, steep = 1) => last(play(() => ({ stick, compress, steep }), 1));
  const shapeOf = (pose: BodyPose) => channelsOf(pose).slice(0, 11);
  it('changes nothing on a flat board, and nothing without a turn', () => {
    for (const stick of [-1, 1]) expect(channelsOf(turning(stick, 1, 0))).toEqual(channelsOf(last(play(() => ({ stick, compress: 1 }), 1))));
    expect(channelsOf(turning(0))).toEqual(channelsOf(POSES.compress));
  });
  it('is the clip\'s own shape on a standing board toward the toes, also standing tall; toward the heels it is `LipTurn`\'s', () => {
    for (const compress of [0, 1]) {
      shapeOf(turning(-1, compress)).forEach((v, i) => expect(v).toBeCloseTo(shapeOf(TOP.toes)[i], 6));
      shapeOf(turning(1, compress)).forEach((v, i) => expect(v).toBeCloseTo(shapeOf(turning(1, compress, 0))[i], 6));
    }
  });
  it('turns the shoulders first, the front arm thrown up over the head and then down to the drop, the rear arm up behind', () => {
    const frames = play((t) => ({ compress: 1, steep: 1, stick: t >= 0.5 ? -1 : 0 }), 2);
    // In the clip the shoulders turn 110 degrees in 0.28 s.
    const chest = (share: number) => reached(frames, (p) => p.chest, share) - 0.5;
    expect(chest(0.9) - chest(0.1)).toBeLessThan(0.32);
    expect(chest(0.5)).toBeLessThan(0.28);
    // Above the shoulder, out on the heel side.
    const swing = (p: BodyPose) => Math.hypot(p.front.nose, p.front.toes);
    const high = frames.reduce((a, b) => (swing(b.pose) > swing(a.pose) ? b : a));
    expect(swing(high.pose)).toBeGreaterThan(98);
    expect(high.pose.front.toes).toBeLessThan(-50);
    expect(high.t - 0.5).toBeLessThan(0.35);
    expect(last(frames).front.nose).toBeCloseTo(TOP.toes.front.nose, 3);
    expect(last(frames).rear.toes).toBeCloseTo(TOP.toes.rear.toes, 3);
  });
  it('comes round low as the board lies down, then into the plain turn, without a jump', () => {
    const frames = play((t) => ({ compress: 1, steep: Math.max(0, Math.min(1, (1.5 - t) / 0.3)), stick: t >= 0.5 ? -1 : 0 }), 3.3);
    const round = frames.find((f) => f.t >= 1.55)!.pose;
    shapeOf(round).forEach((v, i) => expect(Math.abs(v - shapeOf(ROUND.toes)[i])).toBeLessThan(12));
    expect(shapeOf(last(frames))).toEqual(shapeOf(turning(-1, 1, 0)));
    // A degree channel no quicker than the clip's own arms (1100 a second, as below).
    for (let n = 1; n < frames.length; n += 1) for (const i of [0, 1, 3, 4, 5, 6, 8, 9]) expect(Math.abs(frames[n].all[i] - frames[n - 1].all[i]), `${i} at ${frames[n].t}`).toBeLessThan(1100 / 120);
  });
  it('is over with the next turn: the other way is the one after a turn on a flat board, and no part jumps', () => {
    const over = (steep: number) => play((t) => ({ compress: 1, steep: steep * Math.max(0, Math.min(1, (1.2 - t) / 0.3)), stick: t < 0.5 ? 0 : t < 1.3 ? -1 : 1 }), 3.2);
    const frames = over(1);
    shapeOf(last(frames)).forEach((v, i) => expect(v).toBeCloseTo(shapeOf(last(over(0)))[i], 3));
    for (let n = 1; n < frames.length; n += 1) for (const i of [0, 1, 3, 4]) expect(Math.abs(frames[n].all[i] - frames[n - 1].all[i])).toBeLessThan(1100 / 120);
  });
});

describe('standing up', (REST) => {
  // Lying on straight arms, the hands at the deck behind the shoulders, as the push is drawn.
  const PUSHED = channelsOf({ ...POSES.normal, trunk: { nose: 79, toes: 1, lean: 0, alone: 1 }, chest: 6, hips: 1, front: { ...POSES.normal.front, nose: -37, toes: -2, reach: 1 }, rear: { ...POSES.normal.rear, nose: -37, toes: 10, reach: 1 } });
  /** From the feet's leaving at 0 s: seen twice, then its own. */
  const stands = (hold: Hold, seconds = 3) => {
    const body = new BodyMoves();
    const frames: Frame[] = [];
    for (let n = 2; n <= seconds * 60; n += 1) {
      const held = { stick: 0, crouch: 0, compress: 0, ...hold(n / 60) };
      const pose = structuredClone(n === 2 ? body.stand(n / 60, 0, held, 'regular', PUSHED) : body.update(n / 60, held, 'regular'));
      frames.push({ t: n / 60, pose, all: channelsOf(pose) });
    }
    return { frames, body, at: (t: number) => frames.find((f) => f.t >= t - 1e-9)!.pose };
  };
  it('is still low over the deck well after the hands have left it, the arms hanging free, and then comes up once (clip 52)', () => {
    const { frames, at, body } = stands(() => ({}));
    // How far the trunk is over the level, degrees, `after` the hands left the deck (0.44 s): clip 52, under 25 for 0.15 s at least; about 20
    // at 0.37, 40 at 0.54, 65 at 0.71; the other take-off 30 at 0.3.
    const over = (after: number) => 90 - bent(at(0.44 + after));
    for (const t of [0, 0.05, 0.1, 0.15, 0.2]) expect(over(t), String(t)).toBeLessThan(20);
    expect(over(0.37)).toBeGreaterThan(20);
    expect(over(0.37)).toBeLessThan(35);
    expect(over(0.54)).toBeGreaterThan(38);
    expect(over(0.54)).toBeLessThan(55);
    // Up to how the surfer rests: 53 to 74 over the level.
    expect(over(0.71)).toBeGreaterThan(Math.min(55, 0.85 * (90 - bent(REST))));
    for (let n = 1; n < frames.length; n += 1) expect(frames[n].pose.trunk.nose).toBeLessThan(frames[n - 1].pose.trunk.nose + 0.01);
    // Hanging under the level chest or a little ahead of it, nearly straight.
    for (const t of [0.65, 0.75, 0.85]) for (const arm of ['front', 'rear'] as const) {
      expect(at(t)[arm].nose, `${arm} ${t}`).toBeGreaterThan(8);
      expect(at(t)[arm].nose, `${arm} ${t}`).toBeLessThan(Math.max(35, REST[arm].nose));
      expect(at(t)[arm].reach, `${arm} ${t}`).toBeGreaterThan(0.9);
    }
    expect(channelsOf(at(2.5))).toEqual(channelsOf(REST));
    expect(body.movement).toBe('stand');
  });
  it('a button held from before starts its own movement as the feet are down, one after that at once', () => {
    for (const from of [0, 0.3, 0.6]) {
      const { frames, body } = stands((t) => (t >= from ? { compress: 1 } : {}));
      expect(body.movement).toBe('down');
      expect(body.since).toBeCloseTo(Math.max(0.48, from), 1);
      expect(channelsOf(last(frames))).toEqual(channelsOf(POSES.compress));
    }
    expect(stands(() => ({ stick: 1 }), 1.4).body.movement).toBe('turn');
  });
  it('without a jump, whatever is pressed', () => {
    for (const hold of [() => ({}), (t: number) => (t > 0.2 ? { compress: 1 } : {}), (t: number) => (t > 0.5 ? { stick: 1, compress: 1 } : {}), (t: number) => (t > 0.35 ? { stick: -1 } : {})] as Hold[]) {
      const { frames } = stands(hold);
      frames.slice(1).forEach((f, n) => [0, 1, 3, 4, 5, 6, 8, 9].forEach((i) => expect(Math.abs(f.all[i] - frames[n].all[i]), `${i} at ${f.t}`).toBeLessThan(1100 / 60)));
    }
  });
});

describe('riding along', (REST) => {
  const speeds = (frames: Frame[], i: number) => frames.slice(1).map((f, n) => (f.all[i] - frames[n].all[i]) * 120);
  it('settles once, slowly, the hands most, and then is still while the board lies as it does', () => {
    const frames = play((t) => ({ slope: 0, crouch: t >= 0.5 ? 1 : 0 }), 5);
    const arrived = frames.find((f) => f.t >= 1.7)!;
    const way = (of: (p: BodyPose) => number) => Math.abs(of(last(frames)) - of(arrived.pose));
    expect(way((p) => p.front.nose)).toBeGreaterThan(way((p) => p.trunk.nose));
    expect(way((p) => p.hips)).toBe(0);
    expect(channelsOf(last(frames))).toEqual(frames.find((f) => f.t >= 3.5)!.all);
    expect(channelsOf(last(frames))).not.toEqual(channelsOf(POSES.crouch));
  });
  it('down the face it is lower, up it taller and the arms open: a new shape only for a new slope, never two in half a second', () => {
    // Down for two seconds, over to climbing in one, then up.
    const frames = play((t) => ({ slope: Math.max(-1, Math.min(1, 2 * (t - 2.5))) }), 6);
    const low = frames.find((f) => f.t >= 2.4)!.pose;
    const high = last(frames);
    // Up to a third of the way short: the last bit of a slope is not worth a new shape.
    // From tall the trunk goes from 33 to 9 from upright, from the resting fold from 42 to 34.
    const tall = REST === POSES.normal;
    expect(bent(low) - bent(high)).toBeGreaterThan(0.8 * (tall ? 24 : 8));
    // The resting shape has the front arm ahead already, up the face as down it.
    expect(high.front.nose).toBeGreaterThan(low.front.nose + (tall ? 5 : -1));
    expect(high.rear.nose).toBeLessThan(low.rear.nose - 30);
    // One way, and slow: no more than 90 degrees a second anywhere.
    for (const i of [0, 1, 3, 5, 6, 8, 9]) expect(Math.max(...speeds(frames, i).map(Math.abs))).toBeLessThan(90);
    expect(Math.max(...speeds(frames.filter((f) => f.t > 2.4), tall ? 0 : 1))).toBeLessThan(1e-6);
  });
  it('small nods of the board change nothing, and a button takes over at once', () => {
    const nods = play((t) => ({ slope: 0.15 * Math.sin(5 * t) }), 6);
    expect(channelsOf(last(nods))).toEqual(nods.find((f) => f.t >= 3)!.all);
    const frames = play((t) => ({ slope: 1, compress: t >= 1.5 ? 1 : 0 }), 2.68);
    expect(last(frames).trunk.nose).toBeCloseTo(POSES.compress.trunk.nose, 0);
  });
});

describe('a real stick and trigger', () => {
  /** Out in 0.1 s, held a second and a half, never quite still, and back. */
  const thumb = (t: number, from: number, until: number) => Math.max(0, Math.min(1, (t - from) / 0.1, (until - t) / 0.1)) * (0.96 + 0.04 * Math.sin(23 * t));
  it('turns the body as a clean one does, and once', () => {
    for (const way of [-1, 1]) {
      const clean = play((t) => ({ compress: 1, stick: t >= 0.5 && t < 1.4 ? way : 0 }), 3);
      const real = play((t) => ({ compress: 1, stick: way * thumb(t, 0.47, 1.45) }), 3);
      clean.forEach((frame, n) => { if (frame.t < 1.35 || frame.t > 2.6) for (const i of [0, 1, 3, 5, 6, 8, 9]) expect(Math.abs(frame.all[i] - real[n].all[i]), `${way} ${i} at ${frame.t}`).toBeLessThan(12); });
    }
  });
  it('a trigger held not quite still doesn\'t bring the rear elbow back again', () => {
    const real = play((t) => ({ compress: thumb(t, 0.5, 9) }), 4).filter((f) => f.t > 2.2);
    for (const i of [0, 1, 8, 9]) expect(Math.max(...real.map((f) => f.all[i])) - Math.min(...real.map((f) => f.all[i]))).toBeLessThan(3);
  });
  it('R2 let go with L2 still held is a movement of its own', () => {
    const body = new BodyMoves();
    for (let n = 0; n < 120; n += 1) body.update(n / 60, { stick: 0, crouch: 1, compress: n > 20 && n < 90 ? 1 : 0 }, 'regular');
    expect(body.movement).toBe('up');
  });
  it('pumping, the body comes taller and the arms go out wide each time R2 is let go', () => {
    const frames = play((t) => ({ crouch: 1, compress: t >= 0.5 && (t - 0.5) % 0.8 < 0.4 ? 1 : 0 }), 4);
    const slow = play((t) => ({ crouch: 1, compress: t >= 0.5 && t < 2 ? 1 : 0 }), 4);
    for (const from of [1.7, 2.5]) {
      const pump = frames.filter((f) => f.t > from && f.t < from + 0.8);
      const out = (of: typeof pump) => Math.max(...of.map((f) => Math.hypot(f.pose.rear.nose, f.pose.rear.toes)));
      expect(out(pump)).toBeGreaterThan(48);
      expect(out(pump)).toBeGreaterThan(out(slow.filter((f) => f.t > 2.2)) + 12);
      expect(Math.min(...pump.map((f) => f.pose.trunk.nose))).toBeLessThan(POSES.crouch.trunk.nose - 2);
    }
    expect(channelsOf(last(slow))).toEqual(channelsOf(POSES.crouch));
  });
});

describe('a turn toward the heels that goes on', (REST) => {
  const held = (until: number) => (t: number) => (t < 0.5 ? { compress: 1 } : t < until ? { compress: 1, stick: 1 } : {});
  it('a second of it is the turn as it was; held on, the shoulders stay behind and the rear arm goes over to the toe side', () => {
    const frames = play(held(9), 4);
    const quick = frames.find((f) => f.t >= 1.45)!.pose;
    expect(quick.chest).toBeCloseTo(POSES.heels.chest, 0);
    const wide = last(frames);
    expect(wide.chest).toBeCloseTo(WIDE.chest, 3);
    expect(wide.rear.toes).toBeCloseTo(WIDE.rear.toes, 3);
    // Round the toe side at the shoulder's height or over it, never down through the body.
    for (const { t, pose } of frames) if (t > 1.5) expect(Math.hypot(pose.rear.nose, pose.rear.toes)).toBeGreaterThan(75);
  });
  it('the head looks into the turn first, then back over the toe side as it goes on', () => {
    const frames = play(held(9), 4);
    expect(frames.find((f) => f.t >= 1)!.pose.head).toBeLessThan(-0.5);
    expect(last(frames).head).toBeCloseTo(WIDE.head, 3);
    expect(WIDE.head).toBeGreaterThan(0.8);
  });
  it('for a goofy surfer with the stick the other way, and not toward the toes', () => {
    expect(last(play((t) => ({ compress: 1, stick: t < 0.5 ? 0 : -1 }), 4, { stance: 'goofy' })).chest).toBeCloseTo(WIDE.chest, 3);
    expect(last(play((t) => ({ compress: 1, stick: t < 0.5 ? 0 : -1 }), 4)).chest).toBeCloseTo(POSES.toesDeep.chest, 3);
  });
  it('let go, the shoulders swing to the nose first and the rear arm comes over forward, then both stand', () => {
    const frames = play(held(2.8), 5);
    const out = frames.filter((f) => f.t > 2.8);
    expect(Math.min(...out.map((f) => f.pose.chest))).toBeLessThan(28);
    expect(Math.max(...out.map((f) => f.pose.rear.nose))).toBeGreaterThan(45);
    expect(last(frames).chest).toBeCloseTo(REST.chest, 3);
    // No faster than the clip's own (270 degrees a second), by a third.
    for (let n = 1; n < out.length; n += 1) for (const i of [3, 8, 9]) expect(Math.abs(out[n].all[i] - out[n - 1].all[i]) * 120, `${i} at ${out[n].t}`).toBeLessThan(420);
  });
  it('back the other way out of a turn toward the toes it is the cutback from the start: sooner, but not after a mere touch of the stick', () => {
    // How long after the stick goes over the rear arm is half way to the toe side.
    const half = (toes: number) => play((t) => ({ compress: 1, stick: t < 1.5 - toes ? 0 : t < 1.5 ? -1 : 1 }), 5).find((f) => f.t > 1.5 + 0.5 && f.pose.rear.toes > 70)!.t - 1.5;
    expect(half(0)).toBeGreaterThan(1.25);
    expect(half(0.2)).toBeCloseTo(half(0), 1);
    expect(half(0.9)).toBeLessThan(1.1);
  });
  it('the stick over to the other side ends it', () => {
    const over = last(play((t) => ({ compress: 1, stick: t < 0.5 ? 0 : t < 2.8 ? 1 : -1 }), 5));
    expect(channelsOf(over)).toEqual(channelsOf(last(play((t) => ({ compress: 1, stick: t < 0.5 ? 0 : -1 }), 4))));
  });
});

describe('the Snap toward the heels', (REST) => {
  const snap = (until: number, extra: Partial<HeldInput> = {}) => (t: number) => (t >= 0.5 && t < until ? { stick: 1, snap: 1, ...extra } : {});
  it('the trunk stays up, the rear arm goes up past the head and stays high on the toe side, the shoulders end facing it', () => {
    const frames = play(snap(9), 3);
    const up = frames.filter((f) => f.t > 0.9 && f.t < 1.4);
    expect(Math.max(...up.map((f) => f.pose.rear.nose))).toBeGreaterThan(65);
    const { trunk, rear, chest } = last(frames);
    expect(Math.hypot(trunk.nose, trunk.toes)).toBeLessThan(20);
    expect(rear.toes).toBeGreaterThan(85);
    expect(chest).toBeGreaterThan(60);
    expect(Math.min(...up.map((f) => f.pose.chest))).toBeLessThan(52);
  });
  it('is the same on a standing board, and there is none toward the toes', () => {
    expect(channelsOf(last(play(snap(9, { steep: 1 }), 3)))).toEqual(channelsOf(last(play(snap(9), 3))));
    expect(channelsOf(last(play((t) => (t >= 0.5 ? { stick: -1, snap: 1 } : {}), 3)))).toEqual(channelsOf(last(play((t) => (t >= 0.5 ? { stick: -1, compress: 1 } : {}), 3))));
  });
  it('let go early it still comes to its shape first, then up, and never jumps', () => {
    const frames = play(snap(1.5), 4);
    expect(frames.find((f) => f.t >= 2)!.pose.rear.toes).toBeGreaterThan(75);
    expect(channelsOf(last(frames))).toEqual(channelsOf(REST));
    for (let n = 1; n < frames.length; n += 1) for (const i of [0, 1, 3, 4, 5, 6, 8, 9]) expect(Math.abs(frames[n].all[i] - frames[n - 1].all[i]) * 120, `${i} at ${frames[n].t}`).toBeLessThan(500);
  });
});

it('a pump has its own numbers, whichever way the surfer rests', () => {
  const was = RIG_SWITCHES.restPose;
  const pumps = ([undefined, 'tall'] as const).map((restPose) => {
    RIG_SWITCHES.restPose = restPose;
    return play((t) => ({ crouch: 1, compress: t > 0.5 && (t - 0.5) % 1.1 < 0.5 ? 1 : 0 }), 5);
  });
  RIG_SWITCHES.restPose = was;
  pumps[0].forEach((f, i) => expect(f.all).toEqual(pumps[1][i].all));
});
