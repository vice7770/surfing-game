// Runs one heavy command (tests, a build, a picture sheet) when nobody measures on this machine:
//   node quiet.mjs npx vitest run --testTimeout=600000 src/scene/BeachWalker.test.ts
// A measurement (bench, price, held, look .mjs of this folder) that waits goes first: the command sleeps until it is done, then goes on.
// So give tests a long `--testTimeout`: the time asleep counts for them.
import { execFileSync, spawn } from 'node:child_process';
import { takeTurn } from './lib.mjs';
process.setMaxListeners(0);
const [command, ...args] = process.argv.slice(2);
/** The measurements that run or wait now: node programs only, not a shell whose own text names one (it would keep tests asleep between measurements too). */
const MEASURING = '^[^ ]*node [^ ]*m1-30fps-2026-12-25/(bench|price|held|look)\\.mjs';
const measuring = () => { try { return execFileSync('pgrep', ['-f', MEASURING], { encoding: 'utf8' }).trim() !== ''; } catch { return false; } };
const sleep = (ms) => new Promise((done) => setTimeout(done, ms));
let give = takeTurn(command);
const child = spawn(command, args, { stdio: 'inherit', detached: true });
const all = (signal) => { try { process.kill(-child.pid, signal); } catch { /* gone */ } };
let over = false;
const end = (code) => { over = true; give(); process.exit(code); };
child.on('exit', (code) => end(code ?? 1)).on('error', (error) => { console.error(error.message); end(1); });
for (const event of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.prependListener(event, () => { all('SIGCONT'); all('SIGTERM'); });
while (!over) {
  await sleep(1500);
  if (over || !measuring()) continue;
  all('SIGSTOP'); give();
  while (measuring()) await sleep(1000);
  give = takeTurn(command);
  all('SIGCONT');
}
