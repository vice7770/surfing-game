"""3.9k part 5: the byte controls (REGISTRATION §6).

usage: SCRATCH=<scratch> python3 -I controls.py flat|canyon [T/2 K/2 ...]

C-off: the switch off against part 4's rows, byte for byte, the climb rows (cd, cj, cs) and the wall-clock rows
(control, built, done) left out.
C-on: with an arm on, every row that is not a fall's row (flat: fw, fwx; Canyon: sw, swx; the climb rows) against off's.
C-on tails (free check): each arm's fall rows up to the step off first climbs on, against off's (the switch can act no sooner).
"""
import json
import os
import sys

S = os.environ['SCRATCH']
A5 = f'{S}/39k5/runs'
A4 = f'{S}/39k4/runs'
CLIMB = {'cd', 'cj', 'cs'}
CLOCK = {'control', 'built', 'done'}
ARMS = ('world', 'water', 'rail')


def lines(path, drop):
    out = []
    for line in open(path):
        kind = json.loads(line)['kind']
        if kind not in drop:
            out.append((kind, line))
    return out


def compare(name, a, b):
    same = sum(1 for x, y in zip(a, b) if x[1] == y[1])
    ok = len(a) == len(b) and same == len(a)
    print(f"  {'PASS' if ok else 'FAIL'} {name}: {same} of {len(b)} rows equal ({len(a)} here)")
    if not ok:
        for i, (x, y) in enumerate(zip(a, b)):
            if x[1] != y[1]:
                print(f'       first difference at row {i} ({x[0]} / {y[0]}):\n         {x[1][:200]}\n         {y[1][:200]}')
                break
    return ok


def flat():
    ok = True
    print('C-off, flat (against part 4)')
    for mine, theirs in (('off-T', 'h1-T'), ('off-K', 'h1-K'), ('c1-off', 'c1')):
        ok &= compare(f'{mine} against part 4 {theirs}', lines(f'{A5}/flat/{mine}.jsonl', CLIMB | CLOCK), lines(f'{A4}/flat/{theirs}.jsonl', CLIMB | CLOCK))
    print('C-on, flat (the lie, cruise, sprint and duck dive rows against off)')
    fall = CLIMB | CLOCK | {'fw', 'fwx'}
    for arm in ARMS:
        for w in ('T', 'K'):
            if os.path.exists(f'{A5}/flat/{arm}-{w}.jsonl'):
                ok &= compare(f'{arm}-{w} against off-{w}', lines(f'{A5}/flat/{arm}-{w}.jsonl', fall), lines(f'{A5}/flat/off-{w}.jsonl', fall))
        ok &= compare(f'c1-{arm} against c1-off', lines(f'{A5}/flat/c1-{arm}.jsonl', CLIMB | CLOCK), lines(f'{A5}/flat/c1-off.jsonl', CLIMB | CLOCK))
    return ok


def first_joins(path):
    """Per fall (script, wave): the time off first climbs on."""
    out = {}
    for line in open(path):
        r = json.loads(line)
        if r['kind'] == 'cj':
            out.setdefault((r['script'], r['wave']), r['t'])
    return out


def canyon(seas):
    ok = True
    for sea in seas:
        w, seed = sea.split('/')
        off = f'{A5}/h2/{w}/off/big_s{seed}.jsonl'
        print(f'{w} seed {seed}')
        ok &= compare('C-off: off against part 4', lines(off, CLIMB | CLOCK), lines(f'{A4}/h2/b1/{w}/big_s{seed}.jsonl', CLIMB | CLOCK))
        tail = CLIMB | CLOCK | {'sw', 'swx'}
        joins = first_joins(off)
        for arm in ARMS:
            path = f'{A5}/h2/{w}/{arm}/big_s{seed}.jsonl'
            if not os.path.exists(path):
                continue
            ok &= compare(f'C-on: {arm}, every row but the falls\' against off', lines(path, tail), lines(off, tail))

            def before(p):
                out = []
                for line in open(p):
                    r = json.loads(line)
                    if r['kind'] in ('sw', 'cd') and r['t'] < joins.get((r['script'], r['wave']), float('inf')) - 1e-6:
                        out.append((r['kind'], line))
                return out
            ok &= compare(f'C-on tails: {arm}, the falls\' rows before off first climbs on', before(path), before(off))
    return ok


if sys.argv[1] == 'flat':
    result = flat()
else:
    result = canyon(sys.argv[2:])
print('ALL PASS' if result else 'A CONTROL FAILED')
