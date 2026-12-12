#!/usr/bin/env python3
"""3.9s phase 2: controls C1 and C2 (REGISTRATION.md §4 and Amendment A, items 7 and 8). Read only.

  python3 -I c12.py c1 flat  <this round's A0 file> <3.9r's A0 file>      every row but the `done` row
  python3 -I c12.py c1 face  <this round's A0 --sn file> <3.9r's>         the whole file
  python3 -I c12.py c1 climb <this round's A0 file> <3.9h's A0 file>      every row that names hisway:climb or hisway:climb1
  python3 -I c12.py c2 flat|face|climb <A0 file> <arm file> ...           each ride's rows before its first window opens

C1 prints the two row counts and the first difference, if any. C2, per arm file: the rides, the rides whose window
opened (for D70: whose slip was wanted), the rows compared and the rides with a difference (and the first one).
A ride is a cell (flat water: `script`), a bot (the face: `id`) or a script on a wave (the first climbs). An armed
ride's `en` rows and a file's `entry` row are left out; every other row of the ride, in the file's order, up to the
first row whose tS is the opening step's or later, is set against A0's rows of the same ride cut at the same tS. A ride
whose window never opens is compared whole.
"""
import json
import sys

CLIMBS = ('"script":"hisway:climb"', '"script":"hisway:climb1"')


def lines(path):
    with open(path) as fh:
        return [line.rstrip('\n') for line in fh]


def c1(mode, mine, theirs):
    a, b = lines(mine), lines(theirs)
    if mode == 'flat':
        a = [x for x in a if not x.startswith('{"kind":"done"')]
        b = [x for x in b if not x.startswith('{"kind":"done"')]
    elif mode == 'climb':
        a = [x for x in a if any(c in x for c in CLIMBS)]
        b = [x for x in b if any(c in x for c in CLIMBS)]
    same = a == b
    print(f'C1 {mode}: {len(a)} rows here, {len(b)} there: {"byte-equal" if same else "DIFFERENT"}')
    if not same:
        for i, (x, y) in enumerate(zip(a, b)):
            if x != y:
                print(f'  first difference at row {i}:\n  here : {x[:300]}\n  there: {y[:300]}')
                break
        else:
            print(f'  one file is a prefix of the other ({len(a)} against {len(b)} rows)')
    return same


def key_of(mode, r):
    if mode == 'face':
        return r.get('id')
    if mode == 'flat':
        return r.get('script')
    return (r.get('script'), r.get('wave')) if r.get('script') is not None and r.get('wave') is not None else None


def rides(mode, path):
    out = {}
    for line in lines(path):
        if not line.startswith('{'):
            continue
        r = json.loads(line)
        if r.get('kind') == 'entry':
            continue
        key = key_of(mode, r)
        if key is None:
            continue
        out.setdefault(key, []).append((r, line))
    return out


def c2(mode, base, arm):
    a0, mine = rides(mode, base), rides(mode, arm)
    opened = compared = 0
    bad = []
    for key, rows in mine.items():
        t_open = None
        for r, _ in rows:
            if r.get('kind') == 'en' and (r.get('op') or r.get('wn') or r.get('slW') is not None or r.get('xT') is not None or r.get('hd')):
                t_open = r['tS']
                break
        if t_open is not None:
            opened += 1
        cut = lambda seq: [line for r, line in seq if r.get('kind') != 'en' and (t_open is None or r.get('tS') is None or r['tS'] < t_open - 1e-9)]
        # Rows with no tS after the opening (a summary, an end) are the ride's own end and are left out once a window opened.
        if t_open is not None:
            def cut(seq):
                out = []
                for r, line in seq:
                    if r.get('kind') == 'en':
                        continue
                    if r.get('tS') is not None and r['tS'] >= t_open - 1e-9:
                        break
                    out.append(line)
                return out
        x, y = cut(rows), cut(a0.get(key, []))
        compared += len(x)
        if x != y:
            first = next((i for i, (p, q) in enumerate(zip(x, y)) if p != q), min(len(x), len(y)))
            bad.append((key, t_open, len(x), len(y), x[first][:200] if first < len(x) else '(ends)', y[first][:200] if first < len(y) else '(ends)'))
    print(f'C2 {mode} {arm.split("/")[-2] if "/" in arm else arm}: {len(mine)} rides, {opened} with a window, {compared} rows compared, {len(bad)} rides differ')
    for key, t_open, nx, ny, px, py in bad[:3]:
        print(f'  {key} (window at tS {t_open}; {nx} rows against {ny}):\n  arm: {px}\n  A0 : {py}')
    return not bad


def main():
    what, mode = sys.argv[1], sys.argv[2]
    if what == 'c1':
        ok = c1(mode, sys.argv[3], sys.argv[4])
    else:
        ok = all([c2(mode, sys.argv[3], path) for path in sys.argv[4:]])
    sys.exit(0 if ok else 1)


main()
