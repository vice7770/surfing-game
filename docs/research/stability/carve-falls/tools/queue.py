"""3.9v: 3.9u's queue (`claude/turn-speed` cf0abfe9) with three changes: the environment's name (R39V), the default
bundle (`bin/carve-probe.mjs`) and the heap (6000 MB: one process carries up to 42 riders a wave).
3.9u: 3.9q's queue (`claude/held-line` 31718979, as 3.9t copied it) with two changes: the environment's name (R39U) and
the default bundle (`bin/turn-probe.mjs`). Run it under `nice -n 15`; its children inherit the niceness.
3.9q: 3.9p's queue with three changes: the environment's name (R39Q), the default bundle (`bin/sline-probe.mjs`) and
the default scripts (1a: `hisway` as the control, `hisway:sline` and `hisway:sline1`).
3.9p: 3.9o's queue with two changes: the environment's name (R39P) and the default bundle (`bin/legs-ride.mjs`).
3.9o: 3.9l's queue with three changes: the environment's name (R39O), the default bundle (`bin/pump-ride.mjs`) and the
default scripts (the front-pump bench: `pump:` and `hold:` in the three stances, and the twin). 3.9l: 3.9j's queue with two changes: the environment's name (R39L), and a job's `KNOBS=a=1:b=2` env pair (its knobs joined
by ':', since ',' separates the env pairs). 3.9j: 3.9e's queue (3.9d's, 3.9b's, 3.8z's), with four changes: the round's scratch folder comes from the environment
(`R39L`, never written in a file), every `<scratch>` in the jobs file is replaced by it, the default bundle is the tap
wrapper (`bin/turn-ride.mjs`), and each probe job gets `OUT=<scratch>/runs/tap/<tag>_<group>_s<seed>.jsonl`, so the tap
(`hold-tap.ts`) writes `<...>.tap.jsonl` beside it. At most 4 of mine by default.
Jobs 'name|VARIANTS|seed|SWELL|SCRIPTS?|EXTRA?|BUNDLE?|ENV?', one game process each (its rows to <scratch>/runs/<variant>/
<big|med>_s<seed>.jsonl when name is '.', else <scratch>/runs/<name>/<variant>/...). A job starts only while
  - fewer than MINE of this round's processes run (node with --max-old-space-size whose command holds the scratch path), and
  - fewer than LIMIT game processes run machine-wide (node with --max-old-space-size): none starts at 8 or more.
The caps are read again from <scratch>/caps (two numbers, MINE LIMIT) before each start when that file exists.
A job whose first variant's file exists and is not empty is skipped.
A line 'cmd|<marker>|<shell command>' runs the command with zsh instead (a stability report, a control); it is skipped when
<marker> exists and is not empty. A line 'gate|<path>' holds every later job until <path> exists; if its first word is 'skip',
the jobs up to the next line 'endgate' are dropped, else they run. 3.9j: a line 'wait' holds every later job until none of
this round's processes runs (so a stability report after it, and the jobs after the next 'wait', run alone); every `<wt>` is
replaced by the worktree (env WT). 3.9p: a line 'quiet' holds every later job until no game process runs machine-wide
(the coordinator's rule for T1: start it only when the machine count reads 0 besides it).
3.9q phase 2 (the coordinator's 14:21 UTC note: the next pause is a kill, not a drain): a job counts as done only when it
has finished, never because a file exists.
  - A probe job is done when every variant's file ends with the `done` row. One that is not done and still runs (an
    orphan of an earlier queue: a node process whose environment holds its SEED, OUT_DIR and VARIANTS) is adopted and
    waited for. One that is neither has its partial output removed (every variant's file, its body rows, its tap file)
    and runs again from the start.
  - A 'cmd' job is done when its marker exists (for a stability report, `<out>/report.md`, its last write). One that is
    not done and still runs (a process whose command holds `--out <the marker's folder>`) is adopted. One that is
    neither has its folder moved aside (`<folder>.killed-HHMMSS`), so it reruns into a fresh folder.
  - When a job ends (its own child or an adopted one) and is not done: if it was killed (a signal, an exit of 128 or
    more, or the caps' first number is 0 at that moment) its partial output is removed as above and it goes back to the
    front of the queue, to rerun when the caps allow; otherwise it is logged as failed and not rerun.
  `<scratch>/39q/stop.sh` sets the caps to "0 8" and kills; this queue then requeues what it killed and waits, idle.
usage: R39V=<scratch>/39v WT=<worktree> nice -n 15 python3 -I queue.py <jobs file> [MINE=4] [LIMIT=8]
"""
import glob
import os
import shutil
import subprocess
import sys
import time

A = os.environ['R39V'].rstrip('/')
SCRIPTS = 'hisway,hisway:sline,hisway:sline1'
BASE = '&cueLater=on&plantFloor=6&flows=three&legTwist=braced&deckHollow=dry&barBreak=vb'
jobs_file = sys.argv[1]
MINE = int(sys.argv[2]) if len(sys.argv) > 2 else 4
LIMIT = int(sys.argv[3]) if len(sys.argv) > 3 else 8
BUNDLE = os.environ.get('BUNDLE', f'{A}/bin/carve-probe.mjs')


def caps():
    try:
        m, l = open(f'{A}/caps').read().split()[:2]
        return int(m), int(l)
    except (OSError, ValueError):
        return MINE, LIMIT


def procs():
    out = subprocess.run(['ps', 'ax', '-o', 'command'], capture_output=True, text=True).stdout
    return [l for l in out.splitlines() if l.split(' ')[0].endswith('node') and 'max-old-space-size' in l]


def counts():
    p = procs()
    # 3.9b: a stability report's parent counts as one of mine too (its rides run one after another, so between two rides
    # the plain count drops and an extra job could start: seen at 23:48 UTC, six of mine for three minutes).
    out = subprocess.run(['ps', 'ax', '-o', 'command'], capture_output=True, text=True).stdout
    reports = sum(1 for l in out.splitlines() if 'stability-report.mjs' in l and A in l and 'zsh' not in l.split(' ')[0])
    return sum(A in l for l in p) + reports, len(p) + reports


def log(msg):
    print(time.strftime('%H:%M:%S', time.gmtime()), msg, flush=True)


def env_lines():
    """Every process's command line with its environment (`ps eww`; macOS shows it for this user's processes)."""
    return subprocess.run(['ps', 'eww', '-ax', '-o', 'pid=,command='], capture_output=True, text=True).stdout.splitlines()


def variant_files(job):
    name, variants, seed, swell, scripts, extra, bundle, env_pairs, out_dir, group = job
    return [f'{out_dir}/{v.split("=")[0]}/{group}_s{seed}.jsonl' for v in variants.split(';')]


def last_line(path):
    try:
        with open(path, 'rb') as f:
            f.seek(0, 2)
            size = f.tell()
            f.seek(max(0, size - 4096))
            tail = f.read().decode('utf8', 'replace').strip().splitlines()
        return tail[-1] if tail else ''
    except OSError:
        return ''


def probe_done(job):
    return all(last_line(p).startswith('{"kind":"done"') for p in variant_files(job))


def probe_pid(job):
    """The pid of a node process running this probe job (its environment holds its SEED, OUT_DIR and VARIANTS), or None."""
    name, variants, seed, swell, scripts, extra, bundle, env_pairs, out_dir, group = job
    for line in env_lines():
        if 'max-old-space-size' not in line or A not in line:
            continue
        if f' SEED={seed} ' in f'{line} ' and f' OUT_DIR={out_dir} ' in f'{line} ' and f' VARIANTS={variants} ' in f'{line} ':
            return int(line.split()[0])
    return None


def probe_clean(job):
    name, variants, seed, swell, scripts, extra, bundle, env_pairs, out_dir, group = job
    gone = []
    for v in variants.split(';'):
        vn = v.split('=')[0]
        for p in [f'{out_dir}/{vn}/{group}_s{seed}.jsonl'] + glob.glob(f'{out_dir}/body/{vn}/{group}_s{seed}_w*.jsonl'):
            if os.path.exists(p):
                os.remove(p)
                gone.append(p)
    tag = ('' if name == '.' else name + '-') + variants.split(';')[0].split('=')[0].replace('/', '-')
    for p in glob.glob(f'{A}/runs/tap/{tag}_{group}_s{seed}*.jsonl'):
        os.remove(p)
        gone.append(p)
    log(f'removed the partial output of {variants} s{seed}: {len(gone)} files')


def cmd_pid(marker):
    """The pid of a process whose command holds `--out <the marker's folder>` (a stability report), or None."""
    folder = os.path.dirname(marker)
    for line in subprocess.run(['ps', 'ax', '-o', 'pid=,command='], capture_output=True, text=True).stdout.splitlines():
        if f'--out {folder} ' in f'{line} ' or f'--out {folder}/ ' in f'{line} ':
            return int(line.split()[0])
    return None


def cmd_clean(marker):
    folder = os.path.dirname(marker)
    if os.path.isdir(folder):
        aside = f'{folder}.killed-{time.strftime("%H%M%S", time.gmtime())}'
        shutil.move(folder, aside)
        log(f'moved the unfinished {folder} aside to {aside}; it reruns into a fresh folder')


def alive(pid):
    try:
        os.kill(pid, 0)
        return True
    except OSError:
        return False


pending = []
adopted = []
for line in open(jobs_file):
    line = line.strip().replace('<scratch>', A).replace('<wt>', os.environ['WT'].rstrip('/'))
    if not line or line.startswith('#'):
        continue
    if line.startswith('gate|'):
        pending.append(('gate', line.split('|', 1)[1]))
        continue
    if line == 'endgate':
        pending.append(('endgate',))
        continue
    if line == 'wait':
        pending.append(('wait',))
        continue
    if line == 'quiet':
        pending.append(('quiet',))
        continue
    if line.startswith('cmd|'):
        _, marker, command = line.split('|', 2)
        if os.path.exists(marker) and os.path.getsize(marker) > 0:
            log(f'skip {command[:80]} (done: {marker})')
            continue
        pid = cmd_pid(marker)
        if pid is not None:
            adopted.append((pid, ('cmd', marker, command)))
            log(f'adopt {command[:80]} (pid {pid}, still running)')
            continue
        cmd_clean(marker)
        pending.append(('cmd', marker, command))
        continue
    p = line.split('|') + [''] * 8
    name, variants, seed, swell = p[0], p[1], p[2], p[3] or 'big'
    group = 'big' if swell == 'big' else 'med'
    out_dir = f'{A}/runs' if name == '.' else f'{A}/runs/{name}'
    job = (name, variants, seed, swell, p[4] or SCRIPTS, p[5] or BASE, p[6] or BUNDLE, p[7], out_dir, group)
    if probe_done(job):
        log(f'skip {variants} s{seed} (done)')
        continue
    pid = probe_pid(job)
    if pid is not None:
        adopted.append((pid, job))
        log(f'adopt {variants} s{seed} (pid {pid}, still running)')
        continue
    probe_clean(job)
    pending.append(job)

def finished(job, code):
    """A job has ended (code None for an adopted one, whose exit code this queue cannot read): requeue it if killed."""
    done = os.path.exists(job[1]) and os.path.getsize(job[1]) > 0 if job[0] == 'cmd' else probe_done(job)
    what = job[2][:80] if job[0] == 'cmd' else f'{job[1]} s{job[2]}'
    if done:
        log(f'done {what}')
        return
    killed = code is None or code < 0 or code >= 128 or caps()[0] == 0
    if not killed:
        log(f'FAILED {what} (exit {code}, not done): not rerun; look at its log')
        return
    if job[0] == 'cmd':
        cmd_clean(job[1])
    else:
        probe_clean(job)
    pending.insert(0, job)
    log(f'killed {what} (exit {code}): requeued at the front, to rerun from the start when the caps allow')


running = []
while pending or running or adopted:
    for job in running[:]:
        if job[0].poll() is not None:
            log(f'end {job[1]} s{job[2]} exit {job[0].returncode}')
            running.remove(job)
            finished(job[3], job[0].returncode)
    for pid, job in adopted[:]:
        if not alive(pid):
            adopted.remove((pid, job))
            log(f'end adopted pid {pid}')
            finished(job, None)
    while pending:
        mine, machine = counts()
        cap_mine, cap_all = caps()
        if mine >= cap_mine or machine >= cap_all:
            break
        if pending[0][0] == 'endgate':
            pending.pop(0)
            continue
        if pending[0][0] == 'wait':
            if running or adopted or mine > 0:
                break
            pending.pop(0)
            log('wait: none of mine runs')
            continue
        if pending[0][0] == 'quiet':
            # 3.9p: T1 needs a quiet machine - hold until no game process runs machine-wide (mine or any other track's).
            if running or adopted or machine > 0:
                break
            pending.pop(0)
            log(f'quiet: machine {machine}, mine {mine}')
            continue
        if pending[0][0] == 'gate':
            path = pending[0][1]
            if not os.path.exists(path):
                break
            pending.pop(0)
            word = (open(path).read().split() or [''])[0].strip(':;,.').lower()
            log(f'gate {path}: {word}')
            if word == 'skip':
                while pending and pending[0][0] != 'endgate':
                    log(f'drop {pending.pop(0)[1:2]}')
            continue
        if pending[0][0] == 'cmd':
            job = pending.pop(0)
            _, marker, command = job
            tag = os.path.basename(os.path.dirname(marker)) + '-' + os.path.basename(marker)
            logf = open(f'{A}/logs/cmd-{tag}.log', 'w')
            proc = subprocess.Popen(['zsh', '-c', command], stdout=logf, stderr=logf)
            running.append((proc, command[:80], '-', job))
            log(f'start cmd {command!r} pid {proc.pid} (mine {mine}, machine {machine} before it)')
            time.sleep(15)
            continue
        job = pending.pop(0)
        name, variants, seed, swell, scripts, extra, bundle, env_pairs, out_dir, group = job
        os.makedirs(out_dir, exist_ok=True)
        env = dict(os.environ, MODE='organic', SWELL=swell, SEED=str(seed), PERIODS='12', SCRIPTS=scripts, EXTRA=extra,
                   HOLD='5', TURN_AT='1', TURN_FOR='1', OUT_DIR=out_dir, VARIANTS=variants, KNOBS='')
        for pair in filter(None, env_pairs.split(',')):
            k, v = pair.split('=', 1)
            # 3.9l: KNOBS' own pairs are joined by ':' in a jobs file (',' separates the job's env pairs).
            env[k] = v.replace(':', ',') if k == 'KNOBS' else v
        tag = ('' if name == '.' else name + '-') + variants.split(';')[0].split('=')[0].replace('/', '-')
        os.makedirs(f'{A}/runs/tap', exist_ok=True)
        env['OUT'] = f'{A}/runs/tap/{tag}_{group}_s{seed}.jsonl'
        logf = open(f'{A}/logs/{tag}_{group}_s{seed}.log', 'w')
        proc = subprocess.Popen(['node', '--max-old-space-size=6000', bundle], env=env, stdout=logf, stderr=logf)
        running.append((proc, variants, seed, job))
        log(f'start s{seed} {swell} variants={variants!r} env={env_pairs!r} pid {proc.pid} (mine {mine + 1}, machine {machine + 1})')
        time.sleep(3)
    time.sleep(10)
log('all done')
