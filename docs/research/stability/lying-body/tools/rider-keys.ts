/** The rider options an address carries: a copy of the list in `scripts/stability-ride.ts` (which exports nothing). */
export const RIDER_KEYS = [
  'stroke', 'swim', 'extension', 'duckBody', 'snap', 'snapQuick', 'snapPivot', 'snapRecentre', 'snapDepth', 'snapStamp',
  'agile', 'legDrive', 'hull', 'railSuction', 'compressPull', 'carveFlex', 'snapLegs', 'snapCross', 'legPower', 'rider',
  'feltFrame', 'kneeRoom', 'stanceReach', 'ankleLimit', 'ankleRange', 'bankClamp', 'bodyBank', 'askCap', 'stanceDeep',
  'deepen', 'armCarry', 'trunk', 'buoyFrame', 'waterHeel', 'mountAgree', 'riderBody', 'riderCost', 'plantFloor', 'plantSpeed',
  'deckHollow', 'snapUpturn', 'swing', 'faceTrim', 'holdLine', 'slowStand', 'leanPace', 'turnGains', 'pushAnkle', 'pushTwist', 'wobbleNotch', 'turnAim', 'turnPlan', 'notchScope', 'turnFirst', 'deepPicture', 'slipAim', 'deepScope', 'slipShare', 'slipEnd', 'flows', 'legTwist', 'twistPicture', 'legTwistDamp', 'ankleLever', 'leanMetres', 'turnDip', 'rollEdge', 'boardFirst', 'reverseDip', 'entryPace', 'stanceFwd', 'carveRelease', 'exitEarly', 'hipLead', 'climbUnder',
  // The front pump on a button (`?frontPump=on|legs`).
  'frontPump',
  // 3.9v phase 2: the fast-turn hold (`?fastRail=on|early`).
  'fastRail',
  // Both stances held, the deeper one counts (`?bothHeld=deeper`).
  'bothHeld',
  // The balance that knows the water (`?waterPicture=on|quick|tall|plan|face`).
  'waterPicture',
  // The slower rise after the pop-up (`?standRise=slow|gentle`), the knees that let go with Compress (`?kneeEnd=release`), and a balance that
  // doesn't bend them by itself (`?balanceKnees=off`); legs that wait for the feet (`?legPace=feet`); and the stick and the stance let go
  // together, which stands the surfer up (`?comeUp=quick`), the quicker lean into a turn (`?leanIn=quick`),
  // and the press of the back foot (`?backFoot=press`), which no ride of the report makes.
  'standRise', 'kneeEnd', 'balanceKnees', 'legPace', 'comeUp', 'leanIn', 'backFoot',
  // Water that climbs the tilted board (`?railWet=on`).
  'railWet',
  // On a slow board, square to the water (`?slowBoard=square`).
  'slowBoard',
  // The surfer's own body while lying and getting up (`?lying=body`).
  'lying',
  // Climbing back on, dry only where the board is (`?climbWater=board`).
  'climbWater',
  // After a fall the get-up button swims up too (`?fallUp=on`), and the fallen body has muscles (`?fallBody=muscles`).
  'fallUp', 'fallBody',
] as const;
