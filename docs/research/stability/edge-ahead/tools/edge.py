"""3.8e: how often, when and how much the edge acted, per stance (the o rows' edOn, edR, edM, edC; Big seeds 1-3).

usage: [END=2.0] python3 -I edge.py <run dir>
Per stance (deep turns, left and right): rides stood; rides on which the edge acted (edOn = 1 on any standing frame);
the first tS it came on (median, q10-q90); its time on while the stick is held (s, median over the rides it acted on);
how many times it came on per ride (episodes); the largest cut (deg); the cut at tS END (deg); the predicted roll and
moment toward the steer when it first came on (medians); and the falls after the release (balance, END < fellAt < END +
1.5) among the rides it acted on and the rest.
"""
import json, os, sys, collections, statistics as st
END = float(os.environ.get('END', '2.0'))
run = sys.argv[1]
L = {r['id']: r for r in map(json.loads, open(f'{run}/rides.jsonl'))}
R = collections.defaultdict(list)
for s in (1, 2, 3):
    for l in open(f'{run}/big_s{s}.jsonl'):
        if not l.startswith('{"kind":"o"'): continue
        x = json.loads(l)
        if 'script' not in x: continue
        p = x['script'].split(':')
        if len(p) != 2 or p[1] not in ('left', 'right'): continue
        R[f'big:s{s}:w{x["wave"]}:{x["script"]}'].append(x)
q = lambda v, f: sorted(v)[min(len(v) - 1, int(f * len(v)))] if v else None
med = lambda v: round(st.median(v), 3) if v else None
for stance in ('none', 'compress', 'crouch'):
    ks = [k for k in R if k.split(':')[3] == stance and k in L and L[k]['stood']]
    if not ks: continue
    acted, first, on_t, eps, mx, atend, r0, m0 = [], [], [], [], [], [], [], []
    fa = [0, 0]; fn = [0, 0]
    for k in ks:
        rows = R[k]
        on = [x for x in rows if x.get('edOn') == 1]
        r = L[k]
        after = r['fell'] and r['cause'] == 'balance' and END < r['fellAt'] < END + 1.5
        upAtEnd = not (r['fell'] and r['fellAt'] <= END)
        if on:
            acted.append(k); first.append(on[0]['tS']); r0.append(on[0]['edR']); m0.append(on[0]['edM'])
            on_t.append(len(on) / 60)
            e = 0; prev = 0
            for x in rows:
                if x.get('edOn') == 1 and prev == 0: e += 1
                prev = x.get('edOn', 0)
            eps.append(e)
            mx.append(max(x.get('edC', 0) for x in rows))
            a = next((x for x in rows if abs(x['tS'] - END) < 0.009), None)
            if a is not None: atend.append(a.get('edC', 0))
            if upAtEnd: fa[0] += after; fa[1] += 1
        elif upAtEnd:
            fn[0] += after; fn[1] += 1
    print(f'{stance}: {len(ks)} rides; the edge acted on {len(acted)}; first on at tS {med(first)} ({q(first, .1)}-{q(first, .9)}); '
          f'time on {med(on_t)} s; episodes median {med(eps)} (max {max(eps) if eps else None}); largest cut {med(mx)} deg (max {max(mx) if mx else None}); '
          f'cut at {END} {med(atend)} deg; at first on: roll {med(r0)} deg, moment {med(m0)} N m; '
          f'falls after the release: acted {fa[0]}/{fa[1]}, not {fn[0]}/{fn[1]}')
