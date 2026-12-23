"""cut.py <from> <to>: the rides of stability-ride.ts that were held longer than the report's (`HOLD=8 MARK=5`), cut to what the same rides held to the mark write.
Nothing of a ride depends on how long it will be held; `read.py ... same` checks that against order 10's rows. Only rides that are done are cut."""
import glob, json, os, sys
A, B = sys.argv[1:3]
os.makedirs(B, exist_ok=True)
for f in sorted(glob.glob(f'{A}/*.jsonl')):
    L = open(f).read().split('\n')
    if f.endswith('rides.jsonl') or not any('"kind":"done"' in l for l in L[-2:]): continue
    over = {}; last = {}
    with open(f'{B}/{os.path.basename(f)}', 'w') as out:
        for l in L[:-1]:
            if l.startswith('{"kind":"mark"'): d = json.loads(l); over[d.get('wave'), d.get('script')] = True; continue
            if l.startswith('{"kind":"f"'):
                d = json.loads(l); k = (d.get('wave'), d.get('script'))
                if k in over: continue
                last[k] = d['at']
            elif l.startswith('{"kind":"control"'): l = l.replace('"hold":8,', '"hold":5,')
            elif l.startswith('{"kind":"summary"'):
                d = json.loads(l); k = (None, None) if d['mode'] == 'tw' else (d['wave'], d['script'])
                if k in over and last[k]: d.update(fell=None, fellAfterStand=None, cause=None); l = json.dumps(d, separators=(',', ':'))
            out.write(l + '\n')
