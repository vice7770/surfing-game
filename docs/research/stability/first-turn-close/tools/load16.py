#!/usr/bin/env python3
"""load16.py: order 16's store: the owner's start, one surfer a wave, every hand, today and with the new rise, from rides already there. Writes seas/first16.pickle: {(size,sea,wave,hand): {'end':…, 'p':[row,…]}} and the columns."""
import json,pickle,glob,os,collections
T=__import__('os').environ.get('RIDES','.')+'/'; R={}; S={}; src=collections.Counter(); COLS=None; opts=collections.defaultdict(set)
def read(p,keep):
    global COLS
    n=os.path.basename(p)[:2]; size,sea=n[0],int(n[1]); got={}
    with open(p) as f:
        for l in f:
            h=l[:14].replace(' ','')
            if h.startswith('{"kind":"p"') or h.startswith('{"kind":"end') or h.startswith('{"kind":"sta') or h.startswith('{"kind":"con'):
                d=json.loads(l)
                if d['kind']=='control': COLS=d['cols']; opts[(d['line'],d['build'],d.get('options'))].add(os.path.relpath(p,T)); continue
                if d.get('start',0) or not keep(d['style']): continue
                k=(size,sea,d['wave'],d['style']); g=got.setdefault(k,{'p':[]})
                if d['kind']=='p': g['p'].append(d['p'])
                elif d['kind']=='end': g['end']=d
                else: g['stand']=d
    for k,g in got.items():
        if k in R or 'end' not in g or g['end']['stand'] is None: continue
        R[k]=g; src[(os.path.relpath(p,T).split('/')[0],k[3].split('-')[0].replace('+path',''))]+=1
base=lambda s:s.replace('+path','')
for p in sorted(glob.glob(T+'new15/*n.jsonl')): read(p,lambda s:True)
for d in('m1','out15','out'):
    for p in sorted(glob.glob(T+d+'/[MB][1-9]n.jsonl')): read(p,lambda s:base(s).startswith(('r2-','none-')) and '+told' not in s)
pickle.dump((COLS,R),open(T+'seas/first16.pickle','wb'))
print(len(R),'rides',len({k[:3] for k in R}),'waves'); print(COLS)
for k,v in sorted(src.items()): print(k,v)
for k,v in opts.items(): print(k,len(v),sorted(v)[:4])
