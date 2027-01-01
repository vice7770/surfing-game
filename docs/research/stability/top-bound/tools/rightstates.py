"""The rule for a right state, and its test (README, "A rule for the right state"): states the rule takes beside states it refuses, each ridden by the nearest movement and by a straight-line fit over the five nearest, chosen by the key before any ride. 8 rides each with the hand's and the sea's misses.
usage: rightstates.py <config.json of skills.py> <pool.json> <state.json of table.py> <states.json> <out.json>   states.json: [{ name, closing, kind: 'new' | 'refused' | … }], all of them in the workers' jobs; PER = '{"b1-3":10,…}' how many of each group a wave gives."""
import json,os,sys
import numpy as np
from importlib.machinery import SourceFileLoader
def takes(k):
    """As the button goes down, the crest 0.65 s away: nose 18 to 30 degrees below the crest's line, turning up at 12 to 36 degrees/s, the water in front at 45 degrees or more, 4.2 m/s or more over the water."""
    return bool(k) and -30<k[2]<=-18 and 12<=k[3]<=36 and k[6]>=45 and k[4]>=4.2
if __name__=='__main__':
    STATES,OUT=sys.argv[4:6]; sys.argv=sys.argv[:4]+['0','0']; T=SourceFileLoader('table',os.path.join(os.path.dirname(os.path.abspath(__file__)),'table.py')).load_module(); S=T.S; L=json.load(open(STATES)); S.LOWS.update({d['name']:dict(closing=d['closing']) for d in L}); wave=lambda n:n.split('|')[0]; per=json.loads(os.environ['PER'])
    v=S.ride([(np.zeros(T.N),dict(low=d['name'],hand=dict(press=T.press(d['name']),off=0.,gap=.35),miss={})) for d in L],T.PLAN,chunk=40); K={d['name']:o.get('key0') for d,o in zip(L,v)}; rng=np.random.default_rng(9090); G={}
    for w,k in per.items():
        for g in(True,False): a=[d['name'] for d in L if wave(d['name'])==w and K[d['name']] and takes(K[d['name']])==g and (g or d['kind']!='new')]; G.setdefault(g,[]).extend(str(x) for x in rng.permutation(a)[:k])
    D=T.st['done']; M=[n for n,d in D.items() if d['real']>=8]; Y={n:np.array(D[n]['y'],float) for n in M}; Z={n:np.array(D[n]['key'],float) for n in M}
    def fit(k,five,ridge=.3): X=np.array([Z[n]/T.SCALE/3 for n in five]); V=np.array([Y[n] for n in five]); m=X.mean(0); A=X-m; return V.mean(0)+(np.array(k)/T.SCALE/3-m)@A.T@np.linalg.solve(A@A.T+ridge*np.trace(A@A.T)/len(five)*np.eye(len(five)),V-V.mean(0))
    jobs=[]; who=[]
    for g,ns in G.items():
        for i,n in enumerate(ns):
            o=sorted(M,key=lambda x:T.far(K[n],Z[x])); q=T.draw(n,8,np.random.default_rng(6100+i+1000*(not g)))
            for a,y in(('nearest',Y[o[0]]),('fit',fit(K[n],o[:5]))): y=np.array(y); jobs+=[(y,x) for x in q]; who+=[(g,a,n,round(T.far(K[n],Z[o[0]]),3))]*8
    v=S.ride(jobs,T.PLAN,chunk=40); R=[dict(taken=w[0],by=w[1],state=w[2],away=w[3],real=int(S.real(o)),good=int(bool(o.get('good'))),nose=o['nose'],high=o['high']) for w,o in zip(who,v)]; json.dump(R,open(OUT,'w'))
    for g in(True,False):
        for w in ['']+list(per): r=[o for o in R if o['taken']==g and o['state'].startswith(w)]; print('taken  ' if g else 'refused',(w or 'all').ljust(6),'real',sum(o['real'] for o in r),'good',sum(o['good'] for o in r),'of',len(r))
