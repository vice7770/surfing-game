/**
 * Dev only: keeps a ride as it is at a moment and puts it back, so that many ways on can be tried from the same moment. Everything reachable from `roots` is kept: each object's own values, each array and each typed
 * array, by their contents; what is in `leave` (the wave, the board's shape) never changes in a ride and is left out. Putting it back writes into the same objects, so everything that points at them still does.
 */
type Thing = Record<string, unknown>;
export interface Kept { objects: [Thing, string[], unknown[]][]; arrays: [unknown[], unknown[]][]; numbers: [Float64Array, Float64Array][]; sets: [Set<unknown> | Map<unknown, unknown>, unknown[]][] }

export function keep(roots: object[], leave: ReadonlySet<object>): Kept {
  const kept: Kept = { objects: [], arrays: [], numbers: [], sets: [] }, seen = new Set<object>(leave), stack: object[] = [];
  const add = (x: unknown): void => { if (x !== null && typeof x === 'object' && !seen.has(x)) { seen.add(x); stack.push(x); } };
  roots.forEach(add);
  while (stack.length) {
    const x = stack.pop()!;
    if (ArrayBuffer.isView(x)) kept.numbers.push([x as Float64Array, (x as Float64Array).slice()]);
    else if (Array.isArray(x)) { kept.arrays.push([x, x.slice()]); if (x.length < 64 || x.some((v) => v !== null && typeof v === 'object')) x.forEach(add); }
    else if (x instanceof Set) { kept.sets.push([x, [...x]]); x.forEach(add); }
    else if (x instanceof Map) { kept.sets.push([x, [...x]]); x.forEach((v, k) => { add(v); add(k); }); }
    else {
      const names = Object.keys(x), values = names.map((k) => (x as Thing)[k]);
      kept.objects.push([x as Thing, names, values]);
      values.forEach(add);
    }
  }
  return kept;
}

export function putBack(kept: Kept): void {
  for (const [x, names, values] of kept.objects) for (let i = 0; i < names.length; i += 1) if (x[names[i]] !== values[i]) x[names[i]] = values[i];
  for (const [x, was] of kept.arrays) { x.length = was.length; for (let i = 0; i < was.length; i += 1) x[i] = was[i]; }
  for (const [x, was] of kept.numbers) x.set(was);
  for (const [x, was] of kept.sets) { x.clear(); if (x instanceof Set) for (const v of was) x.add(v); else for (const [k, v] of was as [unknown, unknown][]) x.set(k, v); }
}
