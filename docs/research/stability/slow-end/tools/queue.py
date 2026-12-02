"""3.8f run queue (REGISTRATION §2.3): the 12 processes, at most MINE of this round's at once, and a new one only while
fewer than LIMIT game processes run machine-wide. Rows to 38f/runs/<group>/<sea>_s<seed>.jsonl.
usage: python3 -I queue.py [MINE] [LIMIT]"""
import os
import subprocess
import sys
import time

A = '/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad/38f'
MINE = int(sys.argv[1]) if len(sys.argv) > 1 else 2
LIMIT = int(sys.argv[2]) if len(sys.argv) > 2 else 8
EXTRA = '&cueLater=on&plantFloor=6&flows=three'
V4 = 'today=;braced=&legTwist=braced;bd05=&legTwist=braced&legTwistDamp=0.5;bd1=&legTwist=braced&legTwistDamp=1'
V2 = 'today=;braced=&legTwist=braced'
FULL = ['hisway^', 'hisway~e^', 'hisway~l^', 'none:left', 'none:right', 'twin']
G1_MED = ','.join([f'{v}/{s}' for v in ('today', 'braced') for s in FULL] + [f'{v}/{s}' for v in ('bd05', 'bd1') for s in ('hisway^', 'none:left', 'none:right')])
G1_BIG = 'today/none:left,today/twin,braced/none:left,braced/twin,bd05/none:left,bd1/none:left'
G_MED = ','.join(f'{v}/{s}' for v in ('today', 'braced') for s in ('hisway^', 'none:left', 'none:right', 'twin'))
G_BIG = 'today/none:left,today/twin,braced/none:left,braced/twin'
JOBS = []
for seed in (1, 2, 3):
    JOBS.append(('g1', 'ankleGain=1', 'medium', seed, V4, G1_MED))
JOBS.append(('g1', 'ankleGain=1', 'big', 3, V4, G1_BIG))
for g, k in (('g099', 'ankleGain=0.99'), ('g101', 'ankleGain=1.01')):
    for seed in (1, 2, 3):
        JOBS.append((g, k, 'medium', seed, V2, G_MED))
    JOBS.append((g, k, 'big', 3, V2, G_BIG))


def count(marker):
    out = subprocess.run(['ps', 'ax', '-o', 'command'], capture_output=True, text=True).stdout
    return sum(1 for l in out.splitlines() if l.split(' ')[0].endswith('node') and 'max-old-space-size' in l and marker in l)


def log(msg):
    print(time.strftime('%H:%M:%S', time.gmtime()), 'UTC', msg, flush=True)


pending = []
for job in JOBS:
    g, knobs, swell, seed, variants, scripts = job
    out = f'{A}/runs/{g}/{"med" if swell == "medium" else "big"}_s{seed}.jsonl'
    if os.path.exists(out):
        log(f'skip {out} (exists)')
        continue
    pending.append((job, out))
running = []
while pending or running:
    for p in running[:]:
        if p[0].poll() is not None:
            log(f'end {p[1]} exit {p[0].returncode}')
            running.remove(p)
    while pending and count('/38f/bin/') < MINE and count('') < LIMIT:
        (g, knobs, swell, seed, variants, scripts), out = pending.pop(0)
        os.makedirs(os.path.dirname(out), exist_ok=True)
        env = dict(os.environ, SWELL=swell, SEED=str(seed), PERIODS='12', KNOBS=knobs, VARIANTS=variants, SCRIPTS=scripts,
                   EXTRA=EXTRA, PRESS=f'{A}/press.json', OUT=out, HOLD='5', LONG_HOLD='8', TURN_AT='1', TURN_FOR='1')
        logf = open(out.replace('.jsonl', '.log'), 'w')
        proc = subprocess.Popen(['node', '--max-old-space-size=3200', f'{A}/bin/slow-probe.mjs'], env=env, stdout=logf, stderr=logf)
        running.append((proc, out))
        log(f'start {out} ({knobs}, {swell} s{seed}, {len(scripts.split(","))} riders)')
        time.sleep(5)
    time.sleep(20)
log('all done')
