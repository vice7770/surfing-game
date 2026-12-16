import sys,json
# dbg.py <rows> [zfrom zto]: a debug dump read tick by tick: crest tops (local maxima 0.3 m over the trough ahead), breaking cells, free runs, followed rows
lo_z=float(sys.argv[2]) if len(sys.argv)>2 else -160; hi_z=float(sys.argv[3]) if len(sys.argv)>3 else -20
for l in open(sys.argv[1]):
    if not l.startswith('{"kind":"debug"'): continue
    d=json.loads(l); z0=d['z0']; eta=d['eta']; b=d['b']; held=d['held']; n=len(eta)
    Z=lambda i:z0+i
    lo=max(4,int(lo_z-z0)); hi=min(n-16,int(hi_z-z0))
    tops=[]
    for i in range(lo,hi):
        if all(eta[i]>=eta[i+k] for k in (-3,-2,-1,1,2,3)) and eta[i]-min(eta[i:i+16])>=0.3 and (not tops or tops[-1][0]!=i-1): tops.append((i,eta[i]-min(eta[i:i+16])))
    wh=[]; s=None
    for i in range(lo,hi+1):
        on=b[i]>0.15
        if on and s is None: s=i
        if (not on or i==hi) and s is not None: wh.append('%.0f..%.0f (%.2f)'%(Z(s),Z(i-1),max(b[s:max(i,s+1)]))); s=None
    weak=['%.0f:%.2f'%(Z(i),b[i]) for i in range(lo,hi) if 0.02<b[i]<=0.15][:6]
    fr=[]; s=None
    for i in range(lo,hi+1):
        on=not held[i]
        if on and s is None: s=i
        if (not on or i==hi) and s is not None: fr.append('%.0f..%.0f'%(Z(s),Z(i-1))); s=None
    print('t %.2f | tops %s | white>0.15 %s | weak %s | free %s | followed %s | seen %s'%(d['t'],' '.join('%.0f(%.2f)'%(Z(i),p) for i,p in tops),' '.join(wh),' '.join(weak),' '.join(fr),' '.join('%.0f'%Z(r) for r in sorted(d['rows']) if r>=0),' '.join('%.0f%s'%(Z(q[0]),'w' if q[1] else '-') for q in sorted(d['seen']) if lo<=q[0]<=hi)))
