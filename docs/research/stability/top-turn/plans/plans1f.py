# the hand that comes to the top (second low turn from 6.38 s held until the stick goes over at T), and near the top the hips turn the board under the shoulders with all they have: how much of the turn back that gives, with and without the fall test
import json,sys
B=sys.argv[1]; P=json.load(open(B+'/plans/s1c.json'))[:1]
for T in (8.0,8.1,8.2):
    for tt in (None,8.6,8.7,8.8,8.9,9.0):
        for dur in ((.15,.3) if tt else (0,)):
            for wind in ((0,1) if tt else (0,)):
                for nf in (0,1):
                    tw=([[round(tt-.15,2),tt,-60]] if wind else [])+[[tt,round(tt+dur,2),100]] if tt else None
                    st={**({'twist':tw} if tw else {}),**({'noFall':1} if nf else {})}
                    P.append({'name':f'H {T} {tt} {dur} {"wound" if wind else "plain"} {"noFall" if nf else "asis"}','from':{'of':'to-G','step':2},'steps':[{'until':{'since':T}},{'stick':-1,'l2':0,'until':{'t':2.}},{'stick':0}],'trims':False,'ends':T+3,**({'set':st} if st else {})})
json.dump(P,open(B+'/plans/s1f.json','w')); print(len(P))
