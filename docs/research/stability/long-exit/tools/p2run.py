"""3.8i part 2 launcher (3.6x's run.sh in Python): processes 'name|env pairs separated by ;' from a file, at most MINE of
this round's game processes at once (the command line contains /38i/), and a new one only while fewer than LIMIT run
machine-wide. Each: the search probe (exit-search.mjs) with bl's drive (TURN_FOR=2, HOLD=6) and his address with the
braced legs, its rows to 38i/p2/<name>.jsonl.   usage: python3 -I p2run.py <jobs file> [MINE] [LIMIT]
"""
import os
import subprocess
import sys
import time

A = '/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad/38i'
BUNDLE = os.environ.get('BUNDLE', f'{A}/bin/exit-search.mjs')
MINE = int(sys.argv[2]) if len(sys.argv) > 2 else 6
LIMIT = int(sys.argv[3]) if len(sys.argv) > 3 else 8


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
    name, pairs = line.split('|', 1)
    out = f'{A}/p2/{name}.jsonl'
    if os.path.exists(out):
        log(f'skip {name} (exists)')
        continue
    env = dict(os.environ, SWELL='big', EXTRA='&cueLater=on&plantFloor=6&flows=three&legTwist=braced', TURN_AT='1', TURN_FOR='2', HOLD='6', OUT=out)
    for pair in filter(None, pairs.split(';')):
        k, v = pair.split('=', 1)
        env[k] = v
    pending.append((name, env, out))
running = []
while pending or running:
    for q in running[:]:
        if q[0].poll() is not None:
            log(f'end {q[1]} exit {q[0].returncode}')
            running.remove(q)
    while pending and sum(1 for l in procs() if '/38i/' in l) < MINE and len(procs()) < LIMIT:
        name, env, out = pending.pop(0)
        os.makedirs(os.path.dirname(out), exist_ok=True)
        logf = open(out.replace('.jsonl', '.log'), 'w')
        proc = subprocess.Popen(['node', '--max-old-space-size=3200', BUNDLE], env=env, stdout=logf, stderr=logf)
        running.append((proc, name))
        log(f'start {name} pid {proc.pid}: ' + ' '.join(f'{k}={env[k]}' for k in ('MODE', 'SEED', 'WAVE', 'SEARCHES', 'LAMBDA', 'SIGMA', 'RIDES', 'RESTORE', 'EXIT_STEP', 'PLANS') if k in env))
        time.sleep(2)
    time.sleep(10)
log('all done')
