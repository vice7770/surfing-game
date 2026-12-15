"""3.9x phase 1: the tables, from stand.py's records. Usage: python3 -I tables.py <records json>  (prints markdown)"""
import json, statistics, sys
from collections import Counter

R = json.load(open(sys.argv[1]))
S = R['stands']
SC = ('hisway', 'compress:straight', 'none:straight')


def med(xs):
    xs = [x for x in xs if x is not None]
    return (round(statistics.median(xs), 2), len(xs)) if xs else (None, 0)


def fm(m):
    return '–' if m[0] is None else f'{m[0]} ({m[1]})'


def g(r, x, k):
    return (r.get(f'@{x}') or {}).get(k)


def P(*a):
    print(*a)


P('## Counts by script\n')
P('| script | stood | falls < 2 s | lasting | rides without a stand |')
P('| --- | --- | --- | --- | --- |')
for s in SC:
    xs = [r for r in S if r['script'] == s]
    P(f"| `{s}` | {len(xs)} | {sum(r['early'] for r in xs)} | {sum(not r['early'] for r in xs)} | {sum(1 for n in R['nostand'] if n['script'] == s)} |")

P('\n## Classes (twin test), falls before tS 2.0 and lasting stands\n')
P('| script | group | threshold | W | B | D | X | W share | B share |')
P('| --- | --- | --- | --- | --- | --- | --- | --- | --- |')
for s in SC:
    for grp, sel in (('falls', True), ('lasting', False)):
        xs = [r for r in S if r['script'] == s and r['early'] == sel]
        for thr in ('3.0', '3.6', '4.2'):
            c = Counter(r['cls'][thr] for r in xs)
            n = len(xs) or 1
            P(f"| `{s}` | {grp} | {thr} | {c['W']} | {c['B']} | {c['D']} | {c['X']} | {c['W']/n:.2f} | {c['B']/n:.2f} |")

P('\n## The reading (§4.4, `hisway`)\n')
xs = [r for r in S if r['script'] == 'hisway' and r['early']]
for thr in ('3.0', '3.6', '4.2'):
    c = Counter(r['cls'][thr] for r in xs)
    n = len(xs)
    rd = 'mostly the catch' if c['W'] * 3 >= 2 * n else 'mostly the balance' if c['B'] * 3 >= 2 * n else 'both'
    P(f"- threshold {thr} m/s: W {c['W']}, B {c['B']}, D {c['D']}, X {c['X']} of {n}; W share {c['W']/n:.2f}, B share {c['B']/n:.2f}: **{rd}**")

P('\n## Twin coverage\n')
for s in SC:
    xs = [r for r in S if r['script'] == s and r['early']]
    P(f"- `{s}`: falls whose twin has a row on every step from the stand to +1.0 s: {sum(r['twinFull'] for r in xs)} of {len(xs)}")

P('\n## The X stands: the twin\'s last row\n')
for r in sorted((r for r in S if r['cls']['3.6'] == 'X'), key=lambda r: (r['script'], r['seed'], r['wave'])):
    P(f"- `{r['script']}` s{r['seed']}w{r['wave']} ({'fall' if r['early'] else 'lasting'}): last twin row {r['twinLast']}")

P('\n## Every fall before tS 2.0 (`hisway`, then the others)\n')
P('| script | seed/wave | vW stand | aoc stand | fall tS | test | lim | side | roll | nose up (deg) | rail at fall | twin vW 0 / 0.7 / 1.0 | twin aoc 0 / 0.7 | twin passed at 0.7 | twin min 0–0.7 | class 3.0/3.6/4.2 | B first | W sub | tail stand | refusal |')
P('| ' + ' | '.join(['---'] * 20) + ' |')
for s in SC:
    for r in sorted((r for r in S if r['script'] == s and r['early']), key=lambda r: (r['seed'], r['wave'])):
        tw = r['twin']
        tv = ' / '.join('–' if tw.get(k) is None else f"{tw[k]['vW']:.2f}" for k in ('0', '0.7', '1.0'))
        ta = ' / '.join('–' if tw.get(k) is None or tw[k]['aoc'] is None else f"{tw[k]['aoc']:.1f}" for k in ('0', '0.7'))
        pas = '–' if tw.get('0.7') is None else ('yes' if tw['0.7']['passed'] else 'no')
        nu = r.get('noseUp')
        P(f"| `{s}` | s{r['seed']}w{r['wave']} | {g(r,0,'vW')} | {g(r,0,'aoc')} | {r['fall']} | {r.get('ft')} | {r.get('lim')} | {r.get('side')} | {r.get('roll')} | {'–' if nu is None else round(nu,1)} | {r.get('railFall')} | {tv} | {ta} | {pas} | {r['twinMin07']} | {r['cls']['3.0']}/{r['cls']['3.6']}/{r['cls']['4.2']} | {r.get('bsub')} | {r.get('wsub')} | {g(r,0,'tail')} | {r['refusal']} |")

P('\n## Medians at tS 0, 0.25, 0.5, 1.0 (`hisway`; falls by class at 3.6, and lasting)\n')
groups = [('falls W', lambda r: r['early'] and r['cls']['3.6'] == 'W'), ('falls B', lambda r: r['early'] and r['cls']['3.6'] == 'B'),
          ('falls D', lambda r: r['early'] and r['cls']['3.6'] == 'D'), ('falls X', lambda r: r['early'] and r['cls']['3.6'] == 'X'),
          ('all falls', lambda r: r['early']), ('lasting', lambda r: not r['early'])]
keys = ('vW', 'aoc', 'ff', 'slope', 'pitch', 'rail', 'tail', 'nose', 'kSp')
P('| group | at | ' + ' | '.join(keys) + ' |')
P('| ' + ' | '.join(['---'] * (len(keys) + 2)) + ' |')
for name, f in groups:
    xs = [r for r in S if r['script'] == 'hisway' and f(r)]
    if not xs:
        continue
    for x in (0, 0.25, 0.5, 1.0):
        P(f"| {name} | {x} | " + ' | '.join(fm(med([g(r, x, k) for r in xs])) for k in keys) + ' |')

P('\n## The stand itself (`hisway`)\n')
for name, f in groups:
    xs = [r for r in S if r['script'] == 'hisway' and f(r)]
    if not xs:
        continue
    P(f"- {name}: cue→stand {fm(med([r['cueToStand'] for r in xs]))} s, pop→stand {fm(med([r['popToStand'] for r in xs]))} s, landingPeak {fm(med([r['lp'] for r in xs]))}, frontShare {fm(med([r['fs'] for r in xs]))}, refusals {dict(Counter(r['refusal'] for r in xs))}")

P('\n## The balance (`hisway`)\n')
for name, f in groups:
    xs = [r for r in S if r['script'] == 'hisway' and f(r)]
    if not xs:
        continue
    loop = sum(1 for r in xs if r['loopSign'])
    w = [[ww['max'] for ww in r['loopWins']] for r in xs]
    P(f"- {name} ({len(xs)}): lowest reserve {fm(med([r.get('resMin') for r in xs]))} at tS {fm(med([r.get('resMinAt') for r in xs]))}; "
      f"kSp at 0 {fm(med([g(r,0,'kSp') for r in xs]))} against vW {fm(med([g(r,0,'vW') for r in xs]))} (design row max(kSp, 6)); "
      f"3.5v's sign {loop} of {len(xs)}; max |aRaw| deg by window {[fm(med([x[i] if len(x) > i else None for x in w])) for i in range(3)]}; "
      f"rail p-p by window {[fm(med([r['loopWins'][i]['railPP'] if len(r['loopWins']) > i else None for r in xs])) for i in range(3)]}")

P('\n## Within B and W (`hisway`, 3.6 m/s)\n')
for c in ('B', 'D', 'W', 'X'):
    xs = [r for r in S if r['script'] == 'hisway' and r['early'] and r['cls']['3.6'] == c]
    if not xs:
        continue
    P(f"- {c} ({len(xs)}): what goes first {dict(Counter(r['bsub'] for r in xs))}; sensitivity (rail/pitch thresholds) "
      + '; '.join(f"{k} {dict(Counter(r['bsubSens'][k] for r in xs))}" for k in xs[0]['bsubSens'])
      + f"; 3.5z's subclasses {dict(Counter(r['wsub'] for r in xs))}; tail at the stand {fm(med([g(r,0,'tail') for r in xs]))} m; fall test {dict(Counter(r.get('ft') for r in xs))}; lim {dict(Counter(r.get('lim') for r in xs))}; roll {dict(Counter(r.get('roll') for r in xs))}")

P('\n## Speed bands at the stand\n')
P('| script | band (m/s) | falls < 2 s | lasting | fall rate |')
P('| --- | --- | --- | --- | --- |')
for s in SC:
    for lo, hi, lab in ((-1, 2, '< 2'), (2, 3, '2–3'), (3, 4, '3–4'), (4, 5, '4–5'), (5, 99, '≥ 5')):
        xs = [r for r in S if r['script'] == s and g(r, 0, 'vW') is not None and lo <= g(r, 0, 'vW') < hi]
        f = sum(r['early'] for r in xs)
        P(f"| `{s}` | {lab} | {f} | {len(xs) - f} | {'–' if not xs else f'{f/len(xs):.2f}'} |")

P('\n## Compress and the trim, paired on the same waves\n')
by = {(r['seed'], r['wave'], r['script']): r for r in S}
for a, b, name in (('compress:straight', 'none:straight', 'Compress alone'), ('hisway', 'compress:straight', 'the trim on top')):
    pairs = [(by[(k[0], k[1], a)], by[(k[0], k[1], b)]) for k in by if k[2] == a and (k[0], k[1], b) in by]
    fa = lambda r: r['fall'] if r['fall'] is not None else 8.0
    d = [fa(x) - fa(y) for x, y in pairs]
    early = [(x, y) for x, y in pairs if x['early'] or y['early']]
    de = [fa(x) - fa(y) for x, y in early]
    P(f"- **{name}** (`{a}` − `{b}`), {len(pairs)} waves stood on both: falls < 2 s {sum(x['early'] for x, _ in pairs)} against {sum(y['early'] for _, y in pairs)}; "
      f"on the {len(early)} waves where either falls < 2 s: paired fall time (censored at 8 s) median {fm(med(de))} s, later {sum(v > 0.0001 for v in de)}, sooner {sum(v < -0.0001 for v in de)}, same {sum(abs(v) <= 0.0001 for v in de)}; "
      f"rescued (falls < 2 s on `{b}`, lasting on `{a}`) {sum(1 for x, y in early if y['early'] and not x['early'])}, lost {sum(1 for x, y in early if x['early'] and not y['early'])}; all pairs median {fm(med(d))} s")
    P('  - ' + '; '.join(f"s{x['seed']}w{x['wave']} {x['fall']} vs {y['fall']}" for x, y in sorted(early, key=lambda p: (p[0]['seed'], p[0]['wave']))))

P('\n## Where the rider stands (§5), every stand\n')
for s in SC:
    xs = [r for r in S if r['script'] == s]
    for name, f in (('falls', True), ('lasting', False)):
        ys = [r for r in xs if r['early'] == f]
        P(f"- `{s}` {name} ({len(ys)}): metres ahead of the crest at the stand {fm(med([g(r,0,'aoc') for r in ys]))}, range {min((g(r,0,'aoc') for r in ys if g(r,0,'aoc') is not None), default=None)}–{max((g(r,0,'aoc') for r in ys if g(r,0,'aoc') is not None), default=None)}; vW {fm(med([g(r,0,'vW') for r in ys]))} m/s; face fraction {fm(med([g(r,0,'ff') for r in ys]))}")

P('\n## Fall timing against Compress (from 0.2 s)\n')
for s in SC:
    xs = [r for r in S if r['script'] == s and r['early']]
    P(f"- `{s}`: before 0.2 s {sum(r['fall'] < 0.2 for r in xs)}, from 0.2 s {sum(r['fall'] >= 0.2 for r in xs)}; fall times median {fm(med([r['fall'] for r in xs]))} s")

P('\n## R2: one twin per wave, and the same start for every script\n')
T = R['twins']
P(f"- waves with a twin: {len(T)}; waves with more than one twin: {sum(t['nTwin'] != 1 for t in T)}")
P(f"- waves where every script's cue time equals the twin's: {sum(all(v == t['twinCue'] for v in t['cues'].values()) for t in T)} of {len(T)}")
P(f"- waves where the three scripts pop at the same time: {sum(len(set(t['pops'].values())) == 1 for t in T)}; stand at the same time: {sum(len(set(t['stands'].values())) == 1 for t in T)} of {len(T)}")
bad = [t for t in T if not all(v == t['twinCue'] for v in t['cues'].values()) or len(set(t['stands'].values())) != 1]
for t in bad:
    P(f"  - differs: s{t['seed']}w{t['wave']} twin cue {t['twinCue']}, cues {t['cues']}, pops {t['pops']}, stands {t['stands']}")
