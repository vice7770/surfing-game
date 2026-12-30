"""face.py TAG WAVES [DEG]: the moment the face arrives under the board after the furthest place (the water under it rises DEG degrees, 12, toward the wave), and what comes of it. For every different ride: the surfer's lean toward the wave then, how fast it is
going out, how long the stick has been back in the middle, the speed; whether they fall within 0.8 s, to which side, and whether they get within 3 m of the crest. Env BOOK_RUNS."""
import sys, os, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import book


def rows(R, arm, deg=12.0):
    V = {}
    for r, q in R.each(arm):
        if ' | ' in r['name'] and not r['name'].endswith('| none'): continue
        m = q.marks(); f = m['far']; t = q['t']
        if m['on'] is None or f is None: continue
        up = np.degrees(np.arctan(-q['slopeZ'])); i = next((k for k in range(f, len(t)) if up[k] >= deg), None)
        if i is None: continue
        lean = -q['bank']; e = len(t) - 1; fell = r['fell'] if r['fell'] is not None else 99.0; back = np.where(q['stick'][:i + 1] > 0.1)[0]; off = t[i] - t[back[-1]] if len(back) else np.nan
        j = max(0, i - 6); rate = (lean[i] - lean[j]) / max(1e-6, t[i] - t[j]); ahead = q['ahead'][f:]
        V[(round(float(t[i]), 2), round(float(lean[i]), 1), round(float(q.water[i]), 1))] = [lean[i], rate, off, q.water[i], q['ahead'][i], q.nose[i], float(fell - t[i] < 0.8), lean[e], float(np.nanmin(ahead) <= 3), np.nanmax(q['load'][max(0, i - 24):i + 1]), q['rail'][i] * -1, r['name'][0] == 'L']
    return np.array(list(V.values()), float)


if __name__ == '__main__':
    tag, waves = sys.argv[1], sys.argv[2].split(','); deg = float(sys.argv[3]) if len(sys.argv) > 3 else 12.0; md = np.nanmedian
    for arm in ('today', 'new'):
        A = [rows(book.Run(tag, w), arm, deg) for w in waves]
        for w, X in zip(waves, A):
            d = X[:, 6] > 0; print('%s %-5s %3d rides meet the face, %4.1f m from the crest at %2.0f km/h, lean %2.0f toward the wave, going out %3.0f deg/s, nose %3.0f, load before it at most %.1f | down within 0.8 s %3d, of them falling toward the wave %3d | reach 3 m %3d' % (w, arm, len(X), md(X[:, 4]), md(X[:, 3]), md(X[:, 0]), -md(X[:, 1]), md(X[:, 5]), md(X[:, 9]), d.sum(), (d & (X[:, 7] > 15)).sum(), X[:, 8].sum()))
        for name, ws in (('Big', 'b'), ('Medium', 'm')):
            B = [X for w, X in zip(waves, A) if w[0] == ws]
            if not B: continue
            X = np.concatenate(B)
            for lo, hi in ((-90, 5), (5, 15), (15, 25), (25, 35), (35, 90)):
                k = (X[:, 0] >= lo) & (X[:, 0] < hi)
                if k.sum(): print('   %-6s %-5s lean %3d to %2d when the face arrives: %3d rides, down within 0.8 s %3.0f %%, reach 3 m %3.0f %% | stick back for %.2f s, %2.0f km/h, nose %3.0f' % (name, arm, lo, hi, k.sum(), 100 * X[k, 6].mean(), 100 * X[k, 8].mean(), md(X[k, 2]), md(X[k, 3]), md(X[k, 5])))
