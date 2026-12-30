# q5: does the button alone do harm? z2's trunks; from the press on the stance is let go and the stick goes to the middle (m) or stays in the low turn (k), without the button (0), with it for 1.1 s (1), and with it and the hips left where they
# stand (h0). Nobody throws anything. usage: plansq5.py FOLDER
import json,sys
B=sys.argv[1]; Z=json.load(open(B+'/plans/z2.json')); P=[p for p in Z if not p.get('from')]
for p in list(P):
    pad='l2' if ' C ' in p['name'] else 'r2'
    for s,stick in (('m',{'stick':0}),('k',{})):
        for g,snap,st in (('0',{},{}),('1',{'snap':1},{}),('h0',{'snap':1},{'its':{'back':0}})):
            P.append({'name':f"{p['name'][6:]} {s}{g}",'from':{'of':p['name'],'step':1},'set':st,'steps':[{pad:[0,0,.05],**stick,**snap,'until':{'t':1.1}},{'stick':0,'snap':0}],'trims':False,'ends':8})
json.dump(P,open(B+'/plans/q5.json','w')); print(len(P))
