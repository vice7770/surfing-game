/**
 * The foam layer's own state, every step (the foam-steps round): what `SpillingRoller.writeTable` reads, so a change to it can
 * be ridden on the recorded seas without stepping them. `LensLogger` writes it from a live sea; `LensReplay` puts it into a
 * roller and has the game's own `writeTable` make the table.
 */
import { closeSync, mkdirSync, openSync, readFileSync, readSync, writeFileSync, writeSync } from 'node:fs';
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const FIELDS = ['state', 'wave', 'birth', 'travel', 'hold', 'scale', 'speed', 'length', 'crest', 'height', 'troughDepth', 'froude2', 'found', 'toe', 'strength', 'dryToe', 'normalX', 'normalZ'] as const;
export const LENS_FIELDS = [...FIELDS, 'live', 'reached', 'joined'];
const W = FIELDS.length + 4; // index, the fields, has a front wave, reached, joinedAt
export class LensLogger {
  private readonly fd: number; private at = 0; private readonly frames: [number, number, number][] = [];
  constructor(private readonly sim: Any, private readonly path: string) { mkdirSync(path.replace(/\/[^/]*$/, ''), { recursive: true }); this.fd = openSync(`${path}.bin`, 'w'); }
  frame(): void {
    const r = this.sim.roller as Any, nx = this.sim.solver.nx as number;
    const waves = new Map<number, Any>(); for (const w of this.sim.spilling.waves) waves.set(w.id, w);
    const rows: number[] = [];
    for (let i = 0; i < r.state.length; i += 1) {
      if (r.state[i] === 0) continue;
      rows.push(i); for (const f of FIELDS) rows.push(r[f][i]);
      const w = waves.get(r.wave[i]); rows.push(w ? 1 : 0, w ? w.reached[i % nx] : NaN, w ? w.joinedAt[i % nx] : NaN);
    }
    const b = new Float64Array(rows);
    let left = b.byteLength, from = 0;
    while (left > 0) { const n = writeSync(this.fd, new Uint8Array(b.buffer, from, left)); from += n; left -= n; }
    this.frames.push([this.sim.solver.time, this.at, rows.length / W]); this.at += b.byteLength;
  }
  close(): void { closeSync(this.fd); writeFileSync(`${this.path}.json`, JSON.stringify({ nx: this.sim.solver.nx, frames: this.frames })); }
}
export interface LensRow { index: number; column: number; [k: string]: number }
export class LensReplay {
  readonly frames: [number, number, number][]; private readonly fd: number; private readonly byTime = new Map<number, number>();
  constructor(path: string) { this.frames = JSON.parse(readFileSync(`${path}.json`, 'utf8')).frames; this.fd = openSync(`${path}.bin`, 'r'); this.frames.forEach((f, i) => this.byTime.set(f[0], i)); }
  at(time: number): number { const i = this.byTime.get(time); if (i === undefined) throw new Error(`no lens frame at ${time}`); return i; }
  has(time: number): boolean { return this.byTime.has(time); }
  /** Put frame `i` into `r` (a roller of the same grid) and run its own table. */
  apply(i: number, r: Any, nx: number, frontOptions: Any, dt: number, breakerDepth: number): void {
    const [time, at, n] = this.frames[i];
    const b = new Float64Array(n * W); let got = 0;
    while (got < b.byteLength) { const k = readSync(this.fd, new Uint8Array(b.buffer, got), 0, b.byteLength - got, at + got); if (!(k > 0)) throw new Error('ends early'); got += k; }
    r.state.fill(0); r.wave.fill(-1);
    const waves = new Map<number, Any>();
    for (let k = 0; k < n; k += 1) {
      const o = k * W, lens = b[o];
      FIELDS.forEach((f, j) => { r[f][lens] = b[o + 1 + j]; });
      if (b[o + 1 + FIELDS.length] === 1) {
        const id = r.wave[lens] as number; let w = waves.get(id);
        if (!w) { w = { id, reached: new Float64Array(nx).fill(NaN), joinedAt: new Float64Array(nx).fill(NaN) }; waves.set(id, w); }
        w.reached[lens % nx] = b[o + 2 + FIELDS.length]; w.joinedAt[lens % nx] = b[o + 3 + FIELDS.length];
      }
    }
    const first = Math.min(nx, Math.max(0, r.options.edgeColumns));
    r.writeTable(time, { options: frontOptions, waves: [...waves.values()] }, first, nx - first, dt, breakerDepth);
  }
  close(): void { closeSync(this.fd); }
}
