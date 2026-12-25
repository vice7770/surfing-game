/** How stored surfers in about the same state fared on other waves: order 21's measure (`ride-ends/value21.mjs`), on the small base `base-small.mjs` writes. The search ranks its copies by it. It only reads. */
import { readFileSync } from 'node:fs';

/** What a state is made of, and how far apart counts as one step. */
export const SCALE = { throughWater: 0.7, own: 1.5, ownCrest: 0.6, slopeBeach: 4, nose: 20, lean: 6, rate: 30, load: 0.25, pitch: 7, white: 0.5, high: 0.08 } as const;
export type State = Record<keyof typeof SCALE, number>;
const F = Object.keys(SCALE) as (keyof typeof SCALE)[], NF = F.length, UNIT = 200;
interface Base { X: Int16Array; wave: Uint16Array; up: Uint8Array; box: Map<number, Int32Array> }
const key = (a: number, b: number, c: number) => (a + 128) * 65536 + (b + 128) * 256 + (c + 128);

export function openBase(path: string): Base {
  const buf = readFileSync(path), N = buf.readUInt32LE(0), at = (from: number, to: number) => buf.buffer.slice(buf.byteOffset + from, buf.byteOffset + to);
  const x = 4, w = x + 2 * NF * N, u = w + 2 * N, X = new Int16Array(at(x, w)), wave = new Uint16Array(at(w, u)), up = new Uint8Array(at(u, u + N)), lists = new Map<number, number[]>();
  for (let i = 0; i < N; i += 1) { const k = key(Math.round(X[i * NF] / UNIT), Math.round(X[i * NF + 1] / UNIT), Math.round(X[i * NF + 5] / UNIT)); let l = lists.get(k); if (!l) lists.set(k, (l = [])); l.push(i); }
  return { X, wave, up, box: new Map([...lists].map(([k, l]) => [k, Int32Array.from(l)])) };
}
/** On how many waves other than `own` a stored surfer was in about this state, on what share of them one was still up two seconds later, and the mean share of them who were. Wider in steps until there are eight waves. */
export function wayOut(base: Base, state: State, own: number): { waves: number; any: number; mean: number; wide: number } {
  const q = F.map((f) => (state[f] / SCALE[f]) * UNIT), [a, b, c] = [q[0], q[1], q[5]].map((v) => Math.round(v / UNIT));
  let got = { waves: 0, any: 0, mean: 0, wide: 9 };
  for (const [R, most] of [[0.6, 2], [0.75, 2], [0.9, 2], [1.1, 2], [1.6, 3]] as const) {
    const lim = R * R * NF * UNIT * UNIT, cut = most * UNIT, W = new Map<number, [number, number]>();
    for (let i = -most; i <= most; i += 1) for (let j = -most; j <= most; j += 1) for (let k = -most; k <= most; k += 1) {
      const l = base.box.get(key(a + i, b + j, c + k)); if (!l) continue;
      next: for (const m of l) {
        if (base.wave[m] === own) continue;
        let s = 0; for (let f = 0; f < NF; f += 1) { const e = q[f] - base.X[m * NF + f]; if (e > cut || e < -cut) continue next; s += e * e; if (s > lim) continue next; }
        let w = W.get(base.wave[m]); if (!w) W.set(base.wave[m], (w = [0, 0])); w[0] += 1; w[1] += base.up[m];
      }
    }
    let any = 0, mean = 0; for (const [n, u] of W.values()) { if (u) any += 1; mean += u / n; }
    got = { waves: W.size, any: W.size ? any / W.size : 0, mean: W.size ? mean / W.size : 0, wide: R };
    if (W.size >= 8) break;
  }
  return got;
}
