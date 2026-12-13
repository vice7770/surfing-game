import sys, statistics as st
from collections import Counter
exec(open('falls_classify.py').read().split("def cls(x):")[0])
def med(xs):
    xs=[x for x in xs if x is not None]; return round(st.median(xs),2) if xs else None
allf=[x for x in out if x['fell']]
tot=Counter(); 
for key in sorted(set((x['v'],x['sc']) for x in allf)):
    xs=[x for x in allf if (x['v'],x['sc'])==key and x['t']>=2 and x['turn'] in ('stick','after') and x['v0']>=6]
    c=Counter(x['turn'] for x in xs); tot.update(c)
    print(f"  {key[0]} {key[1]}: turn falls at speed {len(xs)}: during the steer {c['stick']}, within 1 s after letting go {c['after']}")
print('  all drives:', dict(tot))
