"""3.9q phase 10 (b), amendment R.4: what gives out first when he cannot stand on a board across the face.

usage: python3 -I p10read.py <runs dir> [--remount]
       reads <runs>/sl/A0/big_s1-5 (phase 1's first up turns), <runs>/p8/A0/big_s1-8 (`hisway`, `hisway:place`),
       <runs>/p9/A0/big_s1-8 (`hisway:band`, `hisway:hold`) and, with --remount, <runs>/p10/A0/big_s1-8 (phase 10 (a)).

As registered in amendment R.4 (before it was computed):
- samples: phase 1's first up turns (A0, seeds 1-5, `hisway:sline` and `hisway:sline1`; a fall in the turn or within
  0.5 s of its end; the window from the turn's first step to its last standing step or its end); the placed rides
  (phase 8's `hisway:place`, phase 9's placed `hisway:band` and `hisway:hold`, phase 10's re-mounts; a fall by tS 2.0, a
  no-fall standing at tS 2.0; the window tS 0.25 s to the last standing frame, at most tS 2.0), split by the tilt at
  tS 0.25 (p9roll's); his way's 40 (phase 8's `hisway`), the same window;
- the sign, + toward the inside: up turns toward the turn (upturn.py's sg); every other ride toward the high side across
  the board, sign((-d) . left) at tS 0.25 (d the wave's travel, left = bu x bf); within 5 deg of the wave's travel the
  ride is two-sided (each channel tried both ways);
- every frame: the lean, rail, ask and reference (`o` bank, rail, ask, rBank) x the sign; the slip (upturn.py's, +
  sliding to the outside); G (upturn.py's, trailing 0.1 s, + toward the inside); the ankle at its bound (`aSat`);
- the channels, a criterion held on 6 consecutive frames, its time the first: C-grip (slip >= 4 deg); C-rail: R-low
  (rail <= -5 deg) or R-lag (lean - rail >= 12 deg); C-bal: B-ankle (aSat) or B-ref (|ref - atan G| >= 10 deg); C-body:
  L-past (lean - ask >= 8 deg) or L-off (ask - lean >= 8 deg);
- "first": the earliest channel per fall (ties together); the lead = the fall's time - that time;
- separating: fires on >= 0.5 of the falls and >= 2 x its share of the no-falls; named: the first overall, and the
  earliest separating channel by the p50 of its time on the falls where it fires;
- the steering split (the band's high-side falls against the hold's low-side falls, p9roll's side rule) and the tilt
  split.
"""
import json
import math
import os
import sys

root = sys.argv[1]
REMOUNT = '--remount' in sys.argv
G = 9.81
DEG = 180 / math.pi
RUN = 6
SUBS = ('grip', 'R-low', 'R-lag', 'B-ankle', 'B-ref', 'L-past', 'L-off')
CHAN = {'grip': 'C-grip', 'R-low': 'C-rail', 'R-lag': 'C-rail', 'B-ankle': 'C-bal', 'B-ref': 'C-bal', 'L-past': 'C-body', 'L-off': 'C-body'}
CHANS = ('C-grip', 'C-rail', 'C-bal', 'C-body')


def q(xs, p=0.5):
    xs = sorted(x for x in xs if x is not None)
    if not xs:
        return None
    k = (len(xs) - 1) * p
    lo, hi = int(math.floor(k)), int(math.ceil(k))
    return xs[lo] + (xs[hi] - xs[lo]) * (k - lo)


def fmt(x, n=2):
    return '-' if x is None else f'{x:.{n}f}'


def dot(a, b):
    return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]


def cross(a, b):
    return (a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0])


def load(path, scripts):
    rides = {}
    if not os.path.exists(path):
        return rides
    for line in open(path):
        if not line.startswith('{"kind":"'):
            continue
        kind = line[9:line.index('"', 9)]
        if kind not in ('o', 'b', 'f', 's', 'summary', 'pp'):
            continue
        r = json.loads(line)
        sc = r.get('script')
        if sc not in scripts:
            continue
        rd = rides.setdefault((sc, r['wave']), {})
        if kind == 'summary':
            rd['sum'] = r
        elif kind == 'pp':
            rd['pp'] = r
        elif 'tS' in r:
            if kind == 'f' and r.get('ph') != 'standing':
                continue
            rd.setdefault(kind, {})[round(r['tS'] * 60)] = r
    return rides


def frame_q(o, b, bprev, sg):
    """The registered quantities at one frame, signed + toward the inside by sg; None where a row is missing."""
    rel = [b['vb'][i] - b['w'][i] for i in range(3)]
    bf, bu = b['bf'], b['bu']
    bl = cross(bu, bf)
    v_al, v_left = dot(rel, bf), dot(rel, bl)
    slip = -sg * math.atan2(v_left, max(v_al, 1e-6)) * DEG
    gee = None
    vb = b['vb']
    n = math.hypot(vb[0], vb[2])
    if n > 1e-6 and bprev is not None:
        vh = (vb[0] / n, 0.0, vb[2] / n)
        left = cross((0, 1, 0), vh)
        c = (sg * left[0], 0.0, sg * left[2])
        dv = [(vb[i] - bprev['vb'][i]) / 0.1 for i in range(3)]
        gee = dot(dv, c) / G
    lean, rail, ask = sg * o['bank'], sg * o['rail'], sg * o['ask']
    ref = sg * o['rBank'] if o.get('rBank') is not None else None
    return {
        'grip': slip >= 4,
        'R-low': rail <= -5,
        'R-lag': lean - rail >= 12,
        'B-ankle': bool(o.get('aSat')),
        'B-ref': ref is not None and gee is not None and abs(ref - math.atan(gee) * DEG) >= 10,
        'L-past': lean - ask >= 8,
        'L-off': ask - lean >= 8,
    }


def firsts(O, B, ks, sg):
    """The first time (frame) each sub-channel holds on RUN consecutive frames, for one sign."""
    out = {s: None for s in SUBS}
    runs = {s: 0 for s in SUBS}
    prev = None
    for k in ks:
        if k not in O or k not in B:
            runs = {s: 0 for s in SUBS}
            prev = None
            continue
        if prev is not None and k != prev + 1:
            runs = {s: 0 for s in SUBS}
        prev = k
        fq = frame_q(O[k], B[k], B.get(k - 6), sg)
        for s in SUBS:
            if fq[s]:
                runs[s] += 1
                if runs[s] == RUN and out[s] is None:
                    out[s] = k - RUN + 1
            else:
                runs[s] = 0
    return out


def judge(O, B, ks, sg):
    """Per sub-channel, its first time (frame); a two-sided ride (sg 0) takes the earlier of the two signs."""
    if sg != 0:
        return firsts(O, B, ks, sg), sg
    a, b = firsts(O, B, ks, 1), firsts(O, B, ks, -1)
    return {s: min([x for x in (a[s], b[s]) if x is not None], default=None) for s in SUBS}, 0


def high_sign(b):
    """+1 or -1: the high side across the board on the board's left axis; 0 within 5 deg of the wave's travel."""
    bl = cross(b['bu'], b['bf'])
    h = math.hypot(bl[0], bl[2])
    if h < 1e-6:
        return 0
    x = (-b['dX'] * bl[0] - b['dZ'] * bl[2]) / h
    return 0 if abs(x) < math.sin(5 / DEG) else (1 if x > 0 else -1)


# ---------- sample 1: phase 1's first up turns ----------
TURNS = []
for seed in range(1, 6):
    rides = load(os.path.join(root, 'sl', 'A0', f'big_s{seed}.jsonl'), ('hisway:sline', 'hisway:sline1'))
    for (sc, wave), rd in sorted(rides.items()):
        S, O, F, B = rd.get('s', {}), rd.get('o', {}), rd.get('f', {}), rd.get('b', {})
        ks = sorted(S)
        k0 = next((k for k in ks if S[k]['ph'] == 1), None)
        if k0 is None:
            continue
        sg = 1 if S[k0]['st'] > 0 else -1
        k_end = next((k for k in ks if k > k0 and S[k]['ph'] != 1), None)
        standing = sorted(F)
        last = max(standing) if standing else k0
        stop = min(last, k_end - 1) if k_end is not None else last
        fell = rd.get('sum', {}).get('fellAfterStand')
        end_t = (k_end if k_end is not None else last) / 60
        falls = fell is not None and fell <= end_t + 0.5 + 1e-9
        f1, _ = judge(O, B, list(range(k0, stop + 1)), sg)
        TURNS.append({'key': (seed, sc, wave), 'fall': falls, 'fellAt': fell, 'k0': k0, 'first': f1, 'v0': F.get(k0, {}).get('vW')})

# ---------- samples 2 and 3: the placed rides, the re-mounts, his way ----------
SETS = [('p8', 'hisway'), ('p8', 'hisway:place'), ('p9', 'hisway:band'), ('p9', 'hisway:hold')]
if REMOUNT:
    SETS += [('p10', 'hisway:remount'), ('p10', 'hisway:remount:board'), ('p10', 'hisway:remount:rider')]
RIDES = []
for run in sorted(set(r for r, _ in SETS)):
    scripts = tuple(s for r, s in SETS if r == run)
    for seed in range(1, 9):
        rides = load(os.path.join(root, run, 'A0', f'big_s{seed}.jsonl'), scripts)
        for (sc, wave), rd in sorted(rides.items()):
            sm = rd.get('sum') or {}
            if sm.get('stand') is None:
                continue
            pp = rd.get('pp')
            if sc in ('hisway:place', 'hisway:band', 'hisway:hold') and not (pp and pp.get('placed')):
                continue
            O, B, F = rd.get('o', {}), rd.get('b', {}), rd.get('f', {})
            fell = sm.get('fellAfterStand')
            if fell is not None and fell <= 2.0:
                kind = 'fall'
            elif fell is None or fell > 2.0:
                kind = 'nofall'
            stop = min(120, max(F) if F else 0)
            if fell is not None:
                stop = min(stop, round(fell * 60))
            b15 = B.get(15) or B.get(16) or B.get(14)
            o15 = O.get(15) or O.get(16) or O.get(14)
            if b15 is None or o15 is None:
                continue
            sg = high_sign(b15)
            tilt = o15['roll'] - o15['rail']
            # p9roll's side rule at the fall: the bank's sign against the tilt's (the low side = the same sign).
            side = None
            ko = [k for k in sorted(O) if k <= stop]
            if kind == 'fall' and ko and abs(tilt) > 3 and abs(O[ko[-1]].get('bank') or 0) > 10:
                side = 'low' if (O[ko[-1]]['bank'] * tilt) > 0 else 'high'
            f1, _ = judge(O, B, list(range(15, stop + 1)), sg)
            # the tilt-based high side (-sign(tilt) on the rider's side axis = the board's left), for the check
            agree = None if sg == 0 or abs(tilt) < 3 else (sg == (-1 if tilt > 0 else 1))
            RIDES.append({'run': run, 'arm': sc, 'key': (seed, wave), 'kind': kind, 'fellAt': fell, 'first': f1, 'sg': sg, 'tilt': abs(tilt),
                          'side': side, 'agree': agree, 'cause': sm.get('cause')})


def chan_first(f):
    return {c: min([f[s] for s in SUBS if CHAN[s] == c and f[s] is not None], default=None) for c in CHANS}


def report(name, falls, nofalls, t0=lambda x: 0, fall_t=lambda x: x['fellAt']):
    """One sample's table: per sub-channel and channel, the share firing in the falls and the no-falls, the p50 time on
    the falls (s from the window's clock) and the p50 lead; the first channel per fall; the separating channels."""
    print(f'### {name}\n')
    print(f'Falls {len(falls)}, no-falls {len(nofalls)}.\n')
    if not falls:
        print('No falls.\n')
        return None
    print('| sub-channel | fires on the falls | on the no-falls | its time on the falls, p50 s | lead to the fall, p50 s | separates |')
    print('|---|---|---|---|---|---|')
    sep = {}
    rows = [(s, lambda x, s=s: x['first'][s]) for s in SUBS] + [(c, lambda x, c=c: chan_first(x['first'])[c]) for c in CHANS]
    for nm, get in rows:
        ff = [x for x in falls if get(x) is not None]
        nf = [x for x in nofalls if get(x) is not None]
        sf = len(ff) / len(falls)
        sn = len(nf) / len(nofalls) if nofalls else None
        ts = [(get(x) - t0(x)) / 60 for x in ff]
        leads = [fall_t(x) - get(x) / 60 for x in ff if fall_t(x) is not None]
        separates = sf >= 0.5 and (sn is None or sf >= 2 * sn)
        sep[nm] = (separates, q(ts))
        print(f"| {'**' + nm + '**' if nm in CHANS else nm} | {len(ff)} ({fmt(sf)}) | {len(nf) if nofalls else '-'} ({fmt(sn)}) | {fmt(q(ts))} | {fmt(q(leads))} | {'yes' if separates else 'no'} |")
    print()
    # the first per fall
    cnt_c, cnt_s, none = {}, {}, 0
    for x in falls:
        f = x['first']
        ts = [f[s] for s in SUBS if f[s] is not None]
        if not ts:
            none += 1
            continue
        m = min(ts)
        subs = [s for s in SUBS if f[s] == m]
        for s in subs:
            cnt_s[s] = cnt_s.get(s, 0) + 1
        for c in sorted(set(CHAN[s] for s in subs)):
            cnt_c[c] = cnt_c.get(c, 0) + 1
    print(f"- **First, per fall** (ties counted for each): channels {dict(sorted(cnt_c.items(), key=lambda a: -a[1]))}; sub-channels {dict(sorted(cnt_s.items(), key=lambda a: -a[1]))}; nothing fires on {none}.")
    seps = [(nm, t) for nm, (ok, t) in sep.items() if ok and nm in SUBS and t is not None]
    seps.sort(key=lambda a: a[1])
    first_overall = max(cnt_s.items(), key=lambda a: a[1])[0] if cnt_s else None
    print(f"- **The first overall** (the sub-channel first on the most falls): {first_overall}.")
    print(f"- **The earliest separating sub-channel** (by its p50 time on the falls): {seps[0][0] + ' at ' + fmt(seps[0][1]) + ' s' if seps else 'none separates'}"
          + (f"; the others separating, in order: {', '.join(n + ' ' + fmt(t) for n, t in seps[1:])}" if len(seps) > 1 else '') + '.\n')
    return first_overall, (seps[0][0] if seps else None)


print('# 3.9q phase 10 (b): what gives out first (amendment R.4; `tools/p10read.py`)\n')
print('Every quantity + toward the inside (the turn, or the high side across the board). A criterion counts from 6 consecutive '
      'frames (0.1 s). Times: up turns from the turn\'s first step; every other ride tS (from the stand). The start of the placed '
      'and re-mounted rides is not natural (R.5).\n')

print('## 1. Phase 1\'s natural first up turns (A0, seeds 1-5)\n')
tf = [x for x in TURNS if x['fall']]
th = [x for x in TURNS if not x['fall']]
print(f'Turns {len(TURNS)}: falls {len(tf)}, holds {len(th)}.\n')
res_turn = report('All first up turns: falls against holds', tf, th, t0=lambda x: x['k0'], fall_t=lambda x: x['fellAt'])
fast = [x for x in TURNS if x['v0'] is not None and x['v0'] >= 10.72]
report('Pressed at 10.72 m/s or more through the water (phase 1\'s line)', [x for x in fast if x['fall']], [x for x in fast if not x['fall']],
       t0=lambda x: x['k0'], fall_t=lambda x: x['fellAt'])

print('## 2. The placed rides (by tS 2.0)\n')
ag = [x['agree'] for x in RIDES if x['agree'] is not None]
print(f"- The high side from the wave's travel agrees with the high side from the tilt on {sum(ag)} of {len(ag)} rides with a tilt over 3 deg.")
print(f"- Two-sided rides (within 5 deg of the wave's travel): " + ', '.join(f"{a} {sum(1 for x in RIDES if x['arm'] == a and x['sg'] == 0)} of {sum(1 for x in RIDES if x['arm'] == a)}" for _, a in SETS) + '.\n')
placed_arms = ('hisway:place', 'hisway:band', 'hisway:hold')
PL = [x for x in RIDES if x['arm'] in placed_arms]
res = {}
res['placed'] = report('All placed rides (phases 8 and 9)', [x for x in PL if x['kind'] == 'fall'], [x for x in PL if x['kind'] == 'nofall'])
for lo, hi, nm in ((0, 5, 'a tilt under 5 deg'), (5, 10, 'a tilt of 5-10 deg'), (10, 90, 'a tilt of 10 deg or more')):
    xs = [x for x in PL if lo <= x['tilt'] < hi]
    res[nm] = report(f'Placed, {nm} at tS 0.25', [x for x in xs if x['kind'] == 'fall'], [x for x in xs if x['kind'] == 'nofall'])
for a in placed_arms:
    xs = [x for x in PL if x['arm'] == a and x['tilt'] >= 10]
    report(f'`{a}`, a tilt of 10 deg or more', [x for x in xs if x['kind'] == 'fall'], [x for x in xs if x['kind'] == 'nofall'])

print('## 3. The steering split (p9roll\'s side rule)\n')
band_hi = [x for x in RIDES if x['arm'] == 'hisway:band' and x['kind'] == 'fall' and x['side'] == 'high']
hold_lo = [x for x in RIDES if x['arm'] == 'hisway:hold' and x['kind'] == 'fall' and x['side'] == 'low']
band_nf = [x for x in RIDES if x['arm'] == 'hisway:band' and x['kind'] == 'nofall']
hold_nf = [x for x in RIDES if x['arm'] == 'hisway:hold' and x['kind'] == 'nofall']
res['band high'] = report('`hisway:band`, its high-side falls (against its rides standing at 2 s)', band_hi, band_nf)
res['hold low'] = report('`hisway:hold`, its low-side falls (against its rides standing at 2 s)', hold_lo, hold_nf)

print('## 4. His way (phase 8\'s `hisway`), the control\n')
HW = [x for x in RIDES if x['arm'] == 'hisway']
report('`hisway`: its falls by tS 2 against its rides standing at 2 s', [x for x in HW if x['kind'] == 'fall'], [x for x in HW if x['kind'] == 'nofall'])

if REMOUNT:
    print('## 5. Phase 10 (a)\'s re-mounts (by tS 2.0)\n')
    for a in ('hisway:remount', 'hisway:remount:board', 'hisway:remount:rider'):
        xs = [x for x in RIDES if x['arm'] == a]
        res[a] = report(f'`{a}`', [x for x in xs if x['kind'] == 'fall'], [x for x in xs if x['kind'] == 'nofall'])

print('## Summary: the first overall and the earliest separating sub-channel\n')
print(f"- Up turns: {res_turn}")
for k, v in res.items():
    print(f"- {k}: {v}")
