"""feet.py <root> <arms> <seas>: what the feet really press with after the stand (`ct` of pulse.ts: the contact's own push, body weights; where it presses, m from the board's middle line), tenth by tenth, for the rides that fall before 2 s and for the others."""
import json,sys,statistics as st
root,arms,seas=sys.argv[1],sys.argv[2].split(','),sys.argv[3].split(',')
for arm in arms:
    R={}
    for s in seas:
        for l in open(f'rs/runs/{root}/{arm}/U/big_s{s}.jsonl'):
            d=json.loads(l)
            if d['kind'] in('km','summary'): R.setdefault((s,d['wave'],d['script']),{}).setdefault(d['kind'],[]).append(d)
    early=[v for v in R.values() if v.get('summary') and v['summary'][0].get('fellAfterStand') is not None and v['summary'][0]['fellAfterStand']<2 and v.get('km')]
    late=[v for v in R.values() if v.get('summary') and (v['summary'][0].get('fellAfterStand') is None or v['summary'][0]['fellAfterStand']>=2) and v.get('km')]
    for nm,Q in (('fall before 2 s',early),('others',late)):
        print(f"{arm} {nm}: {len(Q)} rides")
        if not Q: continue
        rows=[]
        for a in range(0,15):
            c=[]
            for v in Q:
                k=[r for r in v['km'] if a*6<=r['n']<(a+1)*6]
                if len(k)==6: c.append((st.mean(r['ct'][0] for r in k),min(r['ct'][0] for r in k),max(abs(r['ct'][2]) for r in k),abs(k[-1]['x'][2])*57.3,abs(k[-1]['x'][0])*57.3))
            if c: rows.append(f"{a/10:.1f}s n{len(c)} push {st.median(x[0] for x in c):.2f} (least {min(x[1] for x in c):.2f}) edge {st.median(x[2] for x in c)*100:.1f}cm lean {st.median(x[3] for x in c):.0f} roll {st.median(x[4] for x in c):.0f}")
        print('   '+'\n   '.join(rows))
    if early:
        e=[]
        for v in early:
            k=v['km'][-12:]; e.append((v['summary'][0]['script'],v['summary'][0]['wave'],round(v['summary'][0]['fellAfterStand'],2),'push in the last 0.2 s',round(min(r['ct'][0] for r in k),2),round(st.median(r['ct'][0] for r in k),2),'cm out',round(max(abs(r['ct'][2]) for r in k)*100,1)))
        for x in e[:14]: print('   ',*x)
