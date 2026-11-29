#!/usr/bin/env python3
"""3.6y Part 1 and Part 1b's read (README §0.4, §0.5): the library and the commands-only searches, from the `ride` rows.

For each of the 36 cases, the library plan is the best ride (highest score, the earlier `n` on a tie) of its
generator-seed-1, all-channel search: for 3.6x's 8 cases in `<scratch>/36x/p1/*.jsonl` (rng 1; s1 w5 from the re-run), for
the 28 new ones in `<scratch>/36y/p1/*.jsonl`. Kept if that ride lasts. Part 1b: the best ride of each `free: cmd` search.
Writes `<scratch>/36y/library.json` and, per wave, `<scratch>/36y/matrix/s<seed>w<wave>.plans.json` (every kept plan as
`lib:<case>`, and on Part 1b's waves its best plans as `cmd:<case>`, each ridden on both sides by MODE=matrix).

    python3 -I library.py <scratch> <cases.json> > library.md
"""
import collections, glob, json, os, sys

S, CASES = sys.argv[1], sys.argv[2]
C = json.load(open(CASES))['cases']
byid = {c['id']: c for c in C}
X36 = {'big:s1:w5:compress:left', 'big:s1:w5:compress:right', 'big:s2:w6:compress:left', 'big:s2:w10:compress:right',
       'big:s3:w6:compress:left', 'big:s3:w6:compress:right', 'big:s3:w3:compress:left', 'big:s1:w11:compress:right'}
FALL6 = ['big:s1:w5:compress:left', 'big:s1:w5:compress:right', 'big:s2:w6:compress:left', 'big:s2:w10:compress:right',
         'big:s3:w6:compress:left', 'big:s3:w6:compress:right']


def rides(paths, want):
    """{(case, free): [ride rows in order]} for rng-1 rides whose case is in `want`."""
    out = collections.defaultdict(list)
    for p in paths:
        seed = wave = None
        for line in open(p):
            if line.startswith('{"kind":"control"'):
                o = json.loads(line); seed, wave = o['seed'], o['wave']
            elif line.startswith('{"kind":"ride"'):
                o = json.loads(line)
                cid = f"big:s{seed}:w{wave}:{o['script']}"
                if o['rng'] == 1 and cid in want:
                    o['_file'] = p
                    out[(cid, o.get('free', 'all'))].append(o)
    return out


R = rides(sorted(glob.glob(f'{S}/36x/p1/*.jsonl')), X36)
R2 = rides(sorted(glob.glob(f'{S}/36y/p1/*.jsonl')), set(byid) - X36 | set(FALL6))
for k, v in R2.items():
    if k[0] in X36 and k[1] == 'all': continue  # never: 3.6x's cases are not searched again
    R[k] = v


def best(rows):
    return max(rows, key=lambda o: (o['score'], -o['n']))


def progress(rows):
    out, b = {}, float('-inf')
    for o in sorted(rows, key=lambda o: o['n']):
        b = max(b, o['score'])
        if o['n'] in (25, 50, 100, 200, 300, 400): out[o['n']] = b
    return out


fmt = lambda x, n=1: '-' if x is None else f'{x:.{n}f}'
lib, cmd = {}, {}
print('# 3.6y Part 1: the library (one plan per case, its search ride)\n')
print('| # | case | today | plan: lasts / falls (tS) | H (target) | V (guard) | lowest | lasts / target / guard | kept | rides | best at 25/50/100/200/300/400 | lasted |')
print('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |')
for c in C:
    rows = R.get((c['id'], 'all'), [])
    if not rows:
        print(f"| {c['n']} | `{c['id']}` | {c['today']} | not searched yet | | | | | | | | |"); continue
    b = best(rows)
    mt = b['lasts'] and b['h25'] is not None and b['h25'] >= c['target']
    mg = b['lasts'] and b['v25'] is not None and b['v25'] >= c['guard']
    lib[c['id']] = {'n': c['n'], 'values': b['values'], 'from': {'file': b['_file'], 'rid': f"s{b['search']}:g{b['gen']}:k{b['k']}", 'n': b['n']},
                    'score': b['score'], 'lasts': b['lasts'], 'fellAt': b['fellAt'], 'h25': b['h25'], 'v25': b['v25'], 'lowest': b['lowest'],
                    'target': mt, 'guard': mg, 'kept': bool(b['lasts']), 'rides': len(rows), 'in36x': c['id'] in X36}
    pr = progress(rows)
    out = 'lasts' if b['lasts'] else f"falls at {fmt(b['fellAt'], 2)}"
    print(f"| {c['n']} | `{c['id']}` | {c['today']} | {out} | {fmt(b['h25'])} ({c['target']:.1f}) | {fmt(b['v25'], 2)} ({c['guard']:.2f}) | {fmt(b['lowest'], 3)} | "
          f"{'y' if b['lasts'] else 'n'} / {'y' if mt else 'n'} / {'y' if mg else 'n'} | {'**kept**' if b['lasts'] else 'dropped'} | {len(rows)} | "
          f"{' / '.join(fmt(pr.get(n)) for n in (25, 50, 100, 200, 300, 400))} | {sum(1 for o in rows if o['lasts']) / len(rows):.0%} |")
L = list(lib.values())
print(f"\n**Searched: {len(L)} of 36. Kept (the plan lasts on its own case): {sum(o['kept'] for o in L)}; lasting and meeting the target: "
      f"{sum(o['kept'] and o['target'] for o in L)}; lasting and meeting the guard: {sum(o['kept'] and o['guard'] for o in L)}; all three: "
      f"{sum(o['kept'] and o['target'] and o['guard'] for o in L)}.**")
for kind in ('balance', 'wave', 'lasts'):
    g = [lib[c['id']] for c in C if c['id'] in lib and c['today'].split(' ')[0] == kind]
    print(f"- today {kind}: {len(g)} searched, {sum(o['kept'] for o in g)} kept, {sum(o['kept'] and o['target'] and o['guard'] for o in g)} with all three")

print('\n# 3.6y Part 1b: the two commands alone (search rides; the call needs the fresh replays)\n')
print('| case | today | best: lasts / falls | H (target) | V (guard) | lowest | all three | best at 25/50/100/200/300/400 | lasted |')
print('| --- | --- | --- | --- | --- | --- | --- | --- | --- |')
for cid in FALL6:
    rows = R.get((cid, 'cmd'), [])
    c = byid[cid]
    if not rows: print(f'| `{cid}` | {c["today"]} | not searched yet | | | | | | |'); continue
    b = best(rows)
    three = b['lasts'] and b['h25'] is not None and b['h25'] >= c['target'] and b['v25'] is not None and b['v25'] >= c['guard']
    cmd[cid] = {'values': b['values'], 'from': {'file': b['_file'], 'rid': f"s{b['search']}:g{b['gen']}:k{b['k']}", 'n': b['n']}, 'score': b['score'],
                'lasts': b['lasts'], 'fellAt': b['fellAt'], 'h25': b['h25'], 'v25': b['v25'], 'lowest': b['lowest'], 'three': three, 'rides': len(rows)}
    pr = progress(rows)
    print(f"| `{cid}` | {c['today']} | {'lasts' if b['lasts'] else 'falls at ' + fmt(b['fellAt'], 2)} | {fmt(b['h25'])} ({c['target']:.1f}) | {fmt(b['v25'], 2)} ({c['guard']:.2f}) | "
          f"{fmt(b['lowest'], 3)} | {'yes' if three else 'no'} | {' / '.join(fmt(pr.get(n)) for n in (25, 50, 100, 200, 300, 400))} | {sum(1 for o in rows if o['lasts']) / len(rows):.0%} |")
print(f"\nPart 1b search rides meeting all three: {sum(o['three'] for o in cmd.values())} of {len(cmd)}")

json.dump({'library': lib, 'cmd': cmd}, open(f'{S}/36y/library.json', 'w'), indent=1)
os.makedirs(f'{S}/36y/matrix', exist_ok=True)
waves = sorted({(c['seed'], c['wave']) for c in C})
for s, w in waves:
    plans = [{'tag': f'lib:{cid}', 'values': o['values']} for cid, o in lib.items() if o['kept']]
    plans += [{'tag': f'cmd:{cid}', 'values': o['values']} for cid, o in cmd.items() if cid.startswith(f'big:s{s}:w{w}:')]
    json.dump(plans, open(f'{S}/36y/matrix/s{s}w{w}.plans.json', 'w'))
