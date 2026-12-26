// Runs one heavy command (tests, a build, a picture sheet) beside the others on this machine, and asleep while somebody measures:
//   node quiet.mjs npx vitest run --testTimeout=600000 src/scene/BeachWalker.test.ts
// A measurement is a tool of this folder, or order, long, weaker .mjs. At most two heavy commands work at once; with more they take turns of
// 90 s. A command that slept 4 minutes in a row for measurements takes the next turn of 90 s from them. So give tests a long `--testTimeout`: the
// time asleep counts for them. Beside night rides the command gets the lowest priority (`nice -n 20`).
import { execFileSync, spawn } from 'node:child_process';
import { takeTurn } from './lib.mjs';

process.setMaxListeners(0);
const [command, ...args] = process.argv.slice(2);
const AT_ONCE = 2, ROUND_MS = 90000, LONGEST_SLEEP_MS = 240000;
/** Node programs only, not a shell whose own text names one (it would keep tests asleep between measurements too). */
const programs = (names) => { try { return execFileSync('pgrep', ['-f', `^[^ ]*node [^ ]*/(${names})\\.mjs`], { encoding: 'utf8' }).trim().split('\n').map(Number).filter(Boolean); } catch { return []; } };
/** The measurements that run or wait now. */
const measuring = () => programs('bench|price|held|look|moments|long|menu|order|weaker|firsts').length > 0;
/** Whether this command is one of the two that may work in this round. */
const myRound = () => {
  const heavy = programs('quiet').sort((a, b) => a - b), rank = heavy.indexOf(process.pid);
  return heavy.length <= AT_ONCE || (rank + Math.floor(Date.now() / ROUND_MS)) % heavy.length < AT_ONCE;
};
/** Night rides come first. Beside heavy commands at 5 to 17 each got 56 % of a core, with those at 20 about 90 %. (`taskpolicy -b` gives the rides 98 %, and leaves the commands a tenth of their speed. 26 December.) */
const besideRides = () => { try { return process.platform === 'darwin' && execFileSync('pgrep', ['-f', 'breakline-night/bundles/'], { encoding: 'utf8' }).trim() !== ''; } catch { return false; } };
/** A type check takes 1.5 GB: two at once fill the 8 GB of this Mac, and everything waits for the disk. So one after the other (it is not put to sleep once it runs). */
const TYPES = [command, ...args].some((word) => /(^|\/)tsc$/.test(word));
const otherTypes = () => { try { return execFileSync('pgrep', ['-f', '^[^ ]*node [^ ]*/tsc( |$)'], { encoding: 'utf8' }).trim() !== ''; } catch { return false; } };
const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

let child, over = false, awake = false, since = Date.now();
const all = (signal) => { try { process.kill(-child.pid, signal); } catch { /* gone */ } };
const wake = () => {
  awake = true;
  if (child) { all('SIGCONT'); return; }
  const [program, ...rest] = besideRides() ? ['/usr/bin/nice', '-n', '20', command, ...args] : [command, ...args];
  child = spawn(program, rest, { stdio: 'inherit', detached: true });
  child.on('exit', (code) => { over = true; process.exit(code ?? 1); }).on('error', (error) => { over = true; console.error(error.message); process.exit(1); });
};
const rest = () => { awake = false; since = Date.now(); if (child) all('SIGSTOP'); };
for (const event of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(event, () => { if (child) { all('SIGCONT'); all('SIGTERM'); } process.exit(1); });

if (measuring()) console.log(`${command} waits for a measurement`);
while (!over) {
  const may = !measuring() && myRound() && !(TYPES && !child && otherTypes());
  if (may && !awake) wake();
  else if (!may && awake) rest();
  else if (!awake && Date.now() - since > LONGEST_SLEEP_MS) {
    // The measurements go on without a gap: a turn like everybody's, in which they wait. Asked again every half second, not waited for: they may end.
    const give = takeTurn(command, false);
    if (give) {
      wake();
      for (const until = Date.now() + ROUND_MS; !over && Date.now() < until;) await sleep(500);
      rest(); give();
    }
  }
  await sleep(500);
}
