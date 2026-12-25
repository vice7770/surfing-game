/**
 * A copy of a surfer as they are now: the same classes, every number their own. Every surfer of one wave and one start paddles in the same way, so one paddles and the others are copied from them as they stand.
 * Shared, not copied: functions, and what is named in `shared` (the water). `check` in the bench says whether a copy rides exactly as the one it was copied from.
 */
export function fork<T>(root: T, shared: Set<unknown> = new Set()): T {
  const seen = new Map<object, object>(), buffers = new Map<ArrayBufferLike, ArrayBuffer>();
  const buffer = (b: ArrayBufferLike): ArrayBuffer => { let c = buffers.get(b); if (!c) { c = (b as ArrayBuffer).slice(0); buffers.set(b, c); } return c; };
  const copy = (v: any): any => {
    if (v === null || typeof v !== 'object' || shared.has(v)) return v;
    const had = seen.get(v); if (had) return had;
    if (ArrayBuffer.isView(v)) { const w = v as any, out = new w.constructor(buffer(w.buffer), w.byteOffset, w.length ?? w.byteLength); seen.set(v, out); return out; }
    if (v instanceof ArrayBuffer) return buffer(v);
    if (v instanceof Map) { const out = new Map(); seen.set(v, out); for (const [k, x] of v) out.set(copy(k), copy(x)); return out; }
    if (v instanceof Set) { const out = new Set(); seen.set(v, out); for (const x of v) out.add(copy(x)); return out; }
    if (v instanceof WeakMap || v instanceof WeakSet || v instanceof Promise) throw new Error('fork: something that cannot be copied');
    const out: any = Array.isArray(v) ? new Array(v.length) : Object.create(Object.getPrototypeOf(v)); seen.set(v, out);
    for (const key of Reflect.ownKeys(v)) { if (Array.isArray(v) && key === 'length') continue; const d = Object.getOwnPropertyDescriptor(v, key)!; if ('value' in d) d.value = copy(d.value); Object.defineProperty(out, key, d); }
    return out;
  };
  return copy(root);
}
