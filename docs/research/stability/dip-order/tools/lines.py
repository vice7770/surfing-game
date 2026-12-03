"""3.8q (3.8n's copy of 3.8l's, unchanged): 3.8j: rule 9's lines 3 and 4 on a full stability report, against one or more references, ride for ride; and the
report's regression lines (the stability system's rule: a ride that lasted its hold now falls, a balance fall 0.25 s or
more sooner, a lowest reserve more than 0.10 lower).

usage: python3 -I lines.py <run rides.jsonl or a baseline .json> <reference rides.jsonl or baseline .json> [label] ...

Line 3: no ride that lasts in the reference falls in the run (any cause; the balance falls among them named). Line 4: no group
of the report (tw-catch, tw-ride, med, big) with more balance falls than the reference's.
"""
import json
import sys


def load(path):
    if path.endswith('.json'):
        return {r['id']: r for r in json.load(open(path))['rides']}
    return {json.loads(l)['id']: json.loads(l) for l in open(path) if l.strip()}


def lasts(r):
    return r['stood'] and not r['fell'] and not r.get('cut')


def fate(r):
    if r is None:
        return 'absent'
    if not r['stood']:
        return 'no stand'
    if r['fell']:
        return f'{r["cause"]} {r["fellAt"]:.2f}'
    return 'cut' if r.get('cut') else 'lasts'


def compare(run, ref, label):
    common = [k for k in ref if k in run]
    print(f'== against {label}: {len(run)} rides in the run, {len(ref)} in the reference, {len(common)} in both')
    lost = [k for k in common if lasts(ref[k]) and run[k]['stood'] and run[k]['fell']]
    won = [k for k in common if ref[k]['stood'] and ref[k]['fell'] and lasts(run[k])]
    print(f'  line 3 (lasting in the reference, falling in the run): {len(lost)}' + (' (balance ' + str(sum(1 for k in lost if run[k]['cause'] == 'balance')) + ')' if lost else ''))
    for k in sorted(lost):
        print(f'    {k}: {fate(run[k])}, lowest {run[k]["lowest"]} (reference lowest {ref[k]["lowest"]})')
    print(f'  the other way (falling in the reference, lasting in the run): {len(won)}: ' + ', '.join(sorted(won)))
    print('  line 4, balance falls by group (run / reference), and every cause:')
    groups = sorted({r['group'] for r in ref.values()})
    for g in groups:
        def count(d, cause):
            return sum(1 for r in d.values() if r['group'] == g and r['stood'] and r['fell'] and r['cause'] == cause)
        bal = (count(run, 'balance'), count(ref, 'balance'))
        flag = 'MORE' if bal[0] > bal[1] else 'ok'
        print(f'    {g:9s}: balance {bal[0]:3d} / {bal[1]:3d} {flag:4s} | wave {count(run, "wave")} / {count(ref, "wave")} | whitewater {count(run, "whitewater")} / {count(ref, "whitewater")} | '
              f'lasting {sum(1 for r in run.values() if r["group"] == g and lasts(r))} / {sum(1 for r in ref.values() if r["group"] == g and lasts(r))}')
    # The stability system's regression lines (CLAUDE.md): the reference's lasting rides that fall, balance falls 0.25 s or
    # more sooner, the lowest reserve more than 0.10 lower.
    sooner = [k for k in common if ref[k]['stood'] and ref[k]['fell'] and ref[k]['cause'] == 'balance' and run[k]['fell'] and run[k]['cause'] == 'balance' and run[k]['fellAt'] <= ref[k]['fellAt'] - 0.25]
    lower = [k for k in common if ref[k]['stood'] and run[k]['stood'] and ref[k]['lowest'] is not None and run[k]['lowest'] is not None and run[k]['lowest'] < ref[k]['lowest'] - 0.10]
    regs = sorted(set(lost) | set(sooner) | set(lower))
    print(f'  regression lines (the report\'s rule): {len(regs)} rides; lasting-then-falling {len(lost)}, balance 0.25 s sooner {len(sooner)}, lowest reserve 0.10 lower {len(lower)}')
    for k in sorted(set(sooner)):
        print(f'    sooner {k}: {fate(run[k])} against {fate(ref[k])}')
    for k in sorted(set(lower) - set(lost)):
        print(f'    lower {k}: {run[k]["lowest"]} against {ref[k]["lowest"]} ({fate(run[k])}; reference {fate(ref[k])})')
    same = sum(1 for k in common if json.dumps(run[k], sort_keys=True) == json.dumps(ref[k], sort_keys=True))
    print(f'  ride lines identical in every field: {same} of {len(common)}')


if __name__ == '__main__':
    run = load(sys.argv[1])
    refs = sys.argv[2:]
    i = 0
    while i < len(refs):
        path = refs[i]
        label = refs[i + 1] if i + 1 < len(refs) and not refs[i + 1].endswith(('.json', '.jsonl')) else path
        compare(run, load(path), label)
        i += 2 if label != path else 1
