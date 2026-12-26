/**
 * Helpers of a walk (`walk.ts`): the same program once more, as processes of their own, that each measure their share of the rules and ride their share of the tries. A round of mending takes a third of the time with two of them, and to the
 * last digit the same comes out. The walk and its helpers speak through named pipes, one question and one answer at a time; a helper ends when the walk does.
 *   mkfifo <base>.1.to <base>.1.from …; CREW=<base> HELPER=1 node walk.mjs & …; CREW=<base> CREWS=2 node walk.mjs
 */
import { openSync, readSync, writeSync } from 'node:fs';
import { deserialize, serialize } from 'node:v8';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;
const lines: { to: number; from: number }[] = [], MOST = 1 << 20;
function send(fd: number, x: unknown): void { const body = serialize(x), head = Buffer.alloc(8); head.writeDoubleLE(body.length); for (const b of [head, body]) for (let o = 0; o < b.length;) o += writeSync(fd, b, o, Math.min(b.length - o, MOST)); }
function take(fd: number): Any {
  const read = (n: number): Buffer | undefined => { const b = Buffer.allocUnsafe(n); for (let o = 0; o < n;) { const k = readSync(fd, b, o, Math.min(n - o, MOST), null); if (!k) return undefined; o += k; } return b; };
  const head = read(8), body = head && read(head.readDoubleLE()); return body && deserialize(body);
}
/** Opens the lines to `n` helpers (they have to be running). */
export function callHelpers(base: string, n: number): void { for (let i = 1; i <= n; i += 1) lines.push({ to: openSync(`${base}.${i}.to`, 'w'), from: openSync(`${base}.${i}.from`, 'r') }); }
/** How many there are; none in a program that called none, and in a helper itself. */
export const helped = (): number => lines.length;
/** Does something without them, while they are at work of their own. */
export function alone<T>(act: () => T): T { const all = lines.splice(0); try { return act(); } finally { lines.push(...all); } }
/** A question to helper `i` (from 1 on); its answer has to be taken before the next one. */
export const ask = (i: number, x: unknown): void => send(lines[i - 1].to, x);
export function answerOf(i: number): Any { const x = take(lines[i - 1].from); if (!x || x.error) throw new Error(`helper ${i}: ${x?.error ?? 'gone'}`); return x.value; }
/** What a helper does: one question after the other until the walk is gone. */
export function help(base: string, i: number, handle: (x: Any) => unknown): void {
  const to = openSync(`${base}.${i}.to`, 'r'), from = openSync(`${base}.${i}.from`, 'w');
  for (;;) { const x = take(to); if (x === undefined) return; let y: Any; try { y = { value: handle(x) }; } catch (e) { y = { error: String((e as Error).stack) }; } send(from, y); }
}
