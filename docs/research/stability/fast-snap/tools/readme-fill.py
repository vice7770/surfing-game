#!/usr/bin/env python3
"""3.9r phase 1: the README's face and catch tables and figures, from the pipeline's outputs (`phase1.sh`).
  python3 -I readme-fill.py <out dir> [a README holding @@NAME@@ marks to fill]      prints every value
"""
import json, re, statistics, sys
O = sys.argv[1].rstrip('/') + '/'
L = lambda n: [json.loads(l) for l in open(O + n)]
def med(xs):
    xs = [x for x in xs if x is not None]
    return statistics.median(xs) if xs else None
def f(x, n=1):
    return '—' if x is None else f'{x:.{n}f}'.replace('-', '−')
fell2 = lambda i: i.get('fellAfter') is not None and i['fellAfter'] <= (i.get('hold') if i.get('hold') is not None else 1.0) + 2.0
binof = lambda v: '<6' if v < 6 else '6–8' if v < 8 else '8–10' if v < 10 else '10–12' if v < 12 else '12+'
d2, d3 = L('d2-snaps.jsonl'), L('d3-snaps.jsonl')
water = lambda i: 'kinematic' if i['file'].split('/')[-1].startswith('k-') else "today's"
arm = lambda i: i['file'].split('/')[-1].split('-')[1]
a0 = [i for i in d2 if arm(i) == 'A0']
V = {}
def table2():
    out = ['| Water | Bot | Speed at the press | Snaps | Turned at +0.5 s | at +1.0 s | Reach 45° / 90° in 1.0 s | Peak turn rate (median; most) | Lean from the water\'s normal at the press, +0.5 s, +1.0 s | At the crest within 1.0 s | Fall within 2 s of the release |', '|' + ' --- |' * 11]
    for w in ("today's", 'kinematic'):
        for kind in ('top', 'cut', 'slinesnap', 'sline'):
            g0 = [i for i in a0 if water(i) == w and i['name'] == kind]
            bins = [b for b in ('<6', '6–8', '8–10', '10–12', '12+') if any(binof(i['v0']) == b for i in g0)] if kind in ('top', 'cut') else []
            for b in bins + ['all']:
                g = g0 if b == 'all' else [i for i in g0 if binof(i['v0']) == b]
                if not g: continue
                name = {'top': '`top`', 'cut': '`cut`', 'slinesnap': '`slinesnap`', 'sline': 'plain S-line turn back (no Snap)'}[kind]
                out.append(f"| {w} | {name} | {'all' if b == 'all' else b + ' m/s'} ({f(med([i['v0'] for i in g]))}) | {len(g)} | {f(med([i['h05'] for i in g]))}° | {f(med([i['h10'] for i in g]))}° | {sum(1 for i in g if i['t45'] is not None and i['t45'] <= 1.0)} / {sum(1 for i in g if i['t90'] is not None and i['t90'] <= 1.0)} | {f(med([i['peakRate'] for i in g]), 0)}; {f(max((i['peakRate'] for i in g if i['peakRate'] is not None), default=None), 0)} °/s | {f(med([i.get('leanW0') for i in g]))}°, {f(med([i.get('leanW05') for i in g]))}°, {f(med([i.get('leanW10') for i in g]))}° | {sum(1 for i in g if (i.get('shMax10') or 0) >= 0.95)} | {sum(1 for i in g if fell2(i))} of {len(g)} |")
    return '\n'.join(out)
def table3():
    out = ['| Arm | Script | Speed at the press | Snaps | Lean at the press | Turned at +0.5 s | at +1.0 s | Reach 45° in 1.0 s | The lean passes zero | Peak turn rate, and when | Swing back | Fall within 2 s of the release |', '|' + ' --- |' * 12]
    for a in ('A0', 'A1'):
        for name in ('hisway:slinesnap', 'hisway:sline'):
            g0 = [i for i in d3 if i['file'].startswith(a + '/') and i['name'] == name]
            for b in [b for b in ('<6', '6–8', '8–10', '10–12', '12+') if any(binof(i['v0']) == b for i in g0)] + ['all']:
                g = g0 if b == 'all' else [i for i in g0 if binof(i['v0']) == b]
                if not g: continue
                cr = [i['cross'] for i in g]
                out.append(f"| {a} | {'Snap in place of the turn back' if name.endswith('snap') else 'the plain turn back'} | {'all' if b == 'all' else b + ' m/s'} ({f(med([i['v0'] for i in g]))}) | {len(g)} | {f(med([i['bank0'] for i in g]))}° | {f(med([i['h05'] for i in g]))}° | {f(med([i['h10'] for i in g]))}° | {sum(1 for i in g if i['t45'] is not None and i['t45'] <= 1.0)} | {f(med(cr), 2)} s ({sum(1 for c in cr if c is None)} never) | {f(med([i['peakRate'] for i in g]), 0)} °/s at +{f(med([i['tPeakRate'] for i in g]), 2)} s | {f(med([i['back'] for i in g]))}° | {sum(1 for i in g if fell2(i))} of {len(g)} |")
    return '\n'.join(out)
tw = [i for i in a0 if water(i) == "today's"]
top, cut = [i for i in tw if i['name'] == 'top'], [i for i in tw if i['name'] == 'cut']
s3 = [i for i in d3 if i['file'].startswith('A0/') and i['name'].endswith('slinesnap')]
V['TOP05'], V['CUT05'] = f(med([i['h05'] for i in top])), f(med([i['h05'] for i in cut]))
V['D3H10'] = f(med([i['h10'] for i in s3]))
kinds = lambda g: ', '.join(f"{sum(1 for i in g if i['name'] == k)} `{k}`" for k in ('top', 'cut', 'slinesnap'))
V['D2RIDES'] = f"{len([i for i in a0 if i['name'] != 'sline'])} snaps on A0 ({kinds([i for i in a0 if water(i) == chr(116) + 'oday' + chr(39) + 's'])} on today's water; {kinds([i for i in a0 if water(i) == 'kinematic'])} on kinematic)"
V['D3RIDES'] = f"{len(s3)} snaps per arm ({len([i for i in d3 if i['file'].startswith('A0/') and i['name'].endswith(':sline')])} plain turn backs beside them)"
V['D2TABLE'], V['D3TABLE'] = table2(), table3()
both = top + cut
V['LW0'] = f(med([i.get('leanW0') for i in both]))
V['TOPLW05'], V['CUTLW05'] = f(med([i.get('leanW05') for i in top])), f(med([i.get('leanW05') for i in cut]))
V['TOPLW10'], V['CUTLW10'] = f(med([i.get('leanW10') for i in top])), f(med([i.get('leanW10') for i in cut]))
V['TOPCREST'] = f"{sum(1 for i in top if (i.get('shMax10') or 0) >= 0.95)} of {len(top)}"
allsn = [i for i in a0 if i['name'] in ('top', 'cut', 'slinesnap')] + s3
rev = [i for i in allsn if i['name'].endswith('slinesnap') and (i.get('bank0') or 0) < -5]
cr = [i['cross'] for i in rev]
V['REVN'], V['REVCROSS'], V['REVCROSSN'], V['REVNEVER'] = str(len(rev)), f(med(cr), 2), str(sum(1 for c in cr if c is not None)), str(sum(1 for c in cr if c is None))
V['R2FACE'] = f"On the face: {f(med([i['back'] for i in top]))}° (`top`), {f(med([i['back'] for i in cut]))}° (`cut`); from a catch {f(med([i['back'] for i in s3]))}°"
d2sn = [i for i in a0 if i['name'] in ('top', 'cut', 'slinesnap')]
V['S1FACE'] = f"D2: {sum(1 for i in d2sn if fell2(i))} of {len(d2sn)} snaps. D3: {sum(1 for i in s3 if fell2(i))} of {len(s3)}."
V['_extra'] = {'d2 h05 range top': (min(i['h05'] for i in top if i['h05'] is not None), max(i['h05'] for i in top if i['h05'] is not None)), 'cut': (min(i['h05'] for i in cut if i['h05'] is not None), max(i['h05'] for i in cut if i['h05'] is not None)),
               'd2 max h10 top/cut': (max((i['h10'] for i in top if i['h10'] is not None), default=None), max((i['h10'] for i in cut if i['h10'] is not None), default=None)),
               'any t45<=1 in d2 A0 snaps': sum(1 for i in d2sn if i['t45'] is not None and i['t45'] <= 1.0), 'any t90<=1': sum(1 for i in d2sn if i['t90'] is not None and i['t90'] <= 1.0),
               'd3 t45<=1': sum(1 for i in s3 if i['t45'] is not None and i['t45'] <= 1.0), 'd3 n': len(s3), 'd3 v0': [round(i['v0'], 1) for i in s3], 'd3 h10': [None if i['h10'] is None else round(i['h10']) for i in s3],
               'kin top h05/h10': (f(med([i['h05'] for i in a0 if water(i) == 'kinematic' and i['name'] == 'top'])), f(med([i['h10'] for i in a0 if water(i) == 'kinematic' and i['name'] == 'top']))),
               'kin cut h05/h10': (f(med([i['h05'] for i in a0 if water(i) == 'kinematic' and i['name'] == 'cut'])), f(med([i['h10'] for i in a0 if water(i) == 'kinematic' and i['name'] == 'cut']))),
               'finStall snaps top/cut today': (sum(1 for i in top if any((x or 0) > 0 for x in i['finStall'])), sum(1 for i in cut if any((x or 0) > 0 for x in i['finStall'])))}
# The controls and the predictions, from the pipeline's own files.
ctl = open(O + 'controls.md').read().split('\n')
def tally(prefix, pat):
    a = b = rows = 0
    for line in ctl:
        if line.startswith(prefix):
            m = re.search(pat, line)
            if m:
                a += int(m.group(1)); b += int(m.group(2))
                r = re.search(r'\((\d+) rows', line)
                rows += int(r.group(1)) if r else 0
    return a, b, rows
a, b, rows = tally('control 2', r': (\d+) of (\d+) ')
V['CONTROL2'] = f"{a} of {b} (kind, wave) groups of the plain S-line's `f` and `s` rows equal 3.9q's byte for byte, seeds 1–5, both arms ({rows:,} rows)."
a3, b3, rows3 = tally('control 3, seed', r': (\d+) of (\d+) snap rides')
af, bf, _ = tally('control 3, ', r': (\d+) of (\d+) snap bots')
V['CONTROL3'] = f"D3: {a3} of {b3} snap rides equal their plain twin until the press (both arms, {rows3:,} rows). D2: {af} of {bf} snap bots."
face = {}
for line in ctl:
    m = re.match(r'A1 against A0, (\S+)\.sn\.jsonl, (\w+): (\d+) of (\d+) bots', line)
    if m:
        face[(m.group(1)[0], m.group(2))] = (int(m.group(3)), int(m.group(4)))
snaps_eq = sum(v[0] for k, v in face.items() if k[1] in ('top', 'cut', 'slinesnap'))
snaps_n = sum(v[1] for k, v in face.items() if k[1] in ('top', 'cut', 'slinesnap'))
plain_eq = sum(v[0] for k, v in face.items() if k[1] == 'sline')
plain_n = sum(v[1] for k, v in face.items() if k[1] == 'sline')
c3 = [line for line in ctl if line.startswith('A1 against A0, seed') and 'the snap rides' in line]
ge = sum(int(re.search(r': (\d+) of (\d+)', l).group(1)) for l in c3)
gn = sum(int(re.search(r': (\d+) of (\d+)', l).group(2)) for l in c3)
diffs = [l.split('; ', 1)[1] for l in c3 if '; ' in l]
V['CONTROL6FACE'] = (f"On D2 (seed 1, both waters) A1's rows equal A0's on {snaps_eq} of {snaps_n} snap bots (`top`, `cut`, `slinesnap`) and on {plain_eq} of {plain_n} plain S-line bots: A1's option acts on the plain turn back, not under Snap. "
                     f"On D3 {ge} of {gn} (kind, wave) groups of the snap script's rows are equal" + (f"; where they differ: {'; '.join(diffs)}." if diffs else '.'))
pred = [l for l in open(O + 'predictions.md').read().split('\n') if l.startswith('| P')]
holds = [l.split('|')[1].strip() for l in pred if l.split('|')[2].strip() == 'holds']
fails = [l.split('|')[1].strip() for l in pred if l.split('|')[2].strip() == 'fails']
mixed = [f"{l.split('|')[1].strip()} ({l.split('|')[2].strip()})" for l in pred if l.split('|')[2].strip() not in ('holds', 'fails')]
V['PREDSUMMARY'] = f"Hold: {', '.join(holds)}. Fail: {', '.join(fails)}. Other: {', '.join(mixed)}."
if len(sys.argv) > 2:
    s = open(sys.argv[2]).read()
    for k, v in V.items():
        if k.startswith('_'): continue
        assert s.count(f'@@{k}@@') >= 1, k
        s = s.replace(f'@@{k}@@', v)
    open(sys.argv[2], 'w').write(s)
    print('left:', sorted(set(re.findall(r'@@(\w+)@@', s))))
for k, v in V.items():
    print(k, ':', v if not isinstance(v, str) or len(v) < 300 else '\n' + v)
