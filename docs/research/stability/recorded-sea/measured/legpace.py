"""legpace.py <a copy of src/physics/AttachedRider.ts>: the legs' rule of section 30 as a patch on the game's `prepareLeg` (the bench only; put the file back after bundling). Off unless named in the environment:
 LEG_SPARE=<keep>  folding, the legs speed up by at most what the feet can spare: the load times what is left of the feet's margin over <keep>
 LEG_DOWN=1        and only while they are asked to fold, so the end of a rise brakes as it does today
 LEG_UP=<keep>     rising (with LEG_SPARE), no faster than the legs' top pace times the share of the load the feet do not need to stay off their edge, and never faster than today
 The design is LEG_SPARE=0.15 LEG_DOWN=1 LEG_UP=0. Tried on the way: LEG_BY=<share> that much of the fold's allowance; LEG_RISE=<share> the rise at that share of its pace while the margin is 0.1 or less, all of it from 0.5 on;
 LEG_LEAN=<deg> the rule only past that lean."""
import sys
p=sys.argv[1]; s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:90]); s=s.replace(a,b)
r("function projectionCatch(mass: number, stiffness: number): number {","""const legEnv = (globalThis as any).process?.env ?? {};
const LEG_SPARE = legEnv.LEG_SPARE ? Number(legEnv.LEG_SPARE) : -1, LEG_RISE = legEnv.LEG_RISE ? Number(legEnv.LEG_RISE) : 1, LEG_BY = legEnv.LEG_BY ? Number(legEnv.LEG_BY) : 1, LEG_LEAN = Number(legEnv.LEG_LEAN ?? 0) / 57.29578, LEG_DOWN = legEnv.LEG_DOWN === '1', LEG_UP = legEnv.LEG_UP ? Number(legEnv.LEG_UP) : -1;
function projectionCatch(mass: number, stiffness: number): number {""")
r("    const speedLimit = down ? CROUCH_SPEED : Math.min(MAX_LEG_SPEED, caught);","""    const sparing = (LEG_SPARE >= 0 || LEG_RISE < 1) && this.phase === 'standing' && this.freeBody && Math.abs(this.bank.angle) >= LEG_LEAN && !fpPress && !dipping && !flexing && snap === 0;
    const spare = sparing && LEG_SPARE >= 0 && (down || !LEG_DOWN) ? LEG_BY * (this.legLoad / this.mass) * Math.max(0, Math.min(1, (this.rawMargin - LEG_SPARE) / (1 - LEG_SPARE))) : Infinity;
    const risePace = sparing && LEG_RISE < 1 ? LEG_RISE + (1 - LEG_RISE) * Math.max(0, Math.min(1, (this.rawMargin - 0.1) / 0.4)) : 1;
    const left = LEG_UP >= 0 && !down && sparing ? Math.max(0, Math.min(1, 1 - (this.feetLoad * (1 - this.rawMargin)) / ((1 - LEG_UP) * Math.max(1, this.legLoad)))) : 1;
    const speedLimit = down ? CROUCH_SPEED : LEG_UP >= 0 && sparing ? Math.max(Math.min(caught, MAX_LEG_SPEED * left), this.restRate - Math.max(1, (left * this.legLoad) / this.mass) * h) : Math.min(MAX_LEG_SPEED, caught * risePace);""")
r("""      : Math.max(-accelerationLimit * (1 - hold), Math.min(accelerationLimit,
        LEG_FREQUENCY * LEG_FREQUENCY * (rest - this.leg.rest) - 2 * LEG_FREQUENCY * this.restRate));""","""      : Math.max(-Math.min(accelerationLimit * (1 - hold), spare), Math.min(accelerationLimit,
        LEG_FREQUENCY * LEG_FREQUENCY * (rest - this.leg.rest) - 2 * LEG_FREQUENCY * this.restRate));""")
r("      this.rawMargin = 0;\n      this.limit = 'flight';","      this.rawMargin = 0;\n      this.feetLoad = 0;\n      this.limit = 'flight';")
r("    if (this.fpLegs) this.fpFeet = normal / h;\n    let limit","    if (this.fpLegs) this.fpFeet = normal / h;\n    this.feetLoad = normal / h;\n    let limit")
r("  private rawMargin = 1;","  private rawMargin = 1;\n  private feetLoad = 0;")
open(p,'w').write(s)
