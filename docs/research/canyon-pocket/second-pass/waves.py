import json,statistics as st,collections,sys
def load(f):
    for l in open(f):
        try: d=json.loads(l)
        except Exception: continue
        if 'rows' in d: yield d
med=lambda v: '%3.0f'%st.median(v) if v else '  -'
for f in sys.argv[1:]:
    last={}; P=collections.defaultdict(list)
    for d in load(f):
        d['R']={r['d']:r for r in d['rows']}; p=last.get(d['id']); last[d['id']]=d
        if not p or d['t']-p['t']>0.11: continue
        v=(d['front']-p['front'])*d['way']/(d['t']-p['t'])
        if v<0.5 or 0 not in d['R'] or d['R'][0]['H']<1: continue
        P[d['id']].append(d)
    print(f.split('/')[-1],'pieces',len(P),'samples',sum(map(len,P.values())))
    for i,L in sorted(P.items(),key=lambda a:a[1][0]['t']):
        a=lambda x:[d['R'][x]['hh'] for d in L if x in d['R'] and d['R'][x]['hh'] is not None]
        b=[]
        for d in L:
            c=[(d['R'][x]['hh'],x) for x in d['R'] if -8<=x<=12 and d['R'][x]['hh'] is not None]
            if c and d['t']>L[0]['t']+3: b.append(max(c)[1])
        print('  ',i,'%.1f to %.1f, %.1f s moving, front %.0f to %.0f'%(L[0]['t'],L[-1]['t'],len(L)*.1,L[0]['front'],L[-1]['front']),'| -6',med(a(-6)),' -2',med(a(-2)),' 0',med(a(0)),' 2',med(a(2)),' 4',med(a(4)),'| steepest at',st.median(b) if b else '-','m, behind by over 1 m in %s'%('%.0f %%'%(100*sum(x<-1 for x in b)/len(b)) if b else '-'))
