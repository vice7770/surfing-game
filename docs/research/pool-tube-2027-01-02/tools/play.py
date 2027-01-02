# python3 play.py <ride.json>…: rides from the ride's own start (PLAY): on which wave each player stood up, when, where, and what came of it
import json,sys,os
P=os.environ.get('PLAYS','a0.5,a2,a4,a6,w30,w20,w12').split(',')
for f in sys.argv[1:]:
    d=json.load(open(f)); c=d['columns']; i={k:n for n,k in enumerate(c)}; sx,sz=d['sea']['start']
    print(os.path.basename(f), 'rides',len(d['rides']),'missed',len(d['missed']))
    for m in d['missed']: print('   never stood:',P[m['from']],{k:m.get(k) for k in ('why','passed','x','z','t')})
    hands=[]; [hands.append(r['hand']) for r in d['rides'] if r['hand'] not in hands]
    for k,p in enumerate(P):
        L=[r for r in d['rides'] if r['from']==k]
        if not L: continue
        r=L[0]; s=r['stand']; row=next((w for w in r['rows'] if s is not None and w[i['t']]>=s),r['rows'][-1])
        say=[]
        for h in hands:
            for q in L:
                if q['hand']!=h: continue
                if q['stand'] is None: say.append(f'{h[:14]} no'); continue
                t=(q['fell'] if q['fell'] is not None else q['stand']+20)-q['stand']; cov=sum(w[i['covered']] for w in q['rows'])*0.1
                say.append(f"{h[:12]} {t:.1f} s{'' if q['fell'] is not None else '+'}{f' ({cov:.1f} in the tube)' if cov>=0.3 else ''} {q['cause'] or ''}")
        print(f"   {p:5} wave {r['wave']}, pop at {r['pop']:.1f} s, {row[i['x']]-sx:+.1f} x {row[i['z']]-sz:+.1f} z from the start, lip {row[i['lip']]:.1f} m behind, {row[i['ahead']]:.1f} ahead of the crest | "+' | '.join(say))
