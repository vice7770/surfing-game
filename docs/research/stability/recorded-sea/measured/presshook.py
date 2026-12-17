"""presshook.py <copies of src/physics/AttachedRider.ts and src/physics/waterPicture.ts>: the things a press of `press.ts` needs that the game's classes have no field for, after comeplan.py; the bench only, put both files back after bundling.
 `AttachedRider.pressLean` the lean asked of the balance, rad (+ to the left), in place of the stick's; undefined: the stick's.
 `AttachedRider.pressPace` how many times as fast the lean asked follows the stick; 1: as it is.
 `AttachedRider.pressMost` the most lean the stick asks for while the press is on, rad; undefined: the stance's own.
 `PlannedWaterBalance.cheap` what the plan's quick prices on its two commands, the ankle's and the twist's, are multiplied by on this tick; undefined: as they are.
 `PlannedWaterBalance.loose` what the plan's quick prices on its ten states are multiplied by on this tick (the gains that hold him on the plan keep theirs); undefined: as they are.
 `WaterBalance.ease`       what the balance's prices on its ten states are multiplied by on this tick, in the plan's quick costs as well; undefined: as they are."""
import sys
p,w=sys.argv[1:3]; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
r("  copShift = 0;\n","  copShift = 0;\n  /** A press on trial (press.ts): the lean asked of the balance in place of the stick's, rad. */\n  pressLean?: number;\n")
r("const pace = (this.bfPace || this.rdPace || this.epPace ? 2 * paced : paced) * (this.comingUp ? COME_PACE : 1);","const pace = (this.bfPace || this.rdPace || this.epPace ? 2 * paced : paced) * (this.comingUp ? COME_PACE : this.pressPace);")
r("    if (COME_FROM > 0) this.comeUpStep();\n","    if (COME_FROM > 0) this.comeUpStep();\n    if (this.pressOut && this.phase === 'standing' && Math.abs(this.steer) <= STEER_DEADBAND && Math.abs(this.bank.angle) > 0.07) this.comingUp = true;\n")
r("  comingUp = false;\n","  comingUp = false;\n  /** A press on trial (press.ts): he comes up the same quick way once the stick is let go, whatever the stance. */\n  pressOut = false;\n")
r("      const own = Math.max(-most, Math.min(most, wantOwn));","      const mostOwn = this.pressMost === undefined ? most : Math.min(most, this.pressMost), own = Math.max(-mostOwn, Math.min(mostOwn, wantOwn));")
r("  pressLean?: number;\n","  pressLean?: number;\n  /** A press on trial (press.ts): the most lean the stick asks for while it is on, rad. */\n  pressMost?: number;\n")
r("  pressLean?: number;\n","  pressLean?: number;\n  /** A press on trial (press.ts): how many times as fast the lean asked follows the stick. */\n  pressPace = 1;\n")
r("      const u =this.turnFirstMode !== undefined","      if (this.pressLean !== undefined) leanIn = this.pressLean;\n      const u =this.turnFirstMode !== undefined")
open(p,'w').write(s)
s=open(w).read()
r("  private readonly estimate = new Float64Array(N);","  /** A press on trial (press.ts): what the prices on the ten states are multiplied by on this tick. */\n  ease?: number[];\n  private readonly estimate = new Float64Array(N);") if s.count("  private readonly estimate = new Float64Array(N);")==1 else r("  protected readonly estimate = new Float64Array(N);","  /** A press on trial (press.ts): what the prices on the ten states are multiplied by on this tick. */\n  ease?: number[];\n  protected readonly estimate = new Float64Array(N);")
r("flatGains(phi, gamma, this.stateCost, this.commandCost, made)","flatGains(phi, gamma, this.ease ? this.stateCost.map((z, i) => z * this.ease![i]) : this.stateCost, this.commandCost, made)")
r("flatGains(phi, gamma, this.quickCost, this.quickCommandCost, quick)","flatGains(phi, gamma, this.loose ? this.quickCost.map((z, i) => z * this.loose![i]) : this.ease ? this.quickCost.map((z, i) => z * this.ease![i]) : this.quickCost, this.cheap ? this.quickCommandCost.map((z, i) => z * this.cheap![i]) : this.quickCommandCost, quick)")
r("  /** The quick costs on the way out as well: he is coming up (comeplan.py). */\n","  /** A press on trial (press.ts): what the plan's quick prices on the two commands are multiplied by on this tick. */\n  cheap?: number[];\n  /** A press on trial (press.ts): what the plan's quick prices on the ten states are multiplied by on this tick, the plan alone. */\n  loose?: number[];\n  /** The quick costs on the way out as well: he is coming up (comeplan.py). */\n")
open(w,'w').write(s)
