"""3.9q phase 2: 3.9l's copy with E1's window dropped from the place of a fall (before or after the release only).
3.9l part 2: CLAUDE.md's regressions of an arm against its base on one bench, ride by ride (the coordinator's 12:30 UTC
addition): a ride that lasted with the base and falls with the arm, and a balance fall 0.25 s or more sooner than the
base's fall. Matched rides only (same id and standSea). For each: the ride, the arm's and the base's end (time tS and
cause, from each folder's `rides.jsonl`), the side of the stick at the fall (the sign of `f.st` on the last standing
frame with a stick; `:left`/`:rev` first side if none), and the body's bank toward that side on the last `o` row (in > 10
deg, out < -10, else level), and toward the first turn's side (a reversal ride falling just after the stick reverses at
tS 2.0 reads 'out' of the new stick while banked into the first turn); and whether the fall came inside E1's window plus the motor lag (tS <= 1.15), before the
release (tS 1 + TURN_FOR) or after it. Also the rides whose lowest reserve dropped by more than 0.10 (count).
usage: [SEEDS=1,2,3] [TURN_FOR=1] python3 -I regress.py <bench dir> <base> <arm>"""
import json, os, sys, collections
SEEDS = [int(s) for s in os.environ.get('SEEDS', '1,2,3').split(',')]
REL = 1.0 + float(os.environ.get('TURN_FOR', '1'))  # the release (b1, rb1, hw: tS 2.0; b2, rb2: TURN_FOR=2, tS 3.0)
bench, base, arm = sys.argv[1:4]
def load(v):
    d = f'{bench}/{v}'; lab = {}; sea = {}; last = {}; lastst = {}; minres = collections.defaultdict(lambda: 9)
    for l in open(f'{d}/rides.jsonl'):
        r = json.loads(l); _, sd, wv, sc = r['id'].split(':', 3)
        if int(sd[1:]) in SEEDS: lab[(int(sd[1:]), int(wv[1:]), sc)] = r
    for s in SEEDS:
        p = f'{d}/big_s{s}.jsonl'
        if not os.path.exists(p): continue
        for l in open(p):
            if l.startswith('{"kind":"o"'):
                r = json.loads(l); last[(s, r['wave'], r['script'])] = r
            elif l.startswith('{"kind":"f"'):
                r = json.loads(l)
                if r.get('ph') != 'standing': continue
                k = (s, r['wave'], r['script'])
                if r.get('st'): lastst[k] = r['st']
                if r.get('res') is not None: minres[k] = min(minres[k], r['res'])
            elif l.startswith('{"kind":"summary"'):
                r = json.loads(l); sea[(s, r['wave'], r['script'])] = r.get('standSea')
    return lab, sea, last, lastst, minres
A, B = load(arm), load(base)
def side(V, k):
    st = V[3].get(k)
    if st: return 1 if st > 0 else -1
    return 1 if k[2].endswith(':left') or k[2].endswith(':rev') else -1
rows = []; drops = 0
for k in sorted(A[0]):
    if k not in B[0] or A[1].get(k) is None or A[1].get(k) != B[1].get(k): continue
    a, b = A[0][k], B[0][k]
    if not (a['stood'] and b['stood']): continue
    if B[4][k] < 9 and A[4][k] < 9 and A[4][k] < B[4][k] - 0.10: drops += 1
    kind = None
    if a['fell'] and not b['fell']: kind = 'lasted -> falls'
    elif a['fell'] and b['fell'] and a['cause'] == 'balance' and a['fellAt'] <= b['fellAt'] - 0.25: kind = 'sooner'
    if not kind: continue
    s = side(A, k); o = A[2].get(k); bank = s * o['bank'] if o else float('nan')
    s1 = 1 if k[2].endswith(':left') or k[2].endswith(':rev') else (-1 if k[2].endswith(':right') or k[2].endswith(':revR') else 0)
    bank1 = s1 * o['bank'] if o and s1 else float('nan')
    where = 'before release' if a['fellAt'] < REL else 'after release'
    rows.append((k, kind, a, b, bank, bank1, where))
print(f'{bench}: {arm} against {base}: {len(rows)} regressions by the fall rules; lowest reserve down > 0.10 on {drops} rides')
print('| ride | rule | arm end (tS, cause) | base end | bank toward the stick at the fall (deg) | bank toward the first turn | when |\n|---|---|---|---|---|---|---|')
for k, kind, a, b, bank, bank1, where in rows:
    be = f"{b['fellAt']:.2f} {b['cause']}" if b['fell'] else 'lasted'
    lr = 'in' if bank > 10 else ('out' if bank < -10 else 'level')
    print(f"| s{k[0]}:w{k[1]}:{k[2]} | {kind} | {a['fellAt']:.2f} {a['cause']} | {be} | {bank:+.1f} ({lr}) | {bank1:+.1f} | {where} |")
