import json
s=json.load(open("for-codex/smoke.json"))[0]
for name,rows in [('solo',[s]),('beside',[dict(s,id='zero',fins=[[0,0],[4,0]]),s,dict(s,id='one',fins=[[0,1],[4,1]])])]:
    json.dump(rows,open("for-codex/"+name+".json","w"))
