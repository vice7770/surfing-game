#!/usr/bin/env python3
"""3.7a's identities (README §0.6, controls 2 and 3), by 3.6x's `ident.py` rule (run as a subprocess).

    python3 -I checks.py ahead <scratch>      every `ahead` process: its two no-plan rides against 3.6j's off rows, and
                                              its `sense` rows against 3.6y's matrix `sense` rows (every field)
    python3 -I checks.py tw <scratch>         the test wave's no-plan rides against 3.6j's test-wave off rides
    python3 -I checks.py quick <dir> <baseline.json>   a report's ride lines against the baseline's (every field)
    python3 -I checks.py confirm <scratch>    every confirmation replay against its 3.6y matrix ride
"""
import glob, json, os, subprocess, sys

MODE = sys.argv[1]
H = os.path.dirname(os.path.abspath(__file__))


def ident(*a):
    return subprocess.run([sys.executable, '-I', f'{H}/ident.py', *a], capture_output=True, text=True).stdout.strip()


def first(p, kind):
    with open(p) as f:
        for line in f:
            if line.startswith('{"kind":"%s"' % kind): return json.loads(line)


n = bad = 0
if MODE == 'ahead':
    S = sys.argv[2]
    for p in sorted(glob.glob(f'{S}/36la/ahead/s*w*.jsonl')):
        if first(p, 'done') is None:
            print(f'{os.path.basename(p)}: not finished, not read'); continue
        c = first(p, 'control')
        senses = {o['script']: o for o in (json.loads(l) for l in open(p) if l.startswith('{"kind":"sense"')) if 'rid' not in o}
        theirs = {o['script']: o for o in (json.loads(l) for l in open(f"{S}/36y/matrix/s{c['seed']}w{c['wave']}.jsonl") if l.startswith('{"kind":"sense"')) if 'rid' not in o}
        aheads = sum(1 for l in open(p) if l.startswith('{"kind":"ahead"'))
        for sc in ('compress:left', 'compress:right'):
            r = ident('ctl', p, f"{S}/36j/scr/off/big_s{c['seed']}.jsonl", str(c['wave']), sc)
            ok = r.startswith('identical') and senses.get(sc) == theirs.get(sc)
            n += 1; bad += 0 if ok else 1
            print(f"{os.path.basename(p)} {sc}: against 3.6j's off rows: {r}; sense row equal to 3.6y's: {senses.get(sc) == theirs.get(sc)}")
        print(f"{os.path.basename(p)}: ahead rows {aheads}")
elif MODE == 'tw':
    S = sys.argv[2]
    for p in sorted(glob.glob(f'{S}/36la/tw/off/tw-*.jsonl')):
        r = subprocess.run([sys.executable, '-I', f'{H}/twident.py', p, f'{S}/36j/scr/off/tw/{os.path.basename(p)}'], capture_output=True, text=True).stdout.strip()
        theirs = first(f'{S}/36y/tw/off/{os.path.basename(p)}', 'sense')
        ok = r.startswith('identical') and first(p, 'sense') == theirs
        n += 1; bad += 0 if ok else 1
        na = sum(1 for l in open(p) if l.startswith('{"kind":"ahead"'))
        print(f"{os.path.basename(p)}: against 3.6j's: {r}; sense row equal to 3.6y's: {first(p, 'sense') == theirs}; ahead rows {na}")
elif MODE == 'quick':
    D, B = sys.argv[2], sys.argv[3]
    base = {o['id']: o for o in json.load(open(B))['rides']}
    now = [json.loads(l) for l in open(f'{D}/rides.jsonl')]
    for o in now:
        n += 1
        if base.get(o['id']) != o:
            bad += 1
            b = base.get(o['id']) or {}
            print(f"{o['id']}: differs in {[k for k in set(o) | set(b) if o.get(k) != b.get(k)][:8]}")
    print(f'ride lines: {len(now)}; baseline: {len(base)}; ids equal: {set(base) == {o["id"] for o in now}}')
elif MODE == 'confirm':
    S = sys.argv[2]
    for p in sorted(glob.glob(f'{S}/36la/confirm/s*w*.jsonl')):
        c = first(p, 'control')
        plans = json.load(open(p.replace('.jsonl', '.plans.json')))
        mx = f"{S}/36y/matrix/s{c['seed']}w{c['wave']}.jsonl"
        for q in plans:
            i, j = q['tag'][5:].split('>')
            r = ident('ride', p, q['tag'], mx, f"lib:{i}@{q['script']}")
            n += 1; bad += 0 if r.startswith('identical') else 1
            print(f"{os.path.basename(p)} {j} with the plan of {i}: replay against the matrix ride: {r}")
print(f'\n{n - bad} of {n} hold')
