"""3.9v phase 2's runs, at most 4 game processes of mine at once (run as written on 2026-12-13).

1. The probe's queue (jobs-p2.txt, MINE=4): seeds 1-4 at once, then seed 5.
2. Once the queue has started seed 5 and at most one probe runs: the quick stability report, switch off, --jobs 3.
3. Then the quick report with the switch on, --jobs 4 less the probes still running.
4. Once no probe runs and both quick reports are done: the full reports off and on side by side, --jobs 2 each.
usage: R39V=<scratch>/39v/runs/p2 WT=<worktree> nice -n 15 python3 -I drive.py (the bundle already in <R39V>/bin,
`dist/scripts/stability-*.mjs` already built from the commit)
"""
import os
import subprocess
import time

A = os.environ['R39V'].rstrip('/')
WT = os.environ['WT'].rstrip('/')
EXTRA_OFF = '&cueLater=on&plantFloor=6&legTwist=braced'
EXTRA_ON = EXTRA_OFF + '&fastRail=on'
RIDE = f'{WT}/dist/scripts/stability-ride.mjs'


def log(msg):
    print(time.strftime('%H:%M:%S', time.gmtime()), msg, flush=True)


def lines():
    return subprocess.run(['ps', 'ax', '-o', 'command'], capture_output=True, text=True).stdout.splitlines()


def probes():
    return sum(1 for l in lines() if 'max-old-space-size' in l and 'carve-probe-p2.mjs' in l and l.split(' ')[0].endswith('node'))


def rides():
    return sum(1 for l in lines() if 'max-old-space-size' in l and RIDE in l and l.split(' ')[0].endswith('node'))


def queue_started_all():
    try:
        return sum(1 for l in open(f'{A}/logs/queue.log') if ' start s' in l) >= 5
    except OSError:
        return False


def report(name, mode, extra, jobs):
    out = f'{A}/stab/{name}'
    os.makedirs(f'{A}/stab', exist_ok=True)
    logf = open(f'{A}/logs/stab-{name}.log', 'w')
    cmd = ['node', f'{WT}/dist/scripts/stability-report.mjs', '--mode', mode, '--jobs', str(jobs), '--extra', extra, '--out', out]
    p = subprocess.Popen(cmd, cwd=WT, stdout=logf, stderr=logf)
    log(f'start {name} ({mode}, jobs {jobs}, extra {extra}) pid {p.pid}; probes {probes()}, rides {rides()}')
    return p


q_log = open(f'{A}/logs/queue.log', 'w')
queue = subprocess.Popen(['python3', '-I', f'{WT}/docs/research/stability/carve-falls/tools/queue.py', f'{WT}/docs/research/stability/fast-rail/jobs-p2.txt', '4', '8'],
                         env=dict(os.environ, R39V=A, WT=WT), stdout=q_log, stderr=q_log)
log(f'queue pid {queue.pid}')
t0 = time.time()
running = {}
ended = {}
plan = ['quick-off', 'quick-on', 'full']
while True:
    for name, p in list(running.items()):
        if p.poll() is not None:
            ended[name] = (p.returncode, round((time.time() - t0) / 60, 1))
            log(f'end {name} exit {p.returncode}')
            del running[name]
    if queue.poll() is not None and 'queue' not in ended:
        ended['queue'] = (queue.returncode, round((time.time() - t0) / 60, 1))
        log(f'end queue exit {queue.returncode}')
    n_probes = probes()
    if plan and plan[0] == 'quick-off' and queue_started_all() and n_probes <= 1:
        running['quick-off'] = report('quick-off', 'quick', EXTRA_OFF, 4 - n_probes)
        plan.pop(0)
    elif plan and plan[0] == 'quick-on' and 'quick-off' in ended:
        running['quick-on'] = report('quick-on', 'quick', EXTRA_ON, 4 - n_probes)
        plan.pop(0)
    elif plan and plan[0] == 'full' and 'quick-on' in ended and 'queue' in ended and n_probes == 0:
        running['full-off'] = report('full-off', 'full', EXTRA_OFF, 2)
        running['full-on'] = report('full-on', 'full', EXTRA_ON, 2)
        plan.pop(0)
    if not plan and not running and 'queue' in ended:
        break
    time.sleep(20)
log(f'all done: {ended}')
