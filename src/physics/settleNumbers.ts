/**
 * Tells the browser's engine once that the numbers of these objects, and of all they hold, are fractions. No value changes.
 *
 * A field made with a whole number (a speed of 0, a share of 1) is stored as one until a fraction is written to it, and that change makes the engine throw away all code it has compiled
 * for that kind of object. Some 350 of the surfer's fields changed like that, one after another, in the first steps of a ride: its code was compiled again and again, and those
 * steps took three times as long as later ones (`docs/research/m1-30fps-2026-12-25/STANDING-COST.md`). One object of a kind settles it for all that are made after it.
 */
export function settleNumbers(...roots: object[]): void {
  const been = new Set<object>(), todo: unknown[] = roots;
  while (todo.length > 0) {
    const at = todo.pop() as Record<string, unknown>;
    if (!at || typeof at !== 'object' || been.has(at) || ArrayBuffer.isView(at) || at instanceof Map || at instanceof Set) continue;
    been.add(at);
    if (Array.isArray(at)) {
      for (const each of at) if (each && typeof each === 'object') todo.push(each);
      continue;
    }
    for (const key of Object.keys(at)) {
      const field = Object.getOwnPropertyDescriptor(at, key)!, { value } = field;
      if (value && typeof value === 'object') todo.push(value);
      else if (field.writable && typeof value === 'number' && Number.isInteger(value)) {
        at[key] = 0.5;
        at[key] = value;
      }
    }
  }
}
