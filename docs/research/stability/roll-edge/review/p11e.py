"""Coordinator's own controls and line 4 for 3.8d (adapted from my 3.8c reader p11.py; independent of the builder's tools).
1. The switch-off full report against baseline-full.json (every ride line, every field) and its test-wave rides against
   baseline-quick.json.
2. Balance falls and lasting rides by group (tw-catch, tw-ride, med, big; his way inside med; Big by stance), today (the
   baseline), braced (3.8a's switch-on full report), Mb and M; line 4 = no group with more balance falls than today.
3. Regressions by the report's rule (a lasting ride that now falls; a balance fall more than 0.25 s sooner, the baseline's
   fall of any cause; a lowest reserve more than 0.10 lower), and the '>= 0.25' reading; the lasting rides lost anywhere."""
import json
S = '/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/7f68bd0b-0784-4918-a0d6-f8978afbced6/scratchpad'
N = '/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad/38d'
W = '/Users/vicentealmeida/Documents/Codex/surfing-game/.claude/worktrees/roll-edge'
base = {r['id']: r for r in json.load(open(f'{W}/docs/research/stability/baseline-full.json'))['rides']}
quick = {r['id']: r for r in json.load(open(f'{W}/docs/research/stability/baseline-quick.json'))['rides']}
def rides(p): return {r['id']: r for r in map(json.loads, open(p))}
E = N.replace('/38d', '/38e')
R = {'braced': rides(f'{S}/38a/full-on/rides.jsonl'), 'off': rides(f'{E}/full-off/rides.jsonl'),
     'Mb': rides(f'{N}/full-M/rides.jsonl'), 'M': rides(f'{E}/full-E-M/rides.jsonl')}
quick_off = rides(f'{E}/quick-off/rides.jsonl')
off = R['off']
same = sum(1 for k in base if k in off and off[k] == base[k])
print(f'switch-off vs baseline-full: {same} of {len(base)} identical; differing {[k for k in base if k in off and off[k] != base[k]][:5]}; missing {len([k for k in base if k not in off])}; extra {len([k for k in off if k not in base])}')
qs = sum(1 for k in quick if k in off and off[k] == quick[k])
qq = sum(1 for k in quick if k in quick_off and quick_off[k] == quick[k]); print(f'quick-off (final code) vs baseline-quick: {qq} of {len(quick)} identical; rides {len(quick_off)}')
print(f'switch-off vs baseline-quick: {qs} of {len(quick)} identical; differing {[k for k in quick if k in off and off[k] != quick[k]][:5]}')
for name in ('Mb', 'M'):
    print(f'{name}: {len(R[name])} rides; missing vs baseline {len([k for k in base if k not in R[name]])}')
bal = lambda r: r['stood'] and r['fell'] and r['cause'] == 'balance'
lasts = lambda r: r['stood'] and not r['fell'] and not r['cut']
hisway = lambda r: 'hisway' in r['script']
print('\nbalance falls / lasting by group: today | braced | M(3.8d) | E-M')
for g in ('tw-catch', 'tw-ride', 'med', 'big'):
    cells = []
    for name, Dd in (('today', base), ('braced', R['braced']), ('Mb', R['Mb']), ('M', R['M'])):
        rs = [r for r in Dd.values() if r['group'] == g]
        cells.append(f'{sum(map(bal, rs))}/{sum(map(lasts, rs))}' + (f' (his way {sum(1 for r in rs if bal(r) and hisway(r))})' if g == 'med' else ''))
    print(f'  {g:9s}', ' | '.join(cells))
print('big by stance (balance falls): today | braced | M(3.8d) | E-M')
for stc in ('none', 'compress', 'crouch', 'snap', 'hisway'):
    cells = []
    for name, Dd in (('today', base), ('braced', R['braced']), ('Mb', R['Mb']), ('M', R['M'])):
        rs = [r for r in Dd.values() if r['group'] == 'big' and (r['script'].split(':')[0] == stc)]
        cells.append(str(sum(map(bal, rs))))
    print(f'  {stc:9s}', ' | '.join(cells))
def regress(Dd, strict):
    out = []
    for k, b in base.items():
        r = Dd.get(k)
        if r is None: continue
        why = []
        if lasts(b) and r['stood'] and r['fell']: why.append('lasted, now falls')
        if b['stood'] and b['fell'] and bal(r):
            d = b['fellAt'] - r['fellAt']
            if (d > 0.25 + 1e-9) if strict else (d >= 0.25 - 1e-9): why.append(f'{d:.2f} s sooner')
        if b.get('lowest') is not None and r.get('lowest') is not None and b['lowest'] - r['lowest'] > 0.10 + 1e-9: why.append(f"reserve {b['lowest']:.3f}->{r['lowest']:.3f}")
        if why: out.append((k, why))
    return out
rb = dict(regress(R['braced'], True))
print(f'\nbraced: {len(rb)} regression rides')
for name in ('Mb', 'M'):
    a, b = dict(regress(R[name], True)), dict(regress(R[name], False))
    print(f'\n{name}: strict {len(a)} rides ({sum(len(w) for w in a.values())} lines); ">= 0.25" adds {[k for k in b if k not in a]}')
    print('  braced\'s kept:', sum(1 for k in rb if k in a), 'of', len(rb), '| fixed:', [k for k in rb if k not in a])
    for k in a:
        if k not in rb:
            bb, r = base[k], R[name][k]
            print('  new:', k, a[k], {f: (bb.get(f), r.get(f)) for f in ('fell', 'fellAt', 'cause', 'lowest')})
    lost = [k for k in base if lasts(base[k]) and k in R[name] and not lasts(R[name][k])]
    print('  lasting rides lost anywhere vs today:', lost)
