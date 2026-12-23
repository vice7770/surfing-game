"""Are the rides of one arm the same in two files, row for row?  python3 -I same.py <file a> <arm a> <file b> <arm b>"""
import json, sys
def rd(f, a):
    D = {}
    for l in open(f):
        r = json.loads(l); p = r.get('plan')
        if r['kind'] != 'approach' or not p or r['face'] != a or r['end'] == 'cut off': continue
        D[(r['wave'], r['x'], json.dumps({k: v for k, v in p.items()}, sort_keys=True))] = r
    return D
A, B = rd(*sys.argv[1:3]), rd(*sys.argv[3:5]); ks = [k for k in A if k in B]
eq = [k for k in ks if A[k]['climb'] == B[k]['climb'] and A[k]['up'] == B[k]['up']]
print(f"{len(ks)} rides in both, {len(eq)} equal in every field of every row ({sum(len(A[k]['climb']) for k in ks)} rows)")
for k in ks:
    if k not in eq: print('  not equal:', k, A[k]['up'], B[k]['up'])
