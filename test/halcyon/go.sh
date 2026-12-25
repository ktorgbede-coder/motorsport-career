# bash go.sh <prefix> '[views]' [CAMS] : pictures of the copy halcyon1 (queued)
cd /home/user/game/test/halcyon;W=${W:-960} H=${H:-540} TRACK=${TRACK:-halcyon} CAMS="$3" bash ../render.sh timeout 1700 node t.cjs out/$1 "$2" > out/$1.log 2>&1
