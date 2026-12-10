"""The held line at fixed times (a survivor check on the held psi): per arm and cell, over the seeds given, the bots
standing at 0.75 / 1.0 / 1.5 / 2.0 s and their psi_H p50 (the bot's own psiNow, deg from the fall line)."""
import json, sys
sys.path.insert(0, sys.argv[1])
import held as H
root, seeds, arms = sys.argv[2], [int(x) for x in sys.argv[3].split(',')], sys.argv[4:]
T = (0.75, 1.0, 1.5, 2.0)
print(f'seeds {seeds}; cells: standing / psi_H p50 at ' + ', '.join(f'{t} s' for t in T))
for arm in arms:
    for psi, comp in ((50, 0), (60, 0), (50, 1), (60, 1)):
        st = {t: [] for t in T}; n = 0
        for s in seeds:
            d = json.load(open(f'{root}/{arm}/today_s{s}.json'))
            for l in H.lines_of(d):
                b = l['bot']
                if b['psi'] != psi or bool(b.get('compress')) != bool(comp):
                    continue
                n += 1
                for x in b['samples']:
                    for t in T:
                        if abs(x['t'] - t) < 0.009 and x['riding'] and x['psiNow'] is not None:
                            st[t].append(x['psiNow'])
        cells = ' | '.join(f'{len(v)} / {H.q(v, .5):.1f}' if v else f'0 / -' for v in st.values())
        print(f"| {arm} | ψ {psi} {'Compress' if comp else 'tall'} | {n} | {cells} |")
