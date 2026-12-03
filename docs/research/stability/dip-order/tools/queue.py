"""3.8q run queue (3.8n's, paths moved to 38q; the dip probe = 3.8l's pitch-probe.ts bundled from this branch; a new process only while
mine (/38q/) are under MINE, the surfer track's (/38q/ and /38p/) under 6 and the machine's under LIMIT): jobs 'name|VARIANTS|seed|SWELL|SCRIPTS?|EXTRA?|BUNDLE?|ENV?',
at most MINE of this round's processes at once, and a new one only while fewer than LIMIT game processes run machine-wide
(node processes with --max-old-space-size, as every round's queue counts them). Each job: the probe bundle on Canyon
(SWELL big|medium), its rows to 38q/runs/<name>/<variant>/<big|med>_s<seed>.jsonl. ENV: comma-separated pairs (TURN_FOR=2,HOLD=6).

Glide jobs: 'glide|name|EXTRA|STANCES|SPEEDS|KNOBS', rows to 38q/glide/<name>.jsonl.

usage: [TRACK=8] python3 -I queue.py <jobs file> [MINE] [LIMIT]
"""
import os
import subprocess
import sys
import time

A = '/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad/38q'
SCRIPTS = 'none:left,none:right,compress:left,compress:right,crouch:left,crouch:right,none:straight,compress:straight,crouch:straight,twin'
BASE = '&cueLater=on&plantFloor=6&flows=three&legTwist=braced'
jobs_file = sys.argv[1]
MINE = int(sys.argv[2]) if len(sys.argv) > 2 else 3
LIMIT = int(sys.argv[3]) if len(sys.argv) > 3 else 8
# The surfer track's cap (/38q/ and /38p/): 6 until about 03:45 UTC, then 8 on the coordinator's word (the wave track idle).
TRACK = int(os.environ.get('TRACK', 8))
BUNDLE = os.environ.get('BUNDLE', f'{A}/bin/dip-probe.mjs')
GLIDE = os.environ.get('GLIDE', f'{A}/bin/glide.mjs')


def procs():
    out = subprocess.run(['ps', 'ax', '-o', 'command'], capture_output=True, text=True).stdout
    return [l for l in out.splitlines() if l.split(' ')[0].endswith('node') and 'max-old-space-size' in l]


def log(msg):
    print(time.strftime('%H:%M:%S', time.gmtime()), msg, flush=True)


pending = []
for line in open(jobs_file):
    line = line.strip()
    if not line or line.startswith('#'):
        continue
    p = line.split('|') + [''] * 8
    if p[0] == 'glide':
        out = f'{A}/glide/{p[1]}.jsonl'
        if os.path.exists(out) and os.path.getsize(out) > 0:
            log(f'skip glide {p[1]} (exists)')
            continue
        pending.append(('glide', p[1], p[2], p[3], p[4], p[5], out))
        continue
    name, variants, seed, swell = p[0], p[1], p[2], p[3] or 'big'
    scripts = p[4] or SCRIPTS
    extra = p[5] or BASE
    bundle = p[6] or BUNDLE
    env_pairs = p[7]
    group = 'big' if swell == 'big' else 'med'
    # Job name '.': the variants' own names are the folders under runs/ (`b2/dry` -> runs/b2/dry/).
    out_dir = f'{A}/runs' if name == '.' else f'{A}/runs/{name}'
    first = variants.split(';')[0].split('=')[0] if variants else 'base'
    marker = f'{out_dir}/{first}/{group}_s{seed}.jsonl'
    if os.path.exists(marker) and os.path.getsize(marker) > 0:
        log(f'skip {name} s{seed} (exists)')
        continue
    pending.append((name, variants, seed, swell, scripts, extra, bundle, env_pairs, out_dir, group))

running = []
while pending or running:
    for q in running[:]:
        if q[0].poll() is not None:
            log(f'end {q[1]} s{q[2]} exit {q[0].returncode}')
            running.remove(q)
    while pending and sum(1 for l in procs() if '/38q/' in l) < MINE and sum(1 for l in procs() if '/38q/' in l or '/38p/' in l) < TRACK and len(procs()) < LIMIT:
        job = pending.pop(0)
        if job[0] == 'glide':
            _, gname, gextra, stances, speeds, knobs, out = job
            os.makedirs(f'{A}/glide', exist_ok=True)
            env = dict(os.environ, OUT=out, EXTRA=gextra, STANCES=stances or 'compress,crouch,none', SPEEDS=speeds or '10,9,8,7,6,5,4', KNOBS=knobs)
            logf = open(f'{A}/logs/glide_{gname}.log', 'w')
            proc = subprocess.Popen(['node', '--max-old-space-size=3200', GLIDE], env=env, stdout=logf, stderr=logf)
            running.append((proc, 'glide ' + gname, 0))
            log(f'start glide {gname} extra={gextra!r} knobs={knobs!r} pid {proc.pid} (machine-wide {len(procs())})')
            time.sleep(3)
            continue
        name, variants, seed, swell, scripts, extra, bundle, env_pairs, out_dir, group = job
        os.makedirs(out_dir, exist_ok=True)
        env = dict(os.environ, MODE='organic', SWELL=swell, SEED=str(seed), PERIODS='12', SCRIPTS=scripts, EXTRA=extra,
                   HOLD='5', TURN_AT='1', TURN_FOR='1', OUT_DIR=out_dir, VARIANTS=variants, KNOBS='')
        for pair in filter(None, env_pairs.split(',')):
            a, b = pair.split('=', 1)
            env[a] = b
        if not variants:
            # A single-variant bundle (3.8h's, for control C2): its rows to OUT, in out_dir/base/.
            os.makedirs(f'{out_dir}/base', exist_ok=True)
            env['OUT'] = f'{out_dir}/base/{group}_s{seed}.jsonl'
        logf = open(f'{A}/logs/{"main" if name == "." else name}_{group}_s{seed}.log', 'w')
        proc = subprocess.Popen(['node', '--max-old-space-size=3200', bundle], env=env, stdout=logf, stderr=logf)
        running.append((proc, name, seed))
        log(f'start {name} s{seed} {swell} variants={variants!r} env={env_pairs!r} pid {proc.pid} (machine-wide {len(procs())})')
        time.sleep(3)
    time.sleep(10)
log('all done')
