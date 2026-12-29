# equal.py TAG1 TAG2: are the rides of two runs the same to the last digit (every stored row)?
import sys; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from lib import *
A={(r.sea,r.wave,r.name):r for r in runs(sys.argv[1])}; B_={(r.sea,r.wave,r.name):r for r in runs(sys.argv[2])}
same=0; other=[]
for k in sorted(set(A)&set(B_)):
    a,b=A[k].a,B_[k].a
    if a.shape==b.shape and np.array_equal(a,b,equal_nan=True) and A[k].fell==B_[k].fell: same+=1
    else: other.append(k)
print('rides in both',len(set(A)&set(B_)),'the same',same,'rows',sum(len(A[k].a) for k in set(A)&set(B_)),'different',other[:12])
