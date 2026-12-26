import { SEA_KERNELS } from './seaKernelsWasm';

/**
 * The functions of seaKernels.c; every pointer is a byte offset in the memory (`SeaFields.at`), 0 for an array left out. One with a
 * question mark is newer than the module may be (`seaKernelsWasm.ts`): its caller asks for it, and has another way.
 */
export interface SeaKernels {
  positive(values: number, n: number, out: number): number;
  snapshot_cells(nx: number, nz: number, h: number, qx: number, qz: number, dense: number, residual: number, air: number, plume: number,
    age: number, shoulder: number, airFoam: number, u: number, w: number, cover: number, fraction: number, held: number): void;
  snapshot_nodes(from: number, to: number, nodes: number, nx: number, columns: number, columnWeights: number, rows: number, rowWeights: number,
    held: number, h: number, bed: number, u: number, w: number, cover: number, fraction: number, plume: number,
    surface: number, flow: number, aeration: number): void;
  foam_row(iz: number, nx: number, nz: number, dt: number, dx: number, xs: number, zs: number, h: number, qx: number, qz: number, drift: number,
    dense: number, residual: number, source: number, keepDense: number, keepLace: number, laceShare: number, trace: number,
    indices: number, values: number, nextDense: number, nextResidual: number): void;
  foam_sweep?(nx: number, nz: number, dt: number, dx: number, xs: number, zs: number, h: number, qx: number, qz: number, drift: number,
    dense: number, residual: number, source: number, keepDense: number, keepLace: number, laceShare: number, trace: number,
    held: number, spans: number, nextDense: number, nextResidual: number): void;
  air_row(iz: number, nx: number, nz: number, dt: number, dx: number, xs: number, zs: number, h: number, qx: number, qz: number,
    indices: number, values: number, air: number, plume: number, turbulence: number, stirred: number,
    fade: number, sink: number, minDepth: number, peak: number, trace: number, nextAir: number, nextPlume: number, nextTurbulence: number): void;
  air_sweep?(nx: number, nz: number, dt: number, dx: number, xs: number, zs: number, h: number, qx: number, qz: number,
    air: number, plume: number, turbulence: number, stirred: number, fade: number, sink: number, minDepth: number, peak: number, trace: number,
    held: number, spans: number, nextAir: number, nextPlume: number, nextTurbulence: number): void;
  row_reach(nx: number, h: number, qx: number, qz: number, out: number): number;
  row_drift(nx: number, h: number, drift: number, dt: number): number;
  field_rows(nx: number, nz: number, a: number, b: number, c: number, prefix: number): void;
  max_rate(nx: number, nz: number, h: number, qx: number, qz: number, dz: number, dx: number, gravity: number, dryDepth: number): number;
  count_breaking(n: number, h: number, strength: number, least: number, out: number): void;
}

/** Fields of the solver's size the memory has room for: today's sea has about 30, and its scratch is small. */
const ROOM = 40;
const PAGE = 65536;

let compiled: WebAssembly.Module | undefined | null;
/** The module, compiled once; none where there is no WebAssembly SIMD. */
function seaModule(): WebAssembly.Module | undefined {
  if (compiled === undefined) {
    try {
      compiled = new WebAssembly.Module(Uint8Array.from(atob(SEA_KERNELS), (c) => c.charCodeAt(0)));
    } catch {
      compiled = null;
    }
  }
  return compiled ?? undefined;
}

/**
 * One sea's fields, side by side in one WebAssembly memory, so its widest loops can run on them in place
 * (docs/research/sea-step-2026-12-24): plain Float64Arrays to every reader and writer. The memory never grows, as growing
 * would cut the arrays loose; an array it has no room for is an ordinary one, and `at` then says so.
 */
export class SeaFields {
  readonly kernels: SeaKernels;
  /** How often each stage has run on the kernels rather than in JavaScript, for the checks that compare the two. */
  readonly ran = { water: 0, foam: 0, air: 0, snapshot: 0 };
  private readonly buffer: ArrayBuffer;
  private next = 64;

  private constructor(module: WebAssembly.Module, cells: number) {
    const pages = Math.ceil((ROOM * cells * 8) / PAGE) + 16;
    const memory = new WebAssembly.Memory({ initial: pages, maximum: pages });
    this.buffer = memory.buffer;
    this.kernels = new WebAssembly.Instance(module, { env: { __linear_memory: memory }, js: { exp: Math.exp } }).exports as unknown as SeaKernels;
  }

  /** The memory for a sea of `cells` cells, or none where it can't be had: the sea then runs its loops in JavaScript. */
  static for(cells: number): SeaFields | undefined {
    const module = seaModule();
    if (!module) return undefined;
    try {
      return new SeaFields(module, cells);
    } catch {
      return undefined;
    }
  }

  private place(bytes: number): number {
    const at = this.next;
    if (at + bytes > this.buffer.byteLength) return -1;
    this.next = Math.ceil((at + bytes) / 64) * 64;
    return at;
  }

  f64(length: number): Float64Array {
    const at = this.place(length * 8);
    return at < 0 ? new Float64Array(length) : new Float64Array(this.buffer, at, length);
  }

  f32(length: number): Float32Array {
    const at = this.place(length * 4);
    return at < 0 ? new Float32Array(length) : new Float32Array(this.buffer, at, length);
  }

  i32(length: number): Int32Array {
    const at = this.place(length * 4);
    return at < 0 ? new Int32Array(length) : new Int32Array(this.buffer, at, length);
  }

  u32(length: number): Uint32Array {
    const at = this.place(length * 4);
    return at < 0 ? new Uint32Array(length) : new Uint32Array(this.buffer, at, length);
  }

  u8(length: number): Uint8Array {
    const at = this.place(length);
    return at < 0 ? new Uint8Array(length) : new Uint8Array(this.buffer, at, length);
  }

  /** Whether all of these lie in the memory. */
  hold(...arrays: ArrayBufferView[]): boolean {
    for (const array of arrays) if (array.buffer !== this.buffer) return false;
    return true;
  }

  /** Whether none of these lies in the memory and no two of them share a byte: they can then be written in any order. */
  apart(...arrays: ArrayBufferView[]): boolean {
    for (let k = 0; k < arrays.length; k += 1) {
      const a = arrays[k];
      if (a.buffer === this.buffer) return false;
      for (let m = 0; m < k; m += 1) {
        const b = arrays[m];
        if (a.buffer === b.buffer && a.byteOffset < b.byteOffset + b.byteLength && b.byteOffset < a.byteOffset + a.byteLength) return false;
      }
    }
    return true;
  }
}
