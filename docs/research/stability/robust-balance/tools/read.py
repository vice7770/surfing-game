"""3.6r: the search's reader (README §0.5). Reads a stage's JSONL rows (the draws and the coordinate searches), writes the
summary table and the starts for the next step.

    python3 read.py <stage> <out.md> <starts.json> <k starts> <jsonl>...
"""
import json, math, sys

stage, out, starts_out, k = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4])
rows = []
for fn in sys.argv[5:]:
    with open(fn) as fh:
        for line in fh:
            line = line.strip()
            if line:
                rows.append(json.loads(line))
CHECKS = ['c1a', 'c1b', 'c2', 'c3l', 'c3h', 'c3w', 'c4a', 'c4t', 'c4f']
NOISE = ['pn.φ̇', 'pn.θ̇', 'pn.r', 'pn.β', 'pn.ωu', 'sn.θ', 'sn.θ̇', 'sn.ωhead', 'sn.θt', 'sn.θ̇t', 'sn.ankle', 'sn.anklė', 'bias.ankle', 'bias.twist']
LQR = ['ss.φ', 'ss.φ̇', 'ss.θ', 'ss.θ̇', 'ss.r', 'ss.β', 'ss.θt', 'ss.ωu', 'ρ']
L = []
say = L.append
mult = lambda v: ', '.join(f'{math.exp(x):.3g}' for x in v)
say(f'# 3.6r search, stage `{stage}`')
say('')
npass = sum(1 for r in rows if r['pass'])
say(f'*{len(rows)} evaluations (every candidate of the stage\'s list and every step of its coordinate searches); {npass} pass every check at every point of the stage.*')
say('')
say('## Candidates passing each check at every point of the stage')
say('')
say('| ' + ' | '.join(CHECKS) + ' |')
say('| ' + ' | '.join('---' for _ in CHECKS) + ' |')
say('| ' + ' | '.join(str(sum(1 for r in rows if all(c not in x['fail'] for x in r['rows']))) for c in CHECKS) + ' |')
say('')
def zmin(r, key):
    return min(x[key][0] if x[key][1] < 1 else -1 - 100 * (x[key][1] - 1) for x in r['rows'])
def describe(r):
    fails = sorted({c for x in r['rows'] for c in x['fail']})
    pts = [f"{x['s']} {x['v']}" for x in r['rows'] if x['fail']]
    return fails, pts
best = sorted(rows, key=lambda r: -r['merit'])
say('## The best 12 by the merit')
say('')
say('| # | family | merit (at) | least ζ 1a / 1b / 2 | fails (points failing) | noise × | LQR × |')
say('| --- | --- | --- | --- | --- | --- | --- |')
for i, r in enumerate(best[:12]):
    fails, pts = describe(r)
    say(f"| {i + 1} | {r['family']} ({r['idx']}) | {r['merit']:.3f} ({r['worst']}) | {zmin(r, 'z1a'):.3f} / {zmin(r, 'z1b'):.3f} / {zmin(r, 'z2'):.3f} | {', '.join(fails) or '—'} ({len(pts)}) | {mult(r['noise'])} | {mult(r['lqr']) if r['lqr'] else '—'} |")
say('')
say('## The most robust on R1 at rail 0 (the largest least ζ over check 1a\'s points), any checks')
say('')
say('| # | family | least ζ 1a | merit (at) | least ζ 1b / 2 | fails (points failing) | noise × | LQR × |')
say('| --- | --- | --- | --- | --- | --- | --- | --- |')
for i, r in enumerate(sorted(rows, key=lambda r: -zmin(r, 'z1a'))[:8]):
    fails, pts = describe(r)
    say(f"| {i + 1} | {r['family']} ({r['idx']}) | {zmin(r, 'z1a'):.3f} | {r['merit']:.3f} ({r['worst']}) | {zmin(r, 'z1b'):.3f} / {zmin(r, 'z2'):.3f} | {', '.join(fails) or '—'} ({len(pts)}) | {mult(r['noise'])} | {mult(r['lqr']) if r['lqr'] else '—'} |")
say('')
say('## The best of each family by the merit')
say('')
say('| family | evaluated | passing | best merit (at) | its fails |')
say('| --- | --- | --- | --- | --- |')
fam = {}
for r in rows:
    f = r['family'].split(' ')[0] if r['family'].startswith(('axis', 'lqr axis')) else r['family']
    if r['family'].startswith('lqr axis'):
        f = 'lqr axis'
    fam.setdefault(f, []).append(r)
for f, rs in fam.items():
    b = max(rs, key=lambda r: r['merit'])
    say(f"| {f} | {len(rs)} | {sum(1 for r in rs if r['pass'])} | {b['merit']:.3f} ({b['worst']}) | {', '.join(describe(b)[0]) or '—'} |")
passers = [r for r in rows if r['pass']]
if passers:
    ch = sorted(passers, key=lambda r: (-zmin(r, 'z1a'), -zmin(r, 'z1b')))[0]
    say('')
    say(f"**The chosen setting (§0.5: the largest least ζ over 1a, ties by 1b):** {ch['family']} ({ch['idx']}), least ζ 1a {zmin(ch, 'z1a'):.3f}, 1b {zmin(ch, 'z1b'):.3f}; noise × [{mult(ch['noise'])}]; LQR × [{mult(ch['lqr']) if ch['lqr'] else 'his'}].")
    say('')
    say('`noise logs: ' + ','.join(str(x) for x in ch['noise']) + '`' + ('; `lqr logs: ' + ','.join(str(x) for x in ch['lqr']) + '`' if ch['lqr'] else ''))
with open(out, 'w') as fh:
    fh.write('\n'.join(L) + '\n')
# The starts for the coordinate search: the k best by the merit among the list's candidates (not the coordinate rows).
listed = [r for r in best if not str(r['idx']).startswith('coord')]
starts = [{'family': 'start', 'noise': r['noise'], 'lqr': r['lqr'], 'from': r['idx'], 'merit': r['merit']} for r in listed[:k]]
with open(starts_out, 'w') as fh:
    json.dump(starts, fh)
print('\n'.join(L))
