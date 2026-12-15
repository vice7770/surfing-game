"""3.9y R1: a second reader. Recounts the 4 x 4 transition tables, L1, L2 (with the 4-5 m/s count), L3 (net and strict)
and the 8 s counts straight from the raw rows files, without extract.py or tables.py, and compares with tables.py's json.

Outcomes from the summary rows: no stand when `stand` is null; else by `fellAfterStand` (null: lasted to 8 s; >= 2:
fell 2-8 s; else fell before 2 s). A0's stand speed: the `f` row of A0 whose `tS` is 0.
Usage: python3 -I r1.py <rows dir> <drive> <arms, comma> <tables .json> [seeds, default 1-20]
"""
import json, sys

d, drive, arms, tj = sys.argv[1], sys.argv[2], sys.argv[3].split(','), sys.argv[4]
seeds = [int(s) for s in sys.argv[5:]] or list(range(1, 21))
sc_of = {('A0' if a == 'A0' else a): (drive if a == 'A0' else f'{drive}:{a}') for a in ['A0'] + arms}
want = set(sc_of.values())
out = {a: {} for a in sc_of}
v0 = {}
for seed in seeds:
    with open(f'{d}/big_s{seed}.jsonl') as fh:
        for line in fh:
            if line.startswith('{"kind":"summary"'):
                x = json.loads(line)
                if x['script'] in want:
                    a = next(k for k, v in sc_of.items() if v == x['script'])
                    if x['stand'] is None:
                        o = 'N'
                    elif x['fellAfterStand'] is None:
                        o = 'L8'
                    elif x['fellAfterStand'] >= 2:
                        o = 'F28'
                    else:
                        o = 'F2'
                    out[a][(seed, x['wave'])] = o
            elif line.startswith('{"kind":"f",') and f'"script":"{drive}",' in line and '"tS":0,' in line:
                x = json.loads(line)
                v0[(seed, x['wave'])] = x['vW']
T = json.load(open(tj))['res']
ok = True
A = out['A0']
order = ['L8', 'F28', 'F2', 'N']
for a in arms:
    M = out[a]
    assert set(M) == set(A)
    tab = [[sum(1 for k in A if A[k] == r and M[k] == c) for c in order] for r in order]
    f2 = sum(1 for k in M if M[k] == 'F2')
    l8 = sum(1 for k in M if M[k] == 'L8')
    lost = sorted(k for k in A if A[k] in ('L8', 'F28') and M[k] in ('F2', 'N'))
    lost45 = sum(1 for k in lost if v0.get(k) is not None and 4 <= v0[k] < 5)
    both = [k for k in A if A[k] != 'N' and M[k] != 'N']
    net = sum(M[k] == 'F28' for k in both) - sum(A[k] == 'F28' for k in both)
    strict = sum(1 for k in both if M[k] == 'F28' and A[k] != 'F28')
    mine = {'f2': f2, 'l8': l8, 'lost': [f's{s}w{w}' for s, w in lost], 'lost45': lost45, 'net': net, 'strict': strict}
    theirs = {k: T[a][k] for k in mine}
    same = all(sorted(mine[k]) == sorted(theirs[k]) if isinstance(mine[k], list) else mine[k] == theirs[k] for k in mine)
    ok &= same
    print(f'{a}: table (rows A0 L8/F28/F2/N, cols arm) {tab}; falls<2 {f2}; 8 s {l8}; lost {len(lost)} ({lost45} at 4-5); L3 net {net:+d} strict {strict}; '
          f'matches tables.py: {same}')
print(f'A0: 8 s {sum(1 for k in A if A[k] == "L8")}, 2-8 {sum(1 for k in A if A[k] == "F28")}, <2 {sum(1 for k in A if A[k] == "F2")}, none {sum(1 for k in A if A[k] == "N")}')
print('R1', 'MATCH' if ok else 'MISMATCH')
