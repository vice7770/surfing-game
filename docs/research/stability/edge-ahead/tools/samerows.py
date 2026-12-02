"""3.8g control (3.8e's, with 3.8g's o fields aOn, aR*, aM* left out as well; KEEP_EDGE=1 compares 3.8e's five edge fields,
for runs against 3.8e's own rows). 3.8d control (3.8c's, extended): a run's f, o and w rows against a reference run's, field by field, per seed, in order.
Left out: 3.8c's two new w fields (copX, lLen) 3.8d's four new o fields (mK, mX, mS, dC) and 3.8e's five (edOn, edR, edM, edC, pM), which the reference's
probe did not print. SCRIPTS=<a,b> keeps only those scripts' rows in both; SEEDS=<1,2> the seeds read.
usage: [SCRIPTS=..] [SEEDS=..] samerows.py <run dir> <reference dir>"""
import json, os, sys
NEW = {'copX', 'lLen', 'mK', 'mX', 'mS', 'dC', 'edOn', 'edR', 'edM', 'edC', 'pM'}
if os.environ.get('KEEP_EDGE'): NEW = {'copX', 'lLen', 'mK', 'mX', 'mS', 'dC'} if os.environ.get('KEEP_EDGE') == 'all' else {'copX', 'lLen'}
NEW38G = {'aOn'} | {f'a{q}{h}' for q in 'RM' for h in (10, 15, 20, 25, 30, 40)}  # not a prefix: aRaw, aRest, aRoom are old fields
KEEP = set(os.environ['SCRIPTS'].split(',')) if os.environ.get('SCRIPTS') else None
SEEDS = [int(s) for s in os.environ.get('SEEDS', '1,2,3').split(',')]
def rows(p):
    out = []
    for l in open(p):
        if not (l.startswith('{"kind":"f"') or l.startswith('{"kind":"o"') or l.startswith('{"kind":"w"')): continue
        d = json.loads(l)
        if 'script' not in d: continue
        if KEEP is not None and d['script'] not in KEEP: continue
        out.append({k: v for k, v in d.items() if k not in NEW and k not in NEW38G})
    return out
tot = same = 0
for s in SEEDS:
    a, b = rows(f'{sys.argv[1]}/big_s{s}.jsonl'), rows(f'{sys.argv[2]}/big_s{s}.jsonl')
    n = min(len(a), len(b)); eq = sum(1 for i in range(n) if a[i] == b[i])
    first = next((i for i in range(n) if a[i] != b[i]), None)
    print(f'seed {s}: run {len(a)} rows, reference {len(b)}, equal in order {eq}' + ('' if first is None else f'; first difference at row {first}: {a[first].get("script")} w{a[first].get("wave")} tS {a[first].get("tS")}'))
    tot += max(len(a), len(b)); same += eq
print(f'all: {same} of {tot} rows equal')
