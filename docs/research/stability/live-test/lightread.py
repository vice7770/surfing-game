"""lightread.py <run> … : every ride of a run on Big 2 wave 9 (lightleg.py's test), when it ended, and the last half second of the early falls"""
import json,glob,sys
R='runs/'  # the folder of the bench's runs
T={}
for n in sys.argv[1:]:
    for f in sorted(glob.glob(R+n+'/foot0/*/big_s*.jsonl')):
        g=f.split('/')[-2]; rows={}
        for l in open(f):
            if l.startswith('{"kind":"ride"'): d=json.loads(l); rows[(d['script'],d['wave'])]=d
            elif l.startswith('{"kind":"summary"'):
                d=json.loads(l); k=(d['script'],d['wave']); q=rows.get(k)
                if q is None: continue
                i=min(len(q['h'])-1,119); T.setdefault((g,k[0].split(':')[-1] if g!='C' else k[0],k[1]),{})[n]=(d.get('fellAfterStand'),q['h'][i]-q['h'][0],q)
print('ride'.ljust(34),' '.join(n.rjust(12) for n in sys.argv[1:]),'   (seconds up; nose turned by 2 s)')
for k,v in sorted(T.items(),key=lambda x:str(x[0])):
    print(str(k).ljust(34),' '.join((('up' if v[n][0] is None else f'{v[n][0]:.2f}')+f' {abs(v[n][1]):3.0f}').rjust(12) if n in v else '--'.rjust(12) for n in sys.argv[1:]))
for k,v in sorted(T.items(),key=lambda x:str(x[0])):
    for n in sys.argv[1:]:
        if n in v and v[n][0] is not None and v[n][0]<3:
            q=v[n][2]; N=len(q['h']); g=lambda c,i:(str([round(x,3) for x in q[c][i] if x is not None]) if isinstance(q[c][i],list) else '%.2f'%q[c][i]) if c in q and i<len(q[c]) and q[c][i] is not None else '--'
            print('  ',k,n,'t/lean/roll/load/place:',' | '.join(f"{(i+1)/60:.2f} {q['b'][i]:.0f} {q['r'][i]:.0f} {g('ld',i)} {g('cp',i)}" for i in range(max(0,N-34),N,4)))
