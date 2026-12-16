# pooled.py label=rows.jsonl,rows.jsonl,... ... : L1 over the pooled waves of several runs of one bed (the review's reading of the tilt),
# with the design's own reader (read.py): each wave's worst reading from its first foam until its crest is 50 m from the waterline, then the
# median over all the runs' waves. One line a bed and peak.
import sys
from read import analyse, PEAKS, med
for arg in sys.argv[1:]:
    label, files = arg.split('=')
    for peak in ('start', 'middle', 'far'):
        waves = []
        for f in files.split(','):
            cfg, res, step = analyse(f, peak, PEAKS[peak], False)
            waves += [d for d in res if 'off' in d]
        inside = sum(1 for d in waves if d['off'] <= 4 and d['tilt'] <= 5 and d['loc'] <= 10)
        print('%-14s %-6s waves %2d | off the line %.1f m | tilt %.1f deg | worst 15 m %.1f deg | waves inside all three (4 m, 5 deg, 10 deg): %d of %d' % (
            label, peak, len(waves), med([d['off'] for d in waves]), med([d['tilt'] for d in waves]), med([d['loc'] for d in waves]), inside, len(waves)))
