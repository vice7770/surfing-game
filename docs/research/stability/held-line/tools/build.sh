#!/bin/zsh
# 3.9q: the bundles, from the worktree's committed state (src, scripts and the round's probes clean). Paths from the
# environment: R39Q (the round's scratch folder) and WT (the worktree).
#   bin/held-probe.mjs    1b: 3.9j's bot probe with the read-only tap (held-probe.ts)
#   bin/sline-probe.mjs   1a: 3.9j's bench probe with the S-line drive (sline-probe.ts)
#   bin/sline-body.mjs    1c: the same probe from this commit (BODY=on adds the body tap), a file of its own
#   bin/body-control.mjs  1c's still-frame control
#   bin/held-probe-d5.mjs D5 (amendment B): the bot probe with --stance-move, a file of its own so stage 1's queued jobs
#                         keep the bundle they were registered with
#   bin/held-probe-d6.mjs D6 (amendment C): the same with --twist-side
#   bin/held-probe-d7.mjs D7 (amendment E): the same with --start-lean
#   bin/sline-body2.mjs   1c's amendments 2 and 2b: the body tap with the plane-behind measures
#   bin/up-probe.mjs      phase 2 (amendment G): the S-line and bench probe with `upTurn` (`p2`)
#   bin/held-probe-p2.mjs phase 2: the held probe with `upTurn` (`p2`)
#   bin/cap-probe.mjs     phase 3 (amendment K): the S-line and bench probe with the probe's own `&railCap=C` (`p3`)
#   bin/plant-probe.mjs   phase 4 (amendment M): 3.2m's `rail-dig/settled.probe.ts` as a plain node script, its `vitest`
#                         import replaced by a two-line shim (`it` runs the body), so each cell is one node process the
#                         queue counts and stop.sh kills (`p4`). The probe's own file is unchanged.
#   bin/place-probe.mjs   phase 8 (b) (amendment P): the S-line and bench probe with `hisway:place` and the peel prints
#                         (`PEEL=on`) (`p8`), a file of its own so phase 5's bundles stay as they rode.
#   bin/band-probe.mjs    phase 9 (amendment Q): the same probe with `hisway:band` and `hisway:hold` (`p9`), a file of
#                         its own so phase 8's bundle stays as it rode.
#   bin/remount-probe.mjs phase 10 (a) (amendment R): the same probe with `hisway:remount` and its board and rider parts
#                         (`p10`), a file of its own.
#   bin/fins-probe.mjs    phase 11 (amendment S): the same probe with the fins' tap (`FINTAP=on`) (`p11`), a file of
#                         its own.
#   bin/slip-probe.mjs    phase 13 (amendment U): the same probe with the held slides (`hisway:slip<N>`) and the `lc` and
#                         `sh` rows (`p13`), a file of its own.
#   bin/sys-probe.mjs     phase 13 (amendment U.7): the same probe with `SLIPHOLD=sys` available (`p13c`), a file of its own.
#   bin/hands-probe.mjs   phase 16, amendment Y: the probe with the hands inside the solve (`HANDS=`) (`p16y`).
#   bin/body-probe.mjs    phase 17, amendment Z: the probe with the bank's moment made by the rider (`hisway:bank<B>b`, `h`)
#                         and the `bd` row (`BODYROW=on`) (`p17`).
#   bin/lean-probe.mjs    phase 18, amendment AA: the probe with the lean asked toward the face through the stick
#                         (`<script>:lean<D>`) (`p18`).
#   bin/lq-probe.mjs      phase 19, amendment AB: the probe with the ankle command's tap (`LQTAP=on`) (`p19`).
#   bin/aim-probe.mjs     phase 20, amendment AC: the probe with the board's roll aim held at its estimate (`AIMHOLD=`)
#                         (`p20`).
#   bin/offset-probe.mjs  phase 21, amendment AD: the probe with the ankle aimed at the body's offset from its own force
#                         line (`OFFAIM=<deg>` with `AIMHOLD=roll`) (`p21`).
#   bin/face-probe.mjs    phase 22, amendment AE: the probe with `facePicture` in `RIDER_KEYS`, so `&facePicture=on|righting`
#                         (the game's off-by-default switch) reaches the rider (`p22`).
#   bin/am-probe.mjs      phase 16 (amendment X): the probe with the added-mass tap (`AMTAP=on`); bin/am-captive.mjs, the
#                         captive board on flat water (`p16`).
#   bin/push-probe.mjs    phase 15 (amendment W): the same probe with the constant push (`hisway:rail<M>`, `nose<M>`, the
#                         `bp` row) (`p15`), a file of its own.
#   bin/bank-probe.mjs    phase 14 (amendment V): the same probe with the held bank (`hisway:bank<B>`, the `bk` row) (`p14`),
#                         a file of its own.
#   bin/arm-probe.mjs     phase 13 (amendment U.6): the same probe with the probe's own `&finToe=D` (`p13b`), a file of
#                         its own so the held slides' bundle stays as it rode.
#   bin/rows-probe.mjs    phase 5 (amendment N): the S-line and bench probe with `&railRows=F9|F11|F13` (`p5`), and
#   bin/rows-check.mjs    the push's check without a sea; both with one read-only line appended to predictiveBalance.ts
#                         in the bundle only (`export const __designCacheSize = () => designCache.size;`), so the probe
#                         can show the design cache was empty at the push. `src` on disk is unchanged.
# usage: R39Q=<scratch>/39q WT=<worktree> zsh build.sh [p2|p3|p4|p5|p8|p9|p10|p11|p13|p13b|p13c|p14|p15|p16|p16y|p17|p18|p19|p20|p21|p22|body|body2|d5|d6|d7]
set -e
A=${R39Q:?R39Q}
cd ${WT:?WT}
D=docs/research/stability
[ -z "$(git status --porcelain -- src scripts $D/held-line/held-probe.ts $D/held-line/sline-probe.ts $D/held-line/body-measure.ts $D/held-line/body-control.ts docs/research/canyon-bar-break/hold)" ] || { echo "src, scripts or a probe not clean"; exit 1; }
H=$(git rev-parse --short=8 HEAD)
R=./node_modules/.bin/rolldown
mkdir -p $A/bin $A/logs
if [ "$1" = "p13" ]; then
  # Phase 13 (amendment U): the held slides and the contact row; the rest as phase 11's bundle.
  $R $D/held-line/sline-probe.ts -o $A/bin/slip-probe.mjs --format esm --platform node > $A/logs/build-slip-probe.log 2>&1 || { echo "build slip-probe failed"; tail -5 $A/logs/build-slip-probe.log; exit 1; }
  echo "phase 13 bundle built from $H at $(date -u +%H:%M:%S)" > $A/bin/built-p13.txt
  cat $A/bin/built-p13.txt
  exit 0
fi
if [ "$1" = "p22" ]; then
  # Phase 22, amendment AE: the probe with `facePicture` in `RIDER_KEYS`, over the game's own `?facePicture` switch; a
  # file of its own.
  $R $D/held-line/sline-probe.ts -o $A/bin/face-probe.mjs --format esm --platform node > $A/logs/build-face-probe.log 2>&1 || { echo "build face-probe failed"; tail -5 $A/logs/build-face-probe.log; exit 1; }
  echo "phase 22 bundle built from $H at $(date -u +%H:%M:%S)" > $A/bin/built-p22.txt
  cat $A/bin/built-p22.txt
  exit 0
fi
if [ "$1" = "p21" ]; then
  # Phase 21, amendment AD: the offset aim (`OFFAIM=<deg>` with `AIMHOLD=roll`); a file of its own.
  $R $D/held-line/sline-probe.ts -o $A/bin/offset-probe.mjs --format esm --platform node > $A/logs/build-offset-probe.log 2>&1 || { echo "build offset-probe failed"; tail -5 $A/logs/build-offset-probe.log; exit 1; }
  echo "phase 21 bundle built from $H at $(date -u +%H:%M:%S)" > $A/bin/built-p21.txt
  cat $A/bin/built-p21.txt
  exit 0
fi
if [ "$1" = "p20" ]; then
  # Phase 20, amendment AC: the board's roll aim held at the balance's own estimate (`AIMHOLD=roll|roll+yaw`); a file of its own.
  $R $D/held-line/sline-probe.ts -o $A/bin/aim-probe.mjs --format esm --platform node > $A/logs/build-aim-probe.log 2>&1 || { echo "build aim-probe failed"; tail -5 $A/logs/build-aim-probe.log; exit 1; }
  echo "phase 20 bundle built from $H at $(date -u +%H:%M:%S)" > $A/bin/built-p20.txt
  cat $A/bin/built-p20.txt
  exit 0
fi
if [ "$1" = "p19" ]; then
  # Phase 19, amendment AB: the ankle command's tap (`LQTAP=on`); a file of its own.
  $R $D/held-line/sline-probe.ts -o $A/bin/lq-probe.mjs --format esm --platform node > $A/logs/build-lq-probe.log 2>&1 || { echo "build lq-probe failed"; tail -5 $A/logs/build-lq-probe.log; exit 1; }
  echo "phase 19 bundle built from $H at $(date -u +%H:%M:%S)" > $A/bin/built-p19.txt
  cat $A/bin/built-p19.txt
  exit 0
fi
if [ "$1" = "p18" ]; then
  # Phase 18, amendment AA: the lean asked toward the face through the stick; a file of its own.
  $R $D/held-line/sline-probe.ts -o $A/bin/lean-probe.mjs --format esm --platform node > $A/logs/build-lean-probe.log 2>&1 || { echo "build lean-probe failed"; tail -5 $A/logs/build-lean-probe.log; exit 1; }
  echo "phase 18 bundle built from $H at $(date -u +%H:%M:%S)" > $A/bin/built-p18.txt
  cat $A/bin/built-p18.txt
  exit 0
fi
if [ "$1" = "p17" ]; then
  # Phase 17, amendment Z: the bank's moment made by the rider, its reaction on the body; a file of its own.
  $R $D/held-line/sline-probe.ts -o $A/bin/body-probe.mjs --format esm --platform node > $A/logs/build-body-probe.log 2>&1 || { echo "build body-probe failed"; tail -5 $A/logs/build-body-probe.log; exit 1; }
  echo "phase 17 bundle built from $H at $(date -u +%H:%M:%S)" > $A/bin/built-p17.txt
  cat $A/bin/built-p17.txt
  exit 0
fi
if [ "$1" = "p16y" ]; then
  # Phase 16, amendment Y: the probe with the hands inside the solve (`HANDS=`), a file of its own.
  $R $D/held-line/sline-probe.ts -o $A/bin/hands-probe.mjs --format esm --platform node > $A/logs/build-hands-probe.log 2>&1 || { echo "build hands-probe failed"; tail -5 $A/logs/build-hands-probe.log; exit 1; }
  echo "phase 16 hands' bundle built from $H at $(date -u +%H:%M:%S)" > $A/bin/built-p16y.txt
  cat $A/bin/built-p16y.txt
  exit 0
fi
if [ "$1" = "p16" ]; then
  # Phase 16 (amendment X): the probe with the added-mass entry's tap (`AMTAP=on`), and the captive board on flat water.
  $R $D/held-line/sline-probe.ts -o $A/bin/am-probe.mjs --format esm --platform node > $A/logs/build-am-probe.log 2>&1 || { echo "build am-probe failed"; tail -5 $A/logs/build-am-probe.log; exit 1; }
  $R $D/held-line/am-captive.ts -o $A/bin/am-captive.mjs --format esm --platform node > $A/logs/build-am-captive.log 2>&1 || { echo "build am-captive failed"; tail -5 $A/logs/build-am-captive.log; exit 1; }
  echo "phase 16 bundles built from $H at $(date -u +%H:%M:%S)" > $A/bin/built-p16.txt
  cat $A/bin/built-p16.txt
  exit 0
fi
if [ "$1" = "p15" ]; then
  # Phase 15 (amendment W): the constant push on the board's tilt (`hisway:rail<M>`, `nose<M>`, the `bp` row).
  $R $D/held-line/sline-probe.ts -o $A/bin/push-probe.mjs --format esm --platform node > $A/logs/build-push-probe.log 2>&1 || { echo "build push-probe failed"; tail -5 $A/logs/build-push-probe.log; exit 1; }
  echo "phase 15 push's bundle built from $H at $(date -u +%H:%M:%S)" > $A/bin/built-p15.txt
  cat $A/bin/built-p15.txt
  exit 0
fi
if [ "$1" = "p14" ]; then
  # Phase 14 (amendment V): the held bank into the face (`hisway:bank<B>`, the `bk` row, the substep wrapper).
  $R $D/held-line/sline-probe.ts -o $A/bin/bank-probe.mjs --format esm --platform node > $A/logs/build-bank-probe.log 2>&1 || { echo "build bank-probe failed"; tail -5 $A/logs/build-bank-probe.log; exit 1; }
  echo "phase 14 held bank's bundle built from $H at $(date -u +%H:%M:%S)" > $A/bin/built-p14.txt
  cat $A/bin/built-p14.txt
  exit 0
fi
if [ "$1" = "p13c" ]; then
  # Phase 13 (amendment U.7): the hold from the system's velocity (`SLIPHOLD=sys`), the arms' `&finToe=D`.
  $R $D/held-line/sline-probe.ts -o $A/bin/sys-probe.mjs --format esm --platform node > $A/logs/build-sys-probe.log 2>&1 || { echo "build sys-probe failed"; tail -5 $A/logs/build-sys-probe.log; exit 1; }
  echo "phase 13 fixed hold's bundle built from $H at $(date -u +%H:%M:%S)" > $A/bin/built-p13c.txt
  cat $A/bin/built-p13c.txt
  exit 0
fi
if [ "$1" = "p13b" ]; then
  # Phase 13 (amendment U.6): the arms' bundle, with the probe's own `&finToe=D`.
  $R $D/held-line/sline-probe.ts -o $A/bin/arm-probe.mjs --format esm --platform node > $A/logs/build-arm-probe.log 2>&1 || { echo "build arm-probe failed"; tail -5 $A/logs/build-arm-probe.log; exit 1; }
  echo "phase 13 arms' bundle built from $H at $(date -u +%H:%M:%S)" > $A/bin/built-p13b.txt
  cat $A/bin/built-p13b.txt
  exit 0
fi
if [ "$1" = "p11" ]; then
  # Phase 11 (amendment S): the same probe with the fins' tap (FINTAP=on, its own file); the dose is KNOBS=fins=f.
  $R $D/held-line/sline-probe.ts -o $A/bin/fins-probe.mjs --format esm --platform node > $A/logs/build-fins-probe.log 2>&1 || { echo "build fins-probe failed"; tail -5 $A/logs/build-fins-probe.log; exit 1; }
  echo "phase 11 bundle built from $H at $(date -u +%H:%M:%S)" > $A/bin/built-p11.txt
  cat $A/bin/built-p11.txt
  exit 0
fi
if [ "$1" = "p10" ]; then
  # Phase 10 (a) (amendment R): the re-mount with the turn at zero, whole and in its two parts.
  $R $D/held-line/sline-probe.ts -o $A/bin/remount-probe.mjs --format esm --platform node > $A/logs/build-remount-probe.log 2>&1 || { echo "build remount-probe failed"; tail -5 $A/logs/build-remount-probe.log; exit 1; }
  echo "phase 10 bundle built from $H at $(date -u +%H:%M:%S)" > $A/bin/built-p10.txt
  cat $A/bin/built-p10.txt
  exit 0
fi
if [ "$1" = "p9" ]; then
  # Phase 9 (amendment Q): the gentle held line and the yaw held by the probe.
  $R $D/held-line/sline-probe.ts -o $A/bin/band-probe.mjs --format esm --platform node > $A/logs/build-band-probe.log 2>&1 || { echo "build band-probe failed"; tail -5 $A/logs/build-band-probe.log; exit 1; }
  echo "phase 9 bundle built from $H at $(date -u +%H:%M:%S)" > $A/bin/built-p9.txt
  cat $A/bin/built-p9.txt
  exit 0
fi
if [ "$1" = "p8" ]; then
  # Phase 8 (b) (amendment P): the placed trim and the peel prints.
  $R $D/held-line/sline-probe.ts -o $A/bin/place-probe.mjs --format esm --platform node > $A/logs/build-place-probe.log 2>&1 || { echo "build place-probe failed"; tail -5 $A/logs/build-place-probe.log; exit 1; }
  echo "phase 8 bundle built from $H at $(date -u +%H:%M:%S)" > $A/bin/built-p8.txt
  cat $A/bin/built-p8.txt
  exit 0
fi
if [ "$1" = "p5" ]; then
  # Phase 5 (amendment N): the rail rows pushed probe-only; the design cache's size read through a bundle-only accessor.
  [ -z "$(git status --porcelain -- src)" ] || { echo "src not clean"; exit 1; }
  for pair in "sline-probe:rows-probe" "rows-check:rows-check"; do
    in=${pair%%:*}; out=${pair##*:}
    print -r -- "export default { input: '$PWD/$D/held-line/$in.ts', platform: 'node', plugins: [{ name: 'design-cache-size', transform(code, id) { if (!id.endsWith('/src/physics/predictiveBalance.ts')) return null; if (!code.includes('const designCache = new Map')) throw new Error('designCache not found'); return { code: code + '\\nexport const __designCacheSize = () => designCache.size;\\n', map: null }; } }], output: { file: '$A/bin/$out.mjs', format: 'esm' } };" > $A/bin/$out.rolldown.mjs
    $R -c $A/bin/$out.rolldown.mjs > $A/logs/build-$out.log 2>&1 || { echo "build $out failed"; tail -5 $A/logs/build-$out.log; exit 1; }
  done
  grep -c "__designCacheSize = () => designCache.size" $A/bin/rows-probe.mjs $A/bin/rows-check.mjs
  echo "phase 5 bundles built from $H at $(date -u +%H:%M:%S)" > $A/bin/built-p5.txt
  cat $A/bin/built-p5.txt
  exit 0
fi
if [ "$1" = "p4" ]; then
  # Phase 4 (amendment M): the rail plant's settled probe, bundled with `vitest` aliased to a shim.
  [ -z "$(git status --porcelain -- docs/research/new-rider/rail-dig docs/research/new-rider/roll-plant)" ] || { echo "rail-dig or roll-plant not clean"; exit 1; }
  print -r -- "export const it = (_name, fn) => fn(); export const describe = (_name, fn) => fn();" > $A/bin/vitest-shim.mjs
  print -r -- "export default { input: '$PWD/docs/research/new-rider/rail-dig/settled.probe.ts', platform: 'node', resolve: { alias: { vitest: '$A/bin/vitest-shim.mjs' } }, output: { file: '$A/bin/plant-probe.mjs', format: 'esm' } };" > $A/bin/plant.rolldown.mjs
  $R -c $A/bin/plant.rolldown.mjs > $A/logs/build-plant-probe.log 2>&1
  echo "phase 4 bundle built from $H at $(date -u +%H:%M:%S)" > $A/bin/built-p4.txt
  cat $A/bin/built-p4.txt
  exit 0
fi
if [ "$1" = "p3" ]; then
  # Phase 3 (amendment K): a file of its own, so phase 2's bundle stays as it rode.
  $R $D/held-line/sline-probe.ts -o $A/bin/cap-probe.mjs --format esm --platform node > $A/logs/build-cap-probe.log 2>&1
  echo "phase 3 bundle built from $H at $(date -u +%H:%M:%S)" > $A/bin/built-p3.txt
  cat $A/bin/built-p3.txt
  exit 0
fi
if [ "$1" = "p2" ]; then
  # Phase 2 (amendment G): the S-line and bench probe and the held probe with `upTurn` in their keys, files of their own so
  # phase 1's bundles stay as they rode.
  $R $D/held-line/sline-probe.ts -o $A/bin/up-probe.mjs --format esm --platform node > $A/logs/build-up-probe.log 2>&1
  $R $D/held-line/held-probe.ts -o $A/bin/held-probe-p2.mjs --format esm --platform node > $A/logs/build-held-probe-p2.log 2>&1
  echo "phase 2 bundles built from $H at $(date -u +%H:%M:%S)" > $A/bin/built-p2.txt
  cat $A/bin/built-p2.txt
  exit 0
fi
if [ "$1" = "body2" ]; then
  # 1c, the coordinator's amendments 2 and 2b: the body tap with the plane-behind measures, a bundle of its own.
  $R $D/held-line/sline-probe.ts -o $A/bin/sline-body2.mjs --format esm --platform node > $A/logs/build-sline-body2.log 2>&1
  echo "1c amendment 2 bundle built from $H at $(date -u +%H:%M:%S)" > $A/bin/built-body2.txt
  cat $A/bin/built-body2.txt
  exit 0
fi
if [ "$1" = "d7" ]; then
  $R $D/held-line/held-probe.ts -o $A/bin/held-probe-d7.mjs --format esm --platform node > $A/logs/build-held-probe-d7.log 2>&1
  echo "D7 bundle built from $H at $(date -u +%H:%M:%S)" > $A/bin/built-d7.txt
  cat $A/bin/built-d7.txt
  exit 0
fi
if [ "$1" = "d6" ]; then
  $R $D/held-line/held-probe.ts -o $A/bin/held-probe-d6.mjs --format esm --platform node > $A/logs/build-held-probe-d6.log 2>&1
  echo "D6 bundle built from $H at $(date -u +%H:%M:%S)" > $A/bin/built-d6.txt
  cat $A/bin/built-d6.txt
  exit 0
fi
if [ "$1" = "d5" ]; then
  $R $D/held-line/held-probe.ts -o $A/bin/held-probe-d5.mjs --format esm --platform node > $A/logs/build-held-probe-d5.log 2>&1
  echo "D5 bundle built from $H at $(date -u +%H:%M:%S)" > $A/bin/built-d5.txt
  cat $A/bin/built-d5.txt
  exit 0
fi
if [ "$1" = "body" ]; then
  # 1c only: the 1a bundle already rode, so it is not rebuilt over.
  $R $D/held-line/sline-probe.ts -o $A/bin/sline-body.mjs --format esm --platform node > $A/logs/build-sline-body.log 2>&1
  $R $D/held-line/body-control.ts -o $A/bin/body-control.mjs --format esm --platform node > $A/logs/build-body-control.log 2>&1
  echo "1c bundles built from $H at $(date -u +%H:%M:%S)" > $A/bin/built-body.txt
  cat $A/bin/built-body.txt
  exit 0
fi
$R $D/held-line/held-probe.ts -o $A/bin/held-probe.mjs --format esm --platform node > $A/logs/build-held-probe.log 2>&1
$R $D/held-line/sline-probe.ts -o $A/bin/sline-probe.mjs --format esm --platform node > $A/logs/build-sline-probe.log 2>&1
echo "built from $H at $(date -u +%H:%M:%S)" > $A/bin/built.txt
cat $A/bin/built.txt
