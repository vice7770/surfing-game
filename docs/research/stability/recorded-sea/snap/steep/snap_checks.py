"""One bench-only balance ablation and the paired steering release check."""
from snap_trials import STARTS, run_set, table, b, here
import sys

PAIR = [(0,0), (37,30)]
RELEASES = (65,70,75,80,85)
BLEND = [(0,0), (1,15), (1,79), (37,30)]


def keep_face():
    # Keep the Snap countdown for the knees. Omit only the two multipliers
    # reducing the water controller's share in WaterPictureController.tick.
    text = (b/'bin/snap.mjs').read_text()
    for before, after in [('w *= this.besideSnap();', 'this.besideSnap();'),
                          ('this.round * (1 - this.carve) * this.inside', 'this.round * this.inside')]:
        assert text.count(before)==1, before
        text = text.replace(before,after)
    (b/'bin/keep.mjs').write_text(text)


def compare(key, study, reuse=False):
    if study=='centre':
        return list(run_set(key, STARTS[key], PAIR, 'stock', study, reuse, releases=RELEASES))
    if study=='short':
        times = [(0,0)] + [(s,d) for s in (31,37,43) for d in (21,24,27)]
        return list(run_set(key, STARTS[key], times, 'stock', study, reuse, releases=(70,)))
    assert study=='keep'
    return list(run_set(key, STARTS[key], BLEND, 'keep', study, reuse, bundle='keep'))


if __name__ == '__main__':
    again = '--reuse' in sys.argv
    studies = [sys.argv[1]] if len(sys.argv)>3 else ['centre','keep','short']
    keys = [tuple(map(int,sys.argv[2:4]))] if len(sys.argv)>3 else list(STARTS)
    if 'keep' in studies and not again:
        keep_face()
    for study in studies:
        data = []
        for key in keys:
            data.extend(compare(key,study,again))
        if len(keys)==1:
            table(b/'logs'/f'{study}-{key[0]}-{key[1]}.csv',data)
        else:
            table(here/f'snap-{study}.csv',data)
