"""3.8a: a run (counterfactual or fix) against today, on the Big rides, per stance.

usage: compare.py <run dir> [today dir]   (today: runs/today36z, i.e. 3.6z's switch-on rows = 3.6j's off physics)
Labels: the report's own cause rule (stability-report.mjs --mode full --only big --reuse), run here if rides.jsonl is
missing. H: heading change toward the steer, tS 1.0 -> 2.5, from the o row's hdg on standing frames within 0.009 s.
Paired H: rides up at tS 2.5 in both. Rule 9's first three lines for Compress and Crouch: balance falls <= 9; paired H
median >= 0; no ride lasting today (5 s) falls.
"""
import json
import math
import os
import statistics as st
import subprocess
import sys

sys.path.insert(0, __file__.rsplit('/', 1)[0])
from load import load_set

A = '/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad/38d'
EXTRA = os.environ.get('EXTRA', '&cueLater=on&plantFloor=6&flows=three')


def labels(run):
    run = os.path.abspath(run)
    p = f'{run}/rides.jsonl'
    if not os.path.exists(p):
        subprocess.run(['node', f'{A}/bin/stability-report.mjs', '--mode', 'full', '--only', 'big', '--reuse', '--out', run, '--extra', EXTRA],
                       cwd=run, capture_output=True, text=True)
    return {json.loads(l)['id']: json.loads(l) for l in open(p)}


def heading(rides):
    out = {}
    for (seed, script, wave), fr in rides.items():
        s = [x for x in fr if x.get('at') == 1 and x.get('ph') == 'standing']
        a = next((x for x in s if abs(x['tS'] - 1.0) < 0.009), None)
        b = next((x for x in s if abs(x['tS'] - 2.5) < 0.009), None)
        if a is None or b is None or 'hdg' not in a or 'hdg' not in b:
            continue
        sign = 1 if script.endswith(':left') else -1 if script.endswith(':right') else 0
        d = ((b['hdg'] - a['hdg'] + 180) % 360) - 180
        out[f'big:s{seed}:w{wave}:{script}'] = sign * d
    return out


def swing(rides):
    out = {}
    for (seed, script, wave), fr in rides.items():
        s = [x for x in fr if x.get('at') == 1 and x.get('ph') == 'standing']
        ts = [x['tS'] for x in s]
        ys = [x.get('yaw', 0) for x in s]
        vals = []
        for i, t in enumerate(ts):
            if 1.0 - 1e-9 <= t <= 2.0 + 1e-9:
                w = [ys[j] for j in range(max(0, i - 8), min(len(ts), i + 9)) if abs(ts[j] - t) <= 0.125 + 1e-9]
                vals.append(ys[i] - sum(w) / len(w))
        if len(vals) > 20:
            out[f'big:s{seed}:w{wave}:{script}'] = st.pstdev(vals)
    return out


def summarize(run, today):
    run, today = os.path.abspath(run), os.path.abspath(today)
    L, T = labels(run), labels(today)
    rr, _, ctl = load_set(run)
    rt, _, _ = load_set(today)
    H, HT = heading(rr), heading(rt)
    SW, SWT = swing(rr), swing(rt)
    knobs = {k: v for k, v in (ctl.get(1) or ctl.get(2) or ctl.get(3) or {}).get('knobs', {}).items()}
    print(f'# {os.path.basename(run)} against today (knobs {knobs})\n')
    print('| rides | n | balance | inside steer / after | wave | whitewater | lasts | lasts today -> falls (balance) | paired H median (n; up/down) | H median | swing median, paired ratio (n) |')
    print('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |')
    res = {}
    for stance, ways in (('none', ('left', 'right')), ('compress', ('left', 'right')), ('crouch', ('left', 'right')),
                         ('none', ('straight',)), ('compress', ('straight',)), ('crouch', ('straight',))):
        ids = [k for k, v in L.items() if v['script'].split(':')[0] == stance and v['script'].split(':')[1] in ways and v['stood']]
        idsT = [k for k, v in T.items() if v['script'].split(':')[0] == stance and v['script'].split(':')[1] in ways and v['stood']]
        bal = [k for k in ids if L[k]['fell'] and L[k]['cause'] == 'balance']
        ins = [k for k in bal if L[k]['fellAt'] <= 2.0 + 1e-9]
        wave = sum(1 for k in ids if L[k]['fell'] and L[k]['cause'] == 'wave')
        ww = sum(1 for k in ids if L[k]['fell'] and L[k]['cause'] == 'whitewater')
        lasts = sum(1 for k in ids if not L[k]['fell'] and not L[k]['cut'])
        lost = [k for k in idsT if not T[k]['fell'] and not T[k]['cut'] and k in L and L[k]['fell']]
        lostb = [k for k in lost if L[k]['cause'] == 'balance']
        pairs = [H[k] - HT[k] for k in ids if k in H and k in HT]
        hm = st.median(pairs) if pairs else None
        hh = [H[k] for k in ids if k in H]
        sw = [SW[k] for k in ids if k in SW]
        swr = [SW[k] / SWT[k] for k in ids if k in SW and k in SWT and SWT[k] > 0]
        balT = sum(1 for k in idsT if T[k]['fell'] and T[k]['cause'] == 'balance')
        insT = sum(1 for k in idsT if T[k]['fell'] and T[k]['cause'] == 'balance' and T[k]['fellAt'] <= 2.0 + 1e-9)
        name = f"{stance}:{'turns' if len(ways) == 2 else 'straight'}"
        res[name] = dict(n=len(ids), bal=len(bal), ins=len(ins), lasts=lasts, lost=lost, hm=hm, npairs=len(pairs))
        print(f"| {name} | {len(ids)} | {len(bal)} (today {balT}) | {len(ins)} / {len(bal) - len(ins)} (today {insT} / {balT - insT}) | {wave} | {ww} | {lasts} | {len(lost)} ({len(lostb)}){': ' + ', '.join(x.replace('big:', '') for x in lost) if lost else ''} | "
              f"{hm if hm is None else round(hm, 2)} ({len(pairs)}; {sum(1 for p in pairs if p > 0)}/{sum(1 for p in pairs if p < 0)}) | {round(st.median(hh), 2) if hh else None} | "
              f"{round(st.median(sw), 1) if sw else None}, {round(st.median(swr), 2) if swr else None} ({len(swr)}) |")
    print()
    for s in ('compress:turns', 'crouch:turns'):
        r = res[s]
        l1 = r['bal'] <= 9
        l2 = r['hm'] is not None and r['hm'] >= 0
        l3 = len(r['lost']) == 0
        print(f'rule 9 lines, {s}: 1 falls {r["bal"]} <= 9 {"PASS" if l1 else "miss"}; 2 paired H median {None if r["hm"] is None else round(r["hm"], 2)} >= 0 {"PASS" if l2 else "miss"}; 3 lasting rides lost {len(r["lost"])} {"PASS" if l3 else "miss"}')
    t = res['none:turns']['bal']
    c, k = res['compress:turns']['bal'], res['crouch:turns']['bal']
    print(f'\norder: tall {t}, Compress {c}, Crouch {k}: {"lower at most tall (reverses)" if c <= t and k <= t else "lower falls more"}')
    return res


if __name__ == '__main__':
    summarize(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else f'{A}/runs/today36z')
