"""3.8g run queue (3.8e's, paths moved to 38g): (name, knobs, seed) jobs, at most MINE at once, and a new one only while fewer than LIMIT game
processes run machine-wide. Each job: the probe bundle on Canyon Big, its rows to runs/<name>/big_s<seed>.jsonl.

usage: python3 queue.py <jobs file: lines 'name|KNOBS|seed|SCRIPTS?'> [MINE] [LIMIT]
"""
import os
import subprocess
import sys
import time

A = '/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad/38g'
SCRIPTS = 'none:left,none:right,compress:left,compress:right,crouch:left,crouch:right,none:straight,compress:straight,crouch:straight,twin'
jobs_file = sys.argv[1]
MINE = int(sys.argv[2]) if len(sys.argv) > 2 else 4
LIMIT = int(sys.argv[3]) if len(sys.argv) > 3 else 8
BUNDLE = os.environ.get('BUNDLE', f'{A}/bin/probe.mjs')


def machine_count():
    out = subprocess.run(['ps', 'ax', '-o', 'command'], capture_output=True, text=True).stdout
    return sum(1 for l in out.splitlines() if l.split(' ')[0].endswith('node') and 'max-old-space-size' in l)


def mine_count():
    out = subprocess.run(['ps', 'ax', '-o', 'command'], capture_output=True, text=True).stdout
    return sum(1 for l in out.splitlines() if l.split(' ')[0].endswith('node') and 'max-old-space-size' in l and ('/38g/bin/' in l or '/38g/rep/' in l or '/38g/bench' in l))  # 3.8e: the probe runs, the reports' rides and the byte check


def log(msg):
    print(time.strftime('%H:%M:%S'), msg, flush=True)


pending = []
pending_env = {}
for line in open(jobs_file):
    line = line.strip()
    if not line or line.startswith('#'):
        continue
    parts = line.split('|')
    name, knobs, seed = parts[0], parts[1], parts[2]
    scripts = parts[3] if len(parts) > 3 and parts[3] else SCRIPTS
    extra = parts[4] if len(parts) > 4 and parts[4] else '&cueLater=on&plantFloor=6&flows=three&legTwist=braced'
    bundle = parts[5] if len(parts) > 5 and parts[5] else BUNDLE
    pending_env[(name, seed)] = parts[6] if len(parts) > 6 else ''
    out = f'{A}/runs/{name}/big_s{seed}.jsonl'
    if os.path.exists(out):
        log(f'skip {name} s{seed} (exists: done or running)')
        continue
    pending.append((name, knobs, seed, scripts, extra, out, bundle))

running = []
while pending or running:
    for p in running[:]:
        if p[0].poll() is not None:
            log(f'end {p[1]} s{p[2]} exit {p[0].returncode}')
            running.remove(p)
    while pending and mine_count() < MINE and machine_count() < LIMIT:
        name, knobs, seed, scripts, extra, out, bundle = pending.pop(0)
        os.makedirs(os.path.dirname(out), exist_ok=True)
        env = dict(os.environ, MODE='organic', SWELL='big', SEED=str(seed), PERIODS='12', SCRIPTS=scripts, EXTRA=extra,
                   HOLD='5', TURN_AT='1', TURN_FOR='1', OUT=out, KNOBS=knobs)
        # 3.8c: a sixth field 'DIP=0.4' style env pairs (comma-separated) for the probe.
        if len(parts_env := (pending_env.get((name, seed)) or '')) > 0:
            for pair in parts_env.split(','):
                a, b = pair.split('='); env[a] = b
        logf = open(out.replace('.jsonl', '.log'), 'w')
        proc = subprocess.Popen(['node', '--max-old-space-size=3200', bundle], env=env, stdout=logf, stderr=logf)
        running.append((proc, name, seed))
        log(f'start {name} s{seed} knobs={knobs!r} pid {proc.pid}')
        time.sleep(2)
    time.sleep(15)
log('all done')
