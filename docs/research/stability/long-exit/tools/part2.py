"""3.8i part 2: the exit search's read (REGISTRATION.md amendment 2).

usage: python3 -I part2.py search <p2 dir>            the searches: per case, the restore's exactness, the best ride, and the
                                                       replay plans written to <p2 dir>/replay-s<seed>w<wave>.plans.json
       python3 -I part2.py replay <p2 dir>            the fresh replays: "exists" per case, and what each best plan does

A case is a ride key 'big:s<seed>:w<wave>:<script>'. REL = TURN_AT + TURN_FOR (3.0). Signs toward the steer (the plans'
own). From the replay's rows (3.6w's f and o rows): the lean at the first standing frame after REL with vS < 4 m/s (|bank|),
the run-on H(REL + 0.5) - H(REL) (H the `o` row's heading toward the steer since tS 1.0), vS at REL + 0.5, and over REL to
REL + 1.0 the plan's parts sent (pA rad, pT N m, pL deg, pTa rad: medians of |part| and their signs) and the shares of
frames with the ankle's command at its bound (`aSat`) and the twist's command at its limit (|uT| >= 99.9 N m).
"""
import glob
import json
import math
import os
import statistics as st
import sys
from collections import defaultdict

REL = 3.0
HOLD = 6.0
CHANNELS = ('ankle', 'twist', 'lean', 'twistAsked')
BOUNDS = (0.25, 100.0, 50 * math.pi / 180, 0.87)


def lines(path, kinds):
    for line in open(path):
        if line.startswith(tuple('{"kind":"%s"' % k for k in kinds)):
            yield json.loads(line)


def search(d):
    best = {}
    for p in sorted(glob.glob(f'{d}/s*w*.jsonl')):
        if 'replay' in p:
            continue
        ctl = None
        restores, ctls = [], defaultdict(list)
        per_search = defaultdict(lambda: {'n': 0, 'lasting': 0, 'best': -1e9})
        for o in lines(p, ('control', 'ride', 'ctl', 'restore', 'cost', 'done')):
            k = o['kind']
            if k == 'control':
                ctl = o
            elif k == 'restore':
                restores.append(o)
            elif k == 'ctl':
                ctls[o['script']].append(o)
            elif k == 'ride':
                cid = f"big:s{ctl['seed']}:w{ctl['wave']}:{o['script']}"
                s = per_search[(cid, o['rng'])]
                s['n'] += 1
                s['lasting'] += bool(o['lasts'])
                s['best'] = max(s['best'], o['score'])
                key = (o['score'], -o['n'])
                if cid not in best or key > best[cid][0]:
                    best[cid] = (key, ctl['seed'], ctl['wave'], o, p)
        print(f'== {os.path.basename(p)}: seed {ctl["seed"]} wave {ctl["wave"]}, lambda {ctl["lambda"]}, sigma {ctl["sigma"]}, rides {ctl["rides"]}')
        for script, xs in ctls.items():
            same = sum(1 for x in xs[1:] if x['same'])
            print(f'   control {script}: generations {len(xs)}, restored ones identical to the first {same} of {len(xs) - 1}; '
                  f'the control {"lasts" if xs[0]["lasts"] else "falls at " + str(xs[0]["fellAt"])}')
        bad = [r for r in restores if r.get('missing')]
        print(f'   restores {len(restores)}, with missing values {len(bad)}')
        for (cid, rng), s in sorted(per_search.items()):
            print(f'   search {cid} rng {rng}: {s["n"]} rides, {s["lasting"]} last to the hold; best score {s["best"]:.3f}')
    by = defaultdict(list)
    print('\n== the best ride per case (over its searches)')
    for cid, (key, seed, wave, o, p) in sorted(best.items()):
        print(f'   {cid}: score {o["score"]:.3f} ({"LASTS" if o["lasts"] else "falls at %.2f" % (o["fellAt"] or 0)}), ride {o["n"]} of search rng {o["rng"]};'
              f' lowest reserve after REL {o["lowRel"]}; H at REL {o["hRel"]}, run-on {None if o["hRel5"] is None or o["hRel"] is None else round(o["hRel5"] - o["hRel"], 1)};'
              f' vS at REL+0.5 {o["vRel5"]}; entry |bank| {o["entryBank"]}')
        by[(seed, wave)].append({'tag': f'best:{cid}', 'script': o['script'], 'values': o['values'],
                                 'from': {'file': p, 'rid': f"s{o['search']}:g{o['gen']}:k{o['k']}", 'score': o['score'], 'hash': o['hash'], 'lasts': o['lasts']}})
    for (seed, wave), plans in sorted(by.items()):
        out = f'{d}/replay-s{seed}w{wave}.plans.json'
        json.dump(plans, open(out, 'w'), indent=1)
        print(f'   wrote {out}: {[p["tag"] for p in plans]}')


def describe(rows, side):
    f = [r for r in rows if r['kind'] == 'f' and r.get('at') == 1 and r.get('ph') == 'standing']
    o = {r['tS']: r for r in rows if r['kind'] == 'o'}
    near = lambda t: min(o.values(), key=lambda r: abs(r['tS'] - t)) if o else None
    h1, a, b = near(1.0), near(REL), near(REL + 0.5)
    wrap = lambda d: ((d + 180) % 360) - 180
    H = lambda r: side * wrap(r['hdg'] - h1['hdg'])
    entry = next((r for t, r in sorted(o.items()) if t > REL and r.get('vS', 9) < 4), None)
    win = [r for t, r in sorted(o.items()) if REL - 1e-9 <= t <= REL + 1.0 + 1e-9]
    parts = {}
    for c, name in zip(('pA', 'pT', 'pL', 'pTa'), CHANNELS):
        xs = [r.get(c, 0) or 0 for r in win]
        parts[name] = (st.median([abs(x) for x in xs]) if xs else float('nan'), sum(x > 0 for x in xs), sum(x < 0 for x in xs))
    return {
        'runon': H(b) - H(a) if abs(b['tS'] - (REL + 0.5)) < 0.02 else None,
        'hRel': H(a), 'vS05': b.get('vS') if abs(b['tS'] - (REL + 0.5)) < 0.02 else None,
        'entryBank': abs(entry['bank']) if entry else None, 'entryAt': entry['tS'] if entry else None,
        'aSat': sum(r.get('aSat', 0) for r in win) / max(1, len(win)),
        'twLim': sum(1 for r in win if abs(r.get('uT', 0) or 0) >= 99.9) / max(1, len(win)),
        'parts': parts, 'last': f[-1]['tS'] if f else None,
    }


def strip(rs):
    out = []
    for r in rs:
        if r['kind'] in ('stand', 'f', 'o'):
            r = dict(r)
            r.pop('rid', None)
            out.append(r)
    return out


_cache = {}


def rows_of(path, rid):
    if path not in _cache:
        by = defaultdict(list)
        for o in lines(path, ('stand', 'f', 'o')):
            if 'rid' in o:
                by[o['rid']].append(o)
        _cache[path] = by
    return strip(_cache[path].get(rid, []))


def replay(d):
    print('== the fresh replays (a new process, the sea from its start, no restore)')
    shapes = {}
    for pf in sorted(glob.glob(f'{d}/replay-s*w*.plans.json')):
        plans = json.load(open(pf))
        rp = pf.replace('.plans.json', '.jsonl')
        if not os.path.exists(rp):
            print(f'   {os.path.basename(rp)}: not run')
            continue
        rows = defaultdict(list)
        outs = {}
        for o in lines(rp, ('stand', 'f', 'o', 'replay')):
            if o['kind'] == 'replay':
                outs[o['tag']] = o
            else:
                rows[o.get('rid', 'ctl:' + o.get('script', ''))].append(o)
        for p in plans:
            tag = p['tag']
            o = outs.get(tag)
            if o is None:
                print(f'   {tag}: no replay row')
                continue
            # Identical: the same stand, f and o rows, every field, the `rid` tag left out (3.6x's ident.py rule; the hash
            # carries the tag, so it is not compared).
            same = rows_of(p['from']['file'], p['from']['rid']) == strip(rows.get(tag, []))
            exists = bool(o['lasts']) and same
            side = 1 if p['script'].endswith('left') else -1
            dsc = describe(rows.get(tag, []), side)
            shapes[tag] = (exists, p['values'])
            print(f'   {tag}: replay {"LASTS" if o["lasts"] else "falls at %.2f" % (o["fellAt"] or 0)}; identical to its search ride: {same} -> {"EXISTS" if exists else "no"}')
            print(f'      H at REL {dsc["hRel"]:.1f}, run-on {dsc["runon"]}, vS at REL+0.5 {dsc["vS05"]}, entry below 4 m/s at {dsc["entryAt"]} with |bank| {dsc["entryBank"]};'
                  f' REL to REL+1: ankle at its bound {dsc["aSat"]:.2f}, twist at its limit {dsc["twLim"]:.2f}')
            print('      the plan sent (median |part|, frames + / -): ' + '; '.join(f'{k} {v[0]:.3g} ({v[1]}/{v[2]})' for k, v in dsc['parts'].items()))
            x = [v / BOUNDS[i // 4] for i, v in enumerate(p['values'])]
            print('      the plan (x = value / bound, knots at 0.2, 0.4, 0.6, 0.8 s): ' + ' | '.join(f'{CHANNELS[c]} ' + ' '.join(f'{x[c * 4 + k]:+.2f}' for k in range(4)) for c in range(4)))
    ex = {t: v for t, (e, v) in shapes.items() if e}
    if len(ex) >= 2:
        print('\n== does one shape recur? cosine between the existing plans (x = value / bound)')
        tags = sorted(ex)
        X = {t: [v / BOUNDS[i // 4] for i, v in enumerate(ex[t])] for t in tags}
        cos = lambda a, b: sum(p * q for p, q in zip(a, b)) / max(1e-12, math.sqrt(sum(p * p for p in a) * sum(q * q for q in b)))
        for i, a in enumerate(tags):
            print('   ' + a + ': ' + ' '.join(f'{cos(X[a], X[b]):+.2f}' for b in tags))


if __name__ == '__main__':
    {'search': search, 'replay': replay}[sys.argv[1]](sys.argv[2])
