# Does the push under the feet times the sine of the lean explain how fast the surfer's own way turns? Rows 0.1 s apart, the starts that are up; each start once.
import json,glob,math,statistics as st
AT=[0,0.1,0.2,0.3,0.4,0.5,0.6,0.7,0.8,0.9,1]
def load(run):
    G={}
    for f in sorted(glob.glob(f'for-codex/runs/{run}/*/V/big_s*.jsonl')):
        for l in open(f):
            if '"press"' not in l[:40]: continue
            r=json.loads(l)
            if r.get('id') and r.get('rows') and r['rows'][0] and r['rows'][0][6]>=.25: G.setdefault((f,r['script'],r['wave']),{})[r['id']]=r
    return G
med=lambda L: st.median(L) if L else float('nan')
q=lambda L,p: sorted(L)[int(p*(len(L)-1))] if L else float('nan')
for run in ('build','lip34','lip24'):
    G=load(run); print(f'== {run}: {len(G)} starts; speed {med([g["S"]["rows"][0][14] for g in G.values()]):.1f} m/s over the ground, {med([g["S"]["rows"][0][20] for g in G.values() if g["S"]["rows"][0][20] is not None]):.1f} m ahead of the crest, own way {med([g["S"]["rows"][0][13] for g in G.values()]):.0f} deg (90 along the wave)')
    for a in ('S','T','TZ','T30'):
        act=[];say=[];ld=[];need=[];pairs=[];best=[]
        for g in G.values():
            r=g.get(a); 
            if not r: continue
            R=r['rows']; top=None
            for i in range(4,9):
                if len(R)<=i+2 or not R[i] or not R[i+2] or not R[i+1] or (r['fell'] is not None and r['fell']<AT[i+2]): continue
                w=math.radians(R[i][13]-R[i+2][13])/.2; V=R[i+1][14]; A=V*w/9.81; B=R[i+1][12]*math.sin(math.radians(R[i+1][4]))
                act.append(A); say.append(B); ld.append(R[i+1][12]); pairs.append((A,B)); top=max(top or -9,A)
            if top is not None: best.append(top)
            need.append(R[0][14]*math.radians(65)/.4/9.81)
        mx=med(act); n=len(pairs); ma=st.mean(x for x,_ in pairs); mb=st.mean(y for _,y in pairs)
        c=sum((x-ma)*(y-mb) for x,y in pairs)/math.sqrt(sum((x-ma)**2 for x,_ in pairs)*sum((y-mb)**2 for _,y in pairs))
        print(f'  {a:4s} push under the feet, share of the weight, median {med(ld):.2f} | sideways pull on the path in g: real {med(act):.2f}, from push x sin(lean) {med(say):.2f}, r {c:.2f} over {n} | the best moment of each ride: median {med(best):.2f}, best tenth {q(best,.9):.2f} | 65 deg in 0.4 s at the speed of the start needs {med(need):.2f}')
