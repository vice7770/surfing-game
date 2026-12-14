"""3.9y R2 and R3 (REGISTRATION.md §C.7, §C.8), from the raw rows of one pass.

R2: one twin per wave; every script's summary `cue` equals the twin's; every arm's `pr` rows before its pop equal the
twin's `pr` row at the same t on vW, pit, sl, ff, aoc, td, pc (and A0's too, through its pop).
R3: every arm's pop is at or after its own cue (the player's cue); its `g` row is its pop frame and meets the arm's
condition on its own values; earlier rows meeting the condition are listed (the bench also needs `seenBehind`).
Usage: python3 -I r23.py <rows dir> <drives, comma> <arm suffixes, comma> <seed> ...
"""
import json, sys

d, drives, arms, seeds = sys.argv[1], sys.argv[2].split(','), sys.argv[3].split(','), sys.argv[4:]
KEYS = ('vW', 'pit', 'sl', 'ff', 'aoc', 'td', 'pc')
ok2 = ok3 = True
n_cmp = n_pop = n_early = 0
early = []
for seed in seeds:
    pr, summ = {}, {}
    with open(f'{d}/big_s{seed}.jsonl') as fh:
        for line in fh:
            if line.startswith('{"kind":"pr"'):
                x = json.loads(line)
                pr.setdefault((x['wave'], x['script']), {})[round(x['t'] * 60)] = x
            elif line.startswith('{"kind":"summary"'):
                x = json.loads(line)
                if (x['wave'], x['script']) in summ:
                    print(f'R2 FAIL s{seed} w{x["wave"]}: two summaries for {x["script"]}')
                    ok2 = False
                summ[(x['wave'], x['script'])] = x
    waves = sorted({w for w, _ in summ})
    for w in waves:
        tw = summ.get((w, 'twin'))
        if tw is None:
            print(f'R2 FAIL s{seed} w{w}: no twin')
            ok2 = False
            continue
        twin = pr.get((w, 'twin'), {})
        for drv in drives:
            for arm in ['A0'] + arms:
                sc = drv if arm == 'A0' else f'{drv}:{arm}'
                s = summ.get((w, sc))
                if s is None:
                    continue
                if s.get('cue') != tw.get('cue'):
                    print(f'R2 FAIL s{seed} w{w} {sc}: cue {s.get("cue")} vs twin {tw.get("cue")}')
                    ok2 = False
                rows = pr.get((w, sc), {})
                for k, x in rows.items():
                    y = twin.get(k)
                    if y is None:
                        continue  # the twin stops being stepped (crest passed) before a riding board can
                    n_cmp += 1
                    if any(x[q] != y[q] for q in KEYS):
                        print(f'R2 FAIL s{seed} w{w} {sc} t {x["t"]}: ' + ', '.join(f'{q} {x[q]} vs {y[q]}' for q in KEYS if x[q] != y[q]))
                        ok2 = False
                if arm == 'A0':
                    continue
                g = [x for x in rows.values() if x['g'] == 1]
                pop = s.get('pop')
                if pop is None:
                    if g:
                        print(f'R3 FAIL s{seed} w{w} {sc}: a g row but no pop')
                        ok3 = False
                    continue
                n_pop += 1
                if len(g) != 1 or abs(g[0]['t'] - pop) > 1e-3:
                    print(f'R3 FAIL s{seed} w{w} {sc}: g rows {len(g)} pop {pop}')
                    ok3 = False
                    continue
                cue = s.get('cue')
                if cue is None or pop < cue - 1e-6:
                    print(f'R3 FAIL s{seed} w{w} {sc}: pop {pop} before the cue {cue}')
                    ok3 = False
                if arm.startswith('cue'):
                    X = float(arm[3:])
                    meets = lambda x: x['td'] == 1 and x['vW'] is not None and x['vW'] >= X
                else:
                    P = float(arm[4:])
                    meets = lambda x: x['pc'] == 1 and x['pit'] is not None and x['pit'] <= -P
                # values are rounded in the rows (vW to 3 places, pit to 3), so allow the rounding at the edge
                if not meets(g[0]) and not (arm.startswith('cue') and g[0]['td'] == 1 and g[0]['vW'] >= X - 5e-4) and not (arm.startswith('drop') and g[0]['pc'] == 1 and g[0]['pit'] <= -P + 5e-4):
                    print(f'R3 FAIL s{seed} w{w} {sc}: the pop frame does not meet the gate: {g[0]}')
                    ok3 = False
                for x in rows.values():
                    if x['t'] < pop - 1e-6 and meets(x):
                        n_early += 1
                        early.append(f's{seed}w{w} {sc} t {x["t"]} (pop {pop})')
print(f'R2: {"PASS" if ok2 else "FAIL"} ({n_cmp} pr rows compared with the twin)')
print(f'R3: {"PASS" if ok3 else "FAIL"} ({n_pop} arm pops checked); earlier rows meeting the gate: {n_early}')
for e in early[:40]:
    print('   ', e)
