"""3.8c: a run's lines per stance, against today (3.6z's switch-on rows) and against braced (3.8a's fix-braced).

usage: EXTRA=<run's address> lines.py <run dir>
H: the board's heading change toward the steer, tS 1.0 -> 2.5 (o row's hdg, world frame), paired over rides up at tS 2.5
in both. 'vs tall (run)': the run's own deep turn less its own tall turn on the same seed, wave and side (when the run
rode tall); 'vs tall (braced)': the run's deep turn less braced's tall turn on the same seed, wave and side.
Swing: the board's world yaw rate less its 0.25 s moving average, std over tS 1.0-2.0, paired ratio against braced.
"""
import os, statistics as st, sys
sys.path.insert(0, __file__.rsplit('/', 1)[0])
import compare
from load import load_set
A = compare.A
run = os.path.abspath(sys.argv[1])
EX = os.environ.get('EXTRA', '&cueLater=on&plantFloor=6&flows=three&legTwist=braced')
def labels_with(path, extra):
    compare.EXTRA = extra
    return compare.labels(path)
L = labels_with(run, EX)
T = labels_with(f'{A}/runs/today36z', '&cueLater=on&plantFloor=6&flows=three')
B = labels_with(f'{A}/runs/braced38a', '&cueLater=on&plantFloor=6&flows=three&legTwist=braced')
rr, _, _ = load_set(run)
H = compare.heading(rr)
HT = compare.heading(load_set(f'{A}/runs/today36z')[0])
rb = load_set(f'{A}/runs/braced38a')[0]
HB = compare.heading(rb)
SW = compare.swing(rr)
SWB = compare.swing(rb)
med = lambda x: round(st.median(x), 2) if x else None
print(f'# {os.path.basename(run)} ({EX})\n')
print('| stance | balance (inside/after) | today | braced | lasts (today, braced) | lost vs today | lost vs braced | H vs today (n; up/down) | H vs braced (n; up/down) | vs tall, run (n) | vs tall, braced (n) | H all up: run / braced (n) | swing vs braced |')
print('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |')
for stance in ('none', 'compress', 'crouch'):
    def ids_of(lab):
        return [k for k, v in lab.items() if v['script'].split(':')[0] == stance and v['script'].split(':')[1] in ('left', 'right') and v['stood']]
    ids, idsT, idsB = ids_of(L), ids_of(T), ids_of(B)
    if not ids: continue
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
    vt, vtb = [], []
    if stance != 'none':
        for k in ids:
            t = k.replace(f':{stance}:', ':none:')
            if k in H and t in H: vt.append(H[k] - H[t])
            if k in H and t in HB: vtb.append(H[k] - HB[t])
    allR = [H[k] for k in ids if k in H]
    allB = [HB[k] for k in idsB if k in HB]
    swr = [SW[k] / SWB[k] for k in ids if k in SW and k in SWB and SWB[k] > 0]
    short = lambda xs: ', '.join(x.replace('big:', '') for x in xs)
    print(f"| {stance} | {len(bal)} ({len(ins)}/{len(bal) - len(ins)}) | {balT} | {balB} | {lasts} ({lastsT}, {lastsB}) | {len(lost)}{': ' + short(lost) if lost else ''} | {len(lostB)}{': ' + short(lostB) if lostB else ''} | "
          f"{med(pT)} ({len(pT)}; {sum(1 for p in pT if p > 0)}/{sum(1 for p in pT if p < 0)}) | {med(pB)} ({len(pB)}; {sum(1 for p in pB if p > 0)}/{sum(1 for p in pB if p < 0)}) | {med(vt)} ({len(vt)}) | {med(vtb)} ({len(vtb)}) | {med(allR)} / {med(allB)} ({len(allR)}/{len(allB)}) | {med(swr)} ({len(swr)}) |")
print()
for stance in ('none', 'compress', 'crouch'):
    ids = [k for k, v in L.items() if v['script'] == f'{stance}:straight' and v['stood']]
    if not ids: continue
    bal = sum(1 for k in ids if L[k]['fell'] and L[k]['cause'] == 'balance')
    lasts = sum(1 for k in ids if not L[k]['fell'] and not L[k]['cut'])
    print(f'straight {stance}: balance {bal}, lasts {lasts} of {len(ids)}')
