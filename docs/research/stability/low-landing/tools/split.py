"""split.py <arms.jsonl> <another build's rows of the same sea, with the twin> <to> [hands=plain]: one sea of `arms.ts` as the stability report's own files, one folder an arm (`<to>/<arm>/<name>`),
so that `../../slow-square/tools/cut.py` and `read.py` and the report itself read them. A script `crouch:left:plain:low` becomes `crouch:left` in `low`, `crouch:left:e2plain:low` becomes `crouch:left` in `low.e2plain`.
The twin, the unridden board that tells a wave's fault from the surfer's, is taken from the other file: no surfer pushes the water there."""
import json, os, sys
A, T, B = sys.argv[1:4]; HANDS = sys.argv[4].split(',') if len(sys.argv) > 4 else None
name = os.path.basename(A); L = open(A).read().split('\n')
assert '"kind":"done"' in L[-2], 'not finished'
twin = [l for l in open(T).read().split('\n') if l.startswith('{"kind":"tw"')]
built = [l for l in L if l.startswith('{"kind":"built"')]
rows = [json.loads(l) for l in L if l.startswith(('{"kind":"f"', '{"kind":"mark"', '{"kind":"summary"'))]
arms = {}
for d in rows:
    s, w, h, a = d['script'].split(':')
    if HANDS and h not in HANDS: continue
    d['script'] = f'{s}:{w}'
    arms.setdefault(a if h == 'plain' else f'{a}.{h}', []).append(d)
control = json.loads(L[0])
for a, R in arms.items():
    os.makedirs(f'{B}/{a}', exist_ok=True)
    with open(f'{B}/{a}/{name}', 'w') as out:
        control['scripts'] = [*dict.fromkeys(d['script'] for d in R), 'twin']
        out.write(json.dumps(control, separators=(',', ':')) + '\n')
        for l in built: out.write(l + '\n')
        for d in R: out.write(json.dumps(d, separators=(',', ':')) + '\n')
        for l in twin: out.write(l + '\n')
        out.write(L[-2] + '\n')
print(name, {a: len({(d['wave'], d['script']) for d in R if d['kind'] == 'summary' and d['stand'] is not None}) for a, R in arms.items()})
