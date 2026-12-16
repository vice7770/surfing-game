import { describe, expect, it } from 'vitest';
import { BALANCE_DELAY, CAPTURE_LOAD, DelayLine, HumanBalance, KNEE_RELEASE_TIME, KNEE_RETURN_TIME, KneeRelease, rotorReach, RIDER_YAW_ARMS_OUT, SWING_INERTIA_ARMS, SWING_INERTIA_SET, riderYawInertia, rotorImpulse, stanceRoom } from './humanBalance';
import { boardDerivatives, humanReferenceGain, humanRollKick, humanRollModes, humanTwistKick, humanTwistModes, humanYawModes, twistRows, type RollParams, type TwistGains, type YawPlant } from './rollModel';

// The new surfer's step 3.2 (`rider: 'new'`; docs/research/new-rider/3.2): the human balance's parts.

describe('stanceRoom (the design\'s table)', () => {
  it('gives each stance its knee travel, hip range and arms', () => {
    expect(stanceRoom(0)).toEqual({ kneeTravel: 0.3, hipRange: 1.2, arms: 1 });
    const crouch = stanceRoom(0.195);
    expect(crouch.kneeTravel).toBeCloseTo(0.15, 9);
    expect(crouch.hipRange).toBeCloseTo(0.8, 9);
    expect(crouch.arms).toBe(1);
    const compress = stanceRoom(0.3);
    expect(compress.kneeTravel).toBeCloseTo(0.05, 9);
    expect(compress.hipRange).toBeCloseTo(0.4, 9);
    expect(compress.arms).toBeCloseTo(0, 9);
    const tuck = stanceRoom(0.45);
    expect(tuck.kneeTravel).toBeCloseTo(0, 9);
    expect(tuck.hipRange).toBeCloseTo(0.3, 9);
  });

  it('leaves less room the lower the stance', () => {
    let last = stanceRoom(0);
    for (let d = 0.05; d <= 0.45 + 1e-9; d += 0.05) {
      const room = stanceRoom(d);
      expect(room.kneeTravel).toBeLessThanOrEqual(last.kneeTravel + 1e-12);
      expect(room.hipRange).toBeLessThanOrEqual(last.hipRange + 1e-12);
      last = room;
    }
  });

  // Step 3.3h, the owner's ruling of 2026-11-16: a deep crouch keeps its arms and hip swing. The hip's range and the
  // arms are read at the riding stance; the knees' travel stays the stance's own, so the switch moves one family.
  it('keeps the riding stance\'s hip range and free arms at every depth with `reach: \'keep\'`, and leaves the knees\' travel alone', () => {
    for (const depth of [0, 0.1, 0.195, 0.25, 0.3, 0.4, 0.45, 0.6]) {
      const own = stanceRoom(depth);
      const kept = stanceRoom(depth, 'keep');
      expect(kept.hipRange, `depth ${depth}`).toBe(1.2);
      expect(kept.arms, `depth ${depth}`).toBe(1);
      expect(kept.kneeTravel, `depth ${depth}`).toBeCloseTo(own.kneeTravel, 12);
    }
    // Off by default and under any other value: the table's own room, unchanged.
    expect(stanceRoom(0.3, undefined)).toEqual(stanceRoom(0.3));
    // And the reach it restores is the ratio step 3.3g measured: Compress's rotor impulse against the tall stance's is
    // √(2 · 6 · τ · 0.4) / √(2 · 10 · τ · 1.2) = 1/√5, so keeping the room is a factor √5 = 2.236 on the credit at the
    // same height and ω — the top of 3.3g's measured 1.4–2.2× span, which also carries the swing already spent.
    const tau = 200;
    const cut = rotorImpulse(SWING_INERTIA_SET, tau, stanceRoom(0.3).hipRange);
    const kept = rotorImpulse(SWING_INERTIA_ARMS, tau, stanceRoom(0.3, 'keep').hipRange);
    expect(kept / cut).toBeCloseTo(Math.sqrt(5), 9);
  });
});

describe('DelayLine', () => {
  it('reads a channel as it was `delay` ago, interpolated, and the first sample before it began', () => {
    const line = new DelayLine(2, 0.2);
    for (let i = 1; i <= 100; i += 1) line.push(i * 0.01, i, -i);
    expect(line.at(1.0 - 0.1, 0)).toBeCloseTo(90, 9);
    expect(line.at(0.955, 1)).toBeCloseTo(-95.5, 9);
    const fresh = new DelayLine(1, 0.2);
    fresh.push(0.01, 7);
    expect(fresh.at(-1, 0)).toBe(7);
  });

  it('keeps no more than the span needs as it runs, growing only if it must', () => {
    const line = new DelayLine(1, 0.1, 4);
    for (let i = 1; i <= 2000; i += 1) line.push(i / 1000, i);
    expect(line.at(2 - 0.1, 0)).toBeCloseTo(1900, 6);
  });
});

describe('HumanBalance', () => {
  it('senses the body\'s bank and its rate, and hands them on BALANCE_DELAY late', () => {
    const balance = new HumanBalance();
    const h = 1 / 960;
    for (let i = 0; i < 960; i += 1) balance.sense(h, 0.5 * i * h);
    expect(balance.bankRate).toBeCloseTo(0.5, 9);
    expect(balance.sensedBank()).toBeCloseTo(0.5 * (1 - BALANCE_DELAY) - 0.5 * h, 6);
    expect(balance.sensedBankRate()).toBeCloseTo(0.5, 9);
  });

  // The balance bar's tick (2026-11-25): `toward` names the edge the margin is nearest to running out at. 'left' is the
  // board's +x rail (`RideInput.steer` +1, docs/research/stability/README.md §3), 'nose' is +z; the smaller of the margin
  // across and along picks the axis. A readout only: the margin itself is unchanged.
  it('names the edge the margin is nearest to: +x is left, -x right, +z the nose, -z the tail', () => {
    const balance = new HumanBalance();
    const up = { x: 0, y: 9.81, z: 0 };
    const at = (x: number, z: number) => balance.capture({ x, y: 0.8, z }, { x: 0, y: 0, z: 0 }, up, 0.13, 0.375, 0.375, 0.2, 0.2);
    expect(at(0.1, 0).toward).toBe('left');
    expect(at(-0.1, 0).toward).toBe('right');
    expect(at(0, 0.3).toward).toBe('nose');
    expect(at(0, -0.3).toward).toBe('tail');
    // Both off: the nearer edge wins (across 0.05/0.33 = 0.15 used, along 0.3/0.575 = 0.52 used: the nose).
    expect(at(0.05, 0.3).toward).toBe('nose');
    // Across on a tie of nothing: centred picks across by the margin's own order.
    expect(at(0.1, 0.1).toward).toBe('left');
    // The margin is what it was.
    expect(at(0.1, 0).margin).toBeCloseTo(1 - 0.1 / 0.33, 9);
  });

  it('reads the capture point against the feet, and a fall only when it is past the room and the weight past the edge', () => {
    const balance = new HumanBalance();
    const up = { x: 0, y: 9.81, z: 0 };
    // Upright and still: in the middle.
    let s = balance.capture({ x: 0, y: 0.8, z: 0 }, { x: 0, y: 0, z: 0 }, up, 0.13, 0.375, 0.375, 0.2, 0.2);
    expect(s.past).toBe(0);
    expect(s.margin).toBeCloseTo(1, 9);
    // Moving toward the toes at 0.5 m/s: ω₀ = √(9.81 / 0.8), so the capture point is 0.143 m out, past the 0.13 m edge.
    s = balance.capture({ x: 0, y: 0.8, z: 0 }, { x: 0.5, y: 0, z: 0 }, up, 0.13, 0.375, 0.375, 0.2, 0.2);
    expect(s.across).toBeCloseTo(0.5 / Math.sqrt(9.81 / 0.8), 6);
    expect(s.past).toBeGreaterThan(0);
    expect(balance.fallen).toBe(false);
    // The weight itself past the edge and the capture point past the room's reach: fallen.
    s = balance.capture({ x: 0.2, y: 0.78, z: 0 }, { x: 1.5, y: 0, z: 0 }, up, 0.13, 0.375, 0.375, 0.2, 0.2);
    expect(s.weightPast).toBe(true);
    expect(balance.fallen).toBe(true);
    expect(s.margin).toBe(0);
  });

  it('reports the lean the turn demands and the lean the body holds, and their difference is the error itself (step 3.3g)', () => {
    const balance = new HumanBalance();
    const DEG = 180 / Math.PI;
    // A felt vertical leaning 20° toward board +x: `height · feltAcross` is then the across offset the body would have
    // to hold for the test to read zero. Nothing here is read by the game; both fields are reports.
    const tilted = { x: 9.81 * Math.sin(20 / DEG), y: 9.81 * Math.cos(20 / DEG), z: 0 };
    const s = balance.capture({ x: 0.05, y: 0.8, z: 0 }, { x: 0, y: 0, z: 0 }, tilted, 0.13, 0.375, 0.375, 0.2, 0.2);
    expect(s.offsetAcross).toBeCloseTo(0.05, 12);
    expect(s.feltAcross).toBeCloseTo(Math.sin(20 / DEG), 9);
    // The identity the whole attribution rests on: px = offset.x − height · nx, exactly.
    expect(s.pointAcross).toBeCloseTo(s.offsetAcross - s.height * s.feltAcross, 12);
    // The demand is over 0.2 m where the body holds 0.05, so the error is past the feet's own 0.13 m.
    expect(s.height * s.feltAcross).toBeGreaterThan(0.2);
    expect(Math.abs(s.pointAcross)).toBeGreaterThan(0.13);
    expect(s.weightPast).toBe(true);
    // Level, the demand is zero and the two reports say the body's own place and nothing else.
    const level = balance.capture({ x: 0.05, y: 0.8, z: 0 }, { x: 0, y: 0, z: 0 }, { x: 0, y: 9.81, z: 0 }, 0.13, 0.375, 0.375, 0.2, 0.2);
    expect(level.feltAcross).toBeCloseTo(0, 12);
    expect(level.pointAcross).toBeCloseTo(level.offsetAcross, 12);
    // And they are held through a light window with the rest of the state (CAPTURE_LOAD), not re-read.
    balance.capture({ x: 0.3, y: 0.8, z: 0 }, { x: 0, y: 0, z: 0 }, { x: 0, y: 0.4, z: 0 }, 0.13, 0.375, 0.375, 0.2, 0.2, CAPTURE_LOAD - 0.01, 0.001);
    expect(balance.frozen).toBe(true);
    expect(balance.state.offsetAcross).toBeCloseTo(0.05, 12);
  });

  it('bounds a rotor by what it can deliver inside a horizon (step 3.2i, not wired)', () => {
    // The hip with the arms out: 1.2 rad of range needs 0.35 s, so a 0.3 s horizon caps it at tau times the horizon.
    expect(rotorReach(10, 200, 1.2, 10)).toBeCloseTo(Math.sqrt(2 * 10 * 200 * 1.2), 9);
    expect(rotorReach(10, 200, 1.2, 0.3)).toBeCloseTo(200 * 0.3, 9);
    // With the arms in (6 kg·m²) the range runs out before a 0.29 s horizon does, so the cap is inert: this is why
    // wiring it changed nothing on the chop (Part 9 §3).
    expect(rotorReach(6, 200, 1.2, 0.29)).toBeCloseTo(Math.sqrt(2 * 6 * 200 * 1.2), 9);
    expect(rotorReach(6, 200, 0, 0.29)).toBe(0);
  });

  it('holds the capture point while the feet are light, and reads it again on the way back into load (step 3.2h)', () => {
    const balance = new HumanBalance();
    const up = { x: 0, y: 9.81, z: 0 };
    // Balanced and loaded: the point is in the middle and nothing is frozen.
    balance.capture({ x: 0, y: 0.8, z: 0 }, { x: 0, y: 0, z: 0 }, up, 0.13, 0.375, 0.375, 0.2, 0.2, 1, 0.001);
    expect(balance.frozen).toBe(false);
    expect(balance.state.past).toBe(0);
    // The board falls away: the felt gravity goes toward zero, ω₀ sits on its floor and a drift alone would put the
    // capture point far past the feet. Under CAPTURE_LOAD the state does not move and no fall is called.
    const light = { x: 0, y: 0.4, z: 0 };
    for (let i = 0; i < 100; i += 1) balance.capture({ x: 0, y: 0.8, z: 0 }, { x: 0.5, y: 0, z: 0 }, light, 0.13, 0.375, 0.375, 0.2, 0.2, CAPTURE_LOAD - 0.01, 0.001);
    expect(balance.frozen).toBe(true);
    expect(balance.state.past).toBe(0);
    expect(balance.state.margin).toBeCloseTo(1, 9);
    expect(balance.fallen).toBe(false);
    expect(balance.lightLongest).toBeCloseTo(0.1, 9);
    // The same reading with the feet loaded is a long way out: it is the condition, not the numbers, that differ.
    const loaded = balance.capture({ x: 0, y: 0.8, z: 0 }, { x: 0.5, y: 0, z: 0 }, light, 0.13, 0.375, 0.375, 0.2, 0.2, CAPTURE_LOAD + 0.01, 0.001);
    expect(balance.frozen).toBe(false);
    expect(loaded.past).toBeGreaterThan(0.3);
    // And a fall already called before the light window stands through it: the freeze never clears one.
    balance.capture({ x: 0.2, y: 0.78, z: 0 }, { x: 1.5, y: 0, z: 0 }, up, 0.13, 0.375, 0.375, 0.2, 0.2, 1, 0.001);
    expect(balance.fallen).toBe(true);
    balance.capture({ x: 0, y: 0.8, z: 0 }, { x: 0, y: 0, z: 0 }, up, 0.13, 0.375, 0.375, 0.2, 0.2, 0, 0.001);
    expect(balance.frozen).toBe(true);
    expect(balance.fallen).toBe(true);
  });

  it('lowers the knees and puts the arms out once the hip nears its range, in proportion, and comes back', () => {
    const balance = new HumanBalance();
    const room = stanceRoom(0);
    for (let i = 0; i < 200; i += 1) balance.strategies(1 / 960, 0.95 * room.hipRange, room);
    expect(balance.kneeCause).toBe('hip');
    expect(balance.knees).toBeGreaterThan(0.5);
    expect(balance.swingInertia).toBeGreaterThan(SWING_INERTIA_SET);
    expect(balance.swingInertia).toBeLessThanOrEqual(SWING_INERTIA_ARMS);
    for (let i = 0; i < 3000; i += 1) balance.strategies(1 / 960, 0, room);
    expect(balance.knees).toBeLessThan(0.1);
    expect(balance.kneeCause).toBe('none');
  });

  /** `?kneeEnd=release`: the substeps of 1/960 s, over a list of how far Compress is held, in which the knees come back quickly; and its whole list. */
  const H = 1 / 960;
  const quick = (list: number[], release = new KneeRelease()): boolean[] => list.map((held) => release.step(H, held) === KNEE_RELEASE_TIME);
  const hold = (value: number, seconds: number): number[] => new Array(Math.round(seconds / H)).fill(value);
  const count = (list: boolean[]): number => list.filter(Boolean).length;

  it('lets the knees go for 0.6 s once Compress is let go, and ends that at once when it is pressed again', () => {
    const still = quick([...hold(1, 0.5), ...hold(0, 1.5)]);
    expect(still.indexOf(true)).toBe(480);
    expect(Math.abs(count(still) - KNEE_RETURN_TIME / H)).toBeLessThanOrEqual(1);
    const again = quick([...hold(1, 0.5), ...hold(0, 0.2), ...hold(1, 0.5), ...hold(0, 1)]);
    expect(count(again.slice(480, 672))).toBe(192);
    expect(count(again.slice(672, 1152))).toBe(0);
    expect(Math.abs(count(again.slice(1152)) - KNEE_RETURN_TIME / H)).toBeLessThanOrEqual(1);
    // Never pressed: never let go.
    expect(count(quick(hold(0, 1)))).toBe(0);
  });

  it('takes a trigger that shakes by 0.05 as held, and one that comes up over five frames as one release', () => {
    expect(count(quick([...hold(1, 0.3), ...hold(1, 2).map((v, n) => v - 0.05 * (1 + Math.sin(n / 7)) / 2), ...hold(0.95, 0.5)]))).toBe(0);
    const up = [...hold(1, 0.3), ...[0.8, 0.6, 0.4, 0.2, 0].flatMap((v) => hold(v, 1 / 60)), ...hold(0, 1.5)];
    const list = quick(up);
    const first = list.indexOf(true);
    expect(first).toBe(288);
    // From its first step on, without a gap, until 0.6 s after its last.
    const last = list.lastIndexOf(true);
    expect(count(list)).toBe(last - first + 1);
    expect(Math.abs(last - (288 + 4 * 16 + KNEE_RETURN_TIME / H))).toBeLessThanOrEqual(1);
  });

  it('brings the knees back four times as fast after a release, and bends them anew at their own pace', () => {
    const room = stanceRoom(0);
    const bent = (): HumanBalance => { const b = new HumanBalance(); for (let i = 0; i < 400; i += 1) b.strategies(H, room.hipRange, room); return b; };
    const [plain, released, anew] = [bent(), bent(), bent()];
    const from = plain.knees;
    for (let i = 0; i < 144; i += 1) { plain.strategies(H, 0, room); released.strategies(H, 0, room, KNEE_RELEASE_TIME); }
    expect(plain.knees / from).toBeCloseTo(Math.exp(-0.15 / KNEE_RETURN_TIME), 9);
    expect(released.knees / from).toBeCloseTo(Math.exp(-1), 9);
    // Asked again while they go back: down at the muscles' lag, whatever the release.
    for (let i = 0; i < 144; i += 1) anew.strategies(H, 0, room, KNEE_RELEASE_TIME);
    const other = bent();
    other.knees = anew.knees;
    for (let i = 0; i < 48; i += 1) {
      anew.strategies(H, room.hipRange, room, KNEE_RELEASE_TIME);
      other.strategies(H, room.hipRange, room);
      expect(anew.knees).toBe(other.knees);
    }
    expect(anew.knees).toBeGreaterThan(released.knees);
  });

  it('gives a rotor\'s angular impulse to its range', () => {
    expect(rotorImpulse(10, 200, 1.2)).toBeCloseTo(Math.sqrt(4800), 9);
    expect(rotorImpulse(10, 200, -1)).toBe(0);
  });
});

describe('the roll model with the human delay (rollModel)', () => {
  const plant: RollParams = { boardInertia: 0.1, hullStiffness: 860, hullDamping: 43, mass: 73, height: 0.79, ankleStiffness: 800, ankleDamping: 80, turnLag: 0.035 };
  const human = { delay: 0.1, motorLag: 0.05, turnGain: 1.3 };

  it('finds the free roll unstable with no balance: the turn\'s pull over-rights the body and the lean weaves', () => {
    expect(humanRollModes(plant, human, { bank: 0, bankRate: 0 })[0].damping).toBeLessThan(0);
  });

  it('damps it with the body\'s own bank rate through the delay, and rings once the angle is fed back too', () => {
    expect(humanRollModes(plant, human, { bank: 0, bankRate: 0.1 })[0].damping).toBeGreaterThan(0.1);
    expect(humanRollModes(plant, human, { bank: 1, bankRate: 0.2 })[0].damping).toBeLessThan(0);
  });

  it('settles a kicked board with the delay exact, and gives the steady rest for a lean asked', () => {
    expect(humanRollKick(plant, human, { bank: 0, bankRate: 0.1 }).peakBank).toBeLessThan(0.01);
    expect(humanReferenceGain(plant, human, { bank: 0, bankRate: 0.1 })).toBeGreaterThan(0);
  });
});

describe('the rider\'s yaw inertia (step 3.2b)', () => {
  it('turns with the stance\'s depth from de Leva\'s segments, and the arms out add to it', () => {
    expect(riderYawInertia(0)).toBeCloseTo(2.81, 2);
    expect(riderYawInertia(0.195)).toBeCloseTo(3.05, 2);
    expect(riderYawInertia(0.3)).toBeCloseTo(3.2, 2);
    expect(riderYawInertia(0.45)).toBeCloseTo(3.2, 2);
    expect(riderYawInertia(0.1)).toBeGreaterThan(2.81);
    expect(riderYawInertia(0.1)).toBeLessThan(3.05);
    expect(riderYawInertia(0, 1) - riderYawInertia(0)).toBeCloseTo(RIDER_YAW_ARMS_OUT, 6);
    expect(riderYawInertia(-0.1, 2)).toBeCloseTo(2.81 + RIDER_YAW_ARMS_OUT, 6);
  });
});

describe('the yaw model (rollModel humanYawLoop, step 3.2b)', () => {
  // The lab's captive derivatives at 7 m/s with the rigid point rider (roll-plant results), [N, Y, K] per roll, slip, yaw rate, roll rate.
  const lab = { roll: [-104.9, -412.5, -285.3], slip: [-296.2, 1398.0, -530.6], yaw: [-13.1, 63.0, -34.5], rate: [2.65, -19.5, -1.5] };
  const plant = (rider: number): YawPlant => ({
    speed: 7, boardRollInertia: 0.1, boardYawInertia: 0.449, riderYawInertia: rider, boardMass: 2.54, mass: 73, height: 0.84,
    ankleStiffness: 800, ankleDamping: 80, ...boardDerivatives(lab, 7, 0.236), feetForward: 150, feetStation: -0.244, deckHeight: 0.031,
  });

  it('moves the derivatives to the board\'s own centre of mass: the heel\'s yaw nearly cancels, the fins\' weathercock and damping grow', () => {
    const d = boardDerivatives(lab, 7, 0.236);
    expect(d.heelSide).toBeCloseTo(412.5, 6);
    expect(d.heelYaw).toBeCloseTo(104.9 - 0.236 * 412.5, 6);
    expect(d.slipSide).toBeCloseTo(-1398, 6);
    expect(d.slipYaw).toBeCloseTo(296.2 + 0.236 * 1398, 6);
    expect(d.yawDamping).toBeLessThan(-40);
    expect(d.heelRoll).toBeCloseTo(-285.3, 6);
  });

  it('grows the free roll near 1.1 Hz with 3.2\'s gains and no rider yaw inertia, and the inertia slows it without damping it', () => {
    const delay = { delay: 0.1, motorLag: 0.05 };
    const gains = { bank: 0, bankRate: 0.1 };
    const without = humanYawModes(plant(0), delay, gains)[0];
    expect(without.damping).toBeLessThan(0);
    expect(without.frequency).toBeGreaterThan(0.9);
    expect(without.frequency).toBeLessThan(1.3);
    const withInertia = humanYawModes(plant(2.81), delay, gains)[0];
    expect(withInertia.frequency).toBeLessThan(without.frequency);
    expect(withInertia.damping).toBeLessThan(0);
  });
});

describe('the twist model (rollModel humanTwistLoop, step 3.2c)', () => {
  const lab = { roll: [-104.9, -412.5, -285.3], slip: [-296.2, 1398.0, -530.6], yaw: [-13.1, 63.0, -34.5], rate: [2.65, -19.5, -1.5] };
  const plant = (rider: number): YawPlant => ({
    speed: 7, boardRollInertia: 0.1, boardYawInertia: 0.449, riderYawInertia: rider, boardMass: 2.54, mass: 73, height: 0.84,
    ankleStiffness: 800, ankleDamping: 80, ...boardDerivatives(lab, 7, 0.236), feetForward: 150, feetStation: -0.244, deckHeight: 0.031,
  });
  const delay = { delay: 0.1, motorLag: 0.05 };
  const gains = { bank: 0, bankRate: 0.1 };
  const none: TwistGains = { bank: 0, bankRate: 0, yawRate: 0, twist: 0, twistRate: 0 };

  it('is 3.2b\'s rigid coupling when the twist is stiff: the board\'s share and the upper body\'s add up', () => {
    const rigid = humanYawModes(plant(2.81), delay, gains)[0];
    const stiff = humanTwistModes(plant(1.37), { inertia: 1.44, stiffness: 1e4, damping: 300 }, delay, gains, none)[0];
    expect(stiff.damping).toBeCloseTo(rigid.damping, 2);
    expect(stiff.frequency).toBeCloseTo(rigid.frequency, 2);
  });

  it('turns the board and the upper body by opposite equal moments: the twist keeps the yaw momentum', () => {
    const rows = twistRows(plant(1.37), { inertia: 1.44, stiffness: 20, damping: 3 }, 1, 11);
    // The twist torque's column (10): the board's yaw (row 4) against the upper body's (row 9).
    expect((0.449 + 1.37) * rows[4][10] + 1.44 * rows[9][10]).toBeCloseTo(0, 9);
    // The twist's own spring and damper likewise (columns 8 and 9).
    expect((0.449 + 1.37) * rows[4][8] + 1.44 * rows[9][8]).toBeCloseTo(0, 9);
  });

  it('agrees in time, with the delay exact, with the modes on the delay\'s Padé', () => {
    const twist = { inertia: 1.44, stiffness: 10.3, damping: 5 };
    const law: TwistGains = { bank: 23.4, bankRate: 7.5, yawRate: -5, twist: 0, twistRate: 6.4 };
    const ankle = { bank: -0.023, bankRate: 0.019, yawRate: -0.016 };
    const m = humanTwistModes(plant(1.37), twist, delay, ankle, law)[0];
    const kick = humanTwistKick(plant(1.37), twist, delay, ankle, law);
    expect(m.damping).toBeGreaterThan(0);
    expect(kick.decay).toBeLessThan(1);
    const passive = humanTwistKick(plant(1.37), twist, delay, gains, none);
    expect(passive.peakBank).toBeGreaterThan(kick.peakBank);
  });
});
