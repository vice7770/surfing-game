"""3.9k part 6: the run queue (cmd jobs only; part 5's caps and HOLD rules).

Jobs file lines:
  cmd|<marker>|<zsh command>   started when <marker> does not exist or is empty;
  gate|<path>                  later jobs wait until <path> exists; if its first word is 'skip', the jobs up to 'endgate' are dropped;
  endgate
  waitdone|<rows.jsonl>        later jobs wait until that run's last row is its `done` row (amendment A1: K pairs with T)
A job starts only while
  - no file <scratch>/39k6/HOLD exists (the coordinator's HOLD: a running job finishes, nothing new starts),
  - fewer than MINE of this round's game processes run (node with --max-old-space-size whose command holds /39k6/),
  - fewer than LIMIT game processes run machine-wide (none starts at 8 or more).
MINE and LIMIT are read again from <scratch>/39k6/caps ("MINE LIMIT") before each start.

usage: SCRATCH=<scratch> python3 -I queue.py <jobs file>
"""
import os
import subprocess
import sys
import time

A = os.path.join(os.environ['SCRATCH'], '39k6')


def caps():
    try:
        m, l = open(f'{A}/caps').read().split()[:2]
        return int(m), int(l)
    except (OSError, ValueError):
        return 3, 8


def counts():
    out = subprocess.run(['ps', 'ax', '-o', 'command'], capture_output=True, text=True).stdout
    p = [l for l in out.splitlines() if l.split(' ')[0].endswith('node') and 'max-old-space-size' in l]
    return sum('/39k6/' in l for l in p), len(p)


def finished(path):
    try:
        with open(path, 'rb') as f:
            f.seek(0, 2)
            f.seek(max(0, f.tell() - 4096))
            tail = f.read().decode('utf8', 'replace').strip().splitlines()
        return bool(tail) and '"kind":"done"' in tail[-1]
    except OSError:
        return False


def log(msg):
    print(time.strftime('%H:%M:%S', time.gmtime()), msg, flush=True)


pending = []
for line in open(sys.argv[1]):
    line = os.path.expandvars(line.strip())
    if not line or line.startswith('#'):
        continue
    if line.startswith('gate|'):
        pending.append(('gate', line.split('|', 1)[1]))
    elif line.startswith('waitdone|'):
        pending.append(('waitdone', line.split('|', 1)[1]))
    elif line == 'endgate':
        pending.append(('endgate',))
    elif line.startswith('cmd|'):
        _, marker, command = line.split('|', 2)
        if os.path.exists(marker) and os.path.getsize(marker) > 0:
            log(f'skip {marker} (exists)')
            continue
        pending.append(('cmd', marker, command))
running = []
while pending or running:
    for job in running[:]:
        if job[0].poll() is not None:
            log(f'end {job[1]} exit {job[0].returncode}')
            running.remove(job)
    while pending:
        if pending[0][0] == 'endgate':
            pending.pop(0)
            continue
        if pending[0][0] == 'waitdone':
            path = pending[0][1]
            if not finished(path):
                break
            pending.pop(0)
            log(f'done seen {os.path.basename(path)}')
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
        if os.path.exists(f'{A}/HOLD'):
            break
        mine, machine = counts()
        cap_mine, cap_all = caps()
        if mine + 1 > cap_mine or machine + 1 > cap_all:
            break
        _, marker, command = pending.pop(0)
        logf = open(f'{A}/logs/{os.path.basename(marker)}.log', 'w')
        proc = subprocess.Popen(['zsh', '-c', command], stdout=logf, stderr=logf)
        running.append((proc, os.path.basename(marker)))
        log(f'start {os.path.basename(marker)} pid {proc.pid} (mine {mine}, machine {machine} before it)')
        time.sleep(5)
    time.sleep(5)
log('all done')
