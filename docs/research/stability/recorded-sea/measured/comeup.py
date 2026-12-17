"""comeup.py <a copy of src/physics/AttachedRider.ts>: section 31's rule as a patch on the game's rider (the bench only, after legpace.py; put the file back after bundling). Off unless named in the environment:
 COME_FROM=<deg>   he is coming up (`comingUp`) once a stance is let go, by 0.05 m or more, with the stick free and the body leaning more than this
 COME_UP=<deg>     the legs then stay as folded as they are until the lean is back to this; after that they rise
 COME_PACE=<k>     while he is coming up the lean asked comes back <k> times as fast
 He is coming up until the stick steers (over 0.05) or a stance is pressed again. The balance's part is `plan.out: 'free'` (curved.ts) with `let: true` (policy.ts), which read `comingUp`.
 The design is COME_FROM=20 COME_UP=12 COME_PACE=4."""
import sys
p=sys.argv[1]; s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:90]); s=s.replace(a,b)
r("function projectionCatch(mass: number, stiffness: number): number {","""const comeEnv = (globalThis as any).process?.env ?? {};
const COME_FROM = comeEnv.COME_FROM ? Number(comeEnv.COME_FROM) / 57.29577951308232 : 0, COME_UP = Number(comeEnv.COME_UP ?? 0) / 57.29577951308232, COME_PACE = Number(comeEnv.COME_PACE ?? 1);
function projectionCatch(mass: number, stiffness: number): number {""")
r("  beginStep(): void {\n    this.markParts();","""  /** He is coming up out of a turn: the stick and the stance let go while he leans (comeup.py). */
  comingUp = false;
  /** The stance let go, as the deepest asked while the legs still come up from it, m; how deep the legs stay for it (0: not any more), the stance that holds them there, and the least depth asked since it began, m. */
  private comeTop = 0;
  private comeFold = 0;
  private comeBy: 'compress' | 'crouch' = 'compress';
  private comeAsked = 0;
  private comeUpStep(): void {
    const asked = CROUCH_DEPTH * Math.max(Math.min(1, this.compress), CROUCH_SHARE * Math.min(1, this.crouch)), fold = -this.leg.rest;
    if (this.phase !== 'standing' || !this.freeBody || this.snap > 0) { this.comingUp = false; this.comeFold = 0; this.comeTop = 0; return; }
    if (asked >= this.comeTop || fold <= asked + 0.01) this.comeTop = asked;
    if (Math.abs(this.steer) > STEER_DEADBAND) { this.comingUp = false; this.comeFold = 0; return; }
    const lean = Math.abs(this.bank.angle);
    if (!this.comingUp) {
      if (lean <= COME_FROM || asked > this.comeTop - 0.05) return;
      this.comingUp = true;
      this.comeFold = Math.min(fold, this.comeTop);
      this.comeBy = this.fromCompress ? 'compress' : 'crouch';
      this.comeAsked = asked;
    } else if (asked > this.comeAsked + 0.01) { this.comingUp = false; this.comeFold = 0; return; }
    this.comeAsked = Math.min(this.comeAsked, asked);
    if (lean <= COME_UP) this.comeFold = 0;
    if (this.comeFold > 0) {
      if (this.comeBy === 'compress') this.compress = Math.max(this.compress, Math.min(1, this.comeFold / CROUCH_DEPTH));
      else this.crouch = Math.max(this.crouch, Math.min(1, this.comeFold / (CROUCH_DEPTH * CROUCH_SHARE)));
    }
  }

  beginStep(): void {
    if (COME_FROM > 0) this.comeUpStep();
    this.markParts();""")
r("const pace = this.bfPace || this.rdPace || this.epPace ? 2 * paced : paced;","const pace = (this.bfPace || this.rdPace || this.epPace ? 2 * paced : paced) * (this.comingUp ? COME_PACE : 1);")
open(p,'w').write(s)
