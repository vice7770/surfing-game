"""near3.py <near-copy files>: of the near-copies of one ride (the stick and R2 a few hundredths of a second earlier or later), how many are down by 5 s, today and with the new rise; every second too."""
import json,sys
for f in sys.argv[1:]:
    C=None; E={}; done=False
    for l in open(f):
        if '"kind":"control"' in l: C=json.loads(l)
        elif '"kind":"end"' in l:
            o=json.loads(l)
            if o['stand'] is not None: E[o['wave'],o['style']]=o
        elif '"kind":"done"' in l: done=True
    down=lambda e:min([v for v in((e['fell']-e['stand']) if e['fell'] is not None else None,e['lost']) if v is not None],default=99)
    for w in sorted({w for w,_ in E}):
        T={s:down(e) for (x,s),e in E.items() if x==w and not s.endswith('+path') and s+'+path' in {b for a,b in E if a==w}}; N={s:down(E[w,s+'+path']) for s in T}
        print(f,'whole' if done else 'NOT WHOLE',C['swell'],'sea',C['seed'],'wave',w,len(T),'near-copies; down by 5 s: today',sum(v<5 for v in T.values()),'new',sum(v<5 for v in N.values()),'| both',sum(T[s]<5 and N[s]<5 for s in T),'only today',sum(T[s]<5<=N[s] for s in T),'only new',sum(N[s]<5<=T[s] for s in T))
        print('    down by',{t:(sum(v<t for v in T.values()),sum(v<t for v in N.values())) for t in(1.2,1.5,1.8,2,2.5,3,3.5,4,4.5,5)})
        print('    names',sorted(T)[:6],'...')
