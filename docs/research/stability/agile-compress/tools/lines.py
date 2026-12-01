"""3.8b: rule 9's lines 1-3 for a run, per stance, against today and against 3.8a's braced; and the turn against tall's.

usage: EXTRA=<run's address> lines.py <run dir>
today: runs/today36z (3.6j's off physics, labelled by its own address); braced: runs/braced38a (labelled with
'&cueLater=on&plantFloor=6&flows=three&legTwist=braced').
H: heading change toward the steer, tS 1.0 -> 2.5 (o row's hdg, world frame); paired over rides up at tS 2.5 in both.
Against tall: the same design's Compress (Crouch) turn minus its tall turn on the same seed, wave and side.
"""
import os
import statistics as st
import sys

sys.path.insert(0, __file__.rsplit('/', 1)[0])
import compare  # noqa: E402
from load import load_set  # noqa: E402

A = compare.A
run = os.path.abspath(sys.argv[1])
EX = os.environ.get('EXTRA', '&cueLater=on&plantFloor=6&flows=three')


def labels_with(path, extra):
    compare.EXTRA = extra
    return compare.labels(path)


L = labels_with(run, EX)
T = labels_with(f'{A}/runs/today36z', '&cueLater=on&plantFloor=6&flows=three')
B = labels_with(f'{A}/runs/braced38a', '&cueLater=on&plantFloor=6&flows=three&legTwist=braced')
rr, _, _ = load_set(run)
H = compare.heading(rr)
HT = compare.heading(load_set(f'{A}/runs/today36z')[0])
HB = compare.heading(load_set(f'{A}/runs/braced38a')[0])
SW = compare.swing(rr)
SWT = compare.swing(load_set(f'{A}/runs/today36z')[0])


def med(x):
    return round(st.median(x), 2) if x else None


print(f'# {os.path.basename(run)} ({EX})\n')
print('| stance | balance (inside/after) | today | braced | lasts (today, braced) | lost vs today | lost vs braced | H paired vs today (n; up/down) | vs braced (n) | vs tall, same design (n) | H all up at 2.5: run / today / braced (n) | swing ratio vs today |')
print('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |')
out = {}
for stance in ('none', 'compress', 'crouch'):
    def ids_of(lab):
        return [k for k, v in lab.items() if v['script'].split(':')[0] == stance and v['script'].split(':')[1] in ('left', 'right') and v['stood']]
    ids, idsT, idsB = ids_of(L), ids_of(T), ids_of(B)
    bal = [k for k in ids if L[k]['fell'] and L[k]['cause'] == 'balance']
    ins = [k for k in bal if L[k]['fellAt'] <= 2.0 + 1e-9]
    balT = sum(1 for k in idsT if T[k]['fell'] and T[k]['cause'] == 'balance')
    balB = sum(1 for k in idsB if B[k]['fell'] and B[k]['cause'] == 'balance')
    lasts = sum(1 for k in ids if not L[k]['fell'] and not L[k]['cut'])
    lastsT = sum(1 for k in idsT if not T[k]['fell'] and not T[k]['cut'])
    lastsB = sum(1 for k in idsB if not B[k]['fell'] and not B[k]['cut'])
    lost = [k for k in idsT if not T[k]['fell'] and not T[k]['cut'] and k in L and L[k]['fell']]
    lostB = [k for k in idsB if not B[k]['fell'] and not B[k]['cut'] and k in L and L[k]['fell']]
    pT = [H[k] - HT[k] for k in ids if k in H and k in HT]
    pB = [H[k] - HB[k] for k in ids if k in H and k in HB]
    vsTall = []
    if stance != 'none':
        for k in ids:
            t = k.replace(f':{stance}:', ':none:')
            if k in H and t in H:
                vsTall.append(H[k] - H[t])
    allR = [H[k] for k in ids if k in H]
    allT = [HT[k] for k in idsT if k in HT]
    allB = [HB[k] for k in idsB if k in HB]
    swr = [SW[k] / SWT[k] for k in ids if k in SW and k in SWT and SWT[k] > 0]
    out[stance] = dict(bal=len(bal), lost=lost, hm=med(pT))
    short = lambda xs: ', '.join(x.replace('big:', '') for x in xs)
    print(f"| {stance} | {len(bal)} ({len(ins)}/{len(bal) - len(ins)}) | {balT} | {balB} | {lasts} ({lastsT}, {lastsB}) | {len(lost)}{': ' + short(lost) if lost else ''} | {len(lostB)}{': ' + short(lostB) if lostB else ''} | "
          f"{med(pT)} ({len(pT)}; {sum(1 for p in pT if p > 0)}/{sum(1 for p in pT if p < 0)}) | {med(pB)} ({len(pB)}) | {med(vsTall)} ({len(vsTall)}) | {med(allR)} / {med(allT)} / {med(allB)} ({len(allR)}/{len(allT)}/{len(allB)}) | {med(swr)} ({len(swr)}) |")
print()
for stance in ('none', 'compress', 'crouch'):
    ids = [k for k, v in L.items() if v['script'] == f'{stance}:straight' and v['stood']]
    bal = sum(1 for k in ids if L[k]['fell'] and L[k]['cause'] == 'balance')
    lasts = sum(1 for k in ids if not L[k]['fell'] and not L[k]['cut'])
    print(f'straight {stance}: balance {bal}, lasts {lasts} of {len(ids)}')
print()
for s in ('compress', 'crouch', 'none'):
    r = out[s]
    print(f"rule 9 lines 1-3, {s}: 1 falls {r['bal']} <= 9 {'PASS' if r['bal'] <= 9 else 'miss'}; 2 paired H {r['hm']} >= 0 {'PASS' if r['hm'] is not None and r['hm'] >= 0 else 'miss'}; 3 lost {len(r['lost'])} {'PASS' if not r['lost'] else 'miss'}")
