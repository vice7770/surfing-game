import { expect, it } from 'vitest';
import { BeachRipples } from './beachRipples';

const toe = { x: 74, z: 8, side: 'left', heading: Math.PI / 2, length: 0.25 } as const;

it('only launches waves in standing water and leaves them at the landing through a turn', () => {
  const film = new BeachRipples();
  const { beachSteps, beachStepCount, beachSoles } = film.uniforms;
  for (const dry of [-0.05, 0, 0.0007]) film.stamp(toe, dry);
  expect(beachStepCount.value).toBe(0);
  film.stamp(toe, 0.04);
  film.advance(0.25, { x: 74, z: 8.5 });
  film.advance(0, { x: 74, z: 8.5 });
  expect(beachSteps.value[0].toArray().slice(0, 3)).toEqual([74, 8, 0.25]);
  expect(beachSoles.value[0].x).toBeCloseTo(1);
  expect(beachSoles.value[0].z).toBeCloseTo(Math.sqrt(9.81 * 0.04));
  film.stamp({ ...toe, z: 8.5 }, 0.02);
  film.advance(1, toe);
  expect(beachStepCount.value).toBe(1);
  expect(beachSteps.value[0].y).toBe(8.5);
  film.advance(0.2, toe);
  expect(beachStepCount.value).toBe(0);
});

it('scales with actual movement and depth, with the same strength at different frame rates', () => {
  function strength(speed: number, depth: number, fps = 60) {
    const film = new BeachRipples();
    for (let i = 0; i <= fps; ++i) film.advance(1 / fps, { x: speed * i / fps, z: 9 });
    film.stamp(toe, depth);
    return film.uniforms.beachSteps.value[0].w;
  }
  expect(strength(1, 0.03)).toBeGreaterThan(strength(1, 0.004));
  expect(strength(3.6, 0.03)).toBeGreaterThan(strength(1, 0.03));
  expect(strength(3.6, 0.03, 30)).toBeCloseTo(strength(3.6, 0.03, 120), 6);
});

it('bounds concurrent waves and forgets the trail on a reset', () => {
  const film = new BeachRipples();
  for (let x = 0; x < 20; x++) film.stamp({ ...toe, x }, 0.02);
  const { beachSteps, beachStepCount } = film.uniforms;
  expect(beachStepCount.value).toBe(beachSteps.value.length);
  expect(beachSteps.value.map(v => v.x)).toEqual([19, 18, 17, 16, 15]);
  film.clear();
  expect(beachStepCount.value).toBe(0);
});
