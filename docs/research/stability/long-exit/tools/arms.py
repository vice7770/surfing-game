"""3.8i part 1: each arm against the reference (3.8h's `bl`, the 2 s turn), on the registered measures (REGISTRATION.md §3).

usage: [REL=3.0] [HOLD=6] [LIST=1] [SEEDS=1,2,3] python3 -I arms.py <reference run dir> <arm run dir>[=<label>] ...

Canyon Big Hs 2.4 m Tp 14 s, organic seeds 1-3, the turns (tall `none`, Compress, Crouch; left and right). Labels: each
run's rides.jsonl (the report's own cause rule). "Up at the release": stood, no fall at or before REL, a standing frame
within 0.009 s of REL. Signs toward the steer (the script's side). vS the `o` row's speed through the water along the
heading (m/s); bank the body's lean from the world's vertical, roll the board's (deg, world); H the heading change toward the
steer since tS 1.0 (the `o` row's `hdg`, world, deg).

Per arm and stance:
- C-slow (Compress; the same for Crouch, "X-slow"): of the reference's slow-end falls in that stance (S: up at REL, vS < 4
  on a standing frame after REL, then a balance fall), those that fall by balance after REL in the arm (at any speed), plus
  the arm's own slow-end falls in that stance among the rides that were not S in the reference. The registered count.
- S-plain: the arm's slow-end falls by the S rule alone (beside).
- falls after REL: balance falls after REL among the turns up at REL (deep = Compress + Crouch; tall).
- the lean at the entry: |bank| at the first standing frame after REL with vS < 4 (before any fall), median over the rides
  that enter (deep), and over the slow-end falls alone.
- paired with the reference on the rides up at the time in both: vS at REL + 0.5; the run-on H(REL + 0.5) - H(REL);
  H(REL) itself (the turn by the release; 0 by construction for the exit-only arms); medians of the arm less the reference,
  and the arm's own medians beside.
- the limits after the release (REL to REL + 0.5, standing frames, deep): the share with the ankle's command at its bound
  (`aSat`) and with the twist's raw command past its limit (|kRaw[1]| > kLimT).
- amendment 1: the water on his body (the `b` row's `Frw`, N), from REL to REL + 0.5 without the last 0.25 s before a fall,
  pooled over frames: its mean along the board's level track through the water (- a drag) and its mean size; and the
  fore-aft load point where the run has it (the probe's v2): each ride's mean `cpZ` - `fMid` (m, + toward the nose) and
  front share `fSh` over REL to REL + 0.5, medians over rides.
"""
import math
import os
import statistics as st
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rows import load_run, side_of, stance_of, standing  # noqa: E402

REL = float(os.environ.get('REL', 3.0))
HOLD = float(os.environ.get('HOLD', 6))
SEEDS = tuple(int(x) for x in os.environ.get('SEEDS', '1,2,3').split(','))
STANCES = ('compress', 'crouch', 'none')


def near(s, t, tol=0.009):
    c = [fr for fr in s if abs(fr['tS'] - t) <= tol]
    return min(c, key=lambda fr: abs(fr['tS'] - t)) if c else None


def med(xs):
    xs = [x for x in xs if x is not None]
    return st.median(xs) if xs else float('nan')


def wrap(d):
    return ((d + 180) % 360) - 180


def per_ride(run):
    rides, labels, _ = load_run(run, seeds=SEEDS)
    out = {}
    for key, frames in rides.items():
        stc, side = stance_of(key), side_of(key)
        if side == 0 or stc not in STANCES:
            continue
        lab = labels.get(key)
        if not lab or not lab['stood']:
            continue
        s = standing(frames)
        fell = lab['fellAt'] if lab['fell'] else None
        up = (fell is None or fell > REL) and near(s, REL) is not None
        bal = bool(lab['fell'] and lab['cause'] == 'balance')
        r = {'key': key, 'stance': stc, 'side': side, 'up': up, 'fell': fell, 'cause': lab.get('cause') if lab['fell'] else None,
             'balAfter': up and bal and fell is not None and fell > REL}
        if up:
            e = next((fr for fr in s if fr['tS'] > REL and fr['vS'] < 4 and (fell is None or fr['tS'] < fell)), None)
            r['entry'] = e['tS'] if e else None
            r['entryBank'] = abs(e['bank']) if e else None
            r['slow'] = e is not None
            r['slowFall'] = r['slow'] and r['balAfter']
            h1 = near(s, 1.0)
            def H(t):
                fr = near(s, t)
                return side * wrap(fr['hdg'] - h1['hdg']) if fr is not None and h1 is not None else None
            r['H0'] = H(REL)
            r['H05'] = H(REL + 0.5)
            f05 = near(s, REL + 0.5)
            r['vS05'] = f05['vS'] if f05 is not None else None
            win = [fr for fr in s if REL - 1e-9 <= fr['tS'] <= REL + 0.5 + 1e-9]
            r['aSat'] = [fr.get('aSat', 0) for fr in win]
            r['twSat'] = [1 if ('kRaw' in fr and 'kLimT' in fr and fr['kRaw'] and abs(fr['kRaw'][1]) > fr['kLimT'] + 1e-6) else 0 for fr in win]
            r['bank0'] = side * near(s, REL)['bank']
            # The state on the last frame before the release (an exit-only arm is identical there by construction).
            pre = [fr for fr in s if fr['tS'] < REL - 1e-9]
            r['vS0'] = pre[-1]['vS'] if pre else None
            r['bankPre'] = side * pre[-1]['bank'] if pre else None
            # Amendment 1: the water on the body (b row) and the load point (v2's w row), REL to REL + 0.5.
            along, size = [], []
            lp, fs = [], []
            for fr in win:
                if fell is not None and fr['tS'] >= fell - 0.25:
                    continue
                if 'Frw' in fr and 'vb' in fr and 'w' in fr and isinstance(fr['w'], list):
                    ux, uz = fr['vb'][0] - fr['w'][0], fr['vb'][2] - fr['w'][2]
                    n = math.hypot(ux, uz)
                    F = fr['Frw']
                    if n > 1e-6 and None not in F:
                        along.append((F[0] * ux + F[2] * uz) / n)
                        size.append(math.sqrt(F[0] ** 2 + F[1] ** 2 + F[2] ** 2))
                if fr.get('cpZ') is not None and fr.get('fMid') is not None:
                    lp.append(fr['cpZ'] - fr['fMid'])
                    fs.append(fr['fSh'])
            r['frwAlong'], r['frwSize'] = along, size
            r['load'] = sum(lp) / len(lp) if lp else None
            r['front'] = sum(fs) / len(fs) if fs else None
        out[key] = r
    return out


def table(ref, arm, label, ref_label):
    S_ref = {k for k, r in ref.items() if r.get('slowFall')}
    print(f'== {label} against {ref_label} (REL {REL})')
    for stc in STANCES:
        A = {k: r for k, r in arm.items() if r['stance'] == stc}
        R = {k: r for k, r in ref.items() if r['stance'] == stc}
        upA = [r for r in A.values() if r['up']]
        S_here = sorted(k for k in S_ref if k in R)
        still = [k for k in S_here if k in A and A[k].get('balAfter')]
        new = sorted(k for k, r in A.items() if r['up'] and r.get('slowFall') and k not in S_ref)
        plain = [k for k, r in A.items() if r['up'] and r.get('slowFall')]
        balA = sum(r['balAfter'] for r in A.values())
        balR = sum(r['balAfter'] for r in R.values())
        name = {'compress': 'Compress', 'crouch': 'Crouch', 'none': 'tall'}[stc]
        print(f'  {name}: up at REL {len(upA)} (ref {sum(r["up"] for r in R.values())}); balance falls after REL {balA} (ref {balR})')
        print(f'    slow-end falls, registered count: {len(still) + len(new)} = the ref\'s {len(S_here)} S rides still falling by balance after REL {len(still)} + new slow-end falls {len(new)}'
              f' | by the S rule alone {len(plain)}')
        if os.environ.get('LIST'):
            for k in S_here:
                a = A.get(k)
                if a is None:
                    print(f'      {k}: missing')
                    continue
                st_ = 'not up at REL' if not a['up'] else (f'balance fall at {a["fell"]:.2f}' if a['balAfter'] else (f'{a["cause"]} fall at {a["fell"]:.2f}' if a['fell'] else 'lasts'))
                sl = '' if not a['up'] else (f', below 4 m/s from {a["entry"]:.2f} at |bank| {a["entryBank"]:.1f}' if a.get('entry') else ', never below 4 m/s')
                print(f'      {k}: ref fell {ref[k]["fell"]:.2f} | arm: {st_}{sl}')
            for k in new:
                print(f'      new: {k}: balance fall at {A[k]["fell"]:.2f}, below 4 from {A[k]["entry"]:.2f} at |bank| {A[k]["entryBank"]:.1f}')
        # Every balance fall after REL: the reference's that the arm keeps up (or turns into another fate), and the arm's new ones.
        gone = sorted(k for k, r in R.items() if r['balAfter'] and not (k in A and A[k]['balAfter']))
        came = sorted(k for k, r in A.items() if r['balAfter'] and not (k in R and R[k]['balAfter']))
        if gone or came:
            fate = lambda r: 'not up at REL' if not r['up'] else (f'{r["cause"]} fall at {r["fell"]:.2f}' if r['fell'] else 'lasts')
            print(f'    balance falls after REL the arm no longer has: {len(gone)} ' + '; '.join(f'{k} ({fate(A[k]) if k in A else "missing"})' for k in gone)
                  + f' | new: {len(came)} ' + '; '.join(f'{k} at {A[k]["fell"]:.2f} (ref {fate(R[k]) if k in R else "missing"})' for k in came))
        # The lean at the entry: every ride that enters, and the slow-end falls alone.
        ent = [r['entryBank'] for r in upA if r.get('entry') is not None]
        entS = [r['entryBank'] for r in upA if r.get('slowFall')]
        entR = [r['entryBank'] for r in R.values() if r['up'] and r.get('entry') is not None]
        print(f'    |bank| at the 4 m/s entry: median {med(ent):.1f} (n {len(ent)}; ref {med(entR):.1f}, n {len(entR)}); on the slow-end falls {med(entS):.1f} (n {len(entS)})')
        # Paired with the reference.
        both = [k for k, r in A.items() if r['up'] and k in R and R[k]['up']]
        dv = [A[k]['vS05'] - R[k]['vS05'] for k in both if A[k]['vS05'] is not None and R[k]['vS05'] is not None]
        ro = lambda r: r['H05'] - r['H0'] if r['H05'] is not None and r['H0'] is not None else None
        drun = [ro(A[k]) - ro(R[k]) for k in both if ro(A[k]) is not None and ro(R[k]) is not None]
        dh0 = [A[k]['H0'] - R[k]['H0'] for k in both if A[k]['H0'] is not None and R[k]['H0'] is not None]
        bv = [k for k in both if A[k]['vS05'] is not None and R[k]['vS05'] is not None]
        br = [k for k in both if ro(A[k]) is not None and ro(R[k]) is not None]
        print(f'    paired with the ref (up at REL in both: {len(both)}): vS at REL+0.5 {med([A[k]["vS05"] for k in bv]):.2f} vs {med([R[k]["vS05"] for k in bv]):.2f}, '
              f'arm less ref median {med(dv):+.2f} m/s (n {len(dv)}, higher on {sum(d > 0 for d in dv)});')
        print(f'      the run-on H(REL+0.5) - H(REL) {med([ro(A[k]) for k in br]):.1f} vs {med([ro(R[k]) for k in br]):.1f} deg, less ref median {med(drun):+.1f} (n {len(drun)}, more on {sum(d > 0 for d in drun)});'
              f' H by REL less ref median {med(dh0):+.2f}, max |d| {max([abs(d) for d in dh0], default=float("nan")):.2f} deg')
        dv0 = [A[k]['vS0'] - R[k]['vS0'] for k in both if A[k]['vS0'] is not None and R[k]['vS0'] is not None]
        db0 = [A[k]['bankPre'] - R[k]['bankPre'] for k in both if A[k]['bankPre'] is not None and R[k]['bankPre'] is not None]
        if any(abs(x) > 1e-9 for x in dv0 + db0):
            print(f'      the state on the last frame before REL differs (the arm acts before the release): vS less ref median {med(dv0):+.2f} m/s, '
                  f'bank toward the steer less ref median {med(db0):+.1f} deg (n {len(dv0)})')
        # The reference's slow-end falls: their fall time in the arm against the reference's (later = longer up).
        dt = [A[k]['fell'] - R[k]['fell'] for k in S_here if k in A and A[k]['up'] and A[k]['balAfter'] and R[k]['fell'] is not None]
        if dt:
            print(f'      the ref\'s S rides still falling: fall time less the ref\'s median {med(dt):+.2f} s (later on {sum(d > 0.009 for d in dt)}, sooner on {sum(d < -0.009 for d in dt)})')
        fa = [x for r in upA for x in r['frwAlong']]
        fz = [x for r in upA for x in r['frwSize']]
        ra = [x for r in R.values() if r['up'] for x in r['frwAlong']]
        rz = [x for r in R.values() if r['up'] for x in r['frwSize']]
        fS = [x for k in S_here if k in A and A[k]['up'] for x in A[k]['frwAlong']]
        rS = [x for k in S_here for x in R[k]['frwAlong']]
        mean = lambda xs: sum(xs) / len(xs) if xs else float('nan')
        print(f'    the water on his body REL to REL+0.5 (pooled frames, not the last 0.25 s before a fall): along the track {mean(fa):+.1f} N, size {mean(fz):.1f} N (n {len(fa)});'
              f' ref {mean(ra):+.1f} N, {mean(rz):.1f} N (n {len(ra)}); on the ref\'s S rides {mean(fS):+.1f} vs {mean(rS):+.1f} N')
        ld = [r['load'] for r in upA if r.get('load') is not None]
        if ld:
            print(f'    the load point REL to REL+0.5 (median over rides): cpZ - fMid {med(ld) * 100:+.1f} cm, front share {med([r["front"] for r in upA if r.get("front") is not None]):.3f} (n {len(ld)})')
        sat = [x for r in upA for x in r['aSat']]
        tw = [x for r in upA for x in r['twSat']]
        rsat = [x for r in R.values() if r['up'] for x in r['aSat']]
        rtw = [x for r in R.values() if r['up'] for x in r['twSat']]
        print(f'    REL to REL+0.5: ankle at its bound {sum(sat) / max(1, len(sat)):.2f} of {len(sat)} frames (ref {sum(rsat) / max(1, len(rsat)):.2f}); twist past its limit {sum(tw) / max(1, len(tw)):.2f} (ref {sum(rtw) / max(1, len(rtw)):.2f})')
    deepA = sum(r['balAfter'] for r in arm.values() if r['stance'] != 'none')
    deepR = sum(r['balAfter'] for r in ref.values() if r['stance'] != 'none')
    print(f'  deep balance falls after REL: {deepA} (ref {deepR}); tall {sum(r["balAfter"] for r in arm.values() if r["stance"] == "none")} (ref {sum(r["balAfter"] for r in ref.values() if r["stance"] == "none")})')


if __name__ == '__main__':
    ref_dir = sys.argv[1]
    ref = per_ride(ref_dir)
    for arg in sys.argv[2:]:
        run, _, label = arg.partition('=')
        table(ref, per_ride(run), label or os.path.basename(run), os.path.basename(ref_dir))
        print()
