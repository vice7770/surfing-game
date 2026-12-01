"""3.8b: medians of the turn's state per stance and window (o rows; signs toward the steer). usage: turnstate.py <run dir>..."""
import json, statistics as st, sys
keys=['ask','rBank','bank','rRoll','pRoll','roll','rail','sRail','uA','aRest','rYaw','pYaw','uT','tw','dep']
for run in sys.argv[1:]:
  for stance in ['none','compress','crouch']:
    for win in [(1.0,1.5),(1.5,2.0),(2.0,2.5)]:
      vals={k:[] for k in keys}
      for seed in (1,2,3):
        for l in open(f'{run}/big_s{seed}.jsonl'):
            if '"kind":"o"' not in l: continue
            r=json.loads(l)
            sc=r['script']
            if not sc.startswith(stance+':') or sc.endswith('straight'): continue
            if not (win[0]<=r['tS']<win[1]): continue
            s=1 if sc.endswith('left') else -1
            for k in keys:
                if k in r: vals[k].append((1 if k=='dep' else s)*r[k])
      print(run.rsplit('/',1)[-1], stance, win, ' '.join(f"{k} {st.median(v):.1f}" for k,v in vals.items() if v))
