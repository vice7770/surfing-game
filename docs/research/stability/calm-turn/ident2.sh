#!/bin/bash
# 3.6u amendment 3: the frame identities with the mark's own read-out (`eOn`) left out of the o fields compared.
# usage: docs/research/stability/calm-turn/ident2.sh <scratch>/36u   (from the worktree root; writes <scratch>/36u/scr/ident-eOn.md)
set -eu
U=$1; SCR=$(dirname "$U"); OFF=$SCR/36j/scr/off; T36=$SCR/36t/scr/deep; H=docs/research/stability; I="python3 -I $H/calm-turn/ident.py --ignore eOn"
{
  echo '## A against off: straight, tall, Snap, the deep turns'; $I A=$U/scr/A off=$OFF --scripts compress:straight,crouch:straight,none:left,none:right,snap:left,snap:right,compress:left,compress:right,crouch:left,crouch:right,hisway:left,hisway:right,release0:left,release0:right
  echo; echo '## B against 3.6t (straight deep)'; $I B=$U/scr/B deep36t=$T36 --scripts compress:straight,crouch:straight
  echo; echo '## B against off (tall, Snap)'; $I B=$U/scr/B off=$OFF --scripts none:left,none:right,snap:left,snap:right
  echo; echo '## C against 3.6t (straight, the deep turns, his way, release0; and the test wave)'; $I C=$U/scr/C deep36t=$T36 --tw --scripts compress:straight,crouch:straight,compress:left,compress:right,crouch:left,crouch:right,hisway:left,hisway:right,release0:left,release0:right
  echo; echo '## C against off (tall, Snap)'; $I C=$U/scr/C off=$OFF --scripts none:left,none:right,snap:left,snap:right
  echo; echo '## B against C (beside: where the slip share first acts)'; $I B=$U/scr/B C=$U/scr/C --tw --scripts compress:straight,crouch:straight,compress:left,compress:right,crouch:left,crouch:right,hisway:left,hisway:right,release0:left,release0:right
} > $U/scr/ident-eOn.md
