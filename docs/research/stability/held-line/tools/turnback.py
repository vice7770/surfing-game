"""3.9q phase 2: 3.9l's copy (`docs/research/stability/hip-lead/tools/`), unchanged.
3.9j: G3, the turn back, on the reversal bench (REGISTRATION.md §4; W1b's `hold_report.py` `ride_moves`, with t_rev in
place of its fixed tS 2.0).

usage: [SEEDS=1,2,3] [GROUP=big] python3 -I turnback.py <reversal bench dir> <base> <arm> [<arm> ...]

Rides: the scripts `<stance>:rev`, `<stance>:revR`, `hisway:rev`, `hisway:revR` (s1 = +1 for a left-first ride, -1 for a
right-first one; the new side s2 = -s1). Rows: the standing f rows (st, yaw, crs), the o rows (hdg), the summary (standSea),
the labels (rides.jsonl). Matched rides only (id and standSea, §7).
- **t_rev:** the tS of the last standing frame whose stick (`f.st`) is still the first turn's, before the first frame with
  the stick the new way. A ride with no reversed frame is "not reached".
- **The board turns back:** the first frame at or after t_rev that starts 6 frames (0.1 s) of yaw rate toward s2 (`f.yaw`
  x s2 > 0, all six standing); time - t_rev.
- **The ground track turns back:** over t_rev ... t_rev + 2 s, the frame of the course's furthest point the old way
  (wrap(crs - crs(t_rev)) x s1, the greatest); none if that is the window's last standing frame (still turning the old
  way, or fallen); time - t_rev.
- **The heading the new way** at +0.5 and +1.0 s: (hdg(t_rev + x) - hdg(t_rev)) x s2; the course likewise.
- **The old way's run-on:** the greatest (hdg - hdg(t_rev)) x s1 after t_rev (deg).
- **Faster** (G3): for Compress, the median of the paired differences (arm - base) of the board's time, on rides reaching
  it in both, is -0.1 s or less; and no stance's paired median is above +1/60 s. The ground track's time and the unpaired
  medians (with the counts not reached) are reported.
- **Falls:** per stance, balance falls (all causes listed) on the matched reversal rides; and the peak yaw toward s2 over
  t_rev ... t_rev + 1 s (reported).
"""
import json
import os
import statistics as stt
import sys

SEEDS = [int(s) for s in os.environ.get('SEEDS', '1,2,3').split(',')]
GROUP = os.environ.get('GROUP', 'big')
STEP = 1 / 60


def wrap(d):
    return (d + 180) % 360 - 180


def load(d):
    lab, f, o, sea = {}, {}, {}, {}
    if os.path.exists(f'{d}/rides.jsonl'):
        for line in open(f'{d}/rides.jsonl'):
            r = json.loads(line)
            if r.get('seed') in SEEDS:
                lab[r['id']] = r
    for s in SEEDS:
        p = f'{d}/{GROUP}_s{s}.jsonl'
        if not os.path.exists(p):
            continue
        for line in open(p):
            if line.startswith('{"kind":"f"') and '"ph":"standing"' in line:
                r = json.loads(line)
                if r.get('at') == 1:
                    f.setdefault(f'{GROUP}:s{s}:w{r["wave"]}:{r["script"]}', {})[round(r['tS'] * 60)] = r
            elif line.startswith('{"kind":"o"'):
                r = json.loads(line)
                o.setdefault(f'{GROUP}:s{s}:w{r["wave"]}:{r["script"]}', {})[round(r['tS'] * 60)] = r
            elif line.startswith('{"kind":"summary"'):
                r = json.loads(line)
                sea[f'{GROUP}:s{s}:w{r["wave"]}:{r["script"]}'] = r.get('standSea')
    return lab, f, o, sea


def is_rev(k):
    return k.endswith(':rev') or k.endswith(':revR')


def stance(k):
    s = k.split(':', 3)[3]
    return 'compress (his way)' if s.startswith('hisway') else s.split(':')[0]


def moves(f, o, k):
    s1 = -1 if k.endswith('revR') else 1
    s2 = -s1
    fr = f.get(k, {})
    ticks = sorted(fr)
    first_new = next((n for n in ticks if (fr[n].get('st') or 0) * s1 < 0), None)
    out = {'reached': first_new is not None}
    if first_new is None:
        return out
    old = [n for n in ticks if n < first_new and (fr[n].get('st') or 0) * s1 > 0]
    if not old:
        out['reached'] = False
        return out
    n0 = old[-1]
    out['t_rev'] = n0 / 60
    # the board
    back = None
    for n in ticks:
        if n < n0:
            continue
        if all((n + i) in fr and fr[n + i]['yaw'] * s2 > 0 for i in range(6)):
            back = (n - n0) / 60
            break
    out['yaw'] = back
    # the ground track
    win = [n for n in ticks if n0 <= n <= n0 + 120]
    c0 = fr[n0]['crs']
    if win:
        kbest = max(win, key=lambda n: wrap(fr[n]['crs'] - c0) * s1)
        out['track'] = (kbest - n0) / 60 if kbest != win[-1] else None
    on = o.get(k, {})
    h0 = on.get(n0, {}).get('hdg')
    for x in (0.5, 1.0):
        n = n0 + round(x * 60)
        h = on.get(n, {}).get('hdg')
        out[f'h{x}'] = None if h is None or h0 is None else wrap(h - h0) * s2
        c = fr.get(n, {}).get('crs')
        out[f'c{x}'] = None if c is None else wrap(c - c0) * s2
    hs = [wrap(on[n]['hdg'] - h0) * s1 for n in on if n >= n0 and on[n].get('hdg') is not None] if h0 is not None else []
    out['runon'] = max(hs) if hs else None
    ys = [fr[n]['yaw'] * s2 for n in ticks if n0 <= n <= n0 + 60]
    out['peak2'] = max(ys) if ys else None
    return out


def med(xs):
    xs = [x for x in xs if x is not None]
    return stt.median(xs) if xs else None


def fmt(x, n=2):
    return '-' if x is None else f'{x:+.{n}f}'


def main(bench, base, arms):
    data = {a: load(f'{bench}/{a}') for a in [base] + arms}
    bl, bf, bo, bs = data[base]
    print(f'== {bench} ({GROUP}, seeds {SEEDS}); base {base}; arms {", ".join(arms)}')
    for a in arms:
        al, af, ao, as_ = data[a]
        m = sorted(k for k in bl if is_rev(k) and bl[k]['stood'] and al.get(k, {}).get('stood') and bs.get(k) == as_.get(k))
        moved = sorted(k for k in bl if is_rev(k) and bl[k]['stood'] and al.get(k, {}).get('stood') and bs.get(k) != as_.get(k))
        print(f'\n-- {a} against {base}: {len(m)} matched reversal rides; stand moved on {len(moved)}' + (': ' + ', '.join(moved) if moved else ''))
        verdict = {}
        for s in sorted({stance(k) for k in m}):
            ks = [k for k in m if stance(k) == s]
            mb = {k: moves(bf, bo, k) for k in ks}
            ma = {k: moves(af, ao, k) for k in ks}
            def pd(field):
                return [ma[k][field] - mb[k][field] for k in ks if mb[k].get(field) is not None and ma[k].get(field) is not None]
            def nr(mm, field):
                return sum(1 for k in ks if mm[k].get(field) is None)
            dy, dt = pd('yaw'), pd('track')
            verdict[s] = stt.median(dy) if dy else None
            fb = sum(1 for k in ks if bl[k]['fell'] and bl[k]['cause'] == 'balance')
            fa = sum(1 for k in ks if al[k]['fell'] and al[k]['cause'] == 'balance')
            print(f'  {s} ({len(ks)} rides): board turns back {fmt(med([mb[k].get("yaw") for k in ks]))} -> {fmt(med([ma[k].get("yaw") for k in ks]))} s '
                  f'(not reached {nr(mb, "yaw")} -> {nr(ma, "yaw")}); paired {fmt(med(dy))} s (n {len(dy)})')
            print(f'     ground track turns back {fmt(med([mb[k].get("track") for k in ks]))} -> {fmt(med([ma[k].get("track") for k in ks]))} s '
                  f'(not reached {nr(mb, "track")} -> {nr(ma, "track")}); paired {fmt(med(dt))} s (n {len(dt)})')
            print(f'     heading the new way +0.5 / +1.0 s: {fmt(med([mb[k].get("h0.5") for k in ks]), 1)} / {fmt(med([mb[k].get("h1.0") for k in ks]), 1)} -> '
                  f'{fmt(med([ma[k].get("h0.5") for k in ks]), 1)} / {fmt(med([ma[k].get("h1.0") for k in ks]), 1)} deg; paired {fmt(med(pd("h0.5")), 1)} / {fmt(med(pd("h1.0")), 1)}; '
                  f'course paired {fmt(med(pd("c0.5")), 1)} / {fmt(med(pd("c1.0")), 1)}')
            print(f'     old-way run-on {fmt(med([mb[k].get("runon") for k in ks]), 1)} -> {fmt(med([ma[k].get("runon") for k in ks]), 1)} deg; '
                  f'peak yaw the new way {fmt(med([mb[k].get("peak2") for k in ks]), 0)} -> {fmt(med([ma[k].get("peak2") for k in ks]), 0)} deg/s; balance falls {fb} -> {fa}')
        c = verdict.get('compress')
        slower = [s for s, v in verdict.items() if v is not None and v > STEP + 1e-9]
        print(f'  G3: Compress paired {fmt(c)} s -> ' + ('faster' if c is not None and c <= -0.1 + 1e-9 else 'not faster') + f'; stances slower: {", ".join(slower) or "none"}')


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2], sys.argv[3:])
