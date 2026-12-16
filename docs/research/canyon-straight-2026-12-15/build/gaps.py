# gaps.py <rows.jsonl> ... : how close two crests follow one another in a column of the two outer arms (a build-probe run's crest lines,
# every 0.5 s, columns every 5 m): the distance across shore from each crest to the next one seaward of it, both 0.6 m high or more and
# between 25 and 190 m from the beach. The hold keeps a column free for a crest for 3 s after its white was last seen, from 8 m seaward
# of where it was on; the next crest comes inside that only if it follows within 8 m plus what it gains on that edge in 3 s.
import json, sys
def q(v, p):
    v = sorted(v); return v[min(len(v) - 1, int(p * len(v)))]
for f in sys.argv[1:]:
    cfg = None; gaps = []
    for l in open(f):
        if l.startswith('{"kind":"config"'): cfg = json.loads(l)
        elif l.startswith('{"kind":"line"'):
            r = json.loads(l)
            for x, col in zip(cfg['xs'], r['cols']):
                if not (x <= -118 or x >= 127): continue
                zs = sorted(c[0] for c in col if c[1] >= 0.6 and -190 <= c[0] <= -25)
                gaps += [b - a for a, b in zip(zs, zs[1:])]
    print('%-18s %s seed %d | pairs of crests %d | the gap between them: least %.1f m, one in a hundred under %.1f m, one in ten under %.1f m, median %.1f m | under 17 m: %d, under 29 m: %d' % (
        f.split('/')[-1], cfg['swell'], cfg['seed'], len(gaps), min(gaps), q(gaps, 0.01), q(gaps, 0.1), q(gaps, 0.5), sum(1 for g in gaps if g < 17), sum(1 for g in gaps if g < 29)))
