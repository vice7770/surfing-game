/**
 * A copy of a rider in the middle of a ride (made on `claude/stand-depth`, `docs/research/stability/recorded-sea/fork.ts`). Every drive and every balance setting rides the same
 * approach: the paddle, the catch and the pop-up's order come before anything they change. So one rider paddles in, and at the
 * step the pop-up is asked each ride goes on from a copy of it.
 *
 * The copy is the whole object graph: own properties copied, prototypes kept, two references to one object still one object,
 * typed arrays over one buffer still over one buffer. What is named in `shared` stays the one object: the sea, and the board's shape,
 * which never changes and holds its outline as functions. The copy is refused if it meets a function anywhere else, because that could
 * hold the original.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;

/** `bare`: a function an object carries as its own (a policy's `tick` in place of the controller's) is left out of the copy, which then has its class's: for a copy that is told its commands. */
export function forkOf<T extends object>(root: T, shared: readonly object[] = [], bare = false): T {
  const made = new Map<object, object>(shared.map((s) => [s, s]));
  const copy = (v: Any, path: string): Any => {
    if (typeof v === 'function') throw new Error(`fork: a function at ${path}`);
    if (v === null || typeof v !== 'object') return v;
    const had = made.get(v);
    if (had) return had;
    if (v instanceof ArrayBuffer) { const b = v.slice(0); made.set(v, b); return b; }
    if (ArrayBuffer.isView(v)) {
      const b = copy(v.buffer, `${path}.buffer`) as ArrayBuffer;
      const view = new (v.constructor as Any)(b, v.byteOffset, (v as Any).length);
      made.set(v, view);
      return view;
    }
    if (v instanceof Map) { const m = new Map(); made.set(v, m); for (const [k, x] of v) m.set(copy(k, `${path}(key)`), copy(x, `${path}(${String(k)})`)); return m; }
    if (v instanceof Set) { const m = new Set(); made.set(v, m); for (const x of v) m.add(copy(x, `${path}(set)`)); return m; }
    if (v instanceof WeakMap || v instanceof WeakSet || v instanceof Date || v instanceof Promise) throw new Error(`fork: a ${v.constructor.name} at ${path}`);
    const o: Any = Array.isArray(v) ? new Array(v.length) : Object.create(Object.getPrototypeOf(v));
    made.set(v, o);
    for (const k of Reflect.ownKeys(v)) {
      if (Array.isArray(v) && k === 'length') continue;
      const d = Object.getOwnPropertyDescriptor(v, k)!;
      if (d.get || d.set) throw new Error(`fork: an accessor at ${path}.${String(k)}`);
      if (bare && typeof d.value === 'function') continue;
      if (d.writable && d.enumerable && d.configurable) o[k] = copy(d.value, `${path}.${String(k)}`);
      else Object.defineProperty(o, k, { ...d, value: copy(d.value, `${path}.${String(k)}`) });
    }
    return o;
  };
  return copy(root, '') as T;
}
