/**
 * Dev only: why pieces of the live foam go up (`foamFilm.ts`, `rise`). Beside the motion's own pass runs a copy of its program that writes
 * down, for every piece and step, how much each cause has changed its speed upward; from birth on a piece's rise is added up.
 * It is made from the program's own text, so it can't tell of another motion than the one that runs; it changes nothing in it.
 */
import type { WebGLRenderer } from 'three';
import { FOAM_FRONT_FIELD as R, FOAM_FRONT_STRIDE } from '../wave/foamEngine/foamBirths';
import type { FoamLive } from '../scene/foamLive/FoamLive';
import { FOAM_LIVE_HEIGHT, FOAM_LIVE_PLACES, FOAM_LIVE_WIDTH, FOAM_THROWN_PLACES, FoamPass, foamTarget } from '../scene/foamLive/foamState';
import { crownColumns, type CrownColumn } from './foamCrown';

/** What changes a piece's speed upward, in the order they are told. */
export const RISE_CAUSES = ['weight', 'lift', 'push', 'eddies', 'neighbours', 'water', 'air', 'face'] as const;
const C = RISE_CAUSES.length;
/** A piece's row as `look` gives it: where and how large, what it was born as, where it stands in the foam, and its rise. */
export const RISE_FIELDS = [
  'x', 'y', 'z', 'radius', 'vx', 'vy', 'vz', 'kind', 'age', 'thrown', 'bornUp', 'bornOver', 'bornAhead', 'over', 'ahead', 'since', 'sea', 'seaUp', 'have', 'under', 'full', 'deep',
  'rises', 'from', 'birth', 'gained', ...RISE_CAUSES, ...RISE_CAUSES.map((c) => `${c}Now`),
] as const;

/** The motion's program with other outputs: A weight, lift, push, eddies; B neighbours, water, air, the water's face; C sea's height, how fast it rises under the piece, foam there, foam under it; D how full its row is, metres ahead, mean depth, length. */
export function riseProgram(fragment: string): string {
  let text = fragment;
  const put = (was: string, now: string) => {
    if (text.split(was).length !== 2) throw new Error(`Foam rise: expected once: ${was}`);
    text = text.replace(was, () => now);
  };
  put('layout( location = 0 ) out vec4 nextPlace;', 'vec4 nextPlace;\nlayout( location = 0 ) out vec4 tellA;');
  put('layout( location = 1 ) out vec4 nextMove;', 'vec4 nextMove;\nlayout( location = 1 ) out vec4 tellB;');
  put('layout( location = 2 ) out float nextOver;', 'float nextOver;\nlayout( location = 2 ) out vec4 tellC;\nlayout( location = 3 ) out vec4 tellD;');
  put('  nextOver = - 1000.0;\n', '  nextOver = - 1000.0;\n  tellA = tellB = tellC = tellD = vec4( 0.0 );\n');
  const moves = '  v = ( v + step_ * ( force + pulls ) ) / ( 1.0 + step_ * rates );\n';
  put(moves, `  float slows = step_ / ( 1.0 + step_ * rates ), tellWas = v.y;
  tellA = slows * vec4( - 9.81, up.y * 9.81 * lift * sunk, push.y, clamp( 1.5 * full, 0.0, 1.0 ) / 0.16 * whirl.y );
  tellB = slows * vec4( close * ( mean.y - tellWas ), grip * ( current.y - tellWas ), - free * tellWas, 0.0 );
  tellC = vec4( water.x, water.y + dot( slope, v.xz ), have, under );
  tellD = map.w > 1e-3 ? vec4( full, map.xyz / map.w ) : vec4( full, - 99.0, 0.0, 0.0 );
${moves}`);
  const face = '( 1.0 - exp( - step_ * 25.0 ) );\n';
  put(face, `${face}  tellB.w = v.y - tellWas - dot( tellA, vec4( 1.0 ) ) - tellB.x - tellB.y - tellB.z;\n`);
  return text;
}

type Height = (x: number, z: number) => number;

/** Metres before the crest (behind it: negative) at which a column's water is written down. */
export const SEA_AHEAD = { from: -2, to: 8, step: 0.1 } as const;

export class FoamRise {
  /** Steps told, and steps the page took two at once, whose first is lost. */
  steps = 0;
  lost = 0;
  private drawn = 0;
  private readonly target = foamTarget(FOAM_LIVE_WIDTH, FOAM_LIVE_HEIGHT, 4);
  private readonly now = Array.from({ length: 6 }, () => new Float32Array(4 * FOAM_LIVE_PLACES));
  private readonly before = new Float32Array(5 * FOAM_LIVE_PLACES).fill(-1);
  /** A piece's birth: step (−1: not seen), speed upward, height over the crest and metres ahead of it; its rise: first step, speed then, whether that is its birth, height then, and what each cause has added. */
  private readonly born = new Float32Array(4 * FOAM_LIVE_PLACES).fill(-1);
  private readonly rise = new Float32Array((4 + C) * FOAM_LIVE_PLACES);

  constructor(private readonly live: FoamLive, private readonly renderer: WebGLRenderer) {
    const { pass } = live.motion as unknown as { pass: FoamPass };
    const twin = new FoamPass(pass.uniforms, riseProgram(pass.material.fragmentShader), { vertex: pass.material.vertexShader, triangles: true });
    const draw = pass.draw.bind(pass);
    pass.draw = (by, into, how) => { twin.draw(by, this.target, { ...how, clear: true }); draw(by, into, how); this.drawn += 1; };
  }

  /** After each picture. `from`, `to`, `z`: the stretch of crest looked at (`crownColumns`). */
  follow(height: Height, from: number, to: number, z: number): void {
    if (this.drawn === 0) return;
    this.lost += this.drawn - 1;
    this.drawn = 0;
    this.steps += 1;
    const { now, before, born, rise, steps } = this;
    const { present } = this.live.motion.state;
    const read = (target: typeof present, n: number, into: Float32Array) => this.renderer.readRenderTargetPixels(target, 0, 0, FOAM_LIVE_WIDTH, FOAM_LIVE_HEIGHT, into, undefined, n);
    for (const n of [0, 1]) read(present, n, now[n]);
    for (const n of [0, 1, 2, 3]) read(this.target, n, now[2 + n]);
    const [place, move, a, b] = now;
    const crest = this.crests(height, from, to, z);
    for (let slot = 0; slot < FOAM_LIVE_PLACES; slot += 1) {
      const o = 4 * slot, p = 5 * slot, r = (4 + C) * slot;
      if (place[o + 3] >= 0) {
        const jumped = before[p + 3] >= 0 && Math.hypot(place[o] - before[p], place[o + 1] - before[p + 1], place[o + 2] - before[p + 2]) > 0.5;
        if (before[p + 3] < 0 || jumped) {
          const at = crest(place[o]);
          born[o] = steps;
          born[o + 1] = move[o + 1];
          born[o + 2] = at ? place[o + 1] - at.crest : Number.NaN;
          born[o + 3] = at ? (place[o + 2] - at.z) * at.way : Number.NaN;
          rise.fill(0, r, r + 4 + C);
          rise.set([steps, move[o + 1], 1, place[o + 1]], r);
        } else {
          if (before[p + 4] <= 0.1) { rise.fill(0, r, r + 4 + C); rise.set([steps - 1, before[p + 4], 0, before[p + 1]], r); }
          for (let c = 0; c < 4; c += 1) { rise[r + 4 + c] += a[o + c]; rise[r + 8 + c] += b[o + c]; }
        }
      }
      before[p] = place[o];
      before[p + 1] = place[o + 1];
      before[p + 2] = place[o + 2];
      before[p + 3] = place[o + 3];
      before[p + 4] = move[o + 1];
    }
  }

  /** The mass's pieces on that stretch, over the metres `SEA_AHEAD` names: a row of `RISE_FIELDS` each. */
  look(height: Height, from: number, to: number, z: number): Float32Array {
    const [place, move, a, b, c, d] = this.now;
    const crest = this.crests(height, from, to, z);
    const rows: number[] = [];
    for (let slot = 0; slot < FOAM_LIVE_PLACES; slot += 1) {
      const o = 4 * slot, r = (4 + C) * slot;
      if (place[o + 3] < 0 || move[o + 3] >= 3) continue;
      const at = crest(place[o]);
      if (!at) continue;
      const ahead = (place[o + 2] - at.z) * at.way;
      if (ahead < SEA_AHEAD.from || ahead > SEA_AHEAD.to) continue;
      const { born, rise } = this;
      rows.push(place[o], place[o + 1], place[o + 2], 0.5 * (move[o + 3] % 1), move[o], move[o + 1], move[o + 2], Math.floor(move[o + 3]),
        born[o] < 0 ? Number.NaN : (this.steps - born[o]) / 60, slot < FOAM_THROWN_PLACES ? 1 : 0, born[o + 1], born[o + 2], born[o + 3],
        place[o + 1] - at.crest, ahead, at.since, c[o] - at.crest, c[o + 1], c[o + 2], c[o + 3], d[o], d[o + 2],
        (this.steps - rise[r]) / 60, rise[r + 1], rise[r + 2], place[o + 1] - rise[r + 3], ...rise.subarray(r + 4, r + 4 + C), ...a.subarray(o, o + 4), ...b.subarray(o, o + 4));
    }
    return new Float32Array(rows);
  }

  /** The water itself: for every quarter metre of crest x, z, which way it runs, the crest's height, seconds since its landing, then its height at each of `SEA_AHEAD`. */
  sea(height: Height, from: number, to: number, z: number): Float32Array {
    const crest = this.crests(height, from, to, z);
    const rows: number[] = [];
    for (let x = from + 0.125; x < to; x += 0.25) {
      const at = crest(x);
      if (!at) continue;
      rows.push(at.x, at.z, at.way, at.crest, at.since);
      for (let n = 0; n <= Math.round((SEA_AHEAD.to - SEA_AHEAD.from) / SEA_AHEAD.step); n += 1) rows.push(height(at.x, at.z + at.way * (SEA_AHEAD.from + n * SEA_AHEAD.step)));
    }
    return new Float32Array(rows);
  }

  private crests(height: Height, from: number, to: number, z: number): (x: number) => (CrownColumn & { since: number }) | undefined {
    const { front, fronts } = this.live.births;
    const step = 0.25;
    const by = new Map<number, CrownColumn & { since: number }>();
    for (const column of crownColumns(this.now[0], this.now[1], front, fronts, height, from, to, z, step)) {
      let since = Number.NaN, near = 0.3;
      for (let o = 0; o < fronts * FOAM_FRONT_STRIDE; o += FOAM_FRONT_STRIDE) {
        const off = Math.abs(front[o + R.x] - column.x) - 0.5 * front[o + R.width] + 10 * Math.abs(front[o + R.z] - column.z);
        if (off < near) { near = off; since = front[o + R.since]; }
      }
      by.set(Math.floor((column.x - from) / step), { ...column, since });
    }
    return (x) => by.get(Math.floor((x - from) / step));
  }
}
