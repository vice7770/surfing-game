import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from load import load
d = sys.argv[1]
L, T = load(d)
import statistics as st
# sign check aT vs M, and pRoll vs roll errors, at tS 1.5-2.0
dm = []; dr = []
for k, s in T.items():
    for i, r in s.items():
        if 90 <= i <= 120 and 'M' in r and 'roll' in r:
            dm.append(r['aT'] - r['M']); dr.append(r['pRoll'] - r['roll'])
print('aT-M median', st.median(dm), 'q10/90', sorted(dm)[len(dm)//10], sorted(dm)[9*len(dm)//10])
print('pRoll-roll median', st.median(dr), 'q10/90', sorted(dr)[len(dr)//10], sorted(dr)[9*len(dr)//10])
