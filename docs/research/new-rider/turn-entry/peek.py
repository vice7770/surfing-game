import json,sys
F=sys.argv[1]; want=sys.argv[2]; wave=int(sys.argv[3])
rows={}
for l in open(F):
    d=json.loads(l)
    if d.get('script')!=want or d.get('wave')!=wave: continue
    k=d['kind']
    if k in('f','o','b','w'): rows.setdefault(round(d['tS'],3),{})[k]=d
for t in sorted(rows):
    if 0.9<=t<=2.05 and int(round(t*60))%3==0:
        r=rows[t]; f=r.get('f',{}); o=r.get('o',{}); b=r.get('b',{}); w=r.get('w',{})
        print(f"{t:5.2f} st{f.get('st')} yaw{f.get('yaw'):7.1f} hdg{o.get('hdg'):7.1f} ask{o.get('ask'):6.1f} bank{o.get('bank'):6.1f} roll{o.get('roll'):6.1f} rail{o.get('rail'):6.1f} fL{o.get('fL'):6.1f} tA{o.get('tA'):6.1f} uA{o.get('uA'):7.3f} uT{o.get('uT'):7.1f} sent{b.get('kSent')} lim{b.get('kLimA')},{b.get('kLimT')} kLean{b.get('kLean')} kTw{b.get('kTw')} aSat{o.get('aSat')} res{f.get('res')} aT{w.get('aT')} rRid{o.get('rRider')} twA{o.get('twA')} cap{o.get('cap')} want{o.get('want')}")
