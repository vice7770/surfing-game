"""before18.py <files>: the thrown-back surfers of order 18 whose nose was past 67 degrees when the wave came back, so that the stick really went the other way: were they going down before the throw?
The balance bar, the lean and the weight on the feet from 0.5 s before the throw on, for those who are down within 0.1 s and for the others."""
import sys,os,statistics as st,importlib.util
sp=importlib.util.spec_from_file_location('t',os.path.join(os.path.dirname(os.path.abspath(__file__)),'throw18.py')); t=importlib.util.module_from_spec(sp); sp.loader.exec_module(t)
R,C=t.read(sys.argv[1:]); G=[]
for k,g in R.items():
    if '-throw' in k[3] and g['back'] and g['back']['out']>67: G.append(((g['down'] if g['down'] is not None else 99)-g['back']['tS'],k,g))
G.sort(key=lambda x:x[0]); med=lambda v: st.median(v) if v else float('nan')
print(len(G),'thrown; down within 0.05 s',sum(x<=.05 for x,_,_ in G),', 0.1 s',sum(x<=.1 for x,_,_ in G),', 0.25 s',sum(x<=.25 for x,_,_ in G),', 0.5 s',sum(x<=.5 for x,_,_ in G),'; middle',f'{med([x for x,_,_ in G]):.2f} s, longest {G[-1][0]:.2f} s')
for name,sel in(('down within 0.1 s',lambda x:x<=.1),('later',lambda x:x>.1)):
    q=[g for x,_,g in G if sel(x)]; print(name,len(q))
    for dt in(-.5,-.4,-.3,-.2,-.15,-.1,-.05,0,.05,.1,.15,.2):
        v=[]
        for g in q:
            r=[r for r in g['rows'] if abs(r[C['tS']]-(g['back']['tS']+dt))<=.026 and r[C['tS']]<=(g['down'] or 9)]
            if r: v.append(r[0])
        if v: print(f"   {dt:+.2f} s: {len(v):2d} up, bar {med([r[C['reserve']] for r in v]):.2f} (under 0.3: {sum(r[C['reserve']]<.3 for r in v)}), lean {med([r[C['lean']] for r in v]):.0f}, nose {med([r[C['nose']] for r in v]):.0f}, feet carry {med([r[C['load']] for r in v]):.2f}, roll {med([r[C['roll']] for r in v]):.0f}, water {med([r[C['throughWater']] for r in v]):.1f} m/s")
