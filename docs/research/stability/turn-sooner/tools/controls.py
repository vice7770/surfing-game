"""3.9w gate 0 (REGISTRATION.md §6): controls R0 and R1, as text with no local paths. Read only.

python3 -I controls.py <this round's runs: {off,on}/big_s<seed>.jsonl> <3.9v phase 2's runs: {off,on}/T1/big_s<seed>.jsonl>

R0: the `hisway` rows of each arm against 3.9v phase 2's T1 rows of the same arm and seed, paired in file order within
    each (kind, wave) stream, every data kind compared as text (as 3.9v's `rowcmp.py`).
R1: per ride (script and wave), every row of the ride in file order (all kinds), on against off. The first row that
    differs is set against the ride's first `f` row above 11.0 m/s through the water (off's): it passes if it comes at
    that row's tS or later; a ride that never passes 11.0 m/s must be equal throughout.
"""
import json
import os
import sys
from collections import OrderedDict

META = {'control', 'built', 'done', 'weights'}
ONSET = 11.0


def rides(path, scripts=None):
    out = OrderedDict()
    with open(path) as fh:
        for line in fh:
            line = line.rstrip('\n')
            if not line.startswith('{'):
                continue
            d = json.loads(line)
            if d.get('kind') in META or d.get('script') is None:
                continue
            if scripts is not None and d['script'] not in scripts:
                continue
            out.setdefault((d['script'], d.get('wave')), []).append((line, d))
    return out


def r0(mine_root, v_root):
    out = []
    for arm in ('off', 'on'):
        tot = {'files': 0, 'rows': 0, 'equal': 0, 'unpaired': 0}
        firsts = []
        for s in range(1, 6):
            a, b = f'{mine_root}/{arm}/big_s{s}.jsonl', f'{v_root}/{arm}/T1/big_s{s}.jsonl'
            if not (os.path.exists(a) and os.path.exists(b)):
                out.append(f'R0 {arm} s{s}: missing')
                continue
            tot['files'] += 1
            ra, rb = rides(a, {'hisway'}), rides(b, {'hisway'})
            for key in list(ra) + [k for k in rb if k not in ra]:
                la, lb = ra.get(key, []), rb.get(key, [])
                # within a ride, pair by kind in file order
                ka, kb = OrderedDict(), OrderedDict()
                for line, d in la:
                    ka.setdefault(d['kind'], []).append(line)
                for line, d in lb:
                    kb.setdefault(d['kind'], []).append(line)
                for kind in list(ka) + [k for k in kb if k not in ka]:
                    xa, xb = ka.get(kind, []), kb.get(kind, [])
                    n = min(len(xa), len(xb))
                    tot['unpaired'] += len(xa) + len(xb) - 2 * n
                    for i in range(n):
                        tot['rows'] += 1
                        if xa[i] == xb[i]:
                            tot['equal'] += 1
                        elif len(firsts) < 3:
                            firsts.append(f's{s} {key} {kind} #{i}')
        out.append(f'R0 {arm}: hisway against 3.9v phase 2 {arm}/T1, {tot["files"]} files: {tot["rows"]} rows paired, {tot["equal"]} equal, '
                   f'{tot["rows"] - tot["equal"]} differ, {tot["unpaired"]} unpaired' + (f'; first: {"; ".join(firsts)}' if firsts else ''))
    return out


def r1(root):
    out = []
    n = equal = passed = 0
    against = []
    first_v, first_t, before_max = [], [], []
    for s in range(1, 6):
        a, b = f'{root}/off/big_s{s}.jsonl', f'{root}/on/big_s{s}.jsonl'
        if not (os.path.exists(a) and os.path.exists(b)):
            out.append(f'R1 s{s}: missing')
            continue
        ra, rb = rides(a), rides(b)
        for key in list(ra) + [k for k in rb if k not in ra]:
            la, lb = ra.get(key, []), rb.get(key, [])
            n += 1
            onset = next((d for _, d in la if d['kind'] == 'f' and d.get('vW') is not None and d['vW'] > ONSET), None)
            i = next((i for i in range(min(len(la), len(lb))) if la[i][0] != lb[i][0]), None)
            if i is None and len(la) == len(lb):
                equal += 1
                passed += 1
                continue
            if i is None:
                i = min(len(la), len(lb))
            row = (la[i] if i < len(la) else lb[i])[1]
            t = row.get('tS')
            if t is None:
                t = next((d.get('tS') for _, d in la[i:] if d.get('tS') is not None), None)
            vmax = max((d['vW'] for _, d in la[:i] if d['kind'] == 'f' and d.get('vW') is not None), default=None)
            ok = onset is not None and t is not None and t >= onset['tS'] - 1e-9
            if ok:
                passed += 1
                first_t.append(t - onset['tS'])
                fv = next((d['vW'] for _, d in la[i:] if d['kind'] == 'f'), None)
                if fv is not None:
                    first_v.append(fv)
                if vmax is not None:
                    before_max.append(vmax)
            else:
                against.append(f's{s} {key[0]} wave {key[1]}: first difference row {i} ({row.get("kind")}, tS {t}), onset {None if onset is None else onset["tS"]}, '
                               f'most vW before it {vmax}')
    out.append(f'R1: {n} rides paired (hisway and the two climbs, seeds 1-5); {equal} equal throughout; {passed} pass (equal, or first different at or after the '
               f'first f row above {ONSET} m/s); {len(against)} against the rule.')
    if first_v:
        out.append(f'  The {len(first_v)} that part: the first different step is {min(first_t):.3f}-{max(first_t):.3f} s after the onset row; the f row there at '
                   f'{min(first_v):.2f}-{max(first_v):.2f} m/s; the most vW before it {min(before_max):.2f}-{max(before_max):.2f} m/s.')
    out += ['  ' + x for x in against[:10]]
    return out


if __name__ == '__main__':
    print('\n'.join(r0(sys.argv[1], sys.argv[2]) + r1(sys.argv[1])))
