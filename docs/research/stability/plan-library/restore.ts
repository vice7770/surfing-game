/**
 * **3.6x: the complete restore** (README §0.16). `SurfZoneSimulation.importState` hands a sea over between players and
 * leaves out what a joining player does not need (the turbulence, the surf meter, caches, the solver's working arrays),
 * which on `big:s1:w5` changed the sea the riders feel. A probe that replays one sea many times needs it exact, so this
 * records, by path from the given roots, every typed array, every number and boolean, and every array of plain values
 * or plain objects, and writes them all back after `importState` has rebuilt the structures (the lip's parcels, the
 * fronts, the lenses). Read and write only: it adds nothing to the game, and the diagnosis (`diag.ts`) checks that every
 * recorded value of the restored sea then steps on as the continuous one does.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
interface Leaf { path: string; kind: 'typed' | 'scalar' | 'plain'; value: unknown }

const isPlain = (v: unknown): boolean => {
  if (v === null || typeof v !== 'object') return typeof v !== 'function';
  if (Array.isArray(v)) return v.every(isPlain);
  const proto = Object.getPrototypeOf(v);
  return (proto === Object.prototype || proto === null) && Object.values(v as object).every(isPlain);
};

/** Every leaf reachable from the roots, by its first path, with the object that holds it. */
function leaves(roots: Record<string, unknown>, copy: boolean): Map<string, { owner: Any; key: string | number; leaf: Leaf }> {
  const seen = new WeakSet<object>();
  const out = new Map<string, { owner: Any; key: string | number; leaf: Leaf }>();
  const visit = (o: Any, path: string, depth: number): void => {
    if (o === null || typeof o !== 'object' || seen.has(o) || depth > 60) return;
    seen.add(o);
    if (o instanceof Map) { let i = 0; for (const [, v] of o) { at(o, `${path}<map${i}>`, i, v, depth, true); i += 1; } return; }
    if (o instanceof Set) { let i = 0; for (const v of o) { visit(v, `${path}<set${i}>`, depth + 1); i += 1; } return; }
    const array = Array.isArray(o);
    for (const key of Object.getOwnPropertyNames(o)) {
      if (array && key === 'length') continue;
      const desc = Object.getOwnPropertyDescriptor(o, key);
      if (!desc || !('value' in desc)) continue;
      at(o, `${path}.${key}`, key, desc.value, depth, false);
    }
  };
  const at = (owner: Any, path: string, key: string | number, v: unknown, depth: number, inMap: boolean): void => {
    if (typeof v === 'number' || typeof v === 'boolean') { if (!inMap) out.set(path, { owner, key, leaf: { path, kind: 'scalar', value: v } }); return; }
    if (v === null || typeof v !== 'object') return;
    if (ArrayBuffer.isView(v)) {
      if (seen.has(v)) return;
      seen.add(v);
      out.set(path, { owner, key, leaf: { path, kind: 'typed', value: copy ? (v as unknown as Float64Array).slice() : v } });
      return;
    }
    if (Array.isArray(v) && !seen.has(v) && v.length > 0 && v.every((x) => x !== null && typeof x === 'object' && !ArrayBuffer.isView(x)) && isPlain(v)) {
      seen.add(v);
      out.set(path, { owner, key, leaf: { path, kind: 'plain', value: copy ? structuredClone(v) : v } });
      return;
    }
    visit(v, path, depth + 1);
  };
  for (const [name, root] of Object.entries(roots)) visit(root, name, 0);
  return out;
}

export interface Recorded { leaves: Leaf[] }
export function record(roots: Record<string, unknown>): Recorded {
  return { leaves: [...leaves(roots, true).values()].map((x) => x.leaf) };
}

/** Writes every recorded value back where its path holds the same kind; returns what it wrote and what it could not. */
export function restore(roots: Record<string, unknown>, rec: Recorded): { wrote: number; same: number; missing: string[] } {
  const now = leaves(roots, false);
  let wrote = 0, same = 0;
  const missing: string[] = [];
  for (const l of rec.leaves) {
    const cur = now.get(l.path);
    if (l.kind === 'plain') {
      // An array of plain objects the import emptied or replaced (the surf meter's waves): its contents put back.
      const owner = cur?.owner ?? null;
      const target = cur ? (cur.leaf.value as unknown[]) : null;
      if (target && Array.isArray(target)) { target.length = 0; target.push(...structuredClone(l.value as unknown[])); wrote += 1; continue; }
      // The path may now hold an empty array (walked as an object with no leaves): find it from the parent path.
      const parent = resolveParent(roots, l.path);
      if (parent && Array.isArray(parent.obj[parent.key])) { const arr = parent.obj[parent.key] as unknown[]; arr.length = 0; arr.push(...structuredClone(l.value as unknown[])); wrote += 1; continue; }
      void owner;
      missing.push(l.path);
      continue;
    }
    if (!cur || cur.leaf.kind !== l.kind) { missing.push(l.path); continue; }
    if (l.kind === 'typed') {
      const dst = cur.leaf.value as Float64Array, src = l.value as Float64Array;
      if (dst.length !== src.length || dst.constructor !== src.constructor) { missing.push(l.path); continue; }
      dst.set(src); wrote += 1;
    } else if (cur.owner[cur.key] !== l.value) {
      try { cur.owner[cur.key] = l.value; wrote += 1; } catch { missing.push(l.path); }
    } else same += 1;
  }
  return { wrote, same, missing };
}

/** The object and key a recorded path names, walking the roots by the path's own steps (plain property paths only). */
function resolveParent(roots: Record<string, unknown>, path: string): { obj: Any; key: string } | null {
  const parts = path.split('.');
  let o: Any = roots[parts[0]];
  for (let i = 1; i < parts.length - 1; i += 1) {
    if (o === null || typeof o !== 'object' || parts[i].includes('<')) return null;
    o = o[parts[i]];
  }
  return o !== null && typeof o === 'object' ? { obj: o, key: parts[parts.length - 1] } : null;
}
