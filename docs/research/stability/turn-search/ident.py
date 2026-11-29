#!/usr/bin/env python3
"""3.6x's frame identities (README §0.8), by 3.6u's rule (`../calm-turn/ident.py`): two rides are identical when they have
the same number of `stand`, `f` and `o` rows, every `stand` and `f` row is equal in every field, and every `o` row is equal
in every field the two share; the `rid` tag of a planned ride is left out.

    python3 -I ident.py ctl  <search or replay file> <3.6j big_s<seed>.jsonl> <wave> <script>   (the no-plan ride against 3.6j)
    python3 -I ident.py ride <file A> <rid A> <file B> <rid B>                                  (a planned ride in two files)
    python3 -I ident.py plain <drive file> <wave> <script> <search file> <rid>                  (Part 2: a drive's ride against a search's)

Prints `identical` or the first differing frame's tS and field.
"""
import json, sys


def rows(path, keep):
    out = {'stand': [], 'f': [], 'o': []}
    for line in open(path):
        if not (line.startswith('{"kind":"f"') or line.startswith('{"kind":"o"') or line.startswith('{"kind":"stand"')): continue
        o = json.loads(line)
        if keep(o):
            o.pop('rid', None)
            out[o['kind']].append(o)
    return out


def first_diff(x, y):
    if x['stand'] != y['stand']: return ('stand', -1.0, [k for k in set(x['stand'][0]) | set(y['stand'][0]) if x['stand'][0].get(k) != y['stand'][0].get(k)] if x['stand'] and y['stand'] else 'count')
    for k in ('f', 'o'):
        for p, q in zip(x[k], y[k]):
            fields = (set(p) | set(q)) if k == 'f' else (set(p) & set(q))
            bad = sorted(f for f in fields if p.get(f) != q.get(f))
            if bad: return (k, p.get('tS'), bad[:8])
        if len(x[k]) != len(y[k]): return (k, 'rows %d against %d' % (len(x[k]), len(y[k])), [])
    return None


mode = sys.argv[1]
if mode == 'ctl':
    a, b, wave, script = sys.argv[2], sys.argv[3], int(sys.argv[4]), sys.argv[5]
    X = rows(a, lambda o: 'rid' not in o and o.get('wave') == wave and o.get('script') == script)
    Y = rows(b, lambda o: o.get('wave') == wave and o.get('script') == script)
elif mode == 'plain':
    # A plain drive's ride (no `rid`: 3.6w's organic drive with a plan, Part 2) against a search's planned ride by its rid.
    a, wave, script, b, rb = sys.argv[2], int(sys.argv[3]), sys.argv[4], sys.argv[5], sys.argv[6]
    X = rows(a, lambda o: 'rid' not in o and o.get('wave') == wave and o.get('script') == script)
    Y = rows(b, lambda o: o.get('rid') == rb)
else:
    a, ra, b, rb = sys.argv[2:6]
    X = rows(a, lambda o: o.get('rid') == ra)
    Y = rows(b, lambda o: o.get('rid') == rb)
d = first_diff(X, Y)
n = (len(X['f']), len(X['o']))
print('identical (%d f, %d o rows)' % n if d is None and n[0] > 0 else f'DIFFERS: {d} ({n[0]} f rows against {len(Y["f"])})')
