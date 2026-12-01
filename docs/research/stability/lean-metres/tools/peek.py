import json,sys,statistics as st
from collections import defaultdict
O='/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/7f68bd0b-0784-4918-a0d6-f8978afbced6/scratchpad/38c/runs/ctl-braced'
F=['ask','rRoll','rBank','rYaw','roll','bank','rail','uA','aRest','dep','vS']
W=['cPA','cH','lL','qRid','aT']
acc=defaultdict(lambda: defaultdict(list))
for s in (1,2,3):
  for l in open(f'{O}/big_s{s}.jsonl'):
    if not l.startswith('{"kind":"o"') and not l.startswith('{"kind":"w"'): continue
    d=json.loads(l); sc=d['script']
    if not sc.endswith(('left','right')): continue
    sg=1 if sc.endswith('left') else -1
    t=d['tS']
    for lo in (1.0,1.25,1.5,1.75,2.0,2.25,2.5,2.75,3.0):
      if lo<=t<lo+0.25:
        st_=sc.split(':')[0]
        for k in (F if d['kind']=='o' else W):
          if k in d:
            v=d[k]; 
            if k in ('ask','rRoll','rBank','rYaw','roll','bank','rail','uA','aRest','cPA','qRid','aT'): v*=sg
            acc[(st_,lo)][k].append(v)
for st_ in ('none','compress','crouch'):
  print(st_)
  for lo in (1.0,1.25,1.5,1.75,2.0,2.25,2.5,2.75,3.0):
    a=acc[(st_,lo)]
    print(' ',lo,' '.join(f"{k}={st.median(a[k]):.3f}" for k in F+W if a[k]))
