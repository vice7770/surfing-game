import { GROOVE, GROOVE_SLICES } from '../../wave/boardGroove';
import { SPLASH_AT, SPLASH_STRIDE, splashFeed } from '../../wave/boardSplash';

/**
 * `?boardSplash=engine`: the torn foam a turn leaves in its groove. It is the water's own flat foam (`foamLace.ts`), only more of it
 * there, so it lies on the groove's bottom and walls and has the light of the water under it. What the hull throws feeds it, step by step
 * (`splashFeed`): a board that rides straight leaves none. It is torn along the way it was laid in and not across the sea, so it goes along
 * with the water, as the groove's marks do. Without the switch no program has a line of it.
 */
export const GROOVE_FOAM = {
  /** Whole up to so far behind the tail, m, and gone from the second. */
  behind: [1, 3.6] as const,
  /** Where the board has left the water it comes in over so many m from the groove's end: cut off there, a fall left a straight edge up the whole wall. */
  begins: 0.8,
  /** Across: of the groove's half width it is whole to the first and gone from the second; its edge goes in and out by so much of it, in reaches of so many m. */
  across: [0.7, 1.6] as const,
  wanders: 0.7,
  reach: [0.32, 0.11] as const,
  /** Inside holes of so many m open as it thins. */
  holes: 0.13,
  /** How young it is: of what lies there with its holes, or those were grey films; none is left where less lies than the second. */
  air: [0.8, 0.35] as const,
  /** The rows are kept so long, s. */
  keeps: 1.6,
} as const;

const f = (value: number): string => (Number.isInteger(value) ? value.toFixed(1) : String(value));

/** What fed the groove at each step of the ride, and how far the board had come then, m. */
export class GrooveFoam {
  private times: number[] = [];
  private fed: number[] = [];
  private way: number[] = [];

  /** The snapshot's rows (`BoardSplash.pack`), oldest first: each is taken once. */
  push(rows: ArrayLike<number>, count: number): void {
    const at = (n: number) => rows[n * SPLASH_STRIDE + SPLASH_AT.time];
    // Another sea, or time run back: only what came after that counts.
    let first = Math.max(0, count - 1);
    while (first > 0 && at(first - 1) < at(first)) first -= 1;
    if (count > 0 && at(count - 1) < (this.times.at(-1) ?? -Infinity) - 1e-3) this.clear();
    for (let n = first; n < count; n += 1) {
      const o = n * SPLASH_STRIDE, time = at(n), last = this.times.at(-1) ?? -Infinity;
      if (time <= last + 1e-6) continue;
      const gone = Math.min(0.1, time - last);
      this.way.push((this.way.at(-1) ?? 0) + (Number.isFinite(gone) ? gone : 0) * Math.hypot(rows[o + SPLASH_AT.vx], rows[o + SPLASH_AT.vz]));
      this.times.push(time);
      this.fed.push(splashFeed(rows, o));
    }
    const { times } = this;
    let old = 0;
    while (old < times.length && times[old] < times[times.length - 1] - GROOVE_FOAM.keeps) old += 1;
    if (old) for (const list of [times, this.fed, this.way]) list.splice(0, old);
  }

  /** How strongly the water was fed at `time`, 0 to 1, and the way come then, into `out` at `to`. */
  at(time: number, out: Float32Array, to: number): void {
    const { times, fed, way } = this, last = times.length - 1;
    if (last < 0) { out[to] = out[to + 1] = 0; return; }
    let k = last;
    while (k > 0 && times[k - 1] >= time) k -= 1;
    const from = Math.max(0, k - 1), span = times[k] - times[from], u = span > 0 ? Math.min(1, Math.max(0, (time - times[from]) / span)) : 1;
    out[to] = fed[from] + (fed[k] - fed[from]) * u;
    // The drawn board stands a little ahead of the last step or behind it: the way goes on.
    const pace = last > 0 ? (way[last] - way[last - 1]) / Math.max(1e-3, times[last] - times[last - 1]) : 0;
    out[to + 1] = way[from] + (way[k] - way[from]) * u + Math.max(0, time - times[last]) * pace;
  }

  clear(): void {
    this.times = [];
    this.fed = [];
    this.way = [];
  }
}

/** Two numbers a slice: how strongly it was fed, thinned by how far the board has gone on; and the way. */
export const grooveFoamUniforms = { grooveFed: { value: new Float32Array(GROOVE_SLICES * 2) } };

export const grooveFoamPars = `uniform vec2 grooveFed[ ${GROOVE_SLICES} ];
/** Where a place lies in the groove: the way, m; across, m; the groove's half width there, m; how strongly it was fed. */
vec4 grooveLies = vec4( 0.0 );
/** The air the wave has down there without the groove's: a board's bubbles lie in the top centimetres and make no milk of the water below. */
float grooveDeepAir = 0.0;
`;
/** In \`grooveAt\`, at the piece a place lies on. */
export const GROOVE_FOAM_AT = 'trim = max( trim, here );';
export const grooveFoamHere = `
    vec2 fed = mix( grooveFed[ i ], grooveFed[ i - 1 ], u );
    if ( fed.x > grooveLies.w ) grooveLies = vec4( fed.y, left, 0.5 * max( 0.05, abs( mix( b, nb, u ).z ) ) + ${f(GROOVE.widen)} * max( 0.0, mix( grooveSlices[ 3 * i + 2 ], grooveSlices[ 3 * i - 1 ], u ).w ), fed.x );`;
/** At the pixel, after the groove's own foam: `waterFoamTile`'s red is how far the next wall of its net is, in cells. */
export const grooveFoamSeen = `
  grooveDeepAir = vWaterAir;
  if ( grooveLies.w > 0.004 ) {
    vec2 on = grooveLies.xy / ${f(64)};
    float wide = texture( waterFoamTile, on / ${f(GROOVE_FOAM.reach[0])} ).r, fine = texture( waterFoamTile, on.yx / ${f(GROOVE_FOAM.reach[1])} + 0.37 ).r;
    float away = abs( grooveLies.y ) / grooveLies.z + ${f(GROOVE_FOAM.wanders)} * ( 1.3 * wide + 0.7 * fine - 0.7 );
    float lies = grooveLies.w * ( 1.0 - smoothstep( ${f(GROOVE_FOAM.across[0])}, ${f(GROOVE_FOAM.across[1])}, away ) );
    vWaterAir = max( vWaterAir, ${f(GROOVE_FOAM.air[0])} * vGrooveKept * lies * smoothstep( 0.0, ${f(GROOVE_FOAM.air[1])}, lies ) );
    float hole = texture( waterFoamTile, on / ${f(GROOVE_FOAM.holes)} + 0.71 ).r;
    lies = vGrooveKept * clamp( lies * ( 1.35 - 0.9 * hole * ( 1.4 - lies ) ), 0.0, 1.0 );
    vWaterFoam = max( vWaterFoam, lies );
  }
`;
/** The lines that look down into the water: the plume's, and the view through it (`seeThrough.ts`), where that is on. */
const DEEP = [['-PLUME_DENSITY * vWaterAir *', '-PLUME_DENSITY * grooveDeepAir *', true], ['faceDirection, vWaterAir )', 'faceDirection, grooveDeepAir )', false]] as const;
const DEEP_AIR = 'float grooveDeepAir = 0.0;';
/** The light the sun sends through fresh foam (`withFoamLight`). */
const GLOW = ['0.18 * waterFreshness( vWaterAir ) *', '0.18 * waterFreshness( grooveDeepAir ) *'] as const;
/**
 * `?grooveAir=top`: the plume reads the water's own air and none of the groove's. Until then `grooveDeepAir` was read after the groove's own foam (`GROOVE_LOOK.white`)
 * had put its share in: a tenth of foam over a metre of water was a third of full milk, green through that metre, with the slices' straight ends for an edge. And
 * where the groove gives way it was 0, so the water there lost its own bubbles. `pars` and `seen` are the groove's, with its foam or without.
 * The sun's light through fresh foam reads the water's own air too (`withDeepAir`): it goes by the air alone and lay as a beige smear also where the groove's foam had holes.
 */
export function withAirOnTop(pars: string, seen: string): [pars: string, seen: string] {
  const own = 'vWaterAir = vWaterAirHere;\n', late = '  grooveDeepAir = vWaterAir;\n';
  if (seen.split(own).length !== 2) throw new Error(`The groove's air needs this line once: ${own}`);
  return [pars.includes(DEEP_AIR) ? pars : `${DEEP_AIR}\n${pars}`, seen.replace(late, '').replace(own, `${own}grooveDeepAir = vWaterAirHere;\n`)];
}
/** The water's pixel program with the groove's foam kept out of its depth; with `top` (`?grooveAir=top`) out of the sun's light through fresh foam too. */
export function withDeepAir(fragment: string, top = false): string {
  const deep = DEEP.reduce((text, [from, to, needed]) => {
    if (needed && !text.includes(from)) throw new Error(`The groove's foam needs the plume's line: ${from}`);
    return text.split(from).join(to);
  }, fragment);
  return top ? deep.split(GLOW[0]).join(GLOW[1]) : deep;
}
