"""Runs the movement score: builds the probe, plays the moves seed by seed, one game process at a time, then scores.
usage: python3 -I tools/run.py --mode quick|full|crouch --out <folder> [--address '&switch=..'] [--b 'name=&switch=..'] [--seeds 1,2] [--title <words>]
  --mode crouch  amendment 2's pump between Crouch and Compress, beside the tall one, after a full run in the same folder.
  --address  added to the owner's address (address.txt) on BOTH sides.
  --b        the other side of an A against B: a name and what it adds to A's address. A switch only the rider reads shares
             A's sea and process; any other gets its own process on its own sea (worked out here, by the probe's CHECK).
A seed that is finished is not run again, so a stopped run carries on. Nothing starts while 8 game processes run on the machine."""
import argparse
import json
import os
import re
import subprocess
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
FOLDER = os.path.dirname(HERE)
ROOT = os.path.abspath(f'{FOLDER}/../../../..')
MODES = dict(quick=([1], 8), full=([1, 2, 3, 4, 5], 12), crouch=([1, 2, 3, 4, 5], 12))


def say(*a):
    print(time.strftime('%H:%M:%S', time.gmtime()), *a, flush=True)


def busy():
    out = subprocess.run(['ps', 'ax', '-o', 'command'], capture_output=True, text=True).stdout
    return sum(1 for l in out.splitlines() if l.split(' ')[0].endswith('node') and 'max-old-space-size' in l)


def joined(address, add):
    """The address with `add` behind it. A key `add` gives is taken out of the address first: the game reads the first of two, so a second one would change nothing."""
    for part in filter(None, add.split('&')):
        address = re.sub(r'(?:(?<=[?&])|^)' + part.split('=')[0] + r'=[^&]*&?', '', address)
    return address.rstrip('&') + add


def finished(path):
    try:
        return open(path).read().rstrip().splitlines()[-1].startswith('{"k":"done"')
    except (OSError, IndexError):
        return False


def main():
    p = argparse.ArgumentParser()
    p.add_argument('--mode', choices=MODES, default='quick')
    p.add_argument('--out', required=True)
    p.add_argument('--address', default='')
    p.add_argument('--b')
    p.add_argument('--seeds')
    p.add_argument('--title')
    a = p.parse_args()
    seeds, periods = MODES[a.mode]
    if a.seeds:
        seeds = [int(s) for s in a.seeds.split(',')]
    out = os.path.abspath(a.out)
    os.makedirs(out, exist_ok=True)
    crouch = a.mode == 'crouch'
    if crouch and (a.b or not all(finished(f'{out}/A/s{s}.jsonl') for s in seeds)):
        raise SystemExit('the crouch pump needs the full run first, in the same folder, and takes no --b')
    bundle = f'{out}/move-probe{"-crouch" if crouch else ""}.mjs'
    if not os.path.exists(bundle):
        subprocess.run([f'{ROOT}/node_modules/.bin/rolldown', f'{FOLDER}/move-probe.ts', '-o', bundle, '--format', 'esm', '--platform', 'node'], cwd=ROOT, check=True, stdout=subprocess.DEVNULL)
    extra = joined(open(f'{FOLDER}/address.txt').read().strip(), a.address)
    sides = ['A='] + ([a.b] if a.b else [])
    env = dict(os.environ, EXTRA=extra, PERIODS=str(periods), OUT_DIR=out)
    groups = [(sides, extra)]
    if a.b:
        name, add = a.b.split('=', 1)
        check = subprocess.run(['node', bundle], env=dict(env, VARIANTS=';'.join(sides), CHECK='1', SEED='1'), capture_output=True, text=True, check=True).stdout
        b = json.loads(check.strip().splitlines()[-1])
        if not b['differs']:
            raise SystemExit(f'{a.b}: the game reads no difference in that address')
        say(f'{name} changes {", ".join(b["differs"])}' + (f'; its own sea for {", ".join(b["sea"])}' if b['sea'] else '; on the same sea'))
        if b['sea']:
            groups = [(['A='], extra), ([f'{name}='], joined(extra, add))]
    if crouch:
        # D is the address without `bothHeld`, the crouch pump only: what the quicker turn back does for it (amendment 3).
        groups = [(['C=', 'D=-bothHeld'], extra)]
        env['ONLY'] = 'D:pumpcrouch,pumpcrouch50'
        env['MOVES'] = 'straight,straight50,pump,pump50,pumpcrouch,pumpcrouch50'
    for seed in seeds:
        for variants, address in groups:
            files = [f'{out}/{v.split("=")[0]}/s{seed}.jsonl' for v in variants]
            if all(finished(f) for f in files):
                say(f'seed {seed} {variants}: already done')
                continue
            while busy() >= 8:
                time.sleep(20)
            t = time.time()
            say(f'seed {seed} {variants}: start')
            with open(f'{out}/s{seed}-{variants[0].split("=")[0]}.log', 'w') as log:
                code = subprocess.run(['nice', '-n', '15', 'node', '--max-old-space-size=6000', bundle], env=dict(env, EXTRA=address, VARIANTS=';'.join(variants), SEED=str(seed), BENCH='off'), stdout=log, stderr=log).returncode
            if code != 0 or not all(finished(f) for f in files):
                raise SystemExit(f'seed {seed}: the game process ended with {code}; see its log in {out}')
            say(f'seed {seed}: {time.time() - t:.0f} s')
    if crouch:
        subprocess.run([sys.executable, '-I', f'{HERE}/crouch.py', out], check=True)
        return
    cmd = [sys.executable, '-I', f'{HERE}/score.py', out, '--title', a.title or f'The movement score, {a.mode} run'] + (['--b', a.b.split('=')[0]] if a.b else [])
    subprocess.run(cmd, check=True)


main()
