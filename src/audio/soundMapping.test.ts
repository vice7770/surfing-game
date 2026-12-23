import { describe, expect, it } from 'vitest';
import { LIP_HIT_STRIDE, ROAR_SECTORS, SOUND_EVENT_CAPACITY, STROKE_HIT_STRIDE } from '../wave/SurfZoneRunner';
import {
  AIR_CLEAR_HZ, AIR_FLOOR_HZ, CRASH_RATE_MIN, CRASH_SIZE_REFERENCE, MIN_INTERVAL, ONE_SHOT_CAP, ONE_SHOT_JITTER, OneShotShaper, UNMUFFLED_LOOPS,
  airCutoff, oneShotJitter, soundTargets, type SoundFrame,
} from './soundMapping';

function frame(overrides: Partial<SoundFrame> = {}): SoundFrame {
  return {
    dt: 1 / 60, timeScale: 1, paused: false,
    listener: { x: 0, y: 3, z: 0, underwater: false },
    roar: new Float32Array(ROAR_SECTORS * 3),
    lipHits: new Float32Array(SOUND_EVENT_CAPACITY * LIP_HIT_STRIDE), lipHitCount: 0,
    strokeHits: new Float32Array(SOUND_EVENT_CAPACITY * STROKE_HIT_STRIDE), strokeHitCount: 0,
    significantHeight: 0.3, windSpeed: 0,
    ...overrides,
  };
}

const loop = (targets: ReturnType<typeof soundTargets>, key: string) => targets.loops.find((l) => l.key === key);

function lipHits(hits: { x: number; z: number; volume: number; speed: number; lip?: number }[]): Pick<SoundFrame, 'lipHits' | 'lipHitCount'> {
  const data = new Float32Array(Math.max(SOUND_EVENT_CAPACITY, hits.length) * LIP_HIT_STRIDE);
  hits.forEach((hit, i) => data.set([hit.x, hit.z, hit.volume, hit.speed, hit.lip ?? 0], i * LIP_HIT_STRIDE));
  return { lipHits: data, lipHitCount: hits.length };
}

describe('soundTargets', () => {
  it('is silent on a flat, calm sea with no board', () => {
    const targets = soundTargets(frame());
    expect(targets.loops.every((l) => l.gain === 0)).toBe(true);
    expect(targets.oneShots).toEqual([]);
    expect(targets.muffle).toBe(0);
  });

  it('roars louder where more water breaks, from where it breaks', () => {
    const roar = new Float32Array(ROAR_SECTORS * 3);
    roar.set([5, 10, -40], 2 * 3);
    roar.set([50, -20, -60], 5 * 3);
    const targets = soundTargets(frame({ roar }));
    const quiet = loop(targets, 'roar:2')!;
    const loud = loop(targets, 'roar:5')!;
    expect(loud.gain).toBeGreaterThan(quiet.gain);
    expect(loud.rate).toBeLessThan(quiet.rate);
    expect(quiet.gain).toBeGreaterThan(0);
    expect(loud.gain).toBeLessThanOrEqual(1);
    expect(loud.position).toEqual({ x: -20, y: 0, z: -60 });
    expect(loop(targets, 'roar:0')!.gain).toBe(0);
  });

  it('leaves room for close impacts in a lull and fills out the background as the break spreads', () => {
    const roar = new Float32Array(ROAR_SECTORS * 3);
    const distant = () => loop(soundTargets(frame({ roar, significantHeight: 3 })), 'distant')!.gain;
    const lull = distant();
    roar.set([300, 10, -5]);
    const crest = distant();
    roar.set([300, 20, -8], 3);
    expect(lull).toBeGreaterThan(0);
    expect(crest).toBeGreaterThan(lull);
    expect(distant()).toBeGreaterThan(crest);
  });

  it('carries the distant surf with the swell and the wind with its speed', () => {
    expect(loop(soundTargets(frame({ significantHeight: 2.4 })), 'distant')!.gain)
      .toBeGreaterThan(loop(soundTargets(frame({ significantHeight: 0.9 })), 'distant')!.gain);
    const onshore = loop(soundTargets(frame({ windSpeed: 6 })), 'wind')!;
    const offshore = loop(soundTargets(frame({ windSpeed: -6 })), 'wind')!;
    expect(onshore.gain).toBeGreaterThan(0);
    expect(onshore.gain).toBeCloseTo(offshore.gain, 9);
  });

  it('rushes under a moving board, faster and higher with its speed, and sprays with its sideslip', () => {
    const slow = soundTargets(frame({ board: { x: 1, y: 0, z: 2, speed: 2, sideslip: 0 } }));
    const fast = soundTargets(frame({ board: { x: 1, y: 0, z: 2, speed: 9, sideslip: 2 } }));
    expect(loop(fast, 'rush')!.gain).toBeGreaterThan(loop(slow, 'rush')!.gain);
    expect(loop(fast, 'rush')!.rate).toBeGreaterThan(loop(slow, 'rush')!.rate);
    expect(loop(fast, 'rush')!.position).toEqual({ x: 1, y: 0, z: 2 });
    expect(loop(slow, 'rail')!.gain).toBe(0);
    expect(loop(fast, 'rail')!.gain).toBeGreaterThan(0);
    expect(loop(soundTargets(frame({ board: { x: 0, y: 0, z: 0, speed: 0.2, sideslip: 0 } })), 'rush')!.gain).toBe(0);
  });

  it('splashes a jet louder than a roller of the same water, each where it landed', () => {
    const targets = soundTargets(frame(lipHits([{ x: 3, z: -30, volume: 0.5, speed: 6 }, { x: -3, z: -35, volume: 0.5, speed: 2 }])));
    const jet = targets.oneShots.find((s) => s.id === 'lipJet')!;
    const roller = targets.oneShots.find((s) => s.id === 'lipRoller')!;
    expect(jet.gain).toBeGreaterThan(roller.gain);
    expect(jet.position).toEqual({ x: 3, y: 0, z: -30 });
  });

  it.each([3.2, 6])('weights a %s m/s impact by distance to the surfer, even away from the board', speed => {
    const impact = lipHits([{ x: 0, z: 0, volume: 0.14, speed }]);
    const original = soundTargets(frame(impact)).oneShots[0];
    const at = (x: number) => soundTargets(frame({
      ...impact,
      board: { x: 30, y: 0, z: 0, speed: 0, sideslip: 0 },
      listener: { x: 30, y: 3, z: 0, underwater: false },
      ride: { phase: 'fallen', previousPhase: 'fallen', speed: 0, head: { x, z: 0 } },
    })).oneShots[0];
    expect(at(0)).toEqual(at(4));
    expect(at(4).gain).toBeGreaterThan(at(13).gain);
    expect(at(13).gain).toBeGreaterThan(original.gain);
    expect(at(4).impactBassDb).toBeGreaterThan(at(13).impactBassDb!);
    expect(at(22)).toEqual(original);
    expect(at(30)).toEqual(original);
    expect(at(0).rate).toEqual(original.rate);
  });

  it('strengthens only the nearby roar, leaving distant water, paddling and idle sound unchanged', () => {
    const roar = new Float32Array(ROAR_SECTORS * 3);
    roar.set([300, 2, 1, 300, 1, 40]);
    const common = { roar, significantHeight: 2, strokeHits: new Float32Array([0, 0, 30, 0]), strokeHitCount: 1 };
    const old = soundTargets(frame(common));
    const near = soundTargets(frame({ ...common, ride: {
      phase: 'prone', previousPhase: 'prone', speed: 0, head: { x: 0, z: 0 },
    } }));
    expect(loop(near, 'roar:0')!.gain).toBeGreaterThan(loop(old, 'roar:0')!.gain);
    expect(near.loops.slice(1)).toEqual(old.loops.slice(1));
    expect(near.oneShots).toEqual(old.oneShots);
  });

  it('merges a burst of landings by place, and keeps only the loudest places', () => {
    const hits = Array.from({ length: 200 }, (_, i) => ({ x: i * 2, z: -40, volume: 0.01 * (i + 1), speed: 5 }));
    const { oneShots } = soundTargets(frame(lipHits(hits)));
    expect(oneShots).toHaveLength(ONE_SHOT_CAP);
    const kept = Math.min(...oneShots.map((s) => s.gain));
    const quietest = soundTargets(frame(lipHits(hits.slice(0, 6)))).oneShots[0].gain;
    expect(kept).toBeGreaterThan(quietest);
    // Two landings a metre apart are one crash.
    expect(soundTargets(frame(lipHits([{ x: 1, z: -40, volume: 0.2, speed: 5 }, { x: 2, z: -40, volume: 0.2, speed: 5 }]))).oneShots).toHaveLength(1);
  });

  it('gathers landings in one place into a few crashes a second, keeping their energy', () => {
    const shaper = new OneShotShaper();
    const shots: number[] = [];
    for (let i = 0; i < 60; i += 1) {
      const targets = soundTargets(frame(lipHits([{ x: 3, z: -30, volume: 0.1, speed: 6 }])), shaper);
      for (const shot of targets.oneShots) shots.push(shot.gain);
    }
    expect(shots.length).toBeGreaterThanOrEqual(Math.floor(1 / MIN_INTERVAL.lipJet));
    expect(shots.length).toBeLessThanOrEqual(Math.ceil(1 / MIN_INTERVAL.lipJet) + 1);
    // Each crash carries the frames it gathered, so it is louder than one frame's landing alone.
    expect(Math.max(...shots)).toBeGreaterThan(soundTargets(frame(lipHits([{ x: 3, z: -30, volume: 0.1, speed: 6 }]))).oneShots[0].gain);
  });

  it('plays each sprint catch immediately at the hand and leaves no splash queued after release', () => {
    const shaper = new OneShotShaper();
    const hits = (x: number) => ({ strokeHits: new Float32Array([x, 2, 5, 1.5]), strokeHitCount: 1 });
    for (let i = 0; i < 60; i += 1) {
      const hand = i === 0 ? -1 : i === 25 ? 1 : 0;
      const shots = soundTargets(frame(hand ? hits(hand) : {}), shaper).oneShots;
      expect(shots).toHaveLength(hand ? 1 : 0);
      if (hand) expect(shots[0].position).toEqual({ x: hand, y: 1.5, z: 2 });
    }
    expect(soundTargets(frame({ ...hits(-1), paused: true }), shaper).oneShots).toEqual([]);
    expect(soundTargets(frame(), shaper).oneShots).toEqual([]);
  });

  it('keeps both hands in one worker batch and skips zero work', () => {
    const strokeHits = new Float32Array([-1, 2, 15, 0, 1, 3, 22, 0, 1, 4, 0, 0]);
    const shots = soundTargets(frame({ strokeHits, strokeHitCount: 3 })).oneShots;
    expect(shots.map(s => s.position.x).sort()).toEqual([-1, 1]);
  });

  it('splashes a harder stroke louder', () => {
    const splash = (work: number) => {
      const strokes = new Float32Array(SOUND_EVENT_CAPACITY * STROKE_HIT_STRIDE);
      strokes.set([1, 2, work, 0], 0);
      return soundTargets(frame({ strokeHits: strokes, strokeHitCount: 1 })).oneShots.find((s) => s.id === 'paddle')!;
    };
    expect(splash(120).gain).toBeGreaterThan(splash(30).gain);
    expect(splash(30).position).toEqual({ x: 1, y: 0, z: 2 });
  });

  it('sounds the pop-up and the plunge once, on the phase change', () => {
    const board = { x: 0, y: 0, z: 0, speed: 5, sideslip: 0 };
    const popUp = soundTargets(frame({ board, ride: { phase: 'push', previousPhase: 'prone', speed: 5 } }));
    expect(popUp.oneShots.map((s) => s.id)).toEqual(['popUp']);
    const still = soundTargets(frame({ board, ride: { phase: 'push', previousPhase: 'push', speed: 5 } }));
    expect(still.oneShots).toEqual([]);
    const plunge = soundTargets(frame({ board, ride: { phase: 'fallen', previousPhase: 'standing', speed: 7 } }));
    expect(plunge.oneShots.map((s) => s.id)).toEqual(['plunge']);
  });

  // The wipeout spec: each a physical cause in the frame.
  it('snaps the leash once, when it snaps', () => {
    const board = { x: 3, y: 0, z: 4, speed: 2, sideslip: 0 };
    const ride = { phase: 'fallen' as const, previousPhase: 'fallen' as const, speed: 2 };
    const snap = soundTargets(frame({ board, ride: { ...ride, leashSnapped: true, previouslySnapped: false } }));
    expect(snap.oneShots.map((s) => s.id)).toEqual(['leashSnap']);
    expect(snap.oneShots[0].position).toEqual({ x: 3, y: 0, z: 4 });
    const after = soundTargets(frame({ board, ride: { ...ride, leashSnapped: true, previouslySnapped: true } }));
    expect(after.oneShots).toEqual([]);
  });

  it('knocks the board on the swimmer louder the harder it hits, and not at all for a brush', () => {
    const board = { x: 0, y: 0, z: 0, speed: 2, sideslip: 0 };
    const knock = (impulse: number) => soundTargets(frame({ board, ride: { phase: 'fallen', previousPhase: 'fallen', speed: 2, knock: impulse } }))
      .oneShots.find((s) => s.id === 'knock');
    expect(knock(3)).toBeUndefined();
    expect(knock(40)!.gain).toBeGreaterThan(knock(12)!.gain);
  });

  it('plunges the duck-dive once, as the press goes past half', () => {
    const board = { x: 0, y: 0, z: 0, speed: 2, sideslip: 0 };
    const ride = { phase: 'prone' as const, previousPhase: 'prone' as const, speed: 2 };
    expect(soundTargets(frame({ board, ride: { ...ride, duck: 0.6, previousDuck: 0.4 } })).oneShots.map((s) => s.id)).toEqual(['duckDive']);
    expect(soundTargets(frame({ board, ride: { ...ride, duck: 0.9, previousDuck: 0.8 } })).oneShots).toEqual([]);
  });

  it('muffles everything and bubbles under water', () => {
    const targets = soundTargets(frame({ listener: { x: 0, y: -1, z: 0, underwater: true } }));
    expect(targets.muffle).toBe(1);
    expect(loop(targets, 'bubbles')!.gain).toBeGreaterThan(0);
  });

  it('holds a quiet, muffled bed while paused, with nothing new', () => {
    const roar = new Float32Array(ROAR_SECTORS * 3);
    roar.set([50, 0, -40], 0);
    const running = soundTargets(frame({ roar, significantHeight: 2 }));
    const paused = soundTargets(frame({ roar, significantHeight: 2, paused: true, ...lipHits([{ x: 0, z: -40, volume: 1, speed: 6 }]) }));
    expect(paused.oneShots).toEqual([]);
    expect(paused.muffle).toBeGreaterThan(0.5);
    expect(loop(paused, 'roar:0')!.gain).toBeCloseTo(loop(running, 'roar:0')!.gain * 0.25, 9);
  });

  it('slows the sound with the simulation', () => {
    expect(soundTargets(frame({ timeScale: 0.4 })).playbackRate).toBe(0.4);
    expect(soundTargets(frame()).playbackRate).toBe(1);
  });
});

// The wipeout spec, Part B: under water, the rider hears the world muffled.
describe('the rider under water', () => {
  it('muffles everything while the rider\'s head is under, wherever the camera is', () => {
    const board = { x: 0, y: 0, z: 0, speed: 1, sideslip: 0 };
    expect(soundTargets(frame({ board, ride: { phase: 'fallen', previousPhase: 'fallen', speed: 1, headUnder: true } })).muffle).toBe(1);
    expect(soundTargets(frame({ board, ride: { phase: 'fallen', previousPhase: 'fallen', speed: 1, headUnder: false } })).muffle).toBe(0);
  });

  it('crashes a bigger lip deeper, a small one as before, and as loud as its energy either way', () => {
    // Two single crashes of equal energy (volume × speed²): a 0.2 m³ lip at 10 m/s, and an 8 m³ one at 1.58 m/s.
    const small = soundTargets(frame(lipHits([{ x: 3, z: -30, volume: 0.2, speed: 10, lip: 0.2 }])));
    const big = soundTargets(frame(lipHits([{ x: 3, z: -30, volume: 8, speed: 10 / Math.sqrt(40), lip: 8 }])));
    const smallShot = small.oneShots.find((shot) => shot.id === 'lipJet' || shot.id === 'lipRoller')!;
    const bigShot = big.oneShots.find((shot) => shot.id === 'lipJet' || shot.id === 'lipRoller')!;
    expect(smallShot.rate).toBe(1);
    expect(bigShot.rate).toBeCloseTo(Math.max(CRASH_RATE_MIN, (CRASH_SIZE_REFERENCE / 8) ** (1 / 3)), 6);
    // The frame carries its lip hits in 32-bit floats.
    expect(bigShot.gain).toBeCloseTo(smallShot.gain, 6);
  });

  it('pitches a crash by its own lip, so small lips landing together sound as before', () => {
    // Four Practice-sized lips (0.3 m³ each) landing in one place within a gather: together 1.2 m³ of water.
    const hits = [0, 1, 2, 3].map((k) => ({ x: 3 + k, z: -30, volume: 0.3, speed: 6, lip: 0.3 }));
    const shot = soundTargets(frame(lipHits(hits))).oneShots.find((one) => one.id === 'lipJet')!;
    expect(shot.rate).toBe(1);
    // A Big swell's Reef lip (6 m³) crashes deeper by its own size.
    const heavy = soundTargets(frame(lipHits([{ x: 3, z: -30, volume: 0.75, speed: 6, lip: 6 }]))).oneShots.find((one) => one.id === 'lipJet')!;
    expect(heavy.rate).toBeCloseTo(Math.cbrt(CRASH_SIZE_REFERENCE / 6), 6);
  });
});

describe('what the world\'s muffle leaves alone', () => {
  it('lets the bubbles, made under water, skip the muffle and muffles every other loop', () => {
    expect(UNMUFFLED_LOOPS).toEqual(['bubbles']);
    const ids = soundTargets(frame()).loops.map((l) => l.id);
    expect(ids).toContain('bubbles');
    for (const id of ['roar', 'distant', 'wind', 'rush', 'rail']) {
      expect(UNMUFFLED_LOOPS).not.toContain(id);
      expect(ids).toContain(id);
    }
  });

  it('gives the pause menu its own share of the muffle, which the bubbles still take', () => {
    const under = { x: 0, y: -1, z: 0, underwater: true };
    const running = soundTargets(frame({ listener: under }));
    expect(running.muffle).toBe(1);
    expect(running.pauseMuffle).toBe(0);
    const paused = soundTargets(frame({ listener: under, paused: true }));
    expect(paused.muffle).toBe(1);
    expect(paused.pauseMuffle).toBeGreaterThan(0.5);
    // Above water the pause menu's share is the whole muffle.
    const pausedDry = soundTargets(frame({ paused: true }));
    expect(pausedDry.pauseMuffle).toBe(pausedDry.muffle);
    expect(soundTargets(frame()).pauseMuffle).toBe(0);
  });
});

describe('oneShotJitter', () => {
  it('changes nothing at the middle of the draw, and spans its range at the ends', () => {
    expect(oneShotJitter('lipJet', 0.5)).toBe(1);
    expect(oneShotJitter('lipJet', 0)).toBeCloseTo(2 ** (-1 / 12), 9);
    expect(oneShotJitter('lipJet', 1)).toBeCloseTo(2 ** (1 / 12), 9);
  });

  it('detunes the lip roller as much as the jet, the paddle by more, and the rest not at all', () => {
    expect(oneShotJitter('lipRoller', 0)).toBeCloseTo(2 ** (-1 / 12), 9);
    expect(oneShotJitter('paddle', 1)).toBeCloseTo(2 ** (1.5 / 12), 9);
    for (const id of ['popUp', 'plunge', 'leashSnap', 'knock', 'duckDive'] as const) {
      expect(ONE_SHOT_JITTER[id]).toBeUndefined();
      expect(oneShotJitter(id, 0)).toBe(1);
    }
  });
});

describe('airCutoff', () => {
  it('is clear up close and falls with distance, but never to nothing', () => {
    expect(airCutoff(0)).toBe(AIR_CLEAR_HZ);
    expect(airCutoff(8)).toBe(AIR_CLEAR_HZ);
    expect(airCutoff(Number.NaN)).toBe(AIR_CLEAR_HZ);
    let previous = AIR_CLEAR_HZ;
    for (const metres of [9, 12, 20, 40, 80, 160, 320, 640, 1280]) {
      const hz = airCutoff(metres);
      expect(hz, `${metres} m`).toBeLessThan(previous);
      expect(hz).toBeGreaterThanOrEqual(AIR_FLOOR_HZ);
      previous = hz;
    }
    expect(airCutoff(1e6)).toBe(AIR_FLOOR_HZ);
  });

  it('falls by about the same factor for each doubling of the distance', () => {
    const ratio = (a: number) => airCutoff(2 * a) / airCutoff(a);
    expect(ratio(60)).toBeCloseTo(2 ** -0.56, 6);
    expect(ratio(120)).toBeCloseTo(2 ** -0.56, 6);
  });
});
