"""Coordinator's re-reading of rule 9's lines 3 and 4 with braced as the reference (his ruling 2026-12-02 ~09:35 UTC):
each arm's full report against 3.8a's braced full report (`<old scratch>/38a/full-on/`): balance falls per group (line 4:
no group more than braced's), and braced's lasting rides that the arm loses (line 3, every ride)."""
import json, sys
O = '/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/7f68bd0b-0784-4918-a0d6-f8978afbced6/scratchpad'
def rides(p): return {r['id']: r for r in map(json.loads, open(p))}
bal = lambda r: r['stood'] and r['fell'] and r['cause'] == 'balance'
lasts = lambda r: r['stood'] and not r['fell'] and not r['cut']
B = rides(f'{O}/38a/full-on/rides.jsonl')
groups = ('tw-catch', 'tw-ride', 'med', 'big')
cnt = lambda D, g: sum(1 for r in D.values() if r['group'] == g and bal(r))
print('braced:', ' '.join(f'{g} {cnt(B, g)}' for g in groups), '| lasting', sum(map(lasts, B.values())))
for name, path in zip(sys.argv[1::2], sys.argv[2::2]):
    A = rides(path)
    worse = [f'{g} {cnt(A, g)} vs {cnt(B, g)}' for g in groups if cnt(A, g) > cnt(B, g)]
    lost = [k for k in B if lasts(B[k]) and k in A and not lasts(A[k])]
    print(f'{name}: ' + ' '.join(f'{g} {cnt(A, g)}' for g in groups) + f' | line 4 vs braced: {"met" if not worse else "missed: " + "; ".join(worse)} | line 3 vs braced: {len(lost)} lost {lost}')
