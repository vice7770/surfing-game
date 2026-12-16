"""thrown48.py: section 48(b). Every fall at speed (rule 9's count) with the next balance on the held wave: those that have turned less than 100 deg with how the last second goes, then those past 100 deg with lean, roll and speed half a second
before and at the fall. Run from the folder that holds rs/runs: python3 -I tools/thrown48.py"""
import sys,statistics as st,os,json
sys.dont_write_bytecode=True
T=os.path.dirname(os.path.abspath(__file__))
src=open(T+'/harm.py').read().split("G=('T1','T2','C')")[0]
av=sys.argv; sys.argv=[av[0]]; __file__=T+'/harm.py'; exec(src); sys.argv=av
def unwrap(h):
    o=[h[0]]
    for x in h[1:]: o.append(o[-1]+(((x-o[-1]+180)%360-180) if x is not None else 0))
    return o
tot=0
for nm,root in (('Compress','rvhmt'),('Crouch','rvhct'),('tall','rvhnt')):
    D=load(root,'plan3',('T1','T2','C'),[1,3,5,4]); U=[];P=[]
    for k,(t,c,q) in D.items():
        if t is None or t<2 or t>8 or c!='balance' or not q: continue
        i=int(t*60); v=[x for x in q['v'][max(0,i-36):max(0,i-17)] if x is not None]
        if not v or st.median(v)<6: continue
        H=unwrap(q['h']); far=max(abs(x-H[min(60,len(H)-1)]) for x in H)
        (U if far<100 else P).append((k,t,q,far))
    print(nm,'rides',len(D),'under 100:',len(U),'past:',len(P)); tot+=len(U)+len(P)
    for k,t,q,far in sorted(U,key=lambda x:x[0][1:]):
        n=len(q['v']); a=max(0,n-24); r=q['r']; s=q['st']
        rr=max(((abs(r[i])-abs(r[i-6]))*10 for i in range(max(6,n-30),n)),default=0); back=min(((abs(r[i])-abs(r[i-6]))*10 for i in range(max(6,n-30),n)),default=0)
        pk=max(q['ld'][max(0,n-48):n-12]); lo=min(q['ld'][max(0,n-12):])
        print(f"   {k[0]} s{k[1]} w{k[2]} {k[3].split(':',1)[1]:14} down {t:.2f} turned {far:.0f} | stick at the end {s[-1]} at rest for {next((j for j in range(n) if abs(s[n-1-j] or 0)>0.01),n)/60:.2f} s | roll {abs(r[a]):.0f}->{abs(r[-1]):.0f}, fastest in {rr:+.0f}, back {back:+.0f}/s | heaviest {pk:.2f} lightest {lo:.2f} | v {q['v'][a]:.1f} slope {q['sl'][a]}->{q['sl'][-1]}")
print('all',tot)
print("past 100 deg:")
A=[]
for nm,root in (('Compress','rvhmt'),('Crouch','rvhct'),('tall','rvhnt')):
    D=load(root,'plan3',('T1','T2','C'),[1,3,5,4]); n=0
    for k,(t,c,q) in sorted(D.items(),key=lambda x:str(x[0])):
        if t is None or t<2 or t>8 or c!='balance' or not q: continue
        i=int(t*60); v=[x for x in q['v'][max(0,i-36):max(0,i-17)] if x is not None]
        if not v or st.median(v)<6: continue
        H=unwrap(q['h']); far=max(abs(x-H[min(60,len(H)-1)]) for x in H)
        if far<100: continue
        n+=1; m=len(q['v']); A.append((abs(q['b'][-1]),q['v'][-1],abs(q['b'][max(0,m-30)]),q['v'][max(0,m-30)]))
        print(f"{nm:8} {k[0]} s{k[1]} w{k[2]} {k[3].split(':',1)[1]:14} down {t:.2f} turned {far:.0f} | lean {abs(q['b'][max(0,m-30)]):.0f} -> {abs(q['b'][-1]):.0f} | roll {abs(q['r'][max(0,m-30)]):.0f} -> {abs(q['r'][-1]):.0f} | speed {q['v'][max(0,m-30)]:.1f} -> {q['v'][-1]:.1f} | stick at the end {q['st'][-1]}")
    print(nm,n,'of',len(D))
print('lean at the fall',sorted(round(a[0]) for a in A)); print('speed at the fall',sorted(round(a[1],1) for a in A)); print('speed half a second before',sorted(round(a[3],1) for a in A)); print(len(A))
