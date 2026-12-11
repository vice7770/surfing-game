#!/usr/bin/env python3
"""3.9r: the snaps' summary tables, from `snapread.py`'s `<label>-snaps.jsonl` files.
  python3 -I snapsum.py pace <title> <key,key,...> <file> ...   one row per group: the pace, the chain and the end
  keys: arm, drive (the label), name (the bot kind or script), mode, stick, hold, side, V, whatif, bin (speed at the press),
        n1 (the ride's first snap or a later one), sh (the share's third at the press), water
  The leans are from the vertical, the snap's side +; "from the water normal" takes the face's tilt across the board off.
  A `sline` row (the plain turn back, no Snap) is read from its own press of the stick, the same way.
"""
import json
import os
import statistics
import sys


def med(xs):
    xs = [x for x in xs if x is not None]
    return statistics.median(xs) if xs else None


def f(x, n=1):
    return '—' if x is None else (x if isinstance(x, str) else f'{x:.{n}f}')


def key_of(it, key):
    p = it.get('params') or {}
    if key == 'arm':
        return it.get('arm') or (it['file'].split('/')[0] if '/' in it['file'] else '')
    if key == 'drive':
        return it['label']
    if key == 'name':
        return it['name'] if ':' not in it['name'] or it['name'].startswith('hisway') else it['name'].split(':')[0]
    if key == 'bin':
        v = it.get('v0')
        return '—' if v is None else '<6' if v < 6 else '6-8' if v < 8 else '8-10' if v < 10 else '10-12' if v < 12 else '12+'
    if key == 'n1':
        return 'first' if it['n'] == 1 else 'later'
    if key == 'sh':
        s = it.get('sh0')
        return '—' if s is None else 'low <0.33' if s < 0.33 else 'mid' if s < 0.66 else 'high'
    if key == 'water':
        return it.get('water', '')
    return str(p.get(key, ''))


def main():
    title, keys, paths = sys.argv[2], sys.argv[3].split(','), sys.argv[4:]
    items = []
    for path in paths:
        label = os.path.basename(path).replace('-snaps.jsonl', '')
        for line in open(path):
            it = json.loads(line)
            it['label'] = label
            if label.startswith('d2'):
                it['water'] = 'kinematic' if it['file'].split('/')[-1].startswith('k-') else 'today'
                it['arm'] = it['file'].split('/')[-1].split('-')[1]
            items.append(it)
    groups = {}
    for it in items:
        groups.setdefault(tuple(key_of(it, k) for k in keys), []).append(it)
    head = keys + ['snaps', 'speed at press', 'turned +0.25 s', '+0.5 s', '+1.0 s', 'at release', '45° by 1.0 s', '90° by 1.0 s', '90° ever', 'time to 90° (of those)', 'middle 60° s', 'peak yaw °/s (median; most)',
                   'peak after press s', 'wrong way first °', 'lean asked +0.5', 'lean +0.5', 'lean +1.0', 'lean crosses s', 'face tilt across the board at press', 'lean from the water normal at press', '+0.5', '+1.0', 'over the crest in 1.0 s', 'course +0.5', 'slip into turn, most', 'slip out, most', 'fin past 18° (snaps)', 'regrip > 0.4 s',
                   'twist +0.5', 'twist reaction N m', 'weight furthest back m', 'legs load most', 'least', 'speed +1.0', 'lost per 90°', 'swing back °', 'reserve low', 'fell ≤ 2 s after release', 'fell later']
    print(f'**{title}**\n')
    print('| ' + ' | '.join(head) + ' |')
    print('|' + ' --- |' * len(head))
    for key in sorted(groups, key=lambda k: [str(x) for x in k]):
        g = groups[key]
        m = lambda name: med([it.get(name) for it in g])
        t90 = [it['t90'] for it in g if it.get('t90') is not None]
        hold = lambda it: it.get('hold') if it.get('hold') is not None else 1.0
        early = sum(1 for it in g if it.get('fellAfter') is not None and it['fellAfter'] <= hold(it) + 2.0)
        late = sum(1 for it in g if it.get('fellAfter') is not None and it['fellAfter'] > hold(it) + 2.0)
        cells = list(key) + [str(len(g)), f(m('v0'), 2), f(m('h025')), f(m('h05')), f(m('h10')), f(m('hRel')),
                             str(sum(1 for it in g if it.get('t45') is not None and it['t45'] <= 1.0)), str(sum(1 for x in t90 if x <= 1.0)), str(len(t90)), f(med(t90), 2), f(m('mid60'), 2),
                             f"{f(m('peakRate'), 0)}; {f(max((it['peakRate'] for it in g if it.get('peakRate') is not None), default=None), 0)}", f(m('tPeakRate'), 2), f(m('wrong')),
                             f(m('ask05')), f(m('bank05')), f(m('bank10')), f(m('cross'), 2), f(m('tilt0')), f(m('leanW0')), f(m('leanW05')), f(m('leanW10')), str(sum(1 for it in g if (it.get('shMax10') or 0) >= 0.95)), f(m('c05')), f(max((it['slipMax'] for it in g), default=None)), f(min((it['slipMin'] for it in g), default=None)),
                             str(sum(1 for it in g if any((x or 0) > 0 for x in it['finStall']))), str(sum(1 for it in g if (it.get('regrip') or 0) > 0.4)),
                             f(m('twA05')), f(m('twJhold')), f(m('copMin'), 3), f(m('ldMax'), 2), f(m('ldMin'), 2), f(m('v10'), 2), f(m('lost90'), 2), f(m('back')), f(m('resMin'), 2), str(early), str(late)]
        print('| ' + ' | '.join(cells) + ' |')
    print()


main()
