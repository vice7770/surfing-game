# seen.py "TAG=ARM[~word]" … : the same turns by the nose from above and by the nose as the beach sees it, over the count's four waves; and what a turn from above looks like from the beach on the slope under the board
import sys; SETS=sys.argv[1:]; sys.path.insert(0,'.'); sys.argv=['x']
src=open('kicks.py').read().split("if a[1]=='arms'")[0]; exec(src)
WS=[('b1','5'),('b2','6'),('m1','4'),('m2','6')]
def goes(A,k,n,to):
    j=next((i for i in range(k,n) if A[i]==A[i] and A[i]<=to),None); return None if j is None else (j-k)/60
for g in SETS:
    tag,arm=g.split('='); arm,_,w=arm.partition('~'); C={('above',x):[] for x in(0,-20,-45)}|{('seen',x):[] for x in(0,-20,-45)}; hi={'above':[],'seen':[]}; N_=0; sl=[]
    for r in runs(tag,sorted({s for s,_ in WS})):
        if (r.sea,str(r.wave)) not in WS or r.name.startswith('trunk') or r.arm!=arm or (w and not r.name.endswith(' '+w)): continue
        d=look(r)
        if not d['thrown']: continue
        N_+=1; o=int(np.searchsorted(r.t,d['over']-1e-3)); n=min(o+150,len(r.t) if r.fell is None else int(np.searchsorted(r.t,r.fell-1e-3))); load=r.c('load')
        for what,A in(('above',r.round[:n]),('seen',np.degrees(np.unwrap(np.radians(np.nan_to_num(r.seen[:n])))))):
            if n-o<4: continue
            A=A-360*round(float(A[o])/360); k=o+int(np.argmax(A[o:min(n,o+90)])); hi[what].append(float(A[k]))
            if what=='above': sl.append(float(np.degrees(np.arctan(np.hypot(r.c('slopeX')[k],r.c('slopeZ')[k])))))
            if A[k]<10: continue
            for x in(0,-20,-45):
                v=goes(A,k,n,x)
                if v is not None and load[k:k+int(v*60)+1].mean()>=.35: C[what,x].append(v)
    print(f"{g:20s} thrown {N_} | "+' | '.join(f"{what}: highest {np.median(hi[what]):.0f}, "+', '.join(f"{'level' if x==0 else f'{-x} below'} {len(C[what,x])} in {np.median(C[what,x]) if C[what,x] else float('nan'):.2f} s" for x in(0,-20,-45)) for what in('above','seen'))+f" | slope under the board at the highest {np.median(sl):.0f}")
print('a nose so far from the wave’s line on the water, as the beach sees it: '+'; '.join(f"slope {s}: "+', '.join(f"{a}>{np.degrees(np.arctan(np.tan(np.radians(a))*np.sin(np.radians(s)))):.0f}" for a in(30,45,60,75)) for s in(24,35,45,55)))
