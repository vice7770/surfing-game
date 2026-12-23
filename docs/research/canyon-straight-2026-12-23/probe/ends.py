# ends.py <run>[:start] ...: every ride that stood: what became of it
import json,os,sys
D=os.environ['OUTDIR']+'/'
for a in sys.argv[1:]:
    p,_,only=a.partition(':'); rows=[json.loads(l) for l in open(D+p+'.jsonl')]; S=rows[0]['starts']
    for e in rows:
        if e['kind']!='end' or not e['stand'] or (only and e['start']!=int(only)): continue
        k=lambda r:(r.get('wave'),r.get('start'),r.get('style'))==(e['wave'],e['start'],e['style'])
        f=[r for r in rows if r['kind']=='f' and k(r)]; z=[r for r in rows if r['kind']=='stand' and k(r)]
        up=min(e['fell']-e['stand'] if e['fell'] else 99,e['lost'] or 99); at=lambda s:(lambda q:f"{q['x']:.0f}/{-q['z']:.0f} {q['v']:.1f} m/s {q['slope']:.0f} deg")(min(f,key=lambda r:abs(r['tS']-s))) if f and f[-1]['tS']>=s-.2 else '-'
        print(f"{p} x{S[e['start']]['x']:.0f}/{-S[e['start']]['z']:.0f} w{e['wave']:<2d} {e['style']:8s} up {up:4.1f} fell {e['fell'] and round(e['fell']-e['stand'],1)} lost {e['lost']} {e['cause']} {e['refusal']} | cue slope {e.get('cueSlope')} | stand {at(0)} | 1 s {at(1)} | 2 s {at(2)} | 3 s {at(3)} | end {at(f[-1]['tS']) if f else '-'}")
