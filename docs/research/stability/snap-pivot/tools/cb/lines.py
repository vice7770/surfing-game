"""3.9h (REGISTRATION.md §7): the lines S1, S2, G1, G2 (at the climb drives' turn down), C1 and V1 from his catch, an
arm against a base on the same seeds, waves and scripts; and the climb drive against the S-line inside one arm
(predictions 12 and 13). Read only.

usage: python3 -I lines.py <runs dir> arms <base> <arm> [SEEDS=1,2,3,4,5]     P2 against A0, bench by bench
       python3 -I lines.py <runs dir> drive <arm> [SEEDS]                     the climb drive against the S-line, paired
       python3 -I lines.py <runs dir> start <arm> <base script> <new script> [SEEDS]   amendment D: one drive against another
  files <runs dir>/<arm>/big_s<seed>.jsonl (climb-probe.ts).

A ride is (seed, wave, script). The benches: 1a = `hisway`, `hisway:sline`, `hisway:sline1`; the climb drives =
`hisway:climb`, `hisway:climb1`.
- S1: balance falls by tS 8 (the summary's cause `balance`), every ride that stood in either arm; all causes beside.
- S2: 3.9q's L1 count: on the rides either arm takes to a first up turn, a fall in it or within 0.5 s of its end (the
  first `s` row after the label whose phase is not 1), or, with no first up turn, a fall in the drive before it. On the
  climb drives also the falls before the band (`climbread.py`'s ends `fell before tk` and `fell between tk and the band`).
- G1: 3.9q's L6: the first up turn's heading change by 1.2 s (the last standing frame if sooner), the median of the
  paired differences (arm - base) over every pair with a first up turn in both.
- G2 here: at the climb drives' turn down, the time until the yaw rate turns the new way for 0.1 s, the paired median
  difference over the pairs that reach it standing in both and turn back in both.
- C1: over tS 2-8, the seconds standing at or above 0.3 of the face (the S-line's share, `s.sh`), paired median
  difference (a ride that falls counts the time it stood); the same with the band as the ruler (2-6 m ahead of the
  crest with a valid wave frame, `b.aoc`); and the first climbs reached.
- V1: vW and vG at tS 5 and at tS 8 (the last standing frame at or before 8 s; a fallen ride counts 0), paired median
  differences; the stalls (balance falls with the last standing vW under 6 m/s).
A median difference of exactly 0.00 does not count as higher.
"""
import os
import statistics as stt
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import climbread as CR  # noqa: E402

BENCH = {'1a': ('hisway', 'hisway:sline', 'hisway:sline1'), 'the climb drives': ('hisway:climb', 'hisway:climb1')}


def med(xs):
    xs = [x for x in xs if x is not None]
    return stt.median(xs) if xs else None


def f(x, n=2):
    return '—' if x is None else f'{x:+.{n}f}'


def ride_read(rd, script):
    sm = rd.get('summary', {})
    if sm.get('stand') is None:
        return None
    F, S, B = rd.get('f', {}), rd.get('s', {}), rd.get('b', {})
    tf = sm.get('fellAfterStand')
    kf = round(tf * 60) if tf is not None else None
    last = max(F) if F else 0
    if kf is not None:
        last = min(last, kf)
    out = {'fell': tf, 'cause': sm.get('cause'), 'balance': tf is not None and sm.get('cause') == 'balance', 'v_last': F[last]['vW'] if last in F else None}
    out['stall'] = out['balance'] and out['v_last'] is not None and out['v_last'] < 6
    for t in (5, 8):
        k = t * 60
        if t == 8:
            k = max((j for j in F if j <= 480), default=None) if tf is None else None
        ok = k is not None and k in F and (kf is None or k <= kf)
        out[f'vW{t}'] = F[k]['vW'] if ok else 0.0
        out[f'vG{t}'] = F[k]['vG'] if ok else 0.0
    out['above'] = sum(1 for k in range(120, min(last, 480) + 1) if k in F and k in S and S[k].get('sh') is not None and S[k]['sh'] >= 0.3) / 60
    out['band'] = sum(1 for k in range(120, min(last, 480) + 1) if k in F and k in B and B[k].get('fv') and 2 <= B[k]['aoc'] <= 6) / 60
    out['turn'] = None
    if script != 'hisway' and S:
        ups = CR.up_turns(rd, 'climb' in script)
        if ups:
            k0, k_end, n = ups[0]
            rec = CR.read_turn(rd, script, k0, k_end, n)
            ks = sorted(S)
            ke = next((k for k in ks if k > k0 and S[k]['ph'] != 1), None)
            end_t = (ke if ke is not None else last) / 60
            rec['l1'] = tf is not None and tf <= end_t + 0.5 + 1e-9
            out['turn'] = rec
    return out


def read_arm(root, arm, seeds):
    out = {}
    for seed in seeds:
        path = f'{root}/{arm}/big_s{seed}.jsonl'
        if not os.path.exists(path):
            continue
        for (script, wave), rd in CR.load(path).items():
            r = ride_read(rd, script)
            if r is not None:
                out[(seed, wave, script)] = r
    return out


def compare(base, arm, pairs, base_name, arm_name, title, climb):
    """pairs: [(base key, arm key)]. Prints one bench's lines."""
    both = [(a, b) for a, b in pairs if a in base and b in arm]
    either = [(a, b) for a, b in pairs if a in base or b in arm]
    print(f'### {title}: {arm_name} against {base_name}\n')
    print(f'Rides that stood: {base_name} {sum(1 for a, _ in pairs if a in base)}, {arm_name} {sum(1 for _, b in pairs if b in arm)}, both {len(both)}.\n')
    rows = []
    s1b, s1a = sum(base[a]['balance'] for a, _ in either if a in base), sum(arm[b]['balance'] for _, b in either if b in arm)
    allb, alla = sum(base[a]['fell'] is not None for a, _ in either if a in base), sum(arm[b]['fell'] is not None for _, b in either if b in arm)
    rows.append(['S1 balance falls by tS 8', f'{s1b} → {s1a} (all causes {allb} → {alla})', 'yes' if s1a <= s1b else '**no**'])
    turn_pairs = [(a, b) for a, b in either if (a in base and base[a]['turn']) or (b in arm and arm[b]['turn'])]
    if turn_pairs:
        def fall1(R, k):
            x = R.get(k)
            if x is None:
                return False
            return x['turn']['l1'] if x['turn'] else x['fell'] is not None
        l1b, l1a = sum(fall1(base, a) for a, _ in turn_pairs), sum(fall1(arm, b) for _, b in turn_pairs)
        rows.append(['S2 falls in the first up turn or the drive before it (L1\'s count)', f'{l1b} → {l1a} of {len(turn_pairs)}', 'yes' if l1a <= l1b else '**no**'])
        if climb:
            pre = ('fell before tk', 'fell between tk and the band')
            pb = sum(1 for a, _ in turn_pairs if a in base and base[a]['turn'] and base[a]['turn']['end'] in pre)
            pa = sum(1 for _, b in turn_pairs if b in arm and arm[b]['turn'] and arm[b]['turn']['end'] in pre)
            rows.append(['S2 beside: falls before the band', f'{pb} → {pa}', ''])
        both_turn = [(a, b) for a, b in both if base[a]['turn'] and arm[b]['turn'] and base[a]['turn'].get('dh_last12') is not None and arm[b]['turn'].get('dh_last12') is not None]
        l6 = med([arm[b]['turn']['dh_last12'] - base[a]['turn']['dh_last12'] for a, b in both_turn])
        rows.append(['G1 the first up turn\'s heading by 1.2 s, paired median (L6)', f'{f(l6)}° (n {len(both_turn)}; {base_name} p50 {f(med([base[a]["turn"]["dh_last12"] for a, _ in both_turn]), 1)}°, {arm_name} p50 {f(med([arm[b]["turn"]["dh_last12"] for _, b in both_turn]), 1)}°)',
                     'yes' if l6 is not None and l6 >= -2 - 1e-9 else '**no**'])
        if climb:
            def back(R, k):
                t = R[k]['turn']
                return t['down']['back'] if t and t.get('down') else None
            got = [(a, b) for a, b in both if back(base, a) is not None and back(arm, b) is not None]
            reach_b = sum(1 for a, _ in turn_pairs if a in base and base[a]['turn'] and base[a]['turn'].get('down'))
            reach_a = sum(1 for _, b in turn_pairs if b in arm and arm[b]['turn'] and arm[b]['turn'].get('down'))
            g2 = med([back(arm, b) - back(base, a) for a, b in got])
            rows.append(['G2 at the turn down: the time until the board turns the new way, paired median', f'{f(g2)} s (n {len(got)}; reach the turn down standing {reach_b} → {reach_a})',
                         'yes' if g2 is None or g2 <= 1 / 60 + 1e-9 else '**no**'])
            rb = sum(1 for a, _ in turn_pairs if a in base and base[a]['turn'] and base[a]['turn'].get('reached') is not None)
            ra = sum(1 for _, b in turn_pairs if b in arm and arm[b]['turn'] and arm[b]['turn'].get('reached') is not None)
            rows.append(['C1 first climbs reached (0.3 of the face at 6 m/s or more within 4 s)', f'{rb} → {ra}', 'yes' if ra > rb else '**no**'])
    for key, name in (('above', 'C1 seconds at or above 0.3 of the face over tS 2–8, paired median'), ('band', 'C1 by the band: seconds 2–6 m ahead of the crest over tS 2–8, paired median')):
        d = med([arm[b][key] - base[a][key] for a, b in both])
        rows.append([name, f'{f(d)} s (n {len(both)}; means {sum(base[a][key] for a, _ in both) / max(1, len(both)):.2f} → {sum(arm[b][key] for _, b in both) / max(1, len(both)):.2f})', 'yes' if d is not None and d > 0.005 else '**no**'])
    for key in ('vW5', 'vG5', 'vW8', 'vG8'):
        d = med([arm[b][key] - base[a][key] for a, b in both])
        nz = sum(1 for a, b in both if base[a][key] > 0), sum(1 for a, b in both if arm[b][key] > 0)
        rows.append([f'V1 {key[:2]} at tS {key[2]}, paired median (a fallen ride counts 0)', f'{f(d)} m/s (n {len(both)}; standing then {nz[0]} → {nz[1]}; means {sum(base[a][key] for a, _ in both) / max(1, len(both)):.2f} → {sum(arm[b][key] for _, b in both) / max(1, len(both)):.2f})',
                     'yes' if d is not None and d > 0.005 else '**no**'])
    stb, sta = sum(base[a]['stall'] for a, _ in either if a in base), sum(arm[b]['stall'] for _, b in either if b in arm)
    rows.append(['V1 stalls (balance falls under 6 m/s)', f'{stb} → {sta}', 'yes' if sta < stb else '**no**'])
    print(CR.table(['line', f'{base_name} → {arm_name}', 'met'], rows))
    print()


def main():
    root, what = sys.argv[1], sys.argv[2]
    if what == 'arms':
        base_name, arm_name = sys.argv[3], sys.argv[4]
        seeds = [int(x) for x in (sys.argv[5] if len(sys.argv) > 5 else '1,2,3,4,5').split(',')]
        base, arm = read_arm(root, base_name, seeds), read_arm(root, arm_name, seeds)
        print(f'## The lines from his catch: {arm_name} against {base_name} (seeds {seeds})\n')
        for bench, scripts in BENCH.items():
            keys = sorted(k for k in set(base) | set(arm) if k[2] in scripts)
            compare(base, arm, [(k, k) for k in keys], base_name, arm_name, bench, 'climb' in bench)
    elif what == 'drive':
        arm_name = sys.argv[3]
        seeds = [int(x) for x in (sys.argv[4] if len(sys.argv) > 4 else '1,2,3,4,5').split(',')]
        R = read_arm(root, arm_name, seeds)
        print(f'## The climb drive against the S-line, the same arm ({arm_name}), seed and wave (seeds {seeds})\n')
        pairs = []
        for (seed, wave, script) in sorted(R):
            if 'sline' in script:
                pairs.append(((seed, wave, script), (seed, wave, script.replace('sline', 'climb'))))
        compare(R, R, pairs, 'the S-line', 'the climb drive', f'{arm_name}', True)
    elif what == 'start':
        # amendment D: one drive against another inside an arm, the same seed and wave (e.g. hisway:climb0 against hisway:climb)
        arm_name, base_script, new_script = sys.argv[3], sys.argv[4], sys.argv[5]
        seeds = [int(x) for x in (sys.argv[6] if len(sys.argv) > 6 else '1,2,3,4,5').split(',')]
        R = read_arm(root, arm_name, seeds)
        print(f'## `{new_script}` against `{base_script}`, the same arm ({arm_name}), seed and wave (seeds {seeds})\n')
        waves = sorted({(seed, wave) for (seed, wave, script) in R if script in (base_script, new_script)})
        pairs = [((seed, wave, base_script), (seed, wave, new_script)) for seed, wave in waves]
        compare(R, R, pairs, f'`{base_script}`', f'`{new_script}`', f'{arm_name}', 'climb' in new_script)
        both = [(R[a]['turn'], R[b]['turn']) for a, b in pairs if a in R and b in R and R[a]['turn'] and R[b]['turn']]
        rows = []
        def tS(t, key):
            return t['tS0'] + t[key] if t.get(key) is not None else None
        d = [tS(n, 'tk') - tS(o, 'tk') for o, n in both if o.get('tk') is not None and n.get('tk') is not None]
        rows.append(['tS at tk, paired median s', f'{f(med(d))} (n {len(d)}; reach tk {sum(1 for o, _ in both if o.get("tk") is not None)} → {sum(1 for _, n in both if n.get("tk") is not None)})'])
        d = [n['far']['aoc'] - o['far']['aoc'] for o, n in both if o.get('far') and n.get('far') and o.get('tk') is not None and n.get('tk') is not None]
        rows.append(['the farthest point, paired median m (both reach tk)', f'{f(med(d))} (n {len(d)})'])
        for name, idx in (('back within 6 m of the crest', 0), ('… at 6 m/s or more', 6), ('… at 8 m/s or more', 8)):
            cnt = [sum(1 for t in ts if t.get('band') and t['band']['vW'] >= idx) for ts in ([o for o, _ in both], [n for _, n in both])]
            rows.append([name, f'{cnt[0]} → {cnt[1]} of {len(both)}'])
        rows.append(['vW back at the band p50', f"{f(med([o['band']['vW'] for o, _ in both if o.get('band')]))} → {f(med([n['band']['vW'] for _, n in both if n.get('band')]))}"])
        pre = ('fell before tk', 'fell between tk and the band')
        rows.append(['falls before the band', f"{sum(1 for o, _ in both if o['end'] in pre)} → {sum(1 for _, n in both if n['end'] in pre)}"])
        rows.append(['stood 8 s', f"{sum(1 for o, _ in both if o['end'] == 'stood 8 s')} → {sum(1 for _, n in both if n['end'] == 'stood 8 s')}"])
        print(CR.table(['amendment D\'s measures (first climbs on both)', f'`{base_script}` → `{new_script}`'], rows))
    else:
        raise SystemExit(__doc__)


if __name__ == '__main__':
    main()
