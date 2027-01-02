#!/bin/bash
# run.sh <out.jpg> <dir> <list.js> [cols] : bench.cjs, at most two at a time on this computer. Env DIST (m, default 1.5), SIZE (WxH of one tile)
exec 9>/tmp/w/bench$((RANDOM%2)).lock; flock 9; cd /home/user/game/test/faces; timeout 150 node bench.cjs "$@" </dev/null
