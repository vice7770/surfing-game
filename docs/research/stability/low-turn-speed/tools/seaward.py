"""seaward.py TAG WAVES ARMS: the meeting speed at the face split into the crest's own pace and the surfer's way out to sea, by the angle of the let-go (hands `alone … | none`, middle over the different rides). Env BOOK_RUNS."""
import sys, os, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import book, meet
med = meet.med
for s, nm in (('b', 'Big'), ('m', 'Medium')):
    waves = [w for w in sys.argv[2].split(',') if w[0] == s]
    for arm in sys.argv[3].split(','):
        D = {}
        for w in waves:
            for r, q in book.Run(sys.argv[1], w).each(arm):
                h, _, k = r['name'].partition(' | ')
                if h.split()[3] != 'alone' or k != 'none': continue
                x = meet.meets(r, q)
                if not x or 'at' not in x or 'clo' not in x: continue
                i = min(len(q['t']) - 1, int(np.searchsorted(q['t'], x['at'])))
                D[(w, int(h.split()[4]), h.split()[0], round(r['fell'] or 99, 3), round(x['clo'], 3))] = (x['clo'], -q['vz'][i], q['crest'][i], q['ahead'][q.marks()['far']])
        for e in (-65, -55, -40, -30, -20):
            v = [z for k, z in D.items() if k[1] == e]
            if v: print('%-6s %-5s let go %d: together %.1f = crest %.1f + surfer out to sea %+.1f m/s (from %+.1f to %+.1f) | furthest %.1f m | %d rides' % (nm, arm, e, med([z[0] for z in v]), med([z[2] for z in v]), med([z[1] for z in v]), min(z[1] for z in v), max(z[1] for z in v), med([z[3] for z in v]), len(v)))
