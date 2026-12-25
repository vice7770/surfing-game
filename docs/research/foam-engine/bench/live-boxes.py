# live-boxes.py [out.json]: how much of its square each form of the sheet of pieces needs, as a box and as an outline with six corners, for
# `BOXES=` of live.mjs. `near` holds for the sheet's sizes 0 and 1, `far` for 0 to 3; a form's three ages share one. Closed, see COST.md.
import zlib,struct,json,sys,math
import os
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../../public/assets/foam-engine/')
def png(p):
    b=open(p,'rb').read(); i=8; z=b''
    while i<len(b):
        n,t=struct.unpack('>I4s',b[i:i+8]); d=b[i+8:i+8+n]; i+=12+n
        if t==b'IHDR': w,h,bd,ct=struct.unpack('>IIBB',d[:10])
        if t==b'IDAT': z+=d
    assert bd==8 and ct==6; raw=zlib.decompress(z); s=w*4; prev=bytearray(s); out=[]
    for y in range(h):
        f=raw[y*(s+1)]; r=bytearray(raw[y*(s+1)+1:(y+1)*(s+1)])
        for x in range(s):
            a=r[x-4] if x>3 else 0; u=prev[x]; c=prev[x-4] if x>3 else 0
            if f==1: r[x]=(r[x]+a)&255
            elif f==2: r[x]=(r[x]+u)&255
            elif f==3: r[x]=(r[x]+(a+u)//2)&255
            elif f==4:
                q=a+u-c; pa,pb,pc=abs(q-a),abs(q-u),abs(q-c); r[x]=(r[x]+(a if pa<=pb and pa<=pc else u if pb<=pc else c))&255
        out.append(r); prev=r
    return w,h,out
w,h,A=png(D+'pieces-a.png'); I=json.load(open(D+'pieces.json')); N=I['pixels']; C,R=I['cells']; kind={p['cell']:(p['kind'],p['age']) for p in I['pieces']}
al=[[A[y][4*x+3]/255 for x in range(w)] for y in range(h)]
lev=[al]
for k in range(4): b=lev[-1]; lev.append([[(b[2*y][2*x]+b[2*y][2*x+1]+b[2*y+1][2*x]+b[2*y+1][2*x+1])/4 for x in range(len(b[0])//2)] for y in range(len(b)//2)])
def hull(P):
    P=sorted(set(P)); 
    def half(P):
        H=[]
        for p in P:
            while len(H)>1 and (H[-1][0]-H[-2][0])*(p[1]-H[-2][1])-(H[-1][1]-H[-2][1])*(p[0]-H[-2][0])<=0: H.pop()
            H.append(p)
        return H[:-1]
    return half(P)+half(P[::-1])
def area(H): return abs(sum(a[0]*b[1]-a[1]*b[0] for a,b in zip(H,H[1:]+H[:1])))/2
def box(c,L):
    n=N>>L; cx,cy=c%C,c//C; g=lev[L]; keep=0.19/(1+0.15*L); xs=[(x,y) for y in range(n) for x in range(n) if g[cy*n+y][cx*n+x]>=keep]
    if not xs: return None
    # a pixel's worth is read up to one pixel of that size away; up is minus the picture's way down
    x0,x1,y0,y1=[f(p[k] for p in xs) for k in (0,1) for f in (min,max)]; e=lambda v:max(-1,min(1,v*2/n-1))
    return [e(x0-0.5),e(x1+1.5),-e(y1+1.5),-e(y0-0.5)]
def join(B): B=[b for b in B if b]; return [round(f(b[k] for b in B),3) for k,f in ((0,min),(1,max),(2,min),(3,max))]
near=[];far=[]
for c in range(C*R):
    same=[c%C+C*r for r in range(3)] if c<3*C else [c]
    near.append(join([box(k,L) for k in same for L in (0,1)])); far.append(join([box(k,L) for k in same for L in (0,1,2,3)]))
def points(c,L):
    n=N>>L; cx,cy=c%C,c//C; g=lev[L]; keep=0.19/(1+0.15*L); e=lambda v:max(-1,min(1,v*2/n-1))
    return [(e(x+dx),-e(y+dy)) for y in range(n) for x in range(n) if g[cy*n+y][cx*n+x]>=keep for dx in (-0.5,1.5) for dy in (-0.5,1.5)]
def meet(p,q,r,s):
    a=(q[0]-p[0],q[1]-p[1]); b=(s[0]-r[0],s[1]-r[1]); d=a[0]*b[1]-a[1]*b[0]
    if abs(d)<1e-9: return None
    t=((r[0]-p[0])*b[1]-(r[1]-p[1])*b[0])/d; return (p[0]+t*a[0],p[1]+t*a[1]),t
def fewer(H,k,room=1.0):
    H=list(H)
    while len(H)>k:
        best=None; n=len(H)
        for i in range(n):  # take the side i,i+1 away: its two neighbours go on until they meet
            a,b,c,d=H[i-1],H[i],H[(i+1)%n],H[(i+2)%n]; m=meet(a,b,d,c)
            if not m or m[1]<1: continue
            p=m[0]
            if max(abs(p[0]),abs(p[1]))>room+1e-6: continue
            add=abs((b[0]-p[0])*(c[1]-p[1])-(b[1]-p[1])*(c[0]-p[0]))/2
            if best is None or add<best[0]: best=(add,i,p)
        if best is None: return None
        _,i,p=best; j=(i+1)%n; H[i]=p; del H[j]
    return H
def cut(Ls):
    rows=[]
    for c in range(C*R):
        if C<=c<3*C: rows.append(rows[c%C]); continue
        H=hull([p for k in ([c%C+C*r for r in range(3)] if c<3*C else [c]) for L in Ls for p in points(k,L)]); rows.append(fewer(H,6)); assert len(rows[-1])==6
    return rows
got=dict(near=near,far=far,cutNear=cut((0,1)),cutFar=cut((0,1,2,3)))
json.dump(got,open(sys.argv[1] if len(sys.argv)>1 else 'live-boxes.json','w'))
print('form: share of the square, box and six corners, near')
for c in list(range(6))+list(range(18,24)): b=near[c]; print(f"  {kind[c][0]:7}{c:2} {(b[1]-b[0])*(b[3]-b[2])/4:.2f} {area(got['cutNear'][c])/4:.2f}")
