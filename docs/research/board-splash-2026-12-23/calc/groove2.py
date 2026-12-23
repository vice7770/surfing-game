# How the cut behind the board evolves: water moves across the path only (each slice left to itself), small waves in 3 m of water.
import json,sys,math,cmath
G=9.81; H=3.0; L=16.0; N=1024; dx=L/N
xs=[(i-N/2)*dx for i in range(N)]
def dft(a):
    n=len(a)
    if n==1: return a[:]
    e=dft(a[0::2]); o=dft(a[1::2]); r=[0]*n
    for k in range(n//2):
        t=cmath.exp(-2j*math.pi*k/n)*o[k]; r[k]=e[k]+t; r[k+n//2]=e[k]-t
    return r
def idft(a):
    r=dft([v.conjugate() for v in a]); n=len(a); return [v.conjugate().real/n for v in r]
def run(eta,w):
    E=dft([complex(v) for v in eta]); Wv=dft([complex(v) for v in w]); out=[]
    for t in [0,.05,.1,.15,.2,.25,.3,.35,.4,.5,.6,.8,1.0]:
        S=[]
        for i in range(N):
            k=2*math.pi*(i if i<=N//2 else i-N)/L; a=abs(k); om=math.sqrt(G*a*math.tanh(a*H)) if a>0 else 0
            damp=math.exp(-2*2e-3*a*a*t)*math.exp(-(a/60)**4)
            S.append(damp*(E[i]*math.cos(om*t)+(Wv[i]*math.sin(om*t)/om if om>0 else Wv[i]*t)))
        out.append((t,idft(S)))
    return out
def straight(V,d,trim,half):
    W=V*math.sin(math.radians(trim)); eta=[];w=[]
    for x in xs:
        a=abs(x)
        if a<half: eta.append(-d); w.append(-W)
        else:
            f=a/math.sqrt(a*a-half*half+1e-9)-1
            eta.append(min(0.5*d,d*f)); w.append(min(1.0*W,W*f))
    return eta,w
def leaned(V,low,lean,trim,slip,beam,spray):
    # The low rail at x=0, the bottom rises toward +x (outside); water thrown and pushed to +x.
    b=math.radians(lean); wide=min(beam*math.cos(b),low/math.tan(b)); att=math.radians(math.hypot(trim*math.cos(b),slip*math.sin(b))+0); W=V*math.sin(math.radians(trim)); eta=[];w=[]
    area=0.5*low*wide if low/math.tan(b)<beam*math.cos(b) else wide*(low-0.5*wide*math.tan(b))
    ridge=max(0.0,area-spray/1025/V)
    for x in xs:
        if 0<=x<wide: eta.append(-(low-x*math.tan(b))); w.append(-W*math.cos(b))
        elif x>=wide:
            s=(x-wide)/(0.8*wide+0.1); eta.append(ridge/(0.8*wide+0.1)*math.exp(-s)); w.append(W*math.cos(b)*0.6*math.exp(-s))
        else:
            s=-x/(0.5*wide+0.05); eta.append(0.0); w.append(W*math.cos(b)*0.3*math.exp(-s))
    return eta,w,area,ridge,wide

def sm(V,d,trim,wet,b=.46):
    cv=V/math.sqrt(G*b); lk=wet/b; t=math.radians(trim)
    def at(x,C): return -d-x*math.tan(t)+b*0.17*(C+0.03*lk*trim**1.5)*math.sin(math.pi/cv*(x/b/3)**1.5)
    return [(round(k*b,2),round(100*at(k*b,1.5),1),round(100*at(k*b,.75),1)) for k in (.5,1,1.5,2,2.5,3)]
def times(r,i0,i1):
    # deepest, when the middle is level again, how high it comes
    mids=[(t,e[(i0+i1)//2]) for t,e in r]; lows=[(min(e[i0-3:i1+4]),t) for t,e in r]
    close=None
    for (t0,a0),(t1,a1) in zip(mids,mids[1:]):
        if a0<0<=a1: close=t0+(t1-t0)*(-a0)/(a1-a0); break
    top=max((a,t) for t,a in mids)
    return min(lows),close,top

E=float(sys.argv[2])
fine=[k*.02 for k in range(0,51)]
s_=None
def runf(eta,w):
    global s_
    return run(eta,w)
print('how much of V sin(trim) goes on into the water behind the tail:',E)
for V,d,tr,wet in [(3,.36,15,1.6),(5,.21,12.2,1.19),(7,.108,7.8,1.04),(8,.08,6.7,.95),(9,.057,5.6,.89),(12,.017,2.5,.89)]:
    e,w=straight(V,d,tr,.19); w=[E*v for v in w]; r=run(e,w); i0=int(-.19/dx+N/2); i1=int(.19/dx+N/2); lo,cl,top=times(r,i0,i1)
    iq=int(.115/dx+N/2)
    at=lambda x,i: next(((r[k][1][i]+(r[k+1][1][i]-r[k][1][i])*(x/V-r[k][0])/(r[k+1][0]-r[k][0])) for k in range(len(r)-1) if r[k][0]<=x/V<=r[k+1][0]),float('nan'))
    print(f'V{V}: deepest {100*lo[0]:.0f} cm at {lo[1]:.2f} s = {V*lo[1]:.1f} m; level again {cl:.2f} s = {V*cl:.1f} m; then up to {100*top[0]:.0f} cm at {top[1]:.2f} s = {V*top[1]:.1f} m')
    if V>=7: print('     x m, measured law middle, quarter | here:', [(x,m,q,round(100*at(x,N//2),1),round(100*at(x,iq),1)) for x,m,q in sm(V,d,tr,wet)])
data=json.load(open(sys.argv[1]))
for c in data:
    if c['lean']==0: continue
    best=0
    for t in c['rows'][:7]:
        lo_=max(t['left'],t['right']); hi_=min(t['left'],t['right'])
        if lo_<=0: continue
        wd=t['beam']*math.cos(math.radians(c['lean'])); 
        ar=.5*lo_*lo_/math.tan(math.radians(c['lean'])) if hi_<0 else wd*(lo_+hi_)/2
        best=max(best,ar)
    thrown=sum(q['flux'] for q in c['sheets'])
    t=c['rows'][2]; low=max(t['left'],t['right'])
    if low>.5: print(f"{c['name']} V{c['V']} lean {c['lean']}: sinks (rail {100*low:.0f} cm)"); continue
    e,w,a,ri,wide=leaned(c['V'],low,c['lean'],c['trim'],c['slip'],t['beam'],min(thrown,.5*1025*best*c['V'])); w=[E*v for v in w]
    r=run(e,w); i0=int(0/dx+N/2); i1=int(wide/dx+N/2); lo,cl,top=times(r,i0,i1)
    ridge=100*max(e[i1:i1+60])
    print(f"{c['name']:5s} V{c['V']} lean {c['lean']} yaw {c['yaw']}: rail {100*low:.0f} cm, cut {100*wide:.0f} cm wide, {1025*best*c['V']:.0f} kg/s pushed aside, law throws {thrown:.0f} = {thrown/(1025*best*c['V']):.2f}; ridge {ridge:.0f} cm; deepest {100*lo[0]:.0f}; level {cl:.2f} s = {c['V']*cl:.1f} m; up {100*top[0]:.0f} cm at {c['V']*top[1]:.1f} m")
