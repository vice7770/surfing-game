#!/usr/bin/env node
// night.mjs: rides Breakline's test rides on this computer and sends the results back to GitHub.
//
//   start     node night.mjs                 (needs git and node 20 or newer, nothing else)
//   options   node night.mjs 3 08:30         at most 3 rides at once, until half past eight
//   stop      Ctrl+C                         finished rides are already sent; the unfinished ones are sent as they are
//
// What it does: every two minutes it fetches the branch claude/night-rides, starts the rides listed in jobs.json that
// have no result yet, and pushes each result to the branch claude/night-results. It starts only the ride programs in
// bundles/, writes only into this folder, and touches no other branch.
import { spawn, execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync, mkdirSync, openSync, closeSync, statSync, readdirSync, rmSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(HERE, 'out');
const JOBS = 'claude/night-rides';
const RESULTS = 'claude/night-results';
const DRY = process.env.NIGHT_DRY === '1'; // a trial: no fetch, no push
mkdirSync(OUT, { recursive: true });

const clock = () => new Date().toTimeString().slice(0, 8);
const say = (text) => console.log(`${clock()}  ${text}`);
const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

function git(args, options = {}) {
  return execFileSync('git', ['-C', HERE, '-c', 'user.name=Breakline night rides', '-c', 'user.email=night@localhost', ...args], {
    encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['pipe', 'pipe', 'pipe'], ...options,
  }).trim();
}

function fastCores() {
  if (process.platform === 'darwin') {
    try {
      return Number(execFileSync('sysctl', ['-n', 'hw.perflevel0.logicalcpu'], { encoding: 'utf8' })) || 4;
    } catch { /* an Intel Mac: half of its threads */ }
  }
  return Math.max(1, Math.floor(os.cpus().length / 2));
}

const [mostArg, untilArg] = process.argv.slice(2);
const MOST = Math.max(1, Number(mostArg) || Math.min(8, fastCores(), Math.floor(os.totalmem() / 1.5e9)));
const UNTIL = (() => {
  const [h, m] = (untilArg ?? '09:00').split(':').map(Number);
  const end = new Date();
  end.setHours(h, m || 0, 0, 0);
  if (end.getTime() < Date.now() + 60_000) end.setDate(end.getDate() + 1);
  return end;
})();

const sentBefore = new Set(); // job ids whose result is on GitHub
const live = new Map(); // job id -> { child, started, file }
const done = new Set();
const failed = new Map();
const unsent = new Map(); // job id -> note: finished here, but GitHub could not be reached
let stopping = false;

/** One commit on the results branch, whatever else was pushed there meanwhile. */
async function send(files, message) {
  if (DRY) { say(`(trial) would send ${Object.keys(files).join(', ')}`); return true; }
  for (let attempt = 1; attempt <= 6; attempt += 1) {
    try {
      let base = '';
      try {
        git(['fetch', '-q', 'origin', RESULTS]);
        base = git(['rev-parse', 'FETCH_HEAD']);
      } catch { /* the first result: the branch starts here (a push over an existing branch is refused by git) */ }
      const index = path.join(OUT, 'index');
      rmSync(index, { force: true });
      const env = { ...process.env, GIT_INDEX_FILE: index };
      git(base ? ['read-tree', base] : ['read-tree', '--empty'], { env });
      for (const [name, bytes] of Object.entries(files)) {
        const file = path.join(OUT, 'blob');
        writeFileSync(file, bytes);
        const blob = git(['hash-object', '-w', file]);
        git(['update-index', '--add', '--cacheinfo', `100644,${blob},${name}`], { env });
      }
      const tree = git(['write-tree'], { env });
      const commit = git(['commit-tree', tree, ...(base ? ['-p', base] : []), '-m', message]);
      git(['push', '-q', 'origin', `${commit}:refs/heads/${RESULTS}`]);
      return true;
    } catch (error) {
      say(`sending failed (${attempt} of 6): ${String(error.stderr || error.message).split('\n')[0].slice(0, 140)}`);
      await sleep(10_000 * attempt);
    }
  }
  return false;
}

function status() {
  return Buffer.from(`${JSON.stringify({
    time: new Date().toISOString(), node: process.version, system: `${process.platform} ${process.arch}`,
    processor: os.cpus()[0]?.model, cores: os.cpus().length, memoryGB: Math.round(os.totalmem() / 1e9), most: MOST,
    until: UNTIL.toISOString(), stopping,
    riding: [...live].map(([id, job]) => ({ id, minutes: Math.round((Date.now() - job.started) / 60_000), lines: lines(job.file) })),
    done: [...done], failed: Object.fromEntries(failed),
  }, null, 1)}\n`);
}

const lines = (file) => (existsSync(file) ? readFileSync(file, 'utf8').split('\n').length - 1 : 0);

/** What a job wrote without the times it took: the control compares this with the first computer's. */
const digest = (file) => createHash('sha256').update(readFileSync(file, 'utf8').replace(/"(seconds|spinUp)":[-\d.e]+/g, '"$1":0')).digest('hex');

function start(job) {
  const program = path.join(HERE, 'bundles', path.basename(job.program));
  const file = path.join(OUT, `${job.id}.jsonl`);
  const log = openSync(path.join(OUT, `${job.id}.log`), 'w');
  const env = { ...process.env };
  for (const [key, value] of Object.entries(job.settings ?? {})) env[key] = String(value).replace('{files}', path.join(HERE, 'files'));
  env[job.output ?? 'OUT'] = file;
  rmSync(file, { force: true });
  const child = spawn(process.execPath, ['--max-old-space-size=3200', program], { cwd: OUT, env, stdio: ['ignore', log, log] });
  closeSync(log);
  try { os.setPriority(child.pid, 10); } catch { /* the rides then simply run at normal priority */ }
  live.set(job.id, { child, started: Date.now(), file });
  say(`started   ${job.id}`);
  child.on('exit', (code, signal) => { void finished(job, code, signal); });
}

async function finished(job, code, signal) {
  const ride = live.get(job.id);
  live.delete(job.id);
  if (stopping) return;
  const minutes = Math.round((Date.now() - ride.started) / 60_000);
  if (code !== 0) {
    failed.set(job.id, `exit ${code ?? signal}`);
    say(`FAILED    ${job.id} after ${minutes} min (exit ${code ?? signal})`);
    await send({ [`failed/${job.id}.log`]: readFileSync(path.join(OUT, `${job.id}.log`)), 'status.json': status() }, `Failed: ${job.id}`);
    return;
  }
  done.add(job.id);
  writeFileSync(path.join(OUT, `${job.id}.done`), '');
  let note = '';
  if (job.sha256) note = digest(ride.file) === job.sha256 ? ', the same as on the first computer' : ', DIFFERENT from the first computer';
  say(`finished  ${job.id} in ${minutes} min, ${lines(ride.file)} lines${note}`);
  await sendRide(job.id, note);
}

async function sendRide(id, note) {
  const files = {}; // the rides, and what a program writes beside them (<name>.jsonl.legs)
  for (const name of readdirSync(OUT)) {
    if (name === `${id}.jsonl` || name.startsWith(`${id}.jsonl.`)) files[`results/${name}.gz`] = gzipSync(readFileSync(path.join(OUT, name)), { level: 9 });
  }
  files['status.json'] = status();
  const sent = await send(files, `Rides: ${id}${note}`);
  if (sent) { unsent.delete(id); say(`sent      ${id}`); } else unsent.set(id, note);
}

function refresh() {
  if (!DRY) {
    try {
      git(['fetch', '-q', 'origin', JOBS]);
      const head = git(['rev-parse', 'FETCH_HEAD']);
      if (head !== git(['rev-parse', 'HEAD'])) git(['checkout', '-q', '--detach', head]);
    } catch (error) { say(`no new list: ${String(error.stderr || error.message).split('\n')[0].slice(0, 140)}`); }
    try {
      git(['fetch', '-q', 'origin', RESULTS]);
      for (const name of git(['ls-tree', '-r', '--name-only', 'FETCH_HEAD', 'results/']).split('\n')) {
        if (!name.endsWith('.jsonl.gz')) continue;
        const id = path.basename(name, '.jsonl.gz');
        done.add(id);
        sentBefore.add(id);
      }
    } catch { /* nothing has been sent yet */ }
  }
  return JSON.parse(readFileSync(path.join(HERE, 'jobs.json'), 'utf8')).jobs;
}

async function stop(why) {
  if (stopping) return;
  stopping = true;
  say(`${why}: sending what the unfinished rides have so far`);
  const files = {};
  for (const [id, ride] of live) {
    ride.child.kill();
    if (existsSync(ride.file) && statSync(ride.file).size > 0) files[`partial/${id}.jsonl.gz`] = gzipSync(readFileSync(ride.file), { level: 9 });
  }
  files['status.json'] = status();
  await send(files, `Stopped: ${why}`);
  process.exit(0);
}

process.on('SIGINT', () => { void stop('stopped by hand'); });
process.on('SIGTERM', () => { void stop('stopped'); });

if (Number(process.versions.node.split('.')[0]) < 20) {
  console.log(`This needs node 20 or newer; here is ${process.version}.`);
  process.exit(1);
}
if (process.platform === 'darwin') spawn('caffeinate', ['-i', '-s', '-w', String(process.pid)], { stdio: 'ignore' }).on('error', () => {});
say(`${MOST} rides at once until ${UNTIL.toTimeString().slice(0, 5)}, on ${os.cpus()[0]?.model ?? process.arch}, node ${process.version}. Stop with Ctrl+C.`);

let told = 0;
let quiet = false;
let first = true;
for (;;) {
  const jobs = refresh();
  if (first) for (const job of jobs) if (!sentBefore.has(job.id) && existsSync(path.join(OUT, `${job.id}.done`))) { done.add(job.id); unsent.set(job.id, ''); }
  first = false;
  for (const [id, note] of [...unsent]) await sendRide(id, note);
  const next = jobs.filter((job) => !done.has(job.id) && !live.has(job.id) && !failed.has(job.id));
  while (live.size < MOST && next.length > 0) start(next.shift());
  if (live.size === 0 && next.length === 0) {
    if (!quiet) say('everything listed is ridden; I look for new rides every two minutes');
    quiet = true;
    if (DRY) process.exit(0);
  } else quiet = false;
  if (Date.now() - told > 20 * 60_000) {
    told = Date.now();
    await send({ 'status.json': status() }, 'Still riding');
  }
  const riding = live.size;
  for (let k = 0; k < 24 && live.size === riding; k += 1) {
    if (Date.now() > UNTIL.getTime()) await stop('the night is over');
    await sleep(DRY ? 500 : 5_000);
  }
}
