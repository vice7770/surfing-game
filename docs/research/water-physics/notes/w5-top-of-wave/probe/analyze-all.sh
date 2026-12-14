#!/bin/zsh
# Re-run the profile analysis over every seed that has finished, window 2-6 s after the stand.
cd "$(dirname "$0")/.." && python3 -I probe/analyze.py out 2 6
