"""3.9q phase 2, amendment J: the work order's lines on his way's bench (hw), where `lines.py` reads nothing for S1 and G1
(its S1 takes `compress:left|right` and its G1 leaves `hisway` scripts out). His way rides in Compress, so here:
- S1 (his way's): the balance falls on `hisway:left|right` (and, apart, on `hisway:rev|revR` and `hisway`), matched;
- the side of each balance fall (regress.py's rule: the body's bank on the last `o` row toward the stick, in > 10 deg);
- G1 (his way's): the heading toward the steer at tS 2.5 against tS 1.0 (`lines.H`), paired, on `hisway:left|right`;
  also at 1.5 and 2.0 s;
- the peak yaw toward the steer over tS 1.0 to the release (`lines.py`'s reading), p50.
usage: [SEEDS=1,2,3] [TURN_FOR=1] python3 -I hwlines.py <hw dir> <base> <arm>
"""
import json
import os
import statistics as stt
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lines as L  # noqa: E402

bench, base, arm = sys.argv[1:4]
bl, bf, bo, bs = L.load(f'{bench}/{base}')
al, af, ao, as_ = L.load(f'{bench}/{arm}')
m = sorted(k for k in bl if bl[k]['stood'] and al.get(k, {}).get('stood') and bs.get(k) == as_.get(k))
print(f'== {bench}: {arm} against {base}, seeds {L.SEEDS}: {len(m)} matched rides standing in both')


def last_bank(d, k):
    g, s, w, sc = k.split(':', 3)
    last = None
    for line in open(f'{d}/{g}_{s}.jsonl'):
        if line.startswith('{"kind":"o"') and f'"wave":{w[1:]},' in line and f'"script":"{sc}"' in line:
            last = json.loads(line)['bank']
    return last


for group, scripts in (('steered', ('hisway:left', 'hisway:right')), ('reversals', ('hisway:rev', 'hisway:revR')), ('no stick', ('hisway',))):
    ks = [k for k in m if L.script(k) in scripts]
    out = []
    for nm, lab, d in ((base, bl, base), (arm, al, arm)):
        fl = [k for k in ks if L.balance(lab[k])]
        sides = {'in': 0, 'out': 0, 'level': 0}
        if group == 'steered':
            for k in fl:
                b = last_bank(f'{bench}/{d}', k)
                b = L.side(k) * b if b is not None else 0
                sides['in' if b > 10 else 'out' if b < -10 else 'level'] += 1
        out.append(f"{nm} {len(fl)}" + (f" (in {sides['in']}, out {sides['out']}, level {sides['level']})" if group == 'steered' else ''))
    print(f'- balance falls, {group} ({len(ks)} rides): ' + '; '.join(out))

ks = [k for k in m if L.script(k) in ('hisway:left', 'hisway:right')]
for t in (1.5, 2.0, 2.5):
    d = L.pairs(ks, lambda i, k, t=t: L.H((bo, ao)[i], k, t))
    print(f'- the heading toward the steer at tS {t} (from tS 1.0), paired: {L.show(d)}; base median {L.fmt(L.med([L.H(bo, k, t) for k in ks]), 1)}')
yb = [max((L.side(k) * r['yaw'] for n, r in bf.get(k, {}).items() if 60 <= n <= round(L.REL * 60)), default=None) for k in ks]
ya = [max((L.side(k) * r['yaw'] for n, r in af.get(k, {}).items() if 60 <= n <= round(L.REL * 60)), default=None) for k in ks]
print(f'- the peak yaw toward the steer, tS 1.0 to the release, p50: {base} {L.fmt(L.med(yb), 0)} / {arm} {L.fmt(L.med(ya), 0)} deg/s')
