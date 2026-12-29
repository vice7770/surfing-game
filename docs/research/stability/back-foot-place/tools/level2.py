# the middle of the pairs (same stance, speed and time of the stick) against today's foot, half and half; falls of all
import json,sys,statistics as S
R=[json.loads(l) for l in open(sys.argv[1])]; b={(r['hands'],r['speed'],r['out']):r for r in R if r['foot']=='0.3' and r['front']==.5}
def row(x):
    def m(k,p,f=1):
        v=[(f*r[k],f*b[r['hands'],r['speed'],r['out']][k]) for r in x if r[k] is not None and b[r['hands'],r['speed'],r['out']][k] is not None]
        return '-' if len(v)<len(x)/2 else '%.*f (%+.*f)'%(p,S.median(q[0] for q in v),p,S.median(q[0]-q[1] for q in v))
    return ' | '.join([m('d05',0),m('d1',0),m('d2',0),m('b5',2),m('slip',1),m('v2',1,3.6),m('pitch',0),'%d of %d'%(sum(r['fell'] is not None for r in x),len(x))])
print('| speed | rear foot | front | 0.5 s | 1 s | 2 s | best pull 0.5 s | slip | km/h 2 s | nose up | falls |')
for v in (6,8,10,(8,10),(6,8,10)):
    for fr in (.5,.4,.15):
        for f in('0.3','0.22','0.15','0.09'):
            print('|',v,'|',f,'| %.0f %% |'%(fr*100),row([r for r in R if r['speed'] in (v if isinstance(v,tuple) else (v,)) and r['foot']==f and r['front']==fr]))
