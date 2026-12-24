# python3 live-rate.py live-<tag>.json: what a picture and what a step of the sea cost, from `live.mjs rate`, by counting. While the card is full a half second
# is pictures x their price + steps x theirs. Held still there are only pictures; with the sea running the rest of the time went into its steps.
import json,sys,random,statistics as S
R=json.load(open(sys.argv[1])); random.seed(1)
print('the game:',' | '.join(sorted({r.get('waves','not noted: older than 24 December 2026, 07:20 UTC') for r in R})))
def mid(v):
    boot=sorted(S.median(random.choices(v,k=len(v))) for _ in range(2000)); return f"{S.median(v):7.2f} ({boot[50]:.2f} to {boot[1949]:.2f}, {len(v)})"
held={}; step={}
for r in R:
    if r['name']!='held': continue
    for arm in sorted({b[0] for b in r['blocks']}):
        v=[b[2]/b[1] for b in r['blocks'] if b[0]==arm]; held[r['arm']+' '+arm]=S.median(v); print('held   ',f'{arm:8} ms a picture',mid(v))
h=lambda a: held.get('off off') if a=='off' else next((v for k,v in held.items() if k.endswith(' '+a)),None)
if h('all') and h('bare'): print('   held: the flecks over the pile, on over off',round(h('all')-h('bare'),2))
if h('all') and h('single'): print('   held: the net read at more sizes, on over off',round(h('all')-h('single'),2))
if h('all') and h('steps'): print('   held: the drawing',round(h('all')-h('undrawn'),2),' one step of the movement',round(h('steps')-h('all'),2),' the drawn engine over off',round(h('all')-h('off'),2) if h('off') else '-')
for r in R:
    if r['name']!='running': continue
    for arm in sorted({b[0] for b in r['blocks']}):
        B=[b for b in r['blocks'] if b[0]==arm and b[3]>0]; price=h('all' if arm=='still' else arm)
        if not B: continue
        print('running',f'{arm:8} pictures a second',mid([1000*b[1]/b[2] for b in B]),' sea',round(S.median(1000*b[4]/b[2] for b in B),3),' steps a second',round(S.median(1000*b[3]/b[2] for b in B),1))
        if price: v=[(b[2]-price*b[1])/b[3] for b in B]; step[arm]=S.median(v); print('                 ms left for each step of the sea',mid(v))
if 'all' in step and 'still' in step: print('   for each step: without the engine',round(step.get('off',float('nan')),2),', nothing moved',round(step['still'],2),', all',round(step['all'],2),': the movement with the sea running',round(step['all']-step['still'],2))
