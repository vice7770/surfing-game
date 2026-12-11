"""3.9q phase 16, X.4: the tap's smoke test pass lines (and X.5's control 2 on any run).
usage: python3 -I p16smoke.py <wave .jsonl or captive cap.jsonl> [more files]
Per row: A + B + C (implicit, explicit entry, implicit entry) + D + outside = total within 0.01 N m; total = the
ledger's own entry (the wave's `w` row qAm at the same step, the captive row's qAm) within 0.002 N m (both rounded to
0.001); unmatched writes 0; non-finite fields. X.4b: on the wave (`am` rows) the moments about the board's own centre
equal the booked ones within 0.01 N m; the largest distance from the board's own centre to the body's."""
import json, sys
def parts(r):
    return sum(r['A']) + r['B'] + sum(r['imp']) + sum(r['entE']) + sum(r['entI']) + sum(r['D']) + r['other']
for path in sys.argv[1:]:
    worst_own = 0.0; offmax = 0.0
    rows = 0; worst_sum = 0.0; worst_led = 0.0; mis = 0; other = 0.0; nonfin = 0; unmatched_w = 0
    wq = {}; ams = []
    for line in open(path):
        if line.startswith('{"kind":"w"'):
            r = json.loads(line); wq[(r['script'], r['wave'], r['tS'])] = r['qAm']
        elif line.startswith('{"kind":"am"') or line.startswith('{"kind":"cap"'):
            ams.append(json.loads(line))
    for r in ams:
        keys = ('A', 'B', 'imp', 'entE', 'entI', 'D', 'other', 'total')
        if any(r.get(k) is None or (isinstance(r[k], list) and None in r[k]) for k in keys): nonfin += 1; continue
        rows += 1
        worst_sum = max(worst_sum, abs(parts(r) - r['total']))
        led = r.get('qAm') if r['kind'] == 'cap' else wq.get((r['script'], r['wave'], r['tS']))
        if led is None: unmatched_w += 1
        else: worst_led = max(worst_led, abs(led - r['total']))
        mis += r['mis']; other = max(other, abs(r['other']))
        if 'oimp' in r:
            offmax = max(offmax, r['off'] or 0)
            if r['kind'] == 'am':
                own = sum(r['oA']) + sum(r['oimp']) + sum(r['oent']) + sum(r['oD'])
                booked = sum(r['A']) + sum(r['imp']) + sum(r['entE']) + sum(r['entI']) + sum(r['D'])
                worst_own = max(worst_own, abs(own - booked))
    print(f'{path.split("/runs/")[-1]}: rows {rows}; largest |parts - total| {worst_sum:.4f} N m; largest |total - ledger| {worst_led:.4f} N m (rows without a ledger row {unmatched_w}); unmatched writes {mis}; largest |outside| {other:.4f}; rows with non-finite fields {nonfin}; own-centre less booked, largest {worst_own:.4f} N m; largest centre distance {offmax:.4f} m')
