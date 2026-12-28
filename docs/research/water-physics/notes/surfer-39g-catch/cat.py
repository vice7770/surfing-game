import json,sys,glob,math,statistics as st
# first s rows of each catch (script none:left), report pre-stand (tS null) medians
for name,pat in [('b1 D','39c/runs/b1/D/big_s*.jsonl'),('b1 K','39g/runs/b1/K/big_s*.jsonl'),('m8 T','39f/runs/m8/T/med_s*.jsonl'),('m8 K','39g/runs/m8/K/med_s*.jsonl')]:
    pre=[];post=[]; ctl=None
    for p in sorted(glob.glob(f'{sys.argv[1]}/{pat}')):
        for l in open(p):
            if l.startswith('{"kind":"control"') and ctl is None: c=json.loads(l); ctl=(c.get('hs'),c.get('tp'))
            if not l.startswith('{"kind":"s"'): continue
            r=json.loads(l)
            if r['script'] not in ('none:left','hisway:left'): continue
            slope=math.degrees(math.atan(math.hypot(*r['sl'])))
            row=dict(vW=r['vW'],vG=r['vG'],u=math.hypot(r['w'][0],r['w'][2]),wy=r['w'][1],w0y=r.get('w0y',r['w'][1]),cs=r.get('cs',float('nan')),fh=r.get('fh',float('nan')),ff=r.get('ff',float('nan')),aoc=r.get('aoc',float('nan')),slope=slope,atk=r['atk'],L=r['L'],Fpz=r['Fp'][2],pit=r['pit'],ph=r['ph'])
            (pre if r['tS'] is None else post).append(row) if r['tS'] is None or r['tS']<1 else None
    def med(rs,k): 
        v=[x[k] for x in rs if isinstance(x[k],(int,float))]; return st.median(v) if v else float('nan')
    print(name,'hs,tp',ctl,'pop-up rows',len(pre),'tS0-1 rows',len(post))
    for lab,rs in (('popup',pre),('tS0-1',post)):
        if rs: print('  ',lab,' '.join(f'{k}={med(rs,k):.2f}' for k in ['vW','vG','u','wy','w0y','cs','fh','ff','aoc','slope','atk','L','Fpz','pit']), 'u/c=%.2f'%(med(rs,'u')/med(rs,'cs')))
