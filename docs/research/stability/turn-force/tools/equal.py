# equal.py TAG1 TAG2, or equal.py TAG (rides named "nostick <hands> today" and "... new"): are the rides the same to the last digit, every stored row? The columns of the switch itself (the bar, askPull, asks, needs) are left out
import sys; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from lib import *
if len(sys.argv)>2:
    A={(r.sea,r.wave,r.name):r for r in runs(sys.argv[1])}; B_={(r.sea,r.wave,r.name):r for r in runs(sys.argv[2])}
else:
    R=[r for r in runs(sys.argv[1]) if r.name.startswith('nostick')]; A={(r.sea,r.wave,r.name[:-6]):r for r in R if r.name.endswith(' today')}; B_={(r.sea,r.wave,r.name[:-4]):r for r in R if r.name.endswith(' new')}
same=0; other=[]; own=('reserve','askPull','asks','needs','back')
for k in sorted(set(A)&set(B_)):
    a,b=A[k],B_[k]; keep=[i for c_,i in a.I.items() if c_ not in own and c_ in b.I]
    if len(a.a)==len(b.a) and np.array_equal(a.a[:,keep],b.a[:,keep],equal_nan=True) and a.fell==b.fell: same+=1
    else: other.append(k)
print('rides in both',len(set(A)&set(B_)),'the same',same,'rows',sum(len(A[k].a) for k in set(A)&set(B_)),'waves',len({k[:2] for k in A}),'different',other[:12])
