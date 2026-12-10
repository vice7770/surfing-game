"""3.9q: the controls (REGISTRATION.md §5), zero tolerance.

  bots <new.json> <old.json>    1b: every key of 3.9j's bot file equal in the new one (the wall clock aside); the tap's
                                keys (`tap`, `taps`, `tapMeta`, `trimHeld`) are the only additions.
  hw <new.jsonl> <old.jsonl>    1a: every row of the `hisway` script (and the `weights`/`built` rows) equal; plus the
                                S-line scripts' rows before their drive starts against the same wave's `hisway` rows.
  rows <new.json> <old.json>    D5's control (amendment B): the ride's own rows equal at zero tolerance (the bots and
                                their samples, sticks and taps, the S-lines, the onsets, holds and lines, the sea's
                                steps, stability and floor); the address's own keys (`riderOptions`, `extra`, `config`,
                                `built`) and the probe's `stanceMove` aside, as the two reach the same stance two ways.
  sea <new.json> <old.json>     D6's control (amendment C.2): everything but the held-line bots equal at zero tolerance
                                (the S-lines, the onsets, holds and lines, the sea's steps, stability and floor).
  same <new.jsonl> <old.jsonl>  1c's control (amendment 1, 1c.4): the body tap's run equals 1a's row for row, the
                                `control` row (the wall clock, the variant's name) and the `done` row (the wall clock) aside.
usage: python3 -I control.py bots|hw|rows|sea|same <new> <old>
"""
import json
import sys

ADDED = {'tap', 'taps', 'tapMeta', 'trimHeld'}


def first_diff(a, b, path='$'):
    if type(a) is not type(b):
        # JSON numbers: an int and a float that are equal are the same number in JS.
        if isinstance(a, (int, float)) and isinstance(b, (int, float)) and not isinstance(a, bool) and not isinstance(b, bool) and a == b:
            return None
        return f'{path}: type {type(a).__name__} != {type(b).__name__}'
    if isinstance(a, dict):
        if set(a) != set(b):
            return f'{path}: keys {sorted(set(a) ^ set(b))[:6]}'
        for k in a:
            d = first_diff(a[k], b[k], f'{path}.{k}')
            if d:
                return d
        return None
    if isinstance(a, list):
        if len(a) != len(b):
            return f'{path}: length {len(a)} != {len(b)}'
        for i, (x, y) in enumerate(zip(a, b)):
            d = first_diff(x, y, f'{path}[{i}]')
            if d:
                return d
        return None
    return None if a == b else f'{path}: {a!r} != {b!r}'


def bots(new_path, old_path):
    new = json.load(open(new_path))
    old = json.load(open(old_path))
    extra = set(new) - set(old)
    missing = set(old) - set(new)
    ok = True
    # 3.9j's A0 files came from its first bot probe (56641373); C2b's (5f52d85d, the one copied here) added `sstart`, whose
    # default 'released' is that probe's drive unchanged (3.9j REGISTRATION §13; README, C2b's control: "only the new
    # `sstart` differs").
    known = {k for k in extra - ADDED if k == 'sstart' and new.get(k) == 'released'}
    if known:
        print("  C2b's own key, as 3.9j recorded: sstart = 'released'")
    if extra - ADDED - known:
        print('  added keys beyond the tap:', sorted(extra - ADDED - known)); ok = False
    if missing:
        print('  missing keys:', sorted(missing)); ok = False
    n = 0
    for k in old:
        if k == 'wallSeconds' or k not in new:
            continue
        d = first_diff(new[k], old[k], k)
        n += 1
        if d:
            print('  DIFF', d); ok = False
    print(f'{"EQUAL" if ok else "NOT EQUAL"}: {n} keys of {len(old)} compared (wallSeconds aside); added {sorted(extra)}; '
          f'bots {len(old.get("bots", []))}, slines {len(old.get("slines", []))}')
    return ok


# B.3's rows control: every key but the address's own and the wall clock. The address's own are its options
# (`riderOptions`, `extra`, `config`, `built`, `stanceMove`) and its string (`search`): D2 carries &stanceFwd=15 there,
# D5c its --stance-move. `search` was first left out of this set by mistake; the D5c run showed it as the one difference.
ASIDE = {'wallSeconds', 'riderOptions', 'extra', 'config', 'built', 'stanceMove', 'search'}


def same_rows(new_path, old_path):
    new = json.load(open(new_path))
    old = json.load(open(old_path))
    ok = True
    keys = sorted((set(new) | set(old)) - ASIDE)
    for k in keys:
        if k not in new or k not in old:
            print('  key in one only:', k); ok = False
            continue
        d = first_diff(new[k], old[k], k)
        if d:
            print('  DIFF', d); ok = False
    print(f'{"EQUAL" if ok else "NOT EQUAL"}: {len(keys)} keys compared ({", ".join(keys)}); aside {sorted(ASIDE & (set(new) | set(old)))}; '
          f'bots {len(old.get("bots", []))}, slines {len(old.get("slines", []))}')
    return ok


SEA = ['slines', 'onsets', 'holds', 'lines', 'frameLines', 'readoutPeel', 'steps', 'stability', 'floor', 'from', 'to', 'seed', 'rule', 'size']


def same_sea(new_path, old_path):
    new = json.load(open(new_path))
    old = json.load(open(old_path))
    ok = True
    for k in SEA:
        d = first_diff(new.get(k), old.get(k), k)
        if d:
            print('  DIFF', d); ok = False
    print(f'{"EQUAL" if ok else "NOT EQUAL"}: {len(SEA)} keys ({", ".join(SEA)}); slines {len(old.get("slines", []))}; the bots aside')
    return ok


def same_run(new_path, old_path):
    a = [r for r in rows(new_path) if r['kind'] not in ('control', 'done')]
    b = [r for r in rows(old_path) if r['kind'] not in ('control', 'done')]
    ok = len(a) == len(b)
    if not ok:
        print(f'  rows {len(a)} != {len(b)}')
    for i, (x, y) in enumerate(zip(a, b)):
        d = first_diff(x, y, f'row {i} ({y.get("kind")}, {y.get("script")}, wave {y.get("wave")}, tS {y.get("tS")})')
        if d:
            print('  DIFF', d); ok = False
            break
    print(f'{"EQUAL" if ok else "NOT EQUAL"}: {len(b)} rows (control and done aside)')
    return ok


def rows(path):
    return [json.loads(l) for l in open(path) if l.strip()]


def hw(new_path, old_path):
    new = rows(new_path)
    old = rows(old_path)
    keep = lambda r: r.get('script') == 'hisway' or r.get('kind') in ('weights', 'built')
    a = [r for r in new if keep(r)]
    b = [r for r in old if keep(r)]
    ok = True
    if len(a) != len(b):
        print(f'  rows {len(a)} != {len(b)}'); ok = False
    for i, (x, y) in enumerate(zip(a, b)):
        d = first_diff(x, y, f'row{i}:{x.get("kind")}:w{x.get("wave")}:tS{x.get("tS")}')
        if d:
            print('  DIFF', d); ok = False
            break
    kinds = {}
    for r in a:
        kinds[r['kind']] = kinds.get(r['kind'], 0) + 1
    # The S-line rides before their drive starts (stick 0): the same wave's `hisway` rows, the script's name aside.
    base = {}
    for r in new:
        if r.get('script') == 'hisway' and 'tS' in r and r['kind'] in ('f', 'o', 'w', 'b', 'r'):
            base[(r['kind'], r['wave'], r['tS'])] = r
    pre = {'hisway:sline': 0.5, 'hisway:sline1': 1.0}
    checked = {k: 0 for k in pre}
    bad = {k: 0 for k in pre}
    for r in new:
        s = r.get('script')
        if s in pre and 'tS' in r and r['kind'] in ('f', 'o', 'w', 'b', 'r') and r['tS'] is not None and r['tS'] < pre[s] - 1e-9:
            ref = base.get((r['kind'], r['wave'], r['tS']))
            checked[s] += 1
            x = dict(r); x.pop('script')
            y = dict(ref) if ref else None
            if y:
                y.pop('script')
            if y is None or first_diff(x, y):
                bad[s] += 1
                if bad[s] == 1:
                    print(f'  {s} before its drive: first difference', first_diff(x, y) if y else 'no hisway row', r['kind'], r['wave'], r['tS'])
    print(f'{"EQUAL" if ok else "NOT EQUAL"}: hisway {len(a)} rows {kinds} against 3.9j {len(b)}')
    for s in pre:
        print(f'  {s} before tS {pre[s]}: {checked[s] - bad[s]} of {checked[s]} rows equal the same wave\'s hisway rows')
        ok = ok and bad[s] == 0
    return ok


if __name__ == '__main__':
    mode, new_path, old_path = sys.argv[1:4]
    good = (bots(new_path, old_path) if mode == 'bots' else same_rows(new_path, old_path) if mode == 'rows'
            else same_sea(new_path, old_path) if mode == 'sea' else same_run(new_path, old_path) if mode == 'same' else hw(new_path, old_path))
    sys.exit(0 if good else 1)
