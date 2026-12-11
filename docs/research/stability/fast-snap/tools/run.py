#!/usr/bin/env python3
"""3.9r: the round's runner. One job per line of the jobs file: `marker|command`. A job whose marker file exists and is
not empty is done and skipped. Before each start the runner reads `$R39R/caps` ("MINE LIMIT": at most MINE of this
round's game processes, at most LIMIT on the machine) and starts nothing while `$R39R/HOLD` exists (a running job
finishes). A game process is a real `node` process run with `--max-old-space-size`; each job's command must exec one.
`<scratch>` in a line is `$R39R`, `<wt>` is `$WT`. usage: R39R=<scratch>/39r WT=<worktree> python3 -I run.py jobs.txt
"""
import os
import subprocess
import sys
import time

A = os.environ['R39R'].rstrip('/')
WT = os.environ['WT'].rstrip('/')
LOG = f'{A}/logs/run.log'


def log(text):
    with open(LOG, 'a') as f:
        f.write(f'{time.strftime("%H:%M:%S", time.gmtime())} {text}\n')


def caps():
    try:
        mine, limit = open(f'{A}/caps').read().split()[:2]
        return int(mine), int(limit)
    except (OSError, ValueError):
        return 0, 0


def games():
    out = subprocess.run(['ps', 'ax', '-o', 'command='], capture_output=True, text=True).stdout
    return sum(1 for line in out.splitlines() if line.split() and os.path.basename(line.split()[0]) == 'node' and '--max-old-space-size' in line)


def done(marker):
    return os.path.exists(marker) and os.path.getsize(marker) > 0


jobs = []
for line in open(sys.argv[1]):
    line = line.strip().replace('<scratch>', A).replace('<wt>', WT)
    if not line or line.startswith('#'):
        continue
    marker, command = line.split('|', 1)
    if done(marker):
        log(f'skip (done) {marker}')
        continue
    jobs.append((marker, command))
running = []
while jobs or running:
    for entry in list(running):
        proc, marker, started = entry
        code = proc.poll()
        if code is None:
            continue
        running.remove(entry)
        log(f'{"done" if done(marker) and code == 0 else f"FAILED (exit {code})"} {marker} after {time.time() - started:.0f} s')
    mine, limit = caps()
    while jobs and not os.path.exists(f'{A}/HOLD') and len(running) < mine and games() < limit:
        marker, command = jobs.pop(0)
        os.makedirs(os.path.dirname(marker), exist_ok=True)
        proc = subprocess.Popen(['/bin/zsh', '-c', command], cwd=A)
        running.append((proc, marker, time.time()))
        log(f'start {marker} (pid {proc.pid}; mine {len(running)}/{mine}, machine {games()}/{limit})')
        time.sleep(2)
    time.sleep(5)
log('all jobs ended')
