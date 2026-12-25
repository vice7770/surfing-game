import { STEEP_AHEAD, STEEP_BACK, STEEP_HEAD, STEEP_LANES, STEEP_LANE_SPACING, STEEP_LANE_STRIDE, STEEP_SLOTS, STEEP_SLOT_FLOATS } from './steepMap';

/**
 * Two waves share water where both have some of the shape on one line across the shore and their strips lie over each other there. The map blends four lanes for
 * a line (`SteepMap.laneAt`): what one of them has is felt beside another up to `lanes` lanes away. With that, and with `near` m more than the strips' own reach,
 * two waves are known to share water before any of it is moved twice, and until none is.
 */
const MEETS = { lanes: 3, near: 4 } as const;

/** Two slots, the waves in them, and which of the two stands further out: the first (-1), the second (1), or not told (0: they share no water). */
interface Pair { readonly a: number; readonly b: number; one: number; two: number; side: -1 | 0 | 1 }

/**
 * Which wave's shape is laid first where several move the same water (`SteepMap.rank`, the last number of each head): the one that stands further out, one answer
 * for the whole length of both. It is given when two begin to share water, by where they stand over the length they share, and kept until they share none: whatever
 * their crests do meanwhile, no water changes hands. Asked on each line across the shore, as it was, two waves on one crest changed places somewhere along it,
 * with a step in the water there of up to 0.47 m that ran along the shore.
 *
 * Of three waves the pairs could close a circle, a before b before c before a. The older answers stand then, and the new pair takes the one they give.
 */
export class SteepOrder {
  private readonly pairs: Pair[] = [];

  constructor() {
    for (let a = 0; a < STEEP_SLOTS; a += 1) for (let b = a + 1; b < STEEP_SLOTS; b += 1) this.pairs.push({ a, b, one: 0, two: 0, side: 0 });
  }

  reset(): void { for (const pair of this.pairs) pair.side = 0; }

  /** After each step of the sea: the rank of every wave in `lanes`, into its head. */
  rank(lanes: Float32Array | Float64Array): void {
    const live = (slot: number): boolean => lanes[slot * STEEP_SLOT_FLOATS + 1] > 0;
    const fresh: { pair: Pair; side: -1 | 1 }[] = [], out = new Array<number>(STEEP_SLOTS).fill(0);
    for (const pair of this.pairs) {
      const { a, b } = pair, one = lanes[a * STEEP_SLOT_FLOATS + 6], two = lanes[b * STEEP_SLOT_FLOATS + 6];
      if (!live(a) || !live(b)) { pair.side = 0; continue; }
      if (one !== pair.one || two !== pair.two) { pair.one = one; pair.two = two; pair.side = 0; }
      const { off, meets } = between(lanes, a, b);
      // Of two equally far out the one in the later slot lies on top.
      const side = off > 0 ? 1 : -1;
      if (off === off) out[side > 0 ? a : b] += 1;
      if (!meets) pair.side = 0; else if (pair.side === 0) fresh.push({ pair, side });
    }
    // With three places a circle can only close over the one other wave.
    for (const { pair, side } of fresh) {
      const through = (from: number, to: number): boolean => out.some((_, slot) => this.before(from, slot) && this.before(slot, to));
      pair.side = through(pair.a, pair.b) ? -1 : through(pair.b, pair.a) ? 1 : side;
    }
    // One after the other: of those that no wave still waiting has to go before, the one with the fewest further out.
    const waiting = out.map((_, slot) => slot).filter(live);
    for (let rank = 0; waiting.length > 0; rank += 1) {
      const free = waiting.filter((slot) => !waiting.some((other) => this.before(other, slot)));
      const next = free.reduce((least, slot) => (out[slot] < out[least] ? slot : least));
      lanes[next * STEEP_SLOT_FLOATS + 7] = rank;
      waiting.splice(waiting.indexOf(next), 1);
    }
  }

  /** Whether the wave in the slot `first` is known to go before the one in `then`. */
  private before(first: number, then: number): boolean {
    return this.pairs.some(({ a, b, side }) => (a === first && b === then && side < 0) || (b === first && a === then && side > 0));
  }
}

/** How far the wave in slot `a` stands in from the one in `b`, m, the mean over the lanes where they share water, or else over those both have (NaN: none); and whether they share any. */
function between(lanes: Float32Array | Float64Array, a: number, b: number): { off: number; meets: boolean } {
  const one = a * STEEP_SLOT_FLOATS, two = b * STEEP_SLOT_FLOATS, shift = Math.round((lanes[one] - lanes[two]) / STEEP_LANE_SPACING);
  const lane = (head: number, n: number): number => head + STEEP_HEAD + n * STEEP_LANE_STRIDE;
  // Whether a wave has any of the shape on the lane n or within the map's reach of it.
  const has = (head: number, n: number): boolean => {
    for (let k = Math.max(0, n - MEETS.lanes); k <= Math.min(STEEP_LANES - 1, n + MEETS.lanes); k += 1) if (lanes[lane(head, k) + 6] > 0) return true;
    return false;
  };
  let sum = 0, all = 0, shared = 0, both = 0;
  for (let n = Math.max(0, -shift); n < STEEP_LANES && n + shift < STEEP_LANES; n += 1) {
    const o = lane(one, n), p = lane(two, n + shift), off = lanes[o] - lanes[p];
    sum += off;
    all += 1;
    // The outer one's strip ends at its foot and `STEEP_AHEAD` more, the inner one's begins `STEEP_BACK` behind its crest.
    if (Math.abs(off) > lanes[(off > 0 ? p : o) + 1] + STEEP_AHEAD + STEEP_BACK + MEETS.near || !has(one, n) || !has(two, n + shift)) continue;
    shared += off;
    both += 1;
  }
  return both > 0 ? { off: shared / both, meets: true } : { off: sum / all, meets: false };
}
