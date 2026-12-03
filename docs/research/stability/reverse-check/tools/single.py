"""3.8s: an arm on 3.8q's b1 single turns against a base (REGISTRATION.md §4, §5: rule 9's four lines on the bench).

usage: [SEEDS=1,2,3] python3 -I single.py <base variant dir> <arm variant dir>

Scripts `none|compress|crouch` x `left|right|straight` (the stick 1 s from tS 1.0, hold 5), the report's own labels
(`ride.py`). Per stance, turns (left and right pooled) and straight apart: rides stood, balance falls, every fall, lasting,
lasting lost and gained, balance falls 0.25 s or more sooner. The turn: the heading change toward the steer from tS 1.0 to
tS 2.5 (`o.hdg`, deg; + toward the steer; left +1, right -1), paired arm - base on the rides up at tS 2.5 in both.
Rule 9's lines on the bench: 1 Compress-turn balance falls at most half the base's; 2 the Compress paired median by tS 2.5
>= 0; 3 no lasting ride lost (any script); 4 no group (tall, Compress, Crouch turns; straight) with more balance falls.
"""
import os
import statistics as st
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import ride as RD  # noqa: E402

base_dir, arm_dir = sys.argv[1], sys.argv[2]
seeds = tuple(int(s) for s in os.environ.get('SEEDS', '1,2,3').split(','))
SCRIPTS = {f'{s}:{w}' for s in ('none', 'compress', 'crouch') for w in ('left', 'right', 'straight')}
keep = lambda s: s in SCRIPTS  # noqa: E731


def wrap(d):
    return (d + 180) % 360 - 180


def load(d):
    return {k: r for k, r in RD.load(d, 'big', seeds, keep).items() if r.label and r.label.get('stood')}


def turn(r):
    side = 1 if r.script.endswith(':left') else -1 if r.script.endswith(':right') else 0
    a, b = r.frames.get(60), r.frames.get(150)
    if not side or a is None or b is None or 'res' not in b or a.get('hdg') is None or b.get('hdg') is None:
        return None
    return wrap(b['hdg'] - a['hdg']) * side


b, a = load(base_dir), load(arm_dir)
ks = sorted(set(b) & set(a))
print(f'== {arm_dir.split("/runs/")[-1]} against {base_dir.split("/runs/")[-1]}, seeds {seeds}: {len(ks)} rides stood in both (base {len(b)}, arm {len(a)})')


def bal(r):
    return r.label['fell'] and r.label.get('cause') == 'balance'


groups = (('tall turns', 'none', 'turn'), ('Compress turns', 'compress', 'turn'), ('Crouch turns', 'crouch', 'turn'),
          ('straight', None, 'straight'))
res = {}
for name, stance, kind in groups:
    g = [k for k in ks if (stance is None or a[k].script.startswith(stance + ':')) and (a[k].script.endswith(':straight') == (kind == 'straight'))]
    nb, na = sum(bal(b[k]) for k in g), sum(bal(a[k]) for k in g)
    lost = [k for k in g if b[k].label.get('lasts') and a[k].label['fell']]
    gained = [k for k in g if b[k].label['fell'] and a[k].label.get('lasts')]
    sooner = [k for k in g if bal(a[k]) and ((bal(b[k]) and a[k].label['fellAt'] <= b[k].label['fellAt'] - 0.25 + 1e-9) or not b[k].label['fell'])]
    d = [turn(a[k]) - turn(b[k]) for k in g if turn(a[k]) is not None and turn(b[k]) is not None]
    res[name] = (nb, na, lost, d)
    print(f'  {name:15s} rides {len(g):3d} | balance falls base {nb:3d} arm {na:3d} | every fall {sum(b[k].label["fell"] for k in g)} / {sum(a[k].label["fell"] for k in g)} '
          f'| lasting {sum(bool(b[k].label.get("lasts")) for k in g)} / {sum(bool(a[k].label.get("lasts")) for k in g)} (lost {len(lost)}, gained {len(gained)}) '
          f'| sooner {len(sooner)}')
    if d:
        print(f'  {"":15s} heading by tS 2.5, arm - base: median {st.median(d):+.2f} (n {len(d)}; up {sum(x > 0 for x in d)}, down {sum(x < 0 for x in d)}, equal {sum(x == 0 for x in d)})')
    for k in lost:
        print(f'    lost {k}: arm {a[k].label.get("cause")} {a[k].label["fellAt"]:.2f}')
    for k in sooner:
        print(f'    sooner {k}: arm {a[k].label["fellAt"]:.2f}, base {b[k].label["fellAt"] if b[k].label["fell"] else "lasts"}')
nb, na, _, d = res['Compress turns']
l1 = na * 2 <= nb
l2 = bool(d) and st.median(d) >= 0
l3 = not any(res[n][2] for n in res)
l4 = all(res[n][1] <= res[n][0] for n in res)
print(f'  rule 9 on the bench: line 1 (Compress {na} <= half of {nb}) {"met" if l1 else "missed"}; line 2 {"met" if l2 else "missed"}; '
      f'line 3 {"met" if l3 else "missed"}; line 4 {"met" if l4 else "missed"}')
