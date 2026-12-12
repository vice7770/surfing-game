#!/usr/bin/env python3
"""3.9s: 3.9r's runner (`../fast-snap/tools/run.py`) under this round's environment name (R39S). One job per line of the jobs file: `marker|command`. A job whose marker file exists and is
not empty is done. The jobs file is read again on every pass, so a line added while the runner runs is picked up; the
first pending line goes first. Before each start the runner reads `$R39S/caps` ("MINE LIMIT": at most MINE of this
round's game processes, at most LIMIT on the machine) and starts nothing while `$R39S/HOLD` exists (a running job
finishes). A game process is a real `node` process run with `--max-old-space-size`; this round's are the ones run from
`$R39S/bin/`. Each started job is written to `$R39S/logs/started.txt` (marker and pid), so a restarted runner does not
start it again: a started job whose process has gone without its marker is logged FAILED and left for a look.
`<scratch>` in a line is `$R39S`, `<wt>` is `$WT`. The runner ends when nothing is pending or running.
usage: R39S=<scratch>/39r WT=<worktree> python3 -I run.py jobs.txt
"""
import os
import subprocess
import sys
import time

A = os.environ['R39S'].rstrip('/')
WT = os.environ['WT'].rstrip('/')
LOG = f'{A}/logs/run.log'
STARTED = f'{A}/logs/started.txt'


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
    lines = [line for line in out.splitlines() if line.split() and os.path.basename(line.split()[0]) == 'node' and '--max-old-space-size' in line]
    return len(lines), sum(1 for line in lines if f'{A}/bin/' in line)


def done(marker):
    return os.path.exists(marker) and os.path.getsize(marker) > 0


def alive(pid):
    try:
        os.kill(pid, 0)
        return True
    except OSError:
        return False


def started():
    out = {}
    if os.path.exists(STARTED):
        for line in open(STARTED):
            if line.strip():
                marker, pid = line.rsplit(' ', 1)
                out[marker] = int(pid)
    return out


def jobs():
    out = []
    for line in open(sys.argv[1]):
        line = line.strip().replace('<scratch>', A).replace('<wt>', WT)
        if line and not line.startswith('#'):
            out.append(tuple(line.split('|', 1)))
    return out


reported = set()
while True:
    begun = started()
    pending, running = [], 0
    for marker, command in jobs():
        if done(marker):
            if marker in begun and marker not in reported:
                reported.add(marker)
                log(f'done {marker}')
            continue
        if marker in begun:
            if alive(begun[marker]):
                running += 1
            elif not done(marker) and marker not in reported:
                reported.add(marker)
                log(f'FAILED {marker} (its process has gone without the marker): not rerun; look at its log')
            continue
        pending.append((marker, command))
    if not pending and not running:
        break
    mine, limit = caps()
    machine, own = games()
    if pending and not os.path.exists(f'{A}/HOLD') and own < mine and machine < limit:
        marker, command = pending[0]
        os.makedirs(os.path.dirname(marker), exist_ok=True)
        proc = subprocess.Popen(['/bin/zsh', '-c', command], cwd=A, start_new_session=True)
        with open(STARTED, 'a') as f:
            f.write(f'{marker} {proc.pid}\n')
        log(f'start {marker} (pid {proc.pid}; mine {own + 1}/{mine}, machine {machine + 1}/{limit})')
        time.sleep(3)
        continue
    time.sleep(5)
log('all jobs ended')
