"""The pump rides of BRIEF.md §3: today's (C) and `dipEnd=release` (R) on the same waves in the same process.
usage: python3 -I tools/run.py --out <folder> [--seeds 1,2,3,4,5] [--periods 12] [--others]
  --others  the moves that are not pumps, with the switch on only (line R4), into <folder>/others.
It builds the movement score's own probe. One game process at a time; it waits while 8 run on the machine; a finished seed is
not run again."""
import argparse
import os
import subprocess
import time

HERE = os.path.dirname(os.path.abspath(__file__))
SCORE = os.path.abspath(f'{HERE}/../../move-score')
ROOT = os.path.abspath(f'{SCORE}/../../../..')
PUMPS = 'pump,pump50,pumpcrouch,pumpcrouch50'


def say(*a):
    print(time.strftime('%H:%M:%S', time.gmtime()), *a, flush=True)


def busy():
    out = subprocess.run(['ps', 'ax', '-o', 'command'], capture_output=True, text=True).stdout
    return sum(1 for l in out.splitlines() if l.split(' ')[0].endswith('node') and 'max-old-space-size' in l)


def finished(path):
    try:
        return open(path).read().rstrip().splitlines()[-1].startswith('{"k":"done"')
    except (OSError, IndexError):
        return False


def main():
    p = argparse.ArgumentParser()
    p.add_argument('--out', required=True)
    p.add_argument('--seeds', default='1,2,3,4,5')
    p.add_argument('--periods', default='12')
    p.add_argument('--others', action='store_true')
    a = p.parse_args()
    top = os.path.abspath(a.out)
    out = f'{top}/others' if a.others else top
    os.makedirs(out, exist_ok=True)
    bundle = f'{top}/move-probe.mjs'
    if not os.path.exists(bundle):
        subprocess.run([f'{ROOT}/node_modules/.bin/rolldown', f'{SCORE}/move-probe.ts', '-o', bundle, '--format', 'esm', '--platform', 'node'], cwd=ROOT, check=True, stdout=subprocess.DEVNULL)
    env = dict(os.environ, EXTRA=open(f'{SCORE}/address.txt').read().strip(), PERIODS=a.periods, OUT_DIR=out, BENCH='off', LEGS='1')
    if a.others:
        env.update(VARIANTS='R=&dipEnd=release', MOVES='straight,sides,bottom,recover,top,snap,legs,legs50,ride')
    else:
        env.update(VARIANTS='C=;R=&dipEnd=release', MOVES=f'straight,straight50,{PUMPS}', ONLY=f'R:{PUMPS}')
    sides = ['R'] if a.others else ['C', 'R']
    for seed in a.seeds.split(','):
        files = [f'{out}/{v}/s{seed}.jsonl' for v in sides]
        if all(finished(f) for f in files):
            say(f'seed {seed}: already done')
            continue
        while busy() >= 8:
            time.sleep(20)
        t = time.time()
        say(f'seed {seed}{" (others)" if a.others else ""}: start')
        with open(f'{out}/s{seed}.log', 'w') as log:
            code = subprocess.run(['nice', '-n', '15', 'node', '--max-old-space-size=6000', bundle], env=dict(env, SEED=seed), stdout=log, stderr=log).returncode
        if code != 0 or not all(finished(f) for f in files):
            raise SystemExit(f'seed {seed}: the game process ended with {code}; see its log in {out}')
        say(f'seed {seed}: {time.time() - t:.0f} s')


main()
