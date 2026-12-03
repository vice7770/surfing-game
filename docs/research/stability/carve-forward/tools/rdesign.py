"""3.8r: one arm of the reverse dip against braced on the reversal bench (REGISTRATION.md §4, §5). 3.8p's `design.py`
with the board-first window and commands replaced by the reverse dip's read-out and the legs through the reversal.

usage: [SEEDS=1,2,3] python3 -I design.py <braced variant dir> <arm variant dir> <TURN_FOR>
       e.g. design.py ../38o/runs/b1/braced runs/b1/sink 1

Per stance (tall, Compress, Crouch; both sides pooled; Compress's sides also apart), over the reversal rides both arms
stood (`:rev`, `:revR`; the report's own labels, `ride.py`):
- the falls: balance before / during / after the reversed stick (the report's `balance` cause), within the hold; every
  fall of any cause within the hold; other causes; lasting;
- the falls by side: each balance fall from t_rev on, by the sign of the body's bank (`o.bank`, new-way sign) at its last
  standing frame: `old` (the old turn's inside, the new turn's outside) or `new`;
- the events and headings (3.8o's `reverse.per_ride`), paired arm − braced on the rides both have: median [quartiles] (n;
  up, down);
- the read-out (`o.rv`): rides where the sink ran (share > 0 after t_rev), its low, the frames with Compress let go, the
  frames with the pace doubled;
- the legs through the reversal (the unloading), windows pre [−0.25, 0), A [0, 0.1), B [0.1, 0.25), C [0.25, 0.5),
  D [0.5, 1.0) s from t_rev, each ride's window mean, then the median over rides, frames within 0.25 s of a fall left out:
  the leg's depth `−lr` (m, the leg's rest below the riding stance), the leg's force on the body `lf` (N, the feet's load
  through the leg), and its lowest value in [0, 0.5) s (`lf min`); paired arm − braced per window;
- the lines (§5): 1 the heading at +1.0 s paired median > 0 (rides up in both); 2 the most old-way gain paired median > 0
  (less old way); 3 balance falls within the hold ≤ braced's; 4 no ride that lasts with braced falls.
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
LEG_WINDOWS = (('pre', -0.25, 0.0), ('A', 0.0, 0.1), ('B', 0.1, 0.25), ('C', 0.25, 0.5), ('D', 0.5, 1.0))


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


def readout(ride, d):
    out = {'sank': False, 'low': None, 'up': 0, 'pace': 0, 'n': 0}
    t_rev = d.get('t_rev')
    if t_rev is None:
        return out
    for f in R.ordered(ride):
        rv = f.get('o.rv')
        if not isinstance(rv, dict) or f['tS'] < t_rev - 1e-9:
            continue
        if rv.get('sh', 0) > 0:
            out['sank'] = True
            out['low'] = rv.get('low')
        out['up'] += 1 if rv.get('up') else 0
        out['pace'] += 1 if rv.get('pc') else 0
        out['n'] = max(out['n'], rv.get('n', 0))
    return out


def legs(ride, d):
    """{window: (depth m, leg force N)} and the lowest leg force in [0, 0.5) s."""
    t_rev = d.get('t_rev')
    if t_rev is None:
        return {}, None
    lab = d['label']
    fall = lab.get('fellAt') if lab.get('fell') else None
    res = {}
    lows = []
    for wname, a, b in LEG_WINDOWS:
        fr = [f for f in ride.frames.values() if 'res' in f and t_rev + a - 1e-9 <= f['tS'] < t_rev + b - 1e-9
              and (fall is None or f['tS'] < fall - R.FALL_GUARD)]
        if len(fr) < max(1, round((b - a) * 60 * 0.5)):
            continue
        dep = [-f['lr'] for f in fr if isinstance(f.get('lr'), (int, float))]
        lf = [f['lf'] for f in fr if isinstance(f.get('lf'), (int, float))]
        if wname in ('A', 'B', 'C'):
            lows += lf
        res[wname] = (sum(dep) / len(dep) if dep else None, sum(lf) / len(lf) if lf else None)
    return res, (min(lows) if lows else None)


PAIRED = ('yaw rate 0', 'yaw rate 20', 'bank 0', 'rail 0', 'H0.25', 'H0.5', 'H1.0', 'H old extra', 'rail old extra')
for st_key, st_name in R.STANCES[:3]:
    ks = sorted(k for k in base if base[k]['stance'] == st_key and k in arm)
    if not ks:
        continue
    print(f'\n## {st_name} ({len(ks)} rides stood in both)')

    def falls(d):
        b = lambda ph: sum(1 for k in ks if d[k]['label'].get('cause') == 'balance' and d[k]['phase'] == ph)  # noqa: E731
        bal = sum(1 for k in ks if d[k]['label'].get('cause') == 'balance' and d[k]['label'].get('fell'))
        every = sum(1 for k in ks if d[k]['label'].get('fell'))
        other = every - bal
        lasting = sum(1 for k in ks if d[k]['phase'] == 'lasts')
        return bal, lasting, f'balance {b("before")} / {b("during")} / {b("after")} (within the hold {bal}), every cause {every}, other {other}, lasting {lasting}'
    bb, bl, btxt = falls(base)
    ab, al, atxt = falls(arm)
    print(f'  falls: braced {btxt}')
    print(f'         arm    {atxt}')
    for name, dd, rr in (('braced', base, base_r), ('arm', arm, arm_r)):
        sides = [fall_side(rr[k], dd[k]) for k in ks]
        print(f'  balance falls from t_rev by side ({name}): old side {sides.count("old")}, new side {sides.count("new")}')
    lost = [k for k in ks if base[k]['phase'] == 'lasts' and arm[k]['phase'] != 'lasts']
    saved = [k for k in ks if base[k]['phase'] != 'lasts' and arm[k]['phase'] == 'lasts']
    print(f'  lasting rides lost: {len(lost)} {lost[:6]}; gained: {len(saved)} {saved[:6]}')
    for name in PAIRED:
        xs = [arm[k][name] - base[k][name] for k in ks if arm[k].get(name) is not None and base[k].get(name) is not None]
        bm = [base[k][name] for k in ks if base[k].get(name) is not None]
        am = [arm[k][name] for k in ks if arm[k].get(name) is not None]
        print(f'  {name:16s} braced {st.median(bm) if bm else float("nan"):+7.2f} ({len(bm)})  arm {st.median(am) if am else float("nan"):+7.2f} ({len(am)})  paired {fmt(xs)}')
    ro = [readout(arm_r[k], arm[k]) for k in ks if arm[k].get('t_rev') is not None]
    sank = [r for r in ro if r['sank']]
    lows = sorted({r['low'] for r in sank})
    print(f'  read-out: reversals seen on {sum(1 for r in ro if r["n"] >= 1)} of {len(ro)} rides up at t_rev; the sink ran on {len(sank)} (lows {lows}); '
          f'Compress let go on {sum(1 for r in ro if r["up"])} (frames median {st.median([r["up"] for r in ro if r["up"]]) if any(r["up"] for r in ro) else 0}); '
          f'pace doubled on {sum(1 for r in ro if r["pace"])} (frames median {st.median([r["pace"] for r in ro if r["pace"]]) if any(r["pace"] for r in ro) else 0})')
    lb = {k: legs(base_r[k], base[k]) for k in ks}
    la = {k: legs(arm_r[k], arm[k]) for k in ks}
    for wname, _, _ in LEG_WINDOWS:
        bd = [lb[k][0][wname][0] for k in ks if wname in lb[k][0] and lb[k][0][wname][0] is not None]
        ad = [la[k][0][wname][0] for k in ks if wname in la[k][0] and la[k][0][wname][0] is not None]
        bf = [lb[k][0][wname][1] for k in ks if wname in lb[k][0] and lb[k][0][wname][1] is not None]
        af = [la[k][0][wname][1] for k in ks if wname in la[k][0] and la[k][0][wname][1] is not None]
        pd = [la[k][0][wname][0] - lb[k][0][wname][0] for k in ks if wname in la[k][0] and wname in lb[k][0]
              and la[k][0][wname][0] is not None and lb[k][0][wname][0] is not None]
        pf = [la[k][0][wname][1] - lb[k][0][wname][1] for k in ks if wname in la[k][0] and wname in lb[k][0]
              and la[k][0][wname][1] is not None and lb[k][0][wname][1] is not None]
        if bd or ad:
            print(f'  legs {wname:3s}: depth braced {st.median(bd) if bd else float("nan"):.3f} arm {st.median(ad) if ad else float("nan"):.3f} m, paired {fmt(pd, 3)}; '
                  f'leg force braced {st.median(bf) if bf else float("nan"):.0f} arm {st.median(af) if af else float("nan"):.0f} N, paired {fmt(pf, 0)}')
    mb = [lb[k][1] for k in ks if lb[k][1] is not None]
    ma = [la[k][1] for k in ks if la[k][1] is not None]
    pm = [la[k][1] - lb[k][1] for k in ks if la[k][1] is not None and lb[k][1] is not None]
    print(f'  legs: lowest leg force in [0, 0.5) s braced {st.median(mb) if mb else float("nan"):.0f} arm {st.median(ma) if ma else float("nan"):.0f} N, paired {fmt(pm, 0)}')
    h1 = [arm[k]['H1.0'] - base[k]['H1.0'] for k in ks if arm[k].get('H1.0') is not None and base[k].get('H1.0') is not None]
    ho = [arm[k]['H old extra'] - base[k]['H old extra'] for k in ks if arm[k].get('H old extra') is not None and base[k].get('H old extra') is not None]
    l1 = bool(h1) and st.median(h1) > 0
    l2 = bool(ho) and st.median(ho) > 0
    l3 = ab <= bb
    l4 = not lost
    print(f'  LINES: 1 heading +1.0 {"met" if l1 else "missed"} ({st.median(h1) if h1 else float("nan"):+.2f}, n {len(h1)}); '
          f'2 old-way gain {"met" if l2 else "missed"} ({st.median(ho) if ho else float("nan"):+.2f}); '
          f'3 balance falls {"met" if l3 else "missed"} ({ab} vs {bb}); 4 lasting {"met" if l4 else "missed"} ({len(lost)} lost; {al} vs {bl} lasting)'
          f' -> {"PASSES" if l1 and l2 and l3 and l4 else "fails"}')
    if st_key == 'compress':
        for side, s1 in (('left first', 1), ('right first', -1)):
            kk = [k for k in ks if base[k]['s1'] == s1]
            xs = [arm[k]['H1.0'] - base[k]['H1.0'] for k in kk if arm[k].get('H1.0') is not None and base[k].get('H1.0') is not None]
            print(f'  Compress {side}: H1.0 paired {fmt(xs)}')
