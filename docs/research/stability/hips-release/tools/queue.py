"""3.8k run queue (3.8j's, with full reports in the same queue). Jobs, one per line:
  probe|<name>|<VARIANTS>|<seed>|<big|medium>|<SCRIPTS?>|<ENV?>     the probe on Canyon, its rows to 38k/runs/<variant>/...
  report|<name>|<jobs>|<extra after the braced build>              a full stability report, its rides to 38k/full-<name>/
ENV: comma-separated pairs, each split at its first '=' (KNOBS=releaseFor=0.2). A new process starts only while the game
processes machine-wide (node with --max-old-space-size), plus the slots a running report of this queue may still fill, stay
under LIMIT (8).

usage: python3 -I queue.py <jobs file> [LIMIT]
"""
import os
import subprocess
import sys
import time

S = '/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad'
A = f'{S}/38k'
W = '/Users/vicentealmeida/Documents/Codex/surfing-game/.claude/worktrees/hips-release'
SCRIPTS = 'none:left,none:right,compress:left,compress:right,crouch:left,crouch:right,none:straight,compress:straight,crouch:straight,twin'
BASE = '&cueLater=on&plantFloor=6&flows=three&legTwist=braced'
REPORT_BUILD = '&cueLater=on&plantFloor=6&legTwist=braced'
LIMIT = int(sys.argv[2]) if len(sys.argv) > 2 else 8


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
    pending.append(line.split('|'))
running = []  # (popen, kind, name, slots)
os.makedirs(f'{A}/logs', exist_ok=True)
while pending or running:
    for q in running[:]:
        if q[0].poll() is not None:
            log(f'end {q[1]} {q[2]} exit {q[0].returncode}')
            running.remove(q)
    while pending:
        p = pending[0] + [''] * 8
        kind = p[0]
        need = int(p[2]) if kind == 'report' else 1
        live = procs()
        mine_rep = sum(1 for l in live if '/38k/rep/' in l)
        reserved = max(0, sum(q[3] for q in running if q[1] == 'report') - mine_rep)
        if len(live) + reserved + need > LIMIT:
            break
        pending.pop(0)
        if kind == 'probe':
            name, variants, seed, swell, scripts, envs = p[1], p[2], p[3], p[4] or 'big', p[5] or SCRIPTS, p[6]
            out_dir = f'{A}/runs'
            env = dict(os.environ, MODE='organic', SWELL=swell, SEED=seed, PERIODS='12', SCRIPTS=scripts, EXTRA=BASE, HOLD='5',
                       TURN_AT='1', TURN_FOR='1', OUT_DIR=out_dir, VARIANTS=variants, KNOBS='')
            for pair in filter(None, envs.split(',')):
                a, b = pair.split('=', 1)
                env[a] = b
            logf = open(f'{A}/logs/{name}_{swell}_s{seed}.log', 'w')
            proc = subprocess.Popen(['node', '--max-old-space-size=3200', f'{A}/bin/hips-probe.mjs'], env=env, stdout=logf, stderr=logf)
            running.append((proc, 'probe', f'{name} s{seed}', 1))
            log(f'start probe {name} s{seed} {swell} env={envs!r} pid {proc.pid} (machine-wide {len(live) + 1})')
        else:
            name, jobs, extra = p[1], p[2], p[3]
            out = f'{A}/full-{name}'
            os.makedirs(out, exist_ok=True)
            logf = open(f'{A}/full-{name}.out', 'w')
            proc = subprocess.Popen(['node', f'{A}/rep/stability-report.mjs', '--mode', 'full', '--jobs', jobs, '--extra', REPORT_BUILD + extra,
                                     '--out', out, '--baseline', f'{W}/docs/research/stability/baseline-full.json'], cwd=W, stdout=logf, stderr=logf)
            running.append((proc, 'report', name, int(jobs)))
            log(f'start report {name} jobs {jobs} extra {REPORT_BUILD + extra!r} pid {proc.pid} (machine-wide {len(live)})')
        time.sleep(5)
    time.sleep(15)
log('all done')
