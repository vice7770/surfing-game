#!/usr/bin/env python3
"""3.6y's identities (README §0.8, control 3, and §0.5, §0.6), by 3.6x's `ident.py` rule (run as a subprocess).

    python3 -I checks.py search <scratch>     every search process: its first generation's no-plan controls against 3.6j's
                                              off rows, and every restored generation's control against its first (`ctl`)
    python3 -I checks.py matrix <scratch>     every matrix process: its no-plan controls against 3.6j's off rows; the
                                              diagonal (each kept plan on its own case against its library search ride);
                                              Part 1b's best plans on their own cases against their search rides
    python3 -I checks.py confirm <scratch>    every confirmation replay against its matrix ride
"""
import glob, json, os, subprocess, sys

MODE, S = sys.argv[1], sys.argv[2]
H = os.path.dirname(os.path.abspath(__file__))
U = f'{S}/36y'


def ident(*a):
    return subprocess.run([sys.executable, '-I', f'{H}/ident.py', *a], capture_output=True, text=True).stdout.strip()


def control(p):
    for line in open(p):
        if line.startswith('{"kind":"control"'): return json.loads(line)


n = bad = 0
if MODE == 'search':
    for p in sorted(glob.glob(f'{U}/p1/*.jsonl')):
        c = control(p)
        ctl = [json.loads(l) for l in open(p) if l.startswith('{"kind":"ctl"')]
        gens = len({o['gen'] for o in ctl})
        same = sum(o['same'] for o in ctl)
        for sc in sorted({o['script'] for o in ctl}):
            r = ident('ctl', p, f"{S}/36j/scr/off/big_s{c['seed']}.jsonl", str(c['wave']), sc)
            ok = r.startswith('identical')
            n += 1; bad += 0 if ok else 1
            print(f"{os.path.basename(p)} {sc}: generation 0 against 3.6j: {r}")
        print(f"{os.path.basename(p)}: {gens} generations, restored controls identical to the first: {same} of {len(ctl)}" + ('' if same == len(ctl) else '  **NOT EXACT**'))
        bad += len(ctl) - same
elif MODE == 'matrix':
    L = json.load(open(f'{U}/library.json'))
    for p in sorted(glob.glob(f'{U}/matrix/s*w*.jsonl')):
        c = control(p)
        for sc in ('compress:left', 'compress:right'):
            r = ident('ctl', p, f"{S}/36j/scr/off/big_s{c['seed']}.jsonl", str(c['wave']), sc)
            n += 1; bad += 0 if r.startswith('identical') else 1
            print(f"{os.path.basename(p)} control {sc} against 3.6j: {r}")
        for kind, book in (('lib', L['library']), ('cmd', L['cmd'])):
            for cid, o in book.items():
                if kind == 'lib' and not o['kept']: continue
                if not cid.startswith(f"big:s{c['seed']}:w{c['wave']}:"): continue
                sc = cid.split(':', 3)[3]
                r = ident('ride', p, f'{kind}:{cid}@{sc}', o['from']['file'], o['from']['rid'])
                n += 1; bad += 0 if r.startswith('identical') else 1
                print(f"{os.path.basename(p)} {kind} {cid} on its own case against its search ride: {r}")
elif MODE == 'confirm':
    for p in sorted(glob.glob(f'{U}/confirm/s*w*.jsonl')):
        c = control(p)
        plans = json.load(open(p.replace('.jsonl', '.plans.json')))
        mx = f"{U}/matrix/s{c['seed']}w{c['wave']}.jsonl"
        for q in plans:
            i, j = q['tag'][5:].split('>')
            r = ident('ride', p, q['tag'], mx, f"lib:{i}@{q['script']}")
            n += 1; bad += 0 if r.startswith('identical') else 1
            print(f"{os.path.basename(p)} {j} with the plan of {i}: replay against the matrix ride: {r}")
print(f'\n{n - bad} of {n} identities hold' if MODE != 'search' else f'\nchecks failing: {bad}')
