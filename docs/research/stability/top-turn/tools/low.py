# low.py TAG [seas] [each]: how far the first low turn brings the board up the wave before the hand lets go or the surfer falls: the most the nose came to (from above, 0 along the wave), what it rides on by then, and what ended it
import sys; sys.path.insert(0,sys.path[0]); from lib import *
from collections import defaultdict,Counter
R=runs(sys.argv[1],sys.argv[2].split(',') if len(sys.argv)>2 and sys.argv[2]!='-' else None); D=defaultdict(list); each=len(sys.argv)>3
for r in R:
    if len(r.begins)<2 or r.name.endswith('snap'): continue
    b=r.begins[1]; i=at(r,b)
    if i is None: continue
    e=at(r,r.begins[2]) if len(r.begins)>2 else len(r.t)
    e=min(e or len(r.t),len(r.t)); h=i+int(np.argmax(r.round[i:e])); g=lambda k,j:r.c(k)[min(j,len(r.t)-1)]
    q=dict(w=(r.sea,r.wave),r0=r.round[i],v0=g('through',i),r1=r.round[min(i+60,e-1)],r2=r.round[min(i+120,e-1)],best=r.round[h],s=r.t[h]-b,face=g('face',h),v=g('through',h),vg=r.vg[h],ahead=g('ahead',h),how='fell' if r.fell is not None and r.fell-r.t[e-1]<.1 else 'gave up' if r.__dict__.get('gaveUp') else 'there',test=r.test if r.fell else '')
    D[tuple(r.name.split()[:3])+(r.arm,)].append(q)
    if each: print(r.sea,r.wave,r.arm,r.name,'| from %.0f deg at %.1f m/s | after 1 s %.0f, 2 s %.0f | most %.0f after %.1f s, face %.2f, %.1f m/s, %.1f m before the crest | %s %s'%(q['r0'],q['v0'],q['r1'],q['r2'],q['best'],q['s'],q['face'],q['v'],q['ahead'],q['how'],q['test']))
if not each:
    print('| stance | stick out at | hand | game | rides | nose as it begins | after 1 s | after 2 s | most | after s | face | m/s through the water | m before the crest | fell in the turn | 40 up |\n|'+'---|'*15)
    for k in sorted(D):
        Q=D[k]; f=lambda n:mid([q[n] for q in Q]); print('| %s | %s | %s | %s | %d | %.0f | %.0f | %.0f | %.0f | %.1f | %.2f | %.1f | %.1f | %d | %d |'%(*k,len(Q),f('r0'),f('r1'),f('r2'),f('best'),f('s'),f('face'),f('v'),f('ahead'),sum(q['how']=='fell' for q in Q),sum(q['how']=='there' for q in Q)))
