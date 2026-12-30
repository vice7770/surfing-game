# show.py TAG [seas] [words in the name]: every ride in a line: where it was as the stick went over, the highest nose (T1) of the turn nearest to it by the time map's rules, the seconds after it, the quickest turning, the fall
import sys; sys.path.insert(0,sys.path[0]); from lib import *
f=lambda v,p='%5.2f':'  -  ' if v is None or not np.isfinite(v) else p%v
print('sea wave hand | throw at s: nose seen/from above, face, H, m/s through, balance | T1: s from throw, nose, face | T1-level, 30..-30, T1-45below, until still | least nose after | quickest turn deg/s, s from throw | lean | fall s from throw')
for r in runs(sys.argv[1],sys.argv[2].split(',') if len(sys.argv)>2 and sys.argv[2]!='all' else None):
    if len(sys.argv)>3 and not all(w in (r.name+' '+r.arm).split() for w in sys.argv[3].split()): continue
    th=throw(r); head='%s %d %-22s %-6s'%(r.sea,r.wave,r.name,r.arm)
    if th is None: print(head,'never threw, fell',f(r.fell)); continue
    i=at(r,th); e=min(len(r.t),i+120); T=[m for m in r.tops if m['moments'].get('T1') and abs(m['moments']['T1']['t']-th)<1.5]; m=min(T,key=lambda m:abs(m['moments']['T1']['t']-th)) if T else None
    q=r.rate[i:e]; k=i+int(np.nanargmin(q)) if np.isfinite(q).any() else i; s=r.seen[i:e]; low=np.nanmin(s) if np.isfinite(s).any() else None
    M=m['measures'] if m else {}
    print(head,'| %.2f: %s/%4.0f %.2f %.1f %4.1f %.2f |'%(th,f(r.seen[i],'%4.0f'),r.round[i],r.c('face')[i],r.c('faceHeight')[i],r.c('through')[i],r.c('reserve')[i]),
      (f(m['moments']['T1']['t']-th,'%+.2f')+' '+f(M.get('noseUp'),'%3.0f')+' '+f(M.get('faceTop'),'%.2f')) if m else '   no top    ','|',f(M.get('T1-T3')),f(M.get('T2-T4')),f(M.get('T1-T5')),f(M.get('T1-T6')),'|',f(low,'%4.0f'),'|',f(r.rate[k],'%5.0f'),f(r.t[k]-th,'%+.2f'),'|',f(np.nanmin(r.c('bank')[i:e]) if e>i else None,'%4.0f'),'|',f(None if r.fell is None else r.fell-th,'%+.2f'),r.cause or '')
