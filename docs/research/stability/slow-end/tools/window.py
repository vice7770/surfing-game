"""3.8f: the slow-end window of one ride, today against braced, a few fields every step.
usage: python3 -I window.py <raw file> <wave> <script> <from tS> <to tS> <step s>"""
import json
import math
import sys

path, wave, script, t0, t1, dt = sys.argv[1], int(sys.argv[2]), sys.argv[3], float(sys.argv[4]), float(sys.argv[5]), float(sys.argv[6])
F, O = {}, {}
for line in open(path):
    r = json.loads(line)
    if r.get('wave') != wave or 'script' not in r:
        continue
    v, s = r['script'].split('/', 1)
    if s != script or v not in ('today', 'braced'):
        continue
    if r['kind'] == 'f':
        F.setdefault(v, {})[round(r['tS'], 2)] = r
    elif r['kind'] == 'o':
        O.setdefault(v, {})[round(r['tS'], 2)] = r
COLS = [('vW', 'f', '{:.2f}'), ('res', 'f', '{:.2f}'), ('lim', 'f', '{}'), ('bank', 'o', '{:.1f}'), ('roll', 'o', '{:.1f}'), ('rail', 'o', '{:.1f}'),
        ('twA', 'o', 'deg'), ('twAct', 'o', '{:.1f}'), ('twT', 'o', '{:.1f}'), ('aT', 'o', '{:.0f}'), ('yaw', 'f', '{:.1f}'), ('cPA', 'o', '{:.3f}'), ('cSA', 'o', '{:.2f}')]
print('| tS | ' + ' | '.join(c for c, _, _ in COLS) + ' |')
print('| ' + ' | '.join(['---'] * (len(COLS) + 1)) + ' |')
t = t0
while t <= t1 + 1e-9:
    k = round(t, 2)
    cells = []
    for c, src, fmt in COLS:
        out = []
        for v in ('today', 'braced'):
            row = (F if src == 'f' else O).get(v, {}).get(k)
            x = None if row is None else row.get(c)
            out.append('·' if x is None else (f'{math.degrees(x):.1f}' if fmt == 'deg' else fmt.format(x)))
        cells.append(' / '.join(out))
    print(f'| {k:.2f} | ' + ' | '.join(cells) + ' |')
    t += dt
