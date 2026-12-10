"""3.9q: 3.9p's queue with three changes: the environment's name (R39Q), the default bundle (`bin/sline-probe.mjs`) and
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
usage: R39Q=<scratch>/39q WT=<worktree> python3 -I queue.py <jobs file> [MINE=4] [LIMIT=8]
"""
import os
import subprocess
import sys
import time

A = os.environ['R39Q'].rstrip('/')
SCRIPTS = 'hisway,hisway:sline,hisway:sline1'
BASE = '&cueLater=on&plantFloor=6&flows=three&legTwist=braced&deckHollow=dry&barBreak=vb'
jobs_file = sys.argv[1]
MINE = int(sys.argv[2]) if len(sys.argv) > 2 else 4
LIMIT = int(sys.argv[3]) if len(sys.argv) > 3 else 8
BUNDLE = os.environ.get('BUNDLE', f'{A}/bin/sline-probe.mjs')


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


pending = []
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
            log(f'skip {command[:80]} (exists)')
            continue
        pending.append(('cmd', marker, command))
        continue
    p = line.split('|') + [''] * 8
    name, variants, seed, swell = p[0], p[1], p[2], p[3] or 'big'
    group = 'big' if swell == 'big' else 'med'
    out_dir = f'{A}/runs' if name == '.' else f'{A}/runs/{name}'
    first = variants.split(';')[0].split('=')[0]
    marker = f'{out_dir}/{first}/{group}_s{seed}.jsonl'
    if os.path.exists(marker) and os.path.getsize(marker) > 0:
        log(f'skip {variants} s{seed} (exists)')
        continue
    pending.append((name, variants, seed, swell, p[4] or SCRIPTS, p[5] or BASE, p[6] or BUNDLE, p[7], out_dir, group))

running = []
while pending or running:
    for job in running[:]:
        if job[0].poll() is not None:
            log(f'end {job[1]} s{job[2]} exit {job[0].returncode}')
            running.remove(job)
    while pending:
        mine, machine = counts()
        cap_mine, cap_all = caps()
        if mine >= cap_mine or machine >= cap_all:
            break
        if pending[0][0] == 'endgate':
            pending.pop(0)
            continue
        if pending[0][0] == 'wait':
            if running or mine > 0:
                break
            pending.pop(0)
            log('wait: none of mine runs')
            continue
        if pending[0][0] == 'quiet':
            # 3.9p: T1 needs a quiet machine - hold until no game process runs machine-wide (mine or any other track's).
            if running or machine > 0:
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
            _, marker, command = pending.pop(0)
            tag = os.path.basename(marker)
            logf = open(f'{A}/logs/cmd-{tag}.log', 'w')
            proc = subprocess.Popen(['zsh', '-c', command], stdout=logf, stderr=logf)
            running.append((proc, command[:80], '-'))
            log(f'start cmd {command!r} pid {proc.pid} (mine {mine}, machine {machine} before it)')
            time.sleep(15)
            continue
        name, variants, seed, swell, scripts, extra, bundle, env_pairs, out_dir, group = pending.pop(0)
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
        proc = subprocess.Popen(['node', '--max-old-space-size=3200', bundle], env=env, stdout=logf, stderr=logf)
        running.append((proc, variants, seed))
        log(f'start s{seed} {swell} variants={variants!r} env={env_pairs!r} pid {proc.pid} (mine {mine + 1}, machine {machine + 1})')
        time.sleep(3)
    time.sleep(10)
log('all done')
