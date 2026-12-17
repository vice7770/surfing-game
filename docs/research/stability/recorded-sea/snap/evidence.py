"""Mechanisms, counts and sensitivity checks, computed from frames pooled across named starts."""
from score import *
from collections import Counter
def p(*xs):
    print(*(round(x,4) if type(x)==float else x for x in xs))
def frames(S,i,a=25,b=60):
    return [t for g in S for t in g[i]['trace'][a:b+1]]
def describe(S,i,a,b):
    # Signed impulse in this fixed window, same cohort for all terms.
    W=[g[i]['trace'] for g in S if len(g[i]['trace'])>b]
    impulses=[[y-x for x,y in zip(t[a][26:35],t[b][26:35])] for t in W]
    p(i,a,b,len(W), 'F P R B A O G C total',*(med(u) for u in zip(*impulses)),
      'water',med(sum(x[:6]) for x in impulses),'pair P/H',*(med(sum(x[k] for x in t[a+1:b+1])/60 for t in W) for k in (15,17)))
def stations(S,i,polarity):
    # Pool frame observations, not per-start medians. Count all and flag weak/cancelling loads.
    w=[(k,t) for k,g in enumerate(S) for t in g[i]['trace'][25:61] if polarity*t[2]>18]
    z=[(k,t) for k,t in w if t[35]*60>100]
    v=[t for k,t in z]
    p(i,polarity,'seen',len(w),'in',len(set(k for k,t in w)),'loaded',len(v),'in',len(set(k for k,t in z)),
      'patch station',med(t[36]/t[35] for t in v),'patch/abs',med(t[35]/t[37] for t in v),'side force',med(60*t[35] for t in v),
      'normal, body, request, pair P,H',*(med(t[c] for t in v if t[c]!=None) for c in (13,9,10,15,17)),
      'Pboard',med(60*(t[27]-prior[27]) for g in S for prior,t in zip(g[i]['trace'][24:60],g[i]['trace'][25:61]) if polarity*t[2]>18 and t[35]*60>100))
    for cutoff in (50,200):
        p(' cutoff',cutoff,med(t[36]/t[35] for k,t in w if t[35]*60>cutoff))
def paircheck(G,U):
    assert set(G)==set(U)
    n=0
    for key,g in U.items():
        for i,r in g.items():
            b=G[key][i]
            assert r['rows'][:len(b['rows'])]==b['rows']
            assert [v[:35] for v in r['trace'][:len(b['trace'])]]==b['trace']
            n+=1
    print('station repeat identical on overlapping AT and frames',n)
def mechanisms(S,U):
    C=[g for g in S if len(g['S']['trace'])>120]
    p('N and S up',len(S),len(C))
    for i in ('S','SZ','P','PZ','T','TZ','LZ','30Z','DZ'):
        for a,b in [(24,42),(39,51),(24,60)]:
            describe(S,i,a,b)
    for i in ('PZ','TZ','15Z','30Z','T30Z','DZ'):
        stations(U,i,1)
        if '30' in i or i=='DZ':stations(U,i,-1)
    for i in ('S','P','T','SZ','PZ','TZ','LZ','30Z','T30Z','DZ'):
        W=frames(S,i,25,48)
        p(i,'0.4-.8: median immersion/air, min wetC max air',*(med(x[k] for x in W) for k in (19,20,21,22,23,24)),
          min(x[21] for x in W),max(x[24] for x in W),'all dry',sum(max(x[19:22])==0 for x in W),len(W))
        a=[(calc(g[i]),g[i]) for g in C]
        f=[(q,r) for q,r in a if q['fast']]
        lost=[r for q,r in f if not q['up']]
        p('fast own,dwell,window',len(f),med(q['own'] for q,r in f),med(q['dwell'] for q,r in f),sum(q['window']>=.15 for q,r in f),
          'fast,way,window,up',sum(q['ok'] and q['window']>=.15 for q,r in a),
          'fails',len(lost),Counter((r['fall'].get('test'),r['fall']['limit'],r['fall']['across']) for r in lost),
          'edge/grip/knee',*(med(r['fall'][c] for r in lost) for c in ('margin','grip','knee')),
          'all falls',Counter(r['fall'].get('test') for q,r in a if not q['up']))
        p('fin tail in / out, local out, window out',sum(dwell([-t[2] for t in r['trace'][:121]])>=.15 for q,r in a),
          sum(q['dwell']>=.15 for q,r in a),sum(q['local']>=.15 for q,r in a),sum(q['window']>=.15 for q,r in a),
          'peak torque',med(max(t[11] for t in r['trace'][:61]) for q,r in a))
    for i in ('S','P','T','SZ','PZ','TZ','LZ','30Z','T30Z','DZ'):
        t=frames(S,i,39,48)
        p(i,'0.65-.8 angle,go,body,normal,pressureSide,pairP,pairH',*(med(x[c] for x in t) for c in (2,10,9,13,14,15,17)))
    for i in ('P','T'):
        for end in (25,30,42,60):
            pairs=[(g[i]['trace'],g[i+'Z']['trace']) for g in S if min(len(g[u]['trace']) for u in (i,i+'Z'))>end]
            p(i,end,'paired',len(pairs),'deltas zero minus whole fin, pressure, rider, total',*(med((y[end][c]-y[24][c])-(x[end][c]-x[24][c]) for x,y in pairs) for c in (26,27,33,34)),
            'nose,own,fin',*(med((y[end][c]-x[end][c]+180)%360-180 for x,y in pairs) for c in (0,1,2)))
def checks(G):
    for g in G.values():
        for i,r in g.items():
            t=r['trace']
            # No effects until the start of the release, then zero additional fin impulse on full release.
            if i[-1] in 'HhZzq':
                start=36 if i[0]=='L' else 24
                b=g['T' if i[0]=='L' else i[:-1]]['trace']
                assert t[:start+1]==b[:start+1]
                for k,x in enumerate(t[1:]):
                    h={'H':.5,'h':.5,'Z':0,'z':0,'q':.25}[i[-1]]
                    gain=1 if k<start else h if i[-1] not in 'hz' else h+(1-h)*min(1,max(0,(k-start-12)/12))
                    assert abs(gain-x[25])<.000001
            else:assert all(x[25]==1 for x in t)
    print('All release schedules and paired pre-release frames agree')
if __name__=='__main__':
    A=[];B=[]
    for run in sys.argv[1:]:
        G=read(run,False);checks(G)
        U=read('station',False) if run=='build' else G
        if run=='build':paircheck(G,U)
        print('max patch check error (N)',max(abs(t[39]) for g in U.values() for r in g.values() for t in r['trace']))
        A+=eligible(G); B+=eligible(U)
    mechanisms(A,B)
