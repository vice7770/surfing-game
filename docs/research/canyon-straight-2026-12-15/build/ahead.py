# ahead.py <rows.jsonl> ... : on the start peak's -x arm, the unbroken face at 1 to 40 m ahead of the white's edge along the crest (a
# build-probe run with FACES=1, read with the screen's held.py): the steepest 2 m of the face, typical, one in ten over, and the most,
# and the crest's height over its still depth. Where the steep face stands is the face a rider beside the foam is on.
import sys, statistics as st
import held
held.OFFS = (1, 3, 5, 7, 9, 13, 21, 41)
for f in sys.argv[1:]:
    cfg, faces, ahead, unb, edges = held.read(f, arms=['start -x'])
    print(f.split('/')[-1], 'line', cfg.get('line'), 'hold', cfg.get('hold'), '| readings of an edge:', len(edges))
    for o in held.OFFS:
        v = ahead[o]
        if len(v) >= 10: print('   %2d m ahead of the white: face typical %4.1f, one in ten over %4.1f, most %4.1f deg | height over depth typical %.2f, most %.2f | n %d' % (o, held.med([a[0] for a in v]), held.pct([a[0] for a in v], 0.9), max(a[0] for a in v), held.med([a[1] for a in v]), max(a[1] for a in v), len(v)))
