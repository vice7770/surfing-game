"""presseager.py <copies of src/physics/AttachedRider.ts, src/physics/waterPicture.ts>, after presshook.py: every turn of the next balance with the plan's prices on the board's turning made cheaper and the lean asked sooner; the bench only, put the files back.
 EAGER_LOOSE=<k> (1): what the quick prices of the plan on the yaw rate, the slide, the trunk's twist and its yaw rate are multiplied by, on every way into a lean. EAGER_PACE=<n> (1): how many times faster the lean asked follows the stick."""
import sys
p,w=sys.argv[1:3]
def patch(path,pairs):
    s=open(path).read()
    for a,b in pairs:
        assert s.count(a)==1,(s.count(a),a[:90]); s=s.replace(a,b)
    open(path,'w').write(s)
patch(w,[("    while (this.quickCost.length < N) this.quickCost.push(0);\n","    while (this.quickCost.length < N) this.quickCost.push(0);\n    for (const i of [4, 5, 6, 7]) this.quickCost[i] *= EAGER_LOOSE;\n"),
 ("export class PlannedWaterBalance extends WaterBalance {","const EAGER_LOOSE = Number((globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env.EAGER_LOOSE ?? 1);\nexport class PlannedWaterBalance extends WaterBalance {")])
patch(p,[(" * (this.comingUp ? COME_PACE : this.pressPace);"," * (this.comingUp ? COME_PACE : this.pressPace * EAGER_PACE);"),("COME_PACE = Number(comeEnv.COME_PACE ?? 1);","COME_PACE = Number(comeEnv.COME_PACE ?? 1), EAGER_PACE = Number(comeEnv.EAGER_PACE ?? 1);")])
