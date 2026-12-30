/**
 * A person's reach from one rest to the next: position with no speed and no push at either end, and the least jerk between (Flash and Hogan 1985, J. Neurosci. 5:
 * 1688-1703, measured on hands moving to a target).
 */
export function reach(x: number): number {
  const t = x <= 0 ? 0 : x >= 1 ? 1 : x;
  return t * t * t * (10 - 15 * t + 6 * t * t);
}

/** One movement of a channel: from when to when, s, and where to. */
export type Move = readonly [from: number, to: number, value: number];

/**
 * A channel of the body over the movement's time: it starts at a value and is taken on by movements, each a `reach` of its own. They may overlap: people's
 * movements add up that way (Flash and Henis 1991, J. Cogn. Neurosci. 3: 220-230), and nothing in the sum ever jumps, not even its push.
 */
export function track(start: number, moves: readonly Move[]): (t: number) => number {
  return (t) => {
    let value = start;
    let was = start;
    for (const [from, to, next] of moves) {
      if (t <= from) break;
      value += (next - was) * reach((t - from) / (to - from));
      was = next;
    }
    return value;
  };
}
