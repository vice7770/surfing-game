"""The movement score (README.md, REGISTRATION.md): the probe's rows read against the real surfer's numbers.
usage: python3 -I tools/score.py <runs folder> [--a A] [--b B] [--out <folder>] [--title <words>]
Reads <runs>/<variant>/s<seed>.jsonl and ../real.json; writes score.md, rides.jsonl and moves.svg to --out,
and prints the table. Nothing is fitted or chosen here: every range is in real.json, fixed before the first run."""
import argparse
import glob
import json
import math
import os
import statistics as st

HERE = os.path.dirname(os.path.abspath(__file__))
REAL = json.load(open(f'{HERE}/../real.json'))
# The second start (amendment 1): the same checks, ranges and grey boxes as the move it copies. Its no-input ride isn't scored.
LIKE = REAL['starts']
REAL['checks'] += [dict(c, move=k) for k, v in LIKE.items() if v != 'straight' for c in REAL['checks'] if c['move'] == v]
REAL['drawn'].update({k: REAL['drawn'][v] for k, v in LIKE.items() if v != 'straight'})


def control(move):
    return 'straight50' if move in LIKE else 'straight'


NEVER = math.inf
E = 1e-6
# The definitions' own constants (REGISTRATION.md §3).
TURN = 2.0          # deg: the board's first turn, from its furthest point the other way
UP = 90.0           # deg from the wave's travel: the nose points along the wave; more is up the face
LOW = 0.72          # m: under it the body is low, over it tall (half-way between Compress and standing)
SMOOTH = 9          # steps either side: a 0.32 s mean, the length of the board's own quick wobble, which is not a turn
STEADY = dict(ln=5.0, rate=10.0, rl=8.0, res=0.3, hold=0.5)
SLOW = 6.0          # m/s through the water: a fall under it is a run-out of speed (3.9y's rule)
AFTER = 2.0         # s watched after a move's end


def med(v):
    v = [x for x in v if x is not None]
    return st.median(v) if v else None


def load(folder):
    moves, rides, runs = {}, {}, []
    for path in sorted(glob.glob(f'{folder}/s*.jsonl')):
        seed, done = int(os.path.basename(path)[1:-6]), False
        for line in open(path):
            d = json.loads(line)
            if d['k'] == 'run':
                runs.append(d)
                moves = {m['name']: m for m in d['moves']}
            elif d['k'] == 'm':
                rides.setdefault((d['m'], seed, d['w']), dict(rows=[]))['rows'].append(d)
            elif d['k'] == 'ride' and d['stand'] is not None:
                rides.setdefault((d['m'], seed, d['w']), dict(rows=[])).update(end=d)
            elif d['k'] == 'done':
                done = True
        if not done:
            raise SystemExit(f'{path} has no done row: the run did not finish')
    return moves, rides, runs


class Ride:
    def __init__(self, rows, end):
        self.rows, self.fell, self.cause, self.test = [r for r in rows if r['ph'] == 'standing'], end['fell'], end['cause'], end['test']
        # The heading in the world, + toward the open side, from the wave's own travel as the first input finds it (the
        # frame's later directions swing about on the flat), unwrapped, then smoothed with the lean and the tilt.
        rows, side = self.rows, end['dir']
        ref = min(rows, key=lambda r: abs(r['t'] - 1.0))
        travel = ref['hd'] - side * ref['th']
        raw, last = [], 0.0
        for r in rows:
            h = side * (r['hd'] - travel)
            last += (h - last + 180) % 360 - 180
            raw.append(last)
        for i, r in enumerate(rows):
            a, b = max(0, i - SMOOTH), min(len(rows), i + SMOOTH + 1)
            r['H'] = sum(raw[a:b]) / (b - a)
            r['LN'], r['RL'] = (sum(q[k] for q in rows[a:b]) / (b - a) for k in ('ln', 'rl'))
        for i, r in enumerate(rows):
            j = max(0, i - 6)
            r['rate'] = (r['H'] - rows[j]['H']) / (r['t'] - rows[j]['t']) if i > j else 0.0

    def span(self, a, b):
        return [r for r in self.rows if a - E <= r['t'] <= b + E]

    def at(self, t, key):
        near = [r for r in self.rows if abs(r['t'] - t) <= 0.5 / 60 + E]
        return near[0].get(key) if near else None

    def first_turn(self, at, way, until):
        far = None
        for r in self.span(at, until):
            x = way * r['H']
            far = x if far is None else min(far, x)
            if x - far >= TURN:
                return r['t'] - at
        return NEVER

    def turned(self, a, b, way):
        x, y = self.at(a, 'H'), self.at(b, 'H')
        return None if x is None or y is None else way * (y - x)

    def passes(self, at, until, test):
        for r in self.span(at, until):
            if test(r):
                return r['t'] - at
        return NEVER

    def climb(self, at, until):
        low, best = None, 0.0
        for r in self.span(at, until):
            low = r['ff'] if low is None else min(low, r['ff'])
            best = max(best, r['ff'] - low)
        return best

    def legs(self, at, way, until):
        """The button to 90 % of the body's way, from its height at the press to its furthest by `until`."""
        rows = self.span(at, until)
        if not rows or rows[-1]['t'] < until - 0.05:
            return NEVER, None
        h0 = rows[0]['hb']
        far = max(rows, key=lambda r: way * r['hb'])['hb']
        goal = h0 + 0.9 * (far - h0)
        return next(r['t'] for r in rows if way * (r['hb'] - goal) >= 0) - at, far - h0

    def steady(self, at):
        since = None
        for r in self.span(at, 99):
            ok = abs(r['LN']) <= STEADY['ln'] and abs(r['rate']) <= STEADY['rate'] and abs(r['RL']) <= STEADY['rl'] and r['res'] >= STEADY['res']
            since = (r['t'] if since is None else since) if ok else None
            if since is not None and r['t'] - since >= STEADY['hold'] - E:
                return since - at
        return NEVER

    def fall(self, until):
        return self.fell is not None and self.fell <= until + E

    def why(self):
        rows = self.rows
        v = med([r['vW'] for r in rows if self.fell - 0.6 - E <= r['t'] <= self.fell - 0.3 + E])
        if v is not None and v < SLOW:
            return 'ran out of speed'
        if self.cause != 'balance':
            return self.cause
        last = rows[-1]
        ln, la = last.get('ln') or 0, last.get('la') or 0
        if abs(la) > abs(ln):
            return 'balance, over the ' + ('nose' if la > 0 else 'tail')
        steer = next((r['px'] for r in reversed(rows) if abs(r['px']) > 0.15), 0)
        if steer == 0:
            return 'balance, sideways'
        return 'balance, into the turn' if ln * steer > 0 else 'balance, out of the turn'


def measure(name, m, ride):
    """The move's own numbers for one ride (REGISTRATION.md §3), NEVER where it did not happen before the fall or the end."""
    cue = {c['name']: c for c in m['cues']}
    start, end = m['start'], m['end']
    watch = end + AFTER
    o = dict(zip(('from', 'from_height'), (ride.at(1.0, 'H'), ride.at(1.0, 'ff'))))
    if name == 'straight50':
        o['furthest'] = max([r['H'] for r in ride.span(1.0, 2.05)], default=None)
    name = LIKE.get(name, name)
    if name == 'straight':
        o['low_held'] = min(ride.passes(start, end, lambda r: r['hb'] > LOW), (ride.rows[-1]['t'] if ride.fall(end) else end) - start)
        hb = [r['hb'] for r in ride.span(start, end)]
        o['false_turn'] = min(ride.first_turn(start, 1, end), ride.first_turn(start, -1, end))
        o['steady'] = ride.steady(start)
        o['height_spread'] = 100 * (max(hb) - min(hb)) / 2 / st.median(hb) if hb and not ride.fall(end) else None
    if name == 'pump':
        ups = [cue['up1']['at'], cue['up2']['at']]
        o['nose_up'] = [ride.passes(t, t + 1.05, lambda r: r['H'] >= UP) for t in ups]
        o['first_turn'] = [ride.first_turn(c['at'], c['way'], c['at'] + 1.05) for c in m['cues'] if c['kind'] == 'stick']
        o['furthest'] = [max([r['H'] for r in ride.span(t, t + 1.05)], default=None) for t in ups]
        o['climb'] = [ride.climb(t, t + 1.05) if ride.at(t + 1.05, 'ff') is not None else 0.0 for t in ups]
        tall = [ride.at(cue[f]['at'], 'hb') for f in ('fold1', 'fold2')]
        low = [ride.at(cue[f]['at'] + 0.45, 'hb') for f in ('fold1', 'fold2')]
        o['tall_then_low'] = sum(1 for a, b in zip(tall, low) if a is not None and b is not None and a > LOW >= b)
    if name == 'sides':
        o['first_turn'] = [ride.first_turn(c['at'], c['way'], c['at'] + 1.0) for c in m['cues'][1:]]
        o['first_turn_from_centre'] = ride.first_turn(1.0, 1, watch)
        o['swing'] = [ride.turned(c['at'], c['at'] + 0.5, c['way']) for c in m['cues'][1:]]
    if name in ('bottom', 'recover'):
        o['first_turn'] = ride.first_turn(1.0, 1, watch)
    if name == 'bottom':
        o['nose_up'] = ride.passes(start, watch, lambda r: r['H'] >= UP)
        o['turned_1s'] = ride.turned(1.0, 2.0, 1)
        o['most_turned'] = max(r['H'] for r in ride.span(start, watch))
    if name in ('top', 'snap'):
        t = cue['turn']['at']
        o['height'] = ride.at(t, 'ff')
        o['first_turn'] = ride.first_turn(t, -1, watch)
        o['to_foam'] = ride.passes(t, watch, lambda r: r['H'] <= 0)
        o['pointing'] = ride.at(t, 'H')
        o['back'] = [ride.turned(t, t + dt, -1) for dt in (1.2 if name == 'top' else 0.77,)]
        o['steepest'] = max([r['pit'] for r in ride.span(t, t + 1)], default=None)
    if name == 'legs':
        o['rise'], o['rise_m'] = ride.legs(cue['rise']['at'], 1, cue['fold']['at'])
        o['fold'], o['fold_m'] = ride.legs(cue['fold']['at'], -1, end)
    if name == 'recover':
        o['steady'] = ride.steady(start)
        o['lean_late'] = None if ride.at(start + 0.83, 'LN') is None else abs(ride.at(start + 0.83, 'LN'))
        o['lean_at_release'] = ride.at(start, 'ln')
        o['roll_at_release'] = ride.at(start, 'rl')
    if name == 'ride':
        b, t = cue['bottom']['at'], cue['top']['at']
        got_up = ride.passes(b, watch, lambda r: r['H'] >= UP)
        back = ride.passes(b, watch, lambda r: r['t'] >= b + got_up and r['H'] <= 0) if got_up < NEVER else NEVER
        o['round'] = back
        o['furthest'] = max([r['H'] for r in ride.span(b, watch)], default=None)
        o['rode'] = (ride.rows[-1]['t'] if ride.fall(end) else end) - start
        o['pump_up'] = ride.passes(1.0, 1.0 + 2.1, lambda r: r['H'] >= UP)
        o['bottom_up'] = got_up
        o['top_back'] = ride.passes(t, watch, lambda r: r['H'] <= 0)
    o['v0'], o['v1'] = ride.at(start, 'vW'), ride.at(end, 'vW')
    o['res'] = min([r['res'] for r in ride.span(start, watch) if r.get('res') is not None], default=None)
    return o


def score(folder):
    moves, rides, runs = load(folder)
    made = {k: Ride(v['rows'], v['end']) for k, v in rides.items() if 'end' in v and v['rows']}
    out = {}
    for name, m in moves.items():
        rows = []
        for (mv, seed, w), ride in sorted(made.items()):
            # A ride already lost before the first input (tS 1.0 s) never played the move.
            if mv != name or (ride.fell is not None and ride.fell <= 1.0) or not ride.span(1.0, 1.1):
                continue
            still = made.get((control(name), seed, w))
            until = m['end'] + AFTER
            fell = ride.fall(until)
            rows.append(dict(move=name, seed=seed, wave=w, fell=ride.fell if fell else None, before=bool(fell and ride.fell < m['start']), why=ride.why() if fell else None,
                             still_fell=bool(still and still.fall(until)), **measure(name, m, ride)))
        out[name] = dict(move=m, rows=rows)
    return out, made, runs


def flat(rows, key):
    for r in rows:
        v = r.get(key)
        yield from (v if isinstance(v, list) else [v])


def value(rows, key):
    v = [x for x in flat(rows, key) if x is not None]
    return (st.median(v), len(v), sum(1 for x in v if x < NEVER)) if v else (None, 0, 0)


def show(v, unit):
    if v is None:
        return 'n/a'
    if v == NEVER:
        return 'never'
    return f'{v:.2f} {unit}' if unit in ('s', 'of the face', 'm') else f'{v:.0f}{unit}'


def check(data, c):
    v, n, got = value(data[c['move']]['rows'], c['key'])
    words = show(v, c['unit'])
    if v == NEVER and 'near' in c:
        close = value(data[c['move']]['rows'], c['near']['key'])
        minus = close[0] is not None and close[0] < 0 and 'minus' in c['near']
        words += f" ({c['near']['minus' if minus else 'words'].replace('#', show(abs(close[0]) if minus else close[0], c['near'].get('unit', '°')))})"
    ok = v is not None and c.get('min', -math.inf) - E <= v <= c.get('max', math.inf) + E and v < NEVER
    return dict(v=v, n=n, got=got, ok=ok, words=words)


def falls(rows):
    return sum(1 for r in rows if r['fell'] is not None), len(rows)


def tally(rows):
    t = {}
    for r in rows:
        if r['why']:
            t[r['why']] = t.get(r['why'], 0) + 1
    return ', '.join(f'{n} {k}' for k, n in sorted(t.items(), key=lambda x: -x[1])) or 'none'


def tables(sides, names):
    md = []
    head = ['Move', 'What is compared', 'Real surfer'] + [f'Ours{"" if len(names) == 1 else " " + n}' for n in names] + [f'Matched{"" if len(names) == 1 else " " + n}' for n in names] + [f'Falls{"" if len(names) == 1 else " " + n}' for n in names] + ['Falls with no input']
    md += ['| ' + ' | '.join(head) + ' |', '|' + ' --- |' * len(head)]
    for move in REAL['order']:
        checks = [c for c in REAL['checks'] if c['move'] == move]
        first = True
        for c in checks:
            res = [check(d, c) for d in sides]
            cells = [f"**{REAL['names'][move]}**" if first else '', c['what'], c['real']]
            cells += [x['words'] for x in res] + [('yes' if x['ok'] else 'no') for x in res]
            for d in sides:
                f, n = falls(d[move]['rows'])
                cells.append(f'{f} of {n}' if first else '')
            s = sides[0][move]['rows']
            cells.append(f"{sum(r['still_fell'] for r in s)} of {len(s)}" if first else '')
            md.append('| ' + ' | '.join(cells) + ' |')
            first = False
    return md


def detail(data, name):
    md = [f'### Every measure, {name}', '', '| Move | Rides | First turn after the stick | Speed at the start | at the end | no input, same time | Lowest reserve (median) | Falls, and from what |', '|' + ' --- |' * 8]
    still = {(r['seed'], r['wave']): r for r in data['straight']['rows']}
    for move in REAL['order']:
        rows = data[move]['rows']
        ft = value(rows, 'first_turn')
        m = data[move]['move']
        ref = med([v for r in rows for v in [(lambda s: s and s.at(m['end'], 'vW'))(data['_made'].get((control(move), r['seed'], r['wave'])))] if v is not None and r['v1'] is not None])
        f, n = falls(rows)
        kmh = lambda v: 'n/a' if v is None else f'{3.6 * v:.0f} km/h'
        low = med([r['res'] for r in rows])
        md.append(f"| {REAL['names'][move]} | {n} | {'-' if ft[1] == 0 else show(ft[0], 's')} | {kmh(med([r['v0'] for r in rows]))} | {kmh(med([r['v1'] for r in rows]))} | {kmh(ref)} | {'n/a' if low is None else f'{low:.2f}'} | {f}: {tally(rows)} |")
    md += ['', '| More numbers (medians; how many of the tries did it) | |', '| --- | --- |']
    for x in REAL['more']:
        v, n, got = value(data[x['move']]['rows'], x['key'])
        md.append(f"| {REAL['names'][x['move']]}: {x['what']} | {show(v, x['unit'])} ({got} of {n}) |")
    return md


def versus(a, b, na, nb):
    md = [f'### Ride by ride, {nb} against {na}', '', f'| Move | Falls in both | Only {na} falls | Only {nb} falls | First turn, {nb} less {na} (median) |', '|' + ' --- |' * 5]
    for move in REAL['order']:
        A = {(r['seed'], r['wave']): r for r in a[move]['rows']}
        B = {(r['seed'], r['wave']): r for r in b[move]['rows']}
        both = only_a = only_b = 0
        d = []
        for k in sorted(A.keys() & B.keys()):
            fa, fb = A[k]['fell'] is not None, B[k]['fell'] is not None
            both, only_a, only_b = both + (fa and fb), only_a + (fa and not fb), only_b + (fb and not fa)
            d += [y - x for x, y in zip(flat([A[k]], 'first_turn'), flat([B[k]], 'first_turn')) if x is not None and y is not None and x < NEVER and y < NEVER]
        md.append(f"| {REAL['names'][move]} | {both} | {only_a} | {only_b} | {'-' if not d else f'{st.median(d):+.2f} s ({len(d)} pairs)'} |")
    return md


def picture(sides, names, path):
    ink, soft, grid, colours = '#191919', '#666666', '#e4e4e4', ['#257de0', '#f47230']
    W, PW, PH, L, TOP, ROW = 1120, 440, 96, 74, 92, 148
    order = REAL['order']
    s = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {TOP + ROW * len(order) + 24}" font-family="system-ui, -apple-system, Helvetica, Arial, sans-serif" font-size="12" fill="{soft}">',
         f'<rect width="100%" height="100%" fill="#ffffff"/><text x="{L}" y="26" font-size="17" font-weight="600" fill="{ink}">The moves: ours beside the real surfer</text>']
    x = L
    for i, n in enumerate(names):
        s.append(f'<path d="M{x} 46h22" stroke="{colours[i]}" stroke-width="2.5"/><text x="{x + 28}" y="50">{"Ours" if len(names) == 1 else n}, the middle ride (thin: each ride; it ends at a fall)</text>')
        x += 390 if len(names) == 1 else 350
    s.append(f'<rect x="{x}" y="40" width="22" height="11" fill="#191919" fill-opacity=".14"/><text x="{x + 28}" y="50">The real surfer</text>')
    s.append(f'<text x="{L}" y="{TOP - 16}" fill="{ink}" font-weight="600">Where the board points</text><text x="{L + PW + 110}" y="{TOP - 16}" fill="{ink}" font-weight="600">How tall the body is</text>')
    for k, move in enumerate(order):
        m = sides[0][move]['move']
        y0 = TOP + k * ROW
        t0, t1 = 0.6, m['end'] + 1.0
        X = lambda t, x0: x0 + PW * (t - t0) / (t1 - t0)
        for col, (key, lo, hi, ticks) in enumerate([('H', -60, 120, [(-45, 'to foam'), (0, 'to beach'), (90, 'along')]), ('hb', 0.4, 1.0, [(0.55, 'low'), (0.89, 'tall')])]):
            x0 = L + col * (PW + 110)
            Y = lambda v: y0 + 18 + PH * (1 - (min(hi, max(lo, v)) - lo) / (hi - lo))
            s.append(f'<text x="{x0}" y="{y0 + 10}" fill="{ink}">{REAL["names"][move]}</text>' if col == 0 else '')
            for v, word in ticks:
                s.append(f'<path d="M{x0} {Y(v):.1f}h{PW}" stroke="{grid}"/><text x="{x0 - 6}" y="{Y(v) + 4:.1f}" text-anchor="end">{word}</text>')
            for t in range(1, int(t1) + 1):
                s.append(f'<path d="M{X(t, x0):.1f} {y0 + 18 + PH}v4" stroke="{soft}"/><text x="{X(t, x0):.1f}" y="{y0 + 18 + PH + 16}" text-anchor="middle">{t}{" s" if t == 1 else ""}</text>')
            for c in m['cues']:
                if (c['kind'] == 'stick') == (col == 0) and t0 <= c['at'] <= t1:
                    s.append(f'<path d="M{X(c["at"], x0):.1f} {y0 + 18}v{PH}" stroke="{soft}" stroke-dasharray="2 3"/>')
            for g in REAL['drawn'].get(move, {}).get('heading' if col == 0 else 'body', []):
                a, b, v0, v1 = g
                s.append(f'<rect x="{X(a, x0):.1f}" y="{Y(v1):.1f}" width="{X(b, x0) - X(a, x0):.1f}" height="{Y(v0) - Y(v1):.1f}" fill="{ink}" fill-opacity=".14"/>')
            for i, d in enumerate(sides):
                rides = [d['_made'][(move, r['seed'], r['wave'])] for r in d[move]['rows']]
                for r in rides:
                    pts = [(q['t'], q[key]) for q in r.rows[::3] if t0 <= q['t'] <= t1 and q.get(key) is not None]
                    s.append(f'<polyline points="{" ".join(f"{X(a, x0):.1f},{Y(b):.1f}" for a, b in pts)}" fill="none" stroke="{colours[i]}" stroke-opacity=".22"/>')
                mid = []
                for q in range(int(t0 * 60), int(t1 * 60) + 1, 3):
                    v = [z for z in (r.at(q / 60, key) for r in rides) if z is not None]
                    if len(v) >= max(2, len(rides) / 2):
                        mid.append((q / 60, st.median(v)))
                s.append(f'<polyline points="{" ".join(f"{X(a, x0):.1f},{Y(b):.1f}" for a, b in mid)}" fill="none" stroke="{colours[i]}" stroke-width="2.5" stroke-linejoin="round"/>')
    s.append('</svg>')
    open(path, 'w').write('\n'.join(x for x in s if x))


def main():
    p = argparse.ArgumentParser()
    p.add_argument('runs')
    p.add_argument('--a', default='A')
    p.add_argument('--b')
    p.add_argument('--out')
    p.add_argument('--title', default='The movement score')
    a = p.parse_args()
    names = [a.a] + ([a.b] if a.b else [])
    sides, runs = [], []
    for n in names:
        data, made, r = score(f'{a.runs}/{n}')
        data['_made'] = made
        sides.append(data)
        runs.append(r)
    out = a.out or a.runs
    os.makedirs(out, exist_ok=True)
    seeds = ', '.join(str(r['seed']) for r in runs[0])
    md = [f'# {a.title}', '', f'Seeds {seeds}, {runs[0][0]["periods"]} wave periods each, Big on the Canyon. Medians over every ride that was up at the first input; a ride that falls first counts as never. Falls are from the first input to 2 s after the move ends.', '']
    md += tables(sides, names) + ['']
    for d, n in zip(sides, names):
        md += detail(d, n) + ['']
    if a.b:
        md += versus(sides[0], sides[1], *names) + ['']
    md += ['The address' + ('es' if a.b else '') + ':', ''] + [f'- {n}: `{r[0]["search"]}`' for n, r in zip(names, runs)] + ['']
    open(f'{out}/score.md', 'w').write('\n'.join(md))
    clean = lambda v: None if v == NEVER else ([clean(x) for x in v] if isinstance(v, list) else round(v, 4) if isinstance(v, float) else v)
    with open(f'{out}/rides.jsonl', 'w') as f:
        for n, d in zip(names, sides):
            for move in REAL['order']:
                for r in d[move]['rows']:
                    f.write(json.dumps(dict(variant=n, **{k: clean(v) for k, v in r.items()})) + '\n')
    picture(sides, names, f'{out}/moves.svg')
    print('\n'.join(md))


if __name__ == '__main__':
    main()
