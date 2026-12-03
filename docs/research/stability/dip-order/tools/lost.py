"""3.8q (3.8n's, copied unchanged): 3.8n: each bench ride an arm loses against braced (line 3), with both rides' state at a few times: H toward the steer from
tS 1.0, the board's roll and the body's bank toward the steer, the legs' depth (o.yd), vS, and the lowest reserve (f.res) and
its time. usage: python3 -I lost.py <bench dir> <arm> [times, default 1.5,2.0,2.25,2.5]"""
import json, os, sys
d, arm = sys.argv[1], sys.argv[2]
TS = [float(x) for x in (sys.argv[3] if len(sys.argv) > 3 else '1.5,2.0,2.25,2.5').split(',')]
G = 'med' if d.rstrip('/').endswith('m8') else 'big'
def labels(a):
    return {json.loads(l)['id']: json.loads(l) for l in open(f'{d}/{a}/rides.jsonl')}
def rows(a, k):
    s, w, script = k.split(':')[1][1:], k.split(':')[2][1:], ':'.join(k.split(':')[3:])
    out = {}
    for line in open(f'{d}/{a}/{G}_s{s}.jsonl'):
        if line.startswith(('{"kind":"o"', '{"kind":"f"')) and f'"script":"{script}"' in line and f'"wave":{w},' in line:
            r = json.loads(line)
            if r['script'] == script and str(r['wave']) == w:
                out.setdefault(round(r['tS'] * 60), {}).update(r)
    return out
lasts = lambda r: r['stood'] and not r['fell'] and not r.get('cut')
B, A = labels('braced'), labels(arm)
for k in sorted(k for k in B if lasts(B[k]) and k in A and A[k]['stood'] and A[k]['fell']):
    print(f'- {k}: braced lasts (lowest {B[k]["lowest"]}), {arm} {A[k]["cause"]} at {A[k]["fellAt"]:.2f} (lowest {A[k]["lowest"]})')
    side = 1 if k.endswith('left') else -1
    for a in ('braced', arm):
        rs = rows(a, k)
        h0 = rs.get(60, {}).get('hdg')
        parts = []
        for t in TS:
            r = rs.get(round(t * 60))
            if not r or 'hdg' not in r or h0 is None:
                parts.append(f'{t:.2f} off'); continue
            parts.append(f"{t:.2f}: H {side * ((r['hdg'] - h0 + 180) % 360 - 180):5.1f} roll {side * r['roll']:5.1f} bank {side * r['bank']:5.1f} legs {r['yd']:.2f} vS {r['vS']:.2f}")
        res = [(r['res'], n) for n, r in rs.items() if r.get('res') is not None]
        lo = min(res) if res else (float('nan'), 0)
        print(f'    {a:7s}: ' + ' | '.join(parts) + f' | lowest reserve {lo[0]:.3f} at {lo[1] / 60:.2f}')
