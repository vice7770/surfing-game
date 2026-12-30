"""meet.py TAG WAVES [KIND]: how fast the surfer and the crest come together as the board meets the face (the first time after its furthest place in front of the crest that the water under the board rises 10 degrees toward the wave, 1.4 s after the first row or later, 0 to 14 m in front of the crest,
nose from above between -60 and 80), after the coordinator's `closing.py`: for every let-go of the stick alone (names `<stance> 0.5 <stick> alone <angle> | none`, or KIND `up`), Big and Medium apart, then wave by wave. Together: how fast the distance to the crest shrinks, m/s,
over 7 rows; out to sea: the board's own speed that way (+), over the ground; ground and water: km/h at that moment; share: the highest on the wave afterwards. Different rides, counted once a wave. Env BOOK_RUNS."""
import sys, os, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import book
NAN = np.nan
def med(x): x = np.array(x, float); return np.nanmedian(x) if (~np.isnan(x)).any() else NAN
def meets(r, q):
    t = q['t']; T = t - t[0]
    if len(t) < 100: return None
    ah = q['ahead']; clo = np.convolve(-np.gradient(ah) / np.gradient(t), np.ones(7) / 7, 'same'); nose = q.nose; up = np.degrees(np.arctan(-q['slopeZ']))
    out = np.where(q['stick'] > 0.05)[0]
    if not len(out): return None
    go = t[min(out[-1] + 1, len(t) - 1)]; fell = r['fell'] if r['fell'] is not None else 99.0
    x = dict(fell=fell, go=go, end=t[-1]); far = q.marks()['far']; i3 = None if far is None else next((n for n in range(far, len(t)) if ah[n] <= 3), None)
    x['g3'], x['w3'] = (q.ground[i3], q.water[i3]) if i3 is not None else (NAN, NAN)
    ok = np.where((up > 10) & (T > 1.4) & (nose < 80) & (nose > -60) & (ah < 14) & (ah > 0) & (np.arange(len(t)) >= (far if far is not None else 0)))[0]
    if len(ok) and not fell <= t[ok[0]]:
        i = int(ok[0]); x.update(at=t[i], ahead=ah[i], clo=clo[i], sea=-q['vz'][i], ground=q.ground[i], water=q.water[i], nose=nose[i], lean=-q['bank'][i], early=t[i] < go, share=np.nanmax(q['face'][i:]), steep=np.nanmax(up[i:i + 30]), down8=fell - t[i] < 0.8)
    x['down5'] = fell < 5; x['down4'] = fell < 4
    return x
def show(name, L):
    M = [x for x in L if 'clo' in x]; n = len(L)
    if not n: return
    v = lambda k: med([x[k] for x in M]) if M else NAN; p = lambda k, a: np.percentile([x[k] for x in M], a) if M else NAN
    print('%-26s n %3d meet %3d | together %4.1f (%4.1f to %4.1f) m/s, out to sea %4.1f | %4.1f m from the crest at %.1f s, nose %3.0f, lean %3.0f | ground %2.0f water %2.0f km/h | 3 m %2d, ground %2.0f water %2.0f | share %.2f | down within 0.8 s %2d, by 4 s %2d, 5 s %2d' % (
        name, n, len(M), v('clo'), p('clo', 25), p('clo', 75), v('sea'), v('ahead'), v('at'), v('nose'), v('lean'), v('ground'), v('water'), sum(not np.isnan(x['g3']) for x in L), med([x['g3'] for x in L]), med([x['w3'] for x in L]), v('share'),
        sum(x['down8'] for x in M), sum(x['down4'] for x in L), sum(x['down5'] for x in L)))
def rides(tag, waves, kind):
    A = []
    for w in waves:
        R = book.Run(tag, w); seen = set()
        for r, q in R.each():
            h, _, k = r['name'].partition(' | '); p = h.split()
            if len(p) != 5 or p[3] != 'alone' or k != kind: continue
            x = meets(r, q)
            if x is None: continue
            key = (r['arm'], p[0], round(x['fell'], 3), round(x['go'], 3), round(x.get('clo', 0), 3))
            if key in seen: continue
            seen.add(key); x.update(wave=w, arm=r['arm'], angle=int(p[4]), stance=p[0], full=p[2]); A.append(x)
    return A
if __name__ == '__main__':
    A = rides(sys.argv[1], sys.argv[2].split(','), sys.argv[3] if len(sys.argv) > 3 else 'none'); E = sorted({x['angle'] for x in A})
    for s, nm in (('b', 'Big'), ('m', 'Medium')):
        for arm in ('today', 'new'):
            for e in E: show('%s %s let go %d' % (nm, arm, e), [x for x in A if x['wave'][0] == s and x['arm'] == arm and x['angle'] == e])
    print()
    for w in sys.argv[2].split(','):
        for e in E: show('%s both games %d' % (w, e), [x for x in A if x['wave'] == w and x['angle'] == e])
    print('\nmeet at 5 m/s or less with 24 km/h or more, by wave and let-go: rides / of them, down by 5 s, 3 m reached')
    for w in sys.argv[2].split(','):
        for c in ('ground', 'water'):
            print(w, c, ' '.join('%d: %d/%d down %d, 3 m %d |' % (e, len(g), len(L), sum(x['down5'] for x in g), sum(not np.isnan(x['g3']) for x in g)) for e in E for L in [[x for x in A if x['wave'] == w and x['angle'] == e]] for g in [[x for x in L if x.get('clo', 99) <= 5 and x[c] >= 24]]))
