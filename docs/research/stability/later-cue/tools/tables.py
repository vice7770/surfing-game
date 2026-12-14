"""3.9y: the arms against A0 on one drive (REGISTRATION.md §4.5, §4.6, §C and amendment A), from extract.py's files.

Usage: python3 -I tables.py <extract dir> <drive, e.g. hisway> <arm suffixes, comma: cue4.0,cue4.4,cue5.0,drop8> <out .md>
  [seeds, default 1-20]
Writes <out .md> and <out .json> (per wave and arm records).
"""
import json, statistics as stt, sys

xdir, drive, arms, out = sys.argv[1], sys.argv[2], sys.argv[3].split(','), sys.argv[4]
seeds = [int(s) for s in sys.argv[5:]] or list(range(1, 21))
HALF = 1 / 120 + 1e-9
OUTS = ('last8', 'fell2-8', 'fell<2', 'none')
NAMES = {'last8': 'lasted to 8 s', 'fell2-8': 'fell 2-8 s', 'fell<2': 'fell before 2 s', 'none': 'no stand'}


def outcome(s):
    if s is None or s.get('stand') is None:
        return 'none'
    f = s.get('fellAfterStand')
    return 'last8' if f is None else 'fell2-8' if f >= 2.0 else 'fell<2'


def near(rows, t):
    b = min(rows, key=lambda d: abs(d['t'] - t), default=None)
    return b if b is not None and abs(b['t'] - t) <= HALF else None


def klass(rows, t0, thr=3.6):
    a, e = near(rows, t0), near(rows, t0 + 0.7)
    if a is None or e is None:
        return 'X'
    if e['vW'] < thr:
        return 'W'
    win = [d for d in rows if t0 - HALF <= d['t'] <= t0 + 0.7 + HALF]
    return 'B' if all(d['vW'] >= thr for d in win) else 'D'


recs = []
for seed in seeds:
    d = json.load(open(f'{xdir}/s{seed}.json'))
    summ = {(x['wave'], x['script']): x for x in d['summary']}
    stand = {(x['wave'], x['script']): x for x in d['stand']}
    tx = {}
    for x in d['tx']:
        tx.setdefault(x['wave'], []).append(x)
    for w in sorted({k[0] for k in summ}):
        rec = {'seed': seed, 'wave': w, 'id': f's{seed}w{w}'}
        for arm in ['A0'] + arms:
            sc = drive if arm == 'A0' else f'{drive}:{arm}'
            s = summ.get((w, sc))
            if s is None:
                raise SystemExit(f'missing summary s{seed} w{w} {sc}')
            st = d['steps'].get(f'{w}|{sc}', {})
            s0, s2 = st.get('s0') or {}, st.get('s2') or {}
            o = outcome(s)
            r = {'out': o, 'cue': s.get('cue'), 'pop': s.get('pop'), 'stand': s.get('stand'), 'fas': s.get('fellAfterStand'),
                 'cause': s.get('cause'), 'fell': s.get('fell')}
            if o != 'none':
                sr = stand.get((w, sc))
                r.update({'v0': s0.get('vW'), 'v2': s2.get('vW') if s2.get('at') == 1 else None, 'ff0': s0.get('ff'), 'aoc0': s0.get('aoc'),
                          'ref': sr.get('refusal') if sr else None, 'sea': sr.get('sea') if sr else None})
                # 3.9x's rule (its REGISTRATION C.6): the twin's `tx` rows (trial time) at the stand's trial time `t`.
                r['cls'] = klass(sorted(tx.get(w, []), key=lambda x: x['t']), sr['t']) if sr else None
            rec[arm] = r
        recs.append(rec)

L = []
p = L.append
med = lambda a, n=2: f'{stt.median(a):.{n}f} [{min(a):.{n}f}, {max(a):.{n}f}] (n {len(a)})' if a else '-'
a0c = {o: sum(1 for r in recs if r['A0']['out'] == o) for o in OUTS}
p(f'# 3.9y, `{drive}`: the arms against A0 on the same {len(recs)} waves (seeds {seeds[0]}-{seeds[-1]})\n')
p(f"A0: lasted to 8 s {a0c['last8']}, fell 2-8 s {a0c['fell2-8']}, fell before 2 s {a0c['fell<2']}, no stand {a0c['none']}.\n")
p('| arm | L1: falls < 2 s (A0, line <= half) | lasted to 8 s (A0) | L2: lasting lost (4-5 m/s at A0) | L3: 2-8 s falls on both-stood, net / strict new | trade-off: to no stand from A0 lasting / A0 fall < 2 | pass |')
p('| --- | --- | --- | --- | --- | --- | --- |')
res = {}
for arm in arms:
    f2 = sum(1 for r in recs if r[arm]['out'] == 'fell<2')
    l8 = sum(1 for r in recs if r[arm]['out'] == 'last8')
    lost = [r for r in recs if r['A0']['out'] in ('last8', 'fell2-8') and r[arm]['out'] in ('fell<2', 'none')]
    lost45 = [r for r in lost if r['A0'].get('v0') is not None and 4 <= r['A0']['v0'] < 5]
    both = [r for r in recs if r['A0']['out'] != 'none' and r[arm]['out'] != 'none']
    a28 = sum(1 for r in both if r['A0']['out'] == 'fell2-8')
    m28 = sum(1 for r in both if r[arm]['out'] == 'fell2-8')
    new = [r for r in both if r[arm]['out'] == 'fell2-8' and r['A0']['out'] != 'fell2-8']
    toNoneL = [r for r in recs if r['A0']['out'] in ('last8', 'fell2-8') and r[arm]['out'] == 'none']
    toNoneF = [r for r in recs if r['A0']['out'] == 'fell<2' and r[arm]['out'] == 'none']
    l1 = f2 <= a0c['fell<2'] / 2
    l2 = len(lost) <= 4
    l3 = m28 - a28 <= 0
    res[arm] = {'L1': l1, 'L2': l2, 'L3': l3, 'pass': l1 and l2 and l3, 'f2': f2, 'l8': l8, 'lost': [r['id'] for r in lost],
                'lost45': len(lost45), 'net': m28 - a28, 'strict': len(new), 'new': [(r['id'], r['A0']['out']) for r in new],
                'toNoneL': [r['id'] for r in toNoneL], 'toNoneF': [r['id'] for r in toNoneF], 'both': len(both)}
    p(f"| {arm} | {f2} ({a0c['fell<2']}) {'holds' if l1 else 'fails'} | {l8} ({a0c['last8']}) | {len(lost)} ({len(lost45)}) {'holds' if l2 else 'fails'} | "
      f"{m28} vs {a28} on {len(both)}: net {m28 - a28:+d}, strict {len(new)} {'holds' if l3 else 'fails'} | {len(toNoneL)} / {len(toNoneF)} | {'**PASS**' if res[arm]['pass'] else 'no'} |")
p('')
for arm in arms:
    R = res[arm]
    p(f'## {arm}\n')
    p('Transition table (rows A0, columns the arm):\n')
    p('| A0 \\ arm | ' + ' | '.join(NAMES[o] for o in OUTS) + ' | total |')
    p('| --- |' + ' --- |' * (len(OUTS) + 1))
    for o in OUTS:
        row = [sum(1 for r in recs if r['A0']['out'] == o and r[arm]['out'] == c) for c in OUTS]
        p(f'| {NAMES[o]} | ' + ' | '.join(map(str, row)) + f' | {sum(row)} |')
    col = [sum(1 for r in recs if r[arm]['out'] == c) for c in OUTS]
    p('| total | ' + ' | '.join(map(str, col)) + f' | {sum(col)} |\n')
    p(f"- **L2, lasting stands lost:** {len(R['lost'])}: " + (', '.join(f"{r['id']} (A0 {NAMES[r['A0']['out']]} at {r['A0']['v0']} m/s; arm {NAMES[r[arm]['out']]})" for r in recs if r['id'] in R['lost']) or 'none') + f"; from the 4-5 m/s band {R['lost45']}.")
    p(f"- **L3, new 2-8 s falls (strict {R['strict']}, net {R['net']:+d}):** " + (', '.join(f"{i} ({'lasted to 8 s in A0: a regression' if o == 'last8' else 'fell before 2 s in A0: postponed'}; at {next(r for r in recs if r['id'] == i)[arm]['fas']} s)" for i, o in R['new']) or 'none') + '.')
    p(f"- **Trade-off, to no stand:** from A0 lasting {', '.join(R['toNoneL']) or 'none'}; from A0 falls before 2 s {', '.join(R['toNoneF']) or 'none'}.")
    both = [r for r in recs if r['A0']['out'] != 'none' and r[arm]['out'] != 'none']
    dl = [r[arm]['stand'] - r['A0']['stand'] for r in both]
    p(f"- **Delay** (arm stand less A0's, both stood): median {med(dl)} s; negative on {sum(1 for x in dl if x < -1e-6)}, zero on {sum(1 for x in dl if abs(x) <= 1e-6)}.")
    pv = [(r['A0']['v2'], r[arm]['v2']) for r in both if r['A0'].get('v2') is not None and r[arm].get('v2') is not None]
    p(f"- **Speed at tS 2.0** (paired, both reached it): A0 {med([a for a, _ in pv])}, arm {med([b for _, b in pv])}; arm less A0 {med([b - a for a, b in pv])} m/s.")
    ast = [r for r in recs if r[arm]['out'] != 'none']
    p(f"- **At the stand** (all the arm's stands): speed {med([r[arm]['v0'] for r in ast if r[arm].get('v0') is not None])} m/s; face fraction {med([r[arm]['ff0'] for r in ast if r[arm].get('ff0') is not None])}; "
      f"metres ahead of the crest {med([r[arm]['aoc0'] for r in ast if r[arm].get('aoc0') is not None])}.")
    for grp, sel in (('falls before 2 s', 'fell<2'), ('stands that lasted 2 s', None)):
        g = [r for r in ast if (r[arm]['out'] == sel if sel else r[arm]['out'] in ('last8', 'fell2-8'))]
        cc = {c: sum(1 for r in g if r[arm].get('cls') == c) for c in 'WBDX'}
        p(f"- **3.9x classes at 3.6 m/s, the arm's {grp}** ({len(g)}): W {cc['W']}, B {cc['B']}, D {cc['D']}, X {cc['X']}.")
    for who in ('A0', arm):
        nn = [r for r in recs if r[who]['out'] == 'none']
        np_ = [r for r in nn if r[who]['pop'] is None]
        lp = [r for r in nn if r[who]['pop'] is not None]
        cz = {}
        for r in lp:
            cz[r[who]['cause']] = cz.get(r[who]['cause'], 0) + 1
        p(f"- **No stand split, {who}:** {len(nn)} = gate never opened {len(np_)} + popped but no stand {len(lp)} (causes {cz}).")
    lostp = [r for r in recs if r['A0']['out'] != 'none' and r[arm]['out'] == 'none' and r[arm]['pop'] is not None]
    p(f"- **A0 stands whose arm popped and never stood** ({len(lostp)}): " + ', '.join(f"{r['id']} (A0 {NAMES[r['A0']['out']]}; arm popped {r[arm]['pop'] - r['A0']['pop']:.2f} s after A0, off {r[arm]['fell'] - r[arm]['pop']:.2f} s after its pop, {r[arm]['cause']})" for r in lostp) + '.')
    fu = sum(1 for r in ast if r[arm].get('ref') == 'feet under water')
    p(f"- **'feet under water' at the stand:** {fu} of {len(ast)} (A0 {sum(1 for r in recs if r['A0']['out'] != 'none' and r['A0'].get('ref') == 'feet under water')}).")
    fa = [r for r in recs if r['A0']['out'] == 'fell<2']
    p(f"- **A0's falls before 2 s, wave by wave:** " + ', '.join(f"{r['id']} -> {NAMES[r[arm]['out']]}" + (f" ({r[arm]['fas']} s)" if r[arm]['out'] in ('fell<2', 'fell2-8') else '') for r in fa) + '.\n')
a0s = [r for r in recs if r['A0']['out'] != 'none']
cc = {c: sum(1 for r in a0s if r['A0']['out'] == 'fell<2' and r['A0'].get('cls') == c) for c in 'WBDX'}
p(f"**A0's own falls before 2 s by class:** W {cc['W']}, B {cc['B']}, D {cc['D']}, X {cc['X']}. A0's stand speed {med([r['A0']['v0'] for r in a0s if r['A0'].get('v0') is not None])} m/s.")
passing = [a for a in arms if res[a]['pass']]
if passing:
    best = min(passing, key=lambda a: stt.median([r[a]['stand'] - r['A0']['stand'] for r in recs if r['A0']['out'] != 'none' and r[a]['out'] != 'none'] or [99]))
    p(f'\n**Passing arms:** {", ".join(passing)}; the shortest median delay: **{best}**.')
else:
    p('\n**No arm passes all three lines.**')
open(out, 'w').write('\n'.join(L) + '\n')
json.dump({'res': res, 'recs': recs}, open(out.replace('.md', '.json'), 'w'))
print('\n'.join(L))
