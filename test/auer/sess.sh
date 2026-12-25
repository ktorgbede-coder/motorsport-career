# bash sess.sh <prefix> '[views]' : one browser that stays open for more jobs (out/cmd.json), ends after 150 s without work
cd /home/user/game/test/auer; rm -f out/cmd.json out/done; W=${W:-960} H=${H:-540} TRACK=${TRACK:-auerwald} bash ../render.sh timeout ${LIM:-240} node s.cjs out/$1 "$2" > out/$1.log 2>&1
