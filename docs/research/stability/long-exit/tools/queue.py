"""3.8i run queue (3.8h's, paths moved to 38i): jobs 'name|KNOBS|seed|SCRIPTS?|EXTRA?|BUNDLE?|ENV?', at most MINE of this
round's at once, and a new one only while fewer than LIMIT game processes run machine-wide. Each job: the probe bundle on
Canyon Big, its rows to 38i/runs/<name>/big_s<seed>.jsonl. ENV: comma-separated pairs (TURN_FOR=2,HOLD=6,EXIT_TRIM=1).
Every job of this round runs the long bench (TURN_FOR=2, HOLD=6) unless its ENV says otherwise.

usage: python3 -I queue.py <jobs file> [MINE] [LIMIT]
"""
import os
import subprocess
import sys
import time

A = '/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad/38i'
SCRIPTS = 'none:left,none:right,compress:left,compress:right,crouch:left,crouch:right,none:straight,compress:straight,crouch:straight,twin'
BASE = '&cueLater=on&plantFloor=6&flows=three&legTwist=braced'
jobs_file = sys.argv[1]
MINE = int(sys.argv[2]) if len(sys.argv) > 2 else 6
LIMIT = int(sys.argv[3]) if len(sys.argv) > 3 else 8
BUNDLE = os.environ.get('BUNDLE', f'{A}/bin/exit-probe.mjs')


def procs():
    out = subprocess.run(['ps', 'ax', '-o', 'command'], capture_output=True, text=True).stdout
    return [l for l in out.splitlines() if l.split(' ')[0].endswith('node') and 'max-old-space-size' in l]


def mine():
    return sum(1 for l in procs() if '/38i/' in l)


def log(msg):
    print(time.strftime('%H:%M:%S', time.gmtime()), msg, flush=True)


pending = []
for line in open(jobs_file):
    line = line.strip()
    if not line or line.startswith('#'):
        continue
    p = line.split('|') + [''] * 7
    name, knobs, seed = p[0], p[1], p[2]
    scripts = p[3] or SCRIPTS
    extra = p[4] or BASE
    bundle = p[5] or BUNDLE
    env_pairs = p[6]
    out = f'{A}/runs/{name}/big_s{seed}.jsonl'
    if os.path.exists(out):
        log(f'skip {name} s{seed} (exists)')
        continue
    pending.append((name, knobs, seed, scripts, extra, bundle, env_pairs, out))

running = []
while pending or running:
    for q in running[:]:
        if q[0].poll() is not None:
            log(f'end {q[1]} s{q[2]} exit {q[0].returncode}')
            running.remove(q)
    while pending and mine() < MINE and len(procs()) < LIMIT:
        name, knobs, seed, scripts, extra, bundle, env_pairs, out = pending.pop(0)
        os.makedirs(os.path.dirname(out), exist_ok=True)
        env = dict(os.environ, MODE='organic', SWELL='big', SEED=str(seed), PERIODS='12', SCRIPTS=scripts, EXTRA=extra,
                   HOLD='6', TURN_AT='1', TURN_FOR='2', OUT=out, KNOBS=knobs)
        for pair in filter(None, env_pairs.split(',')):
            a, b = pair.split('=')
            env[a] = b
        logf = open(out.replace('.jsonl', '.log'), 'w')
        proc = subprocess.Popen(['node', '--max-old-space-size=3200', bundle], env=env, stdout=logf, stderr=logf)
        running.append((proc, name, seed))
        log(f'start {name} s{seed} knobs={knobs!r} env={env_pairs!r} extra={extra!r} pid {proc.pid}')
        time.sleep(2)
    time.sleep(10)
log('all done')
