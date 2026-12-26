"""save.py <folder of the search's files> <folder of the rides ridden again> <ends.json>: what hand.py needs of every ride, small enough for the repository.
Of the search's rides only those that lasted at least as long as the longest of today's hands less a second, or went as far, are kept in full (the others can't change the count); how many there were is written down."""
import glob,json,os,re,sys
S,R,out=sys.argv[1:4]; W={}
TODAY=re.compile(r'^(r2|l2|p[236][ir])-[\d.]+$')
def down(e): t=[x for x in(None if e['fell'] is None else e['fell']-e['stand'],e['lost']) if x is not None]; return min(min(t) if t else 10.0,10.0)
for f in sorted(glob.glob(os.path.join(S,'S-*.jsonl'))):
    z,sea=re.match(r'S-([BM])(\d+)',os.path.basename(f)).groups(); E={}; A={}
    for l in open(f):
        d=json.loads(l)
        if d['kind']=='end' and d['stand'] is not None: E.setdefault(d['wave'],{})[d['style']]=[round(down(d),3),d['turned'],d['along']]
        elif d['kind']=='ended': A[d['wave']]=d
    for w,a in sorted(A.items()):
        T=max(v[0] for h,v in E[w].items() if TODAY.match(h)); keep=[x for x in a['all'] if (10.0 if x[1] is None else x[1])>=T-1]
        W[f'{z}{sea}.{w}']=dict(hands=E[w],rides=len(a['all']),search=sorted(keep,key=lambda x:(-(10.0 if x[1] is None else x[1]),-x[4])))
again={}
for f in sorted(glob.glob(os.path.join(R,'R-*.jsonl'))):
    z,sea=re.match(r'R-([BM])(\d+)',os.path.basename(f)).groups(); want=json.load(open(f[:-5]+'json'))['want']
    for l in open(f):
        d=json.loads(l)
        if d['kind']=='end' and d['style'] in want and d['wave']==want[d['style']]['wave']: w=want[d['style']]; again[f"{z}{sea}.{d['style'][1:]}"]=dict(plan=w['plan'],like=w['like'],found=[w['T'],w['turned'],w['far']],again=[round(down(d),3),d['turned'],d['along']])
json.dump({'what':'order 22, part B: Medium and Big seas 1 to 3, 29 waves, the game e150d832e with the address of its owner. Key: B or M, sea.wave. hands: every hand ridden from the stand: down or off the wave, s after the stand (10 = still up when the watch ended); the nose first 45 deg round, s; m along the wave. rides: how many copies of the search ended on this wave. search: those of them that lasted within a second of today\'s longest or longer: the plan (a letter each 0.4 s: a b c stick over, d e f centred, g h i back, each with L2, both, R2; a dot: still the hand it started from), down (null: up at 10 s), how, the nose 45 deg round, m along, the nose at the end, the hand it started from. again: found rides ridden once more from the stand as plain hands','waves':W,'again':again},open(out,'w'),separators=(',',':'))
print(len(W),'waves,',sum(w['rides'] for w in W.values()),'rides of the search,',sum(len(w['search']) for w in W.values()),'kept,',sum(len(w['hands']) for w in W.values()),'of the hands,',len(again),'ridden again;',os.path.getsize(out)//1024,'kB')
