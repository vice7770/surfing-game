/** What each scripted rider does, by the time since it stood, s. L2 is `crouch`, R2 `compress`; + steer turns the board toward its left. */
export interface Script {
  name: string;
  /** The moves to read, each from `from` to `to` s after the stand; `at` the moment the button or stick changes. */
  moves: { name: string; from: number; to: number; at: number }[];
  input(since: number): Record<string, number>;
}
const between = (t: number, a: number, b: number) => t >= a && t < b;

export const SCRIPTS: readonly Script[] = [
  { name: 'normal', input: () => ({}), moves: [{ name: 'stand up', from: -1.3, to: 1.2, at: -1.2 }, { name: 'hold normal', from: 2, to: 5, at: 2 }] },
  {
    name: 'crouch', input: (t) => (between(t, 1.5, 5) ? { crouch: 1 } : {}),
    moves: [{ name: 'down to crouch', from: 1.4, to: 2.7, at: 1.5 }, { name: 'hold crouch', from: 2.5, to: 5, at: 2.5 }, { name: 'up from crouch', from: 4.9, to: 6.4, at: 5 }],
  },
  {
    name: 'compress', input: (t) => (between(t, 1.5, 5) ? { compress: 1 } : {}),
    moves: [{ name: 'down to compress', from: 1.4, to: 2.7, at: 1.5 }, { name: 'hold compress', from: 2.5, to: 5, at: 2.5 }, { name: 'up from compress', from: 4.9, to: 6.4, at: 5 }],
  },
  ...(['left', 'right'] as const).map((way) => ({
    name: `turn-${way}`,
    input: (t: number) => ({ ...(between(t, 0.8, 2.5) ? { compress: 1 } : {}), ...(between(t, 1.5, 2.5) ? { steer: way === 'left' ? 1 : -1 } : {}) }),
    moves: [{ name: `turn ${way}`, from: 1.4, to: 2.5, at: 1.5 }, { name: `let go together (${way})`, from: 2.4, to: 4, at: 2.5 }],
  })),
  {
    name: 'pump', input: (t) => (t < 1 ? {} : { crouch: 1, ...((t - 1.5) % 0.8 < 0.4 && t >= 1.5 ? { compress: 1 } : {}) }),
    moves: [{ name: 'pump', from: 1.5, to: 4.7, at: 1.5 }],
  },
  // The stick out from the moment of the stand, with R2 from the same moment, 0.2 s later, and let go again half a second on.
  ...(['left', 'right'] as const).flatMap((way) => {
    const steer = way === 'left' ? 1 : -1;
    return [
      { name: `stand-${way}`, input: () => ({ compress: 1, steer }), moves: [] },
      { name: `stand-${way}-later`, input: (t: number) => ({ steer, ...(t >= 0.2 ? { compress: 1 } : {}) }), moves: [] },
      { name: `stand-${way}-brief`, input: (t: number) => (t < 0.5 ? { compress: 1, steer } : {}), moves: [] },
    ];
  }),
  // A stance held from the moment of the stand.
  { name: 'stand-compress', input: () => ({ compress: 1 }), moves: [] },
  { name: 'stand-crouch', input: () => ({ crouch: 1 }), moves: [] },
  { name: 'near-fall', input: (t) => (between(t, 1.2, 2.2) ? { steer: 1 } : between(t, 2.2, 3.2) ? { steer: -1 } : {}), moves: [{ name: 'tall, stick across', from: 1.2, to: 4.5, at: 1.2 }] },
  ...(['left', 'right'] as const).map((way) => ({
    name: `snap-${way}`,
    input: (t: number) => ({ ...(between(t, 1.5, 2.5) ? { snap: 1, steer: way === 'left' ? 1 : -1 } : {}) }),
    moves: [{ name: `snap ${way}`, from: 1.4, to: 2.5, at: 1.5 }, { name: `out of the snap (${way})`, from: 2.4, to: 4, at: 2.5 }],
  })),
  // Down and up on a fast board, with R2 and with L2; half a stick; and buttons changed before the body has arrived.
  { name: 'down-up', input: (t) => (between(t, 1.5, 2.6) || between(t, 3.4, 4.3) ? { compress: 1 } : {}), moves: [] },
  { name: 'crouch-up', input: (t) => (between(t, 1.5, 2.6) || between(t, 3.4, 4.3) ? { crouch: 1 } : {}), moves: [] },
  { name: 'half-right', input: (t) => ({ ...(t >= 0.8 ? { compress: 1 } : {}), ...(between(t, 1.5, 2.5) ? { steer: -0.5 } : {}) }), moves: [] },
  { name: 'quick-change', input: (t) => ({ ...(between(t, 1.5, 1.72) || t >= 2 ? { compress: 1 } : {}), ...(between(t, 1.6, 1.85) ? { steer: -1 } : between(t, 1.85, 2.4) ? { steer: 1 } : {}) }), moves: [] },
  ...(['left', 'right'] as const).map((way) => ({
    name: `crouch-turn-${way}`,
    input: (t: number) => ({ ...(between(t, 0.8, 2.5) ? { crouch: 1 } : {}), ...(between(t, 1.5, 2.5) ? { steer: way === 'left' ? 1 : -1 } : {}) }),
    moves: [],
  })),
  // Across the wave one way and back the other: the cutback, toward the heels (left) and toward the toes, held for 1.9 s and let go.
  ...(['left', 'right'] as const).map((way) => ({
    name: `cutback-${way}`,
    input: (t: number) => ({ ...(between(t, 0.8, 4) ? { compress: 1 } : {}), ...(between(t, 1.1, 2) ? { steer: way === 'left' ? -1 : 1 } : between(t, 2.1, 4) ? { steer: way === 'left' ? 1 : -1 } : {}) }),
    moves: [],
  })),
  // The low turn that runs into the turn at the top: R2 and the stick one way for 1.5, 2 or 2.4 s, till the board runs up the wave; both let go for
  // 0.4 s on the way up (`held`: R2 not); then R2 and the stick the other way for 1.2 s.
  ...(['left', 'right'] as const).flatMap((way) => ([[1.5, ''], [2, ''], [2.4, ''], [2.4, '-held']] as const).map(([turn, held]) => {
    const steer = way === 'left' ? -1 : 1;
    const top = 1.1 + turn + 0.4;
    return {
      name: `round-${way}-${10 * turn}${held}`,
      input: (t: number) => ({ ...(between(t, 0.8, held ? top + 1.2 : 1.1 + turn) || between(t, top, top + 1.2) ? { compress: 1 } : {}), ...(between(t, 1.1, 1.1 + turn) ? { steer } : between(t, top, top + 1.2) ? { steer: -steer } : {}) }),
      moves: [],
    };
  })),
  // The owner's own low turn: R2 (or L2) from just after standing, the stick over for 1, 1.5 or 2 s (`left` turns the board to its left), both let go for half a second, then both the other way for 1.2 s.
  ...(['r2', 'l2'] as const).flatMap((button) => (['left', 'right'] as const).flatMap((way) => [1, 1.5, 2].map((turn) => {
    const steer = way === 'left' ? 1 : -1;
    const hold = button === 'r2' ? { compress: 1 } : { crouch: 1 };
    const back = 1 + turn + 0.5;
    return {
      name: `low-${button}-${way}-${10 * turn}`,
      input: (t: number) => ({ ...(between(t, 0.2, 1 + turn) || between(t, back, back + 1.2) ? hold : {}), ...(between(t, 1, 1 + turn) ? { steer } : between(t, back, back + 1.2) ? { steer: -steer } : {}) }),
      moves: [],
    };
  }))),
  // The owner's own stand: R2 from 0.2 s after it, and the right stick full forward with it for 0.4 or 1 s or held on; the same without the stick, and with it only once settled.
  ...([['', 0, 0], ['-04', 0.2, 0.6], ['-10', 0.2, 1.2], ['-on', 0.2, Infinity], ['-later', 2, 3]] as const).map(([name, from, to]) => ({
    name: `own${name}`,
    input: (t: number) => ({ ...(t >= 0.2 ? { compress: 1 } : {}), trim: between(t, from, to) ? 1 : 0 }),
    moves: [],
  })),
  // The twins: the same rider as another to the bit until its button, then the button isn't touched (`analyse.mjs`).
  { name: 'crouch-on', input: (t) => (t >= 1.5 ? { crouch: 1 } : {}), moves: [] },
  { name: 'compress-on', input: (t) => (t >= 1.5 ? { compress: 1 } : {}), moves: [] },
  { name: 'compress-early', input: (t) => (t >= 0.8 ? { compress: 1 } : {}), moves: [] },
  ...(['left', 'right'] as const).flatMap((way) => {
    const steer = way === 'left' ? 1 : -1;
    return [
      { name: `turn-${way}-on`, input: (t: number) => ({ ...(t >= 0.8 ? { compress: 1 } : {}), ...(t >= 1.5 ? { steer } : {}) }), moves: [] },
      { name: `turn-${way}-back`, input: (t: number) => ({ ...(t >= 0.8 ? { compress: 1 } : {}), ...(between(t, 1.5, 2.5) ? { steer } : {}) }), moves: [] },
    ];
  }),
];
