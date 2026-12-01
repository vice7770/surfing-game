"""Coordinator's own controls and line 4 for 3.8c (independent of the builder's tools).
1. The switch-off full report against baseline-full.json: every ride line, every field.
2. Balance falls and lasting rides by group (tw-catch, tw-ride, med, big; his way inside med), for today (the baseline),
   braced (3.8a's switch-on full report), on and body; line 4 = no group with more balance falls than today.
3. Regressions by the report's rule as CLAUDE.md words it: a lasting ride that now falls; a balance fall 0.25 s or more
   sooner (both the strict > 0.25 and the >= 0.25 readings); a lowest reserve more than 0.10 lower."""
import json, sys
S, W = sys.argv[1], sys.argv[2]
base = {r['id']: r for r in json.load(open(f'{W}/docs/research/stability/baseline-full.json'))['rides']}
def rides(p): return {r['id']: r for r in map(json.loads, open(p))}
RUN = {'braced': f'{S}/38a/full-on/rides.jsonl', 'off': f'{S}/38c/full-off/rides.jsonl', 'on': f'{S}/38c/full-on/rides.jsonl', 'body': f'{S}/38c/full-body/rides.jsonl'}
R = {k: rides(v) for k, v in RUN.items()}
off = R['off']
same = sum(1 for k in base if k in off and off[k] == base[k])
diff = [k for k in base if k in off and off[k] != base[k]]
print(f'switch-off vs baseline: {same} of {len(base)} identical in every field; differing {len(diff)}; missing {len([k for k in base if k not in off])}; extra {len([k for k in off if k not in base])}')
for k in diff[:3]:
    print('  ', k, {f: (base[k].get(f), off[k].get(f)) for f in set(base[k]) | set(off[k]) if base[k].get(f) != off[k].get(f)})
def grp(r): return r['group']
bal = lambda r: r['stood'] and r['fell'] and r['cause'] == 'balance'
lasts = lambda r: r['stood'] and not r['fell'] and not r['cut']
hisway = lambda r: 'hisway' in r['script']
print('\nbalance falls / lasting by group: today | braced | on | body')
for g in ('tw-catch', 'tw-ride', 'med', 'big'):
    cells = []
    for name, D in (('today', base), ('braced', R['braced']), ('on', R['on']), ('body', R['body'])):
        rs = [r for r in D.values() if grp(r) == g]
        cells.append(f'{sum(map(bal, rs))}/{sum(map(lasts, rs))}' + (f' (his way {sum(1 for r in rs if bal(r) and hisway(r))})' if g == 'med' else ''))
    print(f'  {g:9s}', ' | '.join(cells))
def regress(D, strict):
    out = []
    for k, b in base.items():
        r = D.get(k)
        if r is None: continue
        why = []
        if lasts(b) and r['stood'] and r['fell']: why.append('lasted, now falls')
        if b['stood'] and b['fell'] and bal(r):  # the report's rule: now a balance fall, the baseline's fall of any cause
            d = b['fellAt'] - r['fellAt']
            if (d > 0.25 + 1e-9) if strict else (d >= 0.25 - 1e-9): why.append(f'{d:.2f} s sooner')
        if b.get('lowest') is not None and r.get('lowest') is not None and b['lowest'] - r['lowest'] > 0.10 + 1e-9: why.append(f"reserve {b['lowest']:.3f}->{r['lowest']:.3f}")
        if why: out.append((k, why))
    return out
for name in ('braced', 'on', 'body'):
    a, b = regress(R[name], True), regress(R[name], False)
    print(f'\n{name}: regression rides strict {len(a)} (lines {sum(len(w) for _, w in a)}); with ">= 0.25" {len(b)}; added by ">=": {[k for k, _ in b if k not in dict(a)]}')
README_ON = '''tw-ride:compress:straight tw-ride:hisway tw-ride:crouch:straight tw-ride:none:right big:s1:w8:snap:right big:s3:w6:snap:right
tw-catch:snap:right big:s3:w6:none:left big:s2:w16:crouch:left med:s1:w6:hisway med:s2:w11:hisway med:s1:w10:hisway med:s3:w6:none:left
big:s3:w3:compress:left big:s3:w3:crouch:left med:s2:w6:hisway med:s3:w12:hisway tw-catch:crouch:straight tw-catch:none:right
big:s1:w9:snap:right big:s3:w3:snap:left med:s3:w12:none:right'''.split()
mine = dict(regress(R['on'], True))
print('\non: in the README, not mine:', [k for k in README_ON if k not in mine])
print('on: mine, not in the README:', [k for k in mine if k not in README_ON])
for k in [k for k in README_ON if k not in mine]:
    b, r = base[k], R['on'][k]
    print('  ', k, {f: (b.get(f), r.get(f)) for f in ('stood', 'fell', 'fellAt', 'cause', 'cut', 'lowest')})
k = 'tw-catch:snap:straight'; b, r = base[k], R['on'][k]
print('  ', k, {f: (b.get(f), r.get(f)) for f in ('stood', 'fell', 'fellAt', 'cause', 'cut', 'lowest')})
