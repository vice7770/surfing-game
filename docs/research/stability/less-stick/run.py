#!/usr/bin/env python3
"""3.6w's probe runner (README §0.4): 3.6u's, with this round's machine rule (at most --own, default 4, of this round's
game processes at once, counted machine-wide: `node --max-old-space-size=` with `/36w/` in the command; a new one only
while fewer than 8 run machine-wide) and one more set, `part1`: the bench's drives `compress|crouch|hisway:left|right` at
the full stick's three lengths (L = 1.0 by the plain names, 0.5 and 0.75 by `<drive>@<L>:<side>`, this round's probe)
and `twin` (the report's wave rule), on Canyon Big seeds 1-3.

3.6u's probe runner (README §0.4): 3.6t's, unchanged but for this round's machine rule: at most --own (default 6) of this
round's game processes at once, counted machine-wide (`node --max-old-space-size=` with `/36u/` in the command: this
runner's, the stability reports' rides and the byte check), and a new one started only while fewer than 8 game processes
(`node --max-old-space-size=`, any builder's) run machine-wide.

3.6t's probe runner (README §0.5): 3.6p's, with this round's machine rule (at most --own, default 4, of its own game
processes; a new one started only while fewer than 8 game processes, any builder's, run machine-wide) and one more set,
`twins` (3.6d's twin probe on Big seeds 1-3, SCRIPTS = TWINS = compress:straight,crouch:straight, into <root>/<name>/).

3.6p's header:
3.6p's probe runner (README §2.4): 3.6j's, with the machine rule of this round: at most 2 of its own game processes, and a
new one started only while fewer than 8 game processes (`node --max-old-space-size=…`, any builder's) run machine-wide.

3.6j's probe runner (README §0.4), 3.6i's with this round's sets: first-probe.mjs over configurations, at most 8 game processes machine-wide.

    python3 -I run.py --bundle <entry-probe.mjs> --root <dir> [--set screen|extra] [--tw] CONFIG [CONFIG ...]

A CONFIG is `name=<switches>` (`e2=&turnPlan=0.25`) or `name=knobs:<KNOBS>`. Each writes <root>/<name>/big_s<seed>.jsonl
(Canyon Big, seeds 1-3, PERIODS 12) and, with --tw, <root>/<name>/tw-<catch|ride>_<stance>_<left|right>.jsonl for the
test wave's eight deep turns, named as the benchmark's report names them, so that
`stability-report.mjs --mode full --reuse --only big|tw- --out <root>/<name>` measures every ride.
"""
import argparse, os, subprocess, time

BASE = '&cueLater=on&plantFloor=6'
DEEP = ['compress:left', 'compress:right', 'crouch:left', 'crouch:right']
SCREEN = DEEP + ['hisway:left', 'hisway:right', 'release0:left', 'release0:right', 'compress:straight', 'crouch:straight', 'none:left', 'none:right', 'snap:left', 'snap:right', 'twin']
EXTRA = ['release0.2:left', 'release0.2:right', 'release0.4:left', 'release0.4:right', 'release0.6:left', 'release0.6:right', 'release0',
         'none:rev', 'compress:rev', 'crouch:rev', 'none:long', 'compress:long', 'crouch:long', 'twin']
CAP = 8
PART1 = [f'{d}{l}:{s}' for l in ('', '@0.75', '@0.5') for d in ('compress', 'crouch', 'hisway') for s in ('left', 'right')] + ['twin']
TWIN = ['compress:straight', 'crouch:straight']
OWN = 4


def running():
    # 3.6u amendment 1: anchored at the command's start, so a shell whose script text holds the pattern is not counted.
    return len(subprocess.run(['pgrep', '-f', '^([^ ]*/)?node --max-old-space-size='], capture_output=True, text=True).stdout.split())


def mine():
    # 3.6u: this round's own game processes machine-wide (its bundles live under <scratch>/36u/), reports' rides included.
    return len(subprocess.run(['pgrep', '-f', '^([^ ]*/)?node --max-old-space-size=[^ ]* [^ ]*/36w/'], capture_output=True, text=True).stdout.split())


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--bundle', required=True)
    ap.add_argument('--root', required=True)
    ap.add_argument('--set', default='screen')
    ap.add_argument('--tw', action='store_true')
    ap.add_argument('--big', default='on')
    ap.add_argument('--cap', type=int, default=CAP)
    ap.add_argument('--own', type=int, default=OWN)
    # 3.6w: the runner's own cap, re-read from this file on every pass when given (the round's launcher lowers it while a
    # stability report holds three of the round's four slots); never above --own.
    ap.add_argument('--own-file')
    ap.add_argument('configs', nargs='+')
    a = ap.parse_args()
    queue = []
    for c in a.configs:
        # 3.6w: `<set>:<name>=<switches>` runs that config on its own set (`part1:off=`); otherwise --set.
        head, _, spec = c.partition('=')
        cset, _, name = head.rpartition(':')
        scripts = (SCREEN if cset == 'screen' else TWIN if cset == 'twins' else PART1 if cset == 'part1' else EXTRA) if cset else \
            (SCREEN if a.set == 'screen' else TWIN if a.set == 'twins' else PART1 if a.set == 'part1' else EXTRA)
        tw = a.tw and (cset or a.set) == 'screen'
        knobs, extra = '', BASE
        if spec.startswith('knobs:'):
            knobs = spec[len('knobs:'):]
        else:
            extra = BASE + spec
        d = os.path.join(a.root, name)
        os.makedirs(d, exist_ok=True)
        if a.big == 'on':
            for seed in (1, 2, 3):
                env = {'MODE': 'organic', 'SWELL': 'big', 'SEED': str(seed), 'PERIODS': '12', 'SCRIPTS': ','.join(scripts), 'EXTRA': extra,
                       'HOLD': '5', 'TURN_AT': '1', 'TURN_FOR': '1', 'OUT': os.path.join(d, f'big_s{seed}.jsonl')}
                if (cset or a.set) == 'twins': env['TWINS'] = ','.join(scripts)
                if knobs: env['KNOBS'] = knobs
                queue.append((10, name, f'big s{seed}', env))
        if tw:
            for tw in ('catch', 'ride'):
                for s in DEEP:
                    env = {'MODE': 'tw', 'TW': tw, 'SCRIPT': s, 'EXTRA': extra, 'HOLD': '5', 'TURN_AT': '1', 'TURN_FOR': '1',
                           'OUT': os.path.join(d, f"tw-{tw}_{s.replace(':', '_')}.jsonl")}
                    if knobs: env['KNOBS'] = knobs
                    queue.append((1, name, f'tw-{tw} {s}', env))
    live = []
    while queue or live:
        still = []
        for (p, n, s, t) in live:
            if p.poll() is None: still.append((p, n, s, t))
            else: print(f'{time.strftime("%H:%M:%S", time.gmtime())} done {n} {s} exit {p.returncode} in {time.time() - t:.0f} s', flush=True)
        live = still
        own = a.own
        if a.own_file:
            try: own = min(a.own, int(open(a.own_file).read().strip()))
            except (OSError, ValueError): own = 0
        while queue and len(live) < own and mine() < a.own and running() < a.cap:
            _, name, label, env = queue.pop(0)
            log = open(env['OUT'].replace('.jsonl', '.log'), 'w')
            p = subprocess.Popen(['node', '--max-old-space-size=3200', a.bundle], env={**os.environ, **env}, stdout=log, stderr=log)
            print(f'{time.strftime("%H:%M:%S", time.gmtime())} start {name} {label} ({len(queue)} queued)', flush=True)
            live.append((p, name, label, time.time()))
            time.sleep(2)
        time.sleep(5)


if __name__ == '__main__':
    main()
