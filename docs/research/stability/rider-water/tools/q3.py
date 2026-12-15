"""3.9z phase 2, Q3 (REGISTRATION-p2.md §8 and amendment A1): the lean at full stick against the chain's limits, and the
lean the turn calls for, atan(v w / g), from the existing `o` and `f` rows (read only).

Usage: python3 -I q3.py <scratch>     (<scratch> holds 39v/ and 39w/)
Prints Markdown tables. The lock is phase 1's (`tables.lock_time`, `tables.first_turn_lock`); angles in the turn's sense k
(the stick's sign at the lock), degrees unless marked rad.
"""
import json
import math
import os
import statistics as st
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from tables import first_turn_lock, lock_time, wrap  # noqa: E402

G = 9.81
OK = ('cap', 'ask', 'want', 'bank', 'rail', 'roll', 'rBank', 'pBank', 'fL', 'fLs', 'aSat', 'sw', 'hip', 'aRest', 'aRoom',
      'aBite', 'sRail', 'mK', 'tR', 'hdg', 'vS', 'swT', 'twA', 'uA')
SETS = [
    ('T1', '39v/runs/p2/on/T1/big_s{}.jsonl', ('hisway:left', 'hisway:right', 'hisway:rev', 'hisway:revR'), 1.5),
    ('T2', '39v/runs/p2/on/T2/big_s{}.jsonl', ('hisway:left', 'hisway:right'), 2.0),
    ('C first turn', '39w/runs/on/big_s{}.jsonl', ('hisway:climb', 'hisway:climb1'), 1.5),
]


def load(path, scripts):
    rides = {}
    for line in open(path):
        if not (line.startswith('{"kind":"o",') or line.startswith('{"kind":"f",') or line.startswith('{"kind":"s",') or line.startswith('{"kind":"w",')):
            continue
        d = json.loads(line)
        if d.get('script') not in scripts or d.get('tS') is None:
            continue
        k = d['kind']
        if k == 'o':
            r = {x: d.get(x) for x in OK}
        elif k == 'f':
            r = {x: d.get(x) for x in ('ph', 'at', 'st', 'vW', 'vG')}
        elif k == 'w':
            r = {x: d.get(x) for x in ('cOA', 'cH', 'cTA', 'cA', 'cM')}
        else:
            r = d
        rides.setdefault((d['script'], d['wave']), {}).setdefault(round(d['tS'], 4), {})[k] = r
    return rides


def med(v):
    v = [x for x in v if x is not None]
    return st.median(v) if v else None


def main():
    root = sys.argv[1]
    out = {}
    for name, pat, scripts, span in SETS:
        turns = []
        for seed in range(1, 6):
            rides = load(os.path.join(root, pat.format(seed)), scripts)
            for key, by_t in rides.items():
                lock = first_turn_lock(by_t) if name.startswith('C') else lock_time(by_t)
                if lock is None:
                    continue
                ts = [t for t in sorted(by_t) if lock - 1e-9 <= t <= lock + span + 1e-9 and by_t[t].get('f', {}).get('ph') == 'standing'
                      and by_t[t]['f'].get('at') == 1 and by_t[t].get('o')]
                if len(ts) < 3:
                    continue
                k = 1 if (by_t[lock]['f'].get('st') or 0) > 0 else -1
                rows = []
                for i, t in enumerate(ts):
                    o, f = by_t[t]['o'], by_t[t]['f']
                    w = None
                    if 0 < i < len(ts) - 1 and ts[i + 1] - ts[i - 1] <= 0.04:
                        w = k * wrap(by_t[ts[i + 1]]['o']['hdg'] - by_t[ts[i - 1]]['o']['hdg']) / (ts[i + 1] - ts[i - 1])
                    sg = lambda x: None if o.get(x) is None else k * o[x]
                    rec = {'dt': t - lock, 'w': w, 'vW': f['vW'], 'vG': f['vG'], 'cap': o['cap'], 'ask': sg('ask'), 'want': sg('want'),
                           'bank': sg('bank'), 'rail': sg('rail'), 'roll': sg('roll'), 'rBank': sg('rBank'), 'pBank': sg('pBank'),
                           'fL': sg('fL'), 'fLs': sg('fLs'), 'sRail': None if o.get('sRail') is None else abs(o['sRail']), 'tR': sg('tR'), 'aSat': o['aSat'],
                           'sw': o['sw'], 'hip': o['hip'], 'aRest': o['aRest'], 'aRoom': o['aRoom'], 'aBite': o['aBite'], 'mK': o['mK'],
                           'swT': o['swT'], 'twA': o['twA']}
                    ww = by_t[t].get('w')
                    if ww and ww.get('cOA') is not None and ww.get('cTA') is not None:
                        rec['body'] = math.degrees(math.atan2(ww['cOA'], ww['cH']))
                        rec['felt'] = math.degrees(ww['cTA'])
                        rec['cM'] = ww.get('cM')
                    if w is not None:
                        rec['phiW'] = math.degrees(math.atan(f['vW'] * math.radians(w) / G))
                        rec['phiG'] = math.degrees(math.atan(f['vG'] * math.radians(w) / G))
                    rows.append(rec)
                # The deck-frame side: the sign of the body's mean offset across over the window (added after the first read).
                bo = [r['body'] for r in rows if r.get('body') is not None]
                sd = 1 if bo and sum(bo) >= 0 else -1
                for r in rows:
                    if r.get('body') is not None:
                        r['bodyD'] = sd * r['body']
                        r['feltD'] = sd * r['felt']
                        r['past'] = r['bodyD'] - r['feltD']
                turns.append({'seed': seed, 'key': key, 'rows': rows})
        out[name] = turns
    # Table 1: medians over turns at the marks.
    fields = ['vW', 'w', 'phiW', 'phiG', 'want', 'ask', 'cap', 'rBank', 'pBank', 'bank', 'roll', 'rail', 'sRail', 'tR']
    print('## Q3.1 The lean at full stick, medians over turns at each mark (deg, the turn\'s sense; sRail unsigned; vW m/s; w deg/s) [M]/[C]\n')
    print('| set | turns | mark | ' + ' | '.join(fields) + ' |')
    print('|' + ' --- |' * (len(fields) + 3))
    for name, turns in out.items():
        for mark in (0.0, 0.25, 0.5, 1.0, 1.5, 2.0):
            vals = {x: [] for x in fields}
            n = 0
            for tr in turns:
                r = min(tr['rows'], key=lambda q: abs(q['dt'] - mark))
                if abs(r['dt'] - mark) > 0.02:
                    continue
                n += 1
                for x in fields:
                    vals[x].append(r.get(x))
            if n == 0:
                continue
            cells = [f'{med(vals[x]):.1f}' if med(vals[x]) is not None else '-' for x in fields]
            print(f'| {name} | {n} | +{mark:.2f} | ' + ' | '.join(cells) + ' |')
    # Table 2: the turn's own lean over the window.
    print('\n## Q3.2 The lean the turn calls for, atan(v w / g), over the window [C]\n')
    print('| set | turns | window | phi(vW) window median: median over turns [IQR of turns] | phi(vW) window peak | phi(vG) window median | w window median deg/s | w peak | vW window median | body lean window median | body lean at the end |')
    print('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |')
    for name, turns in out.items():
        spans = [1.5, 2.0] if name == 'T2' else [1.5]
        for sp in spans:
            pm, pk, pg, wm, wk, vm, bm, be = [], [], [], [], [], [], [], []
            for tr in turns:
                rr = [r for r in tr['rows'] if r['dt'] <= sp + 1e-9]
                ph = [r['phiW'] for r in rr if r.get('phiW') is not None]
                if not ph:
                    continue
                pm.append(st.median(ph)); pk.append(max(ph))
                pg.append(st.median([r['phiG'] for r in rr if r.get('phiG') is not None]))
                ws = [r['w'] for r in rr if r['w'] is not None]
                wm.append(st.median(ws)); wk.append(max(ws))
                vm.append(st.median([r['vW'] for r in rr])); bm.append(st.median([r['bank'] for r in rr])); be.append(rr[-1]['bank'])
            q = st.quantiles(pm, n=4) if len(pm) >= 4 else [None, None, None]
            print(f'| {name} | {len(pm)} | [lock, +{sp}] | {med(pm):.1f} [{q[0]:.1f}–{q[2]:.1f}] | {med(pk):.1f} | {med(pg):.1f} | {med(wm):.1f} | {med(wk):.1f} | {med(vm):.2f} | {med(bm):.1f} | {med(be):.1f} |')
    # Table 3: the bind tests (A1), share of window steps.
    print('\n## Q3.3 The chain\'s limits: share of lock-window steps on which each binds (A1 tests) [M]\n')
    tests = {
        'stick range |want| >= 49.5': lambda r: r['want'] is not None and abs(r['want']) >= 49.5,
        'speed cap |ask| >= cap - 0.5': lambda r: r['ask'] is not None and abs(r['ask']) >= r['cap'] - 0.5,
        'pace |want - ask| > 1 (ask not at cap)': lambda r: r['ask'] is not None and abs(r['want'] - r['ask']) > 1 and abs(r['ask']) < r['cap'] - 0.5,
        'metres mK != 1': lambda r: r['mK'] is not None and abs(r['mK'] - 1) > 1e-9,
        'schedule rail at its 12 deg cap |sRail| >= 11.9 (not an A1 test; added after the first read)': lambda r: r['sRail'] is not None and abs(r['sRail']) >= 11.9,
        'reference |rBank| < |ask| - 5': lambda r: r['rBank'] is not None and abs(r['rBank']) < abs(r['ask']) - 5,
        'ankle at range aSat = 1': lambda r: r['aSat'] == 1,
        'hip swing |sw| >= hip - 0.02': lambda r: r['sw'] is not None and abs(r['sw']) >= r['hip'] - 0.02,
        'MAX_BANK |bank| >= 69.5': lambda r: r['bank'] is not None and abs(r['bank']) >= 69.5,
    }
    print('| test | ' + ' | '.join(f'{n} (window)' for n in out) + ' | ' + ' | '.join(f'{n} +0.6 s on' for n in out) + ' |')
    print('|' + ' --- |' * (2 * len(out) + 1))
    for tn, fn in tests.items():
        cells, cells2 = [], []
        for name, turns in out.items():
            rr = [r for tr in turns for r in tr['rows'] if r['dt'] <= 1.5 + 1e-9]
            rr2 = [r for r in rr if r['dt'] >= 0.6]
            cells.append(f'{sum(1 for r in rr if fn(r)) / len(rr):.3f} of {len(rr)}')
            cells2.append(f'{sum(1 for r in rr2 if fn(r)) / len(rr2):.3f}')
        print(f'| {tn} | ' + ' | '.join(cells) + ' | ' + ' | '.join(cells2) + ' |')
    # Table 5 (added after the first read, not registered): the body's lean and the felt vertical, both against the deck.
    print('\n## Q3.5 Against the deck: the body\'s lean about the feet atan(cOA/cH) and the felt vertical\'s tilt cTA, medians over turns (deg, + toward the side the body leans on the deck) [M]\n')
    print('| set | mark | turns | body vs deck | felt vs deck | body past the felt | capture margin cM |')
    print('| --- | --- | --- | --- | --- | --- | --- |')
    for name, turns in out.items():
        for mark in (0.25, 0.5, 1.0, 1.5, 2.0):
            rs = []
            for tr in turns:
                r = min(tr['rows'], key=lambda q: abs(q['dt'] - mark))
                if abs(r['dt'] - mark) <= 0.02 and r.get('past') is not None:
                    rs.append(r)
            if rs:
                print(f'| {name} | +{mark:.2f} | {len(rs)} | {med([r["bodyD"] for r in rs]):.1f} | {med([r["feltD"] for r in rs]):.1f} | {med([r["past"] for r in rs]):.1f} | {med([r["cM"] for r in rs]):.2f} |')
    # Table 4: the body's own limits in numbers (medians at +1.0 s).
    print('\n## Q3.4 The body\'s own limits at +1.0 s, medians over turns [M]\n')
    print('| set | turns | aRest rad | aRoom rad | aBite rad | sw rad | hip rad | swT N m | twA rad | cap deg | vS-built cap |')
    print('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |')
    for name, turns in out.items():
        rs = []
        for tr in turns:
            r = min(tr['rows'], key=lambda q: abs(q['dt'] - 1.0))
            if abs(r['dt'] - 1.0) <= 0.02:
                rs.append(r)
        g = lambda x: med([abs(r[x]) if r[x] is not None else None for r in rs])
        print(f'| {name} | {len(rs)} | {g("aRest"):.3f} | {g("aRoom"):.3f} | {g("aBite"):.3f} | {g("sw"):.3f} | {g("hip"):.3f} | {g("swT"):.1f} | {g("twA"):.3f} | {g("cap"):.1f} | - |')


if __name__ == '__main__':
    main()
