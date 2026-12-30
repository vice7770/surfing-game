/**
 * A whole copy of one object graph into another of the same build (two `SurfZoneRunner`s): every number, array, list and flag of `from`, in full precision, laid into `to` in place, so that what `to`'s own functions hold on to stays theirs.
 * One object of `from` is one object of `to`; functions stay `to`'s own. `fresh`: these keys of the root are not laid over what stands there but built anew, and no function may be met in them, for it could hold the original. `later`: what the root makes for itself at its first use, functions that hold on to it: left out, so `to` makes its own. `same`: what never changes and is shared as it is (a board's shape, whose outline is functions).
 * The kept state of a sea (`encodeSurfZoneState`) is not enough for a ride that has to be the same: it keeps half the digits and leaves out the steep walls, the board's groove and what the sea remembers of its waves.
 */
type Any = any;
export function layOver(from: object, to: object, fresh: readonly string[] = [], same: readonly object[] = [], later: readonly string[] = []): void {
  const made = new Map<object, object>(same.map((s) => [s, s])), used = new Set<object>(same), met: string[] = [];
  const image = (x: Any, y: Any, path: string, anew: boolean): Any => {
    if (typeof x === 'function') { if (typeof y === 'function') return y; met.push(path); return x; }
    if (x === null || typeof x !== 'object') return x;
    const had = made.get(x); if (had) return had;
    if (x === y) { made.set(x, x); used.add(x); return x; }
    if (x instanceof WeakMap || x instanceof WeakSet || x instanceof Promise) return y;
    let o: Any = y !== null && typeof y === 'object' && Object.getPrototypeOf(y) === Object.getPrototypeOf(x) && !used.has(y) ? y : undefined;
    const keep = (v: Any): Any => { made.set(x, v); used.add(v); return v; };
    if (x instanceof ArrayBuffer) { if (o?.byteLength !== x.byteLength) return keep(x.slice(0)); new Uint8Array(o).set(new Uint8Array(x)); return keep(o); }
    if (ArrayBuffer.isView(x)) {
      if (o && o.length === (x as Any).length) { o.set(x); return keep(o); }
      return keep(new (x.constructor as Any)(image(x.buffer, undefined, `${path}.buffer`, anew), x.byteOffset, (x as Any).length));
    }
    if (x instanceof Map) { const was = o ? new Map(o) : new Map(); o ??= new Map(); keep(o); o.clear(); for (const [k, v] of x) o.set(image(k, undefined, `${path}(key)`, anew), image(v, was.get(k), `${path}(${String(k)})`, anew)); return o; }
    if (x instanceof Set) { o ??= new Set(); keep(o); o.clear(); for (const v of x) o.add(image(v, undefined, `${path}(set)`, anew)); return o; }
    if (!o) { o = Array.isArray(x) ? new Array(x.length) : Object.create(Object.getPrototypeOf(x)); }
    keep(o); if (Array.isArray(x)) o.length = x.length;
    for (const k of Reflect.ownKeys(o)) if (!(Array.isArray(o) && k === 'length') && !Object.prototype.hasOwnProperty.call(x, k) && typeof o[k] !== 'function') delete o[k];
    for (const k of Reflect.ownKeys(x)) {
      if (Array.isArray(x) && k === 'length') continue;
      const d = Object.getOwnPropertyDescriptor(x, k)!; if (d.get || d.set) continue;
      if (path === '' && later.includes(String(k))) { o[k] = undefined; continue; }
      const name = `${path}.${String(k)}`, begun = path === '' && fresh.includes(String(k)), v = image(d.value, begun ? undefined : o[k], name, anew || begun);
      const own = Object.getOwnPropertyDescriptor(o, k);
      if (!own) Object.defineProperty(o, k, { ...d, value: v }); else if (own.value !== v && !(Number.isNaN(v) && Number.isNaN(own.value))) { if (!own.writable) throw new Error(`copy: ${name} can't be written`); o[k] = v; }
    }
    return o;
  };
  image(from, to, '', false);
  if (met.length) throw new Error(`copy: functions at ${met.slice(0, 40).join(', ')}`);
}
