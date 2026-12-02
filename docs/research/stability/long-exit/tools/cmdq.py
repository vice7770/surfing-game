"""3.8i: a slot-aware command queue. Each non-comment line of the jobs file is 'name|shell command'; a command starts only
while this round has fewer than MINE game processes (node --max-old-space-size with /38i/ in its command line) and the
machine fewer than LIMIT. Each command must start exactly one game process at a time (a report piece with --jobs 1).
A job whose marker file <A>/cmdq/<name>.done exists is skipped.   usage: python3 -I cmdq.py <jobs file> [MINE] [LIMIT]
"""
import os
import subprocess
import sys
import time

A = '/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad/38i'
MINE = int(sys.argv[2]) if len(sys.argv) > 2 else 6
LIMIT = int(sys.argv[3]) if len(sys.argv) > 3 else 8
os.makedirs(f'{A}/cmdq', exist_ok=True)


def procs():
    out = subprocess.run(['ps', 'ax', '-o', 'command'], capture_output=True, text=True).stdout
    return [l for l in out.splitlines() if l.split(' ')[0].endswith('node') and 'max-old-space-size' in l]


def log(msg):
    print(time.strftime('%H:%M:%S', time.gmtime()), msg, flush=True)


pending = []
for line in open(sys.argv[1]):
    line = line.strip()
    if not line or line.startswith('#'):
        continue
    name, cmd = line.split('|', 1)
    if os.path.exists(f'{A}/cmdq/{name}.done'):
        log(f'skip {name} (done)')
        continue
    pending.append((name, cmd))
running = []
while pending or running:
    for q in running[:]:
        if q[0].poll() is not None:
            log(f'end {q[1]} exit {q[0].returncode}')
            open(f'{A}/cmdq/{q[1]}.done', 'w').write(str(q[0].returncode))
            running.remove(q)
    while pending and sum(1 for l in procs() if '/38i/' in l) < MINE and len(procs()) < LIMIT:
        name, cmd = pending.pop(0)
        logf = open(f'{A}/cmdq/{name}.log', 'w')
        proc = subprocess.Popen(['/bin/zsh', '-c', cmd], stdout=logf, stderr=logf)
        running.append((proc, name))
        log(f'start {name} pid {proc.pid}: {cmd[:160]}')
        time.sleep(20)
    time.sleep(10)
log('all done')
