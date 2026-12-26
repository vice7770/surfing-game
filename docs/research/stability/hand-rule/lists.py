"""lists.py <the rule's pace hand> <the quicker one, told>: the list for the unseen seas (Medium 29 to 40, Big 31 to 38), one line a sea, in an order in which both sizes come in early. Writes list22r.txt and the hands as hands.json."""
import json,sys
T='<scratch>/turn6'; pace,quick=sys.argv[1:3]  # ridden with pace0.2-70-6-5e0.4p1 and pace0.2-70-6-5p1
L2={'hold':'crouch','from':0}; R2={'hold':'compress','from':0.2}; PU={**L2,'pump':0.3}
one=lambda at,over,s:{'at':at,'over':over,**s}
M={'one-l2':one(.2,1.0,L2),'one-r2':one(.2,1.0,R2),'one-pump':one(.2,1.0,PU),'one08-l2':one(.2,.8,L2),'one12-l2':one(.2,1.2,L2),'onelate-l2':one(.5,1.0,L2),'oneearly-l2':one(0,1.0,L2),
   'pace-l2':{'drive':pace,**L2},'pace-r2':{'drive':pace,**R2},'pace-pump':{'drive':pace,**PU},'quick-l2':{'drive':quick,**L2},
   **{f'one-p{t}':{**one(.2,1.0,L2),'pump':t,'gap':t+1,'off':.3,'on':1} for t in(2,3)},**{f'l2-p{t}':{'like':'l2-0.2','pump':t,'gap':t+1,'off':.3,'on':1} for t in(3,4)}}
ARMS=['straight','l2-0.2','r2-0.2','p3i-0.2',*M,'line0.8-50-4-l2']; json.dump({'arms':ARMS,'more':M},open(f'{T}/rule/hands.json','w'),indent=1)
seas=[('medium',s) for s in range(29,41)]; big=[('big',s) for s in range(31,39)]; order=[]
while seas or big:
    order+=seas[:3]; seas=seas[3:]; order+=big[:2]; big=big[2:]
with open(f'{T}/list22r.txt','w') as f:
    for z,s in order: f.write(f"rule.P-{z[0].upper()}{s} {T}/dist/rule22.mjs ADDRESS={T}/address-1225.txt KEYS={T}/keys-54.txt SWELL={z} SEED={s} PERIODS=11 RIDE=10 CAP=10 ROWS=10 STARTS=today ARMS={','.join(ARMS)} MORE='{json.dumps(M,separators=(',',':'))}'\n")
print(len(order),'seas;',len(ARMS),'surfers a wave:',' '.join(ARMS))
