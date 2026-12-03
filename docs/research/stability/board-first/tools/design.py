"""3.8p: one arm of the board-first reversal against braced on the reversal bench (REGISTRATION.md §4, §5).

usage: [SEEDS=1,2,3] python3 -I design.py <braced variant dir> <arm variant dir> <TURN_FOR>
       e.g. design.py ../38o/runs/b1/braced runs/b1/hips 1

Per stance (tall, Compress, Crouch; both sides pooled; Compress's sides also apart), over the reversal rides both arms
stood (`:rev`, `:revR`; the report's own labels, `ride.py`):
- the falls: balance before / during / after the reversed stick, other, lasting; balance falls within the hold;
- the falls by side: each balance fall from t_rev on, by the sign of the body's bank (`o.bank`, new-way sign) at its last
  standing frame: `old` (the old turn's inside, the new turn's outside) or `new`;
- the events and headings (3.8o's `reverse.per_ride`), paired arm − braced on the rides both have: median [quartiles] (n;
  up, down);
- the window (the `o` row's `bf`, read as `o.bf`): rides whose window opened, its ticks, the feet's ticks, how it shut; the hips' command toward the
  board's new yaw (−kSent[1] × s_new, N·m), the share of frames at its limit (within 0.5 N·m of kLimT), the ankle's
  command (kSent[0] × s_new, rad), over windows A [0, 0.1), B [0.1, 0.25), C [0.25, 0.5) s, median over rides;
- the lines (§5): 1 the heading at +1.0 s paired median > 0; 2 the most old-way gain paired median > 0 (less old way);
  3 balance falls within the hold ≤ braced's; 4 no ride that lasts with braced falls.
"""
import os
import statistics as st
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import reverse as R  # noqa: E402

base_dir, arm_dir = sys.argv[1], sys.argv[2]
turn_for = float(sys.argv[3])
seeds = tuple(int(s) for s in os.environ.get('SEEDS', '1,2,3').split(','))
keep = lambda s: R.first_side(s) is not None and not s.startswith('hisway')  # noqa: E731
base_r = {k: r for k, r in R.load(base_dir, 'big', seeds, keep).items() if r.label and r.label.get('stood')}
arm_r = {k: r for k, r in R.load(arm_dir, 'big', seeds, keep).items() if r.label and r.label.get('stood')}
base = {k: R.per_ride(r, turn_for) for k, r in base_r.items()}
arm = {k: R.per_ride(r, turn_for) for k, r in arm_r.items()}
print(f'== {arm_dir} against {base_dir} (TURN_FOR {turn_for}, seeds {seeds}): stood {len(arm)} / {len(base)}')
STEP = 1 / 60


def fmt(xs, nd=2):
    if not xs:
        return '—'
    m = st.median(xs)
    s = sorted(xs)
    up = sum(1 for x in xs if x > 1e-9)
    dn = sum(1 for x in xs if x < -1e-9)
    qtxt = f' [{s[len(s) // 4]:+.{nd}f}, {s[(3 * len(s)) // 4]:+.{nd}f}]' if len(s) >= 4 else ''
    return f'{m:+.{nd}f}{qtxt} ({len(xs)}; {up} up, {dn} down)'


def fall_side(ride, d):
    """'old' or 'new' for a balance fall at or after t_rev; None otherwise."""
    lab = d['label']
    if lab.get('cause') != 'balance' or not lab.get('fell') or d.get('t_rev') is None or lab['fellAt'] < d['t_rev'] - 1e-9:
        return None
    s_new = -d['s1']
    last = None
    for f in R.ordered(ride):
        if 'res' in f and f['tS'] <= lab['fellAt'] + 1e-9 and R.get(f, 'bank') is not None:
            last = f
    if last is None:
        return None
    return 'old' if R.get(last, 'bank') * s_new < 0 else 'new'


def window(ride, d):
    out = {'opened': False, 'ticks': 0, 'feet': 0, 'end': None, 'pace': 0}
    t_rev = d.get('t_rev')
    if t_rev is None:
        return out
    for f in R.ordered(ride):
        bf = f.get('o.bf')
        if not isinstance(bf, dict) or f['tS'] < t_rev - 1e-9:
            continue
        if bf.get('on'):
            out['opened'] = True
            out['ticks'] = max(out['ticks'], bf.get('tk', 0))
        if bf.get('ft'):
            out['feet'] += 1
        if bf.get('pc'):
            out['pace'] += 1
        if out['opened'] and not bf.get('on') and out['end'] is None and bf.get('end'):
            out['end'] = bf['end']
    return out


def cmd_windows(ride, d):
    t_rev = d.get('t_rev')
    if t_rev is None:
        return {}
    s_new = -d['s1']
    lab = d['label']
    fall = lab.get('fellAt') if lab.get('fell') else None
    res = {}
    for wname, a, b in (('A', 0.0, 0.1), ('B', 0.1, 0.25), ('C', 0.25, 0.5)):
        fr = [f for f in ride.frames.values() if 'res' in f and t_rev + a - 1e-9 <= f['tS'] < t_rev + b - 1e-9
              and (fall is None or f['tS'] < fall - R.FALL_GUARD)]
        if len(fr) < max(1, round((b - a) * 60 * 0.5)):
            continue
        hips, at, ank = [], [], []
        for f in fr:
            u = R.get(f, 'kSent', 1)
            lim = R.get(f, 'kLimT')
            a0 = R.get(f, 'kSent', 0)
            if u is not None:
                hips.append(-u * s_new)
                if lim is not None:
                    at.append(1.0 if -u * s_new >= lim - 0.5 else 0.0)
            if a0 is not None:
                ank.append(a0 * s_new)
        res[wname] = (sum(hips) / len(hips) if hips else None, sum(at) / len(at) if at else None, sum(ank) / len(ank) if ank else None)
    return res


PAIRED = ('yaw rate 0', 'yaw rate 20', 'bank 0', 'rail 0', 'H0.25', 'H0.5', 'H1.0', 'H old extra', 'rail old extra')
summary = []
for st_key, st_name in R.STANCES[:3]:
    ks = sorted(k for k in base if base[k]['stance'] == st_key and k in arm)
    if not ks:
        continue
    print(f'\n## {st_name} ({len(ks)} rides stood in both)')

    def falls(d):
        b = lambda ph: sum(1 for k in ks if d[k]['label'].get('cause') == 'balance' and d[k]['phase'] == ph)  # noqa: E731
        bal = sum(1 for k in ks if d[k]['label'].get('cause') == 'balance' and d[k]['label'].get('fell'))
        other = sum(1 for k in ks if d[k]['label'].get('fell') and d[k]['label'].get('cause') != 'balance')
        lasting = sum(1 for k in ks if d[k]['phase'] == 'lasts')
        return bal, f'balance {b("before")} / {b("during")} / {b("after")} (within the hold {bal}), other {other}, lasting {lasting}'
    bb, btxt = falls(base)
    ab, atxt = falls(arm)
    print(f'  falls: braced {btxt}')
    print(f'         arm    {atxt}')
    for name, dd, rr in (('braced', base, base_r), ('arm', arm, arm_r)):
        sides = [fall_side(rr[k], dd[k]) for k in ks]
        print(f'  balance falls from t_rev by side ({name}): old side {sides.count("old")}, new side {sides.count("new")}')
    lost = [k for k in ks if base[k]['phase'] == 'lasts' and arm[k]['phase'] != 'lasts']
    saved = [k for k in ks if base[k]['phase'] != 'lasts' and arm[k]['phase'] == 'lasts']
    print(f'  lasting rides lost: {len(lost)} {lost[:6]}; gained: {len(saved)}')
    for name in PAIRED:
        xs = [arm[k][name] - base[k][name] for k in ks if arm[k].get(name) is not None and base[k].get(name) is not None]
        bm = [base[k][name] for k in ks if base[k].get(name) is not None]
        am = [arm[k][name] for k in ks if arm[k].get(name) is not None]
        print(f'  {name:16s} braced {st.median(bm) if bm else float("nan"):+7.2f} ({len(bm)})  arm {st.median(am) if am else float("nan"):+7.2f} ({len(am)})  paired {fmt(xs)}')
    wins = [window(arm_r[k], arm[k]) for k in ks]
    op = [w for w in wins if w['opened']]
    ends = {}
    for w in op:
        ends[w['end']] = ends.get(w['end'], 0) + 1
    print(f'  window: opened on {len(op)} of {len(ks)}; ticks median {st.median([w["ticks"] for w in op]) if op else 0}; '
          f'feet ticks median {st.median([w["feet"] for w in op]) if op else 0}; pace ticks median {st.median([w["pace"] for w in op]) if op else 0}; '
          f'shut by {ends} (1 yaw, 2 cap, 3 stick, 4 Snap, 5 down, None not seen)')
    for name, dd, rr in (('braced', base, base_r), ('arm', arm, arm_r)):
        cw = [cmd_windows(rr[k], dd[k]) for k in ks]
        parts = []
        for wname in ('A', 'B', 'C'):
            vals = [c[wname] for c in cw if wname in c]
            if not vals:
                continue
            h = [v[0] for v in vals if v[0] is not None]
            a = [v[1] for v in vals if v[1] is not None]
            k0 = [v[2] for v in vals if v[2] is not None]
            parts.append(f'{wname}: hips {st.median(h):+.1f} N·m, at limit {st.median(a):.2f}, ankle {st.median(k0):+.3f} rad (n {len(vals)})')
        print(f'  commands ({name}): ' + '; '.join(parts))
    h1 = [arm[k]['H1.0'] - base[k]['H1.0'] for k in ks if arm[k].get('H1.0') is not None and base[k].get('H1.0') is not None]
    ho = [arm[k]['H old extra'] - base[k]['H old extra'] for k in ks if arm[k].get('H old extra') is not None and base[k].get('H old extra') is not None]
    l1 = bool(h1) and st.median(h1) > 0
    l2 = bool(ho) and st.median(ho) > 0
    l3 = ab <= bb
    l4 = not lost
    print(f'  LINES: 1 heading +1.0 {"met" if l1 else "missed"} ({st.median(h1) if h1 else float("nan"):+.2f}, n {len(h1)}); '
          f'2 old-way gain {"met" if l2 else "missed"} ({st.median(ho) if ho else float("nan"):+.2f}); '
          f'3 balance falls {"met" if l3 else "missed"} ({ab} vs {bb}); 4 lasting {"met" if l4 else "missed"} ({len(lost)} lost)'
          f' -> {"PASSES" if l1 and l2 and l3 and l4 else "fails"}')
    if st_key == 'compress':
        for side, s1 in (('left first', 1), ('right first', -1)):
            kk = [k for k in ks if base[k]['s1'] == s1]
            xs = [arm[k]['H1.0'] - base[k]['H1.0'] for k in kk if arm[k].get('H1.0') is not None and base[k].get('H1.0') is not None]
            print(f'  Compress {side}: H1.0 paired {fmt(xs)}')
