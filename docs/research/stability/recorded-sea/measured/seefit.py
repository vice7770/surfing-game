"""seefit.py <root/arm> <seas>: with `see.log`: the moment of the ankles foreseen 3, 6 and 9 ticks on (the spring by the picture) against what came, the push against what came, and the place by several ways of putting them together. Units: body weights times cm, body weights, cm"""
import json,sys
p,seas=sys.argv[1],sys.argv[2].split(',')
rms=lambda v:(sum(z*z for z in v)/len(v))**.5 if v else 0
E={k:[] for k in (3,6,9)}
for s in seas:
    for l in open(f'{p}/U/big_s{s}.jsonl'):
        if '"ride"' not in l[:20]: continue
        d=json.loads(l); se=d.get('se')
        if not se: continue
        for i,x in enumerate(se):
            if not x or i<6 or not se[i-6]: continue
            go,out,n,sp=x[:4]; mo=x[4:8]; pl=x[8:12]; o=se[i-6]
            for q,k in enumerate((3,6,9)):
                j=i+k
                if j<len(se) and se[j]: 
                    y=se[j]; E[k].append(dict(m=mo[q],M=y[1]*y[2],pl=pl[q],P=y[1],N=y[2],n0=o[2],nn=n,sp=sp,p0=o[1],go=go,t=i/60))
for k in E:
    e=E[k]; hot=[z for z in e if z['P']>0.10]
    for lab,L in (('all',e),('when it comes to over 10 cm',hot)):
        print(f"{k} ticks on, {lab} ({len(L)}): moment by the picture {100*rms([z['m']-z['M'] for z in L]):.2f}, by the late feel {100*rms([z['p0']*z['n0']-z['M'] for z in L]):.2f} | push: the late one {rms([z['n0']-z['N'] for z in L]):.3f}, of now {rms([z['nn']-z['N'] for z in L]):.3f}, always 1 {rms([1-z['N'] for z in L]):.3f} | place: Codex's {100*rms([z['pl']-z['P'] for z in L]):.2f}, spring over the late push {100*rms([z['m']/max(.2,z['n0'])-z['P'] for z in L]):.2f}, over the push that came {100*rms([z['m']/max(.2,z['N'])-z['P'] for z in L]):.2f}, the late place {100*rms([z['p0']-z['P'] for z in L]):.2f}")
