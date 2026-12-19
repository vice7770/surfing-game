// Included only in the continuity probe. Preserve the actual last loaded
// margins through light substeps. Own numeric fields survive session cloning.
const human = HumanBalance.prototype as Any;
const capture = human.capture;
human.capture = function (this: Any, ...args: Any[]) {
  const state = capture.apply(this, args);
  if (!this.frozen) {
    const [, , , half, front, back, reachX, reachZ] = args;
    this.marginX = 1 - Math.abs(state.across) / (half + reachX);
    this.marginZ = 1 - Math.abs(state.along) / ((state.along >= 0 ? front : back) + reachZ);
  }
  return state;
};

// Read the ordinary proposal before the face controller blends into it.
const base = Object.getPrototypeOf(WaterPictureController.prototype);
const tick = base.tick;
base.tick = function (this: Any, ...args: Any[]) {
  const output = tick.apply(this, args);
  if (this instanceof WaterPictureController) {
    (this as Any).baseAnkle = (this as Any).raw[0];
    (this as Any).baseTwist = output[1];
  }
  return output;
};

function supportAt(rd: Any, side: number, board: Any) {
  const h = rd.human, c = h.state, p = rd.waterBalance, q = board.orientation;
  const pitch = Math.asin(Math.max(-1, Math.min(1, 2 * (q.y * q.z - q.w * q.x))));
  const row = [rd.trim, rd.compress, -side * p.baseAnkle * DEG, -side * p.baseTwist,
    -side * p.water.raw[0] * DEG, -side * p.water.sent[1], side * rd.heldAnkleRaw * DEG,
    side * rd.heldTwist, side * rd.ankleRest * DEG, h.marginX, h.marginZ, c.across,
    c.along, c.pointAcross, c.speedAcross / c.omega, Number(h.frozen), pitch * DEG];
  if (!row.every(Number.isFinite)) throw Error('invalid support sample ' + JSON.stringify(row));
  return row.map(x => Math.round(x * 1e6) / 1e6);
}
