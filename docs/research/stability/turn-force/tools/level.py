# level.py <file.jsonl> [more]: a player's low turn on level water: up, best half second (g), least bar, by speed, hands and how long the stick is out
import json,sys,statistics as S
R=[json.loads(l) for f in sys.argv[1:] for l in open(f)]; u=lambda k: list(dict.fromkeys(r[k] for r in R))
for r in R: r.setdefault('amount',1)
print('%-9s %4s %-4s %-9s'%('hands','m/s','stk','arm')+''.join('| %-27s'%('stick %s s: up g bar(end) kept'%o) for o in u('out')))
for h in u('hands'):
    for v in u('speed'):
        for am,a in [(am,a) for am in u('amount') for a in u('arm')]:
            if not any((r['hands'],r['speed'],r['arm'],r['amount'])==(h,v,a,am) for r in R): continue
            o='%-9s %4s %-4g %-9s'%(h,v,am,a)
            for t in u('out'):
                x=[r for r in R if (r['hands'],r['speed'],r['arm'],r['out'],r['amount'])==(h,v,a,t,am)]
                if not x: o+='| %-27s'%'-'; continue
                up=[r for r in x if not r['fell']]; m=lambda k,q=x: S.median(r[k] for r in q)
                o+='| %-27s'%('%s %.2f %.2f(%s) %d° %.1f'%('%d/%d'%(len(up),len(x)) if len(x)>1 else ('up  ' if up else 'DOWN'),m('b5'),m('inTurn'),'%.2f'%m('least',up) if up else 'red %s'%x[0]['warn'],m('lean'),m('slow')))
            print(o)
