"""3.9y: the coordinator's check. For A0 and each arm, the three drives (hisway from pass 2; compress:straight and
none:straight from pass 3) have the same cue, pop, stand and, where there is no stand, the same cause, on every wave.
Usage: python3 -I same.py <pass 2 extract dir> <pass 3 extract dir> [seeds 1-20]"""
import json, sys
a, b = sys.argv[1], sys.argv[2]
seeds = [int(s) for s in sys.argv[3:]] or list(range(1, 21))
ok = True
for arm in ['', ':cue4.0', ':cue4.4', ':cue5.0', ':drop8']:
    n = diff = 0
    for seed in seeds:
        S2 = {(x['wave'], x['script']): x for x in json.load(open(f'{a}/s{seed}.json'))['summary']}
        S3 = {(x['wave'], x['script']): x for x in json.load(open(f'{b}/s{seed}.json'))['summary']}
        for w in sorted({k[0] for k in S2}):
            rs = [S2[(w, 'hisway' + arm)], S3[(w, 'compress:straight' + arm)], S3[(w, 'none:straight' + arm)]]
            key = lambda s: (s['cue'], s['pop'], s['stand'], s['cause'] if s['stand'] is None else None)
            n += 1
            if len({key(s) for s in rs}) != 1:
                diff += 1
                print(f'  differs s{seed}w{w}{arm}: ' + ' | '.join(str(key(s)) for s in rs))
    ok &= diff == 0
    print(f"{'A0' if not arm else arm[1:]}: {n} waves, the three drives differ on {diff}")
print('same timing:', 'HOLDS' if ok else 'DIFFERS')
