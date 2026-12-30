# whirl.py TAG WORD BASETAG WORD SEA : for each hand: did the given spin act (it differs from the ride without it), when, load then, and what the board and the body did in the 0.2 s after
import sys,os; a=sys.argv[1:]; sys.path.insert(0,'.'); sys.argv=['x','x']
src=open('kicks.py').read().split("if a[1]=='arms'")[0]; A=a; exec(src); a=A
def got(tag,w): return {(r.sea,r.wave,r.name[:-len(w)-1]):r for r in runs(tag,a[4].split(',')) if r.name.endswith(' '+w) and r.name.startswith('time')}
X,Y=got(a[0],a[1]),got(a[2],a[3]); n0=0; O=[]
for k,r in X.items():
    b=Y.get(k)
    if b is None: continue
    m=min(len(r.t),len(b.t)); d=np.nonzero(np.abs(r.round[:m]-b.round[:m])>1e-3)[0]
    if not len(d): n0+=1; continue
    i=int(d[0])-1; j=min(m-1,i+7); s=np.sign(b.c('bank')[i]) or 1; D=more(look(r),r); E_=more(look(b),b); L=r.c('load'); ra,rb=np.gradient(r.round,1/60),np.gradient(b.round,1/60); e=min(m-1,i+12)
    O.append((k,r.t[i]-D['over'],L[i],r.round[i],r.c('bank')[i]*(np.sign(r.c('bank')[max(0,int(np.searchsorted(r.t,D['over']-1e-3)))]) or 1),ra[i],-ra[i:j+1].min(),-rb[i:j+1].min(),-ra[i:e+1].min(),r.c('sentTwist')[i+1:j+1].min() if j>i else 0,r.c('twist')[i],r.c('twist')[j],D.get('c45'),E_.get('c45')))
print(a[1],'acted in',len(O),'of',len(O)+n0)
for o in O: print(f"{o[0][0]}:{o[0][1]} {o[0][2]:16s} {o[1]:.2f} s after the stick, load {o[2]:.2f}, nose {o[3]:.0f}, lean {o[4]:.0f}, nose goes {o[5]:.0f} deg/s | in 0.12 s back at most {o[6]:.0f} (without {o[7]:.0f}), in 0.2 s {o[8]:.0f} | twist {o[9]:.0f} N m, hips on the legs {o[10]:.0f} > {o[11]:.0f} deg | to 45 {F(o[12])} (without {F(o[13])})")
