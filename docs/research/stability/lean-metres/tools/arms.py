"""3.8d: an arm's lines per stance, against today (3.6z's switch-on rows) and a reference run (braced, 3.8a's fix-braced).

usage: EXTRA=<run's address> [REF=<run dir>] [REF_EXTRA=<its address>] [END=2.0] [HEND=2.5] python3 -I arms.py <run dir>

- Balance falls by the report's own cause rule (compare.labels: stability-report.mjs --mode full --only big --reuse).
  Inside the steer: fellAt <= END (2.0 on the 1 s bench, 3.0 on the long turn); after the release: later.
- H: the board's heading change toward the steer, tS 1.0 -> HEND (the o row's hdg, world frame), on standing frames
  within 0.009 s of both ends; paired over the rides up at HEND in both runs.
- 'vs tall (ref)': the run's deep turn less the reference run's tall turn on the same seed, wave and side. The arms ride
  the deep scripts only; their tall is the reference's by construction (REGISTRATION §2, checked by M-tall).
- Rule 9 lines 1-3 for Compress (and Crouch beside it): balance falls <= 9; paired H vs today >= 0; no ride lasting
  today falls. Only when HEND = 2.5 (today was ridden on the 1 s bench only).
"""
import os
import statistics as st
import sys

sys.path.insert(0, __file__.rsplit('/', 1)[0])
import compare
from load import load_set

A = compare.A
run = os.path.abspath(sys.argv[1])
EX = os.environ.get('EXTRA', '&cueLater=on&plantFloor=6&flows=three&legTwist=braced')
REF = os.environ.get('REF', f'{A}/runs/braced38a')
REF_EX = os.environ.get('REF_EXTRA', '&cueLater=on&plantFloor=6&flows=three&legTwist=braced')
END = float(os.environ.get('END', '2.0'))
HEND = float(os.environ.get('HEND', '2.5'))


def labels_with(path, extra):
    compare.EXTRA = extra
    return compare.labels(path)


def heading(rides, t1):
    out = {}
    for (seed, script, wave), fr in rides.items():
        s = [x for x in fr if x.get('at') == 1 and x.get('ph') == 'standing']
        a = next((x for x in s if abs(x['tS'] - 1.0) < 0.009), None)
        b = next((x for x in s if abs(x['tS'] - t1) < 0.009), None)
        if a is None or b is None or 'hdg' not in a or 'hdg' not in b:
            continue
        sign = 1 if script.endswith(':left') else -1 if script.endswith(':right') else 0
        d = ((b['hdg'] - a['hdg'] + 180) % 360) - 180
        out[f'big:s{seed}:w{wave}:{script}'] = sign * d
    return out


L = labels_with(run, EX)
R = labels_with(REF, REF_EX)
today = HEND == 2.5
T = labels_with(f'{A}/runs/today36z', '&cueLater=on&plantFloor=6&flows=three') if today else {}
H = heading(load_set(run)[0], HEND)
HR = heading(load_set(REF)[0], HEND)
HT = heading(load_set(f'{A}/runs/today36z')[0], HEND) if today else {}
med = lambda x: round(st.median(x), 2) if x else None
ud = lambda p: f'{sum(1 for x in p if x > 0)}/{sum(1 for x in p if x < 0)}'
short = lambda xs: ', '.join(x.replace('big:', '') for x in xs)
print(f'# {os.path.basename(run)} ({EX}); ref {os.path.basename(REF)}; inside <= {END} s; H tS 1.0 -> {HEND}\n')
print('| stance | balance (inside/after) | ref | today | lasts (ref, today) | lost vs today | lost vs ref | H vs today (n; up/down) | H vs ref (n; up/down) | vs tall, ref (n) | ref: deep vs its tall (n) | gap to the ref tall, common rides: run / ref (n) | H all up: run / ref (n) |')
print('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |')
res = {}
for stance in ('none', 'compress', 'crouch'):
    def ids_of(lab):
        return [k for k, v in lab.items() if v['script'].split(':')[0] == stance and v['script'].split(':')[1] in ('left', 'right') and v['stood']]
    ids, idsR, idsT = ids_of(L), ids_of(R), ids_of(T)
    if not ids:
        continue
    bal = [k for k in ids if L[k]['fell'] and L[k]['cause'] == 'balance']
    ins = [k for k in bal if L[k]['fellAt'] <= END + 1e-9]
    balR = [k for k in idsR if R[k]['fell'] and R[k]['cause'] == 'balance']
    insR = [k for k in balR if R[k]['fellAt'] <= END + 1e-9]
    balT = sum(1 for k in idsT if T[k]['fell'] and T[k]['cause'] == 'balance')
    lasts = sum(1 for k in ids if not L[k]['fell'] and not L[k]['cut'])
    lastsR = sum(1 for k in idsR if not R[k]['fell'] and not R[k]['cut'])
    lastsT = sum(1 for k in idsT if not T[k]['fell'] and not T[k]['cut'])
    lost = [k for k in idsT if not T[k]['fell'] and not T[k]['cut'] and k in L and L[k]['fell']]
    lostR = [k for k in idsR if not R[k]['fell'] and not R[k]['cut'] and k in L and L[k]['fell']]
    pT = [H[k] - HT[k] for k in ids if k in H and k in HT]
    pR = [H[k] - HR[k] for k in ids if k in H and k in HR]
    vt, vr, ct, cr = [], [], [], []
    if stance != 'none':
        for k in ids:
            t = k.replace(f':{stance}:', ':none:')
            if k in H and t in HR:
                vt.append(H[k] - HR[t])
            if k in HR and t in HR:
                vr.append(HR[k] - HR[t])
            if k in H and k in HR and t in HR:
                ct.append(H[k] - HR[t])
                cr.append(HR[k] - HR[t])
    allR = [H[k] for k in ids if k in H]
    allB = [HR[k] for k in idsR if k in HR]
    res[stance] = dict(bal=len(bal), ins=len(ins), lost=lost, hT=med(pT))
    print(f"| {stance} | {len(bal)} ({len(ins)}/{len(bal) - len(ins)}) | {len(balR)} ({len(insR)}/{len(balR) - len(insR)}) | {balT if today else '-'} | {lasts} ({lastsR}, {lastsT if today else '-'}) | "
          f"{len(lost) if today else '-'}{': ' + short(lost) if lost else ''} | {len(lostR)}{': ' + short(lostR) if lostR else ''} | "
          f"{med(pT)} ({len(pT)}; {ud(pT)}) | {med(pR)} ({len(pR)}; {ud(pR)}) | {med(vt)} ({len(vt)}) | {med(vr)} ({len(vr)}) | {med(ct)} / {med(cr)} ({len(ct)}) | {med(allR)} / {med(allB)} ({len(allR)}/{len(allB)}) |")
print()
for stance in ('none', 'compress', 'crouch'):
    ids = [k for k, v in L.items() if v['script'] == f'{stance}:straight' and v['stood']]
    if not ids:
        continue
    bal = sum(1 for k in ids if L[k]['fell'] and L[k]['cause'] == 'balance')
    balR = sum(1 for k in R if R[k]['script'] == f'{stance}:straight' and R[k]['stood'] and R[k]['fell'] and R[k]['cause'] == 'balance')
    lasts = sum(1 for k in ids if not L[k]['fell'] and not L[k]['cut'])
    print(f'straight {stance}: balance {bal} (ref {balR}), lasts {lasts} of {len(ids)}')
if today:
    print()
    for s in ('compress', 'crouch'):
        if s not in res:
            continue
        r = res[s]
        print(f"rule 9 lines 1-3, {s}: 1 balance {r['bal']} <= 9 {'met' if r['bal'] <= 9 else 'missed'}; "
              f"2 paired H vs today {r['hT']} >= 0 {'met' if r['hT'] is not None and r['hT'] >= 0 else 'missed'}; "
              f"3 lost {len(r['lost'])} {'met' if not r['lost'] else 'missed'}")
