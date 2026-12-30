/**
 * Another address for a surfer who is taken over (30 December 2026). `carry.ts` writes a surfer down whole, with the switches they were built with, so a new ADDRESS alone changes nothing about them. Here two surfers are built fresh, one with the address the ride was kept with
 * (`WAS=<file>`), one with the bench's own (`ADDRESS`); they are read side by side, and what differs between the two is set on the surfer taken over: plain values as they are, a part that only the new one has (`turnForce`, `snapMove`, the board's `steep`) taken from the new one, still unused.
 * The switches are read by today's own list (`scripts/stability-ride.ts`), not by the bench's of 26 December, which has never heard of `wallGlide`, `turnForce`, `snapMove`, `quickHands` and `lying`.
 */
import { readFileSync } from 'node:fs';
import { RideSession } from '../../../../src/physics/RideSession';
import { surfZoneConfigFor } from '../../../../src/game/PhysicalMode';
import { physicalSettingsFor } from '../../../../src/game/SurfConditions';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const TODAY = ((): string[] => { const s = readFileSync('scripts/stability-ride.ts', 'utf8'), a = s.slice(s.indexOf('const RIDER_KEYS = [')); return [...a.slice(0, a.indexOf('] as const')).replace(/\/\/.*$/gm, '').matchAll(/'(\w+)'/g)].map((m) => m[1]); })();
/** The switches of an address, as the game hands them to its surfer. */
export function optionsOf(file: string): Record<string, unknown> {
  const g = globalThis as Any, was = g.location; g.location = { search: readFileSync(file, 'utf8').trim() }; const c = { ...surfZoneConfigFor(physicalSettingsFor('canyon', { swell: 'big', tide: 'mid', wind: 'calm', time: 'midday' } as Any, { stage: 2, compute: 'auto' } as Any), 1, true) } as Any; g.location = was;
  const out: Record<string, unknown> = {}; for (const k of TODAY) if (c[k] !== undefined) out[k] = c[k]; return out;
}
const isObject = (x: unknown): x is Any => x !== null && typeof x === 'object';
/** Parts that both addresses' fresh surfers have and the kept one has not (the bench of December never gave them these switches), equal on both sides: `quickHands` built with 'off' does nothing. */
const missing: string[] = [];
/** Every place where `a` and `b` differ: `put` sets it on `o`, which is built like `a`. */
function walk(o: Any, a: Any, b: Any, path: string, seen: Set<object>, put: boolean, out: string[]): void {
  if (seen.has(b)) return; seen.add(b);
  if (a instanceof Map || a instanceof Set) { const flat = (x: Any): string => JSON.stringify([...x].map((v) => (isObject(v) && !Array.isArray(v) ? 'o' : v))); if (a.size !== b.size || flat(a) !== flat(b)) throw new Error(`a ${a.constructor.name} differs at ${path}`); return; }
  if (Object.getPrototypeOf(a) !== Object.getPrototypeOf(b)) throw new Error(`another kind of thing at ${path}`);
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const x = a[k], y = b[k]; if (Object.is(x, y)) continue; const at = path ? `${path}.${k}` : k;
    if (isObject(x) && isObject(y)) { if (!isObject(o[k])) { const n = out.length; walk(x, x, y, at, seen, false, out); if (out.length > n) throw new Error(`the surfer taken over has nothing at ${at}, and the two addresses differ there`); if (!missing.includes(at)) missing.push(at); continue; } walk(o[k], x, y, at, seen, put, out); continue; }
    if (typeof x === 'function' && typeof y === 'function') continue;
    out.push(`${at}: ${isObject(x) ? x.constructor.name : String(x)} -> ${isObject(y) ? y.constructor.name : String(y)}`); if (put) { o[k] = y; if (isObject(y)) seen.add(y); }
  }
}
let was: Record<string, unknown> | undefined, now: Record<string, unknown> | undefined, told = false;
/** Sets on `s` what this address's surfer has that theirs has not; says once what that is. */
export function readdressed(s: RideSession): string[] {
  const E = process.env; if (!E.WAS) return []; was ??= optionsOf(E.WAS); now ??= optionsOf(E.ADDRESS!);
  const out: string[] = [], shape = (s.board as Any).shape, build = (o: Record<string, unknown>): RideSession => new RideSession({ ...o, shape } as Any); walk(s, build(was), build(now), '', new Set([shape]), true, out);
  if (!told) { told = true; console.log(`the surfer gets the new address: ${out.length ? out.join('; ') : 'nothing differs'}${missing.length ? `; not on the kept surfer, and the same with both addresses: ${missing.join(', ')}` : ''}`); } return out;
}
/** The proof on fresh surfers: one with the old address, switched over, against one built with the new one; and the switched against the old. */
export function proof(): void {
  const E = process.env; was = optionsOf(E.WAS!); now = optionsOf(E.ADDRESS!); const one = new RideSession(was as Any), a: string[] = [], b: string[] = []; walk(one, new RideSession({ ...was, shape: (one.board as Any).shape } as Any), new RideSession({ ...now, shape: (one.board as Any).shape } as Any), '', new Set([(one.board as Any).shape]), true, a);
  const fresh = new RideSession({ ...now, shape: (one.board as Any).shape } as Any); walk(one, one, fresh, '', new Set([(one.board as Any).shape]), false, b); console.log(`differs between the two addresses: ${a.length} places (${a.join('; ') || 'none'}); after the switching over still off from a surfer built with the new address: ${b.length} places${b.length ? ` (${b.slice(0, 6).join('; ')})` : ''}`);
}
