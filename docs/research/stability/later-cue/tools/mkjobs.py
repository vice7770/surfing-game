"""3.9y: append passes 2 and 3 to jobs.txt once P is fixed (REGISTRATION.md §B). Usage: python3 -I mkjobs.py <jobs.txt> <P>"""
import sys

path, P = sys.argv[1], int(sys.argv[2])
lines = open(path).read().splitlines()
twin = next(l for l in lines if l.startswith('twin|'))
_, variant, _, swell, _, extra, bundle, env = twin.split('|')
arms = ['cue4.0', 'cue4.4', 'cue5.0', f'drop{P}']
his = ','.join(['hisway'] + [f'hisway:{a}' for a in arms] + ['twin'])
oth = ','.join([f'{d}{"" if a is None else ":" + a}' for d in ('compress:straight', 'none:straight') for a in [None] + arms] + ['twin'])
out = [l for l in lines if not l.startswith(('hisway|', 'others|')) and not l.startswith('# Pass 2') and not l.startswith('# Pass 3')]
out.append(f'# Pass 2, `hisway` and its arms with the twin, seeds 1-5 first (R0), then 6-20 (P = {P}, amendment B).')
out += [f'hisway|{variant}|{s}|{swell}|{his}|{extra}|{bundle}|{env}' for s in range(1, 21)]
out.append('# Pass 3, `compress:straight` and `none:straight` with the same arms and the twin, seeds 1-20.')
out += [f'others|{variant}|{s}|{swell}|{oth}|{extra}|{bundle}|{env}' for s in range(1, 21)]
open(path, 'w').write('\n'.join(out) + '\n')
print(his)
print(oth)
