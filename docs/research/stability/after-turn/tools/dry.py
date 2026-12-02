"""3.8h D-dry (addendum 1): the standing body dry (KNOBS=bodyWater=0) against `bl`, ride for ride.

usage: python3 -I dry.py <dry run dir> <bl run dir>

1. The knob's control: per ride, the f, o and w rows equal `bl`'s, frame for frame, up to the first standing frame on which
   `bl`'s body took water (|Frw| > 0); rides on which `bl`'s body never took water equal throughout.
2. The registered lines (REGISTRATION.md §5): on `bl`'s slow-end balance falls (S, split.py), vS at REL + 0.5 (paired, up in
   both); the turns that go below 4 m/s before a fall; the deep and tall balance falls after the release (the report's
   cause); H by REL (deep, paired); the slow-end falls among the same rides.
3. Beside them: the groups of split.py on the dry run, the first half second's budget, the falls by stance and their times.
"""
import math
import os
import statistics as st
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import budget  # noqa: E402
import split  # noqa: E402
from rows import load_run, side_of, stance_of, standing  # noqa: E402

REL = 3.0
FOW = None


def med(xs):
    xs = [x for x in xs if x is not None]
    return st.median(xs) if xs else float('nan')


def fow_fields(fr):
    """The f, o and w fields of a merged frame (the b row's are left out: they carry the knob's own effect)."""
    return {k: v for k, v in fr.items() if k not in B_KEYS and not k.startswith('b.')}


B_KEYS = {'fv', 'aoc', 'cs', 'fh', 'ff', 'cb', 'cd', 'vSh', 'vAl', 'dX', 'dZ', 'vb', 'vr', 'w', 'sl', 'sy', 'brk', 'vfr', 'bf', 'bu', 'wet', 'mb', 'mr',
          'Fb', 'Fp', 'Fam', 'Frad', 'Ffr', 'Fbed', 'Ffin', 'Frl', 'Ffro', 'Fsuc', 'Frw', 'kSp', 'kDep', 'kLean', 'kTw', 'kLimA', 'kLimT', 'kRail', 'kRaw',
          'kSent', 'kP', 'kAt', 'kR', 'kB', 'kY'}


def main(dry_dir, bl_dir):
    dr, dl, _ = load_run(dry_dir)
    br, bl_lab, _ = load_run(bl_dir)
    # 1. The control.
    same_rides = dry_rides = never = never_same = frames_same = frames_cmp = 0
    for key, bf in br.items():
        df = dr.get(key)
        if df is None:
            continue
        wet_at = next((fr['tS'] for fr in bf if fr.get('at') == 1 and fr.get('ph') == 'standing' and 'Frw' in fr and any(abs(x) > 0 for x in fr['Frw'])), None)
        n = min(len(bf), len(df))
        upto = [i for i in range(n) if wet_at is None or bf[i]['tS'] < wet_at - 1e-9]
        eq = all(fow_fields(bf[i]) == fow_fields(df[i]) for i in upto)
        frames_cmp += len(upto)
        frames_same += sum(1 for i in upto if fow_fields(bf[i]) == fow_fields(df[i]))
        dry_rides += 1
        same_rides += eq
        if wet_at is None:
            never += 1
            never_same += (len(bf) == len(df) and all(fow_fields(bf[i]) == fow_fields(df[i]) for i in range(n)))
    print(f'1. the control: {dry_rides} rides; equal up to the first frame with water on bl\'s body on {same_rides} '
          f'({frames_same} of {frames_cmp} frames); rides whose body never took water on bl: {never}, equal throughout on {never_same}')
    # 2. The registered lines.
    bl_rows = {r['key']: r for r in budget.per_ride(bl_dir, REL) if r['side'] != 0 and r['stance'] in ('none', 'compress', 'crouch')}
    dry_rows = {r['key']: r for r in budget.per_ride(dry_dir, REL) if r['side'] != 0 and r['stance'] in ('none', 'compress', 'crouch')}
    S = [k for k, r in bl_rows.items() if split.group(r) == 'S']

    def v_at(rides, key, t):
        fr = [x for x in standing(rides[key]) if abs(x['tS'] - t) < 0.009]
        return fr[0]['vS'] if fr else None
    pairs = [(v_at(br, k, REL + 0.5), v_at(dr, k, REL + 0.5)) for k in S if k in dr]
    pairs = [(a, b) for a, b in pairs if a is not None and b is not None]
    print(f'2a. bl\'s {len(S)} slow-end falls: vS at REL + 0.5, paired on the {len(pairs)} up then in both: bl {med([a for a, b in pairs]):.2f}, '
          f'dry {med([b for a, b in pairs]):.2f}, the paired difference {med([b - a for a, b in pairs]):+.2f} m/s (higher on {sum(1 for a, b in pairs if b > a)})')
    print(f'    the same rides on dry: ' + ', '.join(f'{k.replace("big:", "")} {split.group(dry_rows[k]) if k in dry_rows else "-"} '
                                               f'{dl[k]["cause"] if dl.get(k, {}).get("fell") else "lasts"} {dl[k]["fellAt"] if dl.get(k, {}).get("fell") else ""}' for k in sorted(S)))
    s_dry = sum(1 for k in S if k in dry_rows and split.group(dry_rows[k]) == 'S')
    print(f'    slow-end falls among the same rides: bl {len(S)}, dry {s_dry}')
    slow_bl = sum(1 for r in bl_rows.values() if r['slowing'])
    slow_dry = sum(1 for r in dry_rows.values() if r['slowing'])
    print(f'2b. turns that go below 4 m/s after the release before a fall: bl {slow_bl}, dry {slow_dry}')

    def falls(lab, stc):
        out = []
        for k, r in lab.items():
            if not r['stood'] or r['script'].split(':')[0] not in stc or r['script'].split(':')[1] not in ('left', 'right'):
                continue
            if r['fell'] and r['fellAt'] > REL and r['cause'] == 'balance':
                out.append(k)
        return out
    for stc, name in ((('compress', 'crouch'), 'deep'), (('none',), 'tall'), (('compress',), 'Compress'), (('crouch',), 'Crouch')):
        fb, fd = falls(bl_lab, stc), falls(dl, stc)
        inside_b = sum(1 for k, r in bl_lab.items() if r['stood'] and r['script'].split(':')[0] in stc and r['script'].split(':')[1] in ('left', 'right') and r['fell'] and r['fellAt'] <= REL and r['cause'] == 'balance')
        inside_d = sum(1 for k, r in dl.items() if r['stood'] and r['script'].split(':')[0] in stc and r['script'].split(':')[1] in ('left', 'right') and r['fell'] and r['fellAt'] <= REL and r['cause'] == 'balance')
        lasts_b = sum(1 for k, r in bl_lab.items() if r['stood'] and r['script'].split(':')[0] in stc and r['script'].split(':')[1] in ('left', 'right') and not r['fell'])
        lasts_d = sum(1 for k, r in dl.items() if r['stood'] and r['script'].split(':')[0] in stc and r['script'].split(':')[1] in ('left', 'right') and not r['fell'])
        moved = sorted(set(fb) ^ set(fd))
        print(f'2c. {name}: balance falls after the release bl {len(fb)}, dry {len(fd)} (inside the steer bl {inside_b}, dry {inside_d}; lasting bl {lasts_b}, dry {lasts_d});'
              f' changed: ' + ', '.join(f'{k.replace("big:", "")} {"bl" if k in fb else "dry"} only' for k in moved))
    # H by REL, deep, paired.
    hs = [(bl_rows[k]['H0'], dry_rows[k]['H0']) for k in bl_rows if k in dry_rows and bl_rows[k]['stance'] != 'none' and bl_rows[k]['H0'] is not None and dry_rows[k]['H0'] is not None]
    print(f'2d. H by REL (since tS 1.0), deep, paired on {len(hs)} up at REL in both: bl {med([a for a, b in hs]):.1f}, dry {med([b for a, b in hs]):.1f}, '
          f'difference {med([b - a for a, b in hs]):+.2f} deg (up {sum(1 for a, b in hs if b > a)}, down {sum(1 for a, b in hs if b < a)})')
    # H by tS 2.5 (the bench's turn measure), deep, paired on rides up at 2.5 in both.
    def H_at(rides, key, t):
        s = standing(rides[key])
        a = [x for x in s if abs(x['tS'] - 1.0) < 0.009]
        b = [x for x in s if abs(x['tS'] - t) < 0.009]
        if not a or not b:
            return None
        return side_of(key) * ((((b[0]['hdg'] - a[0]['hdg']) + 180) % 360) - 180)
    keys = [k for k in br if k in dr and stance_of(k) in ('compress', 'crouch') and side_of(k) != 0]
    h25 = [(H_at(br, k, 2.5), H_at(dr, k, 2.5)) for k in keys]
    h25 = [(a, b) for a, b in h25 if a is not None and b is not None]
    print(f'2e. H by tS 2.5, deep, paired on {len(h25)}: bl {med([a for a, b in h25]):.1f}, dry {med([b for a, b in h25]):.1f}, difference {med([b - a for a, b in h25]):+.2f} deg')
    # 3. The groups on dry and the first half second's budget.
    for g in 'SKWN':
        sel = [r for r in dry_rows.values() if split.group(r) == g]
        ts = [split.terms(r, 'w05') for r in sel]
        ts = [t for t in ts if t]
        line = f'3. dry {g}: {len(sel)} (deep {sum(r["stance"] != "none" for r in sel)})'
        if ts:
            m = {k: st.mean(t[k] for t in ts) for k in ['du'] + split.SHOW + ['rest']}
            line += f' | REL -> +0.5 s mean: du {m["du"]:+5.2f} = ' + ' '.join(f'{k} {m[k]:+5.2f}' for k in split.SHOW + ['rest'])
        print(line)


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
