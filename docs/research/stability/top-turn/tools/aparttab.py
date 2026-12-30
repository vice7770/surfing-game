# aparttab.py DIR DIR2 NAMES : the parts table, the old hull beside the mended one
import re,sys
def one(p):
    try: s=open(p).read()
    except OSError: return ''
    m=re.search(r'nose (-?\d+) at ([\d.]+), 45 below after ([\d.]+|-) s.*?(?:above the crest ([\d.]+) s)?, stands ([\d.]+) s',s)
    if not m: return 'no highest nose' if 'no highest nose' in s else '?'
    return f"{m[1]} at {m[2]}, "+('never' if m[3]=='-' else m[3]+' s')
a,b,n=sys.argv[1:4]
for k in open(n).read().split(): print(f"{k:22s} | {one(f'{a}/{k}.log'):24s} | {one(f'{b}/{k}.log')}")
