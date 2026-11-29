#!/usr/bin/env python3
"""3.6x: the replays' identities and outcomes (README §0.5, §0.8). For each replay file <scratch>/36x/replay/s<seed>w<wave>.jsonl:
each best plan's replay against its search ride (`ident.py ride`), the no-plan control against 3.6j's off rows (`ident.py
ctl`), and the replay's outcome against the case's target and guard (`results/cases.json`).

    python3 -I replays.py <scratch>
"""
import glob, json, os, subprocess, sys
S = sys.argv[1]; H = os.path.dirname(os.path.abspath(__file__))
C = {c['id']: c for c in json.load(open(f'{H}/results/cases.json'))['cases']}
print('| case | replay against the search ride | the no-plan control against 3.6j | replay: lasts / H at 2.5 (target) / V at 2.5 (guard) | exists |')
print('| --- | --- | --- | --- | --- |')
for p in sorted(glob.glob(f'{S}/36x/replay/s*w*.plans.json')):
    out = p.replace('.plans.json', '.jsonl')
    if not os.path.exists(out) or '"kind":"done"' not in open(out).read(): continue
    rep = {o['tag']: o for o in map(json.loads, (l for l in open(out) if l.startswith('{"kind":"replay"')))}
    for plan in json.load(open(p)):
        cid = plan['tag'][5:]; c = C[cid]
        a = subprocess.run(['python3', '-I', f'{H}/ident.py', 'ride', out, plan['tag'], plan['from']['file'], plan['from']['rid']], capture_output=True, text=True).stdout.strip()
        b = subprocess.run(['python3', '-I', f'{H}/ident.py', 'ctl', out, f"{S}/36j/scr/off/big_s{c['seed']}.jsonl", str(c['wave']), c['script']], capture_output=True, text=True).stdout.strip()
        r = rep[plan['tag']]
        ok = r['lasts'] and r['h25'] is not None and r['h25'] >= c['target'] and r['v25'] is not None and r['v25'] >= c['guard'] and a.startswith('identical')
        print(f"| `{cid}` | {a} | {b} | {r['lasts']} / {r['h25'] if r['h25'] is None else round(r['h25'], 1)} ({c['target']:.1f}) / {r['v25']} ({c['guard']:.2f}) | {'**yes**' if ok else 'no'} |")
