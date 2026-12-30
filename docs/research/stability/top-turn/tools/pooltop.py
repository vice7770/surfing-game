# pooltop.py "NAME=TAG[:arm][~word]=sea:wave,sea:wave[=prefix,prefix]" … : the turn at the top on other waves beside the count's (the Wave Pool's take-offs beside the Canyon's waves): thrown, round to 20 / 45 from above and as the beach sees it
# (`nosepic.py`'s rule), how high the nose gets as seen, the water's slope under the board and the wall's height there, speed, falls. TT: the folder of the runs
import sys,os; SETS=sys.argv[1:]; sys.path.insert(0,'.'); sys.argv=['x']
exec(open('kicks.py').read().split("if a[1]=='arms'")[0])
SHORT=.35
def seen(r,o,n):
    x,y,z,w=(r.c(q) for q in('qx','qy','qz','qw')); A=np.where(np.hypot(2*(x*z+w*y),2*(y*z-w*x))<SHORT,np.nan,r.seen)[o:n]; ok=~np.isnan(A)
    if ok[:90].sum()<4: return None
    k=int(np.argmax(np.where(ok,A,-999.)[:90])); out={'top':float(A[k]),'k':k}
    for i in range(k,len(A)):
        if not ok[i]: break
        for a in(0,-20,-45):
            if A[i]<=a: out.setdefault(a,(i-k)/60)
    return out
m=lambda L,p=50: '-' if not len(L) else f'{np.nanpercentile(L,p):.2f}'.rstrip('0').rstrip('.')
for g in SETS:
    name,tag,ws,*pre=g.split('='); tag,_,word=tag.partition('~'); tag,_,arm=tag.partition(':'); pre=tuple(pre[0].split(',')) if pre else ('time','nose'); W=[w.split(':') for w in ws.split(',')]; H=0; D=[]
    for r in runs(tag,sorted({w[0] for w in W})):
        if [r.sea,str(r.wave)] not in W or not r.name.startswith(pre) or (word and not r.name.endswith(' '+word)) or (arm and r.arm!=arm): continue
        H+=1; d=more(look(r),r)
        if not d['thrown']: continue
        o=int(np.searchsorted(r.t,d['over']-1e-3)); n=len(r.t) if r.fell is None else int(np.searchsorted(r.t,r.fell-1e-3)); d['s']=seen(r,o,n) if n-o>=4 else None; k=o+(d['s']['k'] if d['s'] else 0); k=min(k,len(r.t)-1)
        d['slope']=float(np.degrees(np.arctan(np.hypot(r.c('slopeX')[k],r.c('slopeZ')[k])))); d['wall']=float(r.c('faceHeight')[k]); d['v0']=float(r.c('through')[o]); d['v']=float(r.c('through')[k]); d['low']=float(np.nanmin(r.round[:o+1])) if o else 0; d['bare']=float(r.c('load')[k]); D.append(d)
    S=[d['s'] for d in D if d['s']]; q=lambda k:[d[k] for d in D if d.get(k) is not None]; c=q('c45')
    print(f"{name}: hands {H}, thrown {len(D)} | from above 20/45 {len(q('c20'))}/{len(c)}, 45 in {m(c)} s (best {min(c,default=0):.2f}, within 0.5 {sum(v<=.5 for v in c)}, 0.65 {sum(v<=.65 for v in c)}) | down 1/2 s {sum(d['alive']<1 for d in D)}/{sum(d['alive']<2 for d in D)}")
    t=[s['top'] for s in S]; e=[s[-45] for s in S if -45 in s]
    print(f"    the beach sees: highest nose middle {m(t)}, a quarter over {m(t,75)}, a tenth over {m(t,90)}; level {sum(0 in s for s in S)}, 20 below {sum(-20 in s for s in S)}, 45 below {len(e)} in {m(e)} s (best {min(e,default=0):.2f}); from 30 up or more ({sum(s['top']>=30 for s in S)} throws) to 20 / 45 below {sum(s['top']>=30 and -20 in s for s in S)}/{sum(s['top']>=30 and -45 in s for s in S)}")
    print(f"    at the highest nose: water {m(q('slope'))} deg steep (a tenth over {m(q('slope'),90)}), wall {m(q('wall'))} m, {m(q('v'))} m/s through the water (at the stick {m(q('v0'))}), feet carry {m(q('bare'))}; the low turn goes down to {m(q('low'))}")
