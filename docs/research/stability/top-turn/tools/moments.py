# moments.py TAG WORD SEA:WAVE[,…] : the turns that come round 45 from above or as the beach sees them, one line each (the beach's angle only while it sees 0.35 of the nose's length)
import sys; MY=sys.argv[1:]; sys.path.insert(0,'.'); sys.argv=['x']
exec(open('kicks.py').read().split("if a[1]=='arms'")[0])
def moments(r,short=.35):
    d=look(r)
    if not d['thrown']: return None
    x,y,z,w=(r.c(q) for q in('qx','qy','qz','qw')); L=np.hypot(2*(x*z+w*y),2*(y*z-w*x)); o=int(np.searchsorted(r.t,d['over']-1e-3)); n=len(r.t) if r.fell is None else int(np.searchsorted(r.t,r.fell-1e-3))
    A=np.where(L<short,np.nan,r.seen)[o:n]; rd=r.round[o:n]-360*round(float(r.round[o])/360); ok=~np.isnan(A)
    if ok[:90].sum()<4: return None
    k=int(np.argmax(np.where(ok,A,-999)[:90])); j=k
    while j<len(A) and ok[j] and abs(A[j]-A[max(k,j-1)])<60: j+=1
    f=lambda a: next(((i-k)/60 for i in range(k,j) if A[i]<=a),None); kr=int(np.argmax(rd[:90])); fr=lambda a: next(((i-kr)/60 for i in range(kr,len(rd)) if rd[i]<=a),None)
    return dict(name=r.name,over=float(d['over']),seen=float(A[k]),upat=k/60,lev=f(0),d20=f(-20),d45=f(-45),last=float(A[j-1]),lost=(j-k)/60,above=float(rd[kr]),a20=fr(-20),a45=fr(-45),end=(n-o)/60,up=(n-o-kr)/60,face=float(r.c('face')[o+k]))
s=lambda v:' -  ' if v is None else f'{v:.2f}'
if __name__=='__main__':
    for it in MY[2].split(','):
        sea,wave=it.split(':'); M=[moments(r) for r in runs(MY[0],[sea]) if str(r.wave)==wave and r.name.startswith(('time','nose')) and r.name.endswith(' '+MY[1])]; M=[m for m in M if m and (m['a45'] is not None or m['d45'] is not None)]
        for m in sorted(M,key=lambda m:(m['d45'] is None,m['d45'] or m['a45'])): print(f"{it} {m['name']:20s} seen {m['seen']:3.0f} up (face {m['face']:2.0f}), level {s(m['lev'])} 20 {s(m['d20'])} 45 {s(m['d45'])}, seen till {m['lost']:.2f} at {m['last']:4.0f} | above {m['above']:3.0f} 20 {s(m['a20'])} 45 {s(m['a45'])} | falls {m['end']-m['upat']:.2f} s after the highest seen{'' if m['end']<4 else ' (or never)'}")
