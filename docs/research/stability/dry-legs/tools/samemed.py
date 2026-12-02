"""3.8j control C3: M8's braced his-way rides against 3.8f's braced G1 Medium rows (`38f/split/g1-braced`), ride for ride:
every f row the reference prints for `hisway` (keyed by wave and tS; 3.8f cut them at the 5 s hold, this run holds to 8 s),
on every field it prints, and the labels by 5 s.

usage: python3 -I samemed.py <m8 braced dir> <38f braced split dir>
"""
import json
import sys


def frows(p):
    out = {}
    for line in open(p):
        d = json.loads(line)
        if d.get('kind') == 'f' and d.get('script') == 'hisway':
            out[(d['wave'], d['tS'])] = d
    return out


tot = same = 0
for s in (1, 2, 3):
    a = frows(f'{sys.argv[1]}/med_s{s}.jsonl')
    b = frows(f'{sys.argv[2]}/med_s{s}.jsonl')
    eq = 0
    first = None
    for k, v in sorted(b.items()):
        ok = k in a and all(f in a[k] and a[k][f] == x for f, x in v.items() if f not in ('kind',))
        eq += ok
        if not ok and first is None:
            first = k
    print(f'seed {s}: run {len(a)} hisway f rows, reference {len(b)}, equal on the reference\'s fields {eq}' + ('' if first is None else f'; first difference at wave {first[0]} tS {first[1]}'))
    tot += len(b)
    same += eq
print(f'all: {same} of the reference\'s {tot} f rows equal (this run holds to 8 s, so it has more rows after 5 s)')
la = {json.loads(l)['id']: json.loads(l) for l in open(f'{sys.argv[1]}/rides.jsonl')}
lb = {json.loads(l)['id']: json.loads(l) for l in open(f'{sys.argv[2]}/rides-med.jsonl')}
keys = [k for k in lb if k.endswith(':hisway')]


def by5(r):
    """3.8f's labels are the report's on rows cut at the 5 s hold: a fall after 5 s is a lasting ride there."""
    fell = bool(r.get('fell')) and r['fellAt'] <= 5 + 1e-9
    return (r.get('stood'), fell, r['fellAt'] if fell else None, r.get('cause') if fell else None)


eq = sum(1 for k in keys if k in la and by5(la[k]) == by5(lb[k]))
print(f'labels: {eq} of {len(keys)} his-way rides equal on stood, fell by 5 s, fellAt and cause' + ''.join(
    f'\n  {k}: run {by5(la.get(k, {}))} ref {by5(lb[k])}' for k in keys if not (k in la and by5(la[k]) == by5(lb[k]))))
