import json,sys,statistics as S
R=json.load(open(sys.argv[1])); K=['gpu50','gpu95','gpu99','gap50','gap95','gap99','gapMax','page50','page95','ownMean','own95','fps','late','sea','step50','step95','load']
for r in R: print(r['round'],r['view'],r['arm'],*[r[k] for k in K],r['canvas'],r['draws'],r['tris'],r['pieces'],r['errors'],r['seaFrom'],r['seaTo'])
print()
arms=list(dict.fromkeys(r['arm'] for r in R))
for v in dict.fromkeys(r['view'] for r in R):
    for a in arms:
        q=[r for r in R if r['view']==v and r['arm']==a]
        if q: print(v,a,' '.join(f"{k} {S.median(r[k] for r in q):.2f}[{min(r[k] for r in q)}-{max(r[k] for r in q)}]" for k in K if k!='load'))
    for a in arms:
        if a=='off': continue
        for k in('gpu50','gpu95','gpu99','page50','page95','step50'):
            d=[next(r[k] for r in R if r['view']==v and r['arm']==a and r['round']==n)-next(r[k] for r in R if r['view']==v and r['arm']=='off' and r['round']==n) for n in sorted({r['round'] for r in R})if all(any(r['view']==v and r['arm']==x and r['round']==n for r in R) for x in(a,'off'))]
            print('  ',v,a,'- off',k,[round(x,2) for x in d])

print()
for r in R:
    F=[f for f in r.get('foam',[]) if f]
    if F and len(F[0])>1:
        V=[f for f in F if f[1]>0]; near=[f[2] for f in V]; land=[f[3] for f in V if f[3] is not None]
        print('foam in the picture',r['round'],r['view'],r['arm'],f"{len(V)} of {len(F)} looks = {100*len(V)/len(F):.0f} %",'| nearest %.1f m, median %.1f'%(min(near),S.median(near)) if near else '',f"| within 15 m {100*sum(n<15 for n in near)/len(F):.0f} %, 25 m {100*sum(n<25 for n in near)/len(F):.0f} %",'| nearest landing %.1f, seen in %d %%'%(min(land),100*len(land)/len(F)) if land else '| no landing seen',f"| share of the picture median {100*S.median(f[4] for f in F):.1f} %, most {100*max(f[4] for f in F):.1f} %")
