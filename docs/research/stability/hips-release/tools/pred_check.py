"""3.8k: an arm's full report against its registered composition: on the Compress and Crouch steer rides
(`*:compress:left|right`, `*:crouch:left|right`) it should equal the DEEP run's rides, on every other ride the REST run's
(A1: 3.8i's E-twist-drop and the braced baseline; A2: nothing exact on the deep rides, 3.8j's dry on the rest). Compared on
every field of the report's ride line.

usage: python3 -I pred_check.py <run rides.jsonl> <REST: baseline json or rides.jsonl> [<DEEP rides.jsonl>]
"""
import json
import sys


def rides(p):
    if p.endswith('.json'):
        return {r['id']: r for r in json.load(open(p))['rides']}
    return {json.loads(l)['id']: json.loads(l) for l in open(p)}


DEEP = ('compress:left', 'compress:right', 'crouch:left', 'crouch:right')
run, rest = rides(sys.argv[1]), rides(sys.argv[2])
deep = rides(sys.argv[3]) if len(sys.argv) > 3 else {}
for label, ref, pick in (('the rest', rest, lambda k: not k.endswith(DEEP)), ('the deep steer rides', deep, lambda k: k.endswith(DEEP))):
    if not ref:
        continue
    ks = [k for k in run if pick(k)]
    same = [k for k in ks if k in ref and all(run[k].get(f) == ref[k].get(f) for f in set(run[k]) | set(ref[k]))]
    diff = sorted(set(ks) - set(same))
    print(f'{label}: {len(same)} of {len(ks)} identical in every field' + ''.join(
        f"\n  {k}: run {run[k]['cause'] if run[k]['fell'] else 'lasts'} {run[k]['fellAt']} lowest {run[k]['lowest']} / ref "
        f"{(ref[k]['cause'] if ref[k]['fell'] else 'lasts') if k in ref else 'absent'} {ref.get(k, {}).get('fellAt')} lowest {ref.get(k, {}).get('lowest')}" for k in diff[:30]))
