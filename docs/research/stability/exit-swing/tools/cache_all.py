import sys, os, time
sys.path.insert(0, os.path.dirname(__file__))
from sets import SETS, get
for k in sys.argv[1:] or SETS:
    t = time.time(); bn, b, an, a, legs = get(k)
    print(k, bn, len(b), an, len(a), f'{time.time()-t:.0f}s', flush=True)
