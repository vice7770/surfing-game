"""3.9y: the orchestration's note 2, read on each drive. For every ride that fell 2-8 s after its stand: the median
speed through the water (`f.vW`) over the attached steps with tS in [fall - 0.6, fall - 0.3], against its speed at
tS 2.0; the cause; and when the fall comes. Streams the raw rows; only `f` and `summary` lines are parsed.
Usage: python3 -I stalls.py <rows dir> <drive> [seeds 1-20]"""
import json, statistics as st, sys
d, drive = sys.argv[1], sys.argv[2]
seeds = [int(s) for s in sys.argv[3:]] or list(range(1, 21))
scripts = [drive] + [f'{drive}:{a}' for a in ('cue4.0', 'cue4.4', 'cue5.0', 'drop8')]
res = {s: [] for s in scripts}
for seed in seeds:
    summ, f = {}, {}
    with open(f'{d}/big_s{seed}.jsonl') as fh:
        for line in fh:
            if line.startswith('{"kind":"summary"'):
                x = json.loads(line)
                if x['script'] in res:
                    summ[(x['wave'], x['script'])] = x
            elif line.startswith('{"kind":"f",'):
                x = json.loads(line)
                if x['script'] in res and x.get('at') == 1:
                    f.setdefault((x['wave'], x['script']), []).append((x['tS'], x['vW']))
    for k, s in summ.items():
        fa = s.get('fellAfterStand')
        if s.get('stand') is None or fa is None or fa < 2.0:
            continue
        rows = f.get(k, [])
        win = [v for t, v in rows if fa - 0.6 - 1e-6 <= t <= fa - 0.3 + 1e-6]
        at2 = [v for t, v in rows if abs(t - 2.0) <= 1 / 120 + 1e-9]
        res[k[1]].append({'id': f's{seed}w{k[0]}', 'fa': fa, 'vpre': st.median(win) if win else None, 'v2': at2[0] if at2 else None, 'cause': s.get('cause')})
allf = sum(len(v) for v in res.values())
mid = sum(1 for v in res.values() for r in v if 5.0 <= r['fa'] <= 7.5)
print(f'{drive}: {allf} falls at 2-8 s over the five scripts; at 5.0-7.5 s: {mid}; at exactly 8.0: ' + ', '.join(f"{s} {r['id']}" for s, v in res.items() for r in v if abs(r['fa'] - 8.0) < 1e-6))
for s, v in res.items():
    pre = [r['vpre'] for r in v if r['vpre'] is not None]
    v2 = [r['v2'] for r in v if r['v2'] is not None]
    cz = {}
    for r in v:
        cz[r['cause']] = cz.get(r['cause'], 0) + 1
    print(f"  {s}: n {len(v)}; vW 0.3-0.6 s before the fall median {st.median(pre):.2f} (max {max(pre):.2f}); under 6 m/s {sum(1 for x in pre if x < 6)}; at tS 2.0 median {st.median(v2):.2f}; causes {cz}; fall time median {st.median([r['fa'] for r in v]):.2f}")
