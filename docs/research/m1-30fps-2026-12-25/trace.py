# Chrome's own trace of a stretch of a ride (long.mjs --trace=...): python3 trace.py <file> [threads|main|tasks|story <ms from> <ms long>]
#   threads: which threads are how busy.  main: what the graphics process' main thread does, by name.  story: everything on the main threads in one stretch.
import json, sys, collections
raw = json.load(open(sys.argv[1])); events = raw['traceEvents'] if isinstance(raw, dict) else raw
what = sys.argv[2] if len(sys.argv) > 2 else 'threads'
names, procs = {}, {}
for e in events:
    if e.get('ph') == 'M' and e['name'] == 'thread_name': names[(e['pid'], e['tid'])] = e['args']['name']
    if e.get('ph') == 'M' and e['name'] == 'process_name': procs[e['pid']] = e['args']['name']
# Begin/end pairs into whole pieces.
spans, open_ = [], collections.defaultdict(list)
for e in sorted((e for e in events if e.get('ph') in 'XBE' and 'ts' in e), key=lambda e: e['ts']):
    key = (e['pid'], e['tid'])
    if e['ph'] == 'X': spans.append((e['ts'], e.get('dur', 0), key, e['name'], e.get('args', {}), e.get('cat', '')))
    elif e['ph'] == 'B': open_[key].append(e)
    elif open_[key]:
        b = open_[key].pop(); spans.append((b['ts'], e['ts'] - b['ts'], key, b['name'], b.get('args', {}), b.get('cat', '')))
spans.sort(key=lambda s: (s[0], -s[1])); t0 = min(s[0] for s in spans); t1 = max(s[0] + s[1] for s in spans); total = (t1 - t0) / 1000
label = lambda key: f"{procs.get(key[0], '?')}/{names.get(key, key[1])}"
# Own time: a piece's length without the pieces inside it.
def own(list_):
    out, stack = [], []
    for s in list_:
        while stack and stack[-1][0] + stack[-1][1] <= s[0]: stack.pop()
        if stack: out[stack[-1][2]][1] -= s[1]
        out.append([s, s[1], len(stack)]); stack.append((s[0], s[1], len(out) - 1))
    return out
by = collections.defaultdict(list)
for s in spans: by[s[2]].append(s)
if what == 'threads':
    print(f'{total:.0f} ms')
    for key, v in sorted(by.items(), key=lambda kv: -sum(o[0][1] for o in own(kv[1]) if o[2] == 0))[:16]:
        busy = sum(o[0][1] for o in own(v) if o[2] == 0) / 1000; print(f'{100 * busy / total:5.1f} %  {busy:8.1f} ms  {len(v):7} pieces  {label(key)}')
else:
    main = [k for k in by if names.get(k) == 'CrGpuMain'][0]
    if what in ('main', 'tasks'):
        key = main if len(sys.argv) < 4 else next(k for k in by if sys.argv[3] in label(k)); acc = collections.defaultdict(lambda: [0, 0, 0])
        for s, mine, depth in own(by[key]):
            a = acc[s[3] if what == 'main' else (s[3] + ' ' + str(s[4].get('src_func') or s[4].get('src') or '')[:60])]; a[0] += 1; a[1] += mine / 1000; a[2] += s[1] / 1000
        print(label(key), f'{total:.0f} ms'); print('  count   own ms  whole ms  name')
        for name, (n, mine, whole) in sorted(acc.items(), key=lambda kv: -kv[1][1])[:45]: print(f'{n:7} {mine:8.1f} {whole:9.1f}  {name}')
    else:
        a, b = float(sys.argv[3]) * 1000 + t0, float(sys.argv[4]) * 1000
        least = float(sys.argv[5]) if len(sys.argv) > 5 else .15
        keep = [k for k in by if names.get(k) in ('CrGpuMain', 'CrRendererMain', 'VizCompositorThread') or 'edicatedWorker' in str(names.get(k))]
        for s in spans:
            if s[2] in keep and a <= s[0] < a + b and s[1] / 1000 >= least:
                depth = 0; print(f"{(s[0] - t0) / 1000:9.2f} {s[1] / 1000:7.2f}  {label(s[2])[-28:]:<28} {s[3]} {json.dumps(s[4])[:150] if s[4] else ''}")
