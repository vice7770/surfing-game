# onespec.py SPEC OUT : one round of searide.ts with a spec written by hand, its rows kept (`OUT-sL.jsonl`, `.f32`)
import os,sys,json
T=os.environ['TT']; SPEC,OUT=sys.argv[1:3]; LN=int(os.environ.get('LANES','1')); sys.argv=['seek2.py','onespec','1','1',str(LN)]
src=open(T+'/py/seek2.py').read().rsplit('main()',1)[0]; exec(src)
seaopen('all')
for l,(q,_) in enumerate(SEAP): q.stdin.write(json.dumps({'spec':SPEC,'out':f'{OUT}-s{l}'})+'\n'); q.stdin.flush()
for q,_ in SEAP:
    while True:
        s=q.stdout.readline()
        if not s or s.strip()=='ok': break
for q,_ in SEAP: q.stdin.close(); q.wait()
print('done',OUT)
