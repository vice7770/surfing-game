#!/usr/bin/env python3
"""3.6z Part A2: the bar with every test, on Canyon Big with ?flows=three, against 3.6j's off rows.

Usage: python3 -I a2.py <scratch>            (the Canyon Big rides, below)
       python3 -I a2.py --quick <off dir> <on dir>   (the quick report's test-wave rides, switch off and on)
Reads <scratch>/36z/big-three/big_s{1,2,3}.jsonl (flow-probe.mjs, his address + &cueLater=on&plantFloor=6&flows=three,
Canyon Big Hs 2.4 m Tp 14 s, organic seeds 1-3, 15 scripts, PERIODS 12) and <scratch>/36j/scr/off/big_s{1,2,3}.jsonl
(3.6j's off rows, the same probe without the switch), with the labels <scratch>/review36j/m/off/big/rides.jsonl.

1. The physics: every f, o and w row equal to 3.6j's, field for field, but for the bar's own fields
   (res, lim; and the switch's ps, fl, ft).
2. The bar at the last attached frame of every balance and 'lost board' separation, with the test that fired (ft),
   and the bar carried one more frame at its last frame-to-frame rate.
3. The lowest bar per ride, today and with the switch (the report's 'lowest' moves by design).
"""
import json
import sys
from collections import Counter, defaultdict

BAR = {'res', 'lim', 'ps', 'fl', 'ft'}


def rows(path):
    out = defaultdict(list)
    for line in open(path):
        d = json.loads(line)
        k = d.get('kind')
        if k in ('f', 'o', 'w') and 'script' in d:
            out[(d['script'], d.get('wave'))].append(d)
    return out


def main():
    s = sys.argv[1]
    lab = {}
    for line in open(f'{s}/review36j/m/off/big/rides.jsonl'):
        d = json.loads(line)
        lab[(d['seed'], d['wave'], d['script'])] = d
    same = diff = 0
    firstdiff = []
    falls = []
    lows = []
    for seed in (1, 2, 3):
        a = rows(f'{s}/36j/scr/off/big_s{seed}.jsonl')
        b = rows(f'{s}/36z/big-three/big_s{seed}.jsonl')
        for key in sorted(set(a) | set(b), key=str):
            ra, rb = a.get(key, []), b.get(key, [])
            ok = len(ra) == len(rb)
            for x, y in zip(ra, rb):
                if {k: v for k, v in x.items() if k not in BAR} != {k: v for k, v in y.items() if k not in BAR}:
                    ok = False
                    break
            if ok:
                same += 1
            else:
                diff += 1
                if len(firstdiff) < 5:
                    firstdiff.append((seed, key, len(ra), len(rb)))
            fa = [r for r in ra if r['kind'] == 'f']
            fb = [r for r in rb if r['kind'] == 'f']
            stood_b = [r for r in fb if r.get('at') == 1 and r.get('ph') == 'standing']
            stood_a = [r for r in fa if r.get('at') == 1 and r.get('ph') == 'standing']
            if not stood_b:
                continue
            l = lab.get((seed, key[1], key[0]))
            lows.append((seed, key, min(r['res'] for r in stood_a) if stood_a else None, min(r['res'] for r in stood_b)))
            off = [r for r in fb if r.get('at') == 0]
            if not off:
                continue
            last, prev = stood_b[-1], (stood_b[-2] if len(stood_b) > 1 else stood_b[-1])
            lasta = stood_a[-1] if stood_a else {}
            falls.append(dict(seed=seed, script=key[0], wave=key[1], sep=l.get('separation') if l else None, cause=l.get('cause') if l else None,
                              tS=last['tS'], bar=last['res'], ahead=last['res'] + (last['res'] - prev['res']), today=lasta.get('res'),
                              lim=last.get('lim'), ps=last.get('ps'), fl=last.get('fl'), mg=last.get('mg'), ft=off[0].get('ft')))
    print('# 3.6z Part A2 (a2.py)\n')
    print(f'## The physics: rides whose f, o and w rows equal 3.6j off (the bar fields aside): {same} of {same + diff}')
    for d in firstdiff:
        print('  differs:', d)
    for group, keep in (('balance', lambda f: f['sep'] == 'balance' and f['cause'] == 'balance'),
                        ("'lost board'", lambda f: f['sep'] == 'lost board'),
                        ('every separation', lambda f: True)):
        fs = [f for f in falls if keep(f)]
        zero = sum(1 for f in fs if f['bar'] <= 1e-9)
        near = sum(1 for f in fs if f['bar'] > 1e-9 and f['ahead'] <= 1e-9)
        rest = [f for f in fs if f['bar'] > 1e-9 and f['ahead'] > 1e-9]
        print(f'\n## {group}: {len(fs)}; the bar at the last attached frame 0 on {zero}, reaching 0 within one frame at its rate on {near}, neither on {len(rest)}')
        print('  test that fired:', dict(Counter(f['ft'] for f in fs)), '; the bar\'s limit named then:', dict(Counter(f['lim'] for f in fs)))
        today_room = sum(1 for f in fs if (f['today'] or 0) > 1e-9)
        print(f'  today\'s bar on that frame > 0 on {today_room}')
        for f in rest:
            print(f"  neither: s{f['seed']} {f['script']} w{f['wave']} tS {f['tS']}: bar {f['bar']} (one frame on {round(f['ahead'], 4)}), today {f['today']}, "
                  f"lim {f['lim']} mg {f['mg']} ps {f['ps']} fl {f['fl']} ft {f['ft']} cause {f['cause']}")
    drops = [(lo_a - lo_b) for _, _, lo_a, lo_b in lows if lo_a is not None]
    moved = sum(1 for d in drops if d > 1e-9)
    print(f'\n## The lowest bar per ride (what the report calls lowest): {len(drops)} rides; lower with the switch on {moved}; '
          f'by more than 0.10 on {sum(1 for d in drops if d > 0.10)}; the largest drop {max(drops):.3f}' if drops else '')


def quick(off_dir, on_dir):
    """The quick report's rides (one per file): the bar at the last attached frame of every fall, switch on, and today's."""
    import glob, os
    print('# 3.6z Part A2 on the quick report (a2.py --quick)\n')
    rows_out = []
    for p in sorted(glob.glob(os.path.join(on_dir, 'tw-*.jsonl'))):
        q = os.path.join(off_dir, os.path.basename(p))
        fb = [json.loads(l) for l in open(p) if '"kind":"f"' in l]
        fa = [json.loads(l) for l in open(q) if '"kind":"f"' in l]
        sb = [r for r in fb if r.get('at') == 1 and r.get('ph') == 'standing']
        sa = [r for r in fa if r.get('at') == 1 and r.get('ph') == 'standing']
        off = [r for r in fb if r.get('at') == 0]
        if not sb or not off:
            continue
        last, prev = sb[-1], (sb[-2] if len(sb) > 1 else sb[-1])
        rows_out.append((os.path.basename(p)[:-6], last['tS'], last['res'], last['res'] + (last['res'] - prev['res']), sa[-1]['res'] if sa else None,
                         last.get('lim'), last.get('ps'), last.get('fl'), off[0].get('ft'), min(r['res'] for r in sa) if sa else None, min(r['res'] for r in sb)))
    zero = sum(1 for r in rows_out if r[2] <= 1e-9)
    near = sum(1 for r in rows_out if r[2] > 1e-9 and r[3] <= 1e-9)
    print(f'falls: {len(rows_out)}; the bar at the last attached frame 0 on {zero}, reaching 0 within one frame at its rate on {near}, neither on {len(rows_out) - zero - near}')
    print('test that fired:', dict(Counter(r[8] for r in rows_out)), '; today\'s bar on that frame > 0 on', sum(1 for r in rows_out if (r[4] or 0) > 1e-9))
    print('| ride | off at tS | bar (switch on) | one frame on | today\'s bar | limit | posture | flight | test | lowest today / on |')
    print('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |')
    for r in rows_out:
        print(f'| {r[0]} | {r[1]} | {r[2]} | {round(r[3], 4)} | {r[4]} | {r[5]} | {r[6]} | {r[7]} | {r[8]} | {r[9]} / {r[10]} |')


if __name__ == '__main__':
    if sys.argv[1] == '--quick':
        quick(sys.argv[2], sys.argv[3])
    else:
        main()
