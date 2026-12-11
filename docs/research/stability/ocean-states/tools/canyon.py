"""3.9k part 4's Canyon readers (REGISTRATION.md §4): D1 and D4 from H2 (Big vb, s1-3, T and K), D1 knock-offs, D2 and D5
from H3.

  python3 -I canyon.py falls <runs>/h2      (h2/b1/{T,K}/big_s{1,2,3}.jsonl)
  python3 -I canyon.py duck <runs>/duck     (duck/{T,K}-s{1,2,3}.json and .jsonl)
"""
import json
import os
import statistics as st
import sys

SEEDS = (1, 2, 3)


def rows(path):
    return [json.loads(l) for l in open(path) if l.strip()] if os.path.exists(path) else []


def med(xs):
    xs = [x for x in xs if x is not None]
    return st.median(xs) if xs else None


def rng(xs):
    xs = [x for x in xs if x is not None]
    return f'{min(xs):.2f} to {max(xs):.2f}' if xs else '-'


def f(x, n=2):
    return '-' if x is None else f'{x:.{n}f}'


def falls(root):
    data = {}
    for w in ('T', 'K'):
        for s in SEEDS:
            R = rows(f'{root}/b1/{w}/big_s{s}.jsonl')
            for x in [r for r in R if r['kind'] == 'swx']:
                sw = [r for r in R if r['kind'] == 'sw' and r['wave'] == x['wave']]
                grab = x['grab'] if x['grab'] is not None else 1e9
                free = [r for r in sw if r['t'] < grab and r['at'] == 0 and r.get('dEta') is not None and r.get('vy') is not None]
                rel = [r['vy'] - r['dEta'] for r in free]
                away = [r for r in sw if r.get('sv') is not None]
                data[(w, s, x['wave'])] = dict(x, n=len(free), rel=med(rel), arel=med([abs(v) for v in rel]), dr=med([r['dr'] for r in free]),
                                               spin=med([r['spin'] for r in free]), cM=med([r['cM'] for r in free]), sv=med([r['sv'] for r in away]),
                                               late=med([r['vy'] - r['dEta'] for r in free if r['t'] >= 2]), alate=med([abs(r['vy'] - r['dEta']) for r in free if r['t'] >= 2]),
                                               drl=med([r['dr'] for r in free if r['t'] >= 2]), spl=med([r['spin'] for r in free if r['t'] >= 2]), cMl=med([r['cM'] for r in free if r['t'] >= 2]),
                                               pitl=med([abs(r['rol']) for r in free if r['t'] >= 2]))
    print('## D1 Canyon falls (H2, Big vb, the both script from the fall), s from the separation')
    print('| water | seed | wave | stood | cause | chest-board, m | grab | on | lying | re-falls | leash peak, N | breath low | rescue | snapped |')
    print('|---|---|---|---|---|---|---|---|---|---|---|---|---|---|')
    for (w, s, wave), x in sorted(data.items()):
        print(f"| {w} | {s} | {wave} | {x['stood']} | {x['cause']} | {f(x['dSep'])} | {f(x['grab'])} | {f(x['on'])} | {f(x['lie'])} | {x['reFalls']} | {f(x['ltMax'],0)} | {f(x['brMin'])} | {f(x['rescue'])} | {x['snapped']} |")
    print('\n| water | fall type | n | grab, median (range) | on | lying | lain on within 20 s | leash peak | breath low |')
    print('|---|---|---|---|---|---|---|---|---|')
    for w in ('T', 'K'):
        for stood, name in ((1, 'after standing'), (0, 'prone knock-off')):
            xs = [x for (ww, _, _), x in data.items() if ww == w and x['stood'] == stood]
            if not xs:
                print(f'| {w} | {name} | 0 | | | | | | |')
                continue
            print(f"| {w} | {name} | {len(xs)} | {f(med([x['grab'] for x in xs]))} ({rng([x['grab'] for x in xs])}) | {f(med([x['on'] for x in xs]))} ({rng([x['on'] for x in xs])}) | {f(med([x['lie'] for x in xs]))} ({rng([x['lie'] for x in xs])}) | {sum(x['lie'] is not None for x in xs)}/{len(xs)} | {f(med([x['ltMax'] for x in xs]),0)} | {f(med([x['brMin'] for x in xs]))} |")
    both = sorted({(s, wv) for (w, s, wv) in data if w == 'T'} & {(s, wv) for (w, s, wv) in data if w == 'K'})
    print(f'\nMatched falls (both waters fall on the same seed and wave): {both or "none"}')
    for s, wv in both:
        t, k = data[('T', s, wv)], data[('K', s, wv)]
        print(f"- s{s} wave {wv}: lying T {f(t['lie'])} K {f(k['lie'])}; grab T {f(t['grab'])} K {f(k['grab'])}; causes {t['cause']} / {k['cause']}")
    print('\n## D4 Canyon: the board alone on its leash, from the fall to the grab (H2 sw rows, every 6th frame)')
    print('| water | seed | wave | rows | board vy - surface rise along its path, m/s (median) | its size (median) | drift against the flow, m/s | spin, rad/s | middle bottom over the surface, m | from 2 s: vy - rise, its size, drift, spin, middle bottom, roll size (deg) |')
    print('|---|---|---|---|---|---|---|---|---|---|')
    for (w, s, wave), x in sorted(data.items()):
        print(f"| {w} | {s} | {wave} | {x['n']} | {f(x['rel'],3)} | {f(x['arel'],3)} | {f(x['dr'])} | {f(x['spin'])} | {f(x['cM'],3)} | {f(x['late'],3)}, {f(x['alate'],3)}, {f(x['drl'])}, {f(x['spl'])}, {f(x['cMl'],3)}, {f(x['pitl'],1)} |")
    for w in ('T', 'K'):
        xs = [x for (ww, _, _), x in data.items() if ww == w and x['n'] > 0]
        print(f"- {w}: {len(xs)} falls; medians of the per-fall medians: vy - rise {f(med([x['rel'] for x in xs]),3)}, its size {f(med([x['arel'] for x in xs]),3)}, drift {f(med([x['dr'] for x in xs]))}, spin {f(med([x['spin'] for x in xs]))}, middle bottom {f(med([x['cM'] for x in xs]),3)}; from 2 s: vy - rise {f(med([x['late'] for x in xs]),3)}, its size {f(med([x['alate'] for x in xs]),3)}, drift {f(med([x['drl'] for x in xs]))}, spin {f(med([x['spl'] for x in xs]))}, middle bottom {f(med([x['cMl'] for x in xs]),3)}, roll size {f(med([x['pitl'] for x in xs]),1)} deg")


def duck(root):
    res = {}
    idle = {}
    for w in ('T', 'K'):
        for s in SEEDS:
            p = f'{root}/{w}-s{s}.json'
            if not os.path.exists(p):
                continue
            j = json.load(open(p))
            res[(w, s)] = j
            for r in rows(f'{root}/{w}-s{s}.jsonl'):
                if r['kind'] == 'il':
                    idle.setdefault((w, s, r['id']), []).append(r)
                if r['kind'] == 'ilx':
                    idle.setdefault((w, s, r['id']), []).append(r)
    print('## D2 Canyon (H3, Big vb, his rider): the report\'s rows per water, seeds pooled')
    print('| water | way | n | setback, median (range), m | kept | depth diving | nose deepest | tail deepest | pitch at 0.3 s | roll most | flips/s | end (count) | end, s after letting go | lying, s after | join, m/s | breath low |')
    print('|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|')
    names = None
    for w in ('T', 'K'):
        pooled = {}
        eps = [res[(w, s)]['episodes'] for s in SEEDS if (w, s) in res]
        ab = [res[(w, s)]['abandoned'] for s in SEEDS if (w, s) in res]
        for s in SEEDS:
            if (w, s) in res:
                for name, lst in res[(w, s)]['results'].items():
                    pooled.setdefault(name, []).extend(lst)
        names = names or list(pooled)
        for name in names:
            lst = pooled.get(name, [])
            dv = [r['dive'] for r in lst if r.get('dive')]
            ends = {}
            for d in dv:
                ends[d['end']] = ends.get(d['end'], 0) + 1
            kept = sum(r['stayedOn'] for r in lst)
            print(f"| {w} | {name} | {len(lst)} | {f(med([r['setback'] for r in lst]),1)} ({rng([r['setback'] for r in lst])}) | {kept}/{len(lst)} | {f(med([r['depth'] for r in lst if r['depth'] > 0]))} | {f(med([d['nose'] for d in dv]))} | {f(med([d['tail'] for d in dv]))} | {f(med([d['pitch03'] for d in dv]),1)} | {f(med([d['rollMax'] for d in dv]),0)} | {f(med([d['flips'] for d in dv]),0)} | {', '.join(f'{k}:{v}' for k, v in ends.items()) or '-'} | {f(med([d['endAfterLetGo'] for d in dv]))} | {f(med([d['lieAfterLetGo'] for d in dv]))} | {f(med([d['joinV'] for d in dv]))} | {f(med([d['brMin'] for d in dv]))} |")
        print(f'| {w} | episodes {eps}, abandoned {ab} | | | | | | | | | | | | | | |')
    print('\n## D1 Canyon knock-offs (H3: off the board while paddling or diving; the both script), s from the separation')
    print('| water | way | n off | causes | grab | on | lying | lain within 20 s | re-falls | leash peak | breath low |')
    print('|---|---|---|---|---|---|---|---|---|---|---|')
    for w in ('T', 'K'):
        pooled = {}
        for s in SEEDS:
            if (w, s) in res:
                for name, lst in res[(w, s)]['results'].items():
                    pooled.setdefault(name, []).extend(lst)
        for name in names or []:
            sw = [r['swim'] for r in pooled.get(name, []) if r.get('swim')]
            if not sw:
                continue
            causes = {}
            for x in sw:
                causes[x['cause']] = causes.get(x['cause'], 0) + 1
            print(f"| {w} | {name} | {len(sw)} | {', '.join(f'{k}:{v}' for k, v in causes.items())} | {f(med([x['grab'] for x in sw]))} ({rng([x['grab'] for x in sw])}) | {f(med([x['on'] for x in sw]))} | {f(med([x['lie'] for x in sw]))} ({rng([x['lie'] for x in sw])}) | {sum(x['lie'] is not None for x in sw)}/{len(sw)} | {sum(x['reFalls'] for x in sw)} | {f(med([x['ltMax'] for x in sw]),0)} | {f(med([x['brMin'] for x in sw]))} |")
    print('\n## D5: lying idle at the lineup, 20 s each (H3 il rows), matched T/K by seed and rider')
    print('| seed | rider | water | rows | pitch, median (range), deg | nose bottom, cm | tail bottom, cm | middle, cm | drift, m/s | heave vy (median |vy|) | vy - rise | on at the end |')
    print('|---|---|---|---|---|---|---|---|---|---|---|---|')
    per = {}
    for (w, s, i), rr in sorted(idle.items(), key=lambda kv: (kv[0][1], kv[0][2], kv[0][0])):
        il = [r for r in rr if r['kind'] == 'il' and r['t'] > 1]
        x = [r for r in rr if r['kind'] == 'ilx']
        if not il:
            continue
        d = dict(pit=med([r['pit'] for r in il]), cN=med([r['cN'] for r in il]), cT=med([r['cT'] for r in il]), cM=med([r['cM'] for r in il]), dr=med([r['dr'] for r in il]),
                 vy=med([abs(r['vy']) for r in il]), rel=med([r['vy'] - r['dEta'] for r in il]), on=x[0]['on'] if x else None, full=bool(x) and x[0]['t'] >= 19.9)
        per[(w, s, i)] = d
        print(f"| {s} | {i} | {w} | {len(il)} | {f(d['pit'],1)} ({rng([r['pit'] for r in il])}) | {f(100*d['cN'],1)} ({f(100*min(r['cN'] for r in il),0)} to {f(100*max(r['cN'] for r in il),0)}) | {f(100*d['cT'],1)} | {f(100*d['cM'],1)} | {f(d['dr'])} | {f(d['vy'])} | {f(d['rel'],3)} | {d['on']} |")
    for w in ('T', 'K'):
        xs = [d for (ww, _, _), d in per.items() if ww == w and d['full']]
        print(f"- {w}: {len(xs)} full idles; medians: pitch {f(med([d['pit'] for d in xs]),1)} deg, nose {f(100*med([d['cN'] for d in xs]) if xs else None,1)} cm, tail {f(100*med([d['cT'] for d in xs]) if xs else None,1)} cm, drift {f(med([d['dr'] for d in xs]))} m/s, knocked off {sum(1 for (ww, _, _), d in per.items() if ww == w and d['on'] == 0)}")
    pairs = [(per[('T', s, i)], per[('K', s, i)]) for (w, s, i) in per if w == 'T' and ('K', s, i) in per and per[('T', s, i)]['full'] and per[('K', s, i)]['full']]
    if pairs:
        print(f"- matched full idles: {len(pairs)}; K - T, median (range): pitch {f(med([k['pit'] - t['pit'] for t, k in pairs]),2)} ({rng([k['pit'] - t['pit'] for t, k in pairs])}) deg; nose {f(100*med([k['cN'] - t['cN'] for t, k in pairs]),1)} cm; tail {f(100*med([k['cT'] - t['cT'] for t, k in pairs]),1)} cm; drift {f(med([k['dr'] - t['dr'] for t, k in pairs]),3)} m/s")


if __name__ == '__main__':
    {'falls': falls, 'duck': duck}[sys.argv[1]](sys.argv[2])
