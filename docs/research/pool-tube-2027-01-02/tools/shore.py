# python3 shore.py <ride.json>…: rides by the place along the waves' way (SHORE) and the side (ALONG)
import json,sys,os
for f in sys.argv[1:]:
    d=json.load(open(f)); c=d['columns']; i={k:n for n,k in enumerate(c)}; sx,sz=d['sea']['start']
    print(os.path.basename(f),'rides',len(d['rides']),'missed',[(m['along'],m.get('shore'),m['from'],m['why']) for m in d['missed']])
    for key in sorted({(r['along'],r.get('shore') or 0,r['from']) for r in d['rides']},key=lambda k:(k[0],k[1],-(k[2] or 0))):
        L=[r for r in d['rides'] if (r['along'],r.get('shore') or 0,r['from'])==key]; say=[]
        for q in L:
            if q['stand'] is None: say.append(f"{q['hand'][:12]} no"); continue
            t=(q['fell'] if q['fell'] is not None else q['stand']+20)-q['stand']; cov=sum(w[i['covered']] for w in q['rows'])*0.1
            say.append(f"{q['hand'][:12]} {t:4.1f}{'' if q['fell'] is not None else '+'}{f' (tube {cov:.1f})' if cov>=0.3 else ''} {q['cause'] or ''}")
        r=next((q for q in L if q['stand'] is not None),L[0]); s=r['stand']; row=next((w for w in r['rows'] if s is not None and w[i['t']]>=s),r['rows'][-1])
        print(f"   along {key[0]:+g} shore {key[1]:+g} from {key[2]}: stands at {row[i['z']]-sz:+.0f} z, lip {row[i['lip']]:5.1f} m behind | "+' | '.join(say))
