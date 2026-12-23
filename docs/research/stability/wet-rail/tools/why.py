"""why.py <runs> [ride id ...]: one row a ride for the rides that are worse with the switch (or the ids given), off / on, from their own rows.
start = the speed through the water and the metres in front of the crest as the stick starts, tS 1.0 ("slow" = under 7 m/s: the wave didn't take the board); apart = when the two bodies first lean 3 deg apart;
past = the body's furthest lean past the lean asked, and past the lean the balance may plan (`plannedLeanLimit`), up to the fall or tS 5; roll = the board's furthest roll;
older = the share of the turn (tS 1.25 to 2.5, or to the fall) in which today's older balance has the command, with the switch off / on; end = the body's lean at the last row of each;
edge = the time the feet press 12.5 cm or more out; light = the least weight on the feet; bar = the lowest reserve and when."""
import json, sys
from importlib import util
import os
R = sys.argv[1]; WANT = sys.argv[2:]
sys.argv = [sys.argv[0], R, 'none']
spec = util.spec_from_file_location('read', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'read.py')); q = util.module_from_spec(spec); spec.loader.exec_module(q)
OFF, ON = q.OFF, q.ON
def worse(k):
    a, b = OFF[k], ON[k]
    return (q.lasts(a) and not q.lasts(b)) or (a['lowest'] is not None and b['lowest'] is not None and b['lowest'] < a['lowest'] - .1) or (a['fell'] and b['fell'] and b['fellAt'] < a['fellAt'] - .25 and b['cause'] == 'balance')
K = WANT or [k for k in OFF if k in ON and worse(k)]
F = {w: q.rows(w) for w in ('off', 'on')}
print('| ride | start, m/s, m | older | apart | ends off / on | lean at the end | past the asked | past the bound | board roll | feet at the edge | least weight | lowest bar |\n|' + ' --- |' * 12)
for k in K:
    d = q.side(k) or 1; A = {w: [r for r in F[w][k] if 'b' in r and 1 - 1e-6 <= r['tS'] <= 5 + 1e-6] for w in F}
    s = q.at(F['off'][k], 1); start = f"{s['vW']:.1f}, {s['ah'] if s['ah'] is not None else float('nan'):.1f}{'' if s['vW'] >= 7 else ' slow'}" if s else '-'
    apart = next((x['tS'] for x, y in zip(A['off'], A['on']) if abs(x['b'] - y['b']) > 3), None)
    def each(f): return ' / '.join(f(A[w]) if A[w] else '-' for w in ('off', 'on'))
    def top(g, u=0):
        def h(S): m = max(S, key=g); return f'{g(m):.{u}f} at {m["tS"]:.2f}'
        return h
    ends = ' / '.join(f"{X[k]['fellAt']:.2f}" if X[k]['fell'] else 'up' for X in (OFF, ON))
    old = each(lambda S: (lambda L: f'{sum(1 - (r["sh"] or 0) for r in L) / len(L):.0%}' if L else '-')([r for r in S if 1.25 <= r['tS'] <= 2.5]))
    print(f"| {k} | {start} | {old} | {f'{apart:.2f}' if apart else '-'} | {ends} | {each(lambda S: f'''{d * S[-1]['b']:.0f} at {S[-1]['tS']:.2f}''')} | {each(top(lambda r: d * r['b'] - d * r['as']))} | {each(top(lambda r: abs(r['b']) - q.limit(r['vW'], r['fd'])))} | {each(top(lambda r: abs(r['ro'])))} | "
          f"{each(lambda S: f'''{sum(abs(r['cp']) >= .125 for r in S) / 60:.2f} s''')} | {each(lambda S: f'''{min(r['ld'] for r in S):.2f}''')} | {each(lambda S: (lambda m: f'''{m['res']:.2f} at {m['tS']:.2f}''')(min(S, key=lambda r: r['res'])))} |")
