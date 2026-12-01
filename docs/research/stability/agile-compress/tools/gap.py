"""3.8b: the stance gap through the steer: medians of ask, bank, rail (o rows, deg, toward the steer) and achieved depth
yd (m), per 0.25 s window, on the 36 turns per stance. usage: gap.py <run dir>"""
import json, statistics as st, sys
run = sys.argv[1]
for stance in ['none', 'compress', 'crouch']:
    row = []
    for win in [(1.25, 1.5), (1.5, 1.75), (1.75, 2.0), (2.0, 2.25), (2.25, 2.5)]:
        v = {k: [] for k in ['ask', 'bank', 'rail', 'yd']}
        for s in (1, 2, 3):
            for l in open(f'{run}/big_s{s}.jsonl'):
                if not l.startswith('{"kind":"o"'): continue
                r = json.loads(l); sc = r['script']
                if not sc.startswith(stance + ':') or sc.endswith('straight') or not (win[0] <= r['tS'] < win[1]): continue
                sg = 1 if sc.endswith('left') else -1
                for k in v:
                    if k in r: v[k].append(r[k] * (1 if k == 'yd' else sg))
        row.append(f"{win[0]:.2f}-{win[1]:.2f}: ask {st.median(v['ask']):.0f} bank {st.median(v['bank']):.1f} rail {st.median(v['rail']):.1f} yd {st.median(v['yd']):.2f}")
    print(stance, ' | '.join(row))
