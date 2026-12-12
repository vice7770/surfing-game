"""3.9k part 7: the climb bench, per water (REGISTRATION.md section 2), from climbs.py's --json files.

usage: python3 -I bench.py [--by] <water>=<climbs.json>[:<arm>] ...   (several files per water are pooled; arm defaults to the
       only arm in the file)

Falls: on the flat only the bench's (segments named s<speed><R|C|L><hold>:<script>); on the Canyon only the tails whose
rider stood (a fall from a ride). Each climb is 'beside' when the body's centre at the join is more than RAIL m from the
stringer, else 'over'. 'Over' (went over) is climbs.py's capsize: the deck's normal past 60 degrees from the vertical
from the join to 2 s after the lie or the release.

Per water: the climbs (all and first), the share that went over from beside and from over the deck, the falls with a
re-fall within 2 s of a lie, the falls never lying within the 20 s, rescues, snapped leashes and boards gone outside, and
the times from the fall to the first lie and to the lie that held (median, quartiles, range). Falls equal climb for
climb to an earlier one in the same file (riders of one stance that fall before the stick turns) are counted once.
'Over the deck' is split (a look added after the first Canyon rows were read, amendment A1) into between the ends
and past an end (the body's centre further than END m along from the middle). --by adds the split by the
swim-back script (flat) or the ride's script (Canyon).
"""
import json
import statistics
import sys

RAIL = 0.23
END = 0.889


def falls_of(path, arm):
    data = json.load(open(path))
    if arm is None:
        if len(data) != 1:
            raise SystemExit(f'{path}: name the arm, one of {list(data)}')
        arm = next(iter(data))
    out = {}
    for key, a in data[arm].items():
        s = a['summary']
        if ':' in key and key.split(':')[0][:1] == 's' and key.split(':')[0][1:2].isdigit():
            out[key] = a
        elif '/w' in key and s.get('stood') == 1:
            out[key] = a
    return out


def q(values):
    v = sorted(x for x in values if x is not None)
    if not v:
        return '-'
    med = statistics.median(v)
    if len(v) >= 4:
        qs = statistics.quantiles(v, n=4)
        return f'median {med:.2f} (quartiles {qs[0]:.2f}-{qs[2]:.2f}, range {v[0]:.2f}-{v[-1]:.2f}, n {len(v)})'
    return f'median {med:.2f} (range {v[0]:.2f}-{v[-1]:.2f}, n {len(v)})'


def share(k, n):
    return f'{k}/{n}' + (f' ({100 * k / n:.0f} %)' if n else '')


def signature(a):
    """A fall's climbs as numbers: riders of one stance that fall before the stick turns fall alike (left, right, straight); on the flat a
    fall to the left mirrors the one to the right (the body's side is read unsigned)."""
    return tuple((c['join'], round(abs(c['x']), 3), round(c['y'], 3), round(c['z'], 3), round(c['tw'], 1)) for c in a['climbs']) or id(a)


def distinct(falls):
    """The falls with a climb sequence not seen before (the first of each, in file order)."""
    seen, out = set(), {}
    for key, a in falls.items():
        sig = (key.split('#')[0], signature(a))
        if sig in seen:
            continue
        seen.add(sig)
        out[key] = a
    return out


def summarise(label, falls):
    climbs = [c for a in falls.values() for c in a['climbs']]
    first = [a['climbs'][0] for a in falls.values() if a['climbs']]

    def split(cs):
        side = [c for c in cs if abs(c['x']) > RAIL]
        over = [c for c in cs if abs(c['x']) <= RAIL]
        deck = [c for c in over if abs(c['z']) <= END]
        end = [c for c in over if abs(c['z']) > END]
        return (f"beside {share(sum(c['capsize'] for c in side), len(side))} went over; "
                f"over the deck {share(sum(c['capsize'] for c in over), len(over))} "
                f"[between the ends {share(sum(c['capsize'] for c in deck), len(deck))}, past an end {share(sum(c['capsize'] for c in end), len(end))}]; "
                f"all {share(sum(c['capsize'] for c in cs), len(cs))}")

    n = len(falls)
    refall = sum(1 for a in falls.values() if a['reFalls2s'] > 0)
    over_any = sum(1 for a in falls.values() if a['capsizes'] > 0)
    never = sum(1 for a in falls.values() if a['lieHeld'] is None)
    s = [a['summary'] for a in falls.values()]
    print(f'## {label}: {n} falls, {len(climbs)} climbs')
    print(f'  climbs:       {split(climbs)}')
    print(f'  first climbs: {split(first)}')
    print(f'  falls with a climb that went over {share(over_any, n)}; with a re-fall within 2 s of a lie {share(refall, n)}; '
          f'no lie that held within the 20 s {share(never, n)}')
    print(f"  rescue {sum(1 for x in s if x.get('rescue') is not None)}, snapped {sum(1 for x in s if x.get('snapped'))}, "
          f"outside {sum(1 for x in s if x.get('out') is not None)}, least breath {min((x.get('brMin') for x in s if x.get('brMin') is not None), default=None)}")
    print(f"  first lie (s from the fall):       {q(a['firstLie'] for a in falls.values())}")
    print(f"  lie that held (s from the fall):   {q(a['lieHeld'] for a in falls.values())}")
    print(f"  the body across at the first join: {q(abs(c['x']) for c in first)}")


def main():
    args = sys.argv[1:]
    by = args and args[0] == '--by'
    if by:
        args = args[1:]
    waters = {}
    for arg in args:
        water, rest = arg.split('=', 1)
        path, _, arm = rest.partition(':')
        for key, a in falls_of(path, arm or None).items():
            waters.setdefault(water, {})[f'{path}#{key}'] = a
    for water, every in waters.items():
        falls = distinct(every)
        print(f'# {water}: {len(every)} falls read, {len(falls)} distinct (a fall equal to an earlier one climb for climb is counted once)')
        summarise(water, falls)
        if by:
            groups = {}
            for key, a in falls.items():
                k = key.split('#')[1]
                g = k.split(':')[1] if '/w' not in k else k.split('/w')[0]
                groups.setdefault(g, {})[key] = a
            for g in sorted(groups):
                summarise(f'{water}, {g}', groups[g])
        print()


if __name__ == '__main__':
    main()
