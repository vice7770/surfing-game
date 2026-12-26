/**
 * Dev only: pictures between two steps of the physics, for a film slower than the game (`surfMovie.ts`, `parts`). The ride isn't touched: it goes on by its whole steps of 1/60 s, and what is drawn is the state a share `t` of
 * the way from one step to the next: the water's height, white and flow, the steep wall's lanes, the drawn band and the marks in the water, blended number by number. The surfer and the board go through the game's own
 * `SnapshotTrack`, which blends them for quicker screens in play too. The live foam moves by whole steps only: between them each piece goes on as it went in the last one (`FoamAhead`).
 * What can't be matched from one step to the next (a drop just born, a sheet that changed sides) is drawn as it was until the next whole step.
 */
import type { Texture, WebGLRenderer, WebGLRenderTarget } from 'three';
import type { SurfZoneSnapshot } from '../game/SurfZoneHost';
import { SnapshotTrack } from '../game/snapshotTrack';
import type { FoamLive, FoamSea } from '../scene/foamLive/FoamLive';
import { FOAM_LIVE_HEIGHT, FOAM_LIVE_WIDTH, FoamPass, foamPasses, foamTarget } from '../scene/foamLive/foamState';
import { BAND_LOOK_STRIDE, CURL_FIELD, CURL_STRIDE } from '../wave/SpillingCurl';
import { GROOVE_STRIDE } from '../wave/boardGroove';
import { ROLLER_FIELD, ROLLER_STRIDE } from '../wave/rollerTable';
import { STEEP_HEAD, STEEP_LANE_SPACING, STEEP_LANE_STRIDE, STEEP_SLOTS, STEEP_SLOT_FLOATS } from '../wave/steepMap';
import { SPRAY_STRIDE } from '../wave/SprayCloud';
import { BOARD_SHEET_STRIDE, SHEET_AT } from '../physics/boardSpray';

type Any = any;
const STEP = 1 / 60;
type List = Float32Array | Float64Array | Uint32Array;
const isList = (v: unknown): v is List => ArrayBuffer.isView(v);

/** A copy of a snapshot, into the arrays of an older copy where there is one. */
export function keep(from: SurfZoneSnapshot, into: SurfZoneSnapshot = {} as SurfZoneSnapshot): SurfZoneSnapshot {
  const a = from as Any, b = into as Any;
  for (const key of Object.keys(a)) if (isList(a[key]) && b[key]?.length === a[key].length) b[key].set(a[key]); else b[key] = isList(a[key]) ? a[key].slice() : a[key];
  return into;
}

const mixed = (a: List, b: List, t: number, out: List, from = 0, to = a.length): void => { for (let i = from; i < to; i += 1) out[i] = a[i] + (b[i] - a[i]) * t; };
/** Rows of a list that are the same thing a step later: row of `a` to row of `b`, or -1. Both lists keep their order. */
export function pairs(na: number, nb: number, stride: number, same: (i: number, j: number) => boolean, look = 60): Int32Array {
  const out = new Int32Array(na).fill(-1); let next = 0;
  for (let i = 0; i < na; i += 1) for (let j = next; j < Math.min(nb, next + look); j += 1) if (same(i * stride, j * stride)) { out[i] = j; next = j + 1; break; }
  return out;
}
/** `out`'s first rows: `a`'s, each blended with its own of `b`. */
function blended(a: List, na: number, b: List, nb: number, t: number, out: List, stride: number, same: (i: number, j: number) => boolean, look?: number): number {
  const to = pairs(na, nb, stride, same, look);
  for (let i = 0; i < na; i += 1) for (let k = 0, o = i * stride, p = to[i] * stride; k < stride; k += 1) out[o + k] = to[i] < 0 ? a[o + k] : a[o + k] + (b[p + k] - a[o + k]) * t;
  return na;
}
/** The furthest a drop goes in a step, m. */
const FAR = 0.6;
const near = (a: List, b: List, i: number, j: number): boolean => Math.abs(a[i] - b[j]) + Math.abs(a[i + 1] - b[j + 1]) + Math.abs(a[i + 2] - b[j + 2]) < FAR;

/** The steep wall's lanes: a wave is known by its number, a lane by its place along shore. */
export function mixSteep(a: List, b: List, t: number, out: List): void {
  out.set(a);
  for (let s = 0; s < STEEP_SLOTS; s += 1) {
    const o = s * STEEP_SLOT_FLOATS; if (!(a[o + 1] > 0)) continue;
    let p = -1; for (let r = 0; r < STEEP_SLOTS; r += 1) if (b[r * STEEP_SLOT_FLOATS + 1] > 0 && b[r * STEEP_SLOT_FLOATS + 6] === a[o + 6]) p = r * STEEP_SLOT_FLOATS;
    if (p < 0) continue;
    out[o + 2] = Math.min(a[o + 2], b[p + 2]); out[o + 3] = Math.max(a[o + 3], b[p + 3]); out[o + 4] = a[o + 4] + (b[p + 4] - a[o + 4]) * t;
    const shift = Math.round((a[o] - b[p]) / STEEP_LANE_SPACING);
    for (let i = 0; i < a[o + 1]; i += 1) { const j = i + shift; if (j < 0 || j >= b[p + 1]) continue; for (let k = 0; k < STEEP_LANE_STRIDE; k += 1) { const u = o + STEEP_HEAD + i * STEEP_LANE_STRIDE + k, v = p + STEEP_HEAD + j * STEEP_LANE_STRIDE + k; out[u] = a[u] + (b[v] - a[u]) * t; } }
  }
}

/** The drawn band, a table of columns: blended where the same crest stands in the same seat. */
function mixRoller(a: SurfZoneSnapshot, b: SurfZoneSnapshot, t: number, out: SurfZoneSnapshot): void {
  out.roller.set(a.roller); out.rollerLook.set(a.rollerLook);
  const { crest, scale } = ROLLER_FIELD, looks = a.rollerLook.length * ROLLER_STRIDE === a.roller.length * BAND_LOOK_STRIDE;
  for (let o = 0, n = 0; o < a.roller.length; o += ROLLER_STRIDE, n += BAND_LOOK_STRIDE) {
    if (!(a.roller[o + scale] > 0 && b.roller[o + scale] > 0) || Math.abs(a.roller[o + crest] - b.roller[o + crest]) > 1) continue;
    mixed(a.roller, b.roller, t, out.roller, o, o + ROLLER_STRIDE);
    if (looks && Math.abs(a.rollerLook[n] - b.rollerLook[n]) < 0.5) mixed(a.rollerLook, b.rollerLook, t, out.rollerLook, n, n + BAND_LOOK_STRIDE);
  }
}

/** The groove: its slices along the hull go with the board; the marks behind it stay where they are and grow older. */
function mixGroove(a: SurfZoneSnapshot, b: SurfZoneSnapshot, t: number, out: SurfZoneSnapshot): void {
  if (!a.groove || !b.groove || !out.groove) return;
  const live = (g: Float32Array, n: number) => { let k = 0; while (k < n && g[k * GROOVE_STRIDE + 11] < 0) k += 1; return k; }, na = a.grooveCount ?? 0, la = live(a.groove, na), age = GROOVE_STRIDE - 1;
  out.groove.set(a.groove); out.grooveCount = na;
  if (la === live(b.groove, b.grooveCount ?? 0)) for (let i = 0; i < la; i += 1) { const o = i * GROOVE_STRIDE; if (Math.sign(a.groove[o + 6]) === Math.sign(b.groove[o + 6])) mixed(a.groove, b.groove, t, out.groove, o, o + age); }
  for (let i = la; i < na; i += 1) out.groove[i * GROOVE_STRIDE + age] += t * STEP;
}

const NUMBERS = ['pumpSwing', 'speed', 'look'] as const;
/** Writes the state `t` of the way from `a` to `b` into `out`, the snapshot the page draws from. */
export function between(a: SurfZoneSnapshot, b: SurfZoneSnapshot, t: number, out: SurfZoneSnapshot): void {
  const A = a as Any, O = out as Any;
  // Whatever isn't named below stays as it was at `a`.
  for (const key of Object.keys(A)) if (isList(A[key])) O[key].set(A[key]); else if (key !== 'status') O[key] = A[key];
  mixed(a.surface, b.surface, t, out.surface); mixed(a.flow, b.flow, t, out.flow); mixed(a.aeration, b.aeration, t, out.aeration);
  if (a.steep && b.steep && out.steep) mixSteep(a.steep, b.steep, t, out.steep);
  mixRoller(a, b, t, out); mixGroove(a, b, t, out);
  blended(a.spray, a.sprayCount, b.spray, b.sprayCount, t, out.spray, SPRAY_STRIDE, (i, j) => a.spray[i + 5] === b.spray[j + 5] && near(a.spray, b.spray, i, j));
  blended(a.bubbles, a.bubbleCount, b.bubbles, b.bubbleCount, t, out.bubbles, 3, (i, j) => near(a.bubbles, b.bubbles, i, j));
  blended(a.curl, a.curlCount, b.curl, b.curlCount, t, out.curl, CURL_STRIDE, (i, j) => a.curl[i + CURL_FIELD.wave] === b.curl[j + CURL_FIELD.wave] && Math.abs(a.curl[i] - b.curl[j]) < 0.5);
  if (a.sheetCount === b.sheetCount) blended(a.sheets, a.sheetCount, b.sheets, b.sheetCount, t, out.sheets, BOARD_SHEET_STRIDE, (i, j) => a.sheets[i + SHEET_AT.side] === b.sheets[j + SHEET_AT.side] && a.sheets[i + SHEET_AT.source] === b.sheets[j + SHEET_AT.source]);
  // The game's own blend of board and body. Its clock is one step behind the newest and gives back a tenth of its lead.
  const track = new SnapshotTrack(); track.push(0, a.rider, a.board); track.push(STEP, b.rider, b.board); track.sample(0, out.rider, out.board); track.sample((t * STEP) / 0.9, out.rider, out.board);
  const p = a.status as Any, q = b.status as Any, seaTime = p.seaTime + (q.seaTime - p.seaTime) * t;
  if (!p.ride || !q.ride || p.ride.phase !== q.ride.phase) { O.status = { ...p, seaTime }; return; }
  const ride = { ...p.ride }; for (const key of NUMBERS) if (Number.isFinite(ride[key]) && Number.isFinite(q.ride[key])) ride[key] += (q.ride[key] - ride[key]) * t;
  if (ride.touch && q.ride.touch) ride.touch = ride.touch.map((v: number, i: number) => v + (q.ride.touch[i] - v) * t);
  O.status = { ...p, seaTime, ride };
}

/** The foam's pieces a share of a step after their last one: each goes on as it went in it, one just born by its own speed. */
class FoamAhead {
  private readonly target: WebGLRenderTarget = foamTarget(FOAM_LIVE_WIDTH, FOAM_LIVE_HEIGHT, 1);
  private readonly pass = new FoamPass({ place: { value: null }, move: { value: null }, before: { value: null }, had: { value: null }, ahead: { value: 0 } }, /* glsl */ `
uniform sampler2D place, move, before, had;
uniform float ahead;
layout( location = 0 ) out vec4 next;
void main() {
  ivec2 at = ivec2( gl_FragCoord.xy );
  vec4 now = texelFetch( place, at, 0 ), goes = texelFetch( move, at, 0 ), was = texelFetch( before, at, 0 ), then = texelFetch( had, at, 0 );
  next = now;
  if ( now.w < 0.0 ) return;
  vec3 way = goes.xyz * ${STEP.toFixed(8)};
  if ( was.w >= 0.0 && now.w > was.w && floor( goes.w ) == floor( then.w ) && distance( now.xyz, was.xyz ) < 0.5 ) way = now.xyz - was.xyz;
  next = vec4( now.xyz + way * ahead, now.w + ahead * ${STEP.toFixed(8)} );
}
`);

  draw(renderer: WebGLRenderer, state: FoamLive['motion']['state'], ahead: number): Texture {
    const { uniforms } = this.pass, [before, had] = state.target.textures;
    uniforms.place.value = state.uniforms.foamPlace.value; uniforms.move.value = state.uniforms.foamMove.value; uniforms.before.value = before; uniforms.had.value = had; uniforms.ahead.value = ahead;
    foamPasses(renderer, () => this.pass.draw(renderer, this.target));
    return this.target.textures[0];
  }

  dispose(): void { this.target.dispose(); this.pass.dispose(); }
}

/** One page's pictures between the steps: `before` a step of the ride, `after` it, then `at` a share of the way before each picture. A share of 1 is the step itself, drawn as the game draws it. */
export class BetweenSteps {
  private a?: SurfZoneSnapshot;
  private b?: SurfZoneSnapshot;
  private t = 1;
  private readonly ahead = new FoamAhead();
  private readonly undo: () => void;

  constructor(private readonly snapshot: SurfZoneSnapshot, live?: FoamLive) {
    if (!live) { this.undo = () => undefined; return; }
    const { update } = live, { pieces } = live, { follow } = pieces, self = this;
    // The foam sees whole steps only, as in play.
    live.update = function (renderer, sea, view) { const { a, t } = self; update.call(this, renderer, sea && t < 1 && a ? a as FoamSea : sea, view); };
    pieces.follow = function (motion, renderer) {
      const { state } = motion, { foamPlace } = state.uniforms, { t } = self, own = foamPlace.value;
      if (t >= 1 || motion.idle) { follow.call(this, motion, renderer); return; }
      foamPlace.value = self.ahead.draw(renderer, state, t);
      try { follow.call(this, motion, renderer); } finally { foamPlace.value = own; }
    };
    this.undo = () => { live.update = update; pieces.follow = follow; };
  }

  before(): void { this.a = keep(this.snapshot, this.a); }
  after(): void { this.b = keep(this.snapshot, this.b); }
  at(t: number): void {
    this.t = t; const { a, b, snapshot } = this; if (!a || !b) throw new Error('No two steps yet');
    if (t < 1) between(a, b, t, snapshot); else { keep(b, snapshot); snapshot.status = { ...b.status }; }
  }

  dispose(): void { this.undo(); this.ahead.dispose(); }
}
