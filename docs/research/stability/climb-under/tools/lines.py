"""3.9k part 7: phase 2's lines L1-L4 (REGISTRATION.md section 5), the switch on against off on the same falls.

usage: python3 -I lines.py <water>=<off climbs.json>[:<arm>],<on climbs.json>[:<arm>] ... [--falls] [--traced]
(--traced: the flat files' part 4 `fall` segments standing5:reel and :both instead of the bench)
Several pairs per water are pooled. Falls are bench.py's (the flat bench; the Canyon tails whose rider stood); a fall
is compared only when both runs have it. A fall equal climb for climb to an earlier one in today's run (bench.py's
distinct) is counted once.

  L1   the share of climbs that went over, on and off (on at most a third of off); the five traced re-fall cases
  L2   the median time from the fall to the lie that held (on no later), the median first lie (on at most 0.5 s later),
       the largest delay of one fall's lie that held (at most 1.0 s)
  L3   falls lying on (a lie that held) off and not on; rescues, snapped leashes, boards outside, breath run out, on
  L4   the largest impulse of the pull under, the hold and the couple (from the `cj` rows' `ur`, N·s and N·m·s), and
       the climbs begun over the deck against after the wait (the fallback)
--falls prints every fall's times both ways.
"""
import json
import statistics
import sys

sys.path.insert(0, __file__.rsplit('/', 1)[0])
from bench import distinct, falls_of  # noqa: E402

# Part 5's five traced re-falls, as `<file of the off run>#<fall>` (the flat two are part 4's `fall` segments, read with --traced).
TRACED = ['flat-p1.json#standing5:reel', 'flat-p1.json#standing5:both', 'canyon-T-s2.json#none:straight/w9', 'canyon-K-s2.json#none:straight/w12',
          'canyon-K-s3.json#none:straight/w10']


DEEP = 0.4  # m: the board's depth under the surface at the join (climbs.py's `depth`)


def share(cs):
    k = sum(c['capsize'] for c in cs)
    return f'{k}/{len(cs)} ({100 * k / len(cs):.0f} %)' if cs else '0/0'


def med(v):
    v = [x for x in v if x is not None]
    return statistics.median(v) if v else None


def fmt(x, n=2):
    return '-' if x is None else f'{x:.{n}f}'


def load(spec, traced=False):
    path, _, arm = spec.partition(':')
    if not traced:
        return path, falls_of(path, arm or None)
    data = json.load(open(path))
    arm = arm or next(iter(data))
    return path, {k: v for k, v in data[arm].items() if k in ('standing5:reel', 'standing5:both')}


def main():
    args = [a for a in sys.argv[1:] if a not in ('--falls', '--traced')]
    show = '--falls' in sys.argv
    traced = '--traced' in sys.argv
    waters = {}
    for arg in args:
        water, pair = arg.split('=', 1)
        off_spec, on_spec = pair.split(',')
        _, off = load(off_spec, traced)
        _, on = load(on_spec, traced)
        if not traced:
            keep = {k.split('#', 1)[1] for k in distinct({f'{off_spec}#{k}': v for k, v in off.items()})}
            off = {k: v for k, v in off.items() if k in keep}
        tag = water + '|' + off_spec.rsplit('/', 1)[-1]
        for key in off:
            if key in on:
                waters.setdefault(water, []).append((f'{tag}#{key}', off[key], on[key]))
    for water, rows in waters.items():
        print(f'## {water}: {len(rows)} falls in both')
        oc = [c for _, a, _ in rows for c in a['climbs']]
        nc = [c for _, _, b in rows for c in b['climbs']]
        ko, kn = sum(c['capsize'] for c in oc), sum(c['capsize'] for c in nc)
        so, sn = ko / len(oc) if oc else 0, kn / len(nc) if nc else 0
        print(f"  L1  went over: off {ko}/{len(oc)} ({100 * so:.0f} %), on {kn}/{len(nc)} ({100 * sn:.0f} %); "
              f"{'PASS' if sn <= so / 3 + 1e-12 else 'FAIL'} (on at most a third of off)")
        fo, fn = sum(1 for _, a, _ in rows if a['capsizes']), sum(1 for _, _, b in rows if b['capsizes'])
        ro, rn = sum(1 for _, a, _ in rows if a['reFalls2s']), sum(1 for _, _, b in rows if b['reFalls2s'])
        print(f'      falls with a climb that went over: off {fo}, on {fn}; with a re-fall within 2 s of a lie: off {ro}, on {rn}')
        hold_o, hold_n = med(a['lieHeld'] for _, a, _ in rows), med(b['lieHeld'] for _, _, b in rows)
        first_o, first_n = med(a['firstLie'] for _, a, _ in rows), med(b['firstLie'] for _, _, b in rows)
        delays = [(b['lieHeld'] - a['lieHeld'], k) for k, a, b in rows if a['lieHeld'] is not None and b['lieHeld'] is not None]
        worst = max(delays, default=(None, None))
        print(f"  L2  lie that held, median: off {fmt(hold_o)}, on {fmt(hold_n)} s: {'PASS' if hold_n is not None and hold_o is not None and hold_n <= hold_o + 1e-9 else 'FAIL'}; "
              f"first lie, median: off {fmt(first_o)}, on {fmt(first_n)} s: {'PASS' if first_n is not None and first_o is not None and first_n <= first_o + 0.5 + 1e-9 else 'FAIL'}; "
              f"largest delay of a lie that held {fmt(worst[0])} s ({worst[1]}): {'PASS' if worst[0] is not None and worst[0] <= 1.0 + 1e-9 else 'FAIL'}")
        sooner = sum(1 for d, _ in delays if d < -1e-9)
        later = sum(1 for d, _ in delays if d > 1e-9)
        print(f'      lie that held sooner on {sooner} falls, later on {later}, the same on {len(delays) - sooner - later}')
        lost = [k for k, a, b in rows if a['lieHeld'] is not None and b['lieHeld'] is None]
        s = [b['summary'] for _, _, b in rows]
        bad = sum(1 for x in s if x.get('rescue') is not None) + sum(1 for x in s if x.get('snapped')) + sum(1 for x in s if x.get('out') is not None)
        print(f"  L3  lying on off and not on: {len(lost)} {lost[:5]}; rescue/snapped/outside on: {bad}; least breath on "
              f"{min((x.get('brMin') for x in s if x.get('brMin') is not None), default=None)}: {'PASS' if not lost and not bad else 'FAIL'}")
        urs = [c['ur'] for _, _, b in rows for c in b['climbs'] if c.get('ur')]
        if urs:
            print(f"  L4  largest pull {max(u['pull'] for u in urs):.3f} N·s, hold {max(u['hold'] for u in urs):.3f} N·s (cap 4); "
                  f"couple {max(u['twist'] for u in urs):.4f} N·m·s (cap 40/60 = 0.6667)")
        joins = sum(1 for _, _, b in rows for c in b['climbs'] if c.get('how') == 'over')
        falls_back = sum(1 for _, _, b in rows for c in b['climbs'] if c.get('how') == 'wait')
        print(f'      climbs on: begun over the deck {joins}, after the wait (today\'s climb) {falls_back}, of {len(nc)}')
        deep = lambda cs, d: [c for c in cs if (c['depth'] > DEEP) == d]
        print(f"      by the board's depth at the join (a look added at review, amendment A3): board more than {DEEP} m under, "
              f"off {share(deep(oc, True))}, on {share(deep(nc, True))}; nearer the surface, off {share(deep(oc, False))}, on {share(deep(nc, False))}")
        side_n = [c for c in nc if abs(c['x']) > 0.23]
        print(f"      the body's centre at the join beside the deck: off {sum(1 for c in oc if abs(c['x']) > 0.23)}/{len(oc)}, on {len(side_n)}/{len(nc)}")
        for t in TRACED:
            for k, a, b in rows:
                if k.split('|', 1)[1] != t:
                    continue
                print(f"      traced {t}: off first lie {fmt(a['firstLie'])}, held {fmt(a['lieHeld'])}, re-falls {a['reFalls2s']}; "
                      f"on first lie {fmt(b['firstLie'])}, held {fmt(b['lieHeld'])}, re-falls {b['reFalls2s']}: {'PASS' if b['reFalls2s'] == 0 else 'FAIL'}")
        if show:
            for k, a, b in rows:
                print(f"    {k:60s} off {fmt(a['firstLie'])}/{fmt(a['lieHeld'])} over {a['capsizes']} | on {fmt(b['firstLie'])}/{fmt(b['lieHeld'])} over {b['capsizes']} "
                      f"| {' '.join(c.get('how') or '-' for c in b['climbs'])}")
        print()


if __name__ == '__main__':
    main()
