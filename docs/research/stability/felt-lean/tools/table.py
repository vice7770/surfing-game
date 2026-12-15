"""The felt-lean round: the one table of every arm against every line, in markdown, from the json of `lines.py`.

usage: python3 -I tools/table.py <lines.json>
"""
import json, sys

R = json.load(open(sys.argv[1]))
ARMS = [a for a in ('F1', 'F2', 'P', 'E', 'P0') if a in R['arms']] + [a for a in R['arms'] if a not in ('F1', 'F2', 'P', 'E', 'P0')]
sign = lambda v, d=1: '-' if v is None or v != v else f'{v:+.{d}f}'.replace('-', '−')
ok = lambda b: 'passes' if b else '**fails**'
A = R['arms']


def row(name, f):
    print(f'| {name} | ' + ' | '.join(f(A[a]) for a in ARMS) + ' |')


def classes(x):
    s = x['2']['sums']
    return f"{ok(x['2']['ok'])}: balance {s['balance'][0]} → {s['balance'][1]}, stall {s['stall'][0]} → {s['stall'][1]} ({len(x['2']['postponed'])} postponed), take-off {s['take-off'][0]} → {s['take-off'][1]}, lasting {s['lasting'][0]} → {s['lasting'][1]}" \
        + ('; ' + '; '.join(n.replace('->', '→') for n in x['2']['notes']) if x['2']['notes'] else '')


def turn(x):
    t = x['3']
    part = lambda k: f"{k} {sign(t[k]['h1.0'][1])}, {sign(t[k]['h1.5'][1])}, {sign(t[k]['hrel'][1])}°; {sign(t[k]['v1.5'][1], 2)} m/s; {sign(t[k]['peak'][1])}°/s"
    return f"{ok(t['ok'])}: {part('T1')}<br>{part('T2')}<br>climbs {sign(t['C'][1], 3)} s"


print('| Line | ' + ' | '.join(ARMS) + ' |')
print('| --- |' + ' --- |' * len(ARMS))
row('1, run-aways (at most half)', lambda x: f"{ok(x['1']['ok'])}: {x['1']['n']} of {x['1']['control']} (T2 {x['1']['T2']}, climbs {x['1']['C']}; {x['1']['new']} new)")
row('2, falls', classes)
row('3, the turn: heading at +1.0, +1.5 s, 1 s after the release; speed at +1.5 s; peak rate', turn)
row('4, the good leans', lambda x: f"{ok(x['4']['ok'])}: {x['4']['fell']} of {x['4']['n']} fall; heading {sign(x['4']['heading'][1])}° ({x['4']['heading'][0]})")
row('5, the wrong-way swing', lambda x: f"{ok(x['5']['ok'])}: {sign(x['5']['deeper'], 2)}° ({x['5']['n']} pairs)")
row('6, the stick thrown across', lambda x: f"{ok(x['6']['ok'])}: {sign(x['6']['later'], 3)} s ({x['6']['n']} pairs)")
row('7, the stability report', lambda x: 'not at this checkpoint')
row('Quicker', lambda x: f"{ok(x['quick']['ok'])}: 5° {sign(x['quick']['T1']['median'], 2)} s sooner, {x['quick']['T1']['sooner']} of {x['quick']['T1']['n']} pairs by 0.07 s; heading {sign(x['quick']['T1']['more'][1])}° at +1.5 s")
rest = lambda x: all(x[n]['ok'] for n in '23456')
row('**So far**', lambda x: f"steadier {ok(rest(x) and x['1']['ok'])}, quicker {ok(rest(x) and x['quick']['ok'])}")
row('*Beside: rides 0.25 s or more sooner, later*', lambda x: f"{x['beside']['sooner']}, {x['beside']['later']}")
