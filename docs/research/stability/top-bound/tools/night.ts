/**
 * New waves for another computer, one file and nothing else needed (README, "New waves"): one sea of the game is stepped twice (when the usual surfer stands on each wave, `record.ts`; the waves at the reef kept in a tape, `reef.ts`), then on each
 * of its first WAVES waves every hand of a grid rides alone from three places, and where it arrives fast and well pointed the movements of SET ride it with the hand's misses alone (`top.ts`, do 'night'). A line a low turn into OUT; the tapes go away at the end.
 * Env: ADDRESS, KEYS (`scripts/stability-ride.ts`), SET (movements, as `cross.py` takes them), SWELL, SEED, OUT, WAVES (3), TRIES (16), and for a trial STICKS, HELDS, PUSHES, STANCES, ALONGS.
 */
import { spawnSync } from 'node:child_process';
import { appendFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const E = process.env;
if (E.PART === 'stands') await import('../../turn-force/tools/record');
else if (E.PART === 'reef') await import('../../wall-glide/tools/reef');
else if (E.PART === 'rides') await import('./top');
else {
  const OUT = resolve(E.OUT!), W = `${OUT}.work`, began = Date.now(), say = (o: unknown): void => appendFileSync(OUT, `${JSON.stringify(o)}\n`), lines = (f: string): any[] => readFileSync(f, 'utf8').split('\n').filter(Boolean).map((x) => JSON.parse(x)), list = (s: string | undefined, d: string): number[] => (s ?? d).split(',').map(Number);
  const part = (PART: string, env: Record<string, string>): void => { const r = spawnSync(process.execPath, ['--max-old-space-size=2900', fileURLToPath(import.meta.url)], { cwd: W, env: { ...E, ADDRESS: resolve(E.ADDRESS!), PART, ...env }, stdio: ['ignore', 'ignore', 'pipe'], maxBuffer: 1 << 26 }); if (r.status !== 0) { say({ kind: 'stopped', part: PART, said: String(r.stderr).slice(-600) }); process.exit(1); } say({ kind: 'part', part: PART, minutes: Math.round((Date.now() - began) / 6e3) / 10 }); };
  mkdirSync(`${W}/scripts`, { recursive: true }); writeFileSync(`${W}/scripts/stability-ride.ts`, readFileSync(E.KEYS!, 'utf8')); writeFileSync(OUT, ''); say({ kind: 'sea', swell: E.SWELL, seed: Number(E.SEED) });
  part('stands', { OUT: `${W}/stands`, HOLD: '1', PERIODS: E.PERIODS ?? '12', WAVES: E.MOST ?? E.WAVES ?? '3' });
  const waves = lines(`${W}/stands/log.jsonl`).filter((x) => x.stand !== undefined).map((x) => x.wave as number).slice(0, Number(E.WAVES ?? 3)); say({ kind: 'waves', waves });
  part('reef', { OUT: `${W}/reef`, SEAS: `${W}/stands`, KEEP: waves.join(','), ALONGS: E.ALONGS ?? '42,48,54', ZS: '-175', SW: '' });
  const places = JSON.parse(readFileSync(`${W}/reef/places.json`, 'utf8')) as Record<string, Record<string, number[]>>, r2 = (x: number): number => Math.round(x * 100) / 100;
  for (const wave of waves) {
    const name = `${E.SWELL![0]}${E.SEED}-${wave}`, lows: unknown[] = [];
    for (const [at, place] of Object.entries(places[wave])) for (const st of (E.STANCES ?? 'Mid,Crouch,Low').split(',')) for (const push of list(E.PUSHES, '1,0.75')) for (const b of list(E.STICKS, '0,0.15,0.3,0.45,0.6')) for (const d of list(E.HELDS, '0.9,1.2,1.5,1.8')) {
      const legs = { l2: st === 'Crouch' ? 1 : 0, r2: st === 'Low' ? 1 : 0 };
      lows.push({ name: `${name}|${at}|b${b}|${st}|${d}|${push}`, place, low: [...(b ? [{ ...legs, stick: 0, until: { t: b } }] : []), { ...legs, stick: [push, 0, 0.1], until: { t: r2(b + d) } }, { stick: [0, 0, 0.1], l2: 0, r2: 0 }], trims: false, watch: r2(b + d + 3) });
    }
    writeFileSync(`${W}/job-${name}.json`, JSON.stringify({ do: 'night', sea: `${W}/reef`, wave, name, starts: [[0, 0]], lows, set: JSON.parse(readFileSync(E.SET!, 'utf8')), tries: Number(E.TRIES ?? 16) }));
    part('rides', { KEYS: 'scripts/stability-ride.ts', OUT: `${W}/${name}`, JOB: `${W}/job-${name}.json` });
    for (const x of lines(`${W}/${name}.jsonl`)) if (['low', 'turn', 'lost', 'time', 'done'].includes(x.kind)) say(x); else if (x.kind === 'never') say({ kind: 'never', name: x.name });
    rmSync(`${W}/reef/w${wave}.bin`, { force: true });
  }
  rmSync(W, { recursive: true, force: true }); say({ kind: 'done', minutes: Math.round((Date.now() - began) / 6e3) / 10 });
}
