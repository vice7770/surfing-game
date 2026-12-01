"""3.8a: one table over every counterfactual run, against today (runs/today, else runs/today36z).

usage: cftable.py name=dir[:EXTRA] ...
"""
import contextlib
import io
import os
import sys

sys.path.insert(0, __file__.rsplit('/', 1)[0])
import compare  # noqa: E402

A = '/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/7f68bd0b-0784-4918-a0d6-f8978afbced6/scratchpad/38a'
today = f'{A}/runs/today' if os.path.exists(f'{A}/runs/today/rides.jsonl') else f'{A}/runs/today36z'
rows = []
for arg in sys.argv[1:]:
    name, _, rest = arg.partition('=')
    d, _, extra = rest.partition(':')
    if extra:
        compare.EXTRA = extra
    else:
        compare.EXTRA = '&cueLater=on&plantFloor=6&flows=three'
    buf = io.StringIO()
    with contextlib.redirect_stdout(buf):
        res = compare.summarize(d, today)
    rows.append((name, res))
print(f'today = {os.path.basename(today)}\n')
print('| run | tall: balance (inside/after), lasts | Compress: balance (inside/after), lasts, lost | Crouch: balance (inside/after), lasts, lost | paired H median: tall / Compress / Crouch (pairs) | straight balance falls: tall / Compress / Crouch | order |')
print('| --- | --- | --- | --- | --- | --- | --- |')
for name, r in rows:
    t, c, k = r['none:turns'], r['compress:turns'], r['crouch:turns']
    f = lambda x: f"{x['bal']} ({x['ins']}/{x['bal'] - x['ins']}), {x['lasts']}"
    h = lambda x: 'n/a' if x['hm'] is None else f"{x['hm']:+.2f}"
    order = 'reverses' if c['bal'] <= t['bal'] and k['bal'] <= t['bal'] else 'lower falls more'
    print(f"| {name} | {f(t)} | {f(c)}, {len(c['lost'])} | {f(k)}, {len(k['lost'])} | {h(t)} / {h(c)} / {h(k)} ({t['npairs']}/{c['npairs']}/{k['npairs']}) | "
          f"{r['none:straight']['bal']} / {r['compress:straight']['bal']} / {r['crouch:straight']['bal']} | {order} |")
