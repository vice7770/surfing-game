"""The board's own yaw against the turn the body's lean demands (g tan(lean)/v_W, integrated), per 0.25 s window from
placement, the held-line bots, p50 over bots standing through the window. + toward the turn up the face."""
import json, sys, math
sys.path.insert(0, sys.argv[1])
import held as H
g = 9.81
root, arms = sys.argv[2], sys.argv[3:]
W = ((0, 0.25), (0.25, 0.5), (0.5, 0.75), (0.75, 1.0))
for arm in arms:
    res = {}
    for seed in (1, 2, 3):
        doc = json.load(open(f'{root}/{arm}/today_s{seed}.json'))
        for l in H.lines_of(doc):
            b = l['bot']; rows = l['rows']; s = b['samples']; d = l['meta']['dir']
            key = (b['psi'], 'Compress' if b.get('compress') else 'tall')
            out = []
            for a, z in W:
                idx = [i for i, x in enumerate(s) if a - 1e-6 <= x['t'] <= z + 1e-6]
                if not idx or not all(s[i]['riding'] for i in idx):
                    out.append(None); continue
                obs = H.wrapd(rows[idx[-1]]['hdg'] - rows[idx[0]]['hdg']) * d
                pred = 0.0
                for i in idx[:-1]:
                    r = rows[i]
                    pred += g * math.tan(math.radians(r['reach'])) / max(r['vW'], 0.5) * (s[i + 1]['t'] - s[i]['t']) * 57.2958
                out.append((obs, pred))
            res.setdefault(key, []).append(out)
    print(f'### {arm}: own yaw / the lean\'s demand, deg per window (bots standing through it)')
    for key, v in sorted(res.items()):
        cells = []
        for w in range(4):
            o = [x[w][0] for x in v if x[w] is not None]
            p = [x[w][1] for x in v if x[w] is not None]
            cells.append(f'{H.q(o, .5):+.1f} / {H.q(p, .5):+.1f} ({len(o)})' if o else '-')
        print(f'ψ {key[0]} {key[1]} | ' + ' | '.join(cells))
