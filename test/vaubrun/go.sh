# bash go.sh <prefix> '[views]' [CAMS] : pictures of the copy vaubrun1 (queued). env GL=1, SKY=gold|rain, W, H
cd /home/user/game/test/vaubrun;W=${W:-960} H=${H:-540} TRACK=${TRACK:-vaubrun} CAMS="$3" bash ../render.sh timeout ${LIM:-400} node t.cjs out/$1 "$2" > out/$1.log 2>&1
