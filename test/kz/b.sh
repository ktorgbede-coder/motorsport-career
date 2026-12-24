#!/bin/bash
# build both files: bash b.sh <shade samples>
S=${TMPDIR:-/tmp}/kzbuild; mkdir -p $S; cd /home/user/game/build; python3 kz_tex.py $S; for l in ${2:-0 1}; do python3 kz.py $l $S ${1:-0} >$S/b$l.log 2>&1; tail -1 $S/b$l.log; done
