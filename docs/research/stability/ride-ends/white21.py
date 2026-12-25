"""white21.py: when the white of the surfer's own wave has come to each place along it. From the straight surfer's rows: `white` = metres back along the wave to the nearest white (ten a second), and the wall at -10, 0, 5, 10, 15, 20 m along (five a second).
arrive(wave) -> (dict place -> time, pace over the last 15 m or so, list of the seen edge)."""
import pickle,sys,statistics as st
def load(f): return pickle.load(open(f,'rb'))
ALONG=[-10,0,5,10,15,20]
def arrive(w,x0):
    E=[]                                   # (t, place of the white's edge along the wave)
    for t,(x,ah,wh,fr,v) in sorted(w.get('f',{}).items()):
        Xs=-(x-x0)
        if wh is not None and wh>0: E.append((t,Xs-wh))
        elif wh==0: E.append((t,Xs)); break  # from here on the straight surfer is level with it
    first={}
    for t,ws in sorted(w.get('w',{}).items()):
        for k,o in zip(ALONG,ws):
            on=o[3] is not None and o[3]>0.15
            if on and k not in first: first[k]=t
            if not on and k in first: del first[k]     # it has to stay
    for k in ALONG:
        if k in first and k>(E[-1][1] if E else -99) and (not E or first[k]>=E[-1][0]-.3): E.append((first[k],k))
    E.sort()
    return E,first
def pace(E,lo=-25,hi=25):
    P=[(t,x) for t,x in E if lo<=x<=hi]
    if len(P)<3: return None
    mt=st.mean(p[0] for p in P); mx=st.mean(p[1] for p in P); s=sum((p[0]-mt)**2 for p in P)
    return sum((p[0]-mt)*(p[1]-mx) for p in P)/s if s>0 else None
if __name__=='__main__':
    COLS,R,W=load(sys.argv[1])
    for wv in sorted(W):
        g=R[(*wv,'straight')]; E,first=arrive(W[wv],g['stand']['x']); f=sorted(W[wv]['f'].items()); cs=[g['own'][i][1] for i in g['own'] if g['own'][i][1]]
        print(wv,'white at the stand %s m back, %s m ahead'%(g['stand']['white'],g['stand']['ahead']),'| pace %s m/s'%(None if pace(E) is None else round(pace(E),1)),'crest %.1f'%st.median(cs),'| reaches', {k:first.get(k) for k in ALONG},'| straight: up to',f[-1][0],'front seen from',next((t for t,v in f if v[3] is not None),None),'| level at',next((t for t,v in f if v[2]==0),None))
