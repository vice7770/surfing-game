# plansalways.py <m1|m2|b1|b2> [keys|mid|fade|late]: the hands of "The Snap that always answers", for Medium 1/4, Medium 2/6, Big 1/5 and Big 2/6 (which first turns come back to the beach differs from wave to wave).
# Straight at the beach, right after the stand and after a first turn, from each stance; there the stick to either side for 0.25, 0.6 or 1.1 s, alone and with the button; also with a hand that rides on (0.3 s after the stick is let go half a stick the other way for 0.5 s), and right after the stand with a sharp tap of the button
# keys: an arrow key and the Snap key as the page sends them beside the full stick, from Low, Crouch and the owner's rhythm; mid: from Mid, and the ways tried there; fade: from Mid later on, Big inside the fade and Medium about the speed `throw` asks for; late: the button 0.1 to 0.8 s after the stick, and tapped twice
import json, sys
FIRST = {'m1': [f'{s} {w} 0.75 to -60 back 0.5 straight {d}' for s in ('Low', 'Crouch', 'Mid') for d in (0.3, 1, 2) for w in ('early', 'up')],
         'm2': [f'{s} {w} to -60 back 0.5 straight {d}' for s in ('Low', 'Crouch', 'Mid') for d in (0.3, 1, 2) for w in ('early 0.75', 'up 0.75' if s == 'Mid' else 'early 1')],
         'b1': [f'{x} straight 0.3' for x in ('Low early 1 to -52 back 0.5', 'Crouch early 1 to -52 back 0.75', 'Crouch early 1 to -52 back 0.5')],
         'b2': [f'{s} {t} back 0.75 straight {d}' for s in ('Low', 'Crouch') for d in (0.3, 1) for t in ('early 0.75 to -60', 'early 1 to -52')]
         + ['Mid early 1 to -60 back 0.75 straight 0.3', 'Mid early 0.75 to -60 back 0.5 straight 0.3', 'Mid early 1 to -60 back 0.75 straight 1', 'Mid early 0.75 to -52 back 0.5 straight 1']}
LEGS = {'Low': 'r2', 'Crouch': 'l2'}
def trunk(name):
    s, when, stick, _, to, _, back, _, d = name.split(); early = when == 'early'; legs = {LEGS[s]: [1, 0.1 if early else 0.2, 0.1]} if s in LEGS else {}
    return dict(name=name, steps=[{**legs, 'stick': [float(stick), 0.1 if early else 0.3, 0.1], 'until': {'round': int(to), 'since': 4}}, {'stick': 0, 'until': {'t': 0.75 if early else 1}}, {'stick': -float(back), 'until': {'under': -72, 'most': 3}},
        {'stick': 0, 'until': {'beach': round(float(d) - 0.2, 3), 'most': 4}}, {'until': {'t': 0.1}}, {}], trims=True, ends=99)
def straight(name, since, **legs): return dict(name=name, steps=[{**legs, 'until': {'since': since}}, {'until': {'t': 0.1}}], trims=bool(legs), ends=99)
SEA, KIND = sys.argv[1], (sys.argv + ['count'])[2]
if KIND != 'count':
    turns = {'m1': ['Low early 0.75 to -60 back 0.5 straight 1', 'Crouch early 0.75 to -60 back 0.5 straight 1'], 'b1': FIRST['b1'], 'b2': [f'{s} early {t} back 0.75 straight 1' for s in ('Low', 'Crouch') for t in ('0.75 to -60', '1 to -52')]}; turns['m2'] = turns['m1']
    mids = {'m1': ['Mid early 0.75 to -60 back 0.5 straight 1', 'Mid up 0.75 to -60 back 0.5 straight 0.3'], 'b1': [], 'b2': ['Mid early 1 to -60 back 0.75 straight 1', 'Mid early 0.75 to -60 back 0.5 straight 0.3']}; mids['m2'] = mids['m1']
    hips = {'hips': {'line': {'hips': 1}}, 'hips stick': {'line': {'hips': 'stick'}}}
    ways = {'legs': {'sits': 1}, 'legs at once': {'sits': 1, 'at': 'throw'}, 'long': {'until': 30}, 'legs+long': {'sits': 1, 'until': 30}, 'wound': {'wound': 30}, 'legs+wound': {'sits': 1, 'wound': 30}, 'all': {'sits': 1, 'until': 30, 'wound': 30}}
    if KIND == 'keys': T, HOLDS, SETS = [trunk(n) for n in turns[SEA]] + [straight('beach 2.0 Low', 1.8, r2=[1, 0.2, 0.1]), straight('owner 1.3', 1.3, r2=[1, 0.2, 0.1]), straight('beach 2.0 Crouch', 1.8, l2=[1, 0.2, 0.1])], (0.25, 0.6, 1.1), hips
    elif KIND == 'late': T, HOLDS, SETS = [trunk(n) for n in turns[SEA]] + [straight('beach 2.0 Low', 1.8, r2=[1, 0.2, 0.1]), straight('owner 1.3', 1.3, r2=[1, 0.2, 0.1]), straight('beach 2.0 Crouch', 1.8, l2=[1, 0.2, 0.1]), straight('beach 1.3', 1.1)], (1.1,), {}
    elif KIND == 'mid': T, HOLDS, SETS = [trunk(n) for n in mids[SEA]] + [straight(f'beach {t}', round(t - 0.2, 2)) for t in (1.0, 1.3, 1.6)], (0.6, 1.1), {k: {'long': v} for k, v in ways.items()}
    else: T, HOLDS, SETS = [straight(f'beach {t}', round(t - 0.2, 2)) for t in ((1.9, 2.1, 2.3, 2.5, 2.8, 3.1) if SEA[0] == 'b' else (2.0, 2.4, 2.8, 3.2, 3.6))], (0.6,), {} if SEA[0] == 'b' else {'uncapped': {'line': {'bent': -1, 'whole': 99, 'none': 100}}}
    P = list(T)
    for p in T if KIND == 'late' else ():
        for side in (1, -1):
            for v, over in (('full', 0.1), ('key', 0.001)):
                go = lambda name, *steps: P.append(dict(name=f"{p['name']} | stick {side:+d} | {name} | hold 1.1 | v {v}", **{'from': {'of': p['name'], 'step': 4 if len(p['steps']) > 2 else 1}}, **({'keys': True} if v == 'key' else {}), steps=[*steps, {'stick': [0, 0, over], **({} if name == 'alone' else {'snap': [0, 0, over]})}], ends=99))
                out = {'stick': [side, 0.2, over]}
                go('alone', {**out, 'until': {'t': 1.3}})
                for late in (0, 0.1, 0.2, 0.35, 0.5, 0.65, 0.8): go(f'late {late}', {**out, 'snap': [1, round(0.2 + late, 3), over], 'until': {'t': 1.3}})
                go('twice', {**out, 'snap': [1, 0.2, over], 'until': {'t': 0.35}}, {'snap': [0, 0, over], 'until': {'t': 0.25}}, {'snap': [1, 0, over], 'until': {'t': 0.7}})
    for p in T if KIND != 'late' else ():
        at = {'of': p['name'], 'step': 4 if len(p['steps']) > 2 else 1}
        for side in (1, -1):
            for v, over in (('full', 0.1), ('key', 0.001)):
                own = {'from': at, **({'keys': True} if v == 'key' else {})}
                for hold in HOLDS:
                    for form in ('alone', '', *SETS):
                        if KIND == 'keys' and hold == 0.25 and (v == 'full' or form in SETS): continue
                        snap = lambda to, wait: {} if form == 'alone' else {'snap': [to, wait, over]}
                        P.append(dict(name=f"{p['name']} | stick {side:+d} | {'alone' if form == 'alone' else 'button'} | hold {hold} | v {v}" + (f' lasts {form}' if form in SETS else ''), **own, **({'set': SETS[form]} if form in SETS else {}),
                                      **({'arms': ['always']} if KIND == 'keys' and form else {}), steps=[{'stick': [side, 0.2, over], **snap(1, 0.2), 'until': {'t': round(0.2 + hold, 3)}}, {'stick': [0, 0, over], **snap(0, 0)}], ends=99))
                if KIND == 'mid': P.append(dict(name=f"{p['name']} | stick {side:+d} | button | tap 0.1 of 0.6 | v {v}", **own, steps=[{'stick': [side, 0.2, over], 'snap': [1, 0.2, over], 'until': {'t': 0.3}}, {'snap': [0, 0, over], 'until': {'t': 0.5}}, {'stick': [0, 0, over]}], ends=99))
    print(json.dumps(P))
    sys.exit()
P = [trunk(n) for n in FIRST[SEA]] + [straight('beach 1.0', 0.8), straight('beach 2.0 Low', 1.8, r2=[1, 0.2, 0.1])] + [straight(f'owner {t}', t, r2=[1, 0.2, 0.1]) for t in (0.9, 1.3, 1.8)] + [straight('beach 2.0 Crouch', 1.8, l2=[1, 0.2, 0.1])]
for p in list(P):
    turns = len(p['steps']) > 2; at = {'of': p['name'], 'step': 4 if turns else 1}
    for side in (1, -1):
        out = [side, 0.2, 0.1]
        for hold in (0.25, 0.6, 1.1):
            for button in (False, True):
                snap = {'snap': [1, 0.2, 0.1]} if button else {}; name = f"{p['name']} | stick {side:+d} | {'button' if button else 'alone'} | hold {hold}"; go = {'stick': out, **snap, 'until': {'t': round(0.2 + hold, 3)}}
                P.append(dict(name=name, **{'from': at}, steps=[go, {'stick': 0, **({'snap': 0} if button else {})}], ends=99))
                if hold < 1: P.append(dict(name=name + ' on', **{'from': at}, steps=[go, {'stick': 0, 'snap': 0, 'until': {'t': 0.3}}, {'stick': -0.5 * side, 'until': {'t': 0.5}}, {'stick': 0}], ends=99))
        for tap, hold in () if turns else ((0.05, 1.1), (0.1, 1.1), (0.15, 1.1), (0.25, 1.1), (0.1, 0.6)):
            P.append(dict(name=f"{p['name']} | stick {side:+d} | sharp {tap:.2f} | stick {hold}", **{'from': at}, steps=[{'stick': out, 'snap': [1, 0.2, 0.001], 'until': {'t': round(0.2 + tap, 3)}}, {'stick': out, 'snap': [0, 0, 0.001], 'until': {'t': round(hold - tap, 3)}}, {'stick': 0, 'snap': 0}], ends=99))
print(json.dumps(P))
