#!/bin/zsh
# bodies.sh : the free test of the body on floor B, by tilt and by a lower head, and on the coarse scouts of smaller waves
C=${0:A:h}/../code; P=${PYTHON:-python3}
$P -I -B $C/rawfit.py b31_p2_L12 rule,0 full0
$P -I -B $C/rawfit.py b31_p2_L12 0 full5 full10 full15 skin0
$P -I -B $C/rawfit.py b31_p2_L12 -5,-10 full0 full5
$P -I -B $C/rawfit.py b31_p2_L12:2.0,2.14 0,-10 full0
for n in b31 e18 e16 e14; do $P -I -B $C/rawfit.py ${n}_scout_L11 0,-10 full0; done
$P -I -B $C/rawfit.py c14h_p2_L12 rule,0,-10 full0
