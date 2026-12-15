"""K1 to K3 (REGISTRATION.md §5) and K5 (amendment 1) on checks.sh's folder. usage: python3 -I tools/checks.py <folder> <seed>"""
import hashlib
import json
import sys

out, seed = sys.argv[1], sys.argv[2]
one, two = (open(f'{out}/{d}/A/s{seed}.jsonl', 'rb').read() for d in ('one', 'two'))
good = one == two
print(f"K1 {'holds' if one == two else 'FAILS'}: the same seed twice, {len(one.splitlines())} rows, sha256 {hashlib.sha256(one).hexdigest()[:16]} and {hashlib.sha256(two).hexdigest()[:16]}")

rows, ends = {}, {}
for line in one.splitlines():
    d = json.loads(line)
    if d['k'] == 'm' and d['m'] in ('bench', 'straight', 'straight50'):
        rows[(d['m'], d['w'], d['t'])] = d
    elif d['k'] == 'ride' and d['m'] in ('bench', 'straight', 'straight50') and d['stand'] is not None:
        ends[(d['m'], d['w'])] = d


def compare(a, b, pairs):
    """The keys of one side against the other's: rows in both, rows in one only, and the first value that differs."""
    both = a.keys() & b.keys()
    bad = [(k, x, a[k][x], b[k][y]) for k in sorted(both) for x, y in pairs if a[k][x] != b[k][y]]
    return len(both), len(a.keys() ^ b.keys()), bad


drop = {'k', 'm'}
pad = {k[1:]: v for k, v in rows.items() if k[0] == 'straight'}
way = {k[1:]: v for k, v in rows.items() if k[0] == 'bench'}
keys = [(k, k) for k in next(iter(way.values())) if k not in drop]
n, alone, bad = compare(pad, way, keys)
same_end = all(ends[('straight', w)][k] == ends[('bench', w)][k] for m, w in ends if m == 'bench' for k in ('stand', 'fell', 'cause'))
ok = n > 0 and alone == 0 and not bad and same_end
good &= ok
print(f"K2 {'holds' if ok else 'FAILS'}: the pad's no-input ride against the benches' way, {n} rows of {len(keys)} values, {alone} rows on one side only, {len(bad)} values differ{'' if not bad else ', first ' + str(bad[0])}")



def against(label, move, script):
    """One no-input ride of ours against the carve probe's script of the same ride."""
    global good
    carve, fell = {}, {}
    for line in open(f'{out}/carve/A/big_s{seed}.jsonl'):
        if not line.startswith(('{"kind":"f"', '{"kind":"summary"')):
            continue
        d = json.loads(line)
        if d['script'] != script:
            continue
        if d['kind'] == 'f' and d['ph'] == 'standing' and d['at'] == 1 and d['tS'] > 0:
            carve[(d['wave'], d['tS'])] = d
        elif d['kind'] == 'summary' and d['stand'] is not None:
            fell[d['wave']] = (d['stand'], d['fellAfterStand'], d['cause'])
    mine = {k[1:]: v for k, v in rows.items() if k[0] == move and v['ph'] == 'standing'}
    n, alone, bad = compare(mine, carve, [('vW', 'vW'), ('vG', 'vG'), ('res', 'res')])
    turn = max((abs(abs(mine[k]['yr']) - abs(carve[k]['yaw'])) for k in mine.keys() & carve.keys()), default=9)
    ours = {w: (d['stand'], d['fell'], d['cause']) for (m, w), d in ends.items() if m == move}
    ok = n > 0 and alone == 0 and not bad and turn <= 0.0051 and ours == fell
    good &= ok
    print(f"{label} {'holds' if ok else 'FAILS'}: {move} against the carve probe's {script}, {n} rows, {alone} on one side only, {len(bad)} of the speeds and reserves differ, the yaw rate within {turn:.4f} deg/s, {len(fell)} rides' stands, falls and causes {'equal' if ours == fell else 'DIFFER'}{'' if not bad else ', first ' + str(bad[0])}")


against('K3', 'straight', 'hisway')
against('K5', 'straight50', 'hisway:angle50:c')
sys.exit(0 if good else 1)
