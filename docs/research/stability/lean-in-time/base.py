import pickle,math,statistics as st
C={n:i for i,n in enumerate(['tS','v','through','nose','travel','roll','pitch','lean','feet','want','load','capture','margin','reserve','slopeSide','slopeBeach','ahead','crestSpeed','high','white','flowSide','flowBeach','flowUp','up','depth','stick','limit','told','tall','share','asked'])}
def load(size):
    R,m=pickle.load(open('%s.pkl'%size,'rb'))
    return {k:{round(p[0]*20):p for p in v} for k,v in R.items()},m     # by twentieths of a second after the stand
def tilt(p):
    """how far the water under the board tilts down toward the inside of the turn, degrees"""
    n=math.radians(p[3]); return math.degrees(math.atan(math.tan(math.radians(p[14] or 0))*math.cos(n)-math.tan(math.radians(p[15] or 0))*math.sin(n)))
def med(x): return st.median(x) if x else float('nan')
def q(x,f):
    x=sorted(x); 
    if not x: return float('nan')
    i=f*(len(x)-1); a=int(i); return x[a]+(i-a)*(x[min(a+1,len(x)-1)]-x[a])
STANCES={'nothing held':['none-%s'],'R2':['r2-%s'],'L2':['l2-%s+path'],'pump':['p2i-%s+path','p2r-%s+path','p3i-%s+path','p3r-%s+path','p6i-%s+path','p6r-%s+path'],'L2, rise before':['l2-%s'],'pump, rise before':['p2i-%s','p2r-%s','p3i-%s','p3r-%s','p6i-%s','p6r-%s']}
TWIN={'nothing held':'none-straight','R2':'r2-straight','L2':'l2-straight+path','L2, rise before':'l2-straight'}
def twin(stance,hand,at,k,R):
    """the same surfer without the stick: the straight ride, or for the pump the one whose stick goes over later (up to then the same ride)"""
    if stance in TWIN: return R.get((k[0],k[1],TWIN[stance])),99
    h=hand.split('-')[0]; e='+path' if hand.endswith('+path') else ''
    if at<1: return R.get((k[0],k[1],f'{h}-1{e}')),20
    return R.get((k[0],k[1],f'{h}-1.6{e}')),32
