"""3.8h A: the level budget per ride and by group, with means (which sum) and the share of each loss.

usage: REL=3.0 python3 -I split.py <run dir> [LIST=1]

Groups (turns up at the release; tall, Compress, Crouch; left and right):
  S  "the slow end": vS < 4 m/s after REL, then a balance fall (the report's cause);
  K  "keeping": vS >= 6 m/s on every frame REL..REL+1.5 (whatever happens later);
  W  other causes (whitewater, wave) among the slowing rides;
  N  the rest (neither slowing nor keeping).
Windows: 'turn' tS 1.0 -> REL; 'w05' REL -> REL + 0.5 (or the last standing frame before the fall); 'w4' REL -> the first
frame below 4 m/s (S); 'w' REL -> REL + 1.5 or the last standing frame before the fall (all). Terms (budget.py's level budget, m/s): slope (the face's slope along the track, through the
support), the hull's pressure Fp and friction Ffr, the fins Ffin, the rails Frl, the froth on the hull Ffro, the water on
the rider's body Frw, the rider's motion on the board rel, the water's own change wch, the rest (buoyancy, added mass,
radiation, bed, suction, the residual).
"""
import os
import statistics as st
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import budget  # noqa: E402

REL = float(os.environ.get('REL', 3.0))
SHOW = ['slope', 'Fp', 'Ffr', 'Ffin', 'Frl', 'Ffro', 'Frw', 'rel', 'wch']


def terms(r, name):
    if r.get(f'{name}.n', 0) == 0:
        return None
    t = {k: r[f'{name}.h.{k}'] for k in SHOW}
    t['rest'] = r[f'{name}.h.du'] - sum(t.values())
    t['du'] = r[f'{name}.h.du']
    return t


def group(r):
    if r['slowing'] and r['fate'] == 'fall':
        return 'S'
    if r['keeping']:
        return 'K'
    if r['slowing']:
        return 'W'
    return 'N'


def show(rows, name, label):
    ts = [terms(r, name) for r in rows]
    ts = [t for t in ts if t]
    if not ts:
        return
    mean = {k: st.mean(t[k] for t in ts) for k in ['du'] + SHOW + ['rest']}
    losses = sum(-v for k, v in mean.items() if k not in ('du',) and v < 0)
    print(f'    {label:6s} {name:4s} n {len(ts):2d} mean: du {mean["du"]:+6.2f} = ' + ' '.join(f'{k} {mean[k]:+5.2f}' for k in SHOW + ['rest'])
          + ' | share of the losses: ' + ' '.join(f'{k} {(-mean[k] / losses if mean[k] < 0 else 0):4.2f}' for k in SHOW + ['rest'] if mean[k] < -0.05))


if __name__ == '__main__':
    for run in sys.argv[1:]:
        rows = [r for r in budget.per_ride(run, REL) if r['side'] != 0 and r['stance'] in ('none', 'compress', 'crouch')]
        print(f'== {os.path.basename(run)} REL {REL}: {len(rows)} turns up at the release')
        for g, name in (('S', 'S: slow end, balance falls'), ('K', 'K: keeping'), ('W', 'W: slowing, other causes'), ('N', 'N: neither')):
            sel = [r for r in rows if group(r) == g]
            print(f'  {name}: {len(sel)} (deep {sum(r["stance"] != "none" for r in sel)}, tall {sum(r["stance"] == "none" for r in sel)})')
            for sub, f in (('all', lambda r: True), ('deep', lambda r: r['stance'] != 'none'), ('tall', lambda r: r['stance'] == 'none')):
                ss = [r for r in sel if f(r)]
                if not ss or (sub != 'all' and len(ss) == len(sel)):
                    continue
                for w in ('turn', 'w05', 'w4', 'w'):
                    show(ss, w, sub)
        if os.environ.get('LIST'):
            for r in sorted(rows, key=lambda r: (group(r), r['key'])):
                for w in ('turn', 'w4', 'w'):
                    t = terms(r, w)
                    if t:
                        print(f"   {group(r)} {r['key']:28s} {r['fate']:10s} {w:4s} du {t['du']:+6.2f} = " + ' '.join(f'{k} {t[k]:+5.2f}' for k in SHOW + ['rest']))
