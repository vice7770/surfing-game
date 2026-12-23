"""pairs.py <runs> <A> <B> <hands,hands,...> [detail]: the rides of `split.py` counted by the stability report's own reader (`<runs>/5/<arm>.<hands>/rides.jsonl`), B against A, each kind of hands in a row.
Balance falls, wave and whitewater to 5 s; lasting rides lost and saved, by ride and by wave; up at 2.5, 4 and 8 s; and `CLAUDE.md`'s rule both ways round."""
import json, os, sys
R, A, B = sys.argv[1:4]; HANDS = sys.argv[4].split(','); DETAIL = len(sys.argv) > 5
def rides(a, h):
    n = a if h == 'plain' else f'{a}.{h}'
    r = {d['id']: d for d in map(json.loads, open(f'{R}/5/{n}/rides.jsonl'))}; full = {}
    for f in os.listdir(f'{R}/{n}'):
        for l in open(f'{R}/{n}/{f}'):
            if l.startswith('{"kind":"summary"'): d = json.loads(l); full[f"{f[:-6].replace('_', ':')}:w{d['wave']}:{d['script']}"] = d['fellAfterStand']
    for k in r: r[k]['end'] = full[k] or 99
    return r
lasts = lambda r: r['stood'] and not r['fell'] and not r['cut']
def worse(a, b):
    w = []
    if lasts(a) and not lasts(b): w.append(f"lasted, falls at {b['fellAt']:.2f} ({b['cause']})")
    if None not in (a['lowest'], b['lowest']) and b['lowest'] < a['lowest'] - .1: w.append(f"lowest bar {a['lowest']:.3f} -> {b['lowest']:.3f}")
    if a['fell'] and b['fell'] and b['fellAt'] < a['fellAt'] - .25 and b['cause'] == 'balance': w.append(f"falls {a['fellAt']:.2f} -> {b['fellAt']:.2f} (balance)")
    return w
print(f'{A} -> {B}\n| hands | rides | balance | wave | whitewater | last 5 s | lost | saved | waves with one lost / saved | up at 1.5 s | 2.5 s | 4 s | 8 s | the rule: worse / better |\n' + '| --- ' * 14 + '|')
notes = []
for h in HANDS:
    a, b = rides(A, h), rides(B, h); K = [k for k in a if k in b and not k.endswith('straight')]
    c = lambda X, q: sum(X[k]['fell'] and X[k]['cause'] == q for k in K)
    lost = [k for k in K if lasts(a[k]) and not lasts(b[k])]; won = [k for k in K if lasts(b[k]) and not lasts(a[k])]
    wave = lambda L: len({k.rsplit(':', 2)[0] for k in L}); up = lambda X, t: sum(X[k]['end'] > t for k in K)
    bad = {k: worse(a[k], b[k]) for k in K if worse(a[k], b[k])}; good = {k: worse(b[k], a[k]) for k in K if worse(b[k], a[k])}
    print(f"| {h} | {len(K)} | " + ' | '.join(f'{c(a, q)} -> {c(b, q)}' for q in ('balance', 'wave', 'whitewater')) + f" | {sum(lasts(a[k]) for k in K)} -> {sum(lasts(b[k]) for k in K)} | {len(lost)} | {len(won)} | {wave(lost)} / {wave(won)} | " + ' | '.join(f'{up(a, t)} -> {up(b, t)}' for t in (1.5, 2.5, 4, 7.9)) + f' | {len(bad)} / {len(good)} |')
    notes += [f'worse, {h}: {k}: ' + '; '.join(v) for k, v in bad.items()] + [f'better, {h}: {k}: ' + '; '.join(v).replace('lasted, falls', f'lasts, and with {A} falls') for k, v in good.items()]
if DETAIL: print(*notes, sep='\n')
