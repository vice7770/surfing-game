"""3.9q phase 2: 3.9l's copy (`docs/research/stability/hip-lead/tools/`), unchanged.
3.9j: S1 and S3 on stability-report folders (REGISTRATION.md §4, §7; the coordinator's rulings of phase 1).

usage: python3 -I report.py <reference report dir> <arm report dir> [--groups big,med,tw-catch,tw-ride] [--name A1]

Both folders hold the report's `rides.jsonl` and its ride files (`big_s<n>.jsonl`, ...).
- **Matching** (§7): an arm's ride matches the reference's when its `id` and its `standSea` are equal. The match count per
  group; the unmatched rides apart ("different catches"), with their ends.
- **S1** (the Big group's `compress:left` and `compress:right` rides, stood): the balance falls, on all rides and on the
  matched rides; each three ways: unfiltered, and counted only when the speed through the water 0.25 s before the fall
  (the f row's `vW` on the standing frame nearest fellAt − 0.25 s) is 3.5 m/s or more (S4), and 4.0 m/s or more.
  Part (b): at most 9.
- **S3**: per group, the balance falls (all rides; matched rides). `CLAUDE.md`'s three rules on the matched rides only:
  a ride that lasted its hold now falls; a balance fall 0.25 s or more sooner; the lowest balance reserve (`lowest`) down by
  more than 0.10. Each listed.
"""
import json
import os
import sys

args = sys.argv[1:]
ref_dir, arm_dir = args[0], args[1]
GROUPS = args[args.index('--groups') + 1].split(',') if '--groups' in args else ['big']
NAME = args[args.index('--name') + 1] if '--name' in args else os.path.basename(arm_dir.rstrip('/'))
STEP = 1 / 60


def rides(d):
    out = {}
    for line in open(f'{d}/rides.jsonl'):
        r = json.loads(line)
        if r['group'] in GROUPS:
            out[r['id']] = r
    return out


def fall_speed(d, r, cache={}):
    """The f row's vW on the standing frame nearest fellAt - 0.25 s (the ride's own file)."""
    if not r.get('fell') or r.get('fellAt') is None:
        return None
    path = f"{d}/{r['group']}_s{r['seed']}.jsonl" if r['group'] in ('big', 'med') else f"{d}/{r['id'].replace(':', '_')}.jsonl"
    key = (path, r['wave'], r['script'])
    if path not in cache:
        frames = {}
        if os.path.exists(path):
            for line in open(path):
                if line.startswith('{"kind":"f"') and '"ph":"standing"' in line:
                    f = json.loads(line)
                    frames.setdefault((f.get('wave'), f['script']), []).append(f)
        cache[path] = frames
    fr = cache[path].get((r['wave'], r['script'])) or []
    t = r['fellAt'] - 0.25
    best = min(fr, key=lambda f: abs(f['tS'] - t), default=None)
    return None if best is None or abs(best['tS'] - t) > STEP else best['vW']


def lasts(r):
    return bool(r) and r['stood'] and not r['fell'] and not r.get('cut')


def balance(r):
    return bool(r) and r['stood'] and r['fell'] and r['cause'] == 'balance'


def end(r):
    if not r or not r['stood']:
        return 'no stand'
    if r['fell']:
        return f"{r['cause']} {r['fellAt']:.2f}"
    return 'cut' if r.get('cut') else 'lasts'


ref, arm = rides(ref_dir), rides(arm_dir)
matched = sorted(k for k in arm if k in ref and arm[k]['stood'] and ref[k]['stood'] and arm[k].get('standSea') == ref[k].get('standSea'))
print(f'== {NAME} ({arm_dir}) against {ref_dir}; groups {GROUPS}')
for g in GROUPS:
    a_st = [k for k in arm if arm[k]['group'] == g and arm[k]['stood']]
    r_st = [k for k in ref if ref[k]['group'] == g and ref[k]['stood']]
    m = [k for k in matched if arm[k]['group'] == g]
    print(f'  {g}: stood {len(r_st)} (reference) / {len(a_st)} ({NAME}); matched by id and standSea {len(m)}')
    print(f'    balance falls, all rides: reference {sum(balance(ref[k]) for k in r_st)}, {NAME} {sum(balance(arm[k]) for k in a_st)}; '
          f'matched rides: reference {sum(balance(ref[k]) for k in m)}, {NAME} {sum(balance(arm[k]) for k in m)}')

print('\nS1 (Big compress:left and compress:right, stood): balance falls, unfiltered / at >= 3.5 m/s / at >= 4.0 m/s (vW 0.25 s before)')
for label, d, rs, keys in (('reference', ref_dir, ref, None), (NAME, arm_dir, arm, None), ('reference, matched', ref_dir, ref, matched), (f'{NAME}, matched', arm_dir, arm, matched)):
    ks = [k for k in (keys if keys is not None else rs) if k in rs and rs[k]['group'] == 'big' and rs[k]['script'] in ('compress:left', 'compress:right') and rs[k]['stood']]
    falls = [k for k in ks if balance(rs[k])]
    sp = {k: fall_speed(d, rs[k]) for k in falls}
    n35 = sum(1 for k in falls if sp[k] is not None and sp[k] >= 3.5)
    n40 = sum(1 for k in falls if sp[k] is not None and sp[k] >= 4.0)
    none = sum(1 for k in falls if sp[k] is None)
    b = 'met' if n35 <= 9 else 'not met'
    print(f'  {label:22s}: {len(ks)} turns; {len(falls)} / {n35} / {n40}' + (f' (no speed for {none})' if none else '') + f'; part (b), cap 9 on the S4 count: {b}')
    slow = sorted((sp[k], k) for k in falls if sp[k] is not None and sp[k] < 3.5)
    if slow:
        print('    below 3.5 m/s (physics decides): ' + ', '.join(f'{k} {v:.2f}' for v, k in slow))

print(f'\nCLAUDE.md\'s three rules on the matched rides ({len(matched)}):')
regs = []
for k in matched:
    r, a = ref[k], arm[k]
    if lasts(r) and a['fell']:
        regs.append(f'  {k}: lasted, now falls ({end(a)})')
    if balance(r) and balance(a) and a['fellAt'] <= r['fellAt'] - 0.25 + 1e-9:
        regs.append(f'  {k}: balance fall {r["fellAt"]:.2f} -> {a["fellAt"]:.2f} s ({a["fellAt"] - r["fellAt"]:+.2f})')
    if r.get('lowest') is not None and a.get('lowest') is not None and a['lowest'] < r['lowest'] - 0.10 - 1e-9:
        regs.append(f'  {k}: lowest reserve {r["lowest"]:.3f} -> {a["lowest"]:.3f}')
print('\n'.join(regs) if regs else '  none')
gains = [k for k in matched if not lasts(ref[k]) and lasts(arm[k])]
print(f'  lasting rides gained: {len(gains)}' + (': ' + ', '.join(f'{k} ({end(ref[k])})' for k in gains) if gains else ''))

un_a = sorted(k for k in arm if arm[k]['stood'] and k not in matched)
un_r = sorted(k for k in ref if ref[k]['stood'] and k not in matched)
print(f'\nUnmatched (different catches): {len(un_r)} of the reference, {len(un_a)} of {NAME}')
for k in un_a:
    r = ref.get(k)
    why = 'no reference ride' if r is None else ('the reference did not stand' if not r['stood'] else f"standSea {r.get('standSea')} -> {arm[k].get('standSea')}")
    print(f'  {k}: {NAME} {end(arm[k])}; reference {end(r)} ({why})')
