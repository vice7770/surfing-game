import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); from striptop import load,m
R,ST,H=load(sys.argv[1]); ok=lambda d:'c45' in d['m'] and d['m']['top']['nose']>=10 and d['m']['at45']['foam']>=0
for arm in H['arms']:
    Z=[d for d in R if d['arm']==arm and d['m'].get('top') and d['name'].split()[0]!='alone' and d['m']['throw']['foam']>=0]; print(arm,len(Z),'thrown in front of the white')
    for k,e,cuts in(('water at the throw','slope',(0,10,15,20,30,45,90)),('water at the highest nose','slope',(0,10,15,20,25,30,45,90)),('height at the highest nose','face',(-1,.15,.3,.5,.75,2))):
        w='throw' if 'throw' in k else 'top'; print('  ',k,' | '.join(f"{lo}-{hi}: {sum(map(ok,q))}/{len(q)} ({len({d['wave'] for d in q if ok(d)})} st)" for lo,hi in zip(cuts,cuts[1:]) for q in [[d for d in Z if lo<=d['m'][w][e]<hi]]))
    c=[d for d in Z if ok(d)]
    if c: b=sorted(c,key=lambda d:-(d['m']['sTop']['nose'] if d['m'].get('sTop') else 0)); print('   the ones with the highest nose as seen:'); [print('     ',d['wave'],ST[d['wave']-1],d['name'],'seen',d['m']['sTop'],'s20/45',d['m'].get('s20'),d['m'].get('s45'),'| above',d['m']['top']['nose'],d['m']['c45'],'face',d['m']['top']['face'],'falls',d['fell'],'throw',d['m']['throw']['t']) for d in b[:6]]
    s=[d for d in Z if 's45' in d['m'] and d['m']['sTop']['foam']>=0 and d['m']['sTop']['nose']>=10]; print('   seen from 10 up or more to 45 below:',len(s),len({d['wave'] for d in s}),'starts; highest nose seen',m([d['m']['sTop']['nose'] for d in s]),'in',m([d['m']['s45'] for d in s]),'s; at',m([d['m']['sTop']['face'] for d in s]))
