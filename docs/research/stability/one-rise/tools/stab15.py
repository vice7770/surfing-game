"""stab15.py [second]: the stability report's rides today and with the path, script by script, and CLAUDE.md's rule both ways round. `second`: the second form, the path only while L2 is held: on Big sea 1, which rode with the first form, the rides without L2 are today's."""
import json,sys,os,collections
S=__import__('os').environ.get('RIDES','.')+'/stab/'; SECOND='second' in sys.argv[1:]
R=lambda a:{d['id']:d for d in map(json.loads,open(S+a+'/rides.jsonl'))}
ARM=os.environ.get('ARM','path')   # ARM=end: the gentler end of the path
A,B=R('today'),R(ARM); K=[k for k in A if k in B]
FIRST=('big:s1:',)  # the only run of the path that rode with the first form: its rides without L2 are taken from today's. All the others are read as they rode; samestab.py checks that they are today's.
if SECOND and ARM=='path': B={k:(A[k] if k.startswith(FIRST) and not A[k]['script'].startswith('crouch') else B[k]) for k in K}
lasts=lambda r:r['stood'] and not r['fell'] and not r['cut']
def worse(a,b):
    w=[]
    if lasts(a) and not lasts(b): w.append(f"lasted, falls at {b['fellAt']:.2f} ({b['cause']})" if b['fell'] else 'lasted, now cut')
    if None not in(a['lowest'],b['lowest']) and b['lowest']<a['lowest']-.1: w.append(f"lowest bar {a['lowest']:.3f} -> {b['lowest']:.3f}")
    if a['fell'] and b['fell'] and b['fellAt']<a['fellAt']-.25 and b['cause']=='balance': w.append(f"falls {a['fellAt']:.2f} -> {b['fellAt']:.2f} (balance)")
    return w
G=collections.OrderedDict()
for k in K:
    a=A[k]; s=a['script']; s=s.split(':')[0]; G.setdefault((a['group'],s),[]).append(k)
print('| group | hands | rides | balance falls | wave | whitewater | last 5 s | lost | saved | the rule: worse / better | course 1 s after the stick, middle of the differences |\n'+'| --- '*11+'|')
tot=[0]*4
for (g,s),L in G.items():
    c=lambda X,q:sum(X[k]['fell'] and X[k]['cause']==q for k in L)
    w=[k for k in L if worse(A[k],B[k])]; b=[k for k in L if worse(B[k],A[k])]
    v=sorted(B[k]['course10']-A[k]['course10'] for k in L if A[k].get('course10') is not None and B[k].get('course10') is not None)
    print(f"| {g} | {s} | {len(L)} | "+' | '.join(f'{c(A,q)} -> {c(B,q)}' for q in('balance','wave','whitewater'))+f" | {sum(lasts(A[k]) for k in L)} -> {sum(lasts(B[k]) for k in L)} | {sum(lasts(A[k]) and not lasts(B[k]) for k in L)} | {sum(lasts(B[k]) and not lasts(A[k]) for k in L)} | {len(w)} / {len(b)} | {v[len(v)//2]:+.1f} of {len(v)} |" if v else f"| {g} | {s} | {len(L)} | "+' | '.join(f'{c(A,q)} -> {c(B,q)}' for q in('balance','wave','whitewater'))+f" | {sum(lasts(A[k]) for k in L)} -> {sum(lasts(B[k]) for k in L)} | {sum(lasts(A[k]) and not lasts(B[k]) for k in L)} | {sum(lasts(B[k]) and not lasts(A[k]) for k in L)} | {len(w)} / {len(b)} | – |")
print()
for k in K:
    if worse(A[k],B[k]): print('worse ',k,'; '.join(worse(A[k],B[k])))
for k in K:
    if worse(B[k],A[k]): print('better',k,'; '.join(worse(B[k],A[k])).replace('lasted, falls','lasts, and today falls'))
