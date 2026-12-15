# Reader for the stance-model design (reads a saved file only; runs no game).
# The braced stability baseline, split by stance.
# Usage: python3 -I baseline-by-stance.py docs/research/stability/baseline-full.json
# Columns are printed in the header line. Written by the design round's code reader, re-run by the designer.
import json, sys, statistics as st
d = json.load(open(sys.argv[1]))
rides = d['rides']
def med(v):
    v = [x for x in v if x is not None]
    return None if not v else round(st.median(v), 2)
def rng(v):
    v = [x for x in v if x is not None]
    return None if not v else (round(min(v), 2), round(max(v), 2))
groups = {}
for r in rides:
    s = r['script']
    stance = s.split(':')[0] if ':' in s else s
    drive = 'steer' if (':left' in s or ':right' in s) else ('straight' if ':straight' in s else s)
    groups.setdefault((r['group'], stance, drive), []).append(r)
print('build extra:', d['extra'], 'created', d['created'])
hdr = 'group stance drive | n stood lasted | bal wave ww | fell<=3 | balFellAt med (range) | lowest med all / lasting | red med | course05 med, course10 med (n) | yawPeak med (range) | standVW med'
print(hdr)
for k in sorted(groups):
    g = groups[k]
    stood = [r for r in g if r['stood']]
    lasted = [r for r in stood if not r['fell'] and not r.get('cut')]
    bal = [r for r in stood if r['fell'] and r['cause'] == 'balance']
    wave = [r for r in stood if r['fell'] and r['cause'] == 'wave']
    ww = [r for r in stood if r['fell'] and r['cause'] == 'whitewater']
    f3 = [r for r in stood if r.get('fellWithin3')]
    c10 = [r['course10'] for r in stood if r['course10'] is not None]
    print(k[0], k[1], k[2], '|', len(g), len(stood), len(lasted), '|', len(bal), len(wave), len(ww), '|', len(f3), '|',
          med([r['fellAt'] for r in bal]), rng([r['fellAt'] for r in bal]), '|',
          med([r['lowest'] for r in stood]), '/', med([r['lowest'] for r in lasted]), '|', med([r['red'] for r in stood]), '|',
          med([r['course05'] for r in stood]), med(c10), '(%d)' % len(c10), '|',
          med([r['yawPeak'] for r in stood]), rng([r['yawPeak'] for r in stood]), '|', med([r['standVW'] for r in stood]))
