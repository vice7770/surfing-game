"""Wave track W3 (a steeper take-off): W2c's queue copied, with A and the process marker set to this folder (/w3/), and the bundle W3's probe.
Wave track W2c (the catch from a start further in): a copy of the surfer track's 3.9k queue with A and the /w2c/ markers set to this folder.
3.9i (3.9g's queue, paths moved to 39i). 3.9g (3.9f's queue, paths moved to 39g). 3.9f (3.9c's queue, paths moved to 39f; 3.9a's queue, paths moved to 39c; the speed probe; at most 3 of mine by default) run queue.

Jobs 'name|VARIANTS|seed|SWELL|SCRIPTS?|EXTRA?|BUNDLE?|ENV?', one game process each (the probe bundle on Canyon, its rows to
39c/runs/<variant>/<big|med>_s<seed>.jsonl when name is '.', else 39c/runs/<name>/<variant>/...). A job starts only while
  - fewer than MINE of this round's processes run (node with --max-old-space-size whose command holds /39i/), and
  - fewer than LIMIT game processes run machine-wide (node with --max-old-space-size): none starts at 8 or more.
The caps are read again from <scratch>/39i/caps (two numbers, MINE LIMIT) before each start when that file exists, so a lower
cap from the coordinator can be set without stopping the queue.
A job whose first variant's file exists and is not empty is skipped.
A line 'cmd|<marker>|<shell command>' runs the command with zsh instead (a stability report or the byte check, its game
processes counted as this round's by their /39i/ bundle paths); it is skipped when <marker> exists and is not empty.
3.8v: a line 'gate|<path>' holds every later job until <path> exists (written by hand after the registered condition is
read); if its first word is 'skip', the jobs up to the next line 'endgate' are dropped, else they run. A job is never
started past a gate that is still closed, so the queue's order is kept.
3.9c: a line 'cmdN|<marker>|<shell command>' (N 1-3) is a 'cmd' that starts only while N more of mine fit under both caps
(a stability report with --jobs N spawns N game processes); 'cmd' is 'cmd1'.

usage: python3 -I queue.py <jobs file> [MINE=3] [LIMIT=8]
"""
import os
import subprocess
import sys
import time

A = os.environ['W3_DIR']  # the run folder (local, not named here); the process marker is its '/w3/'
SCRIPTS = 'none:left,none:right,compress:left,compress:right,crouch:left,crouch:right,none:straight,compress:straight,crouch:straight,twin'
BASE = '&cueLater=on&plantFloor=6&flows=three&legTwist=braced'
jobs_file = sys.argv[1]
MINE = int(sys.argv[2]) if len(sys.argv) > 2 else 3
LIMIT = int(sys.argv[3]) if len(sys.argv) > 3 else 8
BUNDLE = os.environ.get('BUNDLE', f'{A}/bin/w3-probe.mjs')


def caps():
    try:
        m, l = open(f'{A}/caps').read().split()[:2]
        return int(m), int(l)
    except (OSError, ValueError):
        return MINE, LIMIT


def procs():
    out = subprocess.run(['ps', 'ax', '-o', 'command'], capture_output=True, text=True).stdout
    return [l for l in out.splitlines() if l.split(' ')[0].endswith('node') and 'max-old-space-size' in l]


RESERVED = [0]   # 3.9c: the slots the running cmd jobs hold (their report's children counted by this, not by ps)


def counts():
    p = procs()
    rep = sum('/w3/rep/' in l for l in p)
    return sum('/w3/' in l for l in p) - rep + RESERVED[0], len(p) - rep + RESERVED[0]


def log(msg):
    print(time.strftime('%H:%M:%S', time.gmtime()), msg, flush=True)


pending = []
for line in open(jobs_file):
    line = line.strip()
    if not line or line.startswith('#'):
        continue
    if line.startswith('gate|'):
        pending.append(('gate', line.split('|', 1)[1]))
        continue
    if line == 'endgate':
        pending.append(('endgate',))
        continue
    if line.startswith('cmd|') or (line.startswith('cmd') and line[3:4].isdigit() and line[4:5] == '|'):
        head, marker, command = line.split('|', 2)
        need = int(head[3:]) if head[3:] else 1
        if os.path.exists(marker) and os.path.getsize(marker) > 0:
            log(f'skip {command[:80]} (exists)')
            continue
        pending.append(('cmd', marker, command, need))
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
            if len(job) > 3:
                RESERVED[0] -= job[3]
    while pending:
        mine, machine = counts()
        cap_mine, cap_all = caps()
        need = pending[0][3] if pending[0][0] == 'cmd' else 1
        if mine + need > cap_mine or machine + need > cap_all:
            break
        if pending[0][0] == 'endgate':
            pending.pop(0)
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
                    log(f'drop {pending.pop(0)[1]}')
            continue
        if pending[0][0] == 'cmd':
            _, marker, command, _need = pending.pop(0)
            tag = os.path.basename(marker)
            logf = open(f'{A}/logs/cmd-{tag}.log', 'w')
            proc = subprocess.Popen(['zsh', '-c', command], stdout=logf, stderr=logf)
            running.append((proc, command[:80], '-', _need))
            RESERVED[0] += _need
            log(f'start cmd {command!r} pid {proc.pid} (mine {mine}, machine {machine} before it)')
            time.sleep(15)
            continue
        name, variants, seed, swell, scripts, extra, bundle, env_pairs, out_dir, group = pending.pop(0)
        os.makedirs(out_dir, exist_ok=True)
        env = dict(os.environ, MODE='organic', SWELL=swell, SEED=str(seed), PERIODS='12', SCRIPTS=scripts, EXTRA=extra,
                   HOLD='5', TURN_AT='1', TURN_FOR='1', OUT_DIR=out_dir, VARIANTS=variants, KNOBS='')
        for pair in filter(None, env_pairs.split(',')):
            k, v = pair.split('=', 1)
            env[k] = v
        tag = ('' if name == '.' else name + '-') + variants.split(';')[0].split('=')[0].replace('/', '-')
        logf = open(f'{A}/logs/{tag}_{group}_s{seed}.log', 'w')
        proc = subprocess.Popen(['node', '--max-old-space-size=3200', bundle], env=env, stdout=logf, stderr=logf)
        running.append((proc, variants, seed))
        log(f'start s{seed} {swell} variants={variants!r} env={env_pairs!r} pid {proc.pid} (mine {mine + 1}, machine {machine + 1})')
        time.sleep(3)
    time.sleep(10)
log('all done')
