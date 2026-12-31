# stripcols.py TAG [suffix] : the columns of the clips' table for the turns that come round on the strip (rows kept): load round the highest nose, hips' quickest rise over the ground, turning, seconds up after 45 below
import os,sys
s=open(os.environ['TT']+'/py/stripwhy.py').read(); s=s[:s.index('med=lambda')].replace("legs=g('ext')","hy=g('hy'),legs=g('ext')"); exec(s)
for k in('round','climb'):
    v=G[k]; out={}
    for r in v:
        h=int(round(r['d']['m']['top']['t']*60))-1; L=r['load']; 
        for t in(-.3,0,.1,.2,.3):
            i=h+int(round(t*60)); out.setdefault(f'load {t}',[]).append(L[i] if 0<=i<r['n'] else np.nan)
        hy=r['hy']; n=r['n']; vy=np.full(len(hy),np.nan); vy[3:-3]=(hy[6:]-hy[:-6])/.1; lo,hi=max(3,h-36),min(n-3,h+18); out.setdefault('rise m/s',[]).append(np.nanmax(vy[lo:hi]) if hi>lo else np.nan)
        out.setdefault('up after the highest nose',[]).append((r['d']['fell'] or r['d']['ends'])-r['d']['m']['top']['t']); out.setdefault('nose above',[]).append(r['d']['m']['top']['nose']); out.setdefault('nose seen',[]).append(r['d']['m']['sTop']['nose'] if r['d']['m'].get('sTop') else np.nan)
        if k=='round': out.setdefault('45 below',[]).append(r['d']['m']['c45']); out.setdefault('up after 45',[]).append((r['d']['fell'] or r['d']['ends'])-r['d']['m']['top']['t']-r['d']['m']['c45'])
        out.setdefault('v at the highest',[]).append(r['d']['m']['top']['v']); out.setdefault('face',[]).append(r['d']['m']['top']['face']); out.setdefault('slope',[]).append(r['d']['m']['top']['slope'])
    print(k,len(v),{a:round(float(np.nanmedian(b)),2) for a,b in out.items()} if v else '')
