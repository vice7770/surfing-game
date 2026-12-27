/**
 * A surfer on their board, written down whole and set down again in another program to the last digit (order 28): every object that hangs together with a `RideSession`, its own values, arrays and typed arrays. `forkOf` (`scripts/rider-copy.ts` of
 * `claude/move-timing`) copies the same way inside one program. What is named in `shared` (the water, the board's shape) is only named and found again by that name. Classes are found again in a surfer of the same kind that stands ready (`like`).
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
/** A number that JSON has no word for (`n`), nothing (`u`), another object (`r`), something shared (`s`). */
type Value = number | string | boolean | null | { n: string } | { u: 1 } | { r: number } | { s: string };
/** One object: its class; its own values (`f`), an array's (`a`), a buffer's bytes (`b`), a view's buffer, beginning and length (`v`), a set's (`e`) or a map's (`m`). */
interface Node { c: string; f?: [string, Value][]; a?: Value[]; b?: string; v?: [number, number, number]; e?: Value[]; m?: [Value, Value][] }
export interface Packed { nodes: Node[] }

export function pack(root: object, shared: Record<string, object>): Packed {
  const nodes: Node[] = [], ids = new Map<object, number>(), names = new Map<object, string>(Object.entries(shared).map(([k, o]) => [o, k])), left: [object, string][] = [];
  const idOf = (o: object, path: string): number => { let id = ids.get(o); if (id === undefined) { id = nodes.length; ids.set(o, id); nodes.push({ c: '' }); left.push([o, path]); } return id; };
  const value = (v: Any, path: string): Value => {
    if (typeof v === 'function') throw new Error(`a function at ${path}`);
    if (v === undefined) return { u: 1 }; if (typeof v === 'number') return Number.isFinite(v) && !Object.is(v, -0) ? v : { n: Object.is(v, -0) ? '-0' : String(v) };
    if (v === null || typeof v !== 'object') return v; const name = names.get(v); return name === undefined ? { r: idOf(v, path) } : { s: name };
  };
  idOf(root, '');
  while (left.length) {
    const [o, path] = left.pop()!, node = nodes[ids.get(o)!], x = o as Any; node.c = Object.getPrototypeOf(o)?.constructor?.name ?? 'null';
    if (o instanceof ArrayBuffer) node.b = Buffer.from(o).toString('base64');
    else if (ArrayBuffer.isView(o)) node.v = [idOf(o.buffer, `${path}.buffer`), o.byteOffset, x.length];
    else if (Array.isArray(o)) node.a = Array.from(o, (v, i) => value(v, `${path}[${i}]`));
    else if (o instanceof Set) node.e = [...o].map((v) => value(v, `${path}(set)`));
    else if (o instanceof Map) node.m = [...o].map(([k, v]) => [value(k, `${path}(key)`), value(v, `${path}(${String(k)})`)]);
    else if (o instanceof WeakMap || o instanceof WeakSet || o instanceof Date || o instanceof Promise) throw new Error(`a ${node.c} at ${path}`);
    else node.f = Reflect.ownKeys(o).map((k) => { const d = Object.getOwnPropertyDescriptor(o, k)!; if (typeof k !== 'string' || d.get || d.set || !d.writable || !d.enumerable) throw new Error(`an unusual value at ${path}.${String(k)}`); return [k, value(d.value, `${path}.${k}`)]; });
  }
  return { nodes };
}

/** Every class that hangs on `like`, by its name; two of one name are not told apart, so they are refused where one is needed. */
function classesOf(like: object[]): Map<string, object | null> {
  const found = new Map<string, object | null>(), seen = new Set<object>(like), left = [...like];
  while (left.length) {
    const o = left.pop()!, p = Object.getPrototypeOf(o) as object | null, name = p?.constructor?.name ?? 'null'; if (p) { const had = found.get(name); found.set(name, had === undefined || had === p ? p : null); }
    if (ArrayBuffer.isView(o) || o instanceof ArrayBuffer) continue; const inside: Any[] = o instanceof Set ? [...o] : o instanceof Map ? [...o].flat() : Reflect.ownKeys(o).map((k) => Object.getOwnPropertyDescriptor(o, k)!.value); for (const v of inside) if (v !== null && typeof v === 'object' && !seen.has(v)) { seen.add(v); left.push(v); }
  }
  return found;
}
export function unpack<T extends object>({ nodes }: Packed, shared: Record<string, object>, like: object[]): T {
  const classes = classesOf(like), views: Record<string, Any> = { Float64Array, Float32Array, Int32Array, Uint32Array, Uint8Array, Int8Array, Int16Array, Uint16Array }, made = new Array<object>(nodes.length);
  nodes.forEach((n, i) => { if (n.b !== undefined) { const b = Buffer.from(n.b, 'base64'), into = new ArrayBuffer(b.length); new Uint8Array(into).set(b); made[i] = into; } });
  nodes.forEach((n, i) => {
    if (n.b !== undefined) return; if (n.v) { made[i] = new views[n.c](made[n.v[0]], n.v[1], n.v[2]); return; } if (n.a) { made[i] = []; return; } if (n.e) { made[i] = new Set(); return; } if (n.m) { made[i] = new Map(); return; }
    if (n.c === 'Object') { made[i] = {}; return; } if (n.c === 'null') { made[i] = Object.create(null); return; } const p = classes.get(n.c); if (!p) throw new Error(p === null ? `two classes are called ${n.c}` : `no ${n.c} to be found`); made[i] = Object.create(p);
  });
  const value = (v: Value): Any => { if (v === null || typeof v !== 'object') return v; if ('u' in v) return undefined; if ('n' in v) return Number(v.n); if ('r' in v) return made[v.r]; const o = shared[v.s]; if (!o) throw new Error(`nothing is called ${v.s}`); return o; };
  nodes.forEach((n, i) => { const o = made[i] as Any; if (n.f) for (const [k, v] of n.f) o[k] = value(v); else if (n.a) n.a.forEach((v) => o.push(value(v))); else if (n.e) n.e.forEach((v) => o.add(value(v))); else if (n.m) n.m.forEach(([k, v]) => o.set(value(k), value(v))); });
  return made[0] as T;
}
