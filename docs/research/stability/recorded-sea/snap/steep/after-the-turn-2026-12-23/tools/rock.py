"""How much the surfer rocks on a slow board with the stick centred: python3 -I rock.py <m/s through the water> files…  (from the first slow moment to 0.6 s before the end)"""
import json, sys, math, collections, statistics as st
src = open('cyc.py').read(); exec(open('edge.py').read().split("R = []")[0].split('"""', 2)[2]); exec(src[src.index('def kind(r):'):src.index("print(len(both)")])
R = math.radians; most = float(sys.argv[1]); D = collections.defaultdict(list); order = []
def thru(c):
    vx, vz = c[2] * math.sin(R(c[1])), c[2] * math.cos(R(c[1])); return (vx - c[21]) * math.sin(R(c[0])) + (vz - c[22]) * math.cos(R(c[0]))
def swings(v, least):
    """turning points that part by `least` or more: how many, and the middle swing"""
    out = []; ext = v[0]; way = 0
    for x in v[1:]:
        if way >= 0 and x > ext: ext = x; way = 1 if way == 0 and x - v[0] > least else way
        elif way <= 0 and x < ext: ext = x; way = -1 if way == 0 and v[0] - x > least else way
        elif way > 0 and ext - x > least: out.append(ext); ext = x; way = -1
        elif way < 0 and x - ext > least: out.append(ext); ext = x; way = 1
    return out
for f in sys.argv[2:]:
    for l in open(f):
        r = json.loads(l); p = r.get('plan')
        if r['kind'] != 'approach' or not p or not caught(r): continue
        if r['face'] not in order: order.append(r['face'])
        C = r['climb'][:-6] if r['end'] == 'fell' else r['climb']; seg = []
        for c in C[15:]:
            if len(c) > 22 and c[7] == 0 and thru(c) < most: seg.append(c)
            else:
                if len(seg) >= 10: D[r['face']].append(seg)
                seg = []
        if len(seg) >= 10: D[r['face']].append(seg)
for a in order:
    S = D[a]; T = sum(len(s) for s in S) / 10
    if not S: continue
    lean = [c[4] for s in S for c in s]; rate = [10 * (s[i + 1][4] - s[i][4]) for s in S for i in range(len(s) - 1)]; rol = [c[16] for s in S for c in s]; nose = [10 * ((s[i + 1][0] - s[i][0] + 180) % 360 - 180) for s in S for i in range(len(s) - 1)]
    sw = [len(swings([c[4] for c in s], 8)) for s in S]
    print(f"{a:26s} {T:6.0f} s slow in {len(S):3d} spells  lean rms {math.sqrt(st.mean(x*x for x in lean)):4.1f} deg, rate rms {math.sqrt(st.mean(x*x for x in rate)):5.1f} deg/s, over 10 deg {100*sum(abs(x)>10 for x in lean)/len(lean):3.0f} %   turns of 8 deg or more a second {sum(sw)/T:4.2f}   board's roll rms {math.sqrt(st.mean(x*x for x in rol)):4.1f}   nose rate rms {math.sqrt(st.mean(x*x for x in nose)):4.0f} deg/s   bar under 0.3 {100*sum(c[3]<.3 for s in S for c in s)/len(lean):3.0f} %")
