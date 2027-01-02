# python3 together.py <ride.json>…: the count's three lines over several files together (count.py counts each given file by itself), all, and by the place along the wave
import sys, importlib.util, os
spec = importlib.util.spec_from_file_location('count', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'count.py')); src = open(spec.origin).read().split("\nfor name in sys.argv[1:]:")[0]
m = {'__file__': spec.origin}; exec(src, m)
rides, missed = [], []
for f in sys.argv[1:]:
    _, r, mm = m['rides_of'](os.path.abspath(f)); rides += r; missed += mm
print('all', m['line'](rides), '| missed', len(missed))
for a in sorted({r.get('along') or 0 for r in rides}): print('along', a, m['line']([r for r in rides if (r.get('along') or 0) == a]))
for h in dict.fromkeys(r['hand'] for r in rides): print(f'{h:34}', m['line']([r for r in rides if r['hand'] == h]))
