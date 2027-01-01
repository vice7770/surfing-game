# slope-along.py <slope.json> …: how fast the surfers on the endless wave run along the crest (their mean speed along it from the stand + 2 s until they fall or the run ends), for the rides that last 5 s or more; and the slowest angle of a white they would stay ahead of: atan(crest speed / speed along)
import json,sys,math,statistics as st
for p in sys.argv[1:]:
    d=json.load(open(p)); C=d['columns']; ix=C.index('x'); it=C.index('t'); rows=[]
    for r in d['rides']:
        if not r.get('hand') or r.get('stand') is None: continue
        end=r['fell'] if r.get('fell') else r['rows'][-1][it]
        life=end-r['stand']
        if life<5: continue
        a=[q for q in r['rows'] if r['stand']+2<=q[it]<=end]
        if len(a)<5: continue
        v=abs(a[-1][ix]-a[0][ix])/(a[-1][it]-a[0][it]); rows.append((r['hand'],r['S'],life,v,r['speed']))
    if not rows: print(p.split('/')[-1],'no ride of 5 s'); continue
    c=rows[0][4]; by={}
    for h,S,l,v,_ in rows: by.setdefault(h,[]).append((S,l,v))
    print(f"{p.split('/')[-1]}: crest {c:.2f} m/s")
    for h in sorted(by):
        x=by[h]; m=st.median(v for _,_,v in x)
        print(f"   {h:9s} "+', '.join(f"{S:.0f}° {l:.0f} s {v:.1f}" for S,l,v in sorted(x))+f"   | middle {m:.1f} m/s along: ahead of a white at {math.degrees(math.atan2(c,m)):.0f}° or more")
