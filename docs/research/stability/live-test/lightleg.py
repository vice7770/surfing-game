"""lightleg.py <AttachedRider.ts>: when the surfer gets light with the weight near the edge of the soles, the legs push a little (bench only; off unless LIGHT_PUSH is set).
 LIGHT_PUSH=<g>   the most the legs push beyond what they carry, body weights
 LIGHT_NEAR=<m>   the margin of the feet (1 in the middle, 0 at the edge) under which it begins, full at 0
 LIGHT_LOAD=<bw>  only while the feet carry less than this, full 0.3 under it
 LIGHT_LEAN=<deg> only while the body leans more than this
 LIGHT_MOST=<m>   how far the legs stretch at most; LIGHT_HOME=<rad/s> how fast they come back, braked by LIGHT_BACK=<g> at most
 LIGHT_LATE=<s>   what the feet feel reaches the legs this late
 LIGHT_AHEAD=<s>  what they feel is carried on by its rate (over the 0.05 s before) this far
 LIGHT_HOLD=<s>   instead of a push of its own, the legs go on pushing as hard as they did: the load they carried fades over this time (LIGHT_PUSH is then the most it may add); needs no reaction
"""
import sys
p=sys.argv[1]; s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:90]); s=s.replace(a,b)
r("function projectionCatch(mass: number, stiffness: number): number {","""const lightEnv = (globalThis as any).process?.env ?? {};
const LIGHT = { push: Number(lightEnv.LIGHT_PUSH ?? 0), near: Number(lightEnv.LIGHT_NEAR ?? 0.25), load: Number(lightEnv.LIGHT_LOAD ?? 1.2), lean: Number(lightEnv.LIGHT_LEAN ?? 12) / 57.29577951308232,
  most: Number(lightEnv.LIGHT_MOST ?? 0.08), home: Number(lightEnv.LIGHT_HOME ?? 3), back: Number(lightEnv.LIGHT_BACK ?? 0.1), late: Number(lightEnv.LIGHT_LATE ?? 0), blend: Number(lightEnv.LIGHT_BLEND ?? 0.02), hold: Number(lightEnv.LIGHT_HOLD ?? 0), ahead: Number(lightEnv.LIGHT_AHEAD ?? 0) };
function projectionCatch(mass: number, stiffness: number): number {""")
r("    this.leg.force = this.legLoad - this.legStiffness * (this.leg.extension - this.leg.rest) - this.legDamping * this.leg.rate;\n","""    this.leg.force = this.legLoad - this.legStiffness * (this.leg.extension - this.leg.rest - this.lightBy) - this.legDamping * (this.leg.rate - this.lightRate);
    if (LIGHT.push > 0) this.lightStep(h, snap);
""")
r("  private legLength = 1;\n","""  private legLength = 1;
  /** lightleg.py: how far the legs are stretched beyond their stance, m, how fast, m/s, the push that does it, m/s², and what the feet felt, oldest first. */
  lightBy = 0;
  lightRate = 0;
  lightPush = 0;
  private lightFelt: [number, number, number][] = [];
  private lightClock = 0;
  private lightHeld = 0;
  private lightStep(h: number, snap: number): void {
    const g = WATER.gravity, on = this.phase === 'standing' && this.freeBody && snap === 0;
    if (!on) { this.lightBy = this.lightRate = this.lightPush = 0; this.lightFelt.length = 0; this.lightHeld = 0; return; }
    const carried = this.legLoad / this.mass;
    this.lightHeld = LIGHT.hold > 0 ? Math.max(carried, carried + (this.lightHeld - carried) * Math.exp(-h / LIGHT.hold)) : carried;
    this.lightClock += h;
    this.lightFelt.push([this.lightClock, this.rawMargin, this.feetLoad / (this.mass * g)]);
    const back = LIGHT.ahead > 0 ? 0.05 : 0;
    while (this.lightFelt.length > 1 && this.lightFelt[1][0] <= this.lightClock - LIGHT.late - back) this.lightFelt.shift();
    const old = this.lightFelt[0];
    let felt = old;
    for (const f of this.lightFelt) { if (f[0] > this.lightClock - LIGHT.late) break; felt = f; }
    const on1 = back > 0 && felt[0] > old[0] ? LIGHT.ahead / (felt[0] - old[0]) : 0;
    const margin = Math.max(0, Math.min(1, felt[1] + (felt[1] - old[1]) * on1)), load = Math.max(0, felt[2] + (felt[2] - old[2]) * on1);
    const unit = (x: number) => Math.max(0, Math.min(1, x));
    const leaning = Math.abs(this.bank.angle) > LIGHT.lean;
    const near = leaning ? unit((LIGHT.near - margin) / LIGHT.near) : 0;
    const wanted = near * (LIGHT.hold > 0 ? Math.min(LIGHT.push * g, this.lightHeld - carried) : LIGHT.push * g * unit((LIGHT.load - load) / 0.3));
    this.lightPush += (wanted - this.lightPush) * (1 - Math.exp(-h / LIGHT.blend));
    const brake = LIGHT.back * g;
    let a = this.lightPush;
    const top = Math.sqrt(2 * brake * Math.max(0, LIGHT.most - this.lightBy));
    if (a < 0.02 * g) a = Math.max(-brake, Math.min(brake, -LIGHT.home * LIGHT.home * this.lightBy - 2 * LIGHT.home * this.lightRate));
    else if (this.lightRate + a * h > top) a = Math.max(-brake, (top - this.lightRate) / h);
    this.lightRate += a * h;
    this.lightBy += this.lightRate * h;
    if (this.lightBy <= 0) { this.lightBy = 0; this.lightRate = Math.max(0, this.lightRate); }
    this.leg.force += this.mass * a;
  }
""")
# the stretch isn't the stance: the rule that lets the legs fold no faster than the body falls leaves it out (else the rest follows the stretch up and the surfer stands up with Compress held)
r("const slack = this.leg.extension - this.legLoad / this.legStiffness;","const slack = this.leg.extension - this.lightBy - this.legLoad / this.legStiffness;")
open(p,'w').write(s)
