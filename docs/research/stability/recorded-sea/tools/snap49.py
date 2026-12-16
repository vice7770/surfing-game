"""SEARCH.md section 49: Snap (R1) at the top of the wave against R2 alone, pair by pair.

    python3 -I snap49.py <root> <label=arm>...

<root>/<arm>/V/big_s{1,3,4}.jsonl, the surf drive's `c2.5n5k45` (R2 alone: the stick turns the other way 5 m ahead of the
crest until the nose is down to 45 degrees along the wave) and the same with `s<d>` (R1 for d seconds from that order on).
The order is the first tick of drive mode 4. A pair is the same sea, wave and side; its rides are one until the order.
"""
import json, re, statistics as st, sys

root = sys.argv[1]
BASE, KINDS = 'c2.5n5k45', (('R2 alone', ''), ('R1 0.25 s', 's0.25'), ('R1 0.5 s', 's0.5'), ('R1 held', 's9'))
SIDE = {'L': 1, 'R': -1}
med = lambda a, n=0: (round(st.median(a), n) if n else round(st.median(a))) if a else '-'


def order(ride):
    return next((i for i, c in enumerate(ride['cm']) if c >= 0 and c % 10 == 4), None)


for arg in sys.argv[2:]:
    label, arm = arg.split('=')
    rides, ends = {}, {}
    for sea in (1, 3, 4):
        for line in open(f'{root}/{arm}/V/big_s{sea}.jsonl'):
            d = json.loads(line)
            if d.get('kind') not in ('ride', 'summary'):
                continue
            side, kind = re.search(r'([LR])(c.*)$', d['script']).groups()
            (rides if d['kind'] == 'ride' else ends)[sea, d['wave'], side, kind] = d

    def turned(key, at, t):
        h = rides[key]['h']
        i = at + round(t * 60)
        return SIDE[key[2]] * (h[at] - h[i]) if i < len(h) else None

    for name, tail in KINDS:
        rows = [(k, order(rides[k])) for k in rides if k[3] == BASE + tail]
        rows = [(k, a) for k, a in rows if a is not None]
        share = [med([rides[k]['bk'][a + round(t * 60)][0] for k, a in rows if a + round(t * 60) < len(rides[k]['bk'])], 2)
                 for t in (0, 0.2, 0.4, 0.6, 0.8, 1)]
        up = [sum(len(rides[k]['h']) >= a + t * 60 for k, a in rows) for t in (1, 2, 4)]
        extra, gained, lost = {}, 0, 0
        for k, a in rows:
            b = (*k[:3], BASE)
            at = order(rides[b])
            for t in (0.4, 0.6, 0.8, 1):
                x, y = turned(k, a, t), turned(b, at, t)
                if x is not None and y is not None:
                    extra.setdefault(t, []).append(x - y)
            u, w = len(rides[k]['h']) >= a + 240, len(rides[b]['h']) >= at + 240
            gained, lost = gained + (u and not w), lost + (w and not u)
        soon = [k for k, a in rows if len(rides[k]['h']) < a + 120]
        print(f"{label:5s} {name:10s} {len(rows)} at the top | on the back foot at 0, 0.2, 0.4, 0.6, 0.8, 1 s {share}"
              f" | further round than R2 alone {({t: (med(v), len(v)) for t, v in extra.items()})}"
              f" | up after 1, 2, 4 s {up}, at 4 s {gained} gained {lost} lost"
              f" | over within 2 s {len(soon)}, off balance {sum(ends[k]['cause'] == 'balance' for k in soon)}")
