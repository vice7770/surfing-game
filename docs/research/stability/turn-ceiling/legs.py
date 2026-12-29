"""The push of the legs, one line a run: against the same turn without a push (T 0). python3 legs.py <legs.jsonl> …"""
import json, sys
import numpy as np
runs = {}
for name in sys.argv[1:]:
    for line in open(name):
        r = json.loads(line); runs.setdefault((r['v0'], r['ask'], r['mode'], r['T']), []).append(r)
print('speed stick mode T | pull before, best 0.1 s (at), best 0.3 s | path pull best 0.3 s | seconds over +0.1 g | way round against no push after 0.5 / 1 / 2 s | lean before, most, least | press most | load most | knees most | reserve least | up s')
for (v, a, m, T), rows in runs.items():
    base = runs.get((v, a, m, '0')) or rows
    get = lambda rr, k: np.array([r[k] for r in rr])
    p = get(rows, 'pull'); b = get(rows, 'bend'); t = get(rows, 't'); before = get(base, 'pull').mean() if T != '0' else p.mean()
    ma = lambda x, n: np.convolve(x, np.ones(n) / n, 'valid') if len(x) >= n else np.array([np.nan])
    b6 = ma(p, 6); b18 = ma(p, 18); c18 = ma(b, 18)
    diff = lambda s: (rows[min(len(rows), int(s * 60)) - 1]['turned'] - base[min(len(base), int(s * 60)) - 1]['turned']) if len(rows) >= s * 60 - 1 and len(base) >= s * 60 - 1 else float('nan')
    print(f"{v:5} {a:4} {m:5}{T:>5} | {before:5.2f} {np.nanmax(b6):5.2f} ({t[int(np.nanargmax(b6)) + 3] if len(b6) > 3 else 0:4.2f}) {np.nanmax(b18):5.2f} | {np.nanmax(c18):5.2f} | {np.sum(ma(p, 6) > before + 0.1) / 60:4.2f} | {diff(.5):6.1f} {diff(1):6.1f} {diff(2):6.1f} | {rows[0]['lean']:5.1f} {get(rows,'lean').max():5.1f} {get(rows,'lean').min():6.1f} | {1000 * np.abs(get(rows,'press')).max():4.0f} | {get(rows,'load').max():4.2f} | {get(rows,'knees').max():4.2f} | {get(rows,'reserve').min():4.2f} | {t[-1]:4.2f}")
