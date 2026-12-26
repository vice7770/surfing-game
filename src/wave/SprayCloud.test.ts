import { describe, expect, it } from 'vitest';
import { BOARD_SPRAY_PER_KG, FOAM_BALL_VOLUME, SPRAY_PER_AIR, SPRAY_STRIDE, SprayCloud, VEIL_CROSS, VEIL_OPTICS, type BoardSpraySheet, TOE_SPRAY, splashLaunch, type LipImpact, type RollerToes, type SprayScene, type StrokeSplash } from './SprayCloud';
import { BAND_LOOK_FIELD, BAND_LOOK_STRIDE } from './SpillingCurl';
import { ROLLER_FIELD, ROLLER_SLOTS, ROLLER_STRIDE } from './SpillingRoller';
import { SPLASH_UP, type TubeEruption, type TubeRoller, type TubeSpit } from './PlungingLip';
import { PARTICLE_BUDGETS } from './particleBudget';
import { createBoardSpraySheet, placeTear } from '../physics/boardSpray';
import { busyWhitewater } from './particleTestSupport';

/** Flat water 2 m deep over 10 m × 40 m (1 m cells), still, with no bores; `crest` raises a steep shoreward-facing step. */
function flatScene(windSpeed = 0, lipImpacts: LipImpact[] = [], crest = false): SprayScene {
  const nx = 10;
  const nz = 40;
  const h = new Float64Array(nx * nz).fill(2);
  if (crest) {
    for (let row = 18; row <= 20; row += 1) for (let column = 0; column < nx; column += 1) h[row * nx + column] = row === 20 ? 2.9 : 2 + 0.9 * (row - 17) / 3;
  }
  const bed = new Float64Array(nx * nz).fill(-2);
  return {
    solver: {
      nx, nz, dx: 1, restLevel: 0,
      xCenters: Array.from({ length: nx }, (_, i) => i + 0.5),
      zCenters: Array.from({ length: nz }, (_, i) => i + 0.5),
      dz: new Float64Array(nz).fill(1),
      h, bed, qx: new Float64Array(nx * nz), qz: new Float64Array(nx * nz),
      cellIndex: (x, z) => Math.min(nz - 1, Math.max(0, Math.floor(z))) * nx + Math.min(nx - 1, Math.max(0, Math.floor(x))),
    },
    foam: { source: new Float64Array(nx * nz) },
    lipImpacts,
    windSpeed,
  };
}

const impact = (volume: number, speed = 5): LipImpact => ({ x: 5, z: 20, volume, vx: 0, vy: -speed, vz: speed });

function meanVelocityZ(cloud: SprayCloud, scene: SprayScene, seconds: number): number {
  const start = new Float64Array(cloud.count);
  for (let k = 0; k < cloud.count; k += 1) start[k] = cloud.particles[k * SPRAY_STRIDE + 2];
  const count = cloud.count;
  cloud.update({ ...scene, lipImpacts: [] }, seconds);
  let drift = 0;
  for (let k = 0; k < Math.min(count, cloud.count); k += 1) drift += cloud.particles[k * SPRAY_STRIDE + 2] - start[k];
  return drift / Math.max(1, Math.min(count, cloud.count)) / seconds;
}

describe('paddle splashes', () => {
  // A hand pulling back beside the rail: the water pushes it forward (+z), so the splash flies back (−z).
  const stroke = (jz: number, speed = 5): StrokeSplash => ({ x: 5, y: 0, z: 20, jx: 0, jy: 0, jz, speed });

  it('throws drops in proportion to the work the stroke does on the water', () => {
    const hard = new SprayCloud(4);
    hard.update({ ...flatScene(), strokes: [stroke(60)] }, 1 / 60);
    // 60 N·s at 5 m/s is 300 J: 15 particles at the lip splash's rate.
    expect(Math.abs(hard.count - 15)).toBeLessThanOrEqual(1);
    const none = new SprayCloud(4);
    none.update({ ...flatScene(), strokes: [stroke(0)] }, 1 / 60);
    expect(none.count).toBe(0);
  });

  it('throws them up and back, away from the push on the hand', () => {
    const cloud = new SprayCloud(5);
    cloud.update({ ...flatScene(), strokes: [stroke(60)] }, 1 / 60);
    const start = Array.from({ length: cloud.count }, (_, k) => [cloud.particles[k * SPRAY_STRIDE + 1], cloud.particles[k * SPRAY_STRIDE + 2]]);
    cloud.update(flatScene(), 0.05);
    let rise = 0;
    let back = 0;
    start.forEach(([y, z], k) => {
      rise += cloud.particles[k * SPRAY_STRIDE + 1] - y;
      back += z - cloud.particles[k * SPRAY_STRIDE + 2];
    });
    expect(rise).toBeGreaterThan(0);
    expect(back).toBeGreaterThan(0);
  });
});

describe('spray and mist', () => {
  it('throws a lip impact’s drops at the splash-up’s speeds (G9), with a fifth either way of variety', () => {
    for (const random of [0, 0.25, 0.5, 0.75, 0.999]) {
      const { up, forward } = splashLaunch(6, random);
      expect(up / (SPLASH_UP.vertical * 6)).toBeGreaterThanOrEqual(0.8 - 1e-12);
      expect(up / (SPLASH_UP.vertical * 6)).toBeLessThanOrEqual(1.2);
      expect(forward / SPLASH_UP.horizontal).toBeGreaterThanOrEqual(0.8 - 1e-12);
      expect(forward / SPLASH_UP.horizontal).toBeLessThanOrEqual(1.2);
    }
  });

  it('keeps Classic’s impact spray as it was before G9: from the jet’s whole water, 30–80 % up and 20–60 % on, none from splash-ups', () => {
    // A jet parcel of 0.3 m³ landed, 0.21 m³ of it staying (its splash-up took the rest), at (0, −4, 6) m/s.
    const jet: LipImpact = { x: 5, z: 20, volume: 0.21, whole: 0.3, kind: 0, vx: 0, vy: -4, vz: 6 };
    const speed = Math.hypot(4, 6);
    const classic = new SprayCloud(22);
    classic.look = 'classic';
    classic.update(flatScene(0, [jet]), 1 / 60);
    // As many drops as the whole parcel's energy gives.
    expect(Math.abs(classic.count - 0.5 * 1025 * 0.3 * speed * speed * 0.05)).toBeLessThanOrEqual(1);
    const start = Array.from(classic.particles.subarray(0, classic.count * SPRAY_STRIDE));
    const count = classic.count;
    const dt = 1e-4;
    classic.update(flatScene(), dt);
    for (let k = 0; k < count; k += 1) {
      const up = (classic.particles[k * SPRAY_STRIDE + 1] - start[k * SPRAY_STRIDE + 1]) / dt;
      // Up at 30–80 % of the impact speed (drag and gravity take a little over the step).
      expect(up / speed).toBeGreaterThan(0.25);
      expect(up / speed).toBeLessThan(0.81);
    }
    // A splash-up's landing throws no Classic spray.
    const splashUp = new SprayCloud(23);
    splashUp.look = 'classic';
    splashUp.update(flatScene(0, [{ x: 5, z: 20, volume: 0.09, whole: 0.09, kind: 1, vx: 0, vy: -3, vz: 4 }]), 1 / 60);
    expect(splashUp.count).toBe(0);
  });

  it('throws a lip impact’s drops up as fast as its splash-up sheet goes, from the downward impact speed (G9)', () => {
    // Coming down at 4 m/s while moving on at 6: the sheet leaves up at ζ_v × 4, and so do its drops.
    const cloud = new SprayCloud(21);
    cloud.update(flatScene(0, [{ x: 5, z: 20, volume: 0.3, vx: 0, vy: -4, vz: 6 }]), 1 / 60);
    const start = Array.from(cloud.particles.subarray(0, cloud.count * SPRAY_STRIDE));
    const count = cloud.count;
    expect(count).toBeGreaterThan(50);
    const dt = 1e-4;
    cloud.update(flatScene(), dt);
    let up = 0;
    for (let k = 0; k < count; k += 1) up += (cloud.particles[k * SPRAY_STRIDE + 1] - start[k * SPRAY_STRIDE + 1]) / dt / count;
    expect(up / (SPLASH_UP.vertical * 4)).toBeGreaterThan(0.85);
    expect(up / (SPLASH_UP.vertical * 4)).toBeLessThan(1.15);
  });

  it('throws the drawn splashes (the Canyon spilling lip) as lip impacts in the look\'s way, apart from the impacts', () => {
    const splash: LipImpact = { ...impact(0.1), whole: 0.1, kind: 1 };
    const rich = new SprayCloud(3);
    rich.update({ ...flatScene(), drawnImpacts: [splash] }, 1 / 60);
    const asImpact = new SprayCloud(3);
    asImpact.update(flatScene(0, [splash]), 1 / 60);
    expect(rich.count).toBeGreaterThan(5);
    expect(Array.from(rich.particles.subarray(0, rich.count * SPRAY_STRIDE))).toEqual(Array.from(asImpact.particles.subarray(0, asImpact.count * SPRAY_STRIDE)));
    // Classic throws none from a splash-up, drawn or not.
    const classic = new SprayCloud(3);
    classic.look = 'classic';
    classic.update({ ...flatScene(), drawnImpacts: [splash] }, 1 / 60);
    expect(classic.count).toBe(0);
  });

  it('splashes drops up from a lip impact in proportion to its energy, which fall back into the water', () => {
    const small = new SprayCloud(3);
    small.update(flatScene(0, [impact(0.05)]), 1 / 60);
    const large = new SprayCloud(3);
    large.update(flatScene(0, [impact(0.2)]), 1 / 60);
    expect(small.count).toBeGreaterThan(5);
    expect(large.count).toBeGreaterThan(3 * small.count);
    let highest = 0;
    for (let frame = 0; frame < 300 && large.count > 0; frame += 1) {
      large.update(flatScene(), 1 / 60);
      for (let k = 0; k < large.count; k += 1) highest = Math.max(highest, large.particles[k * SPRAY_STRIDE + 1]);
    }
    expect(highest).toBeGreaterThan(0.3);
    expect(large.count).toBe(0);
  });

  it('carries drops downwind', () => {
    const calm = new SprayCloud(9);
    calm.update(flatScene(0, [impact(0.2)]), 1 / 60);
    const blown = new SprayCloud(9);
    blown.update(flatScene(8, [impact(0.2)]), 1 / 60);
    expect(meanVelocityZ(blown, flatScene(8), 0.2)).toBeGreaterThan(meanVelocityZ(calm, flatScene(0), 0.2) + 0.5);
  });

  it('feathers mist seaward off a steep crest in offshore wind, and not in calm air', () => {
    const offshore = new SprayCloud(5);
    const calm = new SprayCloud(5);
    for (let frame = 0; frame < 120; frame += 1) {
      offshore.update(flatScene(-9, [], true), 1 / 60);
      calm.update(flatScene(0, [], true), 1 / 60);
    }
    expect(calm.count).toBe(0);
    expect(offshore.count).toBeGreaterThan(10);
    expect(meanVelocityZ(offshore, flatScene(-9, [], true), 0.1)).toBeLessThan(-1);
  });

  it('stays within its pool and replays a seed exactly', () => {
    const a = new SprayCloud(11, 64);
    const b = new SprayCloud(11, 64);
    for (let frame = 0; frame < 30; frame += 1) {
      a.update(flatScene(3, [impact(0.4)]), 1 / 60);
      b.update(flatScene(3, [impact(0.4)]), 1 / 60);
    }
    expect(a.count).toBeLessThanOrEqual(64);
    expect(Array.from(a.particles.subarray(0, a.count * SPRAY_STRIDE))).toEqual(Array.from(b.particles.subarray(0, b.count * SPRAY_STRIDE)));
  });
});

describe('the foam ball (G9)', () => {
  const roller = (z = 20): TubeRoller => ({ id: 1, x: 5, y: 0.5, z, dirX: 0, dirZ: 1, speed: 4, area: 1.5, width: 1 });
  const foamBalls = (cloud: SprayCloud) => Array.from({ length: cloud.count }, (_, k) => k).filter((k) => cloud.particles[k * SPRAY_STRIDE + 5] === 2);

  it('keeps about A·w / v_s foam-ball sprites alive in a roller, each half a metre to 0.8 m across', () => {
    const cloud = new SprayCloud(8);
    for (let frame = 0; frame < 30; frame += 1) cloud.update({ ...flatScene(), rollers: [roller()] }, 1 / 60);
    const balls = foamBalls(cloud);
    expect(Math.abs(balls.length - 1.5 / FOAM_BALL_VOLUME)).toBeLessThanOrEqual(1);
    for (const k of balls) {
      expect(cloud.particles[k * SPRAY_STRIDE + 3]).toBeGreaterThanOrEqual(0.5);
      expect(cloud.particles[k * SPRAY_STRIDE + 3]).toBeLessThanOrEqual(0.8);
    }
  });

  it('holds them in its cross-section, riding with the crest and tumbling at its speed over its radius', () => {
    const cloud = new SprayCloud(9);
    const first = roller();
    cloud.update({ ...flatScene(), rollers: [first] }, 1 / 60);
    const radius = Math.sqrt(first.area / Math.PI);
    const angle = (k: number, at: TubeRoller) => Math.atan2(cloud.particles[k * SPRAY_STRIDE + 1] - at.y, cloud.particles[k * SPRAY_STRIDE + 2] - at.z);
    const balls = foamBalls(cloud);
    expect(balls.length).toBeGreaterThan(5);
    const before = balls.map((k) => angle(k, first));
    const next = roller(first.z + first.speed / 60);
    cloud.update({ ...flatScene(), rollers: [next] }, 1 / 60);
    expect(foamBalls(cloud)).toEqual(balls);
    balls.forEach((k, n) => {
      const along = cloud.particles[k * SPRAY_STRIDE + 2] - next.z;
      const up = cloud.particles[k * SPRAY_STRIDE + 1] - next.y;
      expect(Math.hypot(along, up)).toBeLessThanOrEqual(radius + 1e-5);
      expect(Math.abs(cloud.particles[k * SPRAY_STRIDE] - next.x)).toBeLessThanOrEqual(next.width / 2 + 1e-5);
      if (Math.hypot(along, up) < 0.2) return;
      // Its top rolls forward, the way the crest goes.
      const turn = Math.atan2(Math.sin(angle(k, next) - before[n]), Math.cos(angle(k, next) - before[n]));
      expect(turn).toBeCloseTo(-(next.speed / radius) / 60, 4);
    });
  });

  it('lets them drift on for a second once the roller is gone', () => {
    const cloud = new SprayCloud(10);
    for (let frame = 0; frame < 10; frame += 1) cloud.update({ ...flatScene(), rollers: [roller()] }, 1 / 60);
    const balls = foamBalls(cloud).length;
    expect(balls).toBeGreaterThan(0);
    for (let frame = 0; frame < 54; frame += 1) cloud.update(flatScene(), 1 / 60);
    expect(foamBalls(cloud).length).toBe(balls);
    for (let frame = 0; frame < 12; frame += 1) cloud.update(flatScene(), 1 / 60);
    expect(foamBalls(cloud).length).toBe(0);
  });

  it('gives a closing tube’s whitewater its own room, so the spray keeps its whole pool and the foam ball its own', () => {
    // 40 places for spray and mist, 30 for the tube's whitewater (drawn in Rich only).
    const cloud = new SprayCloud(12, 40, 30);
    const spit: TubeSpit = { x: 5, y: 1, z: 20, dirX: 1, dirZ: 0, speed: 6, airRate: 12 };
    cloud.update({ ...flatScene(0, [impact(0.4)]), spits: [spit], rollers: [roller()] }, 1 / 60);
    const kinds = Array.from({ length: cloud.count }, (_, k) => cloud.particles[k * SPRAY_STRIDE + 5]);
    expect(kinds.filter((kind) => kind < 2).length).toBe(40);
    expect(foamBalls(cloud).length).toBe(Math.round(1.5 / FOAM_BALL_VOLUME));
    expect(kinds.filter((kind) => kind >= 2).length).toBeLessThanOrEqual(30);
    expect(cloud.whitewaterCount).toBe(kinds.filter((kind) => kind >= 2).length);
  });

  it('marks a spit’s and an eruption’s drops as the tube’s own: spray 3, mist 4', () => {
    const cloud = new SprayCloud(13);
    const spit: TubeSpit = { x: 5, y: 1, z: 20, dirX: 1, dirZ: 0, speed: 6, airRate: 3 };
    cloud.update({ ...flatScene(), spits: [spit], eruptions: [{ x: 5, y: 1, z: 20, airRate: 2, speed: 3 }] }, 0.5);
    const kinds = new Set(Array.from({ length: cloud.count }, (_, k) => cloud.particles[k * SPRAY_STRIDE + 5]));
    expect([...kinds].sort()).toEqual([3, 4]);
  });

  it('packs each particle’s kind after its opacity: spray 0, mist 1, foam ball 2', () => {
    expect(SPRAY_STRIDE).toBe(6);
    const cloud = new SprayCloud(3);
    cloud.update({ ...flatScene(0, [impact(0.2)]), rollers: [roller()] }, 1 / 60);
    const kinds = new Set(Array.from({ length: cloud.count }, (_, k) => cloud.particles[k * SPRAY_STRIDE + 5]));
    expect([...kinds].sort()).toEqual([0, 1, 2]);
  });
});

describe('the spit and the eruption (G9)', () => {
  /** The particles' mean velocity over a step so short the drag has barely acted. */
  function launchVelocity(cloud: SprayCloud): { x: number; y: number; z: number } {
    const start = Array.from(cloud.particles.subarray(0, cloud.count * SPRAY_STRIDE));
    const count = cloud.count;
    const dt = 1e-4;
    cloud.update(flatScene(), dt);
    const mean = { x: 0, y: 0, z: 0 };
    for (let k = 0; k < count; k += 1) {
      mean.x += (cloud.particles[k * SPRAY_STRIDE] - start[k * SPRAY_STRIDE]) / dt / count;
      mean.y += (cloud.particles[k * SPRAY_STRIDE + 1] - start[k * SPRAY_STRIDE + 1]) / dt / count;
      mean.z += (cloud.particles[k * SPRAY_STRIDE + 2] - start[k * SPRAY_STRIDE + 2]) / dt / count;
    }
    return mean;
  }

  it('blows a spit’s spray and mist out of the mouth at its speed, s_a particles per m³ of air', () => {
    const spit: TubeSpit = { x: 5, y: 1, z: 20, dirX: 1, dirZ: 0, speed: 6, airRate: 3 };
    const cloud = new SprayCloud(6);
    cloud.update({ ...flatScene(), spits: [spit] }, 0.5);
    // 3 m³/s for half a second is 1.5 m³ of air.
    expect(cloud.count).toBe(1.5 * SPRAY_PER_AIR);
    const velocity = launchVelocity(cloud);
    expect(velocity.x / spit.speed).toBeGreaterThan(0.85);
    expect(velocity.x / spit.speed).toBeLessThan(1.15);
    expect(Math.abs(velocity.z)).toBeLessThan(0.1 * spit.speed);
  });

  it('bursts an eruption’s spray and mist straight up', () => {
    const eruption: TubeEruption = { x: 5, y: 1, z: 20, airRate: 2, speed: 3 };
    const cloud = new SprayCloud(7);
    cloud.update({ ...flatScene(), eruptions: [eruption] }, 0.5);
    expect(cloud.count).toBe(SPRAY_PER_AIR);
    const velocity = launchVelocity(cloud);
    expect(velocity.y / eruption.speed).toBeGreaterThan(0.85);
    expect(velocity.y / eruption.speed).toBeLessThan(1.15);
    expect(Math.hypot(velocity.x, velocity.z)).toBeLessThan(0.1 * eruption.speed);
  });
});

describe('the Particles setting', () => {
  const run = (cloud: SprayCloud, frames = 240) => {
    for (let frame = 0; frame < frames; frame += 1) cloud.update(busyWhitewater(frame), 1 / 60);
    return cloud;
  };
  const kinds = (cloud: SprayCloud) => {
    const counts = [0, 0, 0, 0, 0];
    for (let k = 0; k < cloud.count; k += 1) counts[cloud.particles[k * SPRAY_STRIDE + 5]] += 1;
    return counts;
  };
  const checksum = (cloud: SprayCloud) => {
    let sum = 0;
    for (let i = 0; i < cloud.count * SPRAY_STRIDE; i += 1) sum += cloud.particles[i] * ((i % 7) + 1);
    return sum;
  };
  const drawn = (cloud: SprayCloud) => Array.from(cloud.particles.subarray(0, cloud.count * SPRAY_STRIDE));

  it('keeps the spray exactly as it was at High, the default, in both looks', () => {
    // Pinned from the code before the Particles setting: the same scene, seed and pools, 240 frames.
    const rich = run(new SprayCloud(3));
    expect(rich.count).toBe(4041);
    expect(rich.whitewaterCount).toBe(101);
    expect(kinds(rich)).toEqual([2355, 1585, 66, 9, 26]);
    expect(checksum(rich)).toBeCloseTo(396223.58700532693, 6);
    const classic = new SprayCloud(3);
    classic.look = 'classic';
    run(classic);
    expect(classic.count).toBe(4087);
    expect(kinds(classic)).toEqual([2545, 1440, 66, 13, 23]);
    expect(checksum(classic)).toBeCloseTo(403684.03047078295, 6);
    // Chosen, High is the default, particle for particle.
    const high = new SprayCloud(3);
    high.setLevel('high');
    expect(drawn(run(high))).toEqual(drawn(rich));
  });

  it('spawns a share of each source’s particles at Medium and Low', () => {
    const spit: TubeSpit = { x: 5, y: 1, z: 20, dirX: 1, dirZ: 0, speed: 6, airRate: 3 };
    const roller: TubeRoller = { id: 1, x: 5, y: 0.5, z: 20, dirX: 0, dirZ: 1, speed: 4, area: 1.5, width: 1 };
    const jet = impact(0.4);
    const energy = 0.5 * 1025 * 0.4 * Math.hypot(jet.vx, jet.vy, jet.vz) ** 2;
    for (const level of ['high', 'medium', 'low'] as const) {
      const { spawn, foamBall } = PARTICLE_BUDGETS[level];
      const splash = new SprayCloud(4);
      splash.setLevel(level);
      splash.update(flatScene(0, [jet]), 1 / 60);
      // 0.05 drawn particles per joule of the impact, a share of them.
      expect(Math.abs(splash.count - energy * 0.05 * spawn)).toBeLessThanOrEqual(1);
      const tube = new SprayCloud(6);
      tube.setLevel(level);
      tube.update({ ...flatScene(), spits: [spit] }, 0.5);
      expect(tube.count).toBe(1.5 * SPRAY_PER_AIR * spawn);
      const ball = new SprayCloud(8);
      ball.setLevel(level);
      ball.update({ ...flatScene(), rollers: [roller] }, 1 / 60);
      expect(ball.count).toBe(Math.round((1.5 / FOAM_BALL_VOLUME) * foamBall));
    }
  });

  it('fills a share of each pool at Medium and Low', () => {
    const spit: TubeSpit = { x: 5, y: 1, z: 20, dirX: 1, dirZ: 0, speed: 6, airRate: 40 };
    for (const level of ['high', 'medium', 'low'] as const) {
      // 64 places for spray and mist, 16 for a tube's whitewater, filled to the brim.
      const cloud = new SprayCloud(12, 64, 16);
      cloud.setLevel(level);
      cloud.update({ ...flatScene(0, [impact(2)]), spits: [spit] }, 1 / 60);
      expect(cloud.count - cloud.whitewaterCount).toBe(64 * PARTICLE_BUDGETS[level].pool);
      expect(cloud.whitewaterCount).toBe(16 * PARTICLE_BUDGETS[level].pool);
    }
  });

  it('draws the mist narrower at Medium and Low, the drops and foam balls as wide as ever', () => {
    const widths = (level: 'high' | 'medium' | 'low') => {
      const cloud = new SprayCloud(14);
      cloud.setLevel(level);
      // Freshly thrown, so no mist has grown with age yet.
      cloud.update({ ...flatScene(0, [impact(0.4)]), rollers: [{ id: 1, x: 5, y: 0.5, z: 20, dirX: 0, dirZ: 1, speed: 4, area: 1.5, width: 1 }] }, 1e-4);
      const byKind: number[][] = [[], [], []];
      for (let k = 0; k < cloud.count; k += 1) byKind[cloud.particles[k * SPRAY_STRIDE + 5]].push(cloud.particles[k * SPRAY_STRIDE + 3]);
      return byKind;
    };
    for (const level of ['high', 'medium', 'low'] as const) {
      const [drops, mist, balls] = widths(level);
      const { mistSize } = PARTICLE_BUDGETS[level];
      expect(mist.length).toBeGreaterThan(0);
      expect(Math.min(...mist)).toBeGreaterThanOrEqual(0.35 * mistSize - 1e-3);
      expect(Math.max(...mist)).toBeLessThanOrEqual(0.8 * mistSize + 1e-3);
      expect(Math.min(...drops)).toBeGreaterThanOrEqual(0.06 - 1e-6);
      expect(Math.max(...drops)).toBeLessThanOrEqual(0.14 + 1e-6);
      expect(balls.length).toBeGreaterThan(0);
      expect(Math.min(...balls)).toBeGreaterThanOrEqual(0.5 - 1e-6);
      expect(Math.max(...balls)).toBeLessThanOrEqual(0.8 + 1e-6);
    }
  });

  it('takes a new level at once: particles in the air live out their time, new ones follow the budget', () => {
    const cloud = new SprayCloud(15, 400);
    run(cloud, 30);
    expect(cloud.count - cloud.whitewaterCount).toBe(400);
    cloud.setLevel('low');
    cloud.update(busyWhitewater(30), 1 / 60);
    // Nothing is taken out of the air; nothing new is thrown while the pool is over its Low share.
    expect(cloud.count - cloud.whitewaterCount).toBeGreaterThan(100);
    for (let frame = 31; frame < 330; frame += 1) cloud.update(busyWhitewater(frame), 1 / 60);
    expect(cloud.count - cloud.whitewaterCount).toBeLessThanOrEqual(100);
    cloud.setLevel('high');
    for (let frame = 330; frame < 360; frame += 1) cloud.update(busyWhitewater(frame), 1 / 60);
    expect(cloud.count - cloud.whitewaterCount).toBe(400);
  });
});

describe('a swept barrel’s landing spray (Padang Padang, Part B, PR 5)', () => {
  it('rises from the landing’s own height in both looks, not from the water under the drawn curl; every other landing as before', () => {
    for (const look of ['rich', 'classic'] as const) {
      // The landing lies half a metre under the solver's surface there (the hump under the drawn tube).
      const swept = new SprayCloud(3);
      swept.look = look;
      swept.update(flatScene(0, [{ ...impact(0.05), y: -0.5 }]), 1 / 60);
      expect(swept.count).toBeGreaterThan(0);
      for (let k = 0; k < swept.count; k += 1) expect(swept.particles[k * SPRAY_STRIDE + 1]).toBeCloseTo(-0.45, 6);
      const plain = new SprayCloud(3);
      plain.look = look;
      plain.update(flatScene(0, [impact(0.05)]), 1 / 60);
      for (let k = 0; k < plain.count; k += 1) expect(plain.particles[k * SPRAY_STRIDE + 1]).toBeCloseTo(0.05, 6);
    }
  });
});

describe('mist in the air (`?sprayMist=thin`)', () => {
  /** One lip landing on a crest with no wind, `seconds` later, the crest gone on and the water 1.5 m lower: the cloud, as today or thin. */
  const landed = (thin: boolean, seconds: number, seed = 21) => {
    const cloud = new SprayCloud(seed);
    cloud.thinMist = thin;
    cloud.update(flatScene(0, [impact(0.17)]), 1 / 60);
    const gone = flatScene();
    (gone.solver.h as Float64Array).fill(0.5);
    for (let step = 1; step < Math.round(seconds * 60); step += 1) cloud.update(gone, 1 / 60);
    return cloud;
  };
  const each = (cloud: SprayCloud, kind: number) => Array.from({ length: cloud.count }, (_, k) => Array.from(cloud.particles.subarray(k * SPRAY_STRIDE, (k + 1) * SPRAY_STRIDE))).filter((p) => p[5] === kind);
  /** How much of what lies behind the mist hides at the worst point, looked at along the shore: every patch a soft disc, 1.6 times as wide as packed. */
  const hides = (cloud: SprayCloud) => {
    const mist = each(cloud, 1);
    let most = 0;
    for (let y = -0.5; y < 3; y += 0.1) for (let z = 16; z < 25; z += 0.1) {
      let through = 1;
      for (const [, py, pz, width, opacity] of mist) through *= 1 - opacity * Math.max(0, 1 - Math.hypot(y - py, z - pz) / (0.8 * width)) ** 2;
      most = Math.max(most, 1 - through);
    }
    return most;
  };

  it('is off until it is asked for', () => {
    expect(new SprayCloud(1).thinMist).toBe(false);
  });

  it('leaves the drops, the births and the time in the air as they are, and every patch as wide', () => {
    for (const seconds of [1 / 60, 0.5, 2]) {
      const today = landed(false, seconds);
      const thin = landed(true, seconds);
      expect(thin.count).toBe(today.count);
      expect(each(thin, 0)).toEqual(each(today, 0));
      expect(each(thin, 1).map((p) => p[3])).toEqual(each(today, 1).map((p) => p[3]));
    }
  });

  it('begins as today and never hides more', () => {
    const today = each(landed(false, 1 / 60), 1);
    expect(today.length).toBeGreaterThan(10);
    each(landed(true, 1 / 60), 1).forEach((p, k) => expect(p[4]).toBeCloseTo(today[k][4], 2));
    const later = each(landed(false, 1.5), 1);
    expect(later.length).toBeGreaterThan(10);
    each(landed(true, 1.5), 1).forEach((p, k) => expect(p[4]).toBeLessThan(later[k][4]));
  });

  it('leaves no white ball standing where a lip landed two seconds ago', () => {
    for (const seed of [21, 22, 23]) {
      const today = hides(landed(false, 2.1, seed));
      const thin = hides(landed(true, 2.1, seed));
      expect(today).toBeGreaterThan(0.4);
      expect(thin).toBeLessThan(0.7 * today);
    }
  });

  it('keeps a crest that smokes in the wind', () => {
    const smoke = (thin: boolean) => {
      const cloud = new SprayCloud(8);
      cloud.thinMist = thin;
      const scene = flatScene(-12, [], true);
      for (let step = 0; step < 90; step += 1) cloud.update(scene, 1 / 60);
      return each(cloud, 1);
    };
    const water = (mist: number[][]) => mist.reduce((sum, [, , , width, opacity]) => sum + opacity * width * width, 0);
    const today = smoke(false);
    const thin = smoke(true);
    expect(today.length).toBeGreaterThan(50);
    expect(thin.length).toBe(today.length);
    expect(water(thin) / water(today)).toBeGreaterThan(0.6);
  });
});

describe('a plunging lip’s veil (C2 step 5g, `?lipVeil=on`)', () => {
  /** A jet landing from a 2 m wave: 6.3 m/s down and 4 m/s on, as a 2 m lip's parcel lands. */
  const jet = (): LipImpact => ({ x: 5, z: 14, volume: 0.4, vx: 0, vy: -6.3, vz: 4, kind: 0, height: 2 });
  /** The drops' launch directions, read as the step they take over a tiny dt after they are spawned. */
  function launches(cloud: SprayCloud, scene: SprayScene): { elevation: number }[] {
    const before: number[] = [];
    for (let k = 0; k < cloud.count; k += 1) before.push(cloud.particles[k * SPRAY_STRIDE], cloud.particles[k * SPRAY_STRIDE + 1], cloud.particles[k * SPRAY_STRIDE + 2]);
    const count = cloud.count;
    const dt = 1 / 2000;
    cloud.update({ ...scene, lipImpacts: [] }, dt);
    const out: { elevation: number }[] = [];
    for (let k = 0; k < Math.min(count, cloud.count); k += 1) {
      const dx = cloud.particles[k * SPRAY_STRIDE] - before[k * 3];
      const dy = cloud.particles[k * SPRAY_STRIDE + 1] - before[k * 3 + 1];
      const dz = cloud.particles[k * SPRAY_STRIDE + 2] - before[k * 3 + 2];
      out.push({ elevation: Math.atan2(dy, Math.hypot(dx, dz)) });
    }
    return out;
  }

  it('is off until it is asked for, and leaves every landing as it was', () => {
    expect(new SprayCloud(1).veil).toBe(false);
    const plain = new SprayCloud(9);
    plain.update(flatScene(0, [jet()]), 1 / 60);
    const same = new SprayCloud(9);
    same.update(flatScene(0, [{ ...jet(), height: undefined }]), 1 / 60);
    // The wave height a landing now carries is read by nothing but the veil.
    expect(same.count).toBe(plain.count);
    for (let k = 0; k < plain.count * SPRAY_STRIDE; k += 1) expect(same.particles[k]).toBe(plain.particles[k]);
  });

  it('throws Erinin’s two regions, at the curl near 81° and over the turbulent zone near 56°', () => {
    const cloud = new SprayCloud(11);
    cloud.veil = true;
    const scene = flatScene(0, [jet()]);
    cloud.update(scene, 1 / 60);
    expect(cloud.count).toBeGreaterThan(100);
    const elevations = launches(cloud, scene).map((l) => (l.elevation * 180) / Math.PI);
    const mean = elevations.reduce((a, b) => a + b, 0) / elevations.length;
    // Between the two means, and both regions represented (the spread is ±15° about each).
    expect(mean).toBeGreaterThan(56);
    expect(mean).toBeLessThan(81);
    expect(elevations.filter((e) => e > 73).length / elevations.length).toBeGreaterThan(0.2);
    expect(elevations.filter((e) => e < 64).length / elevations.length).toBeGreaterThan(0.2);
  });

  it('throws them at the measured mean of the impact speed, with a tail past twice it', () => {
    // Sixty landings on their own seeds, so the exponential's tail has a population to show itself in.
    const scene = flatScene(0, []);
    const speeds: number[] = [];
    for (let n = 0; n < 60; n += 1) {
      const one = new SprayCloud(100 + n);
      one.veil = true;
      const impacts = [jet()];
      one.update({ ...scene, lipImpacts: impacts }, 1 / 60);
      const dt = 1 / 2000;
      const before: number[] = [];
      for (let k = 0; k < one.count; k += 1) before.push(one.particles[k * SPRAY_STRIDE], one.particles[k * SPRAY_STRIDE + 1], one.particles[k * SPRAY_STRIDE + 2]);
      const count = one.count;
      one.update({ ...scene, lipImpacts: [] }, dt);
      for (let k = 0; k < Math.min(count, one.count); k += 1) {
        const dx = one.particles[k * SPRAY_STRIDE] - before[k * 3];
        const dy = one.particles[k * SPRAY_STRIDE + 1] - before[k * 3 + 1];
        const dz = one.particles[k * SPRAY_STRIDE + 2] - before[k * 3 + 2];
        speeds.push(Math.hypot(dx, dy, dz) / dt);
      }
    }
    const impactSpeed = Math.hypot(6.3, 4);
    const ratios = speeds.map((v) => v / impactSpeed);
    const mean = ratios.reduce((a, b) => a + b, 0) / ratios.length;
    // The exponential's own mean is 0.38; gravity over the step and the floor move it a little.
    expect(mean).toBeGreaterThan(0.3);
    expect(mean).toBeLessThan(0.46);
    expect(Math.max(...ratios)).toBeGreaterThan(2);
    expect(Math.max(...ratios)).toBeLessThanOrEqual(2.2);
  });

  it('throws nothing over water the lip has not hit: every drop leaves at or behind the landing', () => {
    const cloud = new SprayCloud(13);
    cloud.veil = true;
    const landing = jet();
    cloud.update(flatScene(0, [landing]), 1 / 60);
    const run = Math.hypot(landing.vx, landing.vz);
    for (let k = 0; k < cloud.count; k += 1) {
      const along = ((cloud.particles[k * SPRAY_STRIDE] - landing.x) * landing.vx + (cloud.particles[k * SPRAY_STRIDE + 2] - landing.z) * landing.vz) / run;
      expect(along).toBeLessThanOrEqual(1e-9);
    }
  });

  it('lets the breaker’s air carry the light drops over the lip, where thrown drops cannot reach', () => {
    const highest = (veil: boolean) => {
      const cloud = new SprayCloud(14);
      cloud.veil = veil;
      const scene = flatScene(0, [jet()]);
      cloud.update(scene, 1 / 60);
      let top = -Infinity;
      for (let step = 0; step < 150; step += 1) {
        cloud.update({ ...scene, lipImpacts: [] }, 1 / 60);
        for (let k = 0; k < cloud.count; k += 1) top = Math.max(top, cloud.particles[k * SPRAY_STRIDE + 1]);
      }
      return top;
    };
    const lofted = highest(true);
    const thrown = highest(false);
    // One landing on still water lifts its own drops to 2.39 m against the 1.42 m they are thrown to. In the pool,
    // where a peeling crest seeds patch after patch along it, the top measures 3.61 m (c2-step5g.md §5).
    expect(thrown).toBeLessThan(1.6);
    expect(lofted).toBeGreaterThan(2.2);
  });

  it('does not blow before the air has had time to form, so the barrel’s mouth stays clear', () => {
    const topAt = (seconds: number) => {
      const cloud = new SprayCloud(15);
      cloud.veil = true;
      const scene = flatScene(0, [jet()]);
      cloud.update(scene, 1 / 60);
      let top = -Infinity;
      for (let step = 0; step < Math.round(seconds * 60); step += 1) {
        cloud.update({ ...scene, lipImpacts: [] }, 1 / 60);
        // The two light bands only (the wide sprites). C2 step 5h: with the advisor's corrected area shares the
        // over-1 mm band is 54 % of the sprites rather than 35 %, and the speed law's tail carries a few of them
        // ballistically past 2 m inside the onset — an extreme of a heavy class, not the veil, and reading the
        // highest particle of any class measures it instead of what this test is about. The air is what carries
        // the light drops; c2-step5g.md §5.1 makes the same argument for the body against the top.
        for (let k = 0; k < cloud.count; k += 1) {
          if (cloud.particles[k * SPRAY_STRIDE + 3] > 0.25) top = Math.max(top, cloud.particles[k * SPRAY_STRIDE + 1]);
        }
      }
      return top;
    };
    // Up to the onset nothing is lifted, so the drops are only as high as they were thrown: 0.70 m against 1.93.
    const before = topAt(0.24);
    const after = topAt(1.4);
    expect(after).toBeGreaterThan(before + 1);
  });

  /**
   * C2 step 5h: the opacity. A sprite's drawn alpha is 1 − e^(−τ) with τ = Q·A_x/(πD²/4), so the effective
   * cross-section it stands for can be read straight back off the packed alpha and width at birth, where the
   * end-of-life taper is still 1.
   */
  const crossOf = (cloud: SprayCloud, k: number): number => {
    const width = cloud.particles[k * SPRAY_STRIDE + 3];
    const alpha = cloud.particles[k * SPRAY_STRIDE + 4];
    return -Math.log(1 - alpha) * (Math.PI * width * width) / 4;
  };
  const totalCross = (cloud: SprayCloud): number => {
    let sum = 0;
    for (let k = 0; k < cloud.count; k += 1) sum += crossOf(cloud, k);
    return sum;
  };

  it('draws each sprite at the optical depth of the water it stands for, not at a constant', () => {
    const cloud = new SprayCloud(21);
    cloud.veil = true;
    cloud.update(flatScene(0, [jet()]), 1 / 60);
    const alphas = new Set<number>();
    for (let k = 0; k < cloud.count; k += 1) alphas.add(Math.round(cloud.particles[k * SPRAY_STRIDE + 4] * 1e6));
    // Off, every drop in a landing packs at exactly 0.8 and every mist at exactly 0.25: two values for the lot.
    const plain = new SprayCloud(21);
    plain.update(flatScene(0, [jet()]), 1 / 60);
    const plainAlphas = new Set<number>();
    for (let k = 0; k < plain.count; k += 1) plainAlphas.add(Math.round(plain.particles[k * SPRAY_STRIDE + 4] * 1e6));
    expect(plainAlphas.size).toBe(2);
    expect(alphas.size).toBeGreaterThan(20);
    // And it is translucent where the veil is: the 0.2–1 mm band is drawn under a tenth, against the flat 0.25 of
    // the mist sprite it borrows, while a millimetre drop cluster on its 6–14 cm disc stays opaque, as it should.
    let veilClass = 0;
    let thin = 0;
    for (let k = 0; k < cloud.count; k += 1) {
      if (cloud.particles[k * SPRAY_STRIDE + 3] < 0.25) continue;
      veilClass += 1;
      if (cloud.particles[k * SPRAY_STRIDE + 4] < 0.1) thin += 1;
    }
    expect(veilClass).toBeGreaterThan(50);
    expect(thin).toBe(veilClass);
  });

  it('conserves a sprite’s cross-section as it spreads, so its alpha is dilution and not a fade curve', () => {
    const cloud = new SprayCloud(23);
    cloud.veil = true;
    const scene = flatScene(0, [jet()]);
    cloud.update(scene, 1 / 60);
    // `remove` packs the live ones to the front, so no index survives a flight. Conservation is read off the
    // population instead: every cross-section still in the air must be one the landing issued, and the widths must
    // have grown. The read-back goes through float32 alpha and width, so it is a part in 10⁴, not exact.
    const wide = () => {
      const out: { cross: number; width: number }[] = [];
      for (let k = 0; k < cloud.count; k += 1) {
        if (cloud.particles[k * SPRAY_STRIDE + 3] > 0.25) out.push({ cross: crossOf(cloud, k), width: cloud.particles[k * SPRAY_STRIDE + 3] });
      }
      return out;
    };
    const born = wide();
    expect(born.length).toBeGreaterThan(50);
    for (let step = 0; step < 18; step += 1) cloud.update({ ...scene, lipImpacts: [] }, 1 / 60);
    const grown = wide();
    expect(grown.length).toBeGreaterThan(20);
    const mean = (list: { width: number }[]) => list.reduce((sum, a) => sum + a.width, 0) / list.length;
    expect(mean(grown)).toBeGreaterThan(mean(born) * 1.05);
    // Every survivor's cross-section is one of the ones issued, unchanged: the water did not evaporate as it spread.
    for (const a of grown) {
      const nearest = Math.min(...born.map((b) => Math.abs(b.cross - a.cross) / b.cross));
      expect(nearest).toBeLessThan(1e-3);
    }
    // So an older sprite's alpha is lower only because its disc is wider, by the 1/D² a conserved cross-section gives.
    const tau = (a: { cross: number; width: number }) => (4 * a.cross) / (Math.PI * a.width * a.width);
    const sample = grown[0];
    const source = born.reduce((best, b) => (Math.abs(b.cross - sample.cross) < Math.abs(best.cross - sample.cross) ? b : best), born[0]);
    expect(tau(sample) / tau(source) / (source.width / sample.width) ** 2).toBeCloseTo(1, 3);
  });

  it('draws the same optical depth at every Particles level, because the water is what is divided', () => {
    const total = (level: 'high' | 'medium' | 'low') => {
      const cloud = new SprayCloud(27);
      cloud.veil = true;
      cloud.setLevel(level);
      cloud.update(flatScene(0, [jet(), { ...jet(), x: 4 }, { ...jet(), x: 6 }]), 1 / 60);
      return { cross: totalCross(cloud), count: cloud.count };
    };
    const high = total('high');
    const low = total('low');
    // Low draws a fraction of the sprites High does, and each one then stands for proportionally more water, so the
    // optical depth the landing paints is level-independent where the old constant alpha made it follow the count.
    expect(low.count).toBeLessThan(high.count * 0.6);
    expect(low.cross / high.cross).toBeGreaterThan(0.8);
    expect(low.cross / high.cross).toBeLessThan(1.25);
  });

  it('scales the veil with the water the landing throws, and carries its own sourced floor', () => {
    const cross = (whole: number) => {
      const cloud = new SprayCloud(29);
      cloud.veil = true;
      cloud.update(flatScene(0, [{ ...jet(), volume: 0.4, whole }]), 1 / 60);
      return totalCross(cloud);
    };
    // Twice the jet's water, twice the airborne droplets, twice the cross-section — at the same sprite count, since
    // the count law reads `volume` (what stays) and this reads `whole` (what fell).
    expect(cross(0.8) / cross(0.4)).toBeCloseTo(2, 1);
    // φ ships 40 times its own sourced floor, and the floor is carried beside it so the gap is visible in the code.
    expect(VEIL_OPTICS.airborne / VEIL_OPTICS.airborneSourced).toBeCloseTo(40, 0);
    // Each class's sprites carry that class's water, so the three factors land within 2 % of one another.
    const factors = [VEIL_CROSS.spray, VEIL_CROSS.veil, VEIL_CROSS.mist];
    expect(Math.min(...factors)).toBeGreaterThan(1300);
    expect(Math.max(...factors)).toBeLessThan(2000);
  });
});

describe('indexed sources and presentation packing', () => {
  it('replays the full-grid traversal exactly in both looks and every budget, including full pools', () => {
    for (const look of ['rich', 'classic'] as const) {
      for (const level of ['high', 'medium', 'low'] as const) {
        const full = new SprayCloud(17, 64, 16);
        const indexed = new SprayCloud(17, 64, 16);
        full.look = indexed.look = look;
        full.setLevel(level);
        indexed.setLevel(level);
        for (let frame = 0; frame < 240; frame += 1) {
          const scene = busyWhitewater(frame);
          const source = scene.foam.source;
          const cells = new Uint32Array(source.length);
          let count = 0;
          for (let i = 0; i < source.length; i += 1) if (source[i] > 0) cells[count++] = i;
          full.update(scene, 1 / 60);
          indexed.update({ ...scene, foam: { source, sourceCells: cells, sourceCount: count } }, 1 / 60);
          expect(indexed.count).toBe(full.count);
          expect(indexed.whitewaterCount).toBe(full.whitewaterCount);
          if (frame % 17 === 0 || frame === 239) {
            expect(indexed.particles.subarray(0, indexed.count * SPRAY_STRIDE)).toEqual(full.particles.subarray(0, full.count * SPRAY_STRIDE));
          }
        }
      }
    }
  });

  it('packs on the next read and keeps the same result when intermediate snapshots are skipped', () => {
    const eager = new SprayCloud(19);
    const lazy = new SprayCloud(19);
    const buffer = lazy.particles;
    for (let frame = 0; frame < 40; frame += 1) {
      const scene = busyWhitewater(frame);
      eager.update(scene, 1 / 60);
      lazy.update(scene, 1 / 60);
      void eager.particles;
    }
    expect(lazy.count).toBeGreaterThan(0);
    expect(buffer.some((value) => value !== 0)).toBe(false);
    expect(lazy.particles).toBe(buffer);
    expect(lazy.particles.subarray(0, lazy.count * SPRAY_STRIDE)).toEqual(eager.particles.subarray(0, eager.count * SPRAY_STRIDE));
    lazy.clear();
    expect(lazy.count).toBe(0);
    expect(lazy.particles).toBe(buffer);
  });

  it('packs widths from the last update when the budget changes before a snapshot reads them', () => {
    const eager = new SprayCloud(21);
    const lazy = new SprayCloud(21);
    const scene = busyWhitewater(0);
    eager.update(scene, 1 / 60);
    lazy.update(scene, 1 / 60);
    const before = eager.particles.slice();
    eager.setLevel('low');
    lazy.setLevel('low');
    expect(lazy.particles).toEqual(before);
    eager.update(busyWhitewater(1), 1 / 60);
    lazy.update(busyWhitewater(1), 1 / 60);
    expect(lazy.particles).toEqual(eager.particles);
  });
});

describe('the roller front\'s toe spray (the Canyon roller front)', () => {
  /** One drawn band over columns 2–7 of slot 1 (x 2–8): crest at z 15, 6 m long, its water at c = 4 m/s toward +z. */
  function toes(since: number, scale = 1): RollerToes {
    const columns = 10;
    const table = new Float32Array(ROLLER_SLOTS * columns * ROLLER_STRIDE);
    const look = new Float32Array(ROLLER_SLOTS * columns * BAND_LOOK_STRIDE);
    for (let column = 2; column <= 7; column += 1) {
      const o = (columns + column) * ROLLER_STRIDE;
      table[o + ROLLER_FIELD.crest] = 15;
      table[o + ROLLER_FIELD.length] = 6;
      table[o + ROLLER_FIELD.scale] = scale;
      table[o + ROLLER_FIELD.flowZ] = 4;
      table[o + ROLLER_FIELD.roughness] = 0.3;
      const l = (columns + column) * BAND_LOOK_STRIDE;
      look[l + BAND_LOOK_FIELD.since] = since;
      look[l + BAND_LOOK_FIELD.height] = 2;
    }
    return { table, look, columns, column0: 0.5, width: 1 };
  }
  /** The drops thrown over `seconds` (in one update, so all are new): their launch position and velocity. */
  function launch(cloud: SprayCloud, scene: SprayScene, seconds: number) {
    cloud.update(scene, seconds);
    const before = Array.from({ length: cloud.count }, (_, k) => Array.from(cloud.particles.subarray(k * SPRAY_STRIDE, k * SPRAY_STRIDE + 3)));
    const dt = 1e-3;
    cloud.update({ ...scene, rollerToes: undefined }, dt);
    return before.map((p, k) => ({ x: p[0], y: p[1], z: p[2],
      vx: (cloud.particles[k * SPRAY_STRIDE] - p[0]) / dt, vy: (cloud.particles[k * SPRAY_STRIDE + 1] - p[1]) / dt, vz: (cloud.particles[k * SPRAY_STRIDE + 2] - p[2]) / dt }));
  }

  it('throws a sparse fringe forward off the toe line at 1.5 c and 30–45° up, in Rich only, once its curl has landed', () => {
    const cloud = new SprayCloud(7);
    const drops = launch(cloud, { ...flatScene(), rollerToes: () => toes(0.5) }, 1);
    // 6 columns, 2.5 drops a metre a second while young: about 15 a second.
    expect(drops.length).toBeGreaterThan(5);
    expect(drops.length).toBeLessThan(30);
    for (const drop of drops) {
      expect(drop.x).toBeGreaterThanOrEqual(2);
      expect(drop.x).toBeLessThanOrEqual(8);
      // From 0.9 of the band's length down the face, within its roughness.
      expect(Math.abs(drop.z - (15 + TOE_SPRAY.at * 6))).toBeLessThanOrEqual(0.15 + 1e-6);
      const speed = Math.hypot(drop.vx, drop.vy, drop.vz);
      expect(speed / (1.5 * 4)).toBeGreaterThan(0.85);
      expect(speed / (1.5 * 4)).toBeLessThan(1.15);
      const angle = (Math.atan2(drop.vy, Math.hypot(drop.vx, drop.vz)) * 180) / Math.PI;
      expect(angle).toBeGreaterThan(29);
      expect(angle).toBeLessThan(46);
      expect(drop.vz).toBeGreaterThan(0);
    }
    const classic = new SprayCloud(7);
    classic.look = 'classic';
    classic.update({ ...flatScene(), rollerToes: () => toes(0.5) }, 1);
    expect(classic.count).toBe(0);
    const early = new SprayCloud(7);
    early.update({ ...flatScene(), rollerToes: () => toes(-0.2) }, 1);
    expect(early.count).toBe(0);
    const faint = new SprayCloud(7);
    faint.update({ ...flatScene(), rollerToes: () => toes(0.5, 0.3) }, 1);
    expect(faint.count).toBe(0);
  });

  it('throws them on its own random stream: every other drop is as it was', () => {
    const scene = { ...flatScene(0, [impact(0.02)]) };
    const plain = new SprayCloud(9);
    const toed = new SprayCloud(9);
    plain.update(scene, 1 / 60);
    toed.update({ ...scene, rollerToes: () => toes(0.5) }, 1 / 60);
    const plainCount = plain.count;
    expect(toed.count).toBeGreaterThanOrEqual(plainCount);
    expect(Array.from(toed.particles.subarray(0, plainCount * SPRAY_STRIDE))).toEqual(Array.from(plain.particles.subarray(0, plainCount * SPRAY_STRIDE)));
  });
});

describe('a board\'s spray (board-spray)', () => {
  /** A hard turn's sheet: `flux` kg/s leaving 4 cm over the water along 0.6 m of rail, out and up at 6 and 5 m/s. */
  const sheet = (flux: number): BoardSpraySheet => ({
    ...createBoardSpraySheet(), x: 5, y: 0.04, z: 20, alongX: 0, alongZ: 1, length: 0.6, vx: 6, vy: 5, vz: 2, flux, spread: 1, fall: 7,
    mist: 0.1, boardX: 0, boardY: 0, boardZ: 8,
  });

  it('throws BOARD_SPRAY_PER_KG drawn particles per kilogram of the sheet\'s water, out along its velocity', () => {
    const cloud = new SprayCloud(4, 4096, 1024, 512);
    cloud.update({ ...flatScene(), boardSheets: [sheet(60)] }, 0.1);
    expect(cloud.boardSpawns).toBeGreaterThanOrEqual(Math.floor(60 * 0.1 * BOARD_SPRAY_PER_KG) - 1);
    expect(cloud.boardSpawns).toBeLessThanOrEqual(Math.ceil(60 * 0.1 * BOARD_SPRAY_PER_KG) + 1);
    // A twentieth of a second later: on their way out and up.
    cloud.update(flatScene(), 0.05);
    let out = 0;
    for (let k = 0; k < cloud.count; k += 1) if (cloud.particles[k * SPRAY_STRIDE] > 5 && cloud.particles[k * SPRAY_STRIDE + 1] > 0.04) out += 1;
    expect(out / cloud.count).toBeGreaterThan(0.8);
  });

  it('keeps the boards\' spray in a pool of its own, scaled by the Particles setting, without crowding the sea\'s', () => {
    const cloud = new SprayCloud(4, 4096, 1024, 512);
    for (let frame = 0; frame < 120; frame += 1) cloud.update({ ...flatScene(), boardSheets: [sheet(400)] }, 1 / 60);
    expect(cloud.boardCount).toBe(512);
    const medium = new SprayCloud(4, 4096, 1024, 512);
    medium.setLevel('medium');
    for (let frame = 0; frame < 120; frame += 1) medium.update({ ...flatScene(), boardSheets: [sheet(400)] }, 1 / 60);
    expect(medium.boardCount).toBe(256);
    // None without a pool of its own.
    const none = new SprayCloud(4);
    none.update({ ...flatScene(), boardSheets: [sheet(400)] }, 1 / 60);
    expect(none.count).toBe(0);
  });

  it('throws the drops from where the curtain tears when it is drawn (spray-sheet), from the root when it is not', () => {
    // Off a board doing 8 m/s along +z: the sheet's water flies at (6, 5, −6) m/s relative to it, tearing 0.1 s out.
    const torn = new SprayCloud(4, 4096, 1024, 512);
    const curtain = { ...sheet(60), breakup: 0.1, onset: 0.03 };
    // Torn where the hull's course would carry it: the root 0.1 s at (6, 5, −6) relative to the board, less gravity's.
    placeTear(curtain, 5, 0.04, 20, 0, 1, 0.6, 6, 5, -6, 6, 5, 2, 0.1);
    torn.update({ ...flatScene(), boardSheets: [curtain] }, 0.1);
    const plain = new SprayCloud(4, 4096, 1024, 512);
    plain.update({ ...flatScene(), boardSheets: [sheet(60)] }, 0.1);
    expect(torn.count).toBe(plain.count);
    const mean = (cloud: SprayCloud, axis: number) => {
      let sum = 0;
      for (let k = 0; k < cloud.count; k += 1) sum += cloud.particles[k * SPRAY_STRIDE + axis];
      return sum / cloud.count;
    };
    expect(mean(plain, 0)).toBeCloseTo(5, 6);
    // Most 0.6 m out and back, 0.45 m up (less gravity's), at the tear; a fifth shed on the way: a little short of it.
    expect(mean(torn, 0)).toBeGreaterThan(5.45);
    expect(mean(torn, 0)).toBeLessThan(5.65);
    expect(mean(torn, 1)).toBeGreaterThan(0.35);
    expect(mean(torn, 2)).toBeLessThan(20.3 - 0.4);
  });

  it('throws them on its own random stream: the sea\'s drops are as they were', () => {
    const plain = new SprayCloud(9, 4096, 1024, 512);
    const sprayed = new SprayCloud(9, 4096, 1024, 512);
    for (let frame = 0; frame < 90; frame += 1) {
      const scene = busyWhitewater(frame);
      plain.update(scene, 1 / 60);
      sprayed.update({ ...scene, boardSheets: [sheet(80)] }, 1 / 60);
      expect(sprayed.count - sprayed.boardCount).toBe(plain.count);
    }
    expect(sprayed.boardCount).toBeGreaterThan(0);
  });
});
