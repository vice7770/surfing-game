# plansalways.py <m1|m2|b1|b2>: the hands of "The Snap that always answers", for Medium 1/4, Medium 2/6, Big 1/5 and Big 2/6 (which first turns come back to the beach differs from wave to wave).
# Straight at the beach, right after the stand and after a first turn, from each stance; there the stick to either side for 0.25, 0.6 or 1.1 s, alone and with the button; also with a hand that rides on (0.3 s after the stick is let go half a stick the other way for 0.5 s), and right after the stand with a sharp tap of the button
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
P = [trunk(n) for n in FIRST[sys.argv[1]]] + [straight('beach 1.0', 0.8), straight('beach 2.0 Low', 1.8, r2=[1, 0.2, 0.1])] + [straight(f'owner {t}', t, r2=[1, 0.2, 0.1]) for t in (0.9, 1.3, 1.8)] + [straight('beach 2.0 Crouch', 1.8, l2=[1, 0.2, 0.1])]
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
