"""lightcount.py <base run> <run> … : rides that stood in all of them, by drive: how long they last, and who lasts 0.5 s longer or shorter than the base"""
import json,glob,sys
from statistics import median
R='runs/'  # the folder of the bench's runs
N=sys.argv[1:]; D={n:{} for n in N}
for n in N:
    for f in glob.glob(R+n+'/foot0/*/big_s*.jsonl'):
        g=f.split('/')[-2]; s=f.split('_s')[-1][:-6]; rows={}
        for l in open(f):
            if l.startswith('{"kind":"ride"'): d=json.loads(l); rows[(d['script'],d['wave'])]=d
            elif l.startswith('{"kind":"summary"'):
                d=json.loads(l); k=(d['script'],d['wave'])
                if k in rows: q=rows[k]; D[n][(g,s)+k]=(99 if d.get('fellAfterStand') is None else d['fellAfterStand'],q)
K=set.intersection(*[set(D[n]) for n in N])
wrap=lambda a:(a+180)%360-180
for g in ('T1','T2','C','U','P','all'):
    ks=[k for k in K if g in ('all',k[0])]
    if not ks: continue
    for n in N:
        F=[D[n][k][0] for k in ks]; T=[abs(wrap(D[n][k][1]['h'][119]-D[n][k][1]['h'][59])) for k in ks if len(D[n][k][1]['h'])>119]
        sp=[D[n][k][1]['v'][179] for k in ks if len(D[n][k][1]['v'])>179 and D[n][k][1]['v'][179] is not None]
        L=sum(D[n][k][0]-D[N[0]][k][0]>=.5 for k in ks); W=sum(D[N[0]][k][0]-D[n][k][0]>=.5 for k in ks)
        print(g.ljust(4),n.ljust(9),str(len(ks)).rjust(4),'| down by 2, 3, 5, 8 s',*(str(sum(x<u for x in F)).rjust(4) for u in (2,3,5,8)),'| nose in the stick\'s first second',f'{median(T):.0f}' if T else '-','| speed at 3 s',f'{median(sp):.1f}' if sp else '-','| longer',L,'shorter',W)
for n in N[1:]:
    print('-- shorter with',n)
    for k in sorted((k for k in K if D[N[0]][k][0]-D[n][k][0]>=.5),key=lambda k:D[n][k][0])[:14]: print('   ',k,D[N[0]][k][0],'->',D[n][k][0])
