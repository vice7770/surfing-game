"""table-rides.py <folder with the runs> "<words>=<name>" …: one line of the README's table for each run: who stood, how long the wave holds the rides (up9.py), the wave there (one-line.py) and its crest from above (read-bend.py)."""
import json, re, subprocess, sys
import os
HERE = os.path.dirname(os.path.abspath(__file__)); folder = sys.argv[1]
def run(tool, *a): return subprocess.run([sys.executable, f'{HERE}/{tool}', *a], capture_output=True, text=True).stdout
print('| Pool | Stood | Rides | Down by 5 s | Still up at 9 s | Held, s: quarter, middle, three quarters | Crest, m/s | Height, m | Face at 2, 6, 10 m | White along the line, m/s; angle | Crest from above: most ahead, most behind, m |')
print('|---|---|---|---|---|---|---|---|---|---|---|')
for a in sys.argv[2:]:
    words, name = a.split('='); ride, face = f'{folder}/{name}.json', f'{folder}/{name}.face.json'
    up = run('up9.py', ride); m = re.search(r'stood (\d+) of (\d+).*?(\d+) rides \| down by 2 s\s+(\d+) % \| by 5 s\s+(\d+) % \| still up at 9 s\s+(\d+) % \| held\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)', up, re.S)
    if not m: print(f'| {words} | not there |'); continue
    skip = '0' if name.startswith(('c-pool', 'canyon', 'c-canyon')) else '20'
    one = run('one-line.py', face, f'skip={skip}').strip().split('\n')[-1]; n = [x.strip() for x in one.split('|')]
    sl = n[0].split()[-3:]; v = (re.findall(r'[\d.]+', n[2] if len(n) > 2 else '') + ['?'] * 3)[:3]
    b = re.search(r'line over 50 m ([+\-][\d.]+) m, most behind ([+\-]?[\d.]+)', run('read-bend.py', face, f'skip={skip}'))
    d = json.load(open(ride)); C = {k: i for i, k in enumerate(d['columns'])}
    mid = lambda k: (lambda w: sorted(w)[len(w) // 2])([x[C[k]] for r in d['rides'] if r['stand'] is not None for x in r['rows'] if x[0] >= r['stand'] and x[C[k]] is not None])
    print(f"| {words} | {m[1]} of {m[2]} | {m[3]} | {m[5]} % | {m[6]} % | {m[7]}, {m[8]}, {m[9]} | {mid('crest'):.1f} | {mid('height'):.2f} | {sl[0]}, {sl[1]}, {sl[2]}° | {v[0]}; {v[2]}° | {b[1]}, {b[2]} |" if b else f'| {words} | {m[1]} of {m[2]} | no bend |')
