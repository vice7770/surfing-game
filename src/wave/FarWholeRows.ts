import type { FarFieldProfile } from './FarFieldProfile';
import { GRAVITY } from './dispersion';
import { speedOf, type WholeSea } from './wholeSea';

/** Where the whole waves are told: the lines between which the tank is fed, and the one the day's surfer waits on, z, m. */
export interface WholeLines { inner: number; offshore: number; place: number }

/** Beside the window a wave turns from the shape it enters with into a wave alone over so many metres past the edge. */
const TURN = 60;
/** The highest a wave stands over the water it runs on (McCowan), as `FarFieldProfile`'s. */
const BREAKER = 0.78;

/**
 * The whole waves (`WholeSea`) outside the tank, for the far ocean and the tank's edge band: every wave runs straight to the beach, so the sea out there is one line of heights from
 * the horizon to the shore (one for each side of the window, whose floors differ), told anew for each picture. Out at sea a wave keeps the shape the tank is fed with and only
 * stretches with its speed; beside the window it goes on as a wave alone, lower where the water no longer carries it.
 */
export class FarWholeRows {
  /** RGBA, `profile.samples` wide and two sides high: height over the still water, its slope toward the beach, the breaking cap (1: whole), the still depth. */
  readonly texels: Float32Array;
  /** Per side and sample: depth, m (the texels' too), and seconds from the tank's far end out to there for a wave as fast as √(g d) (beyond the tank). */
  private readonly depth: Float64Array;
  private readonly out: Float64Array;
  /** Seconds from the edge to each sample beside the window, by wave and side, as they are asked for. */
  private readonly ways = new Map<number, Float64Array>();

  constructor(private readonly whole: WholeSea, private readonly profile: FarFieldProfile, private readonly lines: WholeLines) {
    const { samples } = profile;
    this.texels = new Float32Array(samples * 2 * 4);
    this.depth = new Float64Array(samples * 2);
    this.out = new Float64Array(samples * 2);
    for (const side of [0, 1]) {
      for (let j = 0; j < samples; j += 1) {
        this.depth[side * samples + j] = profile.depthAt(side, profile.zAt(j));
        this.texels[4 * (side * samples + j) + 3] = this.depth[side * samples + j];
      }
      for (let j = profile.shoreSamples; j < samples; j += 1) {
        const i = side * samples + j;
        this.out[i] = this.out[i - 1] + (profile.zAt(j - 1) - profile.zAt(j)) / Math.sqrt(GRAVITY * Math.max(0.3, 0.5 * (this.depth[i] + this.depth[i - 1])));
      }
    }
  }

  /** How long wave `i` runs from the edge to each sample beside the window, s. */
  private wayOf(i: number, side: number): Float64Array {
    const key = 2 * i + side, known = this.ways.get(key);
    if (known) return known;
    const { profile, lines } = this, { samples, shoreSamples } = profile, way = new Float64Array(shoreSamples), { height } = this.whole.waves[i];
    for (let j = shoreSamples - 2; j >= 0; j -= 1) {
      const z = profile.zAt(j), from = Math.max(lines.inner, profile.zAt(j + 1));
      way[j] = way[j + 1] + (z > from ? (z - from) / speedOf(height, 0.5 * (this.depth[side * samples + j] + this.depth[side * samples + j + 1])) : 0);
    }
    // In the tank a wave is still growing on its way in, and comes to the surfer's line later than one as high from the start. Beside the window it is there at the same moment.
    const alone = way[Math.floor(profile.rowFor(lines.place))], late = this.whole.waves[i].way / alone - 1;
    for (let j = 0; j < shoreSamples; j += 1) way[j] += late * Math.min(way[j], alone);
    if (this.ways.size > 64) this.ways.clear();
    this.ways.set(key, way);
    return way;
  }

  /** The waves as they stand at sea time `t`. */
  update(t: number): void {
    const { profile, whole, lines, texels, depth } = this, { samples, shoreSamples } = profile, here = { eta: 0, q: 0 };
    const edge = whole.edgeDepth, longest = this.out[samples - 1] * 1.3 + 30;
    const coming = whole.between(t - 100, t + longest);
    for (const side of [0, 1]) {
      for (let j = 0; j < samples; j += 1) {
        const i = side * samples + j, o = 4 * i, z = profile.zAt(j), d = depth[i];
        let eta = 0, cap = 1;
        if (d > 0.05) {
          if (j >= shoreSamples - 1) {
            const grown = (edge / d) ** 0.25, pace = Math.sqrt(GRAVITY * edge);
            here.eta = 0;
            for (const [w, at] of coming) {
              const { speed } = whole.waves[w];
              whole.add(w, t - at + (lines.inner - lines.offshore) / speed + (this.out[i] * pace) / speed, 1, here);
            }
            eta = here.eta * grown;
          } else if (z <= lines.inner) eta = whole.at(z, t, here, coming).eta;
          else {
            const alone = Math.min(1, (z - lines.inner) / TURN), turned = alone * alone * (3 - 2 * alone);
            for (const [w, at] of coming) {
              const since = t - at - this.wayOf(w, side)[j];
              if (since < -whole.before || since > whole.after) continue;
              here.eta = 0;
              if (turned < 1) whole.add(w, since, 0, here);
              const wanted = whole.waves[w].height, height = Math.min(BREAKER * d, wanted), cosh = Math.cosh(Math.min(20, Math.abs(Math.sqrt((3 * height) / (4 * d ** 3)) * speedOf(height, d) * since))), share = 1 / (cosh * cosh);
              eta += (1 - turned) * here.eta + turned * height * share;
              cap = Math.min(cap, 1 - share * (1 - height / wanted));
            }
          }
        }
        texels[o] = eta;
        texels[o + 2] = cap;
      }
      for (let j = 0; j < samples; j += 1) {
        const a = Math.max(0, j - 1), b = Math.min(samples - 1, j + 1), o = 4 * side * samples;
        texels[o + 4 * j + 1] = (texels[o + 4 * a] - texels[o + 4 * b]) / (profile.zAt(a) - profile.zAt(b));
      }
    }
  }
}
