"""3.9q phase 14 (post hoc, not registered): the crest's speed against the board's on the face (`b.cs`, the board's
horizontal ground speed), `slip0`, tS 0.25-3 s, ff >= 0.2, every placed ride. usage: python3 -I p14crest.py <runs dir>/<run>"""
import json, sys, os, math
root = sys.argv[1]
cs = []; sp = []
for seed in (1, 2, 3, 4):
    for line in open(os.path.join(root, f'big_s{seed}.jsonl')):
        if not line.startswith('{"kind":"b","script":"hisway:slip0"'): continue
        r = json.loads(line)
        if r['tS'] < 0.25 or r['tS'] > 3 or (r.get('ff') or 0) < 0.2 or r.get('cs') is None: continue
        cs.append(r['cs']); sp.append(math.hypot(r['vb'][0], r['vb'][2]))
cs.sort(); sp.sort()
print(f'- `hisway:slip0` on the face, tS 0.25-3 s, every placed ride: crest speed p50 {cs[len(cs)//2]:.1f} (p10 {cs[len(cs)//10]:.1f}, p90 {cs[9*len(cs)//10]:.1f}) m/s; the board\'s ground speed p50 {sp[len(sp)//2]:.1f} m/s; rows {len(cs)}')
