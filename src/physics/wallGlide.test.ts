import '../../scripts/stability-location';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { surfZoneConfigFor } from '../game/PhysicalMode';
import { physicalSettingsFor } from '../game/SurfConditions';
import { BoardBody } from './BoardBody';
import { PRESSURE_COEFFICIENT, STEEP_PLATE, WATER, columnShare, createPatchForce, patchForce, planingScales, savitskyLift, wettedShare, type WorldPatch } from './hullForces';
import { PlaneWater } from './PlaneWater';
import { RideSession, type RideInput, type RideSessionOptions } from './RideSession';
import { createWaterSample } from './SurfWater';

/**
 * **The bottom at a steep angle to the flow** (`?wallGlide=on`; `docs/research/stability/wall-glide/README.md`): the hull law beside towed flat plates, and the switch: a standing surfer's ride changes with it, everybody else's
 * and every ride without it keeps its numbers.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const D = 180 / Math.PI;
const still = () => ({ ...createWaterSample(), surfaceY: 0, stillDepth: 3, waterDepth: 3, wet: true, regime: 'profile' as const });

/** A flat plate towed over still water, its deck dry: lift on the wetted area, where the pushes on the bottom stand (in wetted lengths in front of the tail edge), and drag. */
function towed(trim: number, lambda: number, speed: number, steep: boolean, beam = 0.4, stations = 48, fall = 0.5): { lift: number; at: number; drag: number } {
  const t = trim / D, length = 6 * beam, ds = length / stations, draft = lambda * beam * Math.sin(t), out = createPatchForce(), scales = new Float64Array(stations), ahead = new Float64Array(stations);
  const depths = Array.from({ length: stations }, (_, i) => draft - (length - (i + 0.5) * ds) * Math.sin(t));
  planingScales(depths.map(wettedShare), ds, depths.map(() => beam), Math.cos(t) ** 2, scales, fall, ahead);
  let y = 0, z = 0, push = 0, moment = 0;
  depths.forEach((depth, i) => {
    const s = length - (i + 0.5) * ds, patch: WorldPatch = { position: { x: 0, y: -depth, z: s * Math.cos(t) }, normal: { x: 0, y: -Math.cos(t), z: Math.sin(t) }, area: ds * beam, thickness: 0.05 };
    patchForce(patch, still(), { x: 0, y: 0, z: speed }, lambda * beam, out, scales[i], 0, 0, steep ? 1 : 0, 0, -1, steep ? { cross: true, column: columnShare(lambda * beam, lambda * beam * beam) } : undefined);
    const fy = out.pressure.y + out.buoyancy.y, fz = out.pressure.z + out.buoyancy.z, n = fy * Math.cos(t) - fz * Math.sin(t);
    y += fy; z += fz; push += n; moment += n * s + (steep ? out.rootShare * ahead[i] * (out.pressure.y * Math.cos(t) - out.pressure.z * Math.sin(t)) : 0);
  });
  const q = 0.5 * WATER.density * speed * speed * lambda * beam * beam;
  return { lift: y / q, at: moment / push / (lambda * beam), drag: -z / q };
}

describe('the bottom beside towed flat plates', () => {
  /** Shuford's eq. 23 (NACA TN 3939), lift on the wetted area, `edge` his cross-flow coefficient: 4/3 with sharp edges, 1.15 with the roundest he towed. */
  const shuford = (trim: number, lambda: number, edge: number): number => {
    const t = trim / D;
    return (((Math.PI / 2) * t * Math.cos(t) ** 2) / (1 + lambda) + edge * Math.sin(t) ** 2 * Math.cos(t)) * Math.cos(t);
  };
  // NACA TN 3939, Table I, sharp edges, taken to three beams wet: the lift coefficient on the wetted area at 12, 18, 24 and 30 degrees of trim. A rounded edge lifts less, by his own equation 5 to 9 %.
  it('lifts 5 to 9 % less than the sharp-edged plates of his table at 12 to 30 degrees, where the law of 4 degrees is 28 to 47 % short', () => {
    for (const [trim, measured] of [[12, 0.133], [18, 0.214], [24, 0.303], [30, 0.369]]) {
      const short = 1 - towed(trim, 3, 30, true).lift / measured;
      expect(short, `${trim}`).toBeGreaterThan(0.04);
      expect(short, `${trim}`).toBeLessThan(0.1);
      expect(1 - towed(trim, 3, 30, false).lift / measured, `${trim} before`).toBeGreaterThan(0.28);
    }
  });
  it('lifts what his equation gives a rounded edge, 0.8 to 1.11 of it, from a quarter of a beam wet to five, on the old spread along the length (1/√x)', () => {
    for (const trim of [4, 8, 12, 18, 24, 30]) for (const lambda of [0.25, 0.5, 1, 2, 3, 5]) {
      const share = towed(trim, lambda, 60, true).lift / shuford(trim, lambda, 1.15);
      expect(share, `${trim} ${lambda}`).toBeLessThan(1.12);
      expect(share, `${trim} ${lambda}`).toBeGreaterThan(0.75);
    }
  });
  it('is the law it was at 4 degrees and three beams', () => {
    expect(towed(4, 3, 30, true).lift / towed(4, 3, 30, false).lift).toBeCloseTo(1, 1);
    expect(STEEP_PLATE.linear * Math.cos(4 / D) ** 2 + STEEP_PLATE.cross * Math.sin(4 / D) * Math.cos(4 / D)).toBeCloseTo(PRESSURE_COEFFICIENT, 12);
  });
  // Shuford's eq. 25: the linear part at 7/8 of the wetted length, the cross-flow at its half; TN 4187 measured 0.69 to 0.80. The switch keeps the push where it stood, at 0.6 to 0.67; the bench word `root` puts it at theirs.
  it('stands 0.10 to 0.17 of the wetted length behind theirs, the known gap of the switch', () => {
    for (const [trim, lambda, at] of [[4, 3, 0.8], [8, 3, 0.75], [12, 3, 0.72], [18, 3, 0.68], [12, 2, 0.74]]) { const behind = at - towed(trim, lambda, 30, true).at; expect(behind, `${trim} ${lambda}`).toBeGreaterThan(0.1); expect(behind, `${trim} ${lambda}`).toBeLessThan(0.175); }
  });
  it('stands where theirs stands with `root`, within a twentieth of the wetted length', () => {
    for (const [trim, lambda, at] of [[4, 3, 0.8], [8, 3, 0.75], [12, 3, 0.72], [18, 3, 0.68], [24, 3, 0.65], [12, 2, 0.74], [12, 5, 0.68]]) expect(Math.abs(towed(trim, lambda, 30, true, 0.4, 48, STEEP_PLATE.fall).at - at), `${trim} ${lambda}`).toBeLessThan(0.05);
  });
  it('moves, with `root`, with the water’s edge, not a patch at a time, on patches as long as the board’s (15 cm): 2 cm more of the bottom wet move it less than 3.5 cm (7 without its place inside the patch)', () => {
    const theirs = (trim: number, lambda: number): number => { const t = trim / D, linear = ((Math.PI / 2) * t * Math.cos(t) ** 2) / (1 + lambda), cross = 1.15 * Math.sin(t) ** 2 * Math.cos(t); return (0.875 * linear + 0.5 * cross) / (linear + cross); };
    for (const trim of [4, 6, 8]) for (let lambda = 1.6; lambda <= 3.6; lambda += 0.05) {
      const here = towed(trim, lambda, 30, true, 0.4, 16, STEEP_PLATE.fall).at, next = towed(trim, lambda + 0.05, 30, true, 0.4, 16, STEEP_PLATE.fall).at;
      expect(Math.abs(here - theirs(trim, lambda)), `${trim} ${lambda}`).toBeLessThan(0.06);
      expect(0.4 * Math.abs(next * (lambda + 0.05) - here * lambda), `${trim} ${lambda}`).toBeLessThan(0.035);
    }
  });
  it('carries the standing water’s share of Savitsky’s fit when slow and deep, within a seventh of his lift', () => {
    const beam = 0.4, speed = 6, cv = speed / Math.sqrt(WATER.gravity * beam);
    for (const [trim, lambda] of [[8, 3], [8, 4], [12, 3], [12, 4], [15, 3], [15, 4]]) expect(Math.abs(towed(trim, lambda, speed, true).lift / (savitskyLift(trim, lambda, cv).total / lambda) - 1), `${trim} ${lambda}`).toBeLessThan(0.14);
  });
  it('brings its drag with its lift: load times the tangent of the angle', () => {
    for (const trim of [6, 12, 20, 30]) { const plate = towed(trim, 3, 6, true); expect(Math.abs(plate.drag / plate.lift / Math.tan(trim / D) - 1), `${trim}`).toBeLessThan(0.04); }
  });
  it('adds no standing pressure under a wet deck, nor above the surface, nor on a hull turned over', () => {
    const slant = (y: number, up = false): WorldPatch => ({ position: { x: 0, y, z: 0 }, normal: { x: 0, y: up ? 0.95 : -0.95, z: 0.312 }, area: 0.05, thickness: 0.05 });
    const push = (patch: WorldPatch, deckWet: number, steep?: Any) => { const f = patchForce(patch, still(), { x: 0, y: 0, z: 5 }, 1.2, createPatchForce(), 1, 0, deckWet, 0, 0, -1, steep); return [f.buoyancy.x, f.buoyancy.y, f.buoyancy.z]; };
    const part = { cross: false, column: 0.7 };
    expect(push(slant(-0.4), 1, part)).toEqual(push(slant(-0.4), 1));
    expect(push(slant(0.2), 0, part)).toEqual(push(slant(0.2), 0));
    expect(push(slant(-0.4, true), 0, part)).toEqual(push(slant(-0.4, true), 0));
    expect(push(slant(-0.4), 0, part)[1]).toBeGreaterThan(push(slant(-0.4), 0)[1]);
  });
  it('presses less beside a wall the water falls along, as the slab’s own support does', () => {
    const share = (wall: number): number => {
      const w = wall / D, water = { ...still(), normalY: Math.cos(w), normalZ: -Math.sin(w), slopeZ: Math.tan(w), buoyancyNormal: Math.cos(w) }, patch: WorldPatch = { position: { x: 0, y: -0.3, z: 0 }, normal: { x: 0, y: -Math.cos(w), z: Math.sin(w) }, area: 0.05, thickness: 0.05 };
      const f = patchForce(patch, water as Any, { x: 0, y: 0, z: 5 }, 1.2, createPatchForce(), 1, 0, 0, 0, 0, -1, { cross: false, column: 0.7 });
      return Math.hypot(f.buoyancy.x, f.buoyancy.y, f.buoyancy.z);
    };
    // The slab's own part goes with the cosine and what the column adds to it with its square.
    const slab = WATER.density * WATER.gravity * 0.05 * 0.05, adds = share(0) - slab;
    for (const wall of [30, 45, 60]) expect(share(wall), `${wall}`).toBeCloseTo(slab * Math.cos(wall / D) + adds * Math.cos(wall / D) ** 2, 6);
  });
  it('hands over to the deep plate without a step as the deck floods', () => {
    const push = (share: number, steep?: Any): number => {
      const t = 24 / D, f = patchForce({ position: { x: 0, y: -0.3, z: 0 }, normal: { x: 0, y: -Math.cos(t), z: Math.sin(t) }, area: 0.05, thickness: 0.05 }, still(), { x: 0, y: 0, z: 8 }, 1.2, createPatchForce(), 1, share, 1, 0, 0, -1, steep);
      return Math.hypot(f.pressure.x, f.pressure.y, f.pressure.z);
    };
    const part = { cross: true, column: 0 };
    expect(Math.abs(push(1e-6, part) - push(0, part))).toBeLessThan(0.01);
    expect(push(1, part)).toBeCloseTo(push(1), 9);
  });
});

/** The address the round rides, and the surfer's own switches out of it as the game's config carries them. */
const ADDRESS = readFileSync(new URL('../../docs/research/stability/wet-rail/address.txt', import.meta.url), 'utf8').trim();
const HIS = ['rider', 'feltFrame', 'riderBody', 'stanceReach', 'cueLater', 'plantFloor', 'flows', 'legTwist', 'deckHollow', 'frontPump', 'reverseDip', 'climbUnder', 'fastRail', 'bothHeld', 'waterPicture', 'legPace', 'standRise', 'balanceKnees', 'comeUp', 'leanIn', 'wallGlide'];
function options(extra: string): RideSessionOptions {
  (globalThis as Any).location = { search: ADDRESS + extra };
  try {
    const config = surfZoneConfigFor(physicalSettingsFor('canyon', { swell: 'medium', tide: 'mid', wind: 'calm', time: 'midday' }, { stage: 2, compute: 'cpu' }), 1, true) as Any;
    return Object.fromEntries(HIS.filter((key) => config[key] !== undefined).map((key) => [key, config[key]])) as RideSessionOptions;
  } finally {
    (globalThis as Any).location = { search: '' };
  }
}
/** On flat water: a surfer standing at 8 m/s who holds Low from 0.2 s and the stick from 0.5 s, or one who lies on the board, paddles and steers. */
function ride(extra: string, phase: 'standing' | 'prone', frames: number, input: (n: number) => Partial<RideInput> = () => ({}), at?: (session: RideSession, n: number) => void): number[][] {
  const water = new PlaneWater({ depth: 3 }), session = new RideSession(options(extra));
  session.place({ x: 0, z: 0, heading: 0, speed: phase === 'standing' ? 8 : 1.5, phase }, water);
  return Array.from({ length: frames }, (_, n) => {
    at?.(session, n);
    session.step(1 / 60, water, { paddle: phase === 'prone', popUp: false, steer: n >= 30 ? 0.8 : 0, ...(phase === 'standing' && n >= 12 ? { compress: 1 } : {}), ...input(n) });
    const { board, rider } = session;
    return [rider.attached ? 1 : 0, ...board.position.toArray(), ...board.orientation.toArray(), ...board.velocity.toArray(), ...board.angularVelocity.toArray(), ...rider.position.toArray(), ...rider.velocity.toArray(), rider.bank.angle, rider.bank.rate];
  });
}

describe('the switch `?wallGlide=on`', () => {
  it('changes the ride of a standing surfer, and only with a word it knows', () => {
    const off = ride('', 'standing', 60);
    expect(ride('&wallGlide=on', 'standing', 60).at(-1)).not.toEqual(off.at(-1));
    // `on` is its three parts and nothing else: the bench's words for them give the same ride to the last digit.
    expect(ride('&wallGlide=cross-column-square', 'standing', 180)).toEqual(ride('&wallGlide=on', 'standing', 180));
    for (const value of ['off', 'ON', '1', 'wall']) expect(ride(`&wallGlide=${value}`, 'standing', 60), value).toEqual(off);
  });
  it('keeps every number of a surfer who lies on the board and paddles, and of a board without one', () => {
    expect(ride('&wallGlide=on', 'prone', 180)).toEqual(ride('', 'prone', 180));
    const alone = (wallGlide?: 'on') => {
      const water = new PlaneWater({ depth: 3 }), board = new BoardBody({ payloads: [{ mass: 73, point: { x: 0, y: 0.915, z: -0.3 } }], ...(wallGlide ? { wallGlide } : {}) });
      board.centerOfMass.set(0, water.surfaceAt(0, 0) + 0.8, 0); board.velocity.set(0, 0, 6); (board as Any).syncPosition();
      return Array.from({ length: 30 }, () => { board.step(1 / 60, water); return [...board.position.toArray(), ...board.velocity.toArray(), ...board.angularVelocity.toArray(), ...board.orientation.toArray()]; });
    };
    expect(alone('on')).toEqual(alone());
  });
  it('is over as a surfer falls off: from then on the board goes on as one without the switch', () => {
    const input = (n: number): Partial<RideInput> => ({ steer: n >= 30 ? 1 : 0 }); let fell = -1;
    const slow = (session: RideSession, n: number) => { if (n === 0) session.board.velocity.setLength(2.5); if (fell < 0 && !session.rider.attached) fell = n; };
    const rows = ride('&wallGlide=on', 'standing', 480, input, slow);
    expect(fell).toBeGreaterThan(0);
    expect(fell).toBeLessThan(420);
    expect(ride('&wallGlide=on', 'standing', 480, input, (session, n) => { slow(session, n); if (n === fell) (session.board as Any).steep = undefined; })).toEqual(rows);
  });
  it('holds a slow board flatter: 6 m/s at the start, the second second in Low', () => {
    const trim = (extra: string) => {
      const rows = ride(extra, 'standing', 120, () => ({ steer: 0 }), (session, n) => { if (n === 0) session.board.velocity.setLength(6); }).slice(60);
      return rows.reduce((sum, row) => sum + Math.asin(2 * (row[5] * row[6] - row[7] * row[4])) * D, 0) / rows.length;
    };
    expect(trim('&wallGlide=on')).toBeLessThan(trim('') - 2);
  });

});
