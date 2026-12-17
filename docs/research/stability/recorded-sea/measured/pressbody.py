"""pressbody.py <copy of src/physics/standingBody.ts>: his own move along the board, for `press.ts`; the bench only, put the file back after bundling.
 `StandingBody.goPlace` where he takes the middle of his body along the board on purpose, m from where the trim has it (+ toward the nose), and `goPace` how fast, m/s. His reference goes there with him, the ankle's share for it
 waits for no sense (the balance's own command keeps its 0.1 s and 0.05 s), and the ankle's damping counts from the pace he means to go at, so it doesn't brake the move. 0 and 0: the code as it is."""
import sys
p=sys.argv[1]; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
r("  restAsk = 0;\n","  restAsk = 0;\n  /** A press on trial (press.ts): where he takes his middle along the board on purpose, m (+ toward the nose), and how fast, m/s. */\n  goPlace = 0;\n  goPace = 0;\n")
r("    this.reference = face + this.deviation + offset;\n","    const whole = this.goPlace !== 0 ? Math.asin(Math.max(-0.9, Math.min(0.9, (cop + this.goPlace) / length))) : offset;\n    this.reference = face + this.deviation + whole;\n")
r("    const forward = this.reference - this.deckPitch - (length * load * Math.tan(offset)) / this.stiffness;\n","    const forward = this.reference - (whole - offset) - this.deckPitch - (length * load * Math.tan(offset)) / this.stiffness;\n    const meant = this.goPlace !== 0 ? whole - offset - (length * load * (Math.tan(whole) - Math.tan(offset))) / this.stiffness : 0;\n")
r("    this.rest = this.lagged;\n","    this.rest = this.lagged + meant;\n")
r("    this.torque = this.stiffness * (this.pitch.angle - this.rest) + this.implicit * rate;\n","    this.torque = this.stiffness * (this.pitch.angle - this.rest) + this.implicit * rate - (this.goPace !== 0 ? (damping * this.goPace) / (length * Math.cos(whole)) : 0);\n")
open(p,'w').write(s)
