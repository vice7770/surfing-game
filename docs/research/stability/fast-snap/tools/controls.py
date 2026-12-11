#!/usr/bin/env python3
"""3.9r: the flat-water controls (REGISTRATION.md section 6: 1, 4, 5 as amendment A corrects it, 6).
  python3 -I controls.py <runs folder>      prints one line per check
"""
import hashlib
import json
import sys

R = sys.argv[1].rstrip('/')


def rows(path, kinds):
    out = {}
    for line in open(path):
        kind = line[9:line.index('"', 9)]
        if kind in kinds:
            r = json.loads(line)
            out.setdefault(r['script'], []).append((r.get('tS'), kind, line))
    return out


def digest(lines):
    h = hashlib.sha256()
    for line in lines:
        h.update(line.encode())
    return h.hexdigest()[:16]


# 1: the tap is read only.
on, off = rows(f'{R}/flat/A0/d1.jsonl', ('f', 'o', 'w')), rows(f'{R}/flat-notap/A0/d1.jsonl', ('f', 'o', 'w'))
same = sum(1 for k in on if [x[2] for x in on[k]] == [x[2] for x in off.get(k, [])])
print(f'control 1 (the tap off against on, f/o/w rows): {same} of {len(on)} cells byte-equal; rows {sum(len(v) for v in on.values())} / {sum(len(v) for v in off.values())}; '
      f'digests {digest(x[2] for k in sorted(on) for x in on[k])} / {digest(x[2] for k in sorted(off) for x in off[k])}')
# 6: A1 equals A0 on D1.
for group in ('d1', 'd1b'):
    a0, a1 = rows(f'{R}/flat/A0/{group}.jsonl', ('f', 'w', 'sn', 'ev', 'summary')), rows(f'{R}/flat/A1/{group}.jsonl', ('f', 'w', 'sn', 'ev', 'summary'))
    same = sum(1 for k in a0 if [x[2] for x in a0[k]] == [x[2] for x in a1.get(k, [])])
    print(f'control 6 ({group}: A1 against A0, f/w/sn/ev/summary rows): {same} of {len(a0)} cells byte-equal ({sum(len(v) for v in a0.values())} rows)')
    # The `o` rows carry the option's own probe column (`rv`), printed only when the option is on: compared without it.
    o0, o1 = rows(f'{R}/flat/A0/{group}.jsonl', ('o',)), rows(f'{R}/flat/A1/{group}.jsonl', ('o',))
    drop = lambda line: json.dumps({k: v for k, v in json.loads(line).items() if k != 'rv'}, sort_keys=True)
    same = sum(1 for k in o0 if [drop(x[2]) for x in o0[k]] == [drop(x[2]) for x in o1.get(k, [])])
    fired = sum(1 for k in o1 for x in o1[k] if any((json.loads(x[2]).get('rv') or {}).values()))
    print(f'control 6 ({group}: the o rows without the option\'s own column rv): {same} of {len(o0)} cells equal; rv holds a value other than zero on {fired} of {sum(len(v) for v in o1.values())} rows')
# 4 and 5: the what-ifs shut outside their windows; the couple is the couple.
import os
for xset in ('x', 'x2', 'x3'):
    if not os.path.exists(f'{R}/flat/A0/{xset}.jsonl'):
        continue
    plain = rows(f'{R}/flat/A0/d1.jsonl', ('f', 'sn'))
    what = rows(f'{R}/flat/A0/{xset}.jsonl', ('f', 'sn'))
    press = 0.6
    ok = bad = 0
    inertia = []
    for name, lines in sorted(what.items()):
        _, v, side, hold, stick, mode, whatif = name.split(':')
        base = plain.get(f'd1:{v}:{side}:{hold}:{stick}:{mode}')
        if base is None:
            print('   no plain cell for', name)
            continue
        opens = None
        for part in whatif.split('+'):
            if part.startswith('couple') or part.startswith('tw') or part.startswith('rel'):
                o = press + (float(part.split('@')[1].split('/')[0]) if '@' in part else 0.3)
            elif part.startswith('pace') or part == 'tail10':
                o = press
            else:
                o = press  # notwist: the twist asked is 0 before the press anyway
            opens = o if opens is None else min(opens, o)
        la = [x[2].replace(name, 'X') for x in lines if x[0] < opens - 1e-6]
        lb = [x[2].replace(f'd1:{v}:{side}:{hold}:{stick}:{mode}', 'X') for x in base if x[0] < opens - 1e-6]
        # The cell's index differs between the sets: compare without it.
        strip = lambda l: json.dumps({k: val for k, val in json.loads(l).items() if k not in ('wave', 'xc', 'xn')}, sort_keys=True)
        if [strip(l) for l in la] == [strip(l) for l in lb]:
            ok += 1
        else:
            bad += 1
            print('   differs before its window:', name)
        m = [part for part in whatif.split('+') if part.startswith('couple')]
        if m and '+' not in whatif:
            M = float(m[0][6:].split('@')[0])
            start = press + (float(m[0].split('@')[1].split('/')[0]) if '@' in m[0] else 0.3)
            sgn = 1 if side == 'L' else -1
            first = next((json.loads(x[2]) for x in lines if x[1] == 'sn' and abs(x[0] - start) < 1e-6), None)
            ref = next((json.loads(x[2]) for x in base if x[1] == 'sn' and abs(x[0] - start) < 1e-6), None)
            if first and ref and first.get('om') and ref.get('om'):
                dw = (first['om'][1] - ref['om'][1]) * sgn
                if dw > 0:
                    inertia.append(M / 60 / dw)
    print(f'control 4 ({xset}): {ok} of {ok + bad} what-if cells equal their plain cell until the window opens')
    if inertia:
        print(f'control 5 as amendment A corrects it ({xset}): the couple\'s first step changes the yaw rate by M / 60 over an inertia of {min(inertia):.2f} to {max(inertia):.2f} kg m2 ({len(inertia)} cells)')
