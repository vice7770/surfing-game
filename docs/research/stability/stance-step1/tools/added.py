"""Stance step 1: where each arm's added falls are. NOT registered: written after the first read, from rides-<tag>.jsonl.
An added fall is a ride in the balance or take-off class in the arm and in neither (so a stall or a lasting ride) in the
control; a removed one is the reverse. `lean 50` is |body's lean| >= 50 deg on a step from the press to the release.
usage: python3 -I added.py <rides jsonl>"""
import json
import statistics as st
import sys
from collections import Counter

R = {}
for r in map(json.loads, open(sys.argv[1])):
    R.setdefault(r['arm'], {})[(r['drive'], r['seed'], r['wave'])] = r
HARD = ('balance', 'take-off')
C = R.pop('on')
for arm, A in R.items():
    print(f'## {arm}')
    for nm, grp in (('T1 left, right', ('T1 left', 'T1 right')), ('the reversals', ('T1 rev', 'T1 revR')), ('T2 left, right', ('T2 left', 'T2 right')), ('the climbs', ('C climb', 'C climb1'))):
        ks = [k for k in sorted(A) if k[0] in grp]
        add = [k for k in ks if A[k]['cls'] in HARD and C[k]['cls'] not in HARD]
        rem = [k for k in ks if C[k]['cls'] in HARD and A[k]['cls'] not in HARD]
        c = Counter()
        for k in add:
            a = A[k]
            if k[0][0] == 'T':
                rel = a['P'] + (2 if k[0] not in ('T1 left', 'T1 right') else 1)
                c['when: ' + ('before the release' if a['fa'] <= rel else 'within 1.5 s of it' if a['fa'] < rel + 1.5 else 'later')] += 1
                if 'rollR' in a:
                    c['roll at the release: ' + ('25° or more' if a['rollR'] >= 25 else 'under 25°')] += 1
                c['speed: ' + ('over 11.0' if a['vmax'] > 11 else '11.0 or under')] += 1
                c['lean 50: ' + ('yes' if a['bankmax'] >= 50 else 'no')] += 1
            else:
                f = [u for u in a['up'] if u['fall']]
                c['up turn started at ' + ('10.7 or more' if f[-1]['v0'] >= 10.7 else 'under 10.7') if f else 'not in a long up turn'] += 1
        both = [A[k]['fa'] - C[k]['fa'] for k in ks if 'fa' in A[k] and 'fa' in C[k]]
        print(f'- {nm}: {len(add)} added, {len(rem)} removed, of {len(ks)} rides. ' + '; '.join(f'{q} {n}' for q, n in sorted(c.items())))
        print(f'  - added: ' + ', '.join(f"{k[0][3 if k[0][0] == 'T' else 2:]} s{k[1]} w{k[2]}" for k in add) + '. Removed: ' + (', '.join(f'{k[0]} s{k[1]} w{k[2]}' for k in rem) or 'none'))
        print(f'  - rides down in both ({len(both)}): the fall comes {st.median(both):+.2f} s (median), sooner on {sum(d < 0 for d in both)}, later on {sum(d > 0 for d in both)}')
