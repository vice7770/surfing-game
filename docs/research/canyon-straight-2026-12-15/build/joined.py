# joined.py label=rows.jsonl ... : how many metres of white are joined to the start peak's tip, along its -x arm, 1 to 8 s after the wave's
# first break there (the take-off section: does it close out?). From a build-probe run's onset rows, wave by wave with the design's reader
# (read.py): a column is white from its first break on that wave; the white joined to the tip runs from the tip (x -112) toward -x through
# gaps of up to 6 m. The seconds count from the wave's first break anywhere on the peak. One line a run: the median over its waves at
# each second, and the largest at 1 s. Waves that break on 8 columns or more.
import sys, statistics as st
from read import analyse, PEAKS
P = PEAKS['start']; TIP = P['tip']; GAP = 6
def joined(ev, T):
    t0 = min(t for t, _ in ev)
    first = {}
    for t, x in ev:
        if x <= TIP and (x not in first or t < first[x]): first[x] = t
    reach = TIP
    for x in sorted((x for x, t in first.items() if t <= t0 + T), reverse=True):
        if reach - x <= GAP: reach = x
        else: break
    return TIP - reach
for arg in sys.argv[1:]:
    label, f = arg.split('=')
    cfg, res, step = analyse(f, 'start', P, False)
    waves = [d['ev'] for d in res if d['n'] >= 8 and d.get('ev')]
    rows = []
    for T in range(1, 9):
        v = [j for j in (joined(ev, T) for ev in waves) if j is not None]
        rows.append((st.median(v) if v else float('nan'), max(v) if v else float('nan'), len(v)))
    print('%-16s %-8s seed %d, %d waves | metres joined to the tip after 1 to 8 s, medians: %s | at 1 s the most: %.0f m' % (
        label, cfg['swell'], cfg['seed'], rows[0][2], ' '.join('%.0f' % r[0] for r in rows), rows[0][1]))
