# ends.py TAG [n] : the climbs the beach sees 30 up or more on loaded feet in the upper half, arm by arm: how far the nose has come 0.1, 0.2 and 0.3 s after its highest, and what ends the ride
import sys,collections,statistics as S,numpy as np,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from bodyread import turns
G=collections.defaultdict(list); m=lambda q:'  -' if not q else f'{S.median(q):.4g}'
for r in turns(sys.argv[1]):
    d=r['d']; s=d['m'].get('sTop')
    if d['name'].startswith('trunk') or not s or not d['m'].get('throw') or not(30<=(s['nose'] or 0)<=90 and (s['load'] or 0)>.2 and s['face']>=.5 and (s['foam'] or -1)>=0): continue
    G[' '.join(d['name'].split()[3:]) or 'as it is'].append(r)
for k,q in G.items():
    row=[]
    for dt in(0,6,12,18,24):
        X=[]
        for r in q:
            i=min(range(r['n']),key=lambda i:abs((i+1)/60-r['d']['m']['throw']['t'])); e=min(r['n'],i+90); w=np.where(np.isfinite(r['se'][i:e]),r['se'][i:e],-999); j=i+int(np.argmax(np.where(w<=90,w,-999)))+dt
            if j<r['n']: X.append([r['se'][j],r['g']('bank')[j],r['g']('tilt')[j],r['g']('load')[j],r['g']('ahead')[j],r['g']('reserve')[j],r['g']('ext')[j]])
        X=np.array(X,float); row.append(f"{dt/60:.1f} s ({len(X)}): nose {np.nanmedian(X[:,0]):.0f} lean {np.nanmedian(X[:,1]):.0f} water {np.nanmedian(X[:,2]):.0f} load {np.nanmedian(X[:,3]):.1f} front {np.nanmedian(X[:,4]):.1f} left {np.nanmedian(X[:,5]):.2f} legs {np.nanmedian(X[:,6]):.2f}" if len(X) else f'{dt/60:.1f} s: none')
    c=collections.Counter(r['d']['test'] for r in q); print(f"{k}: {len(q)} climbs; ends {dict(c)}; from the highest nose to the end {m([r['d']['m']['after'] for r in q])} s after the throw\n    "+'\n    '.join(row))
    best=sorted((r for r in q if r['n']>5),key=lambda r:np.nanmin(np.where(np.isfinite(r['se'][int(r['d']['m']['throw']['t']*60):r['n']]),r['se'][int(r['d']['m']['throw']['t']*60):r['n']],99)) if r['n']>int(r['d']['m']['throw']['t']*60) else 99)[:2]
    for r in best: print('      lowest nose:',r['d']['wave'],r['d']['name'],round(float(np.nanmin(r['se'][int(r['d']['m']['throw']['t']*60):r['n']])),0),'fell',r['d']['fell'])
