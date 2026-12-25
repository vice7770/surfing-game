"""ends15.py <out.gz> <folder>=<form of +path>[,<form of the hands without it, today if not said>] ...: the end of every ride, each line with its form, size, sea and hand. The same ride met twice has to end the same."""
import sys,json,gzip,glob,re
KEEP=('stand','fell','cause','lost','crest','far','top','push'); S={}; n={}; again=0; out=gzip.GzipFile(sys.argv[1],'wb',9,mtime=0)
for a in sys.argv[2:]:
    folder,form=a.split('='); form,bare=(form.split(',')+['today'])[:2]
    for f in sorted(glob.glob(folder+'/*.jsonl')):
        m=re.search(r'/([MB])(\d+)n?\.jsonl$',f)
        if not m: continue
        c=None; done=False; rows=[]
        for l in open(f):
            k=re.search(r'"kind": ?"(\w+)"',l[:40])[1]
            if k=='end': rows.append(json.loads(l))
            elif k=='control': c=json.loads(l)
            elif k=='done': done=True
        assert done and c['seed']==int(m[2]) and c['swell']=={'M':'medium','B':'big'}[m[1]],f
        for o in rows:
            path=o['style'].endswith('+path'); r=dict(form=form if path else bare,size=c['swell'],sea=c['seed'],wave=o['wave'],hand=o['style'].removesuffix('+path')); key=tuple(r.values()); r.update({k:o[k] for k in KEEP if k in o})
            if key in S:
                assert all(S[key].get(k)==r.get(k) for k in('stand','fell','lost')),(key,S[key],r); again+=1; continue
            S[key]=r; out.write((json.dumps(r,separators=(',',':'))+'\n').encode()); n[r['form']]=n.get(r['form'],0)+1
out.close(); print(n,'met twice, the same',again)
