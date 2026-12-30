"""out.py TAG WAVES ARM: why the surfer runs so far out in front of the crest: metres in front of it at the stand, the way that comes to it before the stick goes out, in the first half second after it, and from there to the furthest place, with the speed toward the beach and the crest's own;
then the second between the furthest place and the face: how fast the surfer goes out to sea and the crest comes in. Hands `alone … | none`, middle over the different rides. Env BOOK_RUNS."""
import sys, os, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import book, meet
med = meet.med; tag, waves, arm = sys.argv[1], sys.argv[2].split(','), sys.argv[3]
for w in waves:
    X = {}
    for r, q in book.Run(tag, w).each(arm):
        h, _, k = r['name'].partition(' | ')
        if h.split()[3] != 'alone' or k != 'none': continue
        m = q.marks(); f = m['far']; on = m['on']
        if f is None: continue
        t, d = q['t'], q['ahead']; j = int(np.searchsorted(t, t[on] + 0.5)); x = meet.meets(r, q)
        if j >= f: continue
        e = dict(d0=d[0], v0=q['vz'][0], c=np.median(q['crest'][:f]), a=d[on] - d[0], b=d[j] - d[on], c2=d[f] - d[j], far=d[f], tf=t[f] - t[on], von=q['vz'][on], vj=q['vz'][j], nose=q.nose[on])
        if x and 'at' in x:
            i = min(len(t) - 1, int(np.searchsorted(t, x['at']))); e.update(sea=-q['vz'][i], crest=q['crest'][i], clo=x['clo'], tm=t[i] - t[on])
        X[(round(r['fell'] or 99, 3), round(d[f], 3), h.split()[0])] = e
    v = lambda k: med([e[k] for e in X.values() if k in e])
    print('%s %s, %d rides: stands %.1f m in front of the crest, %.1f m/s toward the beach, crest %.1f m/s | +%.1f m until the stick (%.1f m/s then), +%.1f m in the next half second (%.1f m/s at its end), +%.1f m until the furthest place, %.1f m, %.1f s after the stick' % (w, arm, len(X), v('d0'), v('v0'), v('c'), v('a'), v('von'), v('b'), v('vj'), v('c2'), v('far'), v('tf')))
    print('      at the face, %.1f s after the stick: the surfer goes out to sea at %.1f m/s, the crest comes in at %.1f, together %.1f (%d rides)' % (v('tm'), v('sea'), v('crest'), v('clo'), sum('clo' in e for e in X.values())))
