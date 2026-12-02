"""Coordinator's own check of 3.8e's long-turn 'given back' claim: Compress (and Crouch) turns up at tS 3.0 in all of
E-M-long, M-long and braced-long (and E-H-keep-long), H by 3.0 (hdg tS 1.0 -> 3.0, world, toward the steer), arm - braced-long."""
import json, sys, statistics as st
P='/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad'
runs={'EM':P+'/38e/runs/E-M-long','EHk':P+'/38e/runs/E-H-keep-long','M':P+'/38d/runs/M-long','B':P+'/38d/runs/braced-long'}
wrap=lambda d:(d+180)%360-180
up=lambda r,t: r['stood'] and (not r['fell'] or r['fellAt']>t) and not r.get('cut')
D={}
for n,d in runs.items():
    L={r['id']:r for r in map(json.loads,open(d+'/rides.jsonl'))}
    Hd={}
    for s in (1,2,3):
        for l in open(f'{d}/big_s{s}.jsonl'):
            if not l.startswith('{"kind":"o"'): continue
            x=json.loads(l)
            if 'rid' in x: continue
            t=round(x['tS'],2)
            if t in (1.0,3.0) and abs(x['tS']-t)<0.009:
                Hd.setdefault(f"big:s{s}:w{x['wave']}:{x['script']}",{})[t]=x['hdg']
    D[n]=(L,Hd)
for stance in ('compress','crouch'):
    ids=[k for k in D['B'][0] if k.split(':')[3]==stance and k.split(':')[4] in ('left','right')]
    for arm in ('EM','EHk'):
        common=[k for k in ids if all(k in D[n][0] and up(D[n][0][k],3.0) and 1.0 in D[n][1].get(k,{}) and 3.0 in D[n][1].get(k,{}) for n in (arm,'M','B'))]
        def h(n,k):
            g=1 if k.endswith('left') else -1
            return g*wrap(D[n][1][k][3.0]-D[n][1][k][1.0])
        da=[h(arm,k)-h('B',k) for k in common]; dm=[h('M',k)-h('B',k) for k in common]
        print(f"{stance} {arm}: {len(common)} rides up in {arm}, M-long, braced-long; {arm}-B median {st.median(da):+.1f} mean {st.mean(da):+.1f}; M-B median {st.median(dm):+.1f} mean {st.mean(dm):+.1f}")
        if stance=='compress' and arm=='EM':
            for k in sorted(common,key=lambda k:-(h('M',k)-h('B',k)))[:6]:
                print(f"   {k}: M-long {h('M',k):.1f}  {arm} {h(arm,k):.1f}  braced-long {h('B',k):.1f}")
