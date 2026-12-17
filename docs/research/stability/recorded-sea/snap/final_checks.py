"""Audit the archived rows. Excludes independent copies of the same observations from summary statistics."""
from score import *
from recount import budget
from evidence import checks
from collections import Counter
import sys
def verify():
    fmain=read('build',False)
    final=read('station',False)
    other=read('coverage',False)
    assert fmain.keys()==final.keys()==other.keys()
    for k,g in final.items():
        assert not g.keys()&other[k].keys()
        g.update(other[k])
        assert g.keys()==fmain[k].keys()
        for i,r in g.items():
            b=fmain[k][i]
            assert r['rows'][:len(b['rows'])]==b['rows']
            assert [v[:35] for v in r['trace'][:len(b['trace'])]]==b['trace']
    check('full build repeat',final)
    checks(final)
    print('Identical on every overlapping AT and frame',sum(map(len,final.values())))
def details(G):
    S=eligible(G)
    C=[g for g in S if calc(g['S'])['up']]
    print('q >= .25',len(S),'S up',len(C),'threshold',math.ceil(len(C)/2))
    print('low speed under 3 m/s, kept',sum(g['S']['rows'][0][3]<3 for g in S))
    print('Fast and course range, proxy fin, survival on S survivors')
    for i in C[0]:
        R=[g[i] for g in C]
        A=[calc(r) for r in R]
        fast=[a for a in A if a['fast']]
        counts=(len(fast),sum(45<=a['own']<=75 for a in fast),sum(45<=a['own']<=75 and a['dwell']>=.15 for a in fast),sum(a['ok'] for a in fast))
        fl=[r for r,a in zip(R,A) if a['fast'] and not a['up']]
        local=[r for r,a in zip(R,A) if a['fast'] and a['local']>=.15]
        print(i,counts,'fast+standing',sum(a['up'] for a in fast),'fast with local dwell',len(local),'deadline slide',sum(a['window']>=.15 for a in A),'fast failures',Counter(r.get('fall',{}).get('test') for r in fl))
    for i in ('T','TZ','DZ','P','PZ','30Z','T30Z'):
        R=[g[i] for g in C]; A=[calc(r) for r in R]
        F=[r for r,a in zip(R,A) if a['fast']]
        B=[r for r in F if not calc(r)['up']]
        print(i,'fast',len(F),'fallen',len(B),'trigger',Counter((r['fall'].get('test'),r['fall']['across']) for r in B),
              'course', med(calc(r)['own'] for r in F),'zero margin/grip/knee',*(sum(r['fall'][c]==0 for r in B) for c in ('margin','grip','knee')),
              'median margin/grip/knee at 1 frame before fall',*(med(r['trace'][-1][c] for r in B) for c in (4,5,6)))
        for k in (42,48,51):
            t=[r['trace'][k] for r in F if len(r['trace'])>k]
            print('fast at',k,len(t),'wetC,side force,edge,grip,knee',*(round(med(x[c] for x in t),3) for c in (21,16,4,5,6)))
    for i in ('S','P','T'):
        R=[g[i] for g in S]
        frames=[x for r in R for x in r['trace'][25:49]]
        print(i,'whole .4-.8',len(frames),'all dry',sum(max(x[19:22])==0 for x in frames),
          'centre wet med/min',med(x[21] for x in frames), min(x[21] for x in frames),'centre air med/max',med(x[24] for x in frames),max(x[24] for x in frames),
          'all air above .75',sum(min(x[22:25])>.75 for x in frames))
    print('zero shifts:',Counter(g['S']['trace'][0][25] for g in S))
    print('all retained up at 2 or known fall',all(len(g[i]['trace'])>120 or g[i]['fell']!=None for g in S for i in g))
if __name__=='__main__':
    for run in sys.argv[1:]:
        if run=='verify':
            verify()
        else:
            print(run)
            G=read(run,False);details(G)
    budget()
