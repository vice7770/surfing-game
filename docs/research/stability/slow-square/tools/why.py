"""why.py <runs> <arm A> <arm B> [ride id ...]: one row a ride for the rides that are worse in B by CLAUDE.md's rule (or the ids given), A / B, from their own rows, to 5 s and past it.
speed = through the water at tS 1, 3 and at the end; apart = when the two bodies first lean 3 deg apart; first = when the law first adds 0.5 deg; ends = to 8 s; side = the way it falls;
added = the law's most toward the side it falls to in the last second, and its mean then (minus = it asks the surfer back); lean = the body's at the last row; tilt = the water's across the board then;
edge = seconds with the feet 12.5 cm or more out in the last 1.5; light = the least weight on the feet in the last second; foam = the most in the last second; crest = metres in front of it at the end; bar = the lowest reserve to 5 s and when."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import read as q
R, A, B = sys.argv[1:4]
X, Y = q.rides(f'{R}/5/{A}'), q.rides(f'{R}/5/{B}')
def worse(k):
    a, b = X[k], Y[k]
    return (q.lasts(a) and not q.lasts(b)) or (a['lowest'] is not None and b['lowest'] is not None and b['lowest'] < a['lowest'] - .1) or (a['fell'] and b['fell'] and b['fellAt'] < a['fellAt'] - .25 and b['cause'] == 'balance')
K = sys.argv[4:] or [k for k in X if k in Y and worse(k)]
F = {w: q.rows(f'{R}/{w}') for w in (A, B)}
print('| ride | speed 1 / 3 s / end | apart | first | ends | cause | side | added | lean | tilt | edge | light | foam | crest | lowest bar to 5 s |\n|' + ' --- |' * 15)
for k in K:
    T = {w: [r for r in F[w][k] if 'b' in r and r['at']] for w in (A, B)}
    apart = next((a['tS'] for a, b in zip(T[A], T[B]) if abs(a['b'] - b['b']) > 3), None)
    first = next((r['tS'] for r in T[B] if abs(r.get('sq') or 0) > .5), None)
    def each(f): return ' / '.join(f(w) for w in (A, B))
    def last(w, s): return [r for r in T[w] if r['tS'] > T[w][-1]['tS'] - s]
    way = lambda w: (1 if T[w][-1]['b'] > 0 else -1) if q.fell(F[w][k]) else 0
    v = lambda w, t: (lambda r: f"{r['vW']:.1f}" if r else '-')(q.at(F[w][k], t))
    def added(w):
        L = [way(w) * r['sq'] for r in last(w, 1) if r.get('sq') is not None]
        return f'{max(L):+.1f}, {sum(L) / len(L):+.1f}' if L and way(w) else '-'
    def bar(w): L = [r for r in T[w] if r['tS'] <= 5 + 1e-6 and r.get('res') is not None]; m = min(L, key=lambda r: r['res']); return f"{m['res']:.2f} at {m['tS']:.2f}"
    print(f"| {k} | {each(lambda w: f'''{v(w, 1)} {v(w, 3)} {T[w][-1]['vW']:.1f}''')} | {f'{apart:.2f}' if apart else '-'} | {f'{first:.2f}' if first else '-'} | {each(lambda w: f'''{q.fell(F[w][k]):.2f}''' if q.fell(F[w][k]) else f'''up {T[w][-1]['tS']:.1f}''')} | {(X[k]['cause'] or '-')} / {(Y[k]['cause'] or '-')} | "
          f"{each(lambda w: {1: 'left', -1: 'right', 0: '-'}[way(w)])} | {each(added)} | {each(lambda w: f'''{T[w][-1]['b']:.0f}''')} | {each(lambda w: f'''{T[w][-1]['sx']:.0f}''')} | {each(lambda w: f'''{sum(abs(r['cp']) >= .125 for r in last(w, 1.5)) / 60:.1f}''')} | {each(lambda w: f'''{min(r['ld'] for r in last(w, 1)):.2f}''')} | "
          f"{each(lambda w: f'''{max(r['fr'] for r in last(w, 1)):.2f}''')} | {each(lambda w: '-' if T[w][-1]['ah'] is None else f'''{T[w][-1]['ah']:.0f}''')} | {each(bar)} |")
