# stripfoot.py TAG [arm,arm,arm] : the speed through the water at the foot of the strip, the same starts and hands side by side
import json,os,sys,glob,statistics as S
T=os.environ['TT']+'/runs/'; tag=sys.argv[1]; R={}; ST=None
for f in sorted(glob.glob(f'{T}{tag}-strip?.jsonl')):
    for l in open(f):
        d=json.loads(l)
        if d['kind']=='sea': ST=d['starts']; ARMS=list(d['arms'])
        if d['kind']=='ride': R[(d['arm'],d['wave'],d['name'])]=d
if len(sys.argv)>2: ARMS=sys.argv[2].split(',')
m=lambda L,p=None:'-' if not L else f'{S.median(L):.2f}'; keys=sorted({k[1:] for k in R}); kind=lambda w:'set down at the foot' if 'foot' in ST[w-1] else 'from high on the gentle part'
early=lambda d:d['fell'] is not None and d['fell']<.35
print(tag,'starts',len(ST),'hands',len({k[1] for k in keys}),'arms',ARMS)
for K in('from high on the gentle part','set down at the foot'):
    ks=[k for k in keys if kind(k[0])==K]; print(K,': rides an arm',len(ks))
    for a in ARMS:
        D=[R[(a,*k)] for k in ks if (a,*k) in R]; G=[d for d in D if d['m'].get('foot') is not None]; v=lambda i:[d['m']['v'][i] for d in G if d['m']['v'][i] is not None]
        print(f"  {a:8s} down within 0.35 s {sum(map(early,D))}, reach the foot (slope from under 8 to 10 deg) {len(G)}, still up 0.3 / 0.5 s later {sum(d['m']['v'][2] is not None for d in G)} / {sum(d['m']['v'][3] is not None for d in G)} | alone: before {m(v(0))} at {m(v(1))} +0.3 {m(v(2))} +0.5 {m(v(3))} | up after the foot, middle {m([(d['fell'] or d['ends'])-d['m']['foot'] for d in G])} s")
    i0=0 if K.startswith('from') else 1; C=[k for k in ks if all((a,*k) in R and R[(a,*k)]['m'].get('foot') is not None and R[(a,*k)]['m']['v'][i0] is not None and R[(a,*k)]['m']['v'][2] is not None for a in ARMS)]
    print(f"  the {len(C)} starts and hands that all have it, from {len({k[0] for k in C})} starts:",' | '.join(f"{a}: before {m([R[(a,*k)]['m']['v'][i0] for k in C])} -> +0.3 s {m([R[(a,*k)]['m']['v'][2] for k in C])}, slope there {m([R[(a,*k)]['m']['slopes'][0] for k in C])}" for a in ARMS))
    for lo,hi in((0,15),(15,25),(25,90)):
        q=[k for k in C if lo<=S.median([R[(a,*k)]['m']['slopes'][0] for a in ARMS])<hi]
        if q: print(f"     slope 0.3 s later {lo}..{hi}: {len(q)}:",' | '.join(f"{a} {m([R[(a,*k)]['m']['v'][i0] for k in q])} -> {m([R[(a,*k)]['m']['v'][2] for k in q])}" for a in ARMS))
    C5=[k for k in C if all(R[(a,*k)]['m']['v'][3] is not None for a in ARMS)]
    if C5: print(f"     0.5 s later, {len(C5)}:",' | '.join(f"{a} {m([R[(a,*k)]['m']['v'][i0] for k in C5])} -> {m([R[(a,*k)]['m']['v'][3] for k in C5])} (slope {m([R[(a,*k)]['m']['slopes'][1] for k in C5])})" for a in ARMS))
