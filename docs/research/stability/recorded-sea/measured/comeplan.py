"""comeplan.py <copies of src/physics/AttachedRider.ts and src/physics/waterPicture.ts>: the balance's half of section 31's rule in the game's own classes (`?waterPicture=plan`), after comeup.py; the bench only, put both files back after bundling.
While the surfer is coming up (`comingUp`) the plan uses its quick costs all the way out of the lean: `plan.out: 'free'` with `let: true` of `curved.ts` and `policy.ts`. With it a rider has no function of its own, so it can be copied in the middle of a ride (`fork.ts`)."""
import sys
p,w=sys.argv[1:3]; s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:90]); s=s.replace(a,b)
r("this.waterBalance.snapping = this.snapping;","this.waterBalance.snapping = this.snapping; this.waterBalance.comingUp = this.comingUp;")
open(p,'w').write(s)
s=open(w).read()
r("  snapping = 0;\n","  snapping = 0;\n  /** `plan`: he is coming up out of a turn (comeup.py); the rider sets it with `stanceHeld`. */\n  comingUp = false;\n")
r("  go = 1;\n","  go = 1;\n  /** The quick costs on the way out as well: he is coming up (comeplan.py). */\n  quickOut = false;\n")
r("const share = answered ? Math.min(","const share = answered ? this.quickOut ? 1 : Math.min(")
r("    if (planner) planner.pressed(this.pressPlace, this.pressPush);\n","    if (planner) { planner.pressed(this.pressPlace, this.pressPush); planner.quickOut = this.comingUp; }\n")
open(w,'w').write(s)
