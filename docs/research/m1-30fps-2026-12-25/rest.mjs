// While somebody plays from play.mjs, all other work of ours on this Mac stands still: the measurement that has the machine with its browser, the night rides, and what runs through quiet.mjs.
// (26 December, 21:40: the owner got a link to look at the pictures a second while four night rides, builders and measurements had the same Mac.)
import { appendFileSync, existsSync, mkdirSync, readFileSync, rmdirSync, statSync, unlinkSync, utimesSync, writeFileSync } from 'node:fs';
import { execFileSync, spawn } from 'node:child_process';
import { LOCK, STILL, TELLS } from './lib.mjs';

/** No word from the page for so long: nobody plays any more, ms. It speaks every 4 s. */
const SILENCE_MS = 20000;
/** When it was played, and what stood still: a run named here is to be thrown away. */
export const PLAYED = `${LOCK}.played`;

const table = () => execFileSync('ps', ['-axo', 'pid=,ppid=,stat=,command='], { encoding: 'utf8', maxBuffer: 1 << 26 }).split('\n').map((line) => line.trim().match(/^(\d+)\s+(\d+)\s+(\S+)\s+(.*)$/)).filter(Boolean)
  .map(([, pid, parent, state, command]) => ({ pid: +pid, parent: +parent, asleep: state.includes('T'), command }));
const number = (file) => { try { return Number(readFileSync(file, 'utf8')); } catch { return 0; } };
const drop = (file) => { try { unlinkSync(file); } catch { /* gone */ } };
const send = (pids, signal) => { for (const pid of pids) try { process.kill(pid, signal); } catch { /* finished */ } };

let last = 0, timer, waker, mine = false, wrote = 0;
const stopped = new Set();

/** Asked every 2 s while somebody plays: what has come up since then sleeps too. */
function keepStill() {
  const all = table(), below = (pid) => all.filter((p) => p.parent === pid).flatMap((p) => [p, ...below(p.pid)]), before = stopped.size;
  const holder = all.find((p) => p.pid === number(`${LOCK}.who`));
  // A lock whose holder is gone is nobody's (a new one has no name for a moment).
  if (!mine && !holder) try { if (Date.now() - statSync(LOCK).mtimeMs > 10000) rmdirSync(LOCK); } catch { /* there is none */ }
  if (!mine && !existsSync(LOCK)) try { mkdirSync(LOCK); mine = true; for (const file of [`${LOCK}.who`, TELLS, STILL]) writeFileSync(file, String(process.pid)); } catch { /* somebody was faster: the next look finds them */ }
  // Another play.mjs has the machine: then all of this is done already.
  if (holder && !mine && existsSync(LOCK) && !/\/play\.mjs/.test(holder.command)) {
    for (const p of [holder, ...below(holder.pid)]) if (!p.asleep) stopped.add(p.pid);
    // The heavy commands look here whether a measurement is on.
    if (number(STILL) !== holder.pid) { wrote = holder.pid; writeFileSync(STILL, String(wrote)); }
  }
  // A tool that has its rides asleep already wakes them itself.
  for (const p of all) if (/breakline-night\/bundles\//.test(p.command) && !/\/bin\/(zsh|sh|bash)/.test(p.command) && !p.asleep) stopped.add(p.pid);
  send([...stopped].filter((pid) => all.some((p) => p.pid === pid && !p.asleep)), 'SIGSTOP');
  // Nobody may take a lock for dead because its holder sleeps.
  if (mine || holder) try { const now = new Date(); utimesSync(LOCK, now, now); } catch { /* it is gone: taken at the next look */ }
  if (stopped.size > before) {
    if (waker) try { process.kill(-waker.pid); } catch { /* ended */ }
    // If this server is killed, they wake all the same.
    waker = spawn('/bin/sh', ['-c', `while kill -0 ${process.pid} 2>/dev/null; do sleep 3; done; kill -CONT ${[...stopped].join(' ')} 2>/dev/null`], { detached: true, stdio: 'ignore' }); waker.unref();
    const names = all.filter((p) => stopped.has(p.pid) && !/--type=|--headless/.test(p.command)).map((p) => p.command.split(' ').slice(0, 6).join(' ').slice(-110));
    note(`rest: ${names.join(' | ')}`);
  }
}
const note = (text) => { const line = `${new Date().toISOString().slice(0, 19)} ${text}`; console.log(line); try { appendFileSync(PLAYED, `${line}\n`); } catch { /* only said */ } };

function wake() {
  if (!timer) return;
  clearInterval(timer); timer = undefined;
  if (waker) { try { process.kill(-waker.pid); } catch { /* ended */ } waker = undefined; }
  if (wrote && number(STILL) === wrote) drop(STILL);
  wrote = 0;
  if (mine) { if (number(STILL) === process.pid) drop(STILL); drop(`${LOCK}.who`); try { rmdirSync(LOCK); } catch { /* gone */ } mine = false; }
  send(stopped, 'SIGCONT'); note(`go on: ${stopped.size} programs`); stopped.clear();
}

/** The page says that somebody plays. */
export function played() {
  last = Date.now();
  if (timer) return;
  note('somebody plays');
  timer = setInterval(() => { try { if (Date.now() - last > SILENCE_MS) wake(); else keepStill(); } catch (error) { console.log(error.message); } }, 2000);
  try { keepStill(); } catch (error) { console.log(error.message); }
}
process.on('exit', wake);
for (const event of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(event, () => { wake(); process.exit(0); });

/** For the game's page and the start page: it speaks while it can be seen and was touched in the last 4 minutes. */
export const SPEAK = `<script>(() => { // put in by play.mjs: while somebody plays, the tests on this Mac rest
  let last = Date.now(); const touch = () => { last = Date.now(); };
  for (const kind of ['pointerdown', 'pointermove', 'keydown', 'wheel']) addEventListener(kind, touch, { capture: true, passive: true });
  const pad = () => [...(navigator.getGamepads?.() ?? [])].some((g) => g && (g.buttons.some((b) => b.pressed) || g.axes.some((a) => Math.abs(a) > 0.3)));
  const say = () => { if (pad()) touch(); if (document.visibilityState === 'visible' && Date.now() - last < 240000) fetch('/playing', { method: 'POST' }).catch(() => {}); };
  say(); setInterval(say, 4000);
})();</script>`;
