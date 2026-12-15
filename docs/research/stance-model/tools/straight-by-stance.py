# Reader for the stance-model design (reads saved rows only; runs no game).
# 3.9x's straight rides on the full ride address (+fastRail=on), normal against Compress.
# Usage: python3 -I straight-by-stance.py <scratch>/39x/runs/on
# The stands per drive (109) are 3.9z's count (rider-water README 2.1); this reader counts frames only.
# Window: standing frames with 1.0 <= tS <= 3.0 s. Medians over all frames of all rides of a script.
import json, os, sys, statistics as st, collections
d = sys.argv[1]
want = {'none:straight', 'compress:straight', 'hisway'}
acc = collections.defaultdict(lambda: collections.defaultdict(list))
for name in sorted(os.listdir(d)):
    if not name.endswith('.jsonl'): continue
    with open(os.path.join(d, name)) as f:
        for l in f:
            k = l[9:11]
            if k not in ('f"', 'w"', 'b"', 'o"'): continue
            r = json.loads(l)
            s = r.get('script')
            if s not in want: continue
            t = r.get('tS')
            if t is None or t < 1.0 or t > 3.0: continue
            a = acc[s]
            if r['kind'] == 'f':
                if r.get('ph') != 'standing': continue
                a['vW'].append(r['vW']); a['res'].append(r['res']); a['mg'].append(r['mg']); a['kn'].append(r['kn']); a['gr'].append(r['gr'])
            elif r['kind'] == 'w':
                a['cH'].append(r['cH']); a['lr'].append(r['lr']); a['lh'].append(r['lh']); a['lLen'].append(r['lLen']); a['kt'].append(r['kt'])
            elif r['kind'] == 'o':
                a['dep'].append(r['dep']); a['hip'].append(r['hip'])
            elif r['kind'] == 'b':
                for key in ('Fleg', 'Fbod', 'Fhd'):
                    v = r.get(key)
                    if isinstance(v, list): a[key].append((v[0] ** 2 + v[1] ** 2 + v[2] ** 2) ** 0.5)
m = lambda v: round(st.median(v), 3) if v else None
p = lambda v, q: round(sorted(v)[int(q * (len(v) - 1))], 3) if v else None
for s in sorted(acc):
    a = acc[s]
    print(s, 'standing frames=%d' % len(a['vW']))
    print('   vW med', m(a['vW']), '| reserve med', m(a['res']), 'p10', p(a['res'], 0.1), 'min', min(a['res']) if a['res'] else None,
          '| margin med', m(a['mg']), '| knee med', m(a['kn']), '| grip med', m(a['gr']))
    print('   cH (capture height, m) med', m(a['cH']), '| leg rest lr med', m(a['lr']), '| lh med', m(a['lh']), '| lLen med', m(a['lLen']), '| knee travel kt med', m(a['kt']),
          '| o.dep med', m(a['dep']), '| o.hip med', m(a['hip']))
    print('   |Fleg| N med', m(a['Fleg']), 'p90', p(a['Fleg'], 0.9), '| |Fbod| med', m(a['Fbod']), 'p90', p(a['Fbod'], 0.9), '| |Fhd| med', m(a['Fhd']), 'p90', p(a['Fhd'], 0.9))
