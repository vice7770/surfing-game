"""3.8i: an exit arm's full report against braced's (3.8a's switch-on full report, the same build), ride for ride: the rides
whose script has no steer (his way, the straights, the twins) must be identical in every field (the exit never acts there),
and every turn that comes off by tS 2.0 (the 1 s turn's release) in braced must come off identically in the arm.

usage: python3 -I same_nosteer.py <arm full dir> <braced full dir>
"""
import json
import sys

A = {json.loads(l)['id']: json.loads(l) for l in open(f'{sys.argv[1]}/rides.jsonl') if l.strip()}
B = {json.loads(l)['id']: json.loads(l) for l in open(f'{sys.argv[2]}/rides.jsonl') if l.strip()}
steer = lambda r: r['script'].endswith(':left') or r['script'].endswith(':right')
no = [k for k, r in B.items() if not steer(r)]
same_no = [k for k in no if A.get(k) == B[k]]
early = [k for k, r in B.items() if steer(r) and r['stood'] and r['fell'] and r['fellAt'] is not None and r['fellAt'] <= 2.0]
same_early = [k for k in early if A.get(k) == B[k]]
print(f'{len(A)} rides in the arm, {len(B)} in braced; no steer: {len(same_no)} of {len(no)} identical in every field;'
      f' turns off by tS 2.0 in braced: {len(same_early)} of {len(early)} identical')
for k in [k for k in no if k not in same_no][:8] + [k for k in early if k not in same_early][:8]:
    a, b = A.get(k, {}), B[k]
    print('  differs:', k, {f: (b.get(f), a.get(f)) for f in b if a.get(f) != b.get(f)})
