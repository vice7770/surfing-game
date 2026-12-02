"""Coordinator's own turn reading for 3.8g (from my three_e.py): per stance, the rides up at HEND in the arm, the same lean
without the key (NOKEY) and braced (BR); H by HEND (hdg tS 1.0 -> HEND, world, toward the steer); arm - nokey and arm - braced,
median and mean; the five fastest by NOKEY, by name, with each run's H and fate (balance fall time or lasts)."""
import json, sys, os, statistics as st
arm, nokey, br = sys.argv[1:4]; HEND = float(os.environ.get('HEND', 2.5))
wrap = lambda d: (d + 180) % 360 - 180
def load(d):
    L = {r['id']: r for r in map(json.loads, open(d + '/rides.jsonl'))}; Hd = {}
    for s in (1, 2, 3):
        for l in open(f'{d}/big_s{s}.jsonl'):
            if not l.startswith('{"kind":"o"'): continue
            x = json.loads(l)
            if 'rid' in x: continue
            for t in (1.0, HEND):
                if abs(x['tS'] - t) < 0.009: Hd.setdefault(f"big:s{s}:w{x['wave']}:{x['script']}", {})[t] = x['hdg']
    return L, Hd
D = {n: load(d) for n, d in (('arm', arm), ('nokey', nokey), ('br', br))}
up = lambda r: r['stood'] and (not r['fell'] or r['fellAt'] > HEND) and not r.get('cut')
def h(n, k):
    g = 1 if k.endswith('left') else -1; v = D[n][1][k]; return g * wrap(v[HEND] - v[1.0])
fate = lambda n, k: (f"{D[n][0][k]['cause']}@{D[n][0][k]['fellAt']:.2f}" if D[n][0][k]['fell'] else 'lasts')
for stance in ('compress', 'crouch'):
    ids = [k for k in D['br'][0] if k.startswith('big:') and k.split(':')[3] == stance and k.split(':')[4] in ('left', 'right')]
    common = [k for k in ids if all(k in D[n][0] and up(D[n][0][k]) and 1.0 in D[n][1].get(k, {}) and HEND in D[n][1].get(k, {}) for n in D)]
    a = [h('arm', k) - h('nokey', k) for k in common]; b = [h('arm', k) - h('br', k) for k in common]
    print(f'{stance}: {len(common)} rides up at {HEND} in all three | arm - nokey median {st.median(a):+.2f} mean {st.mean(a):+.2f} | arm - braced median {st.median(b):+.2f} mean {st.mean(b):+.2f}')
    top = sorted(common, key=lambda k: -h('nokey', k))[:5]
    m = lambda n: st.mean(h(n, k) for k in top)
    print(f'   five fastest by nokey: arm {m("arm"):.1f} nokey {m("nokey"):.1f} braced {m("br"):.1f}; arm further than braced {sum(1 for k in top if h("arm", k) > h("br", k))} of 5')
    for k in top: print(f'     {k:28s} arm {h("arm", k):5.1f} ({fate("arm", k):14s}) nokey {h("nokey", k):5.1f} ({fate("nokey", k):14s}) braced {h("br", k):5.1f} ({fate("br", k)})')
