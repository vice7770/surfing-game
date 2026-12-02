"""Coordinator's own controls, line 3 and line 4 for 3.8g (adapted from my 3.8e reader p11e.py; independent of the builder's tools).
1. The switch-off full report against baseline-full.json (every ride line, every field), its test-wave rides against
   baseline-quick.json, and the switch-off quick report against baseline-quick.json.
2. Balance falls and lasting rides by group, today (the baseline) | braced (3.8a's switch-on full report) | A-H; Big by stance.
3. Line 3 on every ride: lasting rides lost against today and against braced (beyond braced's own).
4. Regressions by the report's rule (strict > 0.25 s) and the '>= 0.25' reading; braced's kept and fixed; the arm's own.
5. A-H's 72 Big deep turns against the bench's A-H labels (stood, fell, cause, fellAt)."""
import json
O = '/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/7f68bd0b-0784-4918-a0d6-f8978afbced6/scratchpad'
G = '/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad/38g'
W = '/Users/vicentealmeida/Documents/Codex/surfing-game/.claude/worktrees/edge-ahead'
base = {r['id']: r for r in json.load(open(f'{W}/docs/research/stability/baseline-full.json'))['rides']}
quick = {r['id']: r for r in json.load(open(f'{W}/docs/research/stability/baseline-quick.json'))['rides']}
def rides(p): return {r['id']: r for r in map(json.loads, open(p))}
R = {'braced': rides(f'{O}/38a/full-on/rides.jsonl'), 'off': rides(f'{G}/full-off/rides.jsonl'), 'A-H': rides(f'{G}/full-A-H/rides.jsonl')}
quick_off = rides(f'{G}/quick-off/rides.jsonl'); off = R['off']
same = sum(1 for k in base if k in off and off[k] == base[k])
print(f'switch-off full vs baseline-full: {same} of {len(base)} identical; differing {[k for k in base if k in off and off[k] != base[k]][:5]}; missing {len([k for k in base if k not in off])}; extra {len([k for k in off if k not in base])}')
qs = sum(1 for k in quick if k in off and off[k] == quick[k])
print(f'switch-off full\'s test-wave rides vs baseline-quick: {qs} of {len(quick)} identical')
qq = sum(1 for k in quick if k in quick_off and quick_off[k] == quick[k]); print(f'switch-off quick vs baseline-quick: {qq} of {len(quick)} identical; rides {len(quick_off)}')
print(f'A-H full: {len(R["A-H"])} rides; missing vs baseline {len([k for k in base if k not in R["A-H"]])}')
bal = lambda r: r['stood'] and r['fell'] and r['cause'] == 'balance'
lasts = lambda r: r['stood'] and not r['fell'] and not r['cut']
hisway = lambda r: 'hisway' in r['script']
print('\nbalance falls / lasting by group: today | braced | A-H')
for g in ('tw-catch', 'tw-ride', 'med', 'big'):
    cells = []
    for name, Dd in (('today', base), ('braced', R['braced']), ('A-H', R['A-H'])):
        rs = [r for r in Dd.values() if r['group'] == g]
        cells.append(f'{sum(map(bal, rs))}/{sum(map(lasts, rs))}' + (f' (his way {sum(1 for r in rs if bal(r) and hisway(r))})' if g == 'med' else ''))
    print(f'  {g:9s}', ' | '.join(cells))
print('big by stance (balance falls): today | braced | A-H')
for stc in ('none', 'compress', 'crouch', 'snap', 'hisway'):
    print(f'  {stc:9s}', ' | '.join(str(sum(map(bal, [r for r in Dd.values() if r['group'] == 'big' and r['script'].split(':')[0] == stc]))) for Dd in (base, R['braced'], R['A-H'])))
# line 4 against braced: balance falls per group counting only losses beyond braced's own (rides braced loses are scored as today)
print('\nline 4 against braced (A-H with braced\'s own lost rides scored as today):')
lostB_own = {k for k in base if lasts(base[k]) and k in R['braced'] and not lasts(R['braced'][k])}
for g in ('tw-catch', 'tw-ride', 'med', 'big'):
    ks = [k for k in base if base[k]['group'] == g]
    n = sum(bal(base[k]) if k in lostB_own else bal(R['A-H'][k]) for k in ks)
    print(f'  {g:9s} A-H less braced\'s own losses {n}; today {sum(bal(base[k]) for k in ks)}')
lostT = [k for k in base if lasts(base[k]) and k in R['A-H'] and not lasts(R['A-H'][k])]
lostBr = [k for k in base if lasts(base[k]) and k in R['braced'] and not lasts(R['braced'][k])]
print(f'\nline 3, every ride: today lasts {sum(map(lasts, base.values()))}; A-H loses {len(lostT)}: {lostT}')
print(f'  braced loses {len(lostBr)}: {lostBr}')
print(f'  A-H beyond braced\'s own: {[k for k in lostT if k not in lostBr]}; braced\'s that A-H keeps: {[k for k in lostBr if k not in lostT]}')
for k in lostT: print('   ', k, {f: (base[k].get(f), R['A-H'][k].get(f)) for f in ('fell', 'fellAt', 'cause', 'lowest')})
def regress(Dd, strict):
    out = {}
    for k, b in base.items():
        r = Dd.get(k)
        if r is None: continue
        why = []
        if lasts(b) and r['stood'] and r['fell']: why.append('lasted, now falls')
        if b['stood'] and b['fell'] and bal(r):
            d = b['fellAt'] - r['fellAt']
            if (d > 0.25 + 1e-9) if strict else (d >= 0.25 - 1e-9): why.append(f'{d:.2f} s sooner')
        if b.get('lowest') is not None and r.get('lowest') is not None and b['lowest'] - r['lowest'] > 0.10 + 1e-9: why.append(f"reserve {b['lowest']:.3f}->{r['lowest']:.3f}")
        if why: out[k] = why
    return out
rb = regress(R['braced'], True); a = regress(R['A-H'], True); b = regress(R['A-H'], False)
print(f'\nbraced: {len(rb)} regression rides ({sum(len(w) for w in rb.values())} lines)')
print(f'A-H: strict {len(a)} rides ({sum(len(w) for w in a.values())} lines); ">= 0.25" adds {[k for k in b if k not in a]}')
print('  braced\'s kept:', sum(1 for k in rb if k in a), 'of', len(rb), '| fixed:', [k for k in rb if k not in a])
for k in a:
    if k not in rb:
        bb, r = base[k], R['A-H'][k]
        print('  own:', k, a[k], {f: (bb.get(f), r.get(f)) for f in ('fell', 'fellAt', 'cause', 'lowest')})
for k in a:
    if k in rb and a[k] != rb[k]: print('  braced\'s, different reason:', k, 'braced', rb[k], 'A-H', a[k])
# 5. the 72 Big deep turns against the bench labels
bench = rides(f'{G}/runs/A-H/rides.jsonl')
deep = [k for k in R['A-H'] if k.startswith('big:') and k.split(':')[3] in ('compress', 'crouch') and k.split(':')[4] in ('left', 'right')]
eq = sum(1 for k in deep if k in bench and all(R['A-H'][k].get(f) == bench[k].get(f) for f in ('stood', 'fell', 'cause', 'fellAt')))
print(f'\nA-H full\'s Big deep turns vs the bench\'s labels: {eq} of {len(deep)} equal on stood, fell, cause, fellAt; differing {[k for k in deep if k in bench and not all(R["A-H"][k].get(f) == bench[k].get(f) for f in ("stood","fell","cause","fellAt"))][:5]}')
