// Runs one heavy command (tests, a build, a picture sheet) beside the others on this machine, and asleep while somebody measures:
//   node quiet.mjs npx vitest run --testTimeout=600000 src/scene/BeachWalker.test.ts
// It sleeps while a tool of this folder measures (from its `holdRides` to its `release`; a tool started before 26 December, 17:00, or with an older lib.mjs: as long as it has the machine). At most
// three heavy commands work at once (two until 26 December, 17:05; half the memory and the four slow cores were free); with more they take turns of 90 s. A command that slept 4 minutes in a row for measurements stands in their line, and its turn is 3 minutes, for a second
// command too. So give tests a long `--testTimeout`: the time asleep counts for them, and for a limit written in the test itself too (260 tests have one: such a failure may be the sleep).
// Beside night rides the command gets the lowest priority (`nice -n 20`).
import { execFileSync, spawn } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { LOCK, STILL, TELLS, standInLine } from './lib.mjs';

process.setMaxListeners(0);
const [command, ...args] = process.argv.slice(2);
const AT_ONCE = 3, ROUND_MS = 90000, LINE_MS = 180000, LONGEST_SLEEP_MS = 240000;
/** Node programs only, not a shell whose own text names one (it would keep tests asleep between measurements too), and only out of this folder or a copy of it: until 26 December, 14:45, a
 * builder's own `bench.mjs` counted as a measurement, and all heavy work on the machine slept beside it. */
const programs = (names) => found(`^[^ ]*node [^ ]*m1-30fps-2026-12-25/([a-z-]+/)?(${names})\\.mjs`);
/** `pgrep`, asked anew every 3 s only: each call goes through macOS's `sysmond`, and five waiting commands that asked in every round kept it at 20 to 60 % of a core all day (26 December). */
const FRESH_MS = 3000, asked = new Map();
function found(pattern) {
  const known = asked.get(pattern);
  if (known && Date.now() - known.at < FRESH_MS) return known.pids;
  let pids = [];
  try { pids = execFileSync('pgrep', ['-f', pattern], { encoding: 'utf8' }).trim().split('\n').map(Number).filter(Boolean); } catch { /* none */ }
  asked.set(pattern, { at: Date.now(), pids });
  return pids;
}
/** Who has the machine now, where that is known. */
const holder = () => { try { return existsSync(LOCK) ? Number(readFileSync(`${LOCK}.who`, 'utf8')) : 0; } catch { return 0; } };
const says = (file) => { try { return Number(readFileSync(file, 'utf8')); } catch { return 0; } };
/** Whether somebody measures. A tool with an older lib.mjs doesn't say so itself: then as long as it has the machine, and one that needs no quiet (two clicks in a browser, or a heavy command that has its turn) lends it. */
const measuring = () => { const has = holder(); if (has === 0) return false; if (says(TELLS) === has) return says(STILL) === has; return programs('bench|price|held|look|moments|long|menu|order|weaker|firsts').includes(has); };
/** The same without asking for programs: for the moment a measurement begins. */
const beginsNow = () => { const has = says(STILL); return has !== 0 && has === holder(); };
/** Whether this command is one of those that may work in this round; one that took its turn from the measurements is always one of them. (`pgrep` leaves out who asks: until 26 December, 14:55,
 * nobody found itself in the row, so all of them worked in the same rounds and slept in the same.) */
const myRound = () => {
  const has = holder(), all = [...new Set([...programs('quiet'), process.pid])].sort((a, b) => a - b), heavy = all.filter((pid) => pid !== has), room = AT_ONCE - (all.length - heavy.length), rank = heavy.indexOf(process.pid);
  return heavy.length <= room || (rank + Math.floor(Date.now() / ROUND_MS)) % heavy.length < room;
};
/** Night rides come first. Beside heavy commands at 5 to 17 each got 56 % of a core, with those at 20 about 90 %. (`taskpolicy -b` gives the rides 98 %, and leaves the commands a tenth of their speed. 26 December.) */
const besideRides = () => process.platform === 'darwin' && found('breakline-night/bundles/').length > 0;
/** A type check takes 1.5 GB: two at once fill the 8 GB of this Mac, and everything waits for the disk. So one after the other (it is not put to sleep once it runs). */
const TYPES = [command, ...args].some((word) => /(^|\/)tsc$/.test(word));
const otherTypes = () => found('^[^ ]*node [^ ]*/tsc( |$)').length > 0;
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
let line;
while (!over) {
  const may = !measuring() && myRound() && !(TYPES && !child && otherTypes());
  if (may && !awake) wake();
  else if (!may && awake) rest();
  else if (!awake && measuring() && Date.now() - since > LONGEST_SLEEP_MS) {
    const give = (line ??= standInLine()).ask();
    if (give) {
      line = undefined;
      wake();
      for (const until = Date.now() + LINE_MS; !over && Date.now() < until;) await sleep(500);
      rest(); give();
    }
  }
  if (awake && line) { line.leave(); line = undefined; }
  for (let k = 0; k < 5 && !(awake && beginsNow()); k += 1) await sleep(100);
}
