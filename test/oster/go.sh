# bash go.sh <prefix> '[views]' [CAMS] : pictures of the copy oster9 (queued)
cd /home/user/game/test/oster;W=${W:-960} H=${H:-540} TRACK=${TRACK:-ostervelde} CAMS="$3" bash ../render.sh timeout 1700 node t.cjs out/$1 "$2" > out/$1.log 2>&1
